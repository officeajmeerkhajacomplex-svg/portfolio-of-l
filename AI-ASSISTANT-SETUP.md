# LIYAQAT AI portfolio widget

The floating chat widget is mounted once at the React app root, outside the route transition, so it remains available across Home, Work, project details, About, Services, Contact, and the not-found route.

## Architecture

- Frontend: `src/components/PortfolioAIWidget.jsx` and `PortfolioAIWidget.css`.
- Server endpoint: `api/chat.js`, deployed as a Vercel Serverless Function.
- Model routing: OpenRouter's `openrouter/free` route, which chooses an available free chat model.
- The prompt and facts are carried over from the original Lovable export in `src/lib/guide-knowledge.ts` (the server copy is in `api/chat.js`).
- No model key is stored in the browser or committed to this repository.

The portfolio's GitHub Pages deployment is static and cannot execute `api/chat.js`. Deploy the same repository to Vercel as a second project to host the API function. GitHub Pages can continue serving the portfolio itself.

## One-time setup

1. Create a free OpenRouter account at [openrouter.ai](https://openrouter.ai/) and create an API key in the dashboard. The key is shown once; copy it and keep it private.
2. In the Vercel project's **Settings → Environment Variables**, add:
   - `OPENROUTER_API_KEY`: your own OpenRouter API key. Store it server-side; never use a `VITE_*` prefix and never commit it.
   - `PORTFOLIO_ORIGINS` (optional): additional comma-separated, exact origins. The canonical GitHub Pages origin `https://officeajmeerkhajacomplex-svg.github.io` is already allowed by the API.
3. Redeploy the Vercel project so the serverless function receives the new key. Its chat endpoint is `https://YOUR-VERCEL-PROJECT.vercel.app/api/chat`.
4. In GitHub repository settings, open **Secrets and variables → Actions → Variables** and create `LIYAQAT_AI_ENDPOINT` with that full endpoint URL.
5. Run the GitHub Pages workflow or push a commit to `main`. The workflow injects that public endpoint URL at build time. The endpoint URL is not a secret; the OpenRouter key remains only in Vercel's server-side environment.

After adding or changing Vercel environment variables, redeploy the Vercel project. After changing the GitHub Actions variable, rerun the Pages workflow or push a new commit.

## Free usage limits

OpenRouter currently lists free-model requests at up to 20 requests per minute and 50 requests per day for accounts that have not purchased credits. Limits and free model availability can change; the router may return a temporary capacity or rate-limit error. The app never falls back to a paid model.

## Local development

To test the interface locally without the live AI service, run `npm run dev`; the launcher and chat panel render, and the send action explains that the endpoint is not configured. For local end-to-end chat, configure `VITE_LIYAQAT_AI_ENDPOINT` in a local `.env.local` with a reachable API endpoint and add your local origin (usually `http://localhost:5173`) to `PORTFOLIO_ORIGINS` in the server host.

## Safety and limits

The API validates message roles and lengths, keeps the last 12 turns, limits each user/IP to 12 requests per minute per function instance, checks the browser origin, disables response caching, and never returns the OpenRouter credential. The in-memory rate limit is best-effort because serverless instances do not share memory; the upstream free-model provider also applies its own rate limits.
