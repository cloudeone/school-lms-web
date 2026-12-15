# AGENTS.md — school-lms-web

## Permanent Rules
- Independent Next.js App Router repository (NOT a monorepo).
- Default integration branch: `develop`. Never use `main` or `master`.
- Never commit `.env` or secret keys. Only `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `NEXT_PUBLIC_API_URL` belong in public client env.
- Never trust frontend role checks as security; backend API enforces all RBAC and business rules.
- Preserve the Student Course Access flow: `Dashboard -> Subject -> Subject Detail -> Available Courses -> Access Course -> My Course -> Course Workspace`.
- Use Tailwind CSS, shadcn/ui conventions, Lucide Icons, React Hook Form, and Zod matching `school_lms_design_system.md` tokens.
- Apply `antislop` DURING rules: no em dashes (`—`) in UI copy, real empty/loading/error states on every data view, keyboard accessible controls, 44px mobile tap targets, no dead buttons or fake statistics.
- Always run `npm run lint`, `npm run typecheck`, `npm run test`, and `npm run build` after meaningful changes.
