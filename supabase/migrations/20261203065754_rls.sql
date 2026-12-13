-- Миграция 2: правата. RLS е включен на всяка таблица; без правило таблицата не връща нищо.
alter table public.profiles enable row level security;
alter table public.races enable row level security;
alter table public.checkpoints enable row level security;
alter table public.participants enable row level security;
alter table public.volunteer_sessions enable row level security;
alter table public.passages enable row level security;

-- Помощни функции (security definer), за да не се викат правилата едно друго в кръг
create function public.owns_race(r uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.races where id = r and owner_id = auth.uid()
  );
$$;

create function public.volunteers_at(c uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.volunteer_sessions
    where checkpoint_id = c and user_id = auth.uid()
  );
$$;

create function public.is_anonymous() returns boolean
language sql stable as $$
  select coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false);
$$;

-- Профил: само собственикът
create policy profile_select on public.profiles
  for select to authenticated using (id = auth.uid());
create policy profile_update on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- Състезания: само собственикът; анонимните (доброволците) не могат да създават
create policy race_owner on public.races
  for all to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid() and not public.is_anonymous());

-- Пунктове: организаторът всичко, доброволецът чете своя
create policy cp_owner on public.checkpoints
  for all to authenticated
  using (public.owns_race(race_id)) with check (public.owns_race(race_id));
create policy cp_volunteer_read on public.checkpoints
  for select to authenticated using (public.volunteers_at(id));

-- Участници: само организаторът (доброволците ги получават през функция volunteer_participants)
create policy part_owner on public.participants
  for all to authenticated
  using (public.owns_race(race_id)) with check (public.owns_race(race_id));

-- Сесии на доброволците: чете се само собствената; създава ги само join_checkpoint
create policy vs_read on public.volunteer_sessions
  for select to authenticated using (user_id = auth.uid());

-- Отчитания: доброволецът само добавя в своя пункт; организаторът чете своите състезания
create policy pass_insert on public.passages
  for insert to authenticated
  with check (created_by = auth.uid() and public.volunteers_at(checkpoint_id));
create policy pass_read_own on public.passages
  for select to authenticated using (created_by = auth.uid());
create policy pass_read_owner on public.passages
  for select to authenticated using (public.owns_race(race_id));
