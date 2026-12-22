-- Change CHANGE-THIS-PASSCODE (2 places) to your own long passcode, then run once.
create table public.votes (
  id bigint generated always as identity primary key,
  device uuid not null unique,
  created_at timestamptz not null default now(),
  easiest text not null check (easiest in ('Original WhatsApp','Proposed design')),
  prevents text not null check (prevents in ('Original WhatsApp','Proposed design')),
  vote text not null check (vote in ('Original WhatsApp','Proposed design')),
  why text not null check (char_length(why) between 1 and 500)
);
alter table public.votes enable row level security;
grant insert on public.votes to anon;
create policy "anyone can vote" on public.votes for insert to anon with check (true);

create function public.vote_totals() returns table(vote text, total bigint)
language sql security definer set search_path = '' as
$$ select v.vote, count(*) from public.votes v group by v.vote $$;

create function public.get_responses(pass text) returns setof public.votes
language plpgsql security definer set search_path = '' as $$
begin
  if pass is distinct from 'CHANGE-THIS-PASSCODE' then raise exception 'wrong passcode'; end if;
  return query select * from public.votes order by id;
end $$;

create function public.reset_votes(pass text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if pass is distinct from 'CHANGE-THIS-PASSCODE' then raise exception 'wrong passcode'; end if;
  delete from public.votes where true;
end $$;

grant execute on function public.vote_totals(), public.get_responses(text), public.reset_votes(text) to anon;
