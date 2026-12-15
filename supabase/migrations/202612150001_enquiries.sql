create table public.enquiries (
    id uuid primary key,
    created_at timestamptz not null default now(),
    campaign text not null,
    answers jsonb not null,
    utm jsonb not null,
    email_key text not null,
    source_key text not null,
    telegram_status text not null default 'pending' check (telegram_status in ('pending','accepted','failed','unconfigured')),
    email_status text not null default 'pending' check (email_status in ('pending','accepted','failed','unconfigured'))
);
create index enquiries_source_time on public.enquiries(source_key,created_at);
create index enquiries_email_time on public.enquiries(email_key,created_at);
alter table public.enquiries enable row level security;
revoke all on public.enquiries from public, anon, authenticated;
grant select, insert, update on public.enquiries to service_role;

-- Serialize the short check-and-insert transaction across all app instances.
create function public.save_enquiry(
    p_id uuid, p_campaign text, p_answers jsonb, p_utm jsonb,
    p_email_key text, p_source_key text
) returns text language plpgsql security invoker set search_path = '' as $$
declare
    prior public.enquiries%rowtype;
begin
    perform pg_advisory_xact_lock(89121710);
    select * into prior from public.enquiries where id = p_id;
    if found then
        if prior.campaign = p_campaign and prior.answers = p_answers then
            return 'duplicate';
        end if;
        return 'conflict';
    end if;
    if (select count(*) from public.enquiries where email_key = p_email_key
        and created_at > now() - interval '1 hour') >= 3
    or (select count(*) from public.enquiries where source_key = p_source_key
        and created_at > now() - interval '10 minutes') >=
            (case when p_source_key = 'shared' then 60 else 8 end)
    then return 'limited'; end if;

    insert into public.enquiries(id,campaign,answers,utm,email_key,source_key)
    values (p_id,p_campaign,p_answers,p_utm,p_email_key,p_source_key);
    return 'saved';
end;
$$;
revoke all on function public.save_enquiry(uuid,text,jsonb,jsonb,text,text) from public, anon, authenticated;
grant execute on function public.save_enquiry(uuid,text,jsonb,jsonb,text,text) to service_role;
