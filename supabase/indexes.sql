create index if not exists chats_user_updated_idx on public.chats (user_id, updated_at desc);
create index if not exists chats_project_idx on public.chats (project_id);
create index if not exists projects_user_idx on public.projects (user_id, created_at desc);
