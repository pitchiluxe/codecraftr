-- CodeCraftr – Initial Schema
-- Run: supabase db push

-- ── Extensions ───────────────────────────────────────────────────────────────
create extension if not exists "uuid-ossp";

-- ── Enums ────────────────────────────────────────────────────────────────────
create type design_source as enum ('figma', 'sketch', 'xd');
create type framework     as enum ('react', 'vue', 'svelte');
create type job_status    as enum ('queued', 'extracting', 'generating', 'done', 'error');
create type component_type as enum ('frame', 'component', 'icon', 'text', 'image', 'group');
create type diff_type     as enum ('added', 'removed', 'unchanged');

-- ── Tables ───────────────────────────────────────────────────────────────────

create table if not exists design_files (
  id           uuid primary key default uuid_generate_v4(),
  user_id      text        not null default 'anonymous',
  filename     text        not null,
  file_type    design_source not null,
  content      jsonb,
  storage_path text,
  job_status   job_status  not null default 'queued',
  uploaded_at  timestamptz not null default now()
);

create index idx_design_files_user on design_files (user_id);
create index idx_design_files_status on design_files (job_status);

comment on table design_files is 'Uploaded design files and their processing status';

-- ─────────────────────────────────────────────────────────────────────────────

create table if not exists components (
  id                   uuid primary key default uuid_generate_v4(),
  design_file_id       uuid not null references design_files(id) on delete cascade,
  name                 text not null,
  type                 component_type not null default 'frame',
  props                jsonb not null default '{}',
  styles               jsonb not null default '{}',
  tailwind_classes     text[] not null default '{}',
  accessibility_notes  text[] not null default '{}',
  nested_component_ids uuid[] not null default '{}',
  created_at           timestamptz not null default now()
);

create index idx_components_file on components (design_file_id);

-- ─────────────────────────────────────────────────────────────────────────────

create table if not exists code_snippets (
  id             uuid primary key default uuid_generate_v4(),
  component_id   uuid not null references components(id) on delete cascade,
  design_file_id uuid not null references design_files(id) on delete cascade,
  framework      framework not null,
  code           text not null,
  version_hash   text not null,
  generated_at   timestamptz not null default now(),
  metadata       jsonb not null default '{}'
);

create index idx_snippets_file      on code_snippets (design_file_id);
create index idx_snippets_component on code_snippets (component_id);
create index idx_snippets_framework on code_snippets (framework);
create index idx_snippets_generated on code_snippets (generated_at desc);

-- ─────────────────────────────────────────────────────────────────────────────

create table if not exists diff_logs (
  id               uuid primary key default uuid_generate_v4(),
  design_file_id   uuid not null references design_files(id) on delete cascade,
  framework        framework not null,
  prev_snippet_id  uuid references code_snippets(id) on delete set null,
  next_snippet_id  uuid not null references code_snippets(id) on delete cascade,
  diff             jsonb not null default '[]',
  author_id        text not null default 'system',
  created_at       timestamptz not null default now()
);

create index idx_diff_logs_file      on diff_logs (design_file_id);
create index idx_diff_logs_framework on diff_logs (framework);
create index idx_diff_logs_created   on diff_logs (created_at desc);

-- ── RLS policies (basic – tighten for production) ────────────────────────────
alter table design_files  enable row level security;
alter table components    enable row level security;
alter table code_snippets enable row level security;
alter table diff_logs     enable row level security;

-- Service role bypass (used by server-side code)
create policy "service_role_all_design_files"  on design_files  for all using (true) with check (true);
create policy "service_role_all_components"    on components    for all using (true) with check (true);
create policy "service_role_all_snippets"      on code_snippets for all using (true) with check (true);
create policy "service_role_all_diffs"         on diff_logs     for all using (true) with check (true);
