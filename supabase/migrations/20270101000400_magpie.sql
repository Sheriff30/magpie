-- Magpie, in its own schema: the Supabase project is shared by the portfolio's apps.
create schema if not exists magpie;
grant usage on schema magpie to anon, authenticated, service_role;

create table magpie.decks (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  -- Anyone with the link can see its cards and take a copy. How well they are known stays the owner's.
  is_shared boolean not null default false,
  created_at timestamptz not null default clock_timestamp()
);
create table magpie.cards (
  id uuid primary key default gen_random_uuid(),
  deck_id uuid not null references magpie.decks (id) on delete cascade,
  front text not null check (char_length(front) between 1 and 300),
  back text not null check (char_length(back) between 1 and 600),
  -- When it comes back, and the gap that led there, in days. Null is a card nobody has seen yet.
  due_at timestamptz,
  gap real not null default 0 check (gap between 0 and 3650),
  ease real not null default 2.5 check (ease between 1.3 and 4),
  created_at timestamptz not null default clock_timestamp()
);
create index decks_owner_id_idx on magpie.decks (owner_id, created_at);
create index cards_deck_id_idx on magpie.cards (deck_id, created_at);

alter table magpie.decks enable row level security;
alter table magpie.cards enable row level security;
grant select, delete, insert (name), update (name, is_shared) on magpie.decks to authenticated;
grant select, delete, insert (deck_id, front, back), update (front, back, due_at, gap, ease) on magpie.cards to authenticated;
grant all on all tables in schema magpie to service_role;

create policy "People keep their decks" on magpie.decks for all to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy "People keep their cards" on magpie.cards for all to authenticated
  using (exists (select 1 from magpie.decks d where d.id = deck_id and d.owner_id = (select auth.uid())))
  with check (exists (select 1 from magpie.decks d where d.id = deck_id and d.owner_id = (select auth.uid())));

create function magpie.limit_cards() returns trigger language plpgsql set search_path = '' as $$
begin
  if exists (select 1 from magpie.cards where deck_id in (select deck_id from added) group by deck_id having count(*) > 2000) then
    raise exception 'Too many cards' using errcode = '54000';
  end if;
  return null;
end $$;
create trigger limit_cards after insert on magpie.cards referencing new table as added for each statement execute function magpie.limit_cards();

create function magpie.get_shared(deck uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', d.id, 'name', d.name, 'isMine', d.owner_id is not distinct from (select auth.uid()),
    'cards', coalesce((select jsonb_agg(jsonb_build_object('front', c.front, 'back', c.back) order by c.created_at, c.id) from magpie.cards c where c.deck_id = d.id), '[]'))
  from magpie.decks d where d.id = deck and d.is_shared;
$$;
create function magpie.copy_shared(deck uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := (select auth.uid());
  made uuid;
begin
  if me is null then raise exception 'Sign in first' using errcode = '42501'; end if;
  insert into magpie.decks (owner_id, name) select me, d.name from magpie.decks d where d.id = deck and d.is_shared returning id into made;
  if made is null then raise exception 'Not shared' using errcode = 'P0002'; end if;
  insert into magpie.cards (deck_id, front, back) select made, c.front, c.back from magpie.cards c where c.deck_id = deck order by c.created_at, c.id;
  return made;
end $$;

-- Sample data for someone trying the app without an account. Once each.
create function magpie.fill_demo(language text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := (select auth.uid());
  ar boolean := language = 'ar';
  food uuid; places uuid;
begin
  if me is null then raise exception 'Sign in first' using errcode = '42501'; end if;
  if exists (select 1 from magpie.decks where owner_id = me) then return; end if;
  insert into magpie.decks (owner_id, name) values (me, case when ar then 'إسبانية المائدة' else 'Spanish at the table' end) returning id into food;
  insert into magpie.decks (owner_id, name) values (me, case when ar then 'عواصم تُنسى' else 'Capitals people get wrong' end) returning id into places;
  insert into magpie.cards (deck_id, front, back, due_at, gap, ease)
  select food, v.front, case when ar then v.back_ar else v.back end, now() + make_interval(days => v.due), v.gap, v.ease
  from (values
    ('la cuchara', 'spoon', 'ملعقة', 0, 4, 2.5), ('el tenedor', 'fork', 'شوكة', 0, 4, 2.3), ('el cuchillo', 'knife', 'سكين', 0, 2, 2.1),
    ('la servilleta', 'napkin', 'منديل', 0, 1, 1.9), ('¿Me pasas la sal?', 'Can you pass me the salt?', 'هل تناولني الملح؟', 0, 3, 2.5),
    ('el desayuno', 'breakfast', 'الفطور', 0, 8, 2.6), ('la cena', 'dinner', 'العشاء', 3, 9, 2.6), ('tener hambre', 'to be hungry', 'يشعر بالجوع', 6, 12, 2.7),
    ('la cuenta, por favor', 'the bill, please', 'الحساب من فضلك', 14, 30, 2.8)
  ) v (front, back, back_ar, due, gap, ease);
  insert into magpie.cards (deck_id, front, back) select food, v.front, case when ar then v.back_ar else v.back end
  from (values ('estar lleno', 'to be full', 'يشعر بالشبع'), ('una propina', 'a tip', 'إكرامية'), ('¡Buen provecho!', 'Enjoy your meal!', 'بالهناء والشفاء')) v (front, back, back_ar);
  insert into magpie.cards (deck_id, front, back, due_at, gap, ease)
  select places, case when ar then v.front_ar else v.front end, case when ar then v.back_ar else v.back end, now() + make_interval(days => v.due), v.gap, 2.5
  from (values
    ('Australia', 'أستراليا', 'Canberra', 'كانبرا', 0, 5), ('Türkiye', 'تركيا', 'Ankara', 'أنقرة', 2, 6), ('Brazil', 'البرازيل', 'Brasília', 'برازيليا', 0, 3),
    ('Canada', 'كندا', 'Ottawa', 'أوتاوا', 5, 10), ('Morocco', 'المغرب', 'Rabat', 'الرباط', 9, 20), ('Kazakhstan', 'كازاخستان', 'Astana', 'أستانا', 0, 1)
  ) v (front, front_ar, back, back_ar, due, gap);
  insert into magpie.cards (deck_id, front, back) select places, case when ar then v.front_ar else v.front end, case when ar then v.back_ar else v.back end
  from (values ('Tanzania', 'تنزانيا', 'Dodoma', 'دودوما'), ('New Zealand', 'نيوزيلندا', 'Wellington', 'ويلينغتون')) v (front, front_ar, back, back_ar);
end $$;

revoke execute on all functions in schema magpie from public;
grant execute on function magpie.get_shared to anon, authenticated;
grant execute on function magpie.copy_shared, magpie.fill_demo to authenticated;
