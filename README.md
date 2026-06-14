<div align="center">
<img width="1200" height="475" alt="ResumeAI" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# ResumeAI

AI-powered resume builder. Describe your experience and ResumeAI drafts and
refines a polished, tailored resume using Google's Gemini models, with PDF
export and usage-based billing.

## Features

- **AI generation** — Gemini-powered drafting and rewriting (`/api/generate`)
- **PDF export** — download a print-ready resume (`/api/pdf`)
- **Billing & usage** — Stripe checkout + webhooks and per-account usage limits (`/api/stripe/*`, `/api/usage`)
- **Admin settings** — configurable application settings (`/api/admin/settings`)

## Tech stack

Next.js (App Router) · React · TypeScript · Tailwind CSS · `@google/genai` · Stripe

## Run locally

**Prerequisites:** Node.js

1. Install dependencies:
   ```bash
   npm install
   ```
2. Set `GEMINI_API_KEY` in `.env.local` to your Gemini API key (plus your `STRIPE_*` keys if you use billing).
3. Start the dev server:
   ```bash
   npm run dev
   ```

## Scripts

- `npm run dev` — start the development server
- `npm run build` — production build
- `npm run start` — run the production build
- `npm run lint` — lint with ESLint
