# WorkFlow Pro

**Live Demo:** [work-flow-pro-ruby.vercel.app](https://work-flow-pro-ruby.vercel.app)

*Enterprise task and project management dashboard with React, Redux Toolkit, Recharts, and Supabase.*

**Topics:** `react` `dashboard` `project-management` `task-management` `vite` `redux-toolkit` `supabase` `enterprise-app`

---

WorkFlow Pro is an enterprise-style task and project management dashboard built with React 18. It simulates a real internal productivity platform with role-based access, project planning, task operations, reporting, notifications, profile settings, and a live Supabase backend.

## Highlights

- JWT/session-based authentication with protected routes
- Role-based access for `Admin` and `Employee`
- Dashboard summary cards and charts powered by live task/project data
- Project management with search, filters, status tracking, and member assignment
- Task management with Kanban board, list view, comments, activity log, and filters
- Admin user management and team overview
- Notifications center with unread state and mark-as-read flows
- Profile and settings page with theme toggle and avatar preview
- Global search across tasks, projects, and users
- Reports page with print-friendly layout and CSV export
- Supabase-backed persistence with mock fallback for local demo mode
- Jest + React Testing Library coverage for core UI behavior

## Tech Stack

- React 18
- Vite
- React Router v6
- Redux Toolkit
- Axios
- Supabase
- Recharts
- Tailwind CSS
- CSS Modules
- Jest
- React Testing Library

## Project Structure

```text
src/
  api/               Data access, Axios adapter, Supabase integration
  app/               Redux store
  components/        Reusable UI, layout, charts, task components
  context/           Auth and theme providers
  features/          Redux slices
  hooks/             Custom hooks like filters and drag/drop
  pages/             Route-level screens
  routes/            Protected route logic
  utils/             Helpers and storage utilities
supabase/
  schema.sql         Database schema, triggers, RLS policies
  seed.sql           Demo seed data
```

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Create `.env` from `.env.example`:

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

3. In Supabase, open `SQL Editor` and run:

- `supabase/schema.sql`
- `supabase/seed.sql`

4. In Supabase Auth settings:

- enable Email provider
- set `Site URL` to `http://localhost:5173`
- add `http://localhost:5173/**` to Redirect URLs
- disable email confirmation for the easiest demo flow, or keep it on if you want confirm-email behavior

5. Start the app:

```bash
npm run dev
```

6. Open:

```text
http://localhost:5173
```

## Demo Flow

If you seeded the database, a workspace profile already exists for:

- `admin@workflowpro.com`

To use that admin profile:

1. Register that email through the app if the auth user does not exist yet.
2. Log in with the same email and password.

The seeded dataset includes:

- 3 projects
- 6 tasks
- 4 user profiles
- comments, activity history, and notifications

## Backend Modes

### Supabase mode

When `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are present, the app uses:

- Supabase Auth for login and registration
- Supabase Postgres for app data
- Row Level Security policies from `supabase/schema.sql`

### Mock mode

If the env vars are missing, the app falls back to an in-browser mock backend so the UI still works locally without any external setup.

## Available Roles

### Admin

- view all dashboards
- create, edit, and delete projects
- create, edit, and delete tasks
- manage users and team assignments
- access reports

### Employee

- view assigned tasks
- update task progress
- comment on tasks
- use dashboard, search, notifications, and personal settings

## Verification

Run:

```bash
npm run build
npm test
```

Verified locally:

- production build passes
- test suite passes

## Deployment

Recommended targets:

- Vercel
- Netlify

Set the same environment variables in your deployment platform:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

### Vercel

This repo includes [vercel.json](./vercel.json) so React Router routes rewrite to `index.html`.

Suggested project settings:

- Framework preset: `Vite`
- Build command: `npm run build`
- Output directory: `dist`

### Netlify

This repo includes [netlify.toml](./netlify.toml) so client-side routes resolve correctly.

Suggested project settings:

- Build command: `npm run build`
- Publish directory: `dist`

### Production checklist for static hosting

1. Create the hosting project and connect the Git repository.
2. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the hosting dashboard.
3. Set the production site URL in Supabase Auth to match the deployed frontend URL.
4. Add the production URL to Supabase Redirect URLs.
5. Deploy and verify direct navigation to `/`, `/tasks`, `/projects`, and `/reports`.

## Notes

- The current admin invite flow creates a workspace profile, not a full auth user from the server side.
- For a stricter production setup, public admin self-registration should be removed and admin creation should be controlled manually or through a secure backend process.
- Profile image storage currently uses base64 preview data in the app; Supabase Storage can be added later for a more production-grade file flow.
"# WorkFlow-Pro" 
