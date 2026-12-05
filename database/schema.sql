-- Initial schema sketch for Supabase/PostgreSQL.
create table if not exists comics (
  id bigint generated always as identity primary key,
  slug text unique not null,
  title text not null,
  synopsis text,
  status text not null default 'ongoing',
  cover_url text,
  created_at timestamptz not null default now()
);
create table if not exists chapters (
  id bigint generated always as identity primary key,
  comic_id bigint not null references comics(id) on delete cascade,
  chapter_number numeric not null,
  title text,
  published_at timestamptz,
  source_url text,
  unique (comic_id, chapter_number)
);
create table if not exists chapter_pages (
  id bigint generated always as identity primary key,
  chapter_id bigint not null references chapters(id) on delete cascade,
  page_number integer not null,
  image_url text not null,
  unique (chapter_id, page_number)
);
-- Add Supabase Row Level Security policies before connecting user-facing features.
