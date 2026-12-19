-- v9c: العرض الفني والمالي المتكامل — محتوى العرض (الملخص، التحديات، الوحدات، المراحل، الدفعات)
alter table public.quotes add column if not exists doc jsonb not null default '{}'::jsonb;
alter table public.quotes drop constraint if exists quotes_doc_size;
alter table public.quotes add constraint quotes_doc_size check (pg_column_size(doc) < 60000);
select 'proposal ok' as status;
