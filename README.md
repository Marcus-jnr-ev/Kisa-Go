# Kisa Go

Kisa Go is a mobile-first Next.js 16 + Tailwind CSS v4 PWA where students upload PDF study materials, generate AI quiz tournaments with Gemini, and compete in real-time multiplayer rooms powered by Supabase.

## Architecture

```mermaid
flowchart TD
    User((Host or Player)) --> Proxy["Proxy Auth Guard (proxy.ts / middleware.ts)"]

    subgraph WebApp["Web App (Next.js App Router)"]
        Landing["Landing (app/page.tsx)"]
        Auth["Auth Pages (app/auth/*)"]
        DashboardPage["Dashboard Server Page (app/dashboard/page.tsx)"]
        DashboardView["Dashboard UI (DashboardView.tsx)"]
        Profile["Profile (app/profile/page.tsx)"]
        Create["Create Room & PDF Upload (app/create/page.tsx)"]
        Join["Join Room (app/join/page.tsx)"]
    end

    Proxy --> WebApp
    Auth -->|"signIn / signUp / OAuth"| BrowserClient["Supabase Browser Client (lib/supabase/client.ts)"]
    DashboardPage -->|"get_my_dashboard_stats"| ServerClient["Supabase Server Client (lib/supabase/server.ts)"]
    DashboardPage --> DashboardView
    DashboardView -->|"signOut"| BrowserClient
    Profile -->|"getUser"| ServerClient

    subgraph QuestionGen["AI Question Generation"]
        SignedUrlAPI["POST /api/get-signed-url"]
        StartGenAPI["POST /api/start-generation"]
        GenQuestions["AI Question Generator (Gemini, then Groq fallback)"]
    end

    Create -->|"createTournamentShellAction"| Actions["Tournament & PDF Actions (lib/game/actions.ts)"]
    Create -->|"1. request signed URL"| SignedUrlAPI -->|"getSignedUploadUrlAction"| Actions
    Create -->|"2. direct PUT PDF"| Storage[("Supabase Storage (study-materials)")]
    Create -->|"3. trigger generation"| StartGenAPI -->|"startQuestionGenerationAction"| Actions
    Actions -->|"download PDF"| Storage
    Actions -->|"generate MCQs"| GenQuestions -->|"PDF File API"| GeminiAPI[["Google Gemini API"]]
    GenQuestions -.->|"after Gemini failures"| GroqAPI[["Groq API"]]

    subgraph Gameplay["Tournament Gameplay"]
        Room["Room Dispatcher (app/room/[code]/page.tsx)"]
        Hook["Live Game State (lib/game/useGameRoom.ts)"]
        Engine["Engine Adapter (lib/game/engine.ts)"]
        Lobby["LobbyView.tsx"]
        Question["QuestionView.tsx"]
        Timer["QuestionTimer.tsx"]
        Reveal["RevealView.tsx"]
        Final["FinalView.tsx"]
    end

    User -->|"opens /room/[code]"| Room
    Room --> Hook
    Room --> Lobby & Question & Reveal & Final
    Question --> Timer
    Join -->|"joinTournament"| Engine
    Hook -->|"start / submit / advance"| Engine
    Engine --> Actions
    Hook -->|"Realtime + queries"| BrowserClient

    subgraph Coins["Coins & Wallet"]
        WalletPage["Wallet Page (app/wallet/page.tsx)"]
        CoinAPIs["Coin API Routes (/api/coins/*)"]
        CoinConfig["Coin Packs (lib/coins/config.ts)"]
        CoinActions["Coin Actions (lib/coins/actions.ts)"]
    end

    WalletPage -->|"lists packs"| CoinConfig
    WalletPage -->|"balance / checkout / verify"| CoinAPIs
    CoinAPIs -->|"reads packs"| CoinConfig
    CoinAPIs -->|"wallet RPCs"| CoinActions
    CoinAPIs -->|"verify live payment"| Paystack[["Paystack API"]]

    Actions -->|"SECURITY DEFINER RPCs"| Supabase[("Supabase Postgres + RLS")]
    CoinActions -->|"SECURITY DEFINER RPCs"| Supabase
    ServerClient --> Supabase
    BrowserClient --> Supabase
```

## Getting Started

1. **Install dependencies**

   ```bash
   npm ci
   ```

2. **Configure environment variables** in `.env.local`:

   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `GEMINI_API_KEY`
   - `GEMINI_MODEL` (optional, defaults to `gemini-3.8-flash`)
   - `GEMINI_FALLBACK_MODELS` (optional, comma-separated Gemini API model IDs used after a model-not-found, rate-limit, timeout, or server error)
   - `GROQ_API_KEY` (required to enable the final fallback after all Gemini models fail)
   - `GROQ_MODEL` (optional, defaults to `openai/gpt-oss-20b`)
   - `PAYSTACK_SECRET_KEY` (required for live coin-pack purchases; purchases are disabled if missing)
   - `SUPABASE_SERVICE_ROLE_KEY` (required for securely crediting verified purchases; keep server-only)

   Groq receives extracted PDF text, so scanned or image-only PDFs cannot use this fallback. Groq API usage may incur separate charges according to your Groq plan. Gemma 4 31B and 26B A4B are downloadable open-weight models, not Gemini API model IDs, so they are not part of this API fallback chain. They require a separate inference host and integration.

3. **Run Supabase migrations** in `supabase/migrations/` in chronological order, including the Paystack purchase, tournament-material storage policy, and generation lookup migrations.

4. **Verify & run locally**

   ```bash
   npm run typecheck
   npm run lint
   npm run build
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000) in your browser.
