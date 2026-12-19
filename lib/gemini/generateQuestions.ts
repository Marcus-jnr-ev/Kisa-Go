import { createPartFromUri, createUserContent } from '@google/genai';
import { getGeminiClient, getGeminiModels, shouldFallbackGeminiModel } from './client';
import { generateQuestionsWithGroq } from '@/lib/groq/generateQuestions';
import { z } from 'zod';

export const QuestionItemSchema = z.object({
  question_text: z.string().min(5, 'Question text must be at least 5 characters long'),
  options: z.array(z.string().min(1, 'Option text must not be empty')).length(4, 'Each question must have exactly 4 options'),
  correct_option_index: z.number().int().min(0).max(3),
});

export const GeminiQuestionsSchema = z.object({
  questions: z.array(QuestionItemSchema),
});

export type GeneratedQuestion = z.infer<typeof QuestionItemSchema>;

export async function generateQuestionsFromPdfBuffer(
  pdfBuffer: Buffer,
  fileName: string,
  questionCount: number
): Promise<GeneratedQuestion[]> {
  if (![5, 10, 15, 20].includes(questionCount)) {
    throw new Error('Question count must be one of 5, 10, 15, or 20.');
  }
  const ai = getGeminiClient();
  const modelNames = getGeminiModels();

  // Convert Buffer to File/Blob for @google/genai SDK upload
  const uint8Array = new Uint8Array(pdfBuffer);
  const blob = new Blob([uint8Array], { type: 'application/pdf' });

  // 1. Upload PDF file to Gemini Files API
  const uploadedFile = await ai.files.upload({
    file: blob,
    config: {
      mimeType: 'application/pdf',
      displayName: fileName,
    },
  });

  if (!uploadedFile.uri || !uploadedFile.mimeType) {
    throw new Error('Gemini Files API did not return a valid file URI.');
  }

  try {
    const prompt = `
You are an expert educational assessment developer creating a competitive timed quiz for students.
Analyze the attached PDF study material thoroughly and generate EXACTLY ${questionCount} multiple-choice questions.

STRICT QUESTION QUALITY RULES:
1. Base questions strictly and exclusively on facts explicitly stated in the attached study material. Do not invent outside facts.
2. Generate exactly ${questionCount} questions.
3. Each question must have exactly 4 answer options.
4. Each question must have exactly ONE correct answer index (0, 1, 2, or 3).
5. Avoid "all of the above", "none of the above", or ambiguous options.
6. Vary correct answer positions across the questions.
7. Ensure all options within a question are distinct, non-empty, and plausible.
8. Ensure all questions test distinct concepts (no duplicate or near-duplicate questions).

Return structured JSON conforming to this schema:
{
  "questions": [
    {
      "question_text": "string",
      "options": ["string", "string", "string", "string"],
      "correct_option_index": 0
    }
  ]
}
`;

    // 2. Call Gemini model with structured JSON response
    const contents = createUserContent([
      createPartFromUri(uploadedFile.uri, uploadedFile.mimeType),
      prompt,
    ]);
    let responseText: string | undefined;
    let lastModelError: unknown;

    for (const [index, model] of modelNames.entries()) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents,
          config: {
            responseMimeType: 'application/json',
          },
        });
        responseText = response.text || '';
        if (index > 0) {
          console.info(`Gemini question generation succeeded with fallback model "${model}".`);
        }
        break;
      } catch (error: unknown) {
        lastModelError = error;
        if (!shouldFallbackGeminiModel(error)) {
          const message = error instanceof Error ? error.message : 'Unknown Gemini API error.';
          throw new Error(`Gemini model "${model}" failed: ${message}`);
        }

        const status = typeof error === 'object' && error !== null && 'status' in error
          ? error.status
          : typeof error === 'object' && error !== null && 'statusCode' in error
            ? error.statusCode
            : 'unknown';
        const nextModel = index < modelNames.length - 1
          ? 'the next configured Gemini model.'
          : 'the Groq fallback.';
        console.warn(`Gemini model "${model}" failed with status ${String(status)}; trying ${nextModel}`);
      }
    }

    if (responseText === undefined) {
      console.warn('All configured Gemini models failed; trying Groq fallback.');
      try {
        responseText = await generateQuestionsWithGroq(pdfBuffer, prompt);
      } catch (groqError: unknown) {
        const geminiMessage = lastModelError instanceof Error
          ? lastModelError.message
          : 'Unknown Gemini API error.';
        const groqMessage = groqError instanceof Error
          ? groqError.message
          : 'Unknown Groq API error.';
        throw new Error(
          `All configured Gemini models failed (last error: ${geminiMessage}). Groq fallback failed: ${groqMessage}`
        );
      }
    }

    if (!responseText) {
      throw new Error('The AI provider returned an empty response.');
    }

    // 3. Parse JSON output
    let rawJson: unknown;
    try {
      rawJson = JSON.parse(responseText);
    } catch {
      throw new Error('AI provider output was not valid JSON.');
    }

    // 4. Validate with Zod
    const parsedData = GeminiQuestionsSchema.parse(rawJson);
    if (parsedData.questions.length !== questionCount) {
      throw new Error(`AI provider must return exactly ${questionCount} questions.`);
    }

    // 5. Application-Side Validation (Directive #6)
    const questionTexts = new Set<string>();
    for (let i = 0; i < parsedData.questions.length; i++) {
      const q = parsedData.questions[i];

      const normalizedQ = q.question_text.trim().toLowerCase();
      if (questionTexts.has(normalizedQ)) {
        throw new Error(`Duplicate question text generated: "${q.question_text}"`);
      }
      questionTexts.add(normalizedQ);

      const optionSet = new Set(q.options.map((o) => o.trim().toLowerCase()));
      if (optionSet.size !== 4) {
        throw new Error(`Question ${i + 1} contains duplicate answer options.`);
      }
    }

    return parsedData.questions;
  } finally {
    // 6. Delete temporary file from Gemini Files API
    try {
      if (uploadedFile?.name) {
        await ai.files.delete({ name: uploadedFile.name });
      }
    } catch (delErr) {
      console.warn('Failed to clean up temporary Gemini file:', delErr);
    }
  }
}
