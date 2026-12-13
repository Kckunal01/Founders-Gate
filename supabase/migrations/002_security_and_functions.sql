-- Row Level Security: strictly locked down for public/anonymous access
alter table public.applications enable row level security;
alter table public.requested_connections enable row level security;
alter table public.application_activity enable row level security;

-- Optional explicit admin allowlist table (locked down by RLS; accessed server-side via service_role)
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'reviewer' check (role in ('admin', 'reviewer')),
  created_at timestamptz not null default now()
);
alter table public.admin_users enable row level security;

-- Intentionally NO permissive SELECT / INSERT / UPDATE / DELETE policies for anon or authenticated.
-- All public application submissions must pass through the Next.js server endpoint using SUPABASE_SERVICE_ROLE_KEY.

-- Atomic submission RPC called strictly by service_role on the server
create or replace function public.submit_founders_gate_application(
  p_application_ref text,
  p_full_name text,
  p_email text,
  p_phone text,
  p_linkedin_url text,
  p_location text,
  p_company_name text,
  p_website text,
  p_startup_description text,
  p_industry text,
  p_role text,
  p_startup_stage text,
  p_looking_for jsonb,
  p_specific_needs text,
  p_preferred_connections jsonb,
  p_contribution_categories jsonb,
  p_contribution_description text,
  p_motivation text,
  p_requested_connections jsonb default '[]'::jsonb
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_app_id uuid;
  v_email text;
  v_connections jsonb;
  v_conn record;
begin
  v_email := lower(btrim(p_email));
  if v_email is null or char_length(v_email) < 3 then
    raise exception 'Valid email is required.' using errcode = '22023';
  end if;

  -- Serialize concurrent submissions for the same email to enforce the 30-day cooldown atomically
  perform pg_advisory_xact_lock(hashtext(v_email));

  if exists (
    select 1
    from public.applications a
    where lower(a.email) = v_email
      and a.created_at >= now() - interval '30 days'
  ) then
    raise exception 'Duplicate application within 30-day cooldown window.' using errcode = '23505';
  end if;

  v_connections := coalesce(p_requested_connections, '[]'::jsonb);
  if jsonb_typeof(v_connections) <> 'array' then
    raise exception 'p_requested_connections must be a JSON array.' using errcode = '22023';
  end if;

  if jsonb_array_length(v_connections) > 5 then
    raise exception 'A maximum of 5 requested connections is allowed per application.' using errcode = '22023';
  end if;

  insert into public.applications (
    application_ref,
    full_name,
    email,
    phone,
    linkedin_url,
    location,
    company_name,
    website,
    startup_description,
    industry,
    role,
    startup_stage,
    looking_for,
    specific_needs,
    preferred_connections,
    contribution_categories,
    contribution_description,
    motivation,
    status
  ) values (
    btrim(p_application_ref),
    btrim(p_full_name),
    v_email,
    btrim(p_phone),
    btrim(p_linkedin_url),
    btrim(p_location),
    btrim(p_company_name),
    nullif(btrim(p_website), ''),
    btrim(p_startup_description),
    btrim(p_industry),
    btrim(p_role),
    btrim(p_startup_stage),
    coalesce(p_looking_for, '[]'::jsonb),
    nullif(btrim(p_specific_needs), ''),
    coalesce(p_preferred_connections, '[]'::jsonb),
    coalesce(p_contribution_categories, '[]'::jsonb),
    nullif(btrim(p_contribution_description), ''),
    nullif(btrim(p_motivation), ''),
    'Submitted'
  )
  returning id into v_app_id;

  for v_conn in
    select elem, ordinality::smallint as idx
    from jsonb_array_elements(v_connections) with ordinality as t(elem, ordinality)
  loop
    insert into public.requested_connections (
      application_id,
      display_order,
      person_name,
      profile_url,
      connection_reason
    ) values (
      v_app_id,
      v_conn.idx,
      btrim(v_conn.elem->>'person_name'),
      nullif(btrim(v_conn.elem->>'profile_url'), ''),
      nullif(btrim(v_conn.elem->>'connection_reason'), '')
    );
  end loop;

  insert into public.application_activity (
    application_id,
    action,
    previous_status,
    new_status,
    notes
  ) values (
    v_app_id,
    'Submitted',
    null,
    'Submitted',
    'Application submitted via Founders Gate web portal.'
  );

  return v_app_id;
end;
$$;

revoke all on function public.submit_founders_gate_application(
  text, text, text, text, text, text, text, text, text,
  text, text, text, jsonb, text, jsonb, jsonb, text, text, jsonb
) from public, anon, authenticated;

grant execute on function public.submit_founders_gate_application(
  text, text, text, text, text, text, text, text, text,
  text, text, text, jsonb, text, jsonb, jsonb, text, text, jsonb
) to service_role;
