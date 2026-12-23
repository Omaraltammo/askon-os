/**
 * AskON Finance API — Cloudflare Worker
 * The only thing that talks to the finance Google Sheet.
 *  - Checks who is calling with their AskON OS (Supabase) login.
 *  - Looks the person up in the sheet's "Permissions" tab.
 *  - Returns only the sections that person may see, and accepts writes only where they may edit.
 *
 * Secrets / vars (set in Cloudflare, never in GitHub):
 *   SA_EMAIL          service account e-mail (var)
 *   SA_PRIVATE_KEY    service account private key, PEM (secret)
 *   SHEET_ID          the finance spreadsheet id (var)
 *   SUPABASE_URL      e.g. https://xxxx.supabase.co (var)
 *   SUPABASE_ANON_KEY Supabase publishable/anon key (optional var; otherwise the app sends its public key)
 *   OWNER_EMAIL       always a finance admin, cannot be locked out (var)
 *   ALLOWED_ORIGINS   comma separated, e.g. https://os.askonltd.com (var)
 */

const SECTIONS = ['overview', 'cashbox', 'projects', 'jobs', 'partners'];
const LEVELS = ['none', 'view', 'edit'];
const PARTNER_LEVELS = ['none', 'own', 'view', 'edit'];
const DIRS = ['داخل', 'خارج', 'تحويل'];
const TYPES = ['مصروف مشروع', 'مصروف مكتبي', 'اشتراك اون لاين', 'مصروف شركه', 'تحصيل مشروع', 'تحصيل تنفيذ منفرد', 'تحصيل تاجير العده', 'دفع تنفيذ ', 'شراء معدات', 'سحب ارباح', 'مساهمة أرباح', 'إيداع رأس مال', 'سحب راس المال '];
const DETAILS = ['محروقات', 'منامة', 'أكل', 'أجار معدات', 'سيارة', 'متفرقات'];
const PROJECT_STATUS = ['معتمد', 'جاري التنفيذ', 'مسودة', 'منتهي', 'ملغي'];
const PERM_HEADER = ['email', 'الاسم', 'الدور', 'نظرة عامة', 'الصندوق', 'المشاريع', 'الطلعات', 'الشركاء', 'رقم الشريك', 'فعّال', 'آخر تعديل'];

/* ---------------- helpers ---------------- */
const json = (data, status, cors) => new Response(JSON.stringify(data), { status: status || 200, headers: { 'content-type': 'application/json; charset=utf-8', ...cors } });
const fail = (msg, status, cors) => json({ error: msg }, status || 400, cors);
const num = v => (typeof v === 'number' ? v : parseFloat(String(v || '').replace(/[$,]/g, ''))) || 0;
const str = v => (v === undefined || v === null ? '' : String(v)).trim();
const r2 = n => Math.round(n * 100) / 100;
const lc = s => str(s).toLowerCase();
const EPOCH = Date.UTC(1899, 11, 30);
const serialToIso = s => (typeof s === 'number' && s > 0 ? new Date(EPOCH + Math.round(s) * 86400000).toISOString().slice(0, 10) : str(s).replace(/\//g, '-'));
const isoToSerial = iso => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ''); if (!m) return null; return (Date.UTC(+m[1], +m[2] - 1, +m[3]) - EPOCH) / 86400000; };
const today = () => new Date().toISOString().slice(0, 10);
const b64url = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
const b64urlStr = s => b64url(new TextEncoder().encode(s));
const startsType = (t, base) => str(t).startsWith(base.trim());

/* ---------------- Google auth (service account) ---------------- */
let cachedToken = null;
async function googleToken(env) {
  if (cachedToken && cachedToken.exp > Date.now() + 60000) return cachedToken.value;
  const pem = env.SA_PRIVATE_KEY.replace(/\\n/g, '\n').replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const der = Uint8Array.from(atob(pem), c => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const now = Math.floor(Date.now() / 1000);
  const head = b64urlStr(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = b64urlStr(JSON.stringify({ iss: env.SA_EMAIL, scope: 'https://www.googleapis.com/auth/spreadsheets', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 }));
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(head + '.' + claim));
  const res = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: 'grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=' + head + '.' + claim + '.' + b64url(sig) });
  const data = await res.json();
  if (!data.access_token) throw new Error('google auth failed');
  cachedToken = { value: data.access_token, exp: Date.now() + data.expires_in * 1000 };
  return cachedToken.value;
}
async function sheets(env, path, opts) {
  const tok = await googleToken(env);
  const res = await fetch('https://sheets.googleapis.com/v4/spreadsheets/' + env.SHEET_ID + path, { ...opts, headers: { authorization: 'Bearer ' + tok, 'content-type': 'application/json' } });
  if (!res.ok) throw new Error('sheets ' + res.status + ': ' + (await res.text()).slice(0, 300));
  return res.json();
}
async function readRanges(env, ranges) {
  const q = ranges.map(r => 'ranges=' + encodeURIComponent(r)).join('&');
  const d = await sheets(env, '/values:batchGet?' + q + '&valueRenderOption=UNFORMATTED_VALUE&dateTimeRenderOption=SERIAL_NUMBER');
  return d.valueRanges.map(v => v.values || []);
}
const SHEET_IDS = { Cashbox: 944460876, Projects: 0, Jobs: 500100, Executive_Work: 1656821255 };
async function deleteRow(env, tab, row) {
  const id = SHEET_IDS[tab];
  // Cashbox: A (code) and I (balance) are single whole-column formulas living in row 2, so shift only the data columns up
  const requests = tab === 'Cashbox'
    ? [[1, 8], [9, 11]].map(([c0, c1]) => ({ deleteRange: { range: { sheetId: id, startRowIndex: row - 1, endRowIndex: row, startColumnIndex: c0, endColumnIndex: c1 }, shiftDimension: 'ROWS' } }))
    : [{ deleteDimension: { range: { sheetId: id, dimension: 'ROWS', startIndex: row - 1, endIndex: row } } }];
  return sheets(env, ':batchUpdate', { method: 'POST', body: JSON.stringify({ requests }) });
}
// a row number from the browser may be stale (someone added or removed rows since): check it still holds the same record
function sameRecord(list, row, key, val) {
  const rec = list.find(x => x.row === +row);
  if (!rec || rec[key] !== val) throw new Error('السطر تغيّر بالشيت من وقت ما فتحت الصفحة. حدّث الصفحة وجرّب مرة تانية');
  return rec;
}
async function writeRanges(env, data) {
  return sheets(env, '/values:batchUpdate', { method: 'POST', body: JSON.stringify({ valueInputOption: 'USER_ENTERED', data }) });
}

/* ---------------- who is calling ---------------- */
async function caller(req, env) {
  const auth = req.headers.get('authorization') || '';
  if (!auth.startsWith('Bearer ')) return null;
  const res = await fetch(env.SUPABASE_URL.replace(/\/+$/, '') + '/auth/v1/user', { headers: { apikey: env.SUPABASE_ANON_KEY || req.headers.get('apikey') || '', authorization: auth } });
  if (!res.ok) return null;
  const u = await res.json();
  if (!u || !u.email) return null;
  // two-step login: if the member has a verified second factor, a password-only session is not enough
  // (the token was just validated by Supabase above, so its claims can be read directly)
  if ((u.factors || []).some(f => f.status === 'verified')) {
    let aal = ''; try { aal = JSON.parse(atob(auth.slice(7).split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).aal; } catch (e) {}
    if (aal !== 'aal2') return null;
  }
  return { id: u.id, email: lc(u.email) };
}
function parsePerms(rows) {
  return rows.filter(r => str(r[0])).map((r, i) => ({
    row: i + 2, email: lc(r[0]), name: str(r[1]), role: str(r[2]) === 'admin' ? 'admin' : 'custom',
    overview: LEVELS.includes(str(r[3])) ? str(r[3]) : 'none', cashbox: LEVELS.includes(str(r[4])) ? str(r[4]) : 'none',
    projects: LEVELS.includes(str(r[5])) ? str(r[5]) : 'none', jobs: LEVELS.includes(str(r[6])) ? str(r[6]) : 'none',
    partners: PARTNER_LEVELS.includes(str(r[7])) ? str(r[7]) : 'none', partnerCode: str(r[8]),
    active: str(r[9]) !== 'لا' && r[9] !== false, updated: serialToIso(r[10])
  }));
}
function accessFor(email, perms, env) {
  if (email === lc(env.OWNER_EMAIL)) return { email, role: 'admin', overview: 'edit', cashbox: 'edit', projects: 'edit', jobs: 'edit', partners: 'edit', partnerCode: '', active: true };
  const p = perms.find(x => x.email === email);
  if (!p || !p.active) return null;
  if (p.role === 'admin') return { ...p, overview: 'edit', cashbox: 'edit', projects: 'edit', jobs: 'edit', partners: 'edit' };
  return SECTIONS.some(s => p[s] !== 'none') ? p : null;
}
const can = (a, s, lvl) => a.role === 'admin' || (lvl === 'view' ? a[s] !== 'none' : a[s] === 'edit');

/* ---------------- the books ---------------- */
const RANGES = ['Cashbox!A2:K', 'Projects!A2:G', 'Jobs!A2:H', 'Executive_Work!A2:G', 'Partners!A2:B', 'Settings!A2:C', 'Permissions!A2:K'];
function build(raw) {
  const [cbR, prR, jbR, exR, paR, stR, peR] = raw;
  const settings = { fundShare: num((stR[0] || [])[1]) || 0.2, fiscalYear: num((stR[2] || [])[1]) || new Date().getFullYear() };
  const partners = paR.filter(r => str(r[0])).map(r => ({ code: str(r[0]), name: str(r[1]) }));
  settings.partnersCount = partners.length || 1;
  const cash = cbR.map((r, i) => ({ row: i + 2, id: str(r[0]), date: serialToIso(r[1]), partner: str(r[2]), project: str(r[3]), dir: str(r[4]), type: str(r[5]), amount: num(r[6]), note: str(r[7]), payNote: str(r[9]), detail: str(r[10]) })).filter(c => c.date && c.amount);
  const sum = f => r2(cash.filter(f).reduce((a, c) => a + c.amount, 0));
  const totals = { in: sum(c => c.dir === 'داخل'), out: sum(c => c.dir === 'خارج') };
  totals.balance = r2(totals.in - totals.out);
  const monthly = Array.from({ length: 12 }, (_, m) => {
    const key = settings.fiscalYear + '-' + String(m + 1).padStart(2, '0');
    return { month: key, in: sum(c => c.dir === 'داخل' && c.date.startsWith(key)), out: sum(c => c.dir === 'خارج' && c.date.startsWith(key)) };
  });
  const outTypes = [...new Set(cash.filter(c => c.dir === 'خارج').map(c => c.type.trim()))];
  const byType = outTypes.map(t => ({ type: t, amount: sum(c => c.dir === 'خارج' && c.type.trim() === t) })).sort((a, b) => b.amount - a.amount);
  const inTypes = [...new Set(cash.filter(c => c.dir === 'داخل').map(c => c.type.trim()))];
  const incomeByType = inTypes.map(t => ({ type: t, amount: sum(c => c.dir === 'داخل' && c.type.trim() === t) })).sort((a, b) => b.amount - a.amount);
  const work = exR.map((r, i) => [r, i + 2]).filter(([r]) => str(r[0])).map(([r, row]) => ({ row, id: str(r[0]), partner: str(r[1]), project: str(r[2]), service: str(r[3]), amount: num(r[4]), date: serialToIso(r[5]), note: str(r[6]) }));
  const projects = prR.map((r, i) => [r, i + 2]).filter(([r]) => str(r[0])).map(([r, row]) => {
    const code = str(r[0]), contract = num(r[5]);
    const collected = sum(c => c.project === code && c.dir === 'داخل' && startsType(c.type, 'تحصيل مشروع'));
    const cashExp = sum(c => c.project === code && startsType(c.type, 'مصروف مشروع'));
    const execCost = r2(work.filter(w => w.project === code).reduce((a, w) => a + w.amount, 0));
    const execPaid = sum(c => c.project === code && startsType(c.type, 'دفع تنفيذ'));
    const net = r2(contract - cashExp - execCost);
    const fund = net > 0 ? r2(net * settings.fundShare) : 0;
    const distributable = r2(net - fund);
    const perPartner = distributable > 0 ? r2(distributable / settings.partnersCount) : 0;
    const expByDetail = {};
    cash.filter(c => c.project === code && startsType(c.type, 'مصروف مشروع')).forEach(c => { const k = c.detail || 'متفرقات'; expByDetail[k] = r2((expByDetail[k] || 0) + c.amount); });
    return { row, code, name: str(r[1]), client: str(r[2]), start: serialToIso(r[3]), service: str(r[4]), contract, status: str(r[6]), collected, due: r2(contract - collected), cashExp, execCost, execPaid, net, fund, distributable, perPartner, expByDetail };
  });
  const jobs = jbR.map((r, i) => [r, i + 2]).filter(([r]) => str(r[0])).map(([r, row]) => {
    const code = str(r[0]);
    const inn = sum(c => c.project === code && c.dir === 'داخل'), out = sum(c => c.project === code && c.dir === 'خارج');
    return { row, code, desc: str(r[1]), client: str(r[2]), date: serialToIso(r[3]), in: inn, out, fund: r2(inn - out), note: str(r[7]) };
  });
  const profitShare = r2(projects.reduce((a, p) => a + p.perPartner, 0));
  const partnerRows = partners.map(p => {
    const mine = f => sum(c => c.partner === p.code && f(c));
    const wages = r2(work.filter(w => w.partner === p.code).reduce((a, w) => a + w.amount, 0));
    const wagesPaid = mine(c => c.dir === 'خارج' && startsType(c.type, 'دفع تنفيذ'));
    const withdrawn = mine(c => startsType(c.type, 'سحب ارباح'));
    const contributed = mine(c => startsType(c.type, 'مساهمة أرباح'));
    const capitalIn = mine(c => c.dir === 'داخل' && startsType(c.type, 'إيداع رأس مال'));
    const capitalOut = mine(c => c.dir === 'خارج' && startsType(c.type, 'سحب راس المال'));
    const due = r2(wages + profitShare), paid = r2(wagesPaid + withdrawn + contributed);
    return { code: p.code, name: p.name, wages, profitShare, due, wagesPaid, withdrawn, contributed, paid, remaining: r2(due - paid), capitalIn, capitalOut, capital: r2(capitalIn - capitalOut), stake: r2(capitalIn - capitalOut + contributed) };
  });
  return { settings, partners, cash, totals, monthly, byType, incomeByType, projects, jobs, work, partnerRows, perms: parsePerms(peR) };
}
function viewFor(a, b) {
  const out = { access: publicAccess(a), settings: { fundShare: b.settings.fundShare, fiscalYear: b.settings.fiscalYear, partnersCount: b.settings.partnersCount } };
  if (can(a, 'overview', 'view')) out.overview = { totals: b.totals, monthly: b.monthly, byType: b.byType, incomeByType: b.incomeByType, lastDate: b.cash.length ? b.cash[b.cash.length - 1].date : '' };
  if (can(a, 'cashbox', 'view')) out.cashbox = b.cash.slice().reverse();
  if (can(a, 'projects', 'view')) { out.projects = b.projects; out.work = b.work; }
  if (can(a, 'jobs', 'view')) out.jobs = b.jobs;
  if (a.role === 'admin' || a.partners === 'view' || a.partners === 'edit') out.partners = b.partnerRows;
  else if (a.partners === 'own' && a.partnerCode) {
    out.partners = b.partnerRows.filter(p => p.code === a.partnerCode);
    out.myMoves = b.cash.filter(c => c.partner === a.partnerCode).reverse();
  }
  if (can(a, 'cashbox', 'edit') || can(a, 'projects', 'edit') || can(a, 'jobs', 'edit')) out.lists = { dirs: DIRS, types: TYPES, details: DETAILS, statuses: PROJECT_STATUS, partners: b.partners, projects: b.projects.map(p => ({ code: p.code, name: p.name })), jobs: b.jobs.map(j => ({ code: j.code, name: j.desc })) };
  return out;
}
const publicAccess = a => ({ email: a.email, role: a.role, overview: a.overview, cashbox: a.cashbox, projects: a.projects, jobs: a.jobs, partners: a.partners, partnerCode: a.partnerCode || '' });

/* ---------------- writes ---------------- */
async function nextRow(env, col) {
  const [vals] = await readRanges(env, [col]);
  let last = vals.length; // number of rows up to last non-empty (API trims trailing blanks)
  return last + 2;
}
async function log(env, who, action, payload) {
  try {
    const row = await nextRow(env, 'Log!A2:A');
    await writeRanges(env, [{ range: 'Log!A' + row + ':D' + row, values: [[new Date().toISOString(), who, action, JSON.stringify(payload).slice(0, 2000)]] }]);
  } catch (e) { /* logging must never block the action */ }
}
function cleanMove(b, lists) {
  const date = str(b.date) || today(), serial = isoToSerial(date);
  if (serial === null) throw new Error('التاريخ غير صحيح');
  if (!DIRS.includes(b.dir)) throw new Error('اختر الحركة: داخل أو خارج أو تحويل');
  const type = TYPES.find(t => t.trim() === str(b.type));
  if (!type) throw new Error('نوع الحركة غير معروف');
  const amount = r2(num(b.amount));
  if (!(amount > 0) || amount > 1e7) throw new Error('المبلغ غير صحيح');
  const partner = str(b.partner), project = str(b.project), detail = str(b.detail);
  if (partner && !lists.partners.some(p => p.code === partner)) throw new Error('الشريك غير موجود');
  if (project && !lists.projects.some(p => p.code === project) && !lists.jobs.some(j => j.code === project)) throw new Error('المشروع أو الطلعة غير موجودة');
  if (detail && !DETAILS.includes(detail)) throw new Error('تفصيل المصروف غير معروف');
  if (type.trim() === 'مساهمة أرباح' && b.dir !== 'تحويل') throw new Error('مساهمة الأرباح تُسجَّل باتجاه "تحويل"');
  if (['سحب ارباح', 'مساهمة أرباح', 'إيداع رأس مال', 'سحب راس المال'].includes(type.trim()) && !partner) throw new Error('هذا النوع يحتاج اسم الشريك');
  return { serial, partner, project, dir: b.dir, type, amount, note: str(b.note).slice(0, 300), detail };
}

/* ---------------- router ---------------- */
export default {
  async fetch(req, env) {
    const origin = req.headers.get('origin') || '';
    const allowed = str(env.ALLOWED_ORIGINS).split(',').map(s => s.trim()).filter(Boolean);
    const cors = allowed.includes(origin) ? { 'access-control-allow-origin': origin, 'access-control-allow-headers': 'authorization, content-type, apikey', 'access-control-allow-methods': 'GET, POST, OPTIONS', vary: 'origin' } : {};
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    const path = new URL(req.url).pathname.replace(/\/+$/, '') || '/';
    try {
      const me = await caller(req, env);
      if (!me) return fail('سجّل الدخول أولاً', 401, cors);
      const raw = await readRanges(env, RANGES);
      const books = build(raw);
      const a = accessFor(me.email, books.perms, env);
      if (!a) return fail('ليس لديك صلاحية على المالية', 403, cors);

      if (req.method === 'GET' && path === '/me') return json({ access: publicAccess(a) }, 200, cors);
      if (req.method === 'GET' && path === '/data') return json(viewFor(a, books), 200, cors);

      const body = req.method === 'POST' ? await req.json().catch(() => ({})) : {};
      const lists = { partners: books.partners, projects: books.projects, jobs: books.jobs };

      if (req.method === 'POST' && path === '/cashbox') {
        if (!can(a, 'cashbox', 'edit')) return fail('لا تملك صلاحية التعديل على الصندوق', 403, cors);
        const m = cleanMove(body, lists);
        const row = await nextRow(env, 'Cashbox!B2:B');
        await writeRanges(env, [
          { range: 'Cashbox!B' + row + ':H' + row, values: [[m.serial, m.partner, m.project, m.dir, m.type, m.amount, m.note]] },
          { range: 'Cashbox!K' + row, values: [[m.detail]] }
        ]);
        await log(env, me.email, 'cashbox.add', { row, ...m });
        return json({ ok: true, row }, 200, cors);
      }
      if (req.method === 'POST' && path === '/jobs') {
        if (!can(a, 'jobs', 'edit')) return fail('لا تملك صلاحية التعديل على الطلعات', 403, cors);
        const desc = str(body.desc).slice(0, 120); if (!desc) throw new Error('اكتب وصف الطلعة');
        const serial = isoToSerial(str(body.date) || today()); if (serial === null) throw new Error('التاريخ غير صحيح');
        const n = books.jobs.reduce((mx, j) => Math.max(mx, parseInt(j.code.replace(/\D/g, ''), 10) || 0), 0) + 1;
        const code = 'JOB-' + String(n).padStart(3, '0');
        const row = await nextRow(env, 'Jobs!A2:A');
        await writeRanges(env, [{ range: 'Jobs!A' + row + ':D' + row, values: [[code, desc, str(body.client).slice(0, 80), serial]] }, { range: 'Jobs!H' + row, values: [[str(body.note).slice(0, 300)]] }]);
        await log(env, me.email, 'jobs.add', { code, desc });
        return json({ ok: true, code }, 200, cors);
      }
      if (req.method === 'POST' && path === '/projects') {
        if (!can(a, 'projects', 'edit')) return fail('لا تملك صلاحية التعديل على المشاريع', 403, cors);
        const name = str(body.name).slice(0, 120); if (!name) throw new Error('اكتب اسم المشروع');
        const contract = r2(num(body.contract)); if (!(contract > 0)) throw new Error('قيمة العقد غير صحيحة');
        const status = PROJECT_STATUS.includes(str(body.status)) ? str(body.status) : 'معتمد';
        const date = str(body.date) || today(); const serial = isoToSerial(date); if (serial === null) throw new Error('التاريخ غير صحيح');
        const year = date.slice(0, 4);
        const n = books.projects.filter(p => p.code.includes('-' + year + '-')).reduce((mx, p) => Math.max(mx, parseInt(p.code.split('-').pop(), 10) || 0), 0) + 1;
        const code = 'PRJ-' + year + '-' + String(n).padStart(3, '0');
        const row = await nextRow(env, 'Projects!A2:A');
        await writeRanges(env, [{ range: 'Projects!A' + row + ':G' + row, values: [[code, name, str(body.client).slice(0, 80), serial, str(body.service).slice(0, 60), contract, status]] }]);
        await log(env, me.email, 'projects.add', { code, name, contract });
        return json({ ok: true, code }, 200, cors);
      }
      if (req.method === 'POST' && path === '/work') {
        if (!can(a, 'projects', 'edit')) return fail('لا تملك صلاحية التعديل على المشاريع', 403, cors);
        const partner = str(body.partner), project = str(body.project);
        if (!lists.partners.some(p => p.code === partner)) throw new Error('اختر الشريك');
        if (!lists.projects.some(p => p.code === project)) throw new Error('اختر المشروع');
        const amount = r2(num(body.amount)); if (!(amount > 0)) throw new Error('القيمة غير صحيحة');
        const serial = isoToSerial(str(body.date) || today()); if (serial === null) throw new Error('التاريخ غير صحيح');
        const n = books.work.reduce((mx, w) => Math.max(mx, parseInt(w.id.replace(/\D/g, ''), 10) || 0), 0) + 1;
        const id = 'WORK-' + String(n).padStart(4, '0');
        const row = await nextRow(env, 'Executive_Work!A2:A');
        await writeRanges(env, [{ range: 'Executive_Work!A' + row + ':G' + row, values: [[id, partner, project, str(body.service).slice(0, 80), amount, serial, str(body.note).slice(0, 300)]] }]);
        await log(env, me.email, 'work.add', { id, partner, project, amount });
        return json({ ok: true, id }, 200, cors);
      }

      /* ---- edit / delete ---- */
      if (req.method === 'POST' && (path === '/cashbox/update' || path === '/cashbox/delete')) {
        if (!can(a, 'cashbox', 'edit')) return fail('لا تملك صلاحية التعديل على الصندوق', 403, cors);
        const rec = sameRecord(books.cash, body.row, 'id', str(body.id));
        if (path === '/cashbox/delete') {
          await deleteRow(env, 'Cashbox', rec.row);
          await log(env, me.email, 'cashbox.delete', rec);
          return json({ ok: true }, 200, cors);
        }
        const m = cleanMove(body, lists);
        await writeRanges(env, [
          { range: 'Cashbox!B' + rec.row + ':H' + rec.row, values: [[m.serial, m.partner, m.project, m.dir, m.type, m.amount, m.note]] },
          { range: 'Cashbox!K' + rec.row, values: [[m.detail]] }
        ]);
        await log(env, me.email, 'cashbox.update', { before: rec, after: m });
        return json({ ok: true }, 200, cors);
      }
      if (req.method === 'POST' && (path === '/jobs/update' || path === '/jobs/delete')) {
        if (!can(a, 'jobs', 'edit')) return fail('لا تملك صلاحية التعديل على الطلعات', 403, cors);
        const rec = sameRecord(books.jobs, body.row, 'code', str(body.code));
        if (path === '/jobs/delete') {
          if (books.cash.some(c => c.project === rec.code)) throw new Error('ما فيك تحذف طلعة عليها حركات بالصندوق. احذف أو عدّل حركاتها أولاً');
          await deleteRow(env, 'Jobs', rec.row);
          await log(env, me.email, 'jobs.delete', rec);
          return json({ ok: true }, 200, cors);
        }
        const desc = str(body.desc).slice(0, 120); if (!desc) throw new Error('اكتب وصف الطلعة');
        const serial = isoToSerial(str(body.date)); if (serial === null) throw new Error('التاريخ غير صحيح');
        await writeRanges(env, [{ range: 'Jobs!B' + rec.row + ':D' + rec.row, values: [[desc, str(body.client).slice(0, 80), serial]] }, { range: 'Jobs!H' + rec.row, values: [[str(body.note).slice(0, 300)]] }]);
        await log(env, me.email, 'jobs.update', { code: rec.code, desc });
        return json({ ok: true }, 200, cors);
      }
      if (req.method === 'POST' && (path === '/projects/update' || path === '/projects/delete')) {
        if (!can(a, 'projects', 'edit')) return fail('لا تملك صلاحية التعديل على المشاريع', 403, cors);
        const rec = sameRecord(books.projects, body.row, 'code', str(body.code));
        if (path === '/projects/delete') {
          if (books.cash.some(c => c.project === rec.code) || books.work.some(w => w.project === rec.code)) throw new Error('ما فيك تحذف مشروع عليه حركات أو أجور تنفيذ. غيّر حالته لـ "ملغي" بدل الحذف');
          await deleteRow(env, 'Projects', rec.row);
          await log(env, me.email, 'projects.delete', { code: rec.code, name: rec.name });
          return json({ ok: true }, 200, cors);
        }
        const name = str(body.name).slice(0, 120); if (!name) throw new Error('اكتب اسم المشروع');
        const contract = r2(num(body.contract)); if (!(contract > 0)) throw new Error('قيمة العقد غير صحيحة');
        const status = PROJECT_STATUS.includes(str(body.status)) ? str(body.status) : rec.status;
        const serial = isoToSerial(str(body.date)); if (serial === null) throw new Error('التاريخ غير صحيح');
        await writeRanges(env, [{ range: 'Projects!B' + rec.row + ':G' + rec.row, values: [[name, str(body.client).slice(0, 80), serial, str(body.service).slice(0, 60), contract, status]] }]);
        await log(env, me.email, 'projects.update', { code: rec.code, name, contract, status });
        return json({ ok: true }, 200, cors);
      }
      if (req.method === 'POST' && (path === '/work/update' || path === '/work/delete')) {
        if (!can(a, 'projects', 'edit')) return fail('لا تملك صلاحية التعديل على المشاريع', 403, cors);
        const rec = sameRecord(books.work, body.row, 'id', str(body.id));
        if (path === '/work/delete') {
          await deleteRow(env, 'Executive_Work', rec.row);
          await log(env, me.email, 'work.delete', rec);
          return json({ ok: true }, 200, cors);
        }
        const partner = str(body.partner), project = str(body.project);
        if (partner && !lists.partners.some(p => p.code === partner)) throw new Error('اختر الشريك');
        if (!lists.projects.some(p => p.code === project)) throw new Error('اختر المشروع');
        const amount = r2(num(body.amount)); if (!(amount > 0)) throw new Error('القيمة غير صحيحة');
        const serial = str(body.date) ? isoToSerial(str(body.date)) : ''; if (serial === null) throw new Error('التاريخ غير صحيح');
        await writeRanges(env, [{ range: 'Executive_Work!B' + rec.row + ':G' + rec.row, values: [[partner, project, str(body.service).slice(0, 80), amount, serial, str(body.note).slice(0, 300)]] }]);
        await log(env, me.email, 'work.update', { before: rec, partner, project, amount });
        return json({ ok: true }, 200, cors);
      }

      /* ---- admin only ---- */
      if (path.startsWith('/admin')) {
        if (a.role !== 'admin') return fail('هذه الصفحة للمدير فقط', 403, cors);
        if (req.method === 'GET' && path === '/admin') return json({ perms: books.perms, settings: books.settings, partners: books.partners, owner: lc(env.OWNER_EMAIL) }, 200, cors);
        if (req.method === 'POST' && path === '/admin/settings') {
          const share = num(body.fundShare); const year = Math.round(num(body.fiscalYear));
          if (!(share >= 0 && share <= 1)) throw new Error('حصة الصندوق بين 0 و 100٪');
          if (!(year >= 2020 && year <= 2100)) throw new Error('السنة غير صحيحة');
          await writeRanges(env, [{ range: 'Settings!B2', values: [[share]] }, { range: 'Settings!B4', values: [[year]] }]);
          await log(env, me.email, 'settings', { share, year });
          return json({ ok: true }, 200, cors);
        }
        if (req.method === 'POST' && path === '/admin/access') {
          const email = lc(body.email);
          if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error('البريد غير صحيح');
          if (email === lc(env.OWNER_EMAIL)) throw new Error('صاحب الحساب مدير دائماً');
          const pick = (k, list) => (list.includes(str(body[k])) ? str(body[k]) : 'none');
          const partnerCode = str(body.partnerCode);
          if (partnerCode && !books.partners.some(p => p.code === partnerCode)) throw new Error('الشريك غير موجود');
          const role = str(body.role) === 'admin' ? 'admin' : 'custom';
          const vals = [email, str(body.name).slice(0, 60), role, pick('overview', LEVELS), pick('cashbox', LEVELS), pick('projects', LEVELS), pick('jobs', LEVELS), pick('partners', PARTNER_LEVELS), partnerCode, body.active === false ? 'لا' : 'نعم', new Date().toISOString()];
          if (vals[7] === 'own' && !partnerCode) throw new Error('"حسابه فقط" يحتاج ربط الشخص بشريك');
          const existing = books.perms.find(p => p.email === email);
          const row = existing ? existing.row : await nextRow(env, 'Permissions!A2:A');
          await writeRanges(env, [{ range: 'Permissions!A' + row + ':K' + row, values: [vals] }]);
          await log(env, me.email, 'access', { email, role, active: vals[9] });
          return json({ ok: true }, 200, cors);
        }
      }
      return fail('غير موجود', 404, cors);
    } catch (e) {
      const msg = String(e && e.message || e);
      const userFacing = /[؀-ۿ]/.test(msg);
      return fail(userFacing ? msg : 'حدث خطأ في الاتصال بالملف المالي', userFacing ? 400 : 502, cors);
    }
  }
};
