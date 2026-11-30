-- English Path: cloud storage for learner profiles.
-- One auth user (a parent / adult / teacher) owns many learner profiles
-- (e.g. two kids on a shared family account, each with its own 4-digit PIN).
-- Run in Supabase → SQL editor.

create table if not exists public.learners (
  id          text primary key,
  owner_id    uuid not null references auth.users(id) on delete cascade,
  name        text not null,
  data        jsonb not null,          -- full Learner object (progress, dictionary, stats)
  updated_at  timestamptz not null default now()
);

create index if not exists learners_owner_idx on public.learners(owner_id);

alter table public.learners enable row level security;

drop policy if exists "owner can read"   on public.learners;
drop policy if exists "owner can insert" on public.learners;
drop policy if exists "owner can update" on public.learners;
drop policy if exists "owner can delete" on public.learners;

create policy "owner can read"   on public.learners for select using (auth.uid() = owner_id);
create policy "owner can insert" on public.learners for insert with check (auth.uid() = owner_id);
create policy "owner can update" on public.learners for update using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
create policy "owner can delete" on public.learners for delete using (auth.uid() = owner_id);
