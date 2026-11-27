# S.A.D — Speed, Aggression, Diligence

A private, mobile-first personal productivity app for running a day: priorities, focus sessions, routines, gym, reading, planning, and review.

## Demo and owner access

- Public demo: `/demo`
- Demo activity uses isolated browser storage and never creates a Supabase client.
- Owner login is fixed to `ndamenikbusiness@gmail.com` in the deployment configuration and Supabase signup hook.
- Apply `supabase/migrations/20261118000000_restrict_auth_to_owner.sql` to enforce the restriction at the authentication layer.

## Run locally

```powershell
npm run dev
```

Open `http://localhost:4173`. Tasks and workouts sync through Supabase when their migrations have been applied. Workout logging falls back to this browser if the workout tables are not available yet.

## Database setup

Run the SQL migrations in order in the Supabase SQL editor:

1. `supabase/migrations/20261118000000_restrict_auth_to_owner.sql`
2. `supabase/migrations/20261118010000_create_tasks.sql`
3. `supabase/migrations/20261118020000_create_workouts.sql`
4. `supabase/migrations/20261118030000_create_reading.sql`

The workout migration creates owner-only templates, exercises, sessions, and sets. Default Upper, Lower, and Calisthenics templates are added for the signed-in user on first load.

The reading migration creates owner-only books/passages and reading sessions. The timer continues to work locally if this migration has not been applied yet.

## Verify

```powershell
npm run check
```

The product brief is in [`docs/PRODUCT_BRIEF.md`](docs/PRODUCT_BRIEF.md).
