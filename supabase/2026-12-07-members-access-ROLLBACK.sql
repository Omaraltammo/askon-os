-- يرجّع الصلاحيات كما كانت (الكل يقرأ ويكتب، الحذف للمدير)
begin;
do $$ declare r record; begin
  for r in select tablename, policyname from pg_policies where schemaname='public' and ((tablename in ('tasks','notes','projects') and cmd in ('SELECT','INSERT','UPDATE')) or (tablename in ('comments','activity','attachments') and cmd='SELECT')) loop
    execute format('drop policy %I on public.%I', r.policyname, r.tablename);
  end loop; end $$;
create policy "read"  on public.tasks for select to authenticated using (true);
create policy "write" on public.tasks for insert to authenticated with check (true);
create policy "edit"  on public.tasks for update to authenticated using (true);
create policy "read"  on public.notes for select to authenticated using (true);
create policy "write" on public.notes for insert to authenticated with check (true);
create policy "edit"  on public.notes for update to authenticated using (true);
create policy "read"  on public.projects for select to authenticated using (true);
create policy "write" on public.projects for insert to authenticated with check (true);
create policy "edit"  on public.projects for update to authenticated using (true);
create policy "read" on public.comments    for select to authenticated using (true);
create policy "read" on public.activity    for select to authenticated using (true);
create policy "read" on public.attachments for select to authenticated using (true);
commit;
