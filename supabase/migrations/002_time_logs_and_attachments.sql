-- ============================================================
-- WorkFlow Pro — New Tables Migration
-- Run this in your Supabase SQL Editor
-- ============================================================

-- ── Section 6.1: Time Tracking ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.time_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id uuid NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  duration_seconds integer NOT NULL DEFAULT 0 CHECK (duration_seconds >= 0),
  logged_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_time_logs_task_id ON public.time_logs (task_id);
CREATE INDEX IF NOT EXISTS idx_time_logs_user_id ON public.time_logs (user_id);

ALTER TABLE public.time_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "time_logs_select_authenticated" ON public.time_logs;
CREATE POLICY "time_logs_select_authenticated"
ON public.time_logs FOR SELECT
TO authenticated
USING (true);

DROP POLICY IF EXISTS "time_logs_insert_self" ON public.time_logs;
CREATE POLICY "time_logs_insert_self"
ON public.time_logs FOR INSERT
TO authenticated
WITH CHECK (
  user_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid())
);

-- ── Section 6.2: File Attachments ─────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.task_attachments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id uuid NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE SET NULL,
  file_url text NOT NULL,
  file_name text NOT NULL,
  uploaded_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_task_attachments_task_id ON public.task_attachments (task_id);

ALTER TABLE public.task_attachments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "attachments_select_authenticated" ON public.task_attachments;
CREATE POLICY "attachments_select_authenticated"
ON public.task_attachments FOR SELECT
TO authenticated
USING (true);

DROP POLICY IF EXISTS "attachments_insert_authenticated" ON public.task_attachments;
CREATE POLICY "attachments_insert_authenticated"
ON public.task_attachments FOR INSERT
TO authenticated
WITH CHECK (true);

-- ── Supabase Storage Bucket ────────────────────────────────────────────
-- Run in Supabase Dashboard → Storage → New Bucket:
--   Name: task-attachments
--   Public: true
--
-- Or via SQL (requires storage extension):
-- INSERT INTO storage.buckets (id, name, public)
-- VALUES ('task-attachments', 'task-attachments', true)
-- ON CONFLICT (id) DO NOTHING;
