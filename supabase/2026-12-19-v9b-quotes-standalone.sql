-- v9b: عروض الأسعار صارت قسم مستقل للمدراء — العرض ممكن يكون لأي زبون، مو شرط يكون من العملاء
alter table public.quotes alter column client_id drop not null;
alter table public.quotes drop constraint if exists quotes_client_id_fkey;
alter table public.quotes add constraint quotes_client_id_fkey foreign key (client_id) references public.clients(id) on delete set null;
alter table public.quotes add column if not exists to_name text check (to_name is null or char_length(to_name) <= 160);
alter table public.quotes add column if not exists to_contact text check (to_contact is null or char_length(to_contact) <= 300);
update public.quotes q set to_name = c.name from public.clients c where q.client_id = c.id and q.to_name is null;

-- توقيع وختم الشركة: محفوظين بقاعدة البيانات وبس المدراء بيقدروا يشوفوهن (مو ملفات عامة بالموقع)
create table if not exists public.brand_assets (
  key text primary key check (key in ('sign', 'stamp')),
  data text not null check (data like 'data:image/png;base64,%' and char_length(data) < 400000),
  updated_at timestamptz not null default now()
);
alter table public.brand_assets enable row level security;
drop policy if exists "admin read" on public.brand_assets; create policy "admin read" on public.brand_assets for select to authenticated using (askon_admin());
drop policy if exists "admin write" on public.brand_assets; create policy "admin write" on public.brand_assets for all to authenticated using (askon_admin()) with check (askon_admin());
-- الصور نفسها بيرفعها المدير من قسم عروض الأسعار (ما بتنحط بالكود ولا على GitHub)

select (select count(*) from public.quotes) as quotes, (select count(*) from public.brand_assets) as brand, 'quotes ok' as status;
