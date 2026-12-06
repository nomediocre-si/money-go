-- Run ONCE in Supabase (SQL Editor) BEFORE uploading the new app files.
-- Gives each module (expenses, habits, ...) its own row per user. Your existing data stays as the 'expenses' row.
alter table public.user_data add column if not exists module text not null default 'expenses';
alter table public.user_data drop constraint if exists user_data_pkey;
alter table public.user_data add primary key (user_id, module);
