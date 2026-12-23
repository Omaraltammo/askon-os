/* AskON — غرفة العرض (review.askonltd.com)
 * - رفع الفيديو على قطع إلى R2 (نسخة مراجعة + نسخة أصلية)
 * - تشغيل بروابط مؤقتة موقّعة، مع دعم القفز (Range)
 * - صفحة الزبون: يشوف الفيديو ويعلّق على الثانية، ويوافق على النسخة
 * - إشعارات Web Push: تذكيرات، ذكر، ملاحظات الزبون، الملخص الأسبوعي
 * Bindings: BUCKET (R2) · Vars: SUPABASE_URL, SUPABASE_ANON_KEY, OS_ORIGIN
 * المفاتيح السرية بيولّدها الـWorker بنفسه وبيخزّنها بـ R2 (_sys/keys.json) — ما حدا بيكتبها بإيده.
 */
const PART = 50 * 1024 * 1024;
/* حدود الرفع: نسخة المراجعة فيديو فقط حتى 5GB، والأصلية فيديو/صوت/صور/PDF/ZIP حتى 50GB */
const MAX = {review: 5 * 1024 ** 3, orig: 50 * 1024 ** 3};
const VIDEO = {mp4: 'video/mp4', m4v: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm'};
const TYPES = {review: VIDEO, orig: {...VIDEO, mxf: 'application/mxf', mkv: 'video/x-matroska', avi: 'video/x-msvideo', wav: 'audio/wav', mp3: 'audio/mpeg', m4a: 'audio/mp4',
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', tif: 'image/tiff', tiff: 'image/tiff', webp: 'image/webp', pdf: 'application/pdf', zip: 'application/zip'}};
const extOf = n => (String(n || '').toLowerCase().match(/\.([a-z0-9]{2,5})$/) || [])[1] || '';
const enc = new TextEncoder();
const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = s => { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return Uint8Array.from(atob(s), c => c.charCodeAt(0)); };
const strB64u = s => b64u(enc.encode(s));
const strUnb64u = s => new TextDecoder().decode(unb64u(s));
const rnd = n => crypto.getRandomValues(new Uint8Array(n));
const hex = u8 => [...u8].map(b => b.toString(16).padStart(2, '0')).join('');
const concat = (...a) => { const n = a.reduce((s, x) => s + x.length, 0), o = new Uint8Array(n); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/* ---------- مفاتيح النظام (بتنولد مرة وحدة) ---------- */
let KEYS = null;
async function keys(env) {
  if (KEYS) return KEYS;
  const o = await env.BUCKET.get('_sys/keys.json');
  if (o) { KEYS = await o.json(); return KEYS; }
  const kp = await crypto.subtle.generateKey({name: 'ECDSA', namedCurve: 'P-256'}, true, ['sign', 'verify']);
  const pubRaw = await crypto.subtle.exportKey('raw', kp.publicKey), privJwk = await crypto.subtle.exportKey('jwk', kp.privateKey);
  KEYS = {hmac: b64u(rnd(32)), cron: hex(rnd(32)), vapidPublic: b64u(pubRaw), vapidPrivate: privJwk, created: new Date().toISOString()};
  await env.BUCKET.put('_sys/keys.json', JSON.stringify(KEYS), {httpMetadata: {contentType: 'application/json'}});
  return KEYS;
}
async function hmac(env, msg) {
  const k = await keys(env), key = await crypto.subtle.importKey('raw', unb64u(k.hmac), {name: 'HMAC', hash: 'SHA-256'}, false, ['sign']);
  return b64u(await crypto.subtle.sign('HMAC', key, enc.encode(msg)));
}

/* ---------- Supabase ---------- */
const sbHeaders = (env, jwt) => ({apikey: env.SUPABASE_ANON_KEY, Authorization: 'Bearer ' + (jwt || env.SUPABASE_ANON_KEY), 'Content-Type': 'application/json'});
async function rpc(env, fn, args, jwt) {
  const r = await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/${fn}`, {method: 'POST', headers: sbHeaders(env, jwt), body: JSON.stringify(args || {})});
  const t = await r.text(); let j = null; try { j = t ? JSON.parse(t) : null; } catch (e) {}
  if (!r.ok) throw new HttpError(r.status === 401 ? 401 : 400, (j && (j.message || j.hint)) || 'db');
  return j;
}
async function rest(env, path, jwt) {
  const r = await fetch(`${env.SUPABASE_URL}/rest/v1/${path}`, {headers: sbHeaders(env, jwt)});
  if (!r.ok) throw new HttpError(r.status === 401 ? 401 : 400, 'db');
  return r.json();
}
const USERS = new Map();
async function user(env, req) {
  const jwt = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!jwt || jwt.length < 40) throw new HttpError(401, 'login');
  const c = USERS.get(jwt); if (c && c.exp > Date.now()) return {id: c.id, jwt};
  const r = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, {headers: {apikey: env.SUPABASE_ANON_KEY, Authorization: 'Bearer ' + jwt}});
  if (!r.ok) throw new HttpError(401, 'login');
  const u = await r.json(); if (!u || !u.id) throw new HttpError(401, 'login');
  if (USERS.size > 500) USERS.clear();
  USERS.set(jwt, {id: u.id, exp: Date.now() + 5 * 60e3});
  return {id: u.id, jwt};
}
async function versionFor(env, u, v) {
  if (!UUID.test(v || '')) throw new HttpError(400, 'version');
  const rows = await rest(env, `review_versions?id=eq.${v}&select=id,asset_id,file_key,file_name,orig_key,orig_name,uploaded_by,state`, u.jwt);
  if (!rows.length) throw new HttpError(404, 'version');
  return rows[0];
}
const prefixOf = ver => `v/${ver.asset_id}/${ver.id}/`;
/* مفتاح الرفع لازم يكون لنفس النسخة، والعضو مسموح له يكتب */
async function uploadKey(env, u, key) {
  key = String(key || ''); const ver = await versionFor(env, u, key.split('/')[2] || ''), m = key.slice(prefixOf(ver).length).match(/^(review|orig)-/);
  if (!key.startsWith(prefixOf(ver)) || !m) throw new HttpError(400, 'key');
  if (!(await canWrite(env, u))) throw new HttpError(403, 'not allowed');
  return {key, kind: m[1]};
}
async function canWrite(env, u) { return (await rpc(env, 'askon_can', {kind: 'tasks_write'}, u.jwt)) === true; }
async function isAdmin(env, u) { return (await rpc(env, 'askon_admin', {}, u.jwt)) === true; }

/* ---------- روابط تشغيل موقّعة ---------- */
async function signedUrl(env, origin, key, name, dl) {
  const e = Math.floor(Date.now() / 1000) + 6 * 3600, k = strB64u(key), n = strB64u(name || '');
  const s = await hmac(env, `${k}|${e}|${dl ? 1 : 0}|${n}`);
  return `${origin}/m/${k}?e=${e}&d=${dl ? 1 : 0}&n=${n}&s=${s}`;
}
async function serveMedia(env, req, url, k) {
  const e = +url.searchParams.get('e'), d = url.searchParams.get('d') === '1', n = url.searchParams.get('n') || '', s = url.searchParams.get('s') || '';
  if (!e || e < Date.now() / 1000) return text('انتهت صلاحية الرابط، حدّث الصفحة', 403);
  if (s !== await hmac(env, `${k}|${e}|${d ? 1 : 0}|${n}`)) return text('رابط غير صالح', 403);
  const key = strUnb64u(k);
  const obj = await env.BUCKET.get(key, {range: req.headers, onlyIf: req.headers});
  if (!obj) return text('الملف غير موجود', 404);
  const h = new Headers();
  obj.writeHttpMetadata(h);
  h.set('etag', obj.httpEtag); h.set('accept-ranges', 'bytes'); h.set('cache-control', 'private, max-age=3600');
  h.set('access-control-allow-origin', '*'); h.set('x-content-type-options', 'nosniff');
  if (d) { const fn = (n ? strUnb64u(n) : key.split('/').pop()).replace(/["\\\r\n]/g, ''); h.set('content-disposition', `attachment; filename*=UTF-8''${encodeURIComponent(fn)}`); }
  if (!('body' in obj)) return new Response(null, {status: 304, headers: h});
  let status = 200;
  if (obj.range && req.headers.get('range')) {
    const off = obj.range.offset ?? (obj.size - obj.range.suffix), len = obj.range.length ?? (obj.size - off);
    h.set('content-range', `bytes ${off}-${off + len - 1}/${obj.size}`); h.set('content-length', String(len)); status = 206;
  } else h.set('content-length', String(obj.size));
  return new Response(req.method === 'HEAD' ? null : obj.body, {status, headers: h});
}

/* ---------- Web Push (VAPID + aes128gcm) ---------- */
async function hkdf(salt, ikm, info, len) {
  const k1 = await crypto.subtle.importKey('raw', salt, {name: 'HMAC', hash: 'SHA-256'}, false, ['sign']);
  const prk = new Uint8Array(await crypto.subtle.sign('HMAC', k1, ikm));
  const k2 = await crypto.subtle.importKey('raw', prk, {name: 'HMAC', hash: 'SHA-256'}, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', k2, concat(info, new Uint8Array([1])))).slice(0, len);
}
async function encryptPush(sub, payload) {
  const ua = unb64u(sub.p256dh), auth = unb64u(sub.auth);
  const as = await crypto.subtle.generateKey({name: 'ECDH', namedCurve: 'P-256'}, true, ['deriveBits']);
  const asPub = new Uint8Array(await crypto.subtle.exportKey('raw', as.publicKey));
  const uaKey = await crypto.subtle.importKey('raw', ua, {name: 'ECDH', namedCurve: 'P-256'}, false, []);
  const secret = new Uint8Array(await crypto.subtle.deriveBits({name: 'ECDH', public: uaKey}, as.privateKey, 256));
  const ikm = await hkdf(auth, secret, concat(enc.encode('WebPush: info\0'), ua, asPub), 32);
  const salt = rnd(16);
  const cek = await hkdf(salt, ikm, enc.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, ikm, enc.encode('Content-Encoding: nonce\0'), 12);
  const key = await crypto.subtle.importKey('raw', cek, {name: 'AES-GCM'}, false, ['encrypt']);
  const ct = new Uint8Array(await crypto.subtle.encrypt({name: 'AES-GCM', iv: nonce}, key, concat(enc.encode(payload), new Uint8Array([2]))));
  const head = new Uint8Array(21); head.set(salt, 0); new DataView(head.buffer).setUint32(16, 4096); head[20] = 65;
  return concat(head, asPub, ct);
}
async function vapidAuth(env, endpoint) {
  const k = await keys(env), aud = new URL(endpoint).origin;
  const h = strB64u(JSON.stringify({typ: 'JWT', alg: 'ES256'})), p = strB64u(JSON.stringify({aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: 'mailto:hello@askonltd.com'}));
  const key = await crypto.subtle.importKey('jwk', k.vapidPrivate, {name: 'ECDSA', namedCurve: 'P-256'}, false, ['sign']);
  const sig = b64u(await crypto.subtle.sign({name: 'ECDSA', hash: 'SHA-256'}, key, enc.encode(`${h}.${p}`)));
  return `vapid t=${h}.${p}.${sig}, k=${k.vapidPublic}`;
}
async function sendPush(env, sub, msg) {
  try {
    const body = await encryptPush(sub, JSON.stringify(msg));
    const r = await fetch(sub.endpoint, {method: 'POST', body, headers: {Authorization: await vapidAuth(env, sub.endpoint), 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '86400', Urgency: 'high'}});
    if (r.status === 404 || r.status === 410) { const k = await keys(env); await rpc(env, 'askon_push_drop', {k: k.cron, ep: sub.endpoint}); }
    return r.status;
  } catch (e) { return 0; }
}
const OS = env => env.OS_ORIGIN || 'https://os.askonltd.com';
const fmtT = t => { t = Math.max(0, Math.floor(+t || 0)); return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; };
function pushText(env, a) {
  const who = a.actor || 'أحد الأعضاء', t = a.title || '';
  const m = {
    mention: [`${who} ذكرك`, a.detail], assigned: [`${who} أسند إليك مهمة`, t], comment: [`${who} علّق`, `${t}: ${a.detail}`],
    client_comment: [`ملاحظة من ${who} على «${(a.meta && a.meta.asset_title) || t}»`, `${fmtT(a.meta && a.meta.t)} — ${a.detail}`],
    client_approved: [`${who} وافق على «${(a.meta && a.meta.asset_title) || a.detail}» ✓`, t],
    approved: ['تم تفعيل مشروعك ✓', a.detail], rejected: ['رُفض اقتراحك', a.detail], proposed: [`${who} اقترح مشروع`, a.detail], review_ready: [`نسخة جديدة جاهزة: ${a.detail}`, t]
  }[a.kind] || [who, a.detail];
  const url = a.task ? `${OS(env)}/#task=${a.task}` : a.project ? `${OS(env)}/#project=${a.project}${a.meta && a.meta.asset ? '&review=' + a.meta.asset : ''}` : OS(env);
  return {title: m[0], body: m[1] || '', url, tag: a.kind + ':' + (a.task || a.project || '')};
}
async function cron(env, when) {
  const k = await keys(env);
  const rem = await rpc(env, 'askon_due_reminders', {k: k.cron}).catch(() => []);
  for (const r of rem || []) {
    const body = [r.time ? `الساعة ${r.time}` : '', r.location || ''].filter(Boolean).join(' · ') || 'حان وقتها';
    for (const s of r.subs || []) await sendPush(env, s, {title: `⏰ ${r.title}`, body, url: `${OS(env)}/#task=${r.task}`, tag: 'r:' + r.task});
  }
  const q = await rpc(env, 'askon_push_queue', {k: k.cron}).catch(() => []);
  for (const a of q || []) { const msg = pushText(env, a); for (const s of a.subs || []) await sendPush(env, s, msg); }
  const mo = await rpc(env, 'askon_morning', {k: k.cron}).catch(() => []);
  for (const m of mo || []) for (const s of m.subs || []) await sendPush(env, s, {title: '☀️ صباح الخير', body: m.body || 'يومك جاهز', url: `${OS(env)}/`, tag: 'morning'});
  const d = new Date(when || Date.now());
  if (d.getUTCDay() === 4 && d.getUTCHours() === 15 && d.getUTCMinutes() === 0) {
    const subs = await rpc(env, 'askon_admin_subs', {k: k.cron}).catch(() => []);
    for (const s of subs || []) await sendPush(env, s, {title: '📋 الملخص الأسبوعي جاهز', body: 'المنجز، والمتأخر، والقادم', url: `${OS(env)}/#admin=weekly`, tag: 'weekly'});
  }
}

/* ---------- HTTP ---------- */
class HttpError extends Error { constructor(s, m) { super(m); this.status = s; } }
const ALLOWED = env => [OS(env)];
function cors(env, req, h = new Headers()) {
  const o = req.headers.get('origin');
  if (o && ALLOWED(env).includes(o)) { h.set('access-control-allow-origin', o); h.set('vary', 'origin'); h.set('access-control-allow-headers', 'authorization, content-type'); h.set('access-control-allow-methods', 'GET, POST, PUT, OPTIONS'); h.set('access-control-max-age', '86400'); }
  return h;
}
const json = (env, req, data, status = 200) => { const h = cors(env, req); h.set('content-type', 'application/json; charset=utf-8'); h.set('cache-control', 'no-store'); return new Response(JSON.stringify(data), {status, headers: h}); };
const text = (t, status = 200) => new Response(t, {status, headers: {'content-type': 'text/plain; charset=utf-8'}});
async function body(req) { try { return await req.json(); } catch (e) { return {}; } }
const safeName = n => String(n || 'file').normalize('NFC').replace(/[^\p{L}\p{N}._ -]/gu, '').replace(/\s+/g, '-').slice(0, 90) || 'file';

async function route(req, env, ctx) {
  const url = new URL(req.url), p = url.pathname, m = req.method;
  if (m === 'OPTIONS') return new Response(null, {status: 204, headers: cors(env, req)});
  if (p === '/' || p === '') return Response.redirect('https://askonltd.com', 302);
  if (p === '/favicon.ico') return new Response(null, {status: 204});
  let r;
  if ((r = p.match(/^\/m\/([A-Za-z0-9_-]+)$/)) && (m === 'GET' || m === 'HEAD')) return serveMedia(env, req, url, r[1]);
  if ((r = p.match(/^\/r\/([a-f0-9]{24,64})\/?$/)) && m === 'GET') return page(r[1]);
  if (p === '/api/vapid') return json(env, req, {key: (await keys(env)).vapidPublic});

  /* واجهة الزبون */
  if ((r = p.match(/^\/api\/r\/([a-f0-9]{24,64})(\/comment|\/approve|\/media)?$/)) && m === 'POST') {
    const tok = r[1], b = await body(req), pass = typeof b.pass === 'string' ? b.pass.slice(0, 100) : null;
    if (!r[2]) return json(env, req, await rpc(env, 'review_public', {p_token: tok, p_pass: pass}));
    if (!UUID.test(b.v || '')) throw new HttpError(400, 'version');
    if (r[2] === '/comment') {
      const bodyTxt = String(b.body || '').trim(); if (!bodyTxt) throw new HttpError(400, 'empty');
      return json(env, req, await rpc(env, 'review_public_comment', {p_token: tok, p_pass: pass, p_version: b.v, p_t: Math.max(0, +b.t || 0), p_name: String(b.name || '').slice(0, 60), p_body: bodyTxt.slice(0, 2000)}));
    }
    if (r[2] === '/approve') return json(env, req, await rpc(env, 'review_public_approve', {p_token: tok, p_pass: pass, p_version: b.v, p_name: String(b.name || '').slice(0, 60)}));
    const kind = b.kind === 'orig' ? 'orig' : 'review';
    const key = await rpc(env, 'review_public_media', {p_token: tok, p_pass: pass, p_version: b.v, p_kind: kind});
    if (!key || typeof key !== 'string') throw new HttpError(404, 'media');
    return json(env, req, {url: await signedUrl(env, url.origin, key, b.name || '', kind === 'orig')});
  }

  /* واجهة الفريق (تسجيل دخول Supabase) */
  if (p.startsWith('/api/')) {
    const u = await user(env, req);
    if (p === '/api/team/media' && m === 'POST') {
      const b = await body(req), ver = await versionFor(env, u, b.v), kind = b.kind === 'orig' ? 'orig' : 'review';
      const key = kind === 'orig' ? (ver.orig_key || ver.file_key) : ver.file_key;
      if (!key || !key.startsWith(prefixOf(ver))) throw new HttpError(404, 'media');
      return json(env, req, {url: await signedUrl(env, url.origin, key, kind === 'orig' ? (ver.orig_name || ver.file_name) : ver.file_name, kind === 'orig')});
    }
    if (p === '/api/up/start' && m === 'POST') {
      const b = await body(req), ver = await versionFor(env, u, b.v);
      if (!(await canWrite(env, u))) throw new HttpError(403, 'not allowed');
      const kind = b.kind === 'orig' ? 'orig' : 'review', key = `${prefixOf(ver)}${kind}-${safeName(b.name)}`;
      const type = TYPES[kind][extOf(b.name)];
      if (!type) throw new HttpError(415, 'type');
      if (!(+b.size > 0) || +b.size > MAX[kind]) throw new HttpError(413, 'size');
      const mp = await env.BUCKET.createMultipartUpload(key, {httpMetadata: {contentType: type}, customMetadata: {by: u.id, name: String(b.name || '').slice(0, 200)}});
      return json(env, req, {key, id: mp.uploadId, part: PART});
    }
    if (p === '/api/up/part' && m === 'PUT') {
      const {key, kind} = await uploadKey(env, u, url.searchParams.get('key')), id = url.searchParams.get('id') || '', n = +url.searchParams.get('n');
      if (!(Number.isInteger(n) && n >= 1 && n <= Math.ceil(MAX[kind] / PART)) || !req.body || +(req.headers.get('content-length') || 0) > PART) throw new HttpError(400, 'part');
      const part = await env.BUCKET.resumeMultipartUpload(key, id).uploadPart(n, req.body);
      return json(env, req, {n: part.partNumber, etag: part.etag});
    }
    if (p === '/api/up/done' && m === 'POST') {
      const b = await body(req), {key, kind} = await uploadKey(env, u, b.key);
      const parts = (b.parts || []).map(x => ({partNumber: +x.n, etag: String(x.etag)})).sort((a, c) => a.partNumber - c.partNumber);
      const obj = await env.BUCKET.resumeMultipartUpload(key, b.id).complete(parts);
      if (obj.size > MAX[kind]) { await env.BUCKET.delete(key); throw new HttpError(413, 'size'); }
      return json(env, req, {key: obj.key, size: obj.size});
    }
    if (p === '/api/up/abort' && m === 'POST') {
      const b = await body(req), {key} = await uploadKey(env, u, b.key); try { await env.BUCKET.resumeMultipartUpload(key, b.id).abort(); } catch (e) {}
      return json(env, req, {ok: true});
    }
    if (p === '/api/del' && m === 'POST') {
      const b = await body(req), ver = await versionFor(env, u, b.v);
      if (!(ver.uploaded_by === u.id || await isAdmin(env, u) || ((await rest(env, `review_assets?id=eq.${ver.asset_id}&select=created_by`, u.jwt))[0] || {}).created_by === u.id)) throw new HttpError(403, 'not allowed');
      let cursor; do { const l = await env.BUCKET.list({prefix: prefixOf(ver), cursor}); if (l.objects.length) await env.BUCKET.delete(l.objects.map(o => o.key)); cursor = l.truncated ? l.cursor : null; } while (cursor);
      return json(env, req, {ok: true});
    }
    if (p === '/api/archive' && m === 'POST') {
      const b = await body(req); if (!UUID.test(b.v || '')) throw new HttpError(400, 'version');
      const nv = (await rest(env, `review_versions?id=eq.${b.v}&select=asset_id`, u.jwt))[0]; if (!nv) throw new HttpError(404, 'version');
      const ids = (await rpc(env, 'review_archive_old', {p_version: b.v}, u.jwt)) || [];
      for (const r of ids) {
        const id = typeof r === 'string' ? r : (r && (r.review_archive_old || r.id)); if (!UUID.test(id || '')) continue;
        const pre = `v/${nv.asset_id}/${id}/`;
        let cursor; do { const l = await env.BUCKET.list({prefix: pre, cursor}); if (l.objects.length) await env.BUCKET.delete(l.objects.map(o => o.key)); cursor = l.truncated ? l.cursor : null; } while (cursor);
      }
      return json(env, req, {archived: ids.length});
    }
    if (p === '/api/setup' && m === 'POST') {
      if (!(await isAdmin(env, u))) throw new HttpError(403, 'admin');
      const k = await keys(env); return json(env, req, {cron: k.cron, vapid: k.vapidPublic});
    }
    if (p === '/api/push/test' && m === 'POST') {
      const subs = await rest(env, `push_subs?select=endpoint,p256dh,auth&user_id=eq.${u.id}`, u.jwt);
      const out = []; for (const s of subs) out.push(await sendPush(env, s, {title: 'AskON OS', body: 'الإشعارات مفعّلة ✓', url: OS(env), tag: 'test'}));
      return json(env, req, {sent: out});
    }
  }
  return text('Not found', 404);
}

/* القيم العامة (مفتاح anon عام أصلاً، ومحمي بـ RLS) — بتنقرأ من متغيرات الـWorker إذا موجودة */
const DEFAULTS = {SUPABASE_URL: 'https://yiwtqwnsxghzmcbhggvr.supabase.co', SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlpd3Rxd25zeGdoem1jYmhnZ3ZyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ5MTE0NzYsImV4cCI6MjExMDQ4NzQ3Nn0.FpcRcyWWkCXN4JpGQkTldTG5ZcjnUjzJuNwcny_QXJc', OS_ORIGIN: 'https://os.askonltd.com'};
const withDefaults = env => Object.assign({}, DEFAULTS, Object.fromEntries(Object.entries(env).filter(([k, v]) => v)));
export default {
  async fetch(req, env0, ctx) { const env = withDefaults(env0);
    try { return await route(req, env, ctx); }
    catch (e) { const s = e instanceof HttpError ? e.status : 500; return json(env, req, {error: e instanceof HttpError ? e.message : 'server'}, s); }
  },
  async scheduled(ev, env0, ctx) { ctx.waitUntil(cron(withDefaults(env0), ev.scheduledTime)); }
};

/* ---------- صفحة الزبون ---------- */
function page(token) {
  const nonce = b64u(rnd(16));
  return new Response(PAGE.replace(/__NONCE__/g, nonce).replace('__TOKEN__', token), {headers: {
    'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'referrer-policy': 'no-referrer', 'x-robots-tag': 'noindex, nofollow',
    'x-content-type-options': 'nosniff', 'x-frame-options': 'DENY',
    'content-security-policy': `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; media-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`}});
}
const PAGE = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>AskON — غرفة العرض</title>
<link rel="stylesheet" nonce="__NONCE__" href="https://fonts.googleapis.com/css2?family=Archivo:wght@500;700;800&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap">
<style nonce="__NONCE__">
:root{--ink:#140818;--ink2:#211029;--ink3:#2d1b37;--line:rgba(247,244,245,.1);--paper:#F7F4F5;--mut:#a999b0;--fu:#AD2074;--gold:#E7C173;--pos:#2f8f6a;--err:#e0577a}
*{box-sizing:border-box}html,body{margin:0;background:var(--ink);color:var(--paper);font-family:"IBM Plex Sans Arabic",system-ui,sans-serif}
button,input,textarea{font:inherit;color:inherit}button{cursor:pointer;border:0;background:none}
.ltr{direction:ltr;unicode-bidi:isolate}.tc{font-family:Archivo,monospace;font-variant-numeric:tabular-nums}
header{display:flex;align-items:center;gap:14px;padding:14px clamp(14px,3vw,34px);border-bottom:1px solid var(--line);flex-wrap:wrap}
.brand{font:800 20px Archivo,sans-serif;letter-spacing:.06em}.brand i{color:var(--fu);font-style:normal}
.tag{font:700 11px Archivo,sans-serif;letter-spacing:.14em;color:var(--gold);border:1px solid var(--gold);border-radius:5px;padding:2px 7px}
.hd-t{margin-inline-start:auto;text-align:end}.hd-t b{display:block;font-size:16px}.hd-t span{font-size:12.5px;color:var(--mut)}
main{max-width:1280px;margin:0 auto;padding:22px clamp(14px,3vw,34px) 60px;display:grid;grid-template-columns:minmax(0,1fr) 380px;gap:22px;align-items:start}
@media(max-width:980px){main{grid-template-columns:minmax(0,1fr)}}
.stage{background:#000;border-radius:18px;overflow:hidden;border:1px solid var(--line)}
.vbar{display:flex;align-items:center;gap:8px;padding:10px 14px;border-bottom:1px solid var(--line);flex-wrap:wrap}
.vbar .lab{font:600 12px Archivo,sans-serif;color:var(--mut);letter-spacing:.1em}
.vtab{height:32px;padding:0 12px;border-radius:9px;background:var(--ink3);font:700 13px Archivo,sans-serif;color:#cfc3d4}.vtab.on{background:var(--fu);color:#fff}
.grow{flex:1}
video{display:block;width:100%;max-height:72vh;background:#000}
.tl{position:relative;height:46px;margin:0 14px;cursor:pointer;touch-action:none}
.tl .track{position:absolute;inset-inline:0;top:20px;height:6px;border-radius:3px;background:var(--ink3)}
.tl .fill{position:absolute;inset-inline-start:0;top:20px;height:6px;border-radius:3px;background:var(--fu);width:0}
.tl .mk{position:absolute;top:8px;width:14px;height:14px;margin-inline-start:-7px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:var(--gold);border:2px solid #000}
[dir=rtl] .tl .mk{transform:rotate(45deg);border-radius:50% 50% 0 50%}
.tl .mk.done{background:var(--pos)}
.tl .head{position:absolute;top:12px;width:2px;height:22px;background:#fff;margin-inline-start:-1px}
.tlbar{display:flex;align-items:center;gap:10px;padding:4px 14px 14px;color:var(--mut);font-size:13px}
.btn{height:44px;padding:0 18px;border-radius:12px;font-weight:700;display:inline-flex;align-items:center;gap:8px;justify-content:center}
.btn.fu{background:var(--fu);color:#fff}.btn.gold{background:var(--gold);color:var(--ink)}.btn.ghost{border:1px solid var(--line);color:var(--paper)}.btn.pos{background:var(--pos);color:#fff}
.btn:disabled{opacity:.5;cursor:default}
aside{background:var(--ink2);border:1px solid var(--line);border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:12px;position:sticky;top:16px;max-height:calc(100vh - 32px)}
aside h2{margin:0;font-size:16px}
.cmp{background:var(--ink);border:1px solid var(--line);border-radius:14px;padding:10px;display:flex;flex-direction:column;gap:8px}
.cmp:focus-within{border-color:var(--fu)}
.cmp .at{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--mut)}
.chip{display:inline-flex;align-items:center;height:26px;padding:0 10px;border-radius:999px;background:var(--gold);color:var(--ink);font:700 13px Archivo,sans-serif}
textarea,input[type=text],input[type=password]{width:100%;background:transparent;border:0;outline:0;resize:vertical;min-height:44px;font-size:15px}
input.nm{border:1px solid var(--line);border-radius:10px;padding:0 12px;height:42px}
.list{overflow:auto;display:flex;flex-direction:column;gap:2px;margin:0 -6px;padding:0 6px}
.c{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 10px;padding:10px 6px;border-top:1px solid var(--line)}
.c:first-child{border-top:0}
.c .t{grid-row:span 2;height:28px;padding:0 9px;border-radius:8px;background:var(--ink3);font:700 12.5px Archivo,monospace;color:var(--gold)}
.c .t:hover{background:var(--fu);color:#fff}
.c b{font-size:13px}.c b small{color:var(--mut);font-weight:400;margin-inline-start:6px}
.c p{margin:0;font-size:14.5px;line-height:1.7;white-space:pre-wrap;overflow-wrap:anywhere}
.c .ok{color:#7fd8b2;font-size:12px}
.empty{color:var(--mut);font-size:14px;padding:18px 4px;text-align:center}
.appr{border-top:1px solid var(--line);padding-top:12px;display:flex;flex-direction:column;gap:8px}
.appr .hint{margin:0;font-size:12.5px;color:var(--mut,#a99bb8);text-align:center}
.banner{display:flex;align-items:center;gap:10px;padding:12px 14px;border-radius:12px;background:rgba(47,143,106,.18);border:1px solid var(--pos);font-weight:600}
.gate{min-height:70vh;display:grid;place-items:center;text-align:center;padding:30px}
.gate div{max-width:380px;display:flex;flex-direction:column;gap:12px;align-items:center}
.gate h1{margin:0;font-size:24px}.gate p{margin:0;color:var(--mut)}
.toast{position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:var(--paper);color:var(--ink);padding:12px 18px;border-radius:12px;font-weight:600;opacity:0;transition:opacity .3s;pointer-events:none}.toast.on{opacity:1}
footer{text-align:center;color:var(--mut);font-size:12px;padding:20px}footer a{color:var(--gold)}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
</style></head><body>
<header><span class="brand">ASK<i>O</i>N</span><span class="tag">REVIEW ROOM</span><div class="hd-t" id="hd"></div></header>
<div id="app"><div class="gate"><div><p>جارٍ التحميل…</p></div></div></div>
<div class="toast" id="toast" role="status"></div>
<footer>AskON Creative Agency · <a href="https://askonltd.com" rel="noopener">askonltd.com</a></footer>
<script nonce="__NONCE__">
(function(){'use strict';
var TOKEN='__TOKEN__',API='/api/r/'+TOKEN,S={pass:null,d:null,v:null,t:0,cap:null,name:''};
try{S.name=localStorage.getItem('askon_rv_name')||'';S.pass=sessionStorage.getItem('askon_rv_'+TOKEN)||null;}catch(e){}
var $=function(id){return document.getElementById(id)};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function tc(t){t=Math.max(0,Math.floor(+t||0));var h=Math.floor(t/3600),m=Math.floor(t%3600/60),s=t%60;return(h?h+':':'')+String(m).padStart(2,'0')+':'+String(s).padStart(2,'0')}
function toast(m){var t=$('toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(function(){t.classList.remove('on')},2600)}
function post(path,b){b=b||{};b.pass=S.pass;return fetch(API+path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)}).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error||'error');return j})})}
function load(){post('',{}).then(function(d){if(d.error==='pass')return gate('pass');if(d.error)return gate('gone');S.d=d;if(!S.v||!d.versions.some(function(x){return x.id===S.v})){var last=d.versions[d.versions.length-1];S.v=last?last.id:null}render()}).catch(function(){gate('gone')})}
function gate(kind){$('hd').innerHTML='';$('app').innerHTML=kind==='pass'
 ?'<div class="gate"><div><h1>هذا الرابط محمي</h1><p>أدخل كلمة المرور التي وصلتك من آسكون</p><label class="sr" for="pw">كلمة المرور</label><input id="pw" class="nm" type="password" autocomplete="current-password"><button class="btn fu" id="go">دخول</button></div></div>'
 :'<div class="gate"><div><h1>الرابط غير متاح</h1><p>قد تكون صلاحيته انتهت أو أُوقف. تواصل مع فريق آسكون لإرسال رابط جديد.</p></div></div>';
 if(kind==='pass'){var go=function(){S.pass=$('pw').value;try{sessionStorage.setItem('askon_rv_'+TOKEN,S.pass)}catch(e){}load()};$('go').onclick=go;$('pw').onkeydown=function(e){if(e.key==='Enter')go()};$('pw').focus()}}
function cur(){return S.d.versions.find(function(x){return x.id===S.v})}
function render(){var d=S.d,v=cur();
 $('hd').innerHTML='<b>'+esc(d.title)+'</b><span>'+esc([d.project,d.client].filter(Boolean).join(' · '))+'</span>';
 if(!v){$('app').innerHTML='<div class="gate"><div><h1>لا توجد نسخة جاهزة بعد</h1><p>ستصلك رسالة من آسكون عند الجاهزية.</p></div></div>';return}
 var appr=d.approved&&d.approved.version===v.id;
 $('app').innerHTML='<main><section><div class="stage"><div class="vbar"><span class="lab">VERSION</span>'+d.versions.map(function(x){return'<button class="vtab'+(x.id===S.v?' on':'')+'" data-v="'+x.id+'">V'+x.n+'</button>'}).join('')+'<span class="grow"></span>'+(v.orig?'<button class="btn ghost" id="dl">⬇ تنزيل النسخة الأصلية</button>':'')+'</div>'
 +'<video id="vid" controls playsinline preload="metadata"></video>'
 +'<div class="tl" id="tl" aria-label="الجدول الزمني"><div class="track"></div><div class="fill" id="fill"></div><div id="mks"></div><div class="head" id="head"></div></div>'
 +'<div class="tlbar"><span class="tc ltr" id="now">00:00</span><span class="grow"></span><span>انقر على أي نقطة للانتقال إلى الملاحظة</span></div></div></section>'
 +'<aside><h2>ملاحظاتك</h2>'+(appr?'<div class="banner">✓ وافقتم على هذه النسخة'+(d.approved.name?' — '+esc(d.approved.name):'')+'</div>':'')
 +'<div class="cmp"><div class="at">الملاحظة عند <span class="chip ltr" id="cap">00:00</span><span class="grow"></span><span id="paused"></span></div>'
 +'<label class="sr" for="body">ملاحظتك</label><textarea id="body" rows="2" maxlength="2000" placeholder="اكتب ملاحظتك على هذه اللحظة… (يتوقف الفيديو تلقائياً)"></textarea>'
 +(S.name?'':'<label class="sr" for="nm">اسمك</label><input id="nm" class="nm" type="text" maxlength="60" placeholder="اسمك (مرة واحدة فقط)">')
 +'<button class="btn fu" id="send">أضف الملاحظة</button></div>'
 +'<div class="list" id="list"></div>'
 +'<div class="appr">'+(appr?(v.orig?'<button class="btn pos" id="dl2">⬇ تنزيل النسخة الأصلية</button>':''):'<button class="btn pos" id="ok">✓ موافق على V'+v.n+' — دون تعديلات</button>'+(v.has_orig&&!v.orig&&d.dl_after?'<p class="hint">بعد موافقتكم، يُتاح تنزيل النسخة الأصلية.</p>':''))+'</div></aside></main>';
 var vid=$('vid');
 post('/media',{v:v.id,kind:'review'}).then(function(j){vid.src=j.url;if(S.t)vid.currentTime=S.t}).catch(function(){toast('تعذّر تشغيل الفيديو، حدّث الصفحة')});
 vid.addEventListener('timeupdate',tick);vid.addEventListener('loadedmetadata',function(){marks();tick()});
 document.querySelectorAll('.vtab').forEach(function(b){b.onclick=function(){S.v=b.dataset.v;S.t=0;render()}});
 var dlf=function(){post('/media',{v:v.id,kind:'orig',name:v.orig_name||v.name}).then(function(j){location.href=j.url}).catch(function(){toast('تعذّر التنزيل')})};if($('dl'))$('dl').onclick=dlf;if($('dl2'))$('dl2').onclick=dlf;
 var tl=$('tl');tl.onpointerdown=function(e){seekAt(e);tl.setPointerCapture(e.pointerId);tl.onpointermove=seekAt};tl.onpointerup=function(){tl.onpointermove=null};
 $('body').addEventListener('focus',function(){if(!vid.paused)vid.pause();S.cap=vid.currentTime||0;$('cap').textContent=tc(S.cap);$('paused').textContent='⏸ موقوف'});
 $('send').onclick=send;$('body').onkeydown=function(e){if(e.key==='Enter'&&(e.ctrlKey||e.metaKey))send()};
 if($('ok'))$('ok').onclick=approve;
 list();}
function seekAt(e){var vid=$('vid'),r=$('tl').getBoundingClientRect(),x=(e.clientX-r.left)/r.width;if(document.dir==='rtl')x=1-x;if(vid.duration)vid.currentTime=Math.max(0,Math.min(1,x))*vid.duration}
function pos(t){var vid=$('vid');return vid&&vid.duration?Math.max(0,Math.min(100,t/vid.duration*100)):0}
function tick(){var vid=$('vid');if(!vid)return;$('now').textContent=tc(vid.currentTime)+(vid.duration?' / '+tc(vid.duration):'');$('fill').style.width=pos(vid.currentTime)+'%';$('head').style.insetInlineStart=pos(vid.currentTime)+'%';if(document.activeElement!==$('body')){$('cap').textContent=tc(vid.currentTime)}}
function mine(){return S.d.comments.filter(function(c){return c.v===S.v})}
function marks(){$('mks').innerHTML=mine().map(function(c){return'<button class="mk'+(c.done?' done':'')+'" style="inset-inline-start:'+pos(c.t)+'%" data-t="'+c.t+'" title="'+esc(tc(c.t)+' — '+c.body.slice(0,60))+'" aria-label="'+esc(tc(c.t))+'"></button>'}).join('');
 document.querySelectorAll('.mk').forEach(function(b){b.onpointerdown=function(e){e.stopPropagation()};b.onclick=function(){go(+b.dataset.t)}})}
function go(t){var vid=$('vid');vid.currentTime=t;vid.play().catch(function(){})}
function list(){var cs=mine().slice().sort(function(a,b){return a.t-b.t});
 $('list').innerHTML=cs.length?cs.map(function(c){return'<div class="c"><button class="t ltr" data-t="'+c.t+'">'+tc(c.t)+'</button><b>'+esc(c.name||'أنت')+'<small>'+esc(new Date(c.at).toLocaleDateString('ar',{day:'numeric',month:'short'}))+'</small>'+(c.done?' <span class="ok">✓ تم التعديل</span>':'')+'</b><p>'+esc(c.body)+'</p></div>'}).join(''):'<div class="empty">لا توجد ملاحظات بعد. شغّل الفيديو، واكتب هنا للتعليق على أي لحظة.</div>';
 document.querySelectorAll('.c .t').forEach(function(b){b.onclick=function(){go(+b.dataset.t)}});marks()}
function needName(){if(S.name)return true;var n=$('nm')&&$('nm').value.trim();if(!n){toast('اكتب اسمك أولاً');$('nm').focus();return false}S.name=n;try{localStorage.setItem('askon_rv_name',n)}catch(e){}return true}
function send(){var b=$('body').value.trim();if(!b)return;if(!needName())return;var vid=$('vid'),t=S.cap!=null?S.cap:vid.currentTime;$('send').disabled=true;
 post('/comment',{v:S.v,t:t,name:S.name,body:b}).then(function(c){S.d.comments.push(c);$('body').value='';S.cap=null;$('paused').textContent='';if($('nm'))$('nm').remove();list();toast('أُرسلت ملاحظتكم إلى فريق آسكون ✓')}).catch(function(){toast('لم يتم الإرسال، حاول مجدداً')}).finally(function(){$('send').disabled=false})}
function approve(){if(!needName())return;var v=cur();if(!confirm('تأكيد الموافقة على V'+v.n+' كنسخة نهائية؟'))return;
 post('/approve',{v:S.v,name:S.name}).then(function(){S.d.approved={version:S.v,name:S.name,at:new Date().toISOString()};S.t=$('vid').currentTime;load();toast('شكراً! وصلت موافقتكم إلى فريق آسكون ✓')}).catch(function(){toast('لم يتم الإرسال، حاول مجدداً')})}
load();
})();
</script></body></html>`;
