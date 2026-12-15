-- Apply only to the SimpleSuite cloud database after the shared simpleHome migrations.
begin;

create function simplehome_private.has_pro(p_user uuid)
returns boolean
language sql stable security definer
set search_path = ''
as $$
    select exists (
        select 1 from public.user_entitlements entitlement
        where entitlement.user_id = p_user and entitlement.app_key = 'simplehome'
            and entitlement.plan = 'pro' and entitlement.status in ('active', 'trialing')
    );
$$;

create function public.home_has_pro()
returns boolean
language sql stable security definer
set search_path = ''
as $$
    select simplehome_private.has_pro(auth.uid());
$$;

-- Memberships are retained when an account changes plans. A shared property is
-- available only while its owner has Pro.
create function simplehome_private.eligible_properties(p_user uuid)
returns table (id uuid, name text, owner_id uuid)
language sql stable security definer
set search_path = ''
as $$
    select h.id, h.name, h.owner_id
    from public.home_members member
    join public.home_households h on h.id = member.household_id
    where member.user_id = p_user
        and (h.owner_id = p_user or simplehome_private.has_pro(h.owner_id));
$$;

-- The existing household and record policies all use this membership function.
-- Keep a deterministic property available on Free, preferring an owned property.
create or replace function simplehome_private.is_member(p_household uuid)
returns boolean
language sql stable security definer
set search_path = ''
as $$
    select case when simplehome_private.has_pro(auth.uid()) then exists (
        select 1 from simplehome_private.eligible_properties(auth.uid()) property
        where property.id = p_household
    ) else coalesce(p_household = (
        select property.id from simplehome_private.eligible_properties(auth.uid()) property
        order by (property.owner_id = auth.uid()) desc nulls last, property.name, property.id
        limit 1
    ), false) end;
$$;

create function simplehome_private.enforce_property_limit()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
    -- Creation and invite acceptance both insert a membership. Serialize them
    -- per member so concurrent requests cannot both claim the Free property.
    perform pg_advisory_xact_lock(hashtextextended('simplehome:property:' || new.user_id::text, 0));

    if not exists (
        select 1 from public.home_households h where h.id = new.household_id
            and (h.owner_id = new.user_id or simplehome_private.has_pro(h.owner_id))
    ) then
        raise exception 'The property owner needs simpleHome Pro to share this property.'
            using errcode = '42501';
    end if;

    if not simplehome_private.has_pro(new.user_id) and exists (
        select 1 from simplehome_private.eligible_properties(new.user_id) property
        where property.id <> new.household_id
    ) and not exists (
        select 1 from public.home_members member
        where member.user_id = new.user_id and member.household_id = new.household_id
    ) then
        raise exception 'Managing more than one property requires simpleHome Pro.'
            using errcode = '42501';
    end if;
    return new;
end;
$$;

create trigger home_enforce_property_limit
before insert on public.home_members
for each row execute function simplehome_private.enforce_property_limit();

create function simplehome_private.enforce_sharing_plan()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
    if not exists (
        select 1 from public.home_households h
        where h.id = new.household_id and simplehome_private.has_pro(h.owner_id)
    ) then
        raise exception 'Sharing a property requires simpleHome Pro.' using errcode = '42501';
    end if;
    return new;
end;
$$;

create trigger home_enforce_sharing_plan
before insert or update on simplehome_private.household_invites
for each row execute function simplehome_private.enforce_sharing_plan();

create or replace function public.home_list_members(p_household uuid)
returns table (user_id uuid, email text)
language sql stable security definer
set search_path = ''
as $$
    select member.user_id, account.email::text
    from public.home_members member
    join public.home_households household on household.id = member.household_id
    join auth.users account on account.id = member.user_id
    where household.id = p_household and household.owner_id = auth.uid()
        and simplehome_private.is_member(p_household)
    order by account.email;
$$;

revoke all on function simplehome_private.has_pro(uuid),
    simplehome_private.eligible_properties(uuid), simplehome_private.enforce_property_limit(),
    simplehome_private.enforce_sharing_plan(), public.home_has_pro() from public, anon, authenticated;
grant execute on function public.home_has_pro() to authenticated;

notify pgrst, 'reload schema';
commit;
