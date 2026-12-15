# School LMS Web (`school-lms-web`)

Frontend web application for **School LMS V0** (SMK Nusantara Digital) built with Next.js App Router, React, TypeScript, Tailwind CSS, shadcn/ui, Lucide Icons, React Hook Form, and Zod.

## Tech Stack
- Next.js (App Router) + React + TypeScript
- Tailwind CSS + shadcn/ui + Lucide Icons
- React Hook Form + Zod
- Supabase Auth JS Client (`@supabase/supabase-js` / `@supabase/ssr`)
- Vitest + Playwright

## Getting Started
1. Copy `.env.example` to `.env.local` and fill in your Supabase & API values.
2. Install dependencies: `npm install`
3. Run development server: `npm run dev`
4. Validate: `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`

## Branch Policy
- Default integration branch: `develop`
- Work on feature branches (`feat/...`, `fix/...`) and never merge without approval.
