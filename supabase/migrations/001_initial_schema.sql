create extension if not exists pgcrypto;

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  application_ref text unique not null,

  -- Step 1: Basics (Personal Details)
  full_name text not null,
  email text not null,
  phone text not null,
  linkedin_url text not null,
  location text not null,

  -- Step 2: Building (Company & Startup Information)
  company_name text not null,
  website text,
  startup_description text not null,
  industry text not null,
  role text not null,
  startup_stage text not null,

  -- Step 3: Needs
  looking_for jsonb not null default '[]'::jsonb,
  specific_needs text,

  -- Step 4: Connections (Preferred Categories; specific people are in requested_connections)
  preferred_connections jsonb not null default '[]'::jsonb,

  -- Step 5: Contribution & Motivation
  contribution_categories jsonb not null default '[]'::jsonb,
  contribution_description text,
  motivation text,

  -- Internal Review & Lifecycle Metadata
  spotlight_approved boolean not null default false,
  status text not null default 'Submitted',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint applications_ref_check
    check (char_length(btrim(application_ref)) between 6 and 40),
  constraint applications_full_name_check
    check (char_length(btrim(full_name)) between 2 and 120),
  constraint applications_email_check
    check (
      char_length(email) between 3 and 254
      and email = lower(btrim(email))
      and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
    ),
  constraint applications_phone_check
    check (
      char_length(phone) between 7 and 24
      and phone ~ '^\+[1-9][0-9]{6,14}$'
    ),
  constraint applications_linkedin_url_check
    check (
      char_length(btrim(linkedin_url)) between 1 and 500
      and linkedin_url ~* '^https?://([a-z0-9-]+\.)*linkedin\.com([/:?#]|$)'
    ),
  constraint applications_location_check
    check (char_length(btrim(location)) between 2 and 160),
  constraint applications_company_name_check
    check (char_length(btrim(company_name)) between 1 and 160),
  constraint applications_website_check
    check (
      website is null
      or (
        char_length(btrim(website)) between 1 and 500
        and website ~* '^https?://'
      )
    ),
  constraint applications_startup_description_check
    check (char_length(btrim(startup_description)) between 10 and 1000),
  constraint applications_industry_check
    check (
      industry in (
        'SaaS',
        'AI / Machine Learning',
        'Fintech',
        'Healthtech',
        'Edtech',
        'E-commerce',
        'D2C / Consumer Brands',
        'Mobility / Transportation',
        'Agritech',
        'Climate / Sustainability',
        'Deeptech',
        'Hardware',
        'Media / Entertainment',
        'Gaming',
        'Web3',
        'Consulting / Services',
        'Marketplace',
        'Other'
      )
    ),
  constraint applications_role_check
    check (
      role in (
        'Founder',
        'Co-founder',
        'CEO',
        'Operator',
        'Early employee',
        'Investor',
        'Independent builder',
        'Other'
      )
    ),
  constraint applications_startup_stage_check
    check (
      startup_stage in (
        'Exploring',
        'Ideation',
        'Pre-MVP',
        'MVP',
        'Early traction',
        'Revenue generating',
        'Scaling',
        'Established',
        'Not currently building',
        'Investor / Operator / Enabler'
      )
    ),
  constraint applications_looking_for_check
    check (
      jsonb_typeof(looking_for) = 'array'
      and jsonb_array_length(looking_for) between 1 and 5
    ),
  constraint applications_specific_needs_check
    check (specific_needs is null or char_length(specific_needs) <= 1000),
  constraint applications_preferred_connections_check
    check (
      jsonb_typeof(preferred_connections) = 'array'
      and jsonb_array_length(preferred_connections) between 1 and 11
    ),
  constraint applications_contribution_categories_check
    check (
      jsonb_typeof(contribution_categories) = 'array'
      and jsonb_array_length(contribution_categories) between 1 and 12
    ),
  constraint applications_contribution_description_check
    check (contribution_description is null or char_length(contribution_description) <= 1000),
  constraint applications_motivation_check
    check (motivation is null or char_length(motivation) <= 1000),
  constraint applications_status_check
    check (status in ('Submitted', 'Under Review', 'Shortlisted', 'Approved', 'Rejected', 'Waitlisted'))
);

create table if not exists public.requested_connections (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications(id) on delete cascade,
  display_order smallint not null default 1,
  person_name text not null,
  profile_url text,
  connection_reason text,
  created_at timestamptz not null default now(),

  constraint requested_connections_display_order_check
    check (display_order between 1 and 5),
  constraint requested_connections_person_name_check
    check (char_length(btrim(person_name)) between 1 and 120),
  constraint requested_connections_profile_url_check
    check (
      profile_url is null
      or (
        char_length(btrim(profile_url)) between 1 and 500
        and profile_url ~* '^https?://'
      )
    ),
  constraint requested_connections_reason_check
    check (connection_reason is null or char_length(connection_reason) <= 300)
);

alter table public.requested_connections
  add column if not exists display_order smallint not null default 1;

create table if not exists public.application_activity (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications(id) on delete cascade,
  action text not null,
  previous_status text,
  new_status text,
  notes text,
  created_at timestamptz not null default now()
);

-- Indexes for duplicate checks, filtering, sorting, and relational lookups
create index if not exists applications_email_idx on public.applications (lower(email));
create index if not exists applications_email_created_idx on public.applications (lower(email), created_at desc);
create index if not exists applications_status_idx on public.applications (status);
create index if not exists applications_stage_idx on public.applications (startup_stage);
create index if not exists applications_industry_idx on public.applications (industry);
create index if not exists applications_created_at_idx on public.applications (created_at desc);
create index if not exists applications_looking_for_gin_idx on public.applications using gin (looking_for);
create index if not exists applications_preferred_connections_gin_idx on public.applications using gin (preferred_connections);
create index if not exists applications_contribution_categories_gin_idx on public.applications using gin (contribution_categories);
create index if not exists requested_connections_app_idx on public.requested_connections (application_id, display_order);
create index if not exists application_activity_app_idx on public.application_activity (application_id, created_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists applications_set_updated_at on public.applications;
create trigger applications_set_updated_at
before update on public.applications
for each row execute function public.set_updated_at();
