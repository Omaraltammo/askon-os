-- إصلاح: السماح بأنواع النشاط الجديدة (ملاحظة زبون، موافقة زبون، نسخة جاهزة، اقتراح…)
do $$
declare kinds text;
begin
  select string_agg(quote_literal(k), ',') into kinds from (
    select distinct kind as k from public.activity
    union select unnest(array['created','status','comment','mention','assigned','file','note','deleted','updated',
      'proposed','approved','rejected','idea','review','review_ready','client_comment','client_approved','orig'])
  ) s where k is not null;
  alter table public.activity drop constraint if exists activity_kind_check;
  execute 'alter table public.activity add constraint activity_kind_check check (kind in (' || kinds || '))';
end $$;
