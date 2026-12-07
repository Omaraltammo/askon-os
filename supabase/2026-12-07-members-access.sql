-- AskON OS — إدارة الأعضاء وصلاحيات اللوحات والوحدات
-- آمن لإعادة التشغيل. كل الأعضاء الحاليين يحتفظون بنفس وصولهم الكامل.
begin;

-- 1) أعمدة جديدة على ملف العضو
alter table public.profiles add column if not exists access jsonb   not null default '{}'::jsonb;
alter table public.profiles add column if not exists units  text[]  not null default '{}'::text[];
alter table public.profiles add column if not exists active boolean not null default true;

-- الأعضاء الحاليون: كل اللوحات تعديل + كل الوحدات (نفس الوضع الحالي تماماً)
update public.profiles
   set access = '{"today":"edit","board":"edit","projects":"edit","table":"edit","calendar":"edit","notes":"edit","team":"view"}'::jsonb,
       units  = array['strategy','creative','operations','events','language']
 where access = '{}'::jsonb;

-- 2) دوال الصلاحيات (تقرأ ملف المستخدم الحالي فقط)
create or replace function public.askon_level(sec text) returns text
language sql stable security definer set search_path = public as $$
  select case when p.is_admin then 'edit' when not p.active then 'none'
              else coalesce(nullif(p.access->>sec, ''), 'none') end
    from public.profiles p where p.id = auth.uid()
$$;

create or replace function public.askon_can(kind text) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((
    select case
      when p.is_admin then true
      when not p.active then false
      when kind = 'tasks_read'     then exists (select 1 from jsonb_each_text(p.access) a where a.key in ('today','board','table','calendar','projects') and a.value in ('view','edit'))
      when kind = 'tasks_write'    then exists (select 1 from jsonb_each_text(p.access) a where a.key in ('today','board','table','calendar','projects') and a.value = 'edit')
      when kind = 'projects_read'  then exists (select 1 from jsonb_each_text(p.access) a where a.key in ('today','board','table','calendar','projects') and a.value in ('view','edit'))
      when kind = 'projects_write' then coalesce(p.access->>'projects','none') = 'edit'
      when kind = 'notes_read'     then coalesce(p.access->>'notes','none') in ('view','edit')
      when kind = 'notes_write'    then coalesce(p.access->>'notes','none') = 'edit'
      else false end
    from public.profiles p where p.id = auth.uid()), false)
$$;

create or replace function public.askon_unit_ok(u text) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select p.is_admin or (p.active and (u is null or u = any(p.units))) from public.profiles p where p.id = auth.uid()), false)
$$;

create or replace function public.askon_mine(assignees uuid[], single uuid) returns boolean
language sql stable as $$ select auth.uid() = any(coalesce(assignees, '{}'::uuid[])) or single = auth.uid() $$;

grant execute on function public.askon_level(text), public.askon_can(text), public.askon_unit_ok(text), public.askon_mine(uuid[], uuid) to authenticated;

-- 3) المهام: تظهر فقط لمن له لوحة مهام، ومن وحداته أو المسندة إليه
do $$ declare r record; begin
  for r in select tablename, policyname from pg_policies where schemaname = 'public' and tablename in ('tasks','notes') and cmd in ('SELECT','INSERT','UPDATE') loop
    execute format('drop policy %I on public.%I', r.policyname, r.tablename);
  end loop; end $$;
create policy "read"  on public.tasks for select to authenticated using (askon_can('tasks_read') and (askon_unit_ok(unit) or askon_mine(assignee_ids, assignee_id)));
create policy "write" on public.tasks for insert to authenticated with check (askon_can('tasks_write') and askon_unit_ok(unit));
create policy "edit"  on public.tasks for update to authenticated using (askon_can('tasks_write') and (askon_unit_ok(unit) or askon_mine(assignee_ids, assignee_id))) with check (askon_can('tasks_write'));

-- 4) الأفكار
create policy "read"  on public.notes for select to authenticated using (askon_can('notes_read') and askon_unit_ok(unit));
create policy "write" on public.notes for insert to authenticated with check (askon_can('notes_write') and askon_unit_ok(unit));
create policy "edit"  on public.notes for update to authenticated using (askon_can('notes_write') and askon_unit_ok(unit)) with check (askon_can('notes_write'));

-- 5) المشاريع
do $$ declare r record; begin
  for r in select policyname from pg_policies where schemaname = 'public' and tablename = 'projects' and cmd in ('SELECT','INSERT','UPDATE') loop
    execute format('drop policy %I on public.projects', r.policyname);
  end loop; end $$;
create policy "read"  on public.projects for select to authenticated using (askon_can('projects_read'));
create policy "write" on public.projects for insert to authenticated with check (askon_can('projects_write'));
create policy "edit"  on public.projects for update to authenticated using (askon_can('projects_write')) with check (askon_can('projects_write'));

-- 6) التعليقات والنشاط والمرفقات: تتبع المهمة (إذا ما بتشوف المهمة ما بتشوف تعليقاتها)
do $$ declare r record; begin
  for r in select tablename, policyname from pg_policies where schemaname = 'public' and tablename in ('comments','activity','attachments') and cmd = 'SELECT' loop
    execute format('drop policy %I on public.%I', r.policyname, r.tablename);
  end loop; end $$;
create policy "read" on public.comments    for select to authenticated using (exists (select 1 from public.tasks t where t.id = task_id));
create policy "read" on public.activity    for select to authenticated using (task_id is null or exists (select 1 from public.tasks t where t.id = task_id));
create policy "read" on public.attachments for select to authenticated using (exists (select 1 from public.tasks t where t.id = task_id));

commit;
