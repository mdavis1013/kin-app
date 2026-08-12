# Kin Backend — Sprint 1

Express + PostgreSQL/PostGIS API. This is the Day 1–3 slice from the sprint plan: signup, .edu verification, login.

## Setup

1. `npm install`
2. Copy `.env.example` to `.env` and fill in a real `DATABASE_URL` (Railway/Supabase Postgres with PostGIS enabled works well) and a random `JWT_SECRET`.
3. Load the schema: `psql $DATABASE_URL -f db/schema.sql`
4. `npm run dev` (or `npm start`)
5. Check it's alive: `curl http://localhost:4000/health`

## Endpoints so far

- `POST /auth/signup` — `{ school_email, password, name, hometown?, university? }` → creates unverified user, generates a 6-digit code (currently just logged to console — swap in a real email provider like Resend or Postmark before this goes further).
- `POST /auth/verify` — `{ school_email, code }` → marks the account verified.
- `POST /auth/login` — `{ school_email, password }` → returns a JWT if verified.

Only `.edu` emails are accepted right now (see `ALLOWED_EMAIL_REGEX` in `routes/auth.js`). Tighten this to just `@ufl.edu` if you want to launch UF-only first, per the sprint plan.

## Next up (Days 4–10, per sprint plan)
- `connections` matching logic (shared hometown/university)
- `/discover` endpoint using PostGIS — **only ever return distance/area, never exact coordinates**
- `messages` endpoints
- `/report` and `/block` endpoints
- Basic rate limiting on profile views
