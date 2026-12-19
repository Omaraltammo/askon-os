-- AskON OS v9 — الإنتاج (تصوير + معدات)، عروض الأسعار والدفعات، بوابة الزبون، تقويم المحتوى، الأرشيف، ملخص الصبح.
-- شغّل الملف مرة وحدة بمحرر SQL في Supabase.

-- ============ 1) المعدات ============
create table if not exists public.gear (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  kind text check (kind is null or char_length(kind) <= 40),
  serial text check (serial is null or char_length(serial) <= 80),
  notes text check (notes is null or char_length(notes) <= 400),
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.gear enable row level security;
drop policy if exists "read" on public.gear;  create policy "read"  on public.gear for select to authenticated using (askon_active());
drop policy if exists "write" on public.gear; create policy "write" on public.gear for all to authenticated using (askon_admin()) with check (askon_admin());
insert into public.gear (name, kind)
select x.n, x.k from (values ('Sony FX3', 'كاميرا'), ('عدسة 24–70', 'عدسة'), ('Sony V5', 'كاميرا'), ('عدسة 70–200', 'عدسة'), ('DJI Ronin', 'غيمبل'), ('ترايبود', 'حامل'), ('كاميرا 360', 'كاميرا'), ('إضاءة', 'إضاءة')) as x(n, k)
where not exists (select 1 from public.gear);

-- ============ 2) أيام التصوير (ورقة التصوير) ============
create table if not exists public.shoots (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.projects(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 160),
  date date not null,
  call_time time, end_time time,
  location text check (location is null or char_length(location) <= 200),
  map_url text check (map_url is null or map_url ~* '^https?://'),
  contact text check (contact is null or char_length(contact) <= 160),
  notes text check (notes is null or char_length(notes) <= 3000),
  shots jsonb not null default '[]'::jsonb,
  crew uuid[] not null default '{}',
  created_by uuid references public.profiles(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);
create index if not exists shoots_date_idx on public.shoots(date);
alter table public.shoots enable row level security;
drop policy if exists "read" on public.shoots;  create policy "read"  on public.shoots for select to authenticated using (askon_active());
drop policy if exists "ins" on public.shoots;   create policy "ins"   on public.shoots for insert to authenticated with check (askon_active());
drop policy if exists "upd" on public.shoots;   create policy "upd"   on public.shoots for update to authenticated using (askon_active()) with check (askon_active());
drop policy if exists "del" on public.shoots;   create policy "del"   on public.shoots for delete to authenticated using (askon_admin() or created_by = auth.uid());

-- ============ 3) حجز المعدات ============
create table if not exists public.gear_bookings (
  id uuid primary key default gen_random_uuid(),
  gear_id uuid not null references public.gear(id) on delete cascade,
  shoot_id uuid references public.shoots(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  date_from date not null, date_to date not null check (date_to >= date_from),
  holder uuid references public.profiles(id) on delete set null,
  note text check (note is null or char_length(note) <= 200),
  created_by uuid references public.profiles(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);
create index if not exists gb_dates_idx on public.gear_bookings(gear_id, date_from, date_to);
alter table public.gear_bookings enable row level security;
drop policy if exists "read" on public.gear_bookings; create policy "read" on public.gear_bookings for select to authenticated using (askon_active());
drop policy if exists "ins" on public.gear_bookings;  create policy "ins"  on public.gear_bookings for insert to authenticated with check (askon_active());
drop policy if exists "upd" on public.gear_bookings;  create policy "upd"  on public.gear_bookings for update to authenticated using (askon_admin() or created_by = auth.uid() or holder = auth.uid()) with check (askon_active());
drop policy if exists "del" on public.gear_bookings;  create policy "del"  on public.gear_bookings for delete to authenticated using (askon_admin() or created_by = auth.uid() or holder = auth.uid());

-- ============ 4) عروض الأسعار (للمدير) ============
create table if not exists public.quotes (
  id uuid primary key default gen_random_uuid(),
  seq bigserial,
  client_id uuid not null references public.clients(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  title text not null check (char_length(title) between 1 and 160),
  items jsonb not null default '[]'::jsonb,
  currency text not null default 'USD' check (currency in ('USD', 'SYP', 'EUR')),
  discount numeric not null default 0 check (discount >= 0),
  status text not null default 'draft' check (status in ('draft', 'sent', 'accepted', 'rejected')),
  valid_until date,
  notes text check (notes is null or char_length(notes) <= 3000),
  created_by uuid references public.profiles(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.quotes enable row level security;
drop policy if exists "admin" on public.quotes; create policy "admin" on public.quotes for all to authenticated using (askon_admin()) with check (askon_admin());

-- ============ 5) الدفعات: موعد الدفعة الجاية لكل مشروع ============
alter table public.projects add column if not exists pay_due date;
alter table public.projects add column if not exists pay_note text check (pay_note is null or char_length(pay_note) <= 300);

-- ============ 6) بوابة الزبون: رابط واحد لكل عميل ============
create table if not exists public.client_links (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  token text not null unique default encode(gen_random_bytes(18), 'hex'),
  active boolean not null default true,
  created_by uuid references public.profiles(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);
alter table public.client_links enable row level security;
drop policy if exists "team" on public.client_links; create policy "team" on public.client_links for all to authenticated using (askon_admin() or askon_can('projects_write')) with check (askon_admin() or askon_can('projects_write'));

create or replace function public.client_portal(p_token text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare l client_links; c clients;
begin
  if p_token is null or p_token !~ '^[a-f0-9]{36}$' then return jsonb_build_object('error', 'gone'); end if;
  select * into l from client_links where token = p_token and active;
  if not found then return jsonb_build_object('error', 'gone'); end if;
  select * into c from clients where id = l.client_id;
  return jsonb_build_object(
    'client', c.name,
    'projects', coalesce((select jsonb_agg(jsonb_build_object(
        'name', p.name, 'status', p.status, 'deadline', p.deadline,
        'deliveries', coalesce((select jsonb_agg(jsonb_build_object(
            'title', a.title, 'status', a.status, 'due', a.due,
            'version', (select max(v.n) from review_versions v where v.asset_id = a.id and v.state = 'ready' and v.shared),
            'link', (select k.token from review_links k where k.asset_id = a.id and k.active and (k.expires_at is null or k.expires_at > now()) and k.pass_hash is null order by k.created_at desc limit 1)
          ) order by a.created_at) from review_assets a where a.project_id = p.id), '[]'::jsonb)
      ) order by (p.status = 'active') desc, p.deadline nulls last) from projects p where p.client_id = c.id and p.status in ('active', 'delivered', 'done')), '[]'::jsonb),
    'content', coalesce((select jsonb_agg(jsonb_build_object('date', ci.date, 'platform', ci.platform, 'kind', ci.kind, 'title', ci.title, 'status', ci.status,
        'link', (select k.token from review_links k where k.asset_id = ci.asset_id and k.active and (k.expires_at is null or k.expires_at > now()) and k.pass_hash is null order by k.created_at desc limit 1)) order by ci.date)
      from content_items ci where ci.client_id = c.id and ci.date >= current_date - 7 and ci.date <= current_date + 45 and ci.status in ('ready', 'approved', 'published')), '[]'::jsonb)
  );
end $$;

-- ============ 7) تقويم المحتوى ============
create table if not exists public.content_items (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  date date not null,
  platform text not null default 'instagram' check (platform in ('instagram', 'facebook', 'tiktok', 'youtube', 'linkedin', 'x', 'other')),
  kind text not null default 'post' check (kind in ('post', 'reel', 'story', 'carousel', 'video')),
  title text not null check (char_length(title) between 1 and 160),
  caption text check (caption is null or char_length(caption) <= 4000),
  status text not null default 'planned' check (status in ('planned', 'making', 'ready', 'approved', 'published')),
  asset_id uuid references public.review_assets(id) on delete set null,
  owner_id uuid references public.profiles(id) on delete set null,
  link text check (link is null or link ~* '^https?://'),
  created_by uuid references public.profiles(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);
create index if not exists ci_date_idx on public.content_items(date);
alter table public.content_items enable row level security;
drop policy if exists "read" on public.content_items; create policy "read" on public.content_items for select to authenticated using (askon_active());
drop policy if exists "ins" on public.content_items;  create policy "ins"  on public.content_items for insert to authenticated with check (askon_active());
drop policy if exists "upd" on public.content_items;  create policy "upd"  on public.content_items for update to authenticated using (askon_active()) with check (askon_active());
drop policy if exists "del" on public.content_items;  create policy "del"  on public.content_items for delete to authenticated using (askon_admin() or created_by = auth.uid());

-- بوابة الزبون محتاجة جدول المحتوى، فمنعطي الصلاحية بعد ما ينعمل
revoke all on function public.client_portal(text) from public;
grant execute on function public.client_portal(text) to anon, authenticated;

-- ============ 8) الأرشيف: وين المادة الخام ============
alter table public.review_assets add column if not exists raw_location text check (raw_location is null or char_length(raw_location) <= 300);

-- ============ 9) ملخص الصبح (إشعار مرة باليوم الساعة 8:30 بتوقيت دمشق) ============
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
  s as (
    select u.id,
      (select count(*) from tasks t where t.status <> 'completed' and t.due_date = today and (u.id = any(t.assignee_ids) or t.assignee_id = u.id)) as today_n,
      (select count(*) from tasks t where t.status <> 'completed' and t.due_date < today and (u.id = any(t.assignee_ids) or t.assignee_id = u.id)) as late_n,
      (select count(*) from shoots sh where sh.date = today and (u.id = any(sh.crew) or u.is_admin)) as shoot_n,
      (select count(*) from review_comments c join review_versions v on v.id = c.version_id join review_assets a on a.id = v.asset_id
         where c.source = 'client' and not c.resolved and (u.is_admin or a.owner_id = u.id)) as notes_n
    from u)
  select coalesce(jsonb_agg(jsonb_build_object('user', s.id,
      'body', concat_ws(' · ', case when s.today_n > 0 then s.today_n || ' شغلات اليوم' end, case when s.shoot_n > 0 then s.shoot_n || ' تصوير' end,
                        case when s.late_n > 0 then s.late_n || ' متأخرة' end, case when s.notes_n > 0 then s.notes_n || ' ملاحظات زبون' end),
      'subs', (select coalesce(jsonb_agg(jsonb_build_object('endpoint', ps.endpoint, 'p256dh', ps.p256dh, 'auth', ps.auth)), '[]'::jsonb) from push_subs ps where ps.user_id = s.id))), '[]'::jsonb)
  into out from s where (s.today_n + s.late_n + s.shoot_n + s.notes_n) > 0;
  return out;
end $$;
revoke all on function public.askon_morning(text) from public;
grant execute on function public.askon_morning(text) to anon, authenticated;

select (select count(*) from public.gear) as gear, 'v9 ok' as status;
