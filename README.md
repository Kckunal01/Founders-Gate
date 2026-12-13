# Founders Gate

Single-page editorial web application, five-step application experience, atomic Supabase submission backend, and protected admin operations dashboard.

## Stack
- **Web App**: Next.js (App Router) + TypeScript
- **Styling**: Tailwind CSS + custom brand tokens (`#050607` Space Black, `#E85B19` Burnt Orange, `#F1EEE7` Warm White, `#397F83` Muted Teal)
- **Motion**: Framer Motion scroll-linked parallax + CSS infinite editorial marquee
- **Forms & Validation**: React Hook Form + Zod (client and server validation)
- **Database & Auth**: Supabase PostgreSQL (RLS enabled, atomic PL/pgSQL RPC) + Supabase Auth allowlisted `/admin`
- **Email**: Resend transactional receipt email after transaction commit

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure `.env.local` using `.env.example`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   SUPABASE_SERVICE_ROLE_KEY=...
   RESEND_API_KEY=...
   APPLICATION_FROM_EMAIL=Founders Gate <applications@foundersgate.co>
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ADMIN_EMAIL_ALLOWLIST=you@foundersgate.co
   ```

3. Apply Supabase SQL migrations in order:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_security_and_functions.sql`

4. Run development server:
   ```bash
   npm run dev
   ```

## Content & Launch Checklist
- Replace placeholder cohort cards in `src/data/people.ts` with consented real member profiles (`consented: true`).
- Set `NEXT_PUBLIC_GRILL_SHOW_VIDEO_URL` when the first Grill Show trailer or episode is ready.
- Verify RLS policies (`anon` cannot `SELECT` any application tables) before launch.
