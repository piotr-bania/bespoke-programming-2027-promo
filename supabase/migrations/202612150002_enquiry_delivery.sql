alter table public.enquiries
    add column telegram_message_id text,
    add column email_message_id text unique,
    add column confirmation_message_id text unique,
    add column confirmation_status text not null default 'not_requested',
    drop constraint enquiries_email_status_check,
    add constraint enquiries_email_status_check check (email_status in
        ('pending','accepted','failed','unconfigured','delivered','bounced','complained','suppressed')),
    add constraint enquiries_confirmation_status_check check (confirmation_status in
        ('not_requested','pending','accepted','failed','unconfigured','delivered','bounced','complained','suppressed'));

-- Existing enquiries predate client confirmations. Only new enquiries start pending.
alter table public.enquiries alter column confirmation_status set default 'pending';
