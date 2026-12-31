-- =====================================================================
-- AIJMR (Arvika International Journal and Multidisciplinary Research)
-- Supabase Database Schema + Storage + RLS Policies
-- Paste this entire script into: Supabase Dashboard -> SQL Editor -> Run
-- =====================================================================

-- 1. Enable UUID extension
create extension if not exists "pgcrypto";

-- 2. Papers table (submissions + review workflow + published archive)
create table if not exists public.papers (
  id uuid primary key default gen_random_uuid(),
  tracking_id text unique not null,
  publication_number text unique,
  title text not null,
  abstract text not null,
  keywords text not null,
  research_type text not null,
  research_area text not null,
  author_category text not null,
  country_code text not null default '+91',
  num_authors int not null default 1 check (num_authors between 1 and 5),
  -- JSON array of authors: [{ name, designation, institution, phone, email }]
  authors jsonb not null default '[]'::jsonb,
  primary_author_name text not null,
  primary_author_email text not null,
  primary_author_phone text not null,
  primary_institution text,
  address_line1 text not null,
  address_line2 text,
  city text not null,
  state text not null,
  country text not null default 'India',
  postal_code text not null,
  notify_via text not null default 'both' check (notify_via in ('both', 'email', 'whatsapp')),
  reference_code text,
  editor_message text,
  -- Manuscript file uploaded by author (.doc / .docx)
  manuscript_path text,
  manuscript_filename text,
  -- Workflow status
  status text not null default 'submitted'
    check (status in ('submitted', 'under_review', 'revision_needed', 'accepted', 'published', 'rejected')),
  -- Editorial feedback / corrections (गलतियाँ)
  correction_note text,
  -- Publication metadata (set when published)
  volume text default 'Vol. 11',
  issue text default 'Issue 5',
  published_date date,
  published_pdf_path text,
  published_pdf_url text,
  certificate_pdf_path text,
  certificate_pdf_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Index for fast tracking lookups & archive queries
create index if not exists idx_papers_tracking_id on public.papers (tracking_id);
create index if not exists idx_papers_status on public.papers (status);
create index if not exists idx_papers_pub_number on public.papers (publication_number);

-- 3. Auto-update updated_at timestamp
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_papers_updated_at on public.papers;
create trigger trg_papers_updated_at
  before update on public.papers
  for each row execute function public.set_updated_at();

-- 4. Atomic sequence-based Tracking ID helper (AIJMR-2026-0001, ...)
create sequence if not exists public.aijmr_paper_seq start 1;

create or replace function public.generate_tracking_id()
returns text
language plpgsql
security definer
as $$
declare
  seq_num bigint;
  yr text;
begin
  select nextval('public.aijmr_paper_seq') into seq_num;
  yr := to_char(now(), 'YYYY');
  return 'AIJMR-' || yr || '-' || lpad(seq_num::text, 4, '0');
end;
$$;

grant execute on function public.generate_tracking_id() to anon, authenticated;

-- 5. Safe public status lookup RPC (so authors can check ONLY their own paper
--    by Tracking ID without exposing all other authors' private contact details)
create or replace function public.get_paper_status(p_tracking_id text)
returns table (
  tracking_id text,
  publication_number text,
  title text,
  research_area text,
  research_type text,
  primary_author_name text,
  primary_institution text,
  status text,
  correction_note text,
  volume text,
  issue text,
  published_date date,
  published_pdf_url text,
  certificate_pdf_url text,
  created_at timestamptz,
  updated_at timestamptz
)
language sql
security definer
set search_path = public
as $$
  select
    p.tracking_id,
    p.publication_number,
    p.title,
    p.research_area,
    p.research_type,
    p.primary_author_name,
    p.primary_institution,
    p.status,
    p.correction_note,
    p.volume,
    p.issue,
    p.published_date,
    p.published_pdf_url,
    p.certificate_pdf_url,
    p.created_at,
    p.updated_at
  from public.papers p
  where lower(trim(p.tracking_id)) = lower(trim(p_tracking_id))
     or lower(trim(coalesce(p.publication_number, ''))) = lower(trim(p_tracking_id))
  limit 1;
$$;

grant execute on function public.get_paper_status(text) to anon, authenticated;

-- 5b. Safe public Archives RPC (returns ONLY public fields for published papers,
--     so author emails, phones, and addresses are NEVER exposed publicly!)
create or replace function public.get_published_papers()
returns table (
  id uuid,
  tracking_id text,
  publication_number text,
  title text,
  abstract text,
  keywords text,
  research_type text,
  research_area text,
  author_names text[],
  primary_author_name text,
  primary_institution text,
  volume text,
  issue text,
  published_date date,
  published_pdf_url text,
  certificate_pdf_url text,
  created_at timestamptz
)
language sql
security definer
set search_path = public
as $$
  select
    p.id,
    p.tracking_id,
    p.publication_number,
    p.title,
    p.abstract,
    p.keywords,
    p.research_type,
    p.research_area,
    array(
      select nullif(trim(elem->>'name'), '')
      from jsonb_array_elements(coalesce(p.authors, '[]'::jsonb)) as elem
      where nullif(trim(elem->>'name'), '') is not null
    ) as author_names,
    p.primary_author_name,
    p.primary_institution,
    p.volume,
    p.issue,
    p.published_date,
    p.published_pdf_url,
    p.certificate_pdf_url,
    p.created_at
  from public.papers p
  where p.status = 'published'
  order by p.published_date desc nulls last, p.created_at desc;
$$;

grant execute on function public.get_published_papers() to anon, authenticated;

-- 6. Explicit Role Grants + Row Level Security (RLS)
grant usage on schema public to anon, authenticated;
grant insert on table public.papers to anon;
grant select, insert, update, delete on table public.papers to authenticated;
grant usage, select on sequence public.aijmr_paper_seq to anon, authenticated;

alter table public.papers enable row level security;

-- Anyone (authors) can submit a new paper
drop policy if exists "Allow public paper submission" on public.papers;
create policy "Allow public paper submission"
  on public.papers for insert
  to anon, authenticated
  with check (status = 'submitted');

-- Public read of published papers is handled safely via get_published_papers() RPC
drop policy if exists "Allow public read published papers" on public.papers;

-- Authenticated Admin users can view ALL papers
drop policy if exists "Admin full read" on public.papers;
create policy "Admin full read"
  on public.papers for select
  to authenticated
  using (true);

-- Authenticated Admin users can update papers (review, corrections, publish)
drop policy if exists "Admin update papers" on public.papers;
create policy "Admin update papers"
  on public.papers for update
  to authenticated
  using (true)
  with check (true);

-- Authenticated Admin users can delete papers
drop policy if exists "Admin delete papers" on public.papers;
create policy "Admin delete papers"
  on public.papers for delete
  to authenticated
  using (true);

-- 7. Storage Buckets
-- Bucket 1: manuscripts (private — stores author .doc/.docx uploads)
insert into storage.buckets (id, name, public)
values ('manuscripts', 'manuscripts', false)
on conflict (id) do nothing;

-- Bucket 2: published-papers (public — stores final watermarked PDFs & certificates)
insert into storage.buckets (id, name, public)
values ('published-papers', 'published-papers', true)
on conflict (id) do nothing;

-- Storage policies for manuscripts bucket
drop policy if exists "Public upload manuscripts" on storage.objects;
create policy "Public upload manuscripts"
  on storage.objects for insert
  to anon, authenticated
  with check (bucket_id = 'manuscripts');

drop policy if exists "Admin read manuscripts" on storage.objects;
create policy "Admin read manuscripts"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'manuscripts');

drop policy if exists "Admin delete manuscripts" on storage.objects;
create policy "Admin delete manuscripts"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'manuscripts');

-- Storage policies for published-papers bucket
drop policy if exists "Public read published papers" on storage.objects;
create policy "Public read published papers"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'published-papers');

drop policy if exists "Admin upload published papers" on storage.objects;
create policy "Admin upload published papers"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'published-papers');

drop policy if exists "Admin update published papers" on storage.objects;
create policy "Admin update published papers"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'published-papers');

drop policy if exists "Admin delete published papers" on storage.objects;
create policy "Admin delete published papers"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'published-papers');

-- =====================================================================
-- IMPORTANT ADMIN SETUP NOTE:
-- Go to Supabase Dashboard -> Authentication -> Users -> Add User
-- Create your Editor/Admin email & password (e.g. editor@aijmr.org).
-- Disable public Sign-ups in Authentication -> Providers -> Email
-- so ONLY your created Admin account(s) can log into /admin!
-- =====================================================================
