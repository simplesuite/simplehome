-- Run with psql on a disposable database with the shared simpleHome schema.
-- The fixture models the four columns used from the cloud billing table.
\set ON_ERROR_STOP on
create table public.user_entitlements (
    user_id uuid not null references auth.users(id),
    app_key text not null,
    plan text not null,
    status text not null,
    primary key (user_id, app_key)
);

\ir ../20261215000300_simplehome_pro.sql

begin;

create function pg_temp.expect_denied(statement text)
returns void language plpgsql as $$
begin
    execute statement;
    raise exception 'Expected access to be denied: %', statement;
exception when insufficient_privilege then
    null;
end;
$$;

insert into auth.users(id, email, email_confirmed_at) values
    ('00000000-0000-4000-8000-000000000001', 'free@simplehome.test', now()),
    ('00000000-0000-4000-8000-000000000002', 'pro@simplehome.test', now()),
    ('00000000-0000-4000-8000-000000000003', 'guest@simplehome.test', now());

insert into public.user_entitlements values
    ('00000000-0000-4000-8000-000000000001', 'simplebudget', 'pro', 'active'),
    ('00000000-0000-4000-8000-000000000002', 'simplehome', 'pro', 'trialing');

set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000001', true);
select set_config('test.home_free', public.home_create_household('Free property')::text, true);
select pg_temp.expect_denied($stmt$select public.home_create_household('Second free property')$stmt$);
select pg_temp.expect_denied($stmt$
    select public.home_create_invite(current_setting('test.home_free')::uuid, 'guest@simplehome.test')
$stmt$);
do $$
begin
    if public.home_has_pro() then raise exception 'A different app’s Pro plan enabled simpleHome Pro'; end if;
end;
$$;

select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000002', true);
select set_config('test.home_one', public.home_create_household('First property')::text, true);
select set_config('test.home_two', public.home_create_household('Second property')::text, true);
insert into public.home_logs(household_id, title, worked_on, cost_cents)
values (current_setting('test.home_one')::uuid, 'Roof repair', current_date, 4500),
       (current_setting('test.home_two')::uuid, 'Filter change', current_date, 2300);
select set_config('test.invite_guest', public.home_create_invite(
    current_setting('test.home_one')::uuid, 'guest@simplehome.test'
)::text, true);
select set_config('test.invite_free', public.home_create_invite(
    current_setting('test.home_two')::uuid, 'free@simplehome.test'
)::text, true);

do $$
begin
    if not public.home_has_pro() or (select count(*) from public.home_logs) <> 2 then
        raise exception 'Trialing Pro could not access both properties';
    end if;
end;
$$;

select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000001', true);
select pg_temp.expect_denied($stmt$
    select public.home_accept_invite(current_setting('test.invite_free')::uuid)
$stmt$);

select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000003', true);
select public.home_accept_invite(current_setting('test.invite_guest')::uuid);
do $$
begin
    if (select count(*) from public.home_logs) <> 1 then
        raise exception 'A Free guest could not access just their invited property';
    end if;
end;
$$;
select pg_temp.expect_denied($stmt$select public.home_create_household('A second property for the guest')$stmt$);

reset role;
update public.user_entitlements set status = 'canceled' where app_key = 'simplehome';
set local role authenticated;
do $$
begin
    if exists (select 1 from public.home_logs) then
        raise exception 'Shared records remained available after the owner downgraded';
    end if;
end;
$$;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000001', true);
select pg_temp.expect_denied($stmt$
    select public.home_accept_invite(current_setting('test.invite_free')::uuid)
$stmt$);

select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000002', true);
do $$
begin
    if public.home_has_pro() or (select count(*) from public.home_households) <> 1
        or (select count(*) from public.home_logs) <> 1 then
        raise exception 'Downgraded owner did not retain access to exactly one property';
    end if;
end;
$$;
select pg_temp.expect_denied($stmt$
    insert into public.home_logs(household_id, title, worked_on)
    values (current_setting('test.home_two')::uuid, 'Write to locked property', current_date)
$stmt$);

reset role;
update public.user_entitlements set status = 'active' where app_key = 'simplehome';
update public.user_entitlements set app_key = 'simplehome'
where user_id = '00000000-0000-4000-8000-000000000001';
set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000001', true);
select public.home_accept_invite(current_setting('test.invite_free')::uuid);
do $$
begin
    if (select count(*) from public.home_households) <> 2 then
        raise exception 'The rejected invite did not survive until both accounts had Pro';
    end if;
end;
$$;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000003', true);
do $$
begin
    if (select count(*) from public.home_logs) <> 1 then
        raise exception 'Reactivating Pro did not restore existing shared access';
    end if;
end;
$$;

rollback;
