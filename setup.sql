-- Run once in Supabase: SQL Editor → New query → paste → Run.
create table if not exists public.user_data (
  user_id uuid not null references auth.users(id) on delete cascade,
  module text not null default 'expenses',
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, module)
);
alter table public.user_data enable row level security;
-- Lets signed-in users reach this table through the API (RLS below limits them to their own row).
grant select, insert, update, delete on public.user_data to authenticated;

-- Each person can only ever touch their own row.
create policy "read own data"   on public.user_data for select to authenticated using ((select auth.uid()) = user_id);
create policy "insert own data" on public.user_data for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "update own data" on public.user_data for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "delete own data" on public.user_data for delete to authenticated using ((select auth.uid()) = user_id);

-- Lets a signed-in user delete their own account (used by Settings → Delete account).
create or replace function public.delete_my_account() returns void
language sql security definer set search_path = '' as $$
  delete from auth.users where id = (select auth.uid());
$$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
