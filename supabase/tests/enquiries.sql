-- Run against a migrated test database. All test records are rolled back.
begin;
set local role service_role;
do $$
declare
    request_id uuid := gen_random_uuid();
    source text := gen_random_uuid()::text;
    email text := gen_random_uuid()::text;
    answers jsonb := '{"details":"dummy"}';
begin
    assert public.save_enquiry(request_id,'test',answers,'{}',email,source) = 'saved';
    assert public.save_enquiry(request_id,'test',answers,'{}',email,source) = 'duplicate';
    assert public.save_enquiry(request_id,'test','{}','{}',email,source) = 'conflict';
    assert (select count(*) from public.enquiries where source_key=source) = 1;
    assert (select telegram_status='pending' and email_status='pending' and confirmation_status='pending'
            from public.enquiries where id=request_id);
    for i in 2..3 loop
        assert public.save_enquiry(gen_random_uuid(),'test',answers,'{}',email,source) = 'saved';
    end loop;
    assert public.save_enquiry(gen_random_uuid(),'test',answers,'{}',email,source) = 'limited';
    for i in 4..8 loop
        assert public.save_enquiry(gen_random_uuid(),'test',answers,'{}',email || i,source) = 'saved';
    end loop;
    assert public.save_enquiry(gen_random_uuid(),'test',answers,'{}',email || '9',source) = 'limited';
    assert public.save_enquiry(request_id,'test',answers,'{}',email,source) = 'duplicate';
end;
$$;
rollback;
