-- ترقيم متسلسل حسب السجلات الموجودة فعلاً: العقد أو العرض المحذوف ما بيحجز رقم
-- العقود: SC-السنة-الرقم (بيرجع لـ 001 كل سنة)، عروض الأسعار: Q-الرقم
alter table public.contracts alter column seq drop default;
alter table public.quotes alter column seq drop default;

-- إعادة ترقيم الموجود حسب تاريخ الإنشاء
with r as (select id, row_number() over (partition by extract(year from created_at at time zone 'UTC') order by created_at, seq) rn from public.contracts)
update public.contracts c set seq = r.rn from r where r.id = c.id;
with r as (select id, row_number() over (order by created_at, seq) rn from public.quotes)
update public.quotes q set seq = r.rn from r where r.id = q.id;

create or replace function public.askon_next_contract_no() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform pg_advisory_xact_lock(hashtext('askon_contract_no'));
  new.created_at := coalesce(new.created_at, now());
  select coalesce(max(seq), 0) + 1 into new.seq from contracts
    where extract(year from created_at at time zone 'UTC') = extract(year from new.created_at at time zone 'UTC');
  return new;
end $$;
drop trigger if exists contracts_no on public.contracts;
create trigger contracts_no before insert on public.contracts for each row execute function public.askon_next_contract_no();

create or replace function public.askon_next_quote_no() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform pg_advisory_xact_lock(hashtext('askon_quote_no'));
  select coalesce(max(seq), 0) + 1 into new.seq from quotes;
  return new;
end $$;
drop trigger if exists quotes_no on public.quotes;
create trigger quotes_no before insert on public.quotes for each row execute function public.askon_next_quote_no();

-- منع التكرار
create unique index if not exists contracts_year_seq_uq on public.contracts ((extract(year from created_at at time zone 'UTC')), seq);
create unique index if not exists quotes_seq_uq on public.quotes (seq);

select (select count(*) from public.contracts) as contracts, (select coalesce(max(seq),0) from public.contracts) as last_contract_no,
       (select count(*) from public.quotes) as quotes, 'numbering ok' as status;
