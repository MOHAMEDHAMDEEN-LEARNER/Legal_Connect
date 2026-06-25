# Copilot Instructions for Legal Connect

This guide enables AI coding agents to work productively in the Legal Connect codebase. It summarizes architecture, workflows, and conventions unique to this project.

## 🏗️ Architecture Overview
- **Monorepo structure**: Next.js 15 frontend (`src/`), Supabase-backed database (`database/`), and ML models (`model/`).
- **App Router**: All routes are under `src/app/`, using Next.js App Router conventions. Auth, dashboard, and API routes are separated by folders.
- **Database**: Managed via Supabase SQL scripts in `database/schema.sql` and migrations. RLS and role-based access are enforced.
- **AI/ML Integration**: ML models and prediction logic live in `model/` and `prediction/`. Data flows from uploaded documents to AI analysis, then to insights and recommendations.

## 🛠️ Developer Workflows
- **Start all services**: Use `start-all.sh` to launch both frontend and backend (Flask/ML) locally.
- **Frontend dev**: `npm run dev` (Next.js)
- **Build**: `npm run build`
- **Lint**: `npm run lint`
- **Database setup**: Run SQL from `database/schema.sql` in Supabase SQL Editor. Use migration scripts for updates.
- **TypeScript types**: After DB changes, run:
  ```bash
  npx supabase gen types typescript --project-id <project-id> > src/types/database.types.ts
  ```
- **Environment variables**: Copy `.env.example` to `.env` and fill in Supabase keys.

## 📦 Project Conventions
- **Component structure**: UI and layout components in `src/components/`. Use shadcn/ui patterns for reusable UI.
- **API routes**: All serverless API logic is in `src/app/api/`. Use Next.js route handlers.
- **Custom hooks**: Place React hooks in `src/hooks/`.
- **Supabase client**: Use `src/lib/supabase.ts` for DB access.
- **Type safety**: All DB types in `src/types/database.ts` (auto-generated).
- **Styling**: Tailwind CSS throughout. Global styles in `src/app/globals.css`.
- **Auth**: Managed via Supabase, with custom profile logic in DB and Next.js middleware in `src/middleware.ts`.

## 🔗 Integration Points
- **Supabase**: All user, profile, and case data stored in Supabase. RLS policies enforced.
- **ML/AI**: Flask API in `model/flask_api_prod.py` serves predictions. Frontend calls via API routes.
- **File uploads**: Handled in dashboard upload routes, stored in Supabase storage.
- **Webhook Integration**: Lawyer AI assistant "Laws & Constitution" chat uses `/api/chat/webhook` to communicate with external AI webhook endpoint.

## 🧭 Patterns & Examples
- **Dashboard pages**: All dashboard logic is split by user type (`client`, `lawyer`, `researcher`) in `src/app/(dashboard)/`.
- **Feedback & ratings**: Lawyer ratings and feedback managed via dedicated DB tables and dashboard UI.
- **RAG chatbot**: Retrieval-augmented generation logic in API and ML model folders.

## ⚠️ Special Notes
- **Row Level Security**: All DB queries must respect RLS. Test with real user roles.
- **Role-based access**: Use DB roles and Next.js middleware for access control.
- **Do not hardcode secrets**: Always use environment variables.

---

For more details, see `README.md`, `database/README.md`, and code comments in key files.
