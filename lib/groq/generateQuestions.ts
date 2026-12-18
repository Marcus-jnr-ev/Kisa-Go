import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';

const DEFAULT_GROQ_MODEL = 'openai/gpt-oss-20b';

async function extractPdfText(pdfBuffer: Buffer): Promise<string> {
  const loadingTask = getDocument({
    data: new Uint8Array(pdfBuffer),
    isEvalSupported: false,
    useSystemFonts: true,
  });
  const document = await loadingTask.promise;

  try {
    const pageTexts: string[] = [];

    for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber++) {
      const page = await document.getPage(pageNumber);
      const content = await page.getTextContent();
      const text = content.items
        .map((item) => ('str' in item && typeof item.str === 'string' ? item.str : ''))
        .filter(Boolean)
        .join(' ');

      pageTexts.push(text);
    }

    return pageTexts.join('\n\n').trim();
  } finally {
    await loadingTask.destroy();
  }
}

export async function generateQuestionsWithGroq(
  pdfBuffer: Buffer,
  prompt: string
): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey || apiKey.startsWith('your-') || apiKey.includes('placeholder')) {
    throw new Error('GROQ_API_KEY is missing or unconfigured on the server.');
  }

  const sourceText = await extractPdfText(pdfBuffer);
  if (!sourceText) {
    throw new Error(
      'Groq fallback could not extract text from this PDF. Scanned or image-only PDFs are not supported by this fallback.'
    );
  }

  const model = process.env.GROQ_MODEL?.trim() || DEFAULT_GROQ_MODEL;
  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: 'user',
          content: `${prompt}\n\nPDF study material:\n${sourceText}`,
        },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.3,
      max_completion_tokens: 4096,
    }),
    signal: AbortSignal.timeout(90_000),
  });

  const payload: unknown = await response.json();
  if (!response.ok) {
    const errorMessage =
      typeof payload === 'object' &&
      payload !== null &&
      'error' in payload &&
      typeof payload.error === 'object' &&
      payload.error !== null &&
      'message' in payload.error &&
      typeof payload.error.message === 'string'
        ? payload.error.message
        : 'Unknown Groq API error.';

    throw new Error(`Groq model "${model}" failed with status ${response.status}: ${errorMessage}`);
  }

  if (
    typeof payload !== 'object' ||
    payload === null ||
    !('choices' in payload) ||
    !Array.isArray(payload.choices)
  ) {
    throw new Error('Groq API returned an invalid response.');
  }

  const firstChoice = payload.choices[0];
  if (
    typeof firstChoice !== 'object' ||
    firstChoice === null ||
    !('message' in firstChoice) ||
    typeof firstChoice.message !== 'object' ||
    firstChoice.message === null ||
    !('content' in firstChoice.message) ||
    typeof firstChoice.message.content !== 'string'
  ) {
    throw new Error('Groq API returned an empty response.');
  }

  return firstChoice.message.content;
}
