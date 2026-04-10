truncate table public.notifications restart identity cascade;
truncate table public.task_activity restart identity cascade;
truncate table public.task_comments restart identity cascade;
truncate table public.tasks restart identity cascade;
truncate table public.project_members restart identity cascade;
truncate table public.projects restart identity cascade;
truncate table public.profiles restart identity cascade;

insert into public.profiles (id, name, email, role, active, title, avatar_url, notification_prefs)
values
  ('00000000-0000-0000-0000-000000000001', 'Aarav Menon', 'admin@workflowpro.com', 'Admin', true, 'Delivery Director', '', '{"assignments": true, "overdue": true, "comments": true}'),
  ('00000000-0000-0000-0000-000000000002', 'Nisha Rao', 'nisha@workflowpro.com', 'Employee', true, 'Frontend Engineer', '', '{"assignments": true, "overdue": true, "comments": false}'),
  ('00000000-0000-0000-0000-000000000003', 'Rohit Singh', 'rohit@workflowpro.com', 'Employee', true, 'QA Lead', '', '{"assignments": true, "overdue": true, "comments": true}'),
  ('00000000-0000-0000-0000-000000000004', 'Priya Shah', 'priya@workflowpro.com', 'Employee', true, 'Product Analyst', '', '{"assignments": true, "overdue": false, "comments": true}');

insert into public.projects (id, name, description, deadline, status, created_at, updated_at)
values
  ('10000000-0000-0000-0000-000000000001', 'Apollo CRM Revamp', 'Upgrade the internal CRM experience with a modular React dashboard and richer client lifecycle reporting.', now() + interval '12 days', 'Active', now() - interval '14 days', now() - interval '1 day'),
  ('10000000-0000-0000-0000-000000000002', 'Pulse Analytics Rollout', 'Launch leadership analytics for project health, utilization, and delivery forecasting across business units.', now() + interval '4 days', 'On Hold', now() - interval '20 days', now() - interval '3 days'),
  ('10000000-0000-0000-0000-000000000003', 'Helios Mobile Beta', 'Prepare the beta release plan, task governance, and executive reporting for the employee mobile companion app.', now() + interval '21 days', 'Active', now() - interval '8 days', now() - interval '1 day');

insert into public.project_members (project_id, user_id)
values
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001'),
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002'),
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000003'),
  ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001'),
  ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000003'),
  ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000004'),
  ('10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001'),
  ('10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000002'),
  ('10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000004');

insert into public.tasks (id, title, description, assignee_id, project_id, priority, due_date, status, created_at, updated_at)
values
  ('20000000-0000-0000-0000-000000000001', 'Design role-based sidebar navigation', 'Create an enterprise navigation experience covering admin dashboards, employee task views, and responsive collapse states.', '00000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', 'High', now() + interval '1 day', 'In Progress', now() - interval '6 days', now() - interval '1 day'),
  ('20000000-0000-0000-0000-000000000002', 'QA regression plan for CRM revamp', 'Map core user journeys and coverage expectations before release readiness sign-off.', '00000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000001', 'Critical', now() - interval '1 day', 'Review', now() - interval '5 days', now()),
  ('20000000-0000-0000-0000-000000000003', 'Leadership metrics definition workshop', 'Align KPI definitions for utilization, project health, and delivery confidence signals.', '00000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000002', 'Medium', now() + interval '6 days', 'To Do', now() - interval '4 days', now() - interval '2 days'),
  ('20000000-0000-0000-0000-000000000004', 'Refactor dashboard chart components', 'Extract reusable chart wrappers and build loading / empty states around all dashboard visualizations.', '00000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000003', 'Medium', now() + interval '2 days', 'Done', now() - interval '7 days', now() - interval '1 day'),
  ('20000000-0000-0000-0000-000000000005', 'Build print-friendly reporting layout', 'Ensure exported reports are legible during leadership reviews and print cleanly from the browser.', '00000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000003', 'Low', now() + interval '8 days', 'To Do', now() - interval '3 days', now() - interval '3 days'),
  ('20000000-0000-0000-0000-000000000006', 'Authentication token refresh simulation', 'Model session persistence and route guarding behavior for enterprise login flows.', '00000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'High', now() + interval '3 days', 'Done', now() - interval '9 days', now() - interval '2 days');

insert into public.task_comments (id, task_id, user_id, user_name, message, created_at)
values
  ('30000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Aarav Menon', 'Please keep mobile ergonomics strong for managers traveling to client sites.', now() - interval '2 days');

insert into public.task_activity (id, task_id, message, created_at)
values
  ('40000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 'Moved to In Progress', now() - interval '1 day'),
  ('40000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000002', 'Moved to Review', now()),
  ('40000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000004', 'Marked as Done', now() - interval '1 day');

insert into public.notifications (id, user_id, type, message, read, created_at)
values
  ('50000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002', 'assignment', 'You were assigned to Design role-based sidebar navigation.', false, now() - interval '1 day'),
  ('50000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000003', 'overdue', 'QA regression plan for CRM revamp is overdue.', false, now()),
  ('50000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000004', 'comment', 'Aarav Menon commented on Leadership metrics definition workshop.', true, now() - interval '2 days'),
  ('50000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'assignment', 'Authentication token refresh simulation is now marked Done.', true, now() - interval '2 days');
