create extension if not exists pgcrypto;

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  application_ref text unique not null,
  full_name text not null check (char_length(full_name) between 2 and 120),
  email text not null,
  phone text not null,
  linkedin_url text not null,
  location text not null,
  company_name text not null check (char_length(company_name) between 1 and 160),
  website text,
  startup_description text not null check (char_length(startup_description) between 10 and 1000),
  industry text not null,
  role text not null,
  startup_stage text not null,
  looking_for jsonb not null default '[]'::jsonb,
  specific_needs text,
  preferred_connections jsonb not null default '[]'::jsonb,
  contribution_categories jsonb not null default '[]'::jsonb,
  contribution_description text,
  motivation text,
  spotlight_approved boolean not null default false,
  status text not null default 'Submitted'
    check (status in ('Submitted','Under Review','Shortlisted','Approved','Rejected','Waitlisted')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.requested_connections (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications(id) on delete cascade,
  person_name text not null check (char_length(person_name) between 1 and 120),
  profile_url text,
  connection_reason text,
  created_at timestamptz not null default now()
);

create table if not exists public.application_activity (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications(id) on delete cascade,
  action text not null,
  previous_status text,
  new_status text,
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists applications_email_idx on public.applications (lower(email));
create index if not exists applications_status_idx on public.applications (status);
create index if not exists applications_stage_idx on public.applications (startup_stage);
create index if not exists applications_industry_idx on public.applications (industry);
create index if not exists applications_created_at_idx on public.applications (created_at desc);
create index if not exists requested_connections_app_idx on public.requested_connections (application_id);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists applications_set_updated_at on public.applications;
create trigger applications_set_updated_at
before update on public.applications
for each row execute function public.set_updated_at();
