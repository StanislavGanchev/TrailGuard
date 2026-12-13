-- Миграция 1: таблиците на TrailGuard.
create type public.race_status as enum ('active', 'finished');
create type public.passage_kind as enum ('pass', 'dnf');

-- Организатори; редът се създава сам от тригер (миграция 3)
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  created_at timestamptz not null default now()
);

create table public.races (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid()
    references public.profiles (id) on delete cascade,
  name text not null check (char_length(name) between 3 and 120),
  race_date date not null default current_date,
  status public.race_status not null default 'active',
  route jsonb not null,                       -- [[lng, lat, ele, dist_m], ...]
  distance_m integer not null,
  ascent_m integer not null,
  created_at timestamptz not null default now()
);

-- 6-цифрен код, уникален за всички пунктове
create function public.generate_join_code() returns text
language plpgsql as $$
declare
  code text;
begin
  loop
    code := lpad(floor(random() * 1000000)::int::text, 6, '0');
    exit when not exists (select 1 from public.checkpoints c where c.join_code = code);
  end loop;
  return code;
end $$;

create table public.checkpoints (
  id uuid primary key default gen_random_uuid(),
  race_id uuid not null references public.races (id) on delete cascade,
  name text not null,
  order_index integer not null,
  distance_m integer not null check (distance_m >= 0),
  lat double precision not null,
  lng double precision not null,
  is_finish boolean not null default false,
  join_code text not null unique default public.generate_join_code(),
  unique (race_id, order_index)
);

create table public.participants (
  id uuid primary key default gen_random_uuid(),
  race_id uuid not null references public.races (id) on delete cascade,
  bib integer not null check (bib > 0),
  full_name text not null,
  emergency_phone text,
  unique (race_id, bib)
);

create table public.volunteer_sessions (
  user_id uuid not null references auth.users (id) on delete cascade,
  checkpoint_id uuid not null references public.checkpoints (id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (user_id, checkpoint_id)
);

create table public.passages (
  id uuid primary key,                        -- създава се на телефона
  race_id uuid not null references public.races (id) on delete cascade,
  checkpoint_id uuid not null references public.checkpoints (id) on delete cascade,
  bib integer not null,
  kind public.passage_kind not null default 'pass',
  recorded_at timestamptz not null,           -- часът на телефона при отчитането
  received_at timestamptz not null default now(),
  created_by uuid not null default auth.uid() references auth.users (id),
  -- Едно преминаване и едно отпадане на номер в пункт: втори телефон не дублира бегача
  unique (checkpoint_id, bib, kind)
);

create index passages_race_bib on public.passages (race_id, bib);
