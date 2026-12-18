# AI Lingo

Run `npm install` and `npm run dev` to start locally.

## Gemini feedback

Copy `.env.example` to `.env.local` and fill in `GEMINI_API_KEY` with a Google AI Studio API key. Set `GEMINI_MODEL` to an available Gemini Flash or Flash-Lite model if needed. Restart the server. On Vercel, configure these as server environment variables and redeploy.

Written lesson activities send the answer, activity prompt and rubric to Gemini. Avoid personal information. AI feedback is advisory; the existing 20 XP participation reward is earned once when continuing, regardless of the advisory score. If the API is unavailable, retry or continue without feedback. Objective questions remain local. Rate limiting is per server instance; a hosted multi-instance deployment needs a shared rate limiter for global enforcement.
