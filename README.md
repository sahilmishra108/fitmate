# Fitmate: an AI fitness coach

Fitmate builds a personalised workout routine and diet plan from your goals, fitness level, schedule,
equipment, injuries and dietary needs, then saves your plans to your account so you can come back to them.

**Live:** <https://fitmate-five.vercel.app>

## Features

- **Athletic home page:** a sports-poster hero with the robot athlete, a scoreboard, a training ticker,
  an interactive "Choose your discipline" week planner (fat burn, muscle build, endurance, mobility & yoga)
  and a three-round guide to how FitMate works.
- **Coach Titan:** an animated muscle-robot coach asks the eight questions. Its eye, mouth and headphones
  light up while it speaks, it shows a listening ripple while your mic is on and a scanning ring while the plan
  is written, and its lines type out in a caption beside the chat.
- **Voice or text onboarding:** answer by speaking (Chrome and Edge), by typing, or by tapping a suggested
  answer. A progress bar shows what you've told it so far.
- **English and हिंदी:** switch languages from the navbar. The whole site, the questions, the coach's voice
  (hi-IN / en-US) and the generated plan follow the chosen language; the choice is remembered in the browser.
- **AI-generated programs:** an LLM on Groq (or Mistral, or Hugging Face) writes a weekly workout split
  with exercises, sets, reps and rest, a matching diet plan with calories and macros, and recovery tips.
  Injuries and equipment limits are planned around.
- **Readable plans:** each plan is shown in Workout, Diet and Tips tabs, with tables for the exercises.
  A language switch on every plan shows it in English or Hindi; the AI translates it on demand and the
  translation is cached in the browser.
- **My plans:** every plan you generate is saved. Pick any one to read it, and mark which one is active.
- **Accounts:** sign-up and sign-in with Clerk. Your database record is created on first use, and the API
  only ever returns or changes the signed-in user's own plans.

## Tech stack

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · shadcn/ui · Clerk ·
Groq / Mistral / Hugging Face · MySQL · Vercel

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
# AI provider: set one (the first one set is used, in this order)
GROQ_API_KEY=...             # https://console.groq.com/keys
MISTRAL_API_KEY=...          # https://console.mistral.ai/api-keys
HF_TOKEN=...                 # Hugging Face (needs Inference Provider credits)
MYSQL_HOST=localhost
MYSQL_USER=...
MYSQL_PASSWORD=...
MYSQL_DATABASE=fitmate

# Optional
MYSQL_PORT=3306
MYSQL_SSL=true               # for hosted MySQL that requires TLS
AI_PROVIDER=groq             # force groq | mistral | huggingface
AI_MODEL=...                 # pin a model (otherwise the best available is picked)
```

Start the development server and open <http://localhost:3000>:

```bash
npm run dev
```

`GET /api/health` reports whether the database is reachable, and `GET /api/generate` which AI provider and
model are in use.

## Deploying

The app is deployed on Vercel. Add the environment variables above in the Vercel project settings and
point `MYSQL_*` at a MySQL database reachable from the internet. Vercel blocks Next.js versions with known
security issues, so keep `next` up to date.

## Project structure

| Path | Purpose |
| --- | --- |
| `src/app/page.tsx` | Home page |
| `src/app/generate-program/` | Voice/text questionnaire and plan generation |
| `src/app/profile/` | My plans: saved plans and the active plan |
| `src/app/api/generate/` | Plan generation (signed-in users only) |
| `src/app/api/plans/` | List, save and activate the signed-in user's plans |
| `src/app/api/health/` | Database health check |
| `src/lib/ai.ts` | AI provider and model selection |
| `src/lib/plan.ts` | Questions, prompt and plan parsing |
| `src/lib/current-user.ts` | Maps the Clerk user to a database user |
| `src/components/` | Navbar, footer, plan view, Markdown renderer and home page sections |
| `schema.sql` | MySQL schema |

## License

[MIT](LICENSE)
