-- Миграция 3: функции на сървъра и изгледът за таблото.

-- Профил за всеки нов организатор, но не и за анонимните доброволци
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if not coalesce(new.is_anonymous, false) then
    insert into public.profiles (id, full_name)
    values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''));
  end if;
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- race_id на отчитането се взема от пункта, а не от телефона
create function public.set_passage_race() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  select c.race_id into new.race_id
  from public.checkpoints c where c.id = new.checkpoint_id;
  return new;
end $$;

create trigger passages_set_race
  before insert on public.passages
  for each row execute function public.set_passage_race();

-- Вход на доброволец в пункт с 6-цифрения код
create function public.join_checkpoint(code text)
returns table (checkpoint_id uuid, race_id uuid, checkpoint_name text,
               race_name text, race_status public.race_status)
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare
  cp public.checkpoints%rowtype;
begin
  if auth.uid() is null then
    raise exception 'not signed in' using errcode = '28000';
  end if;
  select * into cp from public.checkpoints c where c.join_code = code;
  if not found then
    raise exception 'invalid code' using errcode = 'P0002';
  end if;
  insert into public.volunteer_sessions (user_id, checkpoint_id)
  values (auth.uid(), cp.id)
  on conflict do nothing;
  return query
    select cp.id, cp.race_id, cp.name, r.name, r.status
    from public.races r where r.id = cp.race_id;
end $$;

-- Участниците за доброволеца: номер, име и телефон за спешни случаи.
-- Доброволецът е най-близо до пострадал бегач, затова вижда телефона,
-- но само за състезанието на пункта, в който е влязъл с код.
create function public.volunteer_participants(p_checkpoint uuid)
returns table (bib integer, full_name text, emergency_phone text)
language sql stable security definer set search_path = '' as $$
  select p.bib, p.full_name, p.emergency_phone
  from public.participants p
  join public.checkpoints c on c.race_id = p.race_id
  where c.id = p_checkpoint and public.volunteers_at(p_checkpoint)
  order by p.bib;
$$;

-- Приема пакет отчитания от телефона и за всяко казва какво е станало:
--   inserted     — ново, записано сега;
--   already_sent — същият запис (същото id) вече е бил приет;
--   duplicate    — друг телефон вече е отчел този бегач в този пункт.
-- security invoker: правилата за достъп (RLS) проверяват всеки ред като доброволеца.
create function public.submit_passages(items jsonb)
returns table (passage_id uuid, result text)
language plpgsql security invoker set search_path = '' as $$
declare
  it jsonb;
  n integer;
begin
  for it in select value from jsonb_array_elements(items) loop
    insert into public.passages (id, checkpoint_id, bib, kind, recorded_at)
    values (
      (it ->> 'id')::uuid,
      (it ->> 'checkpoint_id')::uuid,
      (it ->> 'bib')::integer,
      (it ->> 'kind')::public.passage_kind,
      (it ->> 'recorded_at')::timestamptz
    )
    on conflict do nothing;                    -- и за id, и за (пункт, номер, вид)
    get diagnostics n = row_count;
    passage_id := (it ->> 'id')::uuid;
    result := case
      when n = 1 then 'inserted'
      when exists (select 1 from public.passages p where p.id = passage_id) then 'already_sent'
      else 'duplicate'
    end;
    return next;
  end loop;
end $$;

-- Статусът на всеки участник за таблото. security_invoker = on, за да важи RLS:
-- организаторът вижда само своите състезания.
create view public.runner_status with (security_invoker = on) as
select
  p.race_id, p.bib, p.full_name, p.emergency_phone,
  lp.checkpoint_id as last_checkpoint_id,
  lp.name          as last_checkpoint_name,
  lp.recorded_at   as last_seen_at,
  case
    when exists (
      select 1 from public.passages d
      where d.race_id = p.race_id and d.bib = p.bib and d.kind = 'dnf'
    ) then 'dnf'
    when lp.is_finish then 'finished'
    when lp.checkpoint_id is null then 'not_seen'
    else 'on_course'
  end as status
from public.participants p
-- последният пункт, през който бегачът е минал (най-далечният по трасето)
left join lateral (
  select c.id as checkpoint_id, c.name, c.is_finish, x.recorded_at
  from public.passages x
  join public.checkpoints c on c.id = x.checkpoint_id
  where x.race_id = p.race_id and x.bib = p.bib and x.kind = 'pass'
  order by c.order_index desc, x.recorded_at desc
  limit 1
) lp on true;
