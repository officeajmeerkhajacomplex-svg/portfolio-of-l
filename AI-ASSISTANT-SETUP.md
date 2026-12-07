# LIYAQAT AI portfolio widget

The floating chat widget is mounted once at the React app root, outside the route transition, so it remains available across Home, Work, project details, About, Services, Contact, and the not-found route.

## Architecture

- Frontend: `src/components/PortfolioAIWidget.jsx` and `PortfolioAIWidget.css`.
- Server endpoint: `api/chat.js`, deployed as a Vercel Serverless Function.
- Model: `openai/gpt-6-astra` through Vercel AI Gateway.
- The prompt and facts are carried over from the original Lovable export in `src/lib/guide-knowledge.ts` (the server copy is in `api/chat.js`).
- No model key is stored in the browser or committed to this repository.

The portfolio's GitHub Pages deployment is static and cannot execute `api/chat.js`. Deploy the same repository to Vercel as a second project to host the API function. GitHub Pages can continue serving the portfolio itself.

## One-time setup

1. In Vercel, create a project from this repository, `officeajmeerkhajacomplex-svg/portfolio-of-l`, with the repository root as the project root. Use the detected Vite framework, `npm ci` for install, `npm run build` for build, and `dist` for output. The `api/chat.js` file is automatically exposed as `/api/chat`.
2. In that Vercel project's Environment Variables, add:
   - `AI_GATEWAY_API_KEY`: a Vercel AI Gateway API key. Keep it server-side; never use a `VITE_*` prefix.
   - `PORTFOLIO_ORIGINS`: the exact origin of the GitHub Pages site, for example `https://your-account.github.io` (no path or trailing slash). Multiple origins may be comma-separated.
3. Deploy the Vercel project. Its chat endpoint will be `https://YOUR-VERCEL-PROJECT.vercel.app/api/chat`.
4. In the GitHub repository settings, open **Secrets and variables → Actions → Variables** and create `LIYAQAT_AI_ENDPOINT` with that full endpoint URL.
5. Push/merge this branch to `main`. The existing GitHub Pages workflow injects that public endpoint URL at build time. The endpoint URL is not a secret; the gateway key remains only in Vercel's server-side environment.

After adding or changing Vercel environment variables, redeploy the Vercel project. After changing the GitHub Actions variable, rerun the Pages workflow or push a new commit.

## Local development

To test the interface locally without the live AI service, run `npm run dev`; the launcher and chat panel render, and the send action explains that the endpoint is not configured. For local end-to-end chat, configure `VITE_LIYAQAT_AI_ENDPOINT` in a local `.env.local` with a reachable API endpoint and add your local origin (usually `http://localhost:5173`) to `PORTFOLIO_ORIGINS` in the server host.

## Safety and limits

The API validates message roles and lengths, keeps the last 12 turns, limits each user/IP to 12 requests per minute per function instance, checks the browser origin, disables response caching, and never returns the gateway credential. The in-memory rate limit is best-effort because serverless instances do not share memory; add a shared rate limiter if the site receives significant traffic.
