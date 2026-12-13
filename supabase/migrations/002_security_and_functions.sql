alter table public.applications enable row level security;
alter table public.requested_connections enable row level security;
alter table public.application_activity enable row level security;

-- Optional explicit admin allowlist table
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'reviewer' check (role in ('admin','reviewer')),
  created_at timestamptz not null default now()
);
alter table public.admin_users enable row level security;

-- No public SELECT / INSERT / UPDATE / DELETE policies are created.
-- Public submissions go through the server-side endpoint using SUPABASE_SERVICE_ROLE_KEY.

-- Atomic submission RPC called only by service_role on the server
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
  v_conn jsonb;
begin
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
    p_application_ref,
    p_full_name,
    p_email,
    p_phone,
    p_linkedin_url,
    p_location,
    p_company_name,
    p_website,
    p_startup_description,
    p_industry,
    p_role,
    p_startup_stage,
    coalesce(p_looking_for, '[]'::jsonb),
    p_specific_needs,
    coalesce(p_preferred_connections, '[]'::jsonb),
    coalesce(p_contribution_categories, '[]'::jsonb),
    p_contribution_description,
    p_motivation,
    'Submitted'
  ) returning id into v_app_id;

  if jsonb_typeof(p_requested_connections) = 'array' then
    for v_conn in select * from jsonb_array_elements(p_requested_connections)
    loop
      insert into public.requested_connections (
        application_id,
        person_name,
        profile_url,
        connection_reason
      ) values (
        v_app_id,
        v_conn->>'person_name',
        nullif(v_conn->>'profile_url', ''),
        nullif(v_conn->>'connection_reason', '')
      );
    end loop;
  end if;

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

revoke all on function public.submit_founders_gate_application from public, anon, authenticated;
grant execute on function public.submit_founders_gate_application to service_role;
