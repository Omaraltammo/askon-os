-- الفواتير والفوترة: فاتورة (INV-السنة-الرقم) + دفعات بإيصال قبض (RC-السنة-الرقم)
-- الترقيم حسب السجلات الموجودة: المسودة ما إلها رقم، والرقم بينعطى لحظة الإصدار

create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  seq int,
  kind text not null default 'standard' check (kind in ('deposit', 'milestone', 'final', 'change', 'standard')),
  status text not null default 'draft' check (status in ('draft', 'issued', 'void')),
  client_id uuid references public.clients(id) on delete set null,
  project_id uuid references public.projects(id) on delete set null,
  contract_id uuid references public.contracts(id) on delete set null,
  quote_id uuid references public.quotes(id) on delete set null,
  to_name text check (to_name is null or char_length(to_name) <= 160),
  doc jsonb not null default '{}'::jsonb check (pg_column_size(doc) < 100000),
  currency text not null default 'USD' check (currency in ('USD', 'SYP', 'EUR')),
  total numeric(16, 2) not null default 0 check (total >= 0),
  issue_date date, due_date date,
  token text unique check (token is null or token ~ '^[a-f0-9]{36}$'),
  askon_sig jsonb check (askon_sig is null or pg_column_size(askon_sig) < 600000),
  ack jsonb check (ack is null or pg_column_size(ack) < 4000),
  signed_file jsonb check (signed_file is null or pg_column_size(signed_file) < 4000),
  created_by uuid references public.profiles(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists invoices_client_idx on public.invoices(client_id);
create index if not exists invoices_project_idx on public.invoices(project_id);
create index if not exists invoices_contract_idx on public.invoices(contract_id);
alter table public.invoices enable row level security;
drop policy if exists "admin" on public.invoices;
create policy "admin" on public.invoices for all to authenticated using (askon_admin()) with check (askon_admin());

create table if not exists public.invoice_payments (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  seq int,
  amount numeric(16, 2) not null check (amount > 0),
  currency text not null default 'USD' check (currency in ('USD', 'SYP', 'EUR')),
  rate numeric(14, 4) check (rate is null or rate > 0),
  amount_inv numeric(16, 2) not null check (amount_inv > 0),
  method text not null default 'cash' check (method in ('cash', 'bank', 'shamcash')),
  paid_on date not null default ((now() at time zone 'Asia/Damascus')::date),
  ref text check (ref is null or char_length(ref) <= 120),
  note text check (note is null or char_length(note) <= 500),
  created_by uuid references public.profiles(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);
create index if not exists invoice_payments_inv_idx on public.invoice_payments(invoice_id);
alter table public.invoice_payments enable row level security;
drop policy if exists "admin" on public.invoice_payments;
create policy "admin" on public.invoice_payments for all to authenticated using (askon_admin()) with check (askon_admin());

-- رقم الفاتورة: بينعطى عند الإصدار = آخر رقم موجود بنفس السنة + 1. الرجوع لمسودة بيحرر الرقم
create or replace function public.askon_invoice_no() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'draft' then new.seq := null; return new; end if;
  if new.seq is null then
    perform pg_advisory_xact_lock(hashtext('askon_invoice_no'));
    new.issue_date := coalesce(new.issue_date, (now() at time zone 'Asia/Damascus')::date);
    select coalesce(max(seq), 0) + 1 into new.seq from invoices
      where seq is not null and id <> new.id and extract(year from issue_date) = extract(year from new.issue_date);
  end if;
  return new;
end $$;
drop trigger if exists invoices_no on public.invoices;
create trigger invoices_no before insert or update on public.invoices for each row execute function public.askon_invoice_no();

create or replace function public.askon_receipt_no() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform pg_advisory_xact_lock(hashtext('askon_receipt_no'));
  select coalesce(max(seq), 0) + 1 into new.seq from invoice_payments where extract(year from paid_on) = extract(year from new.paid_on);
  return new;
end $$;
drop trigger if exists invoice_payments_no on public.invoice_payments;
create trigger invoice_payments_no before insert on public.invoice_payments for each row execute function public.askon_receipt_no();

create unique index if not exists invoices_year_seq_uq on public.invoices ((extract(year from issue_date)), seq) where seq is not null;
create unique index if not exists invoice_payments_year_seq_uq on public.invoice_payments ((extract(year from paid_on)), seq);

-- ملفات الفواتير الموقّعة (صورة أو PDF) — للمدراء فقط
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('invoice-files', 'invoice-files', false, 15728640, array['application/pdf', 'image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists "invoice files admin read" on storage.objects;
create policy "invoice files admin read" on storage.objects for select to authenticated using (bucket_id = 'invoice-files' and askon_admin());
drop policy if exists "invoice files admin insert" on storage.objects;
create policy "invoice files admin insert" on storage.objects for insert to authenticated with check (bucket_id = 'invoice-files' and askon_admin());
drop policy if exists "invoice files admin delete" on storage.objects;
create policy "invoice files admin delete" on storage.objects for delete to authenticated using (bucket_id = 'invoice-files' and askon_admin());

-- رابط الفاتورة للعميل (بدون حساب): عرض + تأكيد الاستلام
create or replace function public.invoice_view(p_token text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare i invoices; paid numeric; pays jsonb;
begin
  if p_token is null or p_token !~ '^[a-f0-9]{36}$' then return jsonb_build_object('error', 'gone'); end if;
  select * into i from invoices where token = p_token and status = 'issued';
  if not found then return jsonb_build_object('error', 'gone'); end if;
  select coalesce(sum(amount_inv), 0) into paid from invoice_payments where invoice_id = i.id;
  select coalesce(jsonb_agg(jsonb_build_object('seq', seq, 'paid_on', paid_on, 'amount', amount, 'currency', currency, 'amount_inv', amount_inv, 'method', method) order by paid_on, seq), '[]'::jsonb)
    into pays from invoice_payments where invoice_id = i.id;
  return jsonb_build_object('seq', i.seq, 'kind', i.kind, 'doc', i.doc, 'issue_date', i.issue_date, 'due_date', i.due_date, 'total', i.total, 'currency', i.currency,
    'paid', paid, 'payments', pays, 'askon_sig', i.askon_sig, 'ack', i.ack);
end $$;

create or replace function public.invoice_ack(p_token text, p_name text, p_ua text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare i invoices; admins uuid[];
begin
  if p_token is null or p_token !~ '^[a-f0-9]{36}$' then return jsonb_build_object('error', 'gone'); end if;
  select * into i from invoices where token = p_token and status = 'issued' for update;
  if not found then return jsonb_build_object('error', 'gone'); end if;
  if i.ack is not null then return jsonb_build_object('ok', true, 'at', i.ack->>'at'); end if;
  if p_name is null or char_length(trim(p_name)) < 2 or char_length(p_name) > 120 then return jsonb_build_object('error', 'name'); end if;
  update invoices set ack = jsonb_build_object('name', left(trim(p_name), 120), 'at', now(), 'ua', left(coalesce(p_ua, ''), 300)), updated_at = now() where id = i.id;
  select coalesce(array_agg(id), '{}') into admins from profiles where is_admin and active;
  insert into activity (actor, kind, detail, targets, project_id, meta)
    values (null, 'invoice', left(trim(p_name), 120) || ' أكّد استلام الفاتورة INV-' || to_char(i.issue_date, 'YYYY') || '-' || lpad(i.seq::text, 3, '0'), admins, i.project_id,
      jsonb_build_object('invoice', i.id, 'client_name', left(trim(p_name), 120)));
  return jsonb_build_object('ok', true, 'at', now());
end $$;
grant execute on function public.invoice_view(text), public.invoice_ack(text, text, text) to anon, authenticated;

-- نوع نشاط جديد: invoice
do $$
declare kinds text;
begin
  select string_agg(quote_literal(k), ',') into kinds from (
    select distinct kind as k from public.activity
    union select unnest(array['created','status','comment','mention','assigned','file','note','deleted','updated',
      'proposed','approved','rejected','idea','review','review_ready','client_comment','client_approved','orig','shoot','contract','invoice'])
  ) s where k is not null;
  alter table public.activity drop constraint if exists activity_kind_check;
  execute 'alter table public.activity add constraint activity_kind_check check (kind in (' || kinds || '))';
end $$;

create or replace function public.askon_push_queue(k text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare cur timestamptz; out jsonb; mx timestamptz;
begin
  if not askon_cron_ok(k) then return '[]'::jsonb; end if;
  select coalesce((select value::timestamptz from app_secrets where key = 'push_cursor'), now() - interval '2 minutes') into cur;
  select max(created_at) into mx from activity where created_at > cur;
  if mx is null then return '[]'::jsonb; end if;
  select coalesce(jsonb_agg(x), '[]'::jsonb) into out from (
    select jsonb_build_object('kind', a.kind, 'detail', left(coalesce(a.detail, ''), 160), 'task', a.task_id, 'project', a.project_id, 'meta', a.meta,
      'actor', coalesce((select name from profiles where id = a.actor), a.meta->>'client_name', 'العميل'),
      'title', coalesce((select title from tasks where id = a.task_id), (select name from projects where id = a.project_id), ''),
      'subs', (select coalesce(jsonb_agg(jsonb_build_object('endpoint', s.endpoint, 'p256dh', s.p256dh, 'auth', s.auth)), '[]'::jsonb)
               from push_subs s where s.user_id = any(coalesce(a.targets, '{}')) and s.user_id is distinct from a.actor)) as x
    from activity a
    where a.created_at > cur and a.created_at <= mx and a.kind in ('mention', 'assigned', 'comment', 'client_comment', 'client_approved', 'approved', 'rejected', 'proposed', 'review_ready', 'shoot', 'contract', 'invoice')
    order by a.created_at limit 100) q;
  insert into app_secrets (key, value) values ('push_cursor', mx::text) on conflict (key) do update set value = excluded.value, updated_at = now();
  return out;
end $$;

-- إشعار الصباح: للمدراء الفواتير المستحقة خلال يومين والمتأخرة
create or replace function public.askon_morning(k text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare out jsonb; today date := (now() at time zone 'Asia/Damascus')::date; lastday text;
begin
  if not askon_cron_ok(k) then return '[]'::jsonb; end if;
  if (now() at time zone 'Asia/Damascus')::time < time '08:30' then return '[]'::jsonb; end if;
  select value into lastday from app_secrets where key = 'morning_day';
  if lastday = today::text then return '[]'::jsonb; end if;
  insert into app_secrets (key, value) values ('morning_day', today::text) on conflict (key) do update set value = excluded.value, updated_at = now();
  with u as (select p.id, p.is_admin from profiles p where p.active),
  inv as (select i.due_date from invoices i where i.status = 'issued' and i.due_date is not null
            and coalesce((select sum(amount_inv) from invoice_payments ip where ip.invoice_id = i.id), 0) < i.total - 0.005),
  s as (
    select u.id,
      (select count(*) from tasks t where t.status <> 'completed' and t.due_date = today and (u.id = any(t.assignee_ids) or t.assignee_id = u.id)) as today_n,
      (select count(*) from tasks t where t.status <> 'completed' and t.due_date < today and (u.id = any(t.assignee_ids) or t.assignee_id = u.id)) as late_n,
      (select count(*) from shoots sh where sh.date = today and (u.id = any(sh.crew) or u.is_admin)) as shoot_n,
      (select count(*) from review_comments c join review_versions v on v.id = c.version_id join review_assets a on a.id = v.asset_id
         where c.source = 'client' and not c.resolved and (u.is_admin or a.owner_id = u.id)) as notes_n,
      case when u.is_admin then (select count(*) from inv where inv.due_date between today and today + 2) else 0 end as inv_due_n,
      case when u.is_admin then (select count(*) from inv where inv.due_date < today) else 0 end as inv_late_n
    from u)
  select coalesce(jsonb_agg(jsonb_build_object('user', s.id,
      'body', concat_ws(' · ', case when s.today_n > 0 then s.today_n || ' مهام اليوم' end, case when s.shoot_n > 0 then s.shoot_n || ' تصوير' end,
                        case when s.late_n > 0 then s.late_n || ' مهام متأخرة' end, case when s.notes_n > 0 then s.notes_n || ' ملاحظات من العملاء' end,
                        case when s.inv_due_n > 0 then s.inv_due_n || ' فواتير مستحقة قريباً' end, case when s.inv_late_n > 0 then s.inv_late_n || ' فواتير متأخرة' end),
      'subs', (select coalesce(jsonb_agg(jsonb_build_object('endpoint', ps.endpoint, 'p256dh', ps.p256dh, 'auth', ps.auth)), '[]'::jsonb) from push_subs ps where ps.user_id = s.id))), '[]'::jsonb)
  into out from s where (s.today_n + s.late_n + s.shoot_n + s.notes_n + s.inv_due_n + s.inv_late_n) > 0;
  return out;
end $$;
revoke all on function public.askon_morning(text) from public;
grant execute on function public.askon_morning(text) to anon, authenticated;

select (select count(*) from public.invoices) as invoices, 'invoices ok' as status;
