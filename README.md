# FitMate: an AI fitness coach

FitMate builds a personalised workout routine and diet plan from your goals, fitness level, injuries,
equipment and dietary needs, then keeps your plans in your profile so you can come back to them.

## Features

- **Guided onboarding:** eight short questions about your goals, schedule, experience, injuries, equipment
  and diet.
- **AI-generated programs:** Qwen2.5-72B-Instruct (via Hugging Face Inference) writes a weekly workout plan
  with exercises, sets and reps, and a matching diet plan with meals and macronutrient guidelines.
- **Profile:** saved plans with one active program, stored per user in MySQL.
- **Accounts:** sign-up and sign-in with Clerk; users are synced to the database.

## Tech stack

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS · shadcn/ui · Clerk · Hugging Face Inference ·
MySQL

## Run it locally

```bash
git clone https://github.com/sahilmishra108/fitmate.git
cd fitmate
npm install
```

Create the database tables with [`schema.sql`](schema.sql), then add a `.env.local` file:

```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=...
CLERK_SECRET_KEY=...
HF_TOKEN=...
MYSQL_HOST=localhost
MYSQL_USER=...
MYSQL_PASSWORD=...
MYSQL_DATABASE=fitmate
```

Start the development server and open <http://localhost:3000>:

```bash
npm run dev
```

## Project structure

| Path | Purpose |
| --- | --- |
| `src/app/generate-program/` | Onboarding questions and program generation |
| `src/app/profile/` | Saved programs |
| `src/app/api/generate/` | Chat completion endpoint |
| `src/app/api/plans/` · `src/app/api/users/sync/` | Plan storage and user sync |
| `src/lib/` | AI client, database connection and helpers |
| `schema.sql` | MySQL schema |

## License

[MIT](LICENSE)
