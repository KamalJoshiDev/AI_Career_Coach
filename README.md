# AI Career Coach

An AI-powered career coaching web app. Users sign up, tell the app about their industry, experience and skills, and get personalised tools to help them land a job: live industry insights, a resume builder, AI cover letters and mock interview practice.

## Features

- **Onboarding** – choose your industry, sub-industry, experience, skills and bio to personalise everything else.
- **Industry insights dashboard** – AI-generated salary ranges by role, growth rate, demand level, top skills, market outlook and key trends. Refreshed weekly by a background job.
- **Resume builder** – structured form (contact info, summary, skills, experience, education, projects) with a Markdown editor, AI-assisted improvement of entries, and PDF export.
- **AI cover letter generator** – creates tailored cover letters from a job title, company and job description; saved letters can be viewed, edited and deleted.
- **Mock interviews** – industry- and skill-specific multiple-choice quizzes with scoring, explanations, an AI improvement tip, and a performance chart/history over time.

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

Database models: `User`, `Assessment`, `Resume`, `CoverLetter`, `IndustryInsight`.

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
   ```

3. Apply the database migrations:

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

## Workflow

- `master` – stable branch
- `Dev` – development branch
- GitHub Actions CI (`.github/workflows/ci.yml`) runs lint and build on pushes and pull requests.
