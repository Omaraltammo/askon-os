-- حق عرض الأعمال: الزبون بيختار وقت التوقيع الإلكتروني (أوافق / لا أوافق)
drop function if exists public.contract_sign(text, text, text, text, text);
create or replace function public.contract_sign(p_token text, p_name text, p_title text, p_img text, p_ua text, p_portfolio text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare c contracts; sig jsonb; admins uuid[]; need boolean;
begin
  if p_token is null or p_token !~ '^[a-f0-9]{36}$' then return jsonb_build_object('error', 'gone'); end if;
  select * into c from contracts where sign_token = p_token for update;
  if not found or c.status <> 'sent' then return jsonb_build_object('error', 'gone'); end if;
  if p_name is null or char_length(trim(p_name)) < 2 or char_length(p_name) > 120 then return jsonb_build_object('error', 'name'); end if;
  if p_img is null or p_img !~ '^data:image/png;base64,[A-Za-z0-9+/=]+$' or char_length(p_img) > 250000 then return jsonb_build_object('error', 'sig'); end if;
  need := coalesce(c.doc->>'portfolio', '') = 'client' and exists (select 1 from jsonb_array_elements(coalesce(c.doc->'clauses', '[]'::jsonb)) x where x->>'k' = 'portfolio' and coalesce(x->>'on', 'true') <> 'false');
  if need and coalesce(p_portfolio, '') not in ('yes', 'no') then return jsonb_build_object('error', 'portfolio'); end if;
  sig := jsonb_build_object('name', left(trim(p_name), 120), 'title', left(coalesce(trim(p_title), ''), 120), 'img', p_img,
    'ua', left(coalesce(p_ua, ''), 300), 'at', now(), 'hash', md5(c.doc::text), 'portfolio', case when need then p_portfolio else null end);
  update contracts set client_sig = sig, status = 'signed', signed_at = now(), updated_at = now() where id = c.id;
  select coalesce(array_agg(id), '{}') into admins from profiles where is_admin and active;
  insert into activity (actor, kind, detail, targets, project_id, meta)
    values (null, 'contract', left(trim(p_name), 120) || ' وقّع العقد SC-' || to_char(c.created_at, 'YYYY') || '-' || lpad(c.seq::text, 3, '0')
      || case when need then case when p_portfolio = 'yes' then ' · وافق على عرض الشغل' else ' · ما وافق على عرض الشغل' end else '' end, admins, c.project_id,
      jsonb_build_object('contract', c.id, 'client_name', left(trim(p_name), 120)));
  return jsonb_build_object('ok', true, 'at', now(), 'hash', md5(c.doc::text));
end $$;
grant execute on function public.contract_sign(text, text, text, text, text, text) to anon, authenticated;
select 'portfolio ok' as status;
