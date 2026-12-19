# AI Career Coach

An AI-powered career coaching web app. Users sign up, tell the app about their industry, experience and skills, and get personalised tools to help them land a job: live industry insights, a resume builder, AI cover letters and mock interview practice.

## Features

- **Onboarding** – choose your industry, sub-industry, experience, skills and bio to personalise everything else.
- **Industry insights dashboard** – AI-generated salary ranges by role, growth rate, demand level, top skills, market outlook and key trends. Refreshed weekly by a background job.
- **Edit profile** – change your industry, skills, experience and bio at any time (Growth Tools → Edit Profile).
- **Resume builder** – up to 10 resumes, each with a structured form (contact info, summary, skills, experience, education, projects) that is saved and restored, a Markdown editor, AI-assisted improvement of entries, PDF export, and an **ATS score** check (optionally against a job description).
- **AI cover letter generator** – creates tailored cover letters from a job title, company and job description; saved letters can be edited, copied, downloaded as PDF and deleted.
- **Mock interviews** – technical and behavioral multiple-choice quizzes for your industry and skills, scored on the server, with explanations, an AI improvement tip, a performance chart and quiz history.

- **Overview** – streak, quiz and ATS stats, application pipeline, the next best step and your AI usage.
- **Application tracker** – a board (Saved, Applied, Interview, Offer, Rejected) with drag and drop, linked to your resumes and cover letters.
- **Resume extras** – tailor a resume to a job description, import from a PDF, and choose a PDF template (Classic, Modern, Compact).
- **Open-answer practice** – write or dictate an answer to an interview question and get a score, feedback and a stronger version.
- **Growth tools** – skill-gap learning plan, LinkedIn profile review and salary negotiation helper.
- **Account** – AI usage meter, email reminders, download all your data, delete your account.
- **Light and dark mode** – switch in the header.

Every AI request is limited per user (20 per hour by default, change it with `AI_HOURLY_LIMIT`).

## Tech stack

| Area | Tools |
| --- | --- |
| Framework | Next.js 15 (App Router), React 19 |
| Styling / UI | Tailwind CSS, shadcn/ui (Radix UI), Lucide icons, Recharts |
| Auth | Clerk |
| Database | PostgreSQL (e.g. Neon) with Prisma ORM |
| AI | Google Gemini (`@google/generative-ai`) |
| Background jobs | Inngest (weekly industry insight refresh) |
| Forms / validation | React Hook Form, Zod |

## Project structure

```
app/            Routes (auth, onboarding, dashboard, resume, cover letter, interview, Inngest API)
actions/        Server actions (user, dashboard, resume, cover letter, interview) that call Gemini and the DB
components/     Shared UI and shadcn/ui components
lib/            Prisma client, Inngest client/functions, helpers
prisma/         Database schema and migrations
data/           Static content for the landing page (features, FAQs, industries, testimonials)
```

Database models: `User`, `Assessment`, `Resume`, `CoverLetter`, `IndustryInsight`, `AiUsage`.

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a `.env` file with the following variables:

   ```
   DATABASE_URL=

   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
   CLERK_SECRET_KEY=

   NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
   NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
   NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/onboarding
   NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/onboarding

   GEMINI_API_KEY=

   # Optional: AI requests allowed per user per hour (default 20)
   AI_HOURLY_LIMIT=20

   # Optional: practice reminder emails (sent by the daily Inngest job, via resend.com)
   RESEND_API_KEY=
   REMINDER_FROM_EMAIL=
   NEXT_PUBLIC_APP_URL=http://localhost:3000

   # Optional: send server errors to a webhook (Slack, Discord, ...)
   ERROR_WEBHOOK_URL=
   ```

   The app checks the required variables when it starts and tells you which ones are missing.

3. Apply the database migrations (run `npx prisma generate` after every schema change):

   ```bash
   npx prisma migrate dev
   ```

4. Start the dev server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000). To run the background jobs locally, also run `npx inngest-cli@latest dev`.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm start` | Run the production build |
| `npm run lint` | Lint the code |
| `npm test` | Run the unit tests |
| `npm run e2e` | Run the browser smoke tests (needs Chrome and the Clerk keys in `.env`) |

## Workflow

- `master` – stable branch
- `Dev` – development branch
- GitHub Actions CI (`.github/workflows/ci.yml`) runs lint, tests and build on pushes and pull requests.
