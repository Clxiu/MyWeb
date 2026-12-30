begin;
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('travel-photos','travel-photos',true,8388608,array['image/jpeg']);

create schema if not exists travel_private;
revoke all on schema travel_private from public, anon, authenticated;
create table travel_private.admins(email text primary key);

create function travel_private.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (
    select 1 from auth.users u join travel_private.admins a on lower(u.email)=a.email
    where u.id=auth.uid() and u.email_confirmed_at is not null and not u.is_anonymous
) $$;
create function public.travel_admin() returns boolean
language sql stable security invoker set search_path = ''
as $$ select travel_private.is_admin() $$;
grant usage on schema travel_private to anon,authenticated;

create table public.travel_photos (
    id uuid primary key,
    path text unique not null,
    name text not null check (length(trim(name)) between 1 and 120),
    country text not null check (length(trim(country)) between 1 and 120),
    date date not null,
    category text not null check (cardinality(string_to_array(category, ', ')) between 1 and 16
        and string_to_array(category, ', ') <@ array['Architecture','Beaches','Ocean','Mountains','Lakes & Rivers','Forests','Flowers','Animals','Food','Activities','City Life','People','Sunrise & Sunset','Night Sky','Art & Culture','Other']),
    point double precision[] check (point is null or
        (array_ndims(point)=1 and cardinality(point)=2 and point[1] is not null and point[2] is not null
         and point[1] between -180 and 180 and point[2] between -90 and 90)),
    created timestamptz not null default now(),
    admin boolean not null default public.travel_admin()
);
alter table public.travel_photos enable row level security;
revoke all on public.travel_photos from anon, authenticated;
grant select on public.travel_photos to anon, authenticated;
grant insert (id,path,name,country,date,category,point) on public.travel_photos to anon,authenticated;
grant delete on public.travel_photos to authenticated;
create policy "Read travel albums" on public.travel_photos for select to anon,authenticated using (true);
create policy "Publish travel uploads" on public.travel_photos for insert to anon,authenticated
with check (path = (case when public.travel_admin() then 'admin/' else 'guest/' end) || id::text || '.jpg'
    and admin = public.travel_admin()
    and exists (select 1 from storage.objects o where o.bucket_id='travel-photos' and o.name=travel_photos.path));
create policy "Moderate travel photos" on public.travel_photos for delete to authenticated
using (public.travel_admin());

-- Shared guest limits account for incomplete uploads as well.
create function travel_private.guest_space() returns boolean
language sql stable security definer set search_path = ''
as $$ select count(*) filter (where created_at > now()-interval '1 day') < 30
    and coalesce(sum((metadata->>'size')::bigint),0) < 524288000
    from storage.objects where bucket_id='travel-photos' and name like 'guest/%' $$;

create policy "Add travel files" on storage.objects for insert to anon,authenticated
with check (bucket_id='travel-photos'
    and name ~ '^(guest|admin)/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}[.]jpg$'
    and ((name like 'guest/%' and travel_private.guest_space()) or
         (name like 'admin/%' and public.travel_admin())));
create policy "Inspect travel files" on storage.objects for select to anon,authenticated
using (bucket_id='travel-photos');
create policy "Remove travel files" on storage.objects for delete to authenticated
using (bucket_id='travel-photos' and public.travel_admin());
grant update (category) on public.travel_photos to authenticated;
create policy "Admins edit travel tags" on public.travel_photos for update to authenticated
using ((select public.travel_admin())) with check ((select public.travel_admin()));
commit;
