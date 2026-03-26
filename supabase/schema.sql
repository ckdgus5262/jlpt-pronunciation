-- Supabase Dashboard > SQL Editor 에서 실행하세요

create table public.correct_words (
  id          uuid        default gen_random_uuid() primary key,
  user_id     uuid        references auth.users(id) on delete cascade not null,
  kanji       text        not null,
  reading     text        not null,
  meaning     text        not null,
  level       text        not null,
  category    text        not null, -- 'kanji' | 'context' | 'similar' | 'usage'
  score       integer     not null,
  created_at  timestamptz default now() not null
);

alter table public.correct_words enable row level security;

create policy "insert_own" on public.correct_words
  for insert with check (auth.uid() = user_id);

create policy "select_own" on public.correct_words
  for select using (auth.uid() = user_id);
