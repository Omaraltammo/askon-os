/* AskON OS — قسم المالية
   Talks only to the Finance API (Cloudflare Worker). The browser never touches the Google Sheet:
   the Worker checks the AskON OS login and returns only the sections this person may see. */
(function () {
'use strict';
const API = ((window.ASKON_CONFIG || {}).FINANCE_API || '').replace(/\/+$/, '');
const OS = () => window.AskonOS;
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const $ = id => document.getElementById(id);
const money = n => { const v = Math.round((+n || 0) * 100) / 100; const s = '$' + Math.abs(v).toLocaleString('en-US', {minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2}); return v < 0 ? '(' + s + ')' : s; };
const pct = n => Math.round((+n || 0) * 1000) / 10 + '%';
const today = () => new Date().toISOString().slice(0, 10);
const MONTHS = ['كانون الثاني','شباط','آذار','نيسان','أيار','حزيران','تموز','آب','أيلول','تشرين الأول','تشرين الثاني','كانون الأول'];
const TABS = [
  {k: 'overview', t: 'نظرة عامة', i: 'layout-dashboard'},
  {k: 'cashbox', t: 'الصندوق', i: 'wallet'},
  {k: 'projects', t: 'المشاريع', i: 'film'},
  {k: 'jobs', t: 'الطلعات', i: 'camera'},
  {k: 'partners', t: 'الشركاء', i: 'users'},
  {k: 'admin', t: 'لوحة التحكم', i: 'shield-check'}
];
const LVL = {none: 'ما بيشوف', view: 'بيشوف بس', edit: 'بيشوف وبيعدّل', own: 'حسابه بس'};
const SEC = {overview: 'نظرة عامة', cashbox: 'الصندوق', projects: 'المشاريع', jobs: 'الطلعات', partners: 'الشركاء'};
const F = {access: null, data: null, admin: null, tab: 'overview', loading: false, q: '', fType: '', fProj: '', openProj: null};

async function api(path, body) {
  const tok = await OS().token();
  const res = await fetch(API + path, {method: body ? 'POST' : 'GET', headers: Object.assign({authorization: 'Bearer ' + tok, apikey: (window.ASKON_CONFIG || {}).SUPABASE_ANON_KEY || ''}, body ? {'content-type': 'application/json'} : {}), body: body ? JSON.stringify(body) : undefined});
  const out = await res.json().catch(() => ({}));
  if (!res.ok) { const e = new Error(out.error || 'تعذّر الاتصال'); e.status = res.status; throw e; }
  return out;
}
const toast = (m, t) => OS() && OS().toast(m, t);
const icons = () => OS() && OS().icons();
const can = (s, lvl) => { const a = F.access; if (!a) return false; if (a.role === 'admin') return true; return lvl === 'edit' ? a[s] === 'edit' : a[s] && a[s] !== 'none'; };
const tabAllowed = k => k === 'admin' ? F.access && F.access.role === 'admin' : can(k, 'view');

/* ---------------- lifecycle ---------------- */
async function boot() {
  if (!API) return;
  try { const r = await api('/me'); F.access = r.access; $('navFinance').hidden = false; icons(); }
  catch (e) { F.access = null; $('navFinance').hidden = true; }
}
function reset() { Object.assign(F, {access: null, data: null, admin: null, tab: 'overview'}); const n = $('navFinance'); if (n) n.hidden = true; const b = $('finBox'); if (b) b.innerHTML = ''; }
async function show(force) {
  const box = $('finBox'); if (!box) return;
  if (!API) { box.innerHTML = `<div class="empty">قسم المالية غير موصول بعد.</div>`; return; }
  if (F.data && !force) return render();
  F.loading = true; render();
  try {
    F.data = await api('/data'); F.access = F.data.access;
    if (!tabAllowed(F.tab)) F.tab = (TABS.find(t => tabAllowed(t.k)) || {}).k || 'overview';
    if (F.tab === 'admin') await loadAdmin();
  } catch (e) { F.data = null; F.error = e.message; }
  F.loading = false; render();
}
async function loadAdmin() { F.admin = await api('/admin'); }

/* ---------------- render ---------------- */
function render() {
  const box = $('finBox');
  if (F.loading && !F.data) { box.innerHTML = `<div class="fin-skel"><div class="skel"></div><div class="skel"></div><div class="skel"></div></div>`; return; }
  if (!F.data) { box.innerHTML = `<div class="empty">${esc(F.error || 'تعذّر تحميل المالية')}<br><button class="btn btn-ghost sm" data-fin="reload" style="margin-top:10px">إعادة المحاولة</button></div>`; return; }
  const tabs = TABS.filter(t => tabAllowed(t.k));
  box.innerHTML = `<div class="fin">
    <div class="fin-tabs" role="tablist">${tabs.map(t => `<button type="button" role="tab" class="fin-tab${F.tab === t.k ? ' on' : ''}" data-fin="tab" data-k="${t.k}"><i data-lucide="${t.i}"></i><span>${t.t}</span></button>`).join('')}
      <button type="button" class="fin-refresh" data-fin="reload" title="تحديث"><i data-lucide="refresh-cw"></i></button></div>
    <div class="fin-body">${({overview: vOverview, cashbox: vCashbox, projects: vProjects, jobs: vJobs, partners: vPartners, admin: vAdmin}[F.tab] || vOverview)()}</div></div>`;
  icons();
}

function kpi(label, val, cls, sub) { return `<div class="fin-kpi ${cls || ''}"><span>${label}</span><b class="ltr">${val}</b>${sub ? `<em>${sub}</em>` : ''}</div>`; }
function bars(rows, key, max) { return rows.map(r => `<div class="fin-bar"><div class="fin-bar-l"><span>${esc(r.type)}</span><b class="ltr">${money(r.amount)}</b></div><div class="bar"><i style="width:${max ? Math.max(2, r.amount / max * 100) : 0}%"></i></div></div>`).join(''); }

function vOverview() {
  const o = F.data.overview;
  if (!o) return vPartners();
  const m = o.monthly, max = Math.max(1, ...m.map(x => Math.max(x.in, x.out)));
  const now = today().slice(0, 7), cur = m.find(x => x.month === now) || {in: 0, out: 0};
  const outMax = Math.max(1, ...o.byType.map(x => x.amount)), inMax = Math.max(1, ...o.incomeByType.map(x => x.amount));
  return `<div class="fin-kpis">
      ${kpi('الرصيد الحالي', money(o.totals.balance), o.totals.balance < 0 ? 'neg' : 'hero', 'الداخل ناقص الخارج')}
      ${kpi('إجمالي الداخل', money(o.totals.in), 'pos')}
      ${kpi('إجمالي الخارج', money(o.totals.out), 'out')}
      ${kpi('هالشهر', money(cur.in - cur.out), (cur.in - cur.out) < 0 ? 'neg' : '', `داخل ${money(cur.in)} · خارج ${money(cur.out)}`)}
    </div>
    <div class="panel fin-chart"><h3><i data-lucide="bar-chart-3"></i>الحركة الشهرية <span class="muted small">${esc(F.data.settings.fiscalYear)}</span>
      <span class="fin-legend"><i class="in"></i>داخل <i class="out"></i>خارج</span></h3>
      <div class="fin-cols">${m.map((x, i) => `<div class="fin-col" title="${MONTHS[i]}: داخل ${money(x.in)} / خارج ${money(x.out)}"><div class="fin-col-bars"><i class="in" style="height:${x.in / max * 100}%"></i><i class="out" style="height:${x.out / max * 100}%"></i></div><span>${i + 1}</span></div>`).join('')}</div></div>
    <div class="fin-2">
      <div class="panel"><h3><i data-lucide="arrow-up-left"></i>وين عم تروح المصاري</h3>${bars(o.byType, 'amount', outMax)}</div>
      <div class="panel"><h3><i data-lucide="arrow-down-right"></i>من وين عم تجي</h3>${bars(o.incomeByType, 'amount', inMax).replace(/class="bar"/g, 'class="bar in"')}</div>
    </div>
    <p class="muted small">آخر حركة مسجّلة: <span class="ltr">${esc(o.lastDate)}</span></p>`;
}

function moveForm() {
  const L = F.data.lists; if (!L) return '';
  const opt = (arr, v, lab) => arr.map(x => `<option value="${esc(v ? v(x) : x)}">${esc(lab ? lab(x) : x)}</option>`).join('');
  return `<form class="panel fin-form" data-fin-form="move"><h3><i data-lucide="plus-circle"></i>حركة جديدة</h3>
    <div class="fin-grid">
      <label class="field"><span>التاريخ</span><input class="input" type="date" name="date" value="${today()}" required></label>
      <label class="field"><span>الحركة</span><select class="input" name="dir" required>${opt(L.dirs)}</select></label>
      <label class="field"><span>النوع</span><select class="input" name="type" required>${opt(L.types, x => x, x => x.trim())}</select></label>
      <label class="field"><span>المبلغ ($)</span><input class="input ltr" type="number" name="amount" min="0.01" step="0.01" required></label>
      <label class="field"><span>مشروع أو طلعة</span><select class="input" name="project"><option value="">—</option>${opt(L.projects, x => x.code, x => x.code + ' · ' + x.name)}${opt(L.jobs, x => x.code, x => x.code + ' · ' + x.name)}</select></label>
      <label class="field"><span>الشريك</span><select class="input" name="partner"><option value="">—</option>${opt(L.partners, x => x.code, x => x.name)}</select></label>
      <label class="field"><span>تفصيل المصروف</span><select class="input" name="detail"><option value="">—</option>${opt(L.details)}</select></label>
      <label class="field wide"><span>ملاحظات</span><input class="input" name="note" maxlength="300"></label>
    </div>
    <div class="fin-actions"><button class="btn btn-primary" type="submit"><i data-lucide="check"></i><span>حفظ الحركة</span></button><button class="btn btn-ghost" type="button" data-fin="closeForm">إلغاء</button></div></form>`;
}
function vCashbox() {
  const rows = F.data.cashbox || [];
  const q = F.q.trim().toLowerCase();
  const list = rows.filter(r => (!F.fType || r.type.trim() === F.fType) && (!F.fProj || r.project === F.fProj) && (!q || (r.note + ' ' + r.project + ' ' + r.partner + ' ' + r.detail + ' ' + r.id).toLowerCase().includes(q)));
  const types = [...new Set(rows.map(r => r.type.trim()))];
  const projs = [...new Set(rows.map(r => r.project).filter(Boolean))];
  const tin = list.filter(r => r.dir === 'داخل').reduce((a, r) => a + r.amount, 0), tout = list.filter(r => r.dir === 'خارج').reduce((a, r) => a + r.amount, 0);
  return `${can('cashbox', 'edit') ? (F.formOpen === 'move' ? moveForm() : `<div class="fin-top"><button class="btn btn-primary" data-fin="openForm" data-k="move"><i data-lucide="plus"></i><span>حركة جديدة</span></button></div>`) : ''}
    <div class="filters fin-filters">
      <input class="input sm" type="search" placeholder="بحث بالملاحظات أو الكود…" value="${esc(F.q)}" data-fin-in="q">
      <select class="input sm" data-fin-in="fType"><option value="">كل الأنواع</option>${types.map(t => `<option ${F.fType === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>
      <select class="input sm" data-fin-in="fProj"><option value="">كل المشاريع والطلعات</option>${projs.map(t => `<option ${F.fProj === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>
      <span class="fin-sum">${list.length} حركة · داخل <b class="ltr">${money(tin)}</b> · خارج <b class="ltr">${money(tout)}</b></span>
    </div>
    <div class="table-wrap"><table class="tbl fin-tbl"><thead><tr><th>الكود</th><th>التاريخ</th><th>الحركة</th><th>النوع</th><th>المبلغ</th><th>مشروع/طلعة</th><th>الشريك</th><th>ملاحظات</th></tr></thead><tbody>
    ${list.slice(0, 400).map(r => `<tr><td class="ltr muted small">${esc(r.id)}</td><td class="ltr">${esc(r.date)}</td><td><span class="fin-dir ${r.dir === 'داخل' ? 'in' : r.dir === 'خارج' ? 'out' : 'tr'}">${esc(r.dir)}</span></td><td>${esc(r.type)}${r.detail ? `<div class="t-sub">${esc(r.detail)}</div>` : ''}</td><td class="ltr num">${money(r.amount)}</td><td class="ltr small">${esc(r.project)}</td><td class="small">${esc(r.partner.replace(/^PAR-\d+ - /, ''))}</td><td class="small fin-note">${esc(r.note)}</td></tr>`).join('') || `<tr><td colspan="8" class="empty">ما في حركات</td></tr>`}
    </tbody></table></div>`;
}

function vProjects() {
  const P = F.data.projects || [];
  const form = can('projects', 'edit') ? (F.formOpen === 'project' ? projectForm() : F.formOpen === 'work' ? workForm() : `<div class="fin-top"><button class="btn btn-primary" data-fin="openForm" data-k="project"><i data-lucide="plus"></i><span>مشروع جديد</span></button><button class="btn btn-ghost" data-fin="openForm" data-k="work"><i data-lucide="hammer"></i><span>أجر تنفيذ لشريك</span></button></div>`) : '';
  return form + `<div class="fin-cards">${P.map(p => {
    const prog = p.contract ? Math.min(100, p.collected / p.contract * 100) : 0;
    const open = F.openProj === p.code;
    return `<article class="panel fin-proj${open ? ' open' : ''}">
      <header data-fin="proj" data-k="${esc(p.code)}"><div><span class="ltr muted small">${esc(p.code)}</span><h4>${esc(p.name)}</h4><span class="t-sub">${esc(p.client)} · ${esc(p.service)}</span></div><span class="fin-status">${esc(p.status)}</span></header>
      <div class="fin-proj-nums">
        <div><span>قيمة العقد</span><b class="ltr">${money(p.contract)}</b></div>
        <div><span>المحصّل</span><b class="ltr">${money(p.collected)}</b></div>
        <div><span>عند العميل</span><b class="ltr ${p.due > 0 ? 'warn' : ''}">${money(p.due)}</b></div>
        <div><span>الصافي</span><b class="ltr ${p.net < 0 ? 'neg' : 'pos'}">${money(p.net)}</b></div>
      </div>
      <div class="bar"><i style="width:${prog}%"></i></div>
      ${open ? `<div class="fin-proj-more">
        <div class="fin-kv"><span>مصاريف نقدية</span><b class="ltr">${money(p.cashExp)}</b></div>
        ${Object.entries(p.expByDetail || {}).map(([k, v]) => `<div class="fin-kv sub"><span>${esc(k)}</span><b class="ltr">${money(v)}</b></div>`).join('')}
        <div class="fin-kv"><span>تكلفة التنفيذ</span><b class="ltr">${money(p.execCost)}</b></div>
        <div class="fin-kv sub"><span>مدفوع منها</span><b class="ltr">${money(p.execPaid)}</b></div>
        <div class="fin-kv"><span>حصة الصندوق (${pct(F.data.settings.fundShare)})</span><b class="ltr">${money(p.fund)}</b></div>
        <div class="fin-kv"><span>نصيب كل شريك</span><b class="ltr">${money(p.perPartner)}</b></div>
        ${(F.data.work || []).filter(w => w.project === p.code).length ? `<h5>أجور التنفيذ</h5>${(F.data.work || []).filter(w => w.project === p.code).map(w => `<div class="fin-kv sub"><span>${esc(w.partner.replace(/^PAR-\d+ - /, '') || '—')} · ${esc(w.service)}</span><b class="ltr">${money(w.amount)}</b></div>`).join('')}` : ''}
      </div>` : ''}</article>`;
  }).join('') || '<div class="empty">ما في مشاريع</div>'}</div>`;
}
function projectForm() {
  const L = F.data.lists || {statuses: []};
  return `<form class="panel fin-form" data-fin-form="project"><h3><i data-lucide="film"></i>مشروع جديد</h3><div class="fin-grid">
    <label class="field wide"><span>اسم المشروع</span><input class="input" name="name" required maxlength="120"></label>
    <label class="field"><span>العميل</span><input class="input" name="client" maxlength="80"></label>
    <label class="field"><span>نوع الخدمة</span><input class="input" name="service" maxlength="60" placeholder="تصوير، تصميم…"></label>
    <label class="field"><span>قيمة العقد ($)</span><input class="input ltr" type="number" name="contract" min="1" step="0.01" required></label>
    <label class="field"><span>تاريخ البدء</span><input class="input" type="date" name="date" value="${today()}"></label>
    <label class="field"><span>الحالة</span><select class="input" name="status">${L.statuses.map(s => `<option>${esc(s)}</option>`).join('')}</select></label>
  </div><div class="fin-actions"><button class="btn btn-primary" type="submit"><i data-lucide="check"></i><span>إضافة المشروع</span></button><button class="btn btn-ghost" type="button" data-fin="closeForm">إلغاء</button></div></form>`;
}
function workForm() {
  const L = F.data.lists || {partners: [], projects: []};
  return `<form class="panel fin-form" data-fin-form="work"><h3><i data-lucide="hammer"></i>أجر تنفيذ لشريك</h3><div class="fin-grid">
    <label class="field"><span>الشريك</span><select class="input" name="partner" required>${L.partners.map(p => `<option value="${esc(p.code)}">${esc(p.name)}</option>`).join('')}</select></label>
    <label class="field"><span>المشروع</span><select class="input" name="project" required>${L.projects.map(p => `<option value="${esc(p.code)}">${esc(p.code + ' · ' + p.name)}</option>`).join('')}</select></label>
    <label class="field"><span>الخدمة</span><input class="input" name="service" maxlength="80" placeholder="أيام تصوير، مونتاج…"></label>
    <label class="field"><span>القيمة ($)</span><input class="input ltr" type="number" name="amount" min="0.01" step="0.01" required></label>
    <label class="field"><span>التاريخ</span><input class="input" type="date" name="date" value="${today()}"></label>
    <label class="field wide"><span>ملاحظات</span><input class="input" name="note" maxlength="300"></label>
  </div><p class="muted small">هذا يسجّل المستحق للشريك. الدفع الفعلي يُسجَّل من الصندوق بنوع "دفع تنفيذ".</p>
  <div class="fin-actions"><button class="btn btn-primary" type="submit"><i data-lucide="check"></i><span>حفظ</span></button><button class="btn btn-ghost" type="button" data-fin="closeForm">إلغاء</button></div></form>`;
}

function vJobs() {
  const J = F.data.jobs || [];
  const tot = J.reduce((a, j) => ({in: a.in + j.in, out: a.out + j.out, fund: a.fund + j.fund}), {in: 0, out: 0, fund: 0});
  return `${can('jobs', 'edit') ? (F.formOpen === 'job' ? `<form class="panel fin-form" data-fin-form="job"><h3><i data-lucide="camera"></i>طلعة جديدة</h3><div class="fin-grid">
      <label class="field wide"><span>الوصف</span><input class="input" name="desc" required maxlength="120" placeholder="تصوير معرض…"></label>
      <label class="field"><span>العميل</span><input class="input" name="client" maxlength="80"></label>
      <label class="field"><span>التاريخ</span><input class="input" type="date" name="date" value="${today()}"></label>
      <label class="field wide"><span>ملاحظات</span><input class="input" name="note" maxlength="300"></label></div>
      <p class="muted small">بعد الحفظ بياخد كود JOB تلقائياً. سجّل الدخل والدفعات من الصندوق بنفس الكود.</p>
      <div class="fin-actions"><button class="btn btn-primary" type="submit"><i data-lucide="check"></i><span>إضافة الطلعة</span></button><button class="btn btn-ghost" type="button" data-fin="closeForm">إلغاء</button></div></form>`
    : `<div class="fin-top"><button class="btn btn-primary" data-fin="openForm" data-k="job"><i data-lucide="plus"></i><span>طلعة جديدة</span></button></div>`) : ''}
    <div class="fin-kpis">${kpi('عدد الطلعات', J.length)}${kpi('دخلت', money(tot.in), 'pos')}${kpi('انصرف للمنفذين', money(tot.out), 'out')}${kpi('ضل للصندوق', money(tot.fund), 'hero')}</div>
    <div class="table-wrap"><table class="tbl"><thead><tr><th>الكود</th><th>الوصف</th><th>العميل</th><th>التاريخ</th><th>الداخل</th><th>الخارج</th><th>للصندوق</th></tr></thead><tbody>
    ${J.slice().reverse().map(j => `<tr><td class="ltr"><b>${esc(j.code)}</b></td><td>${esc(j.desc)}</td><td>${esc(j.client)}</td><td class="ltr">${esc(j.date)}</td><td class="ltr num">${money(j.in)}</td><td class="ltr num">${money(j.out)}</td><td class="ltr num"><b>${money(j.fund)}</b></td></tr>`).join('') || '<tr><td colspan="7" class="empty">ما في طلعات</td></tr>'}
    </tbody></table></div>`;
}

function vPartners() {
  const P = F.data.partners;
  if (!P) return '<div class="empty">ما عندك صلاحية على هالقسم</div>';
  const own = F.access.partners === 'own' && F.access.role !== 'admin';
  const t = P.reduce((a, p) => { Object.keys(p).forEach(k => { if (typeof p[k] === 'number') a[k] = (a[k] || 0) + p[k]; }); return a; }, {});
  const row = (p, b) => `<tr class="${b ? 'fin-total' : ''}"><td>${b ? 'المجموع' : esc(p.name)}</td><td class="ltr num">${money(p.wages)}</td><td class="ltr num">${money(p.profitShare)}</td><td class="ltr num"><b>${money(p.due)}</b></td><td class="ltr num">${money(p.wagesPaid)}</td><td class="ltr num">${money(p.withdrawn)}</td><td class="ltr num">${money(p.contributed)}</td><td class="ltr num"><b class="${p.remaining > 0.004 ? 'warn' : ''}">${money(p.remaining)}</b></td></tr>`;
  const cap = (p, b) => `<tr class="${b ? 'fin-total' : ''}"><td>${b ? 'المجموع' : esc(p.name)}</td><td class="ltr num">${money(p.capitalIn)}</td><td class="ltr num">${money(p.capitalOut)}</td><td class="ltr num">${money(p.contributed)}</td><td class="ltr num"><b>${money(p.stake)}</b></td></tr>`;
  return `${own && P[0] ? `<div class="fin-kpis">${kpi('المستحق إلك', money(P[0].due))}${kpi('استلمت', money(P[0].paid), 'pos')}${kpi('المتبقي إلك', money(P[0].remaining), P[0].remaining > 0 ? 'hero' : '')}${kpi('حصتك بالصندوق', money(P[0].stake))}</div>` : ''}
    <div class="panel"><h3><i data-lucide="hand-coins"></i>المستحق والمسدّد</h3><div class="table-wrap flat"><table class="tbl"><thead><tr><th>الشريك</th><th>أجور التنفيذ</th><th>حصة الأرباح</th><th>المستحق</th><th>أجور مدفوعة</th><th>أرباح مسحوبة</th><th>مساهمة أرباح</th><th>المتبقي</th></tr></thead><tbody>
    ${P.map(p => row(p)).join('')}${P.length > 1 ? row(t, true) : ''}</tbody></table></div></div>
    <div class="panel"><h3><i data-lucide="landmark"></i>الحصة بالصندوق</h3><div class="table-wrap flat"><table class="tbl"><thead><tr><th>الشريك</th><th>رأس مال مودع</th><th>رأس مال مسحوب</th><th>مساهمات أرباح</th><th>إجمالي الحصة</th></tr></thead><tbody>
    ${P.map(p => cap(p)).join('')}${P.length > 1 ? cap(t, true) : ''}</tbody></table></div></div>
    ${F.data.myMoves ? `<div class="panel"><h3><i data-lucide="list"></i>حركاتك</h3><div class="table-wrap flat"><table class="tbl"><thead><tr><th>التاريخ</th><th>النوع</th><th>المبلغ</th><th>ملاحظات</th></tr></thead><tbody>${F.data.myMoves.map(r => `<tr><td class="ltr">${esc(r.date)}</td><td>${esc(r.type)}</td><td class="ltr num">${money(r.amount)}</td><td class="small">${esc(r.note)}</td></tr>`).join('')}</tbody></table></div></div>` : ''}`;
}

function vAdmin() {
  const A = F.admin;
  if (!A) { loadAdmin().then(render).catch(e => toast(e.message, 'err')); return '<div class="fin-skel"><div class="skel"></div></div>'; }
  const sel = (name, val, levels) => `<select class="input sm" name="${name}">${levels.map(l => `<option value="${l}" ${val === l ? 'selected' : ''}>${LVL[l]}</option>`).join('')}</select>`;
  const L3 = ['none', 'view', 'edit'], L4 = ['none', 'own', 'view', 'edit'];
  const editing = F.editPerm || null;
  const p = editing === '__new' ? {email: '', name: '', role: 'custom', overview: 'view', cashbox: 'none', projects: 'none', jobs: 'none', partners: 'own', partnerCode: '', active: true} : A.perms.find(x => x.email === editing);
  return `<div class="fin-2">
    <form class="panel fin-form" data-fin-form="settings"><h3><i data-lucide="sliders-horizontal"></i>الإعدادات</h3>
      <label class="field"><span>حصة الصندوق من صافي كل مشروع (%)</span><input class="input ltr" type="number" name="fundShare" min="0" max="100" step="0.5" value="${Math.round(A.settings.fundShare * 1000) / 10}"></label>
      <label class="field"><span>السنة المالية للتقرير الشهري</span><input class="input ltr" type="number" name="fiscalYear" min="2020" max="2100" value="${esc(A.settings.fiscalYear)}"></label>
      <p class="muted small">عدد الشركاء المستحقين للأرباح: <b>${A.partners.length}</b> (من تاب Partners)</p>
      <div class="fin-actions"><button class="btn btn-primary" type="submit"><i data-lucide="save"></i><span>حفظ الإعدادات</span></button></div></form>
    <div class="panel"><h3><i data-lucide="info"></i>كيف تشتغل الصلاحيات</h3><ul class="fin-help">
      <li><b>مدير</b>: بيشوف وبيعدّل كل شي، وبيدخل لوحة التحكم.</li>
      <li><b>مخصّص</b>: بتحدد لكل قسم: ما بيشوف، بيشوف بس، أو بيشوف وبيعدّل.</li>
      <li><b>حسابه بس</b> بقسم الشركاء: الشخص بيشوف مستحقاته وحركاته هو فقط. لازم تربطه بشريك.</li>
      <li>الحماية بالوسيط: الشخص ما بيوصله من السيرفر غير المسموح، حتى لو حاول.</li>
      <li>كل تعديل بينحفظ بتاب Log بالشيت مع الإيميل والوقت.</li></ul></div></div>
  <div class="panel"><h3><i data-lucide="users-round"></i>المستخدمين والصلاحيات <button class="chip" data-fin="perm" data-k="__new"><i data-lucide="user-plus"></i>شخص جديد</button></h3>
    ${p ? `<form class="fin-form fin-perm" data-fin-form="access"><div class="fin-grid">
      <label class="field"><span>البريد (نفس بريد دخول OS)</span><input class="input ltr" type="email" name="email" value="${esc(p.email)}" ${editing !== '__new' ? 'readonly' : ''} required></label>
      <label class="field"><span>الاسم</span><input class="input" name="name" value="${esc(p.name)}" maxlength="60"></label>
      <label class="field"><span>الدور</span><select class="input" name="role"><option value="custom" ${p.role !== 'admin' ? 'selected' : ''}>مخصّص</option><option value="admin" ${p.role === 'admin' ? 'selected' : ''}>مدير</option></select></label>
      ${['overview', 'cashbox', 'projects', 'jobs'].map(s => `<label class="field"><span>${SEC[s]}</span>${sel(s, p[s], L3)}</label>`).join('')}
      <label class="field"><span>الشركاء</span>${sel('partners', p.partners, L4)}</label>
      <label class="field"><span>ربط بشريك</span><select class="input" name="partnerCode"><option value="">—</option>${A.partners.map(x => `<option value="${esc(x.code)}" ${p.partnerCode === x.code ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>
      <label class="field check"><input type="checkbox" name="active" ${p.active ? 'checked' : ''}><span>الوصول فعّال</span></label>
    </div><div class="fin-presets"><span class="muted small">قوالب:</span><button type="button" class="chip sm" data-fin="preset" data-k="partner">شريك</button><button type="button" class="chip sm" data-fin="preset" data-k="accountant">محاسب</button><button type="button" class="chip sm" data-fin="preset" data-k="viewer">مشاهد</button></div>
    <div class="fin-actions"><button class="btn btn-primary" type="submit"><i data-lucide="save"></i><span>حفظ الصلاحيات</span></button><button class="btn btn-ghost" type="button" data-fin="perm" data-k="">إلغاء</button></div></form>` : ''}
    <div class="table-wrap flat"><table class="tbl"><thead><tr><th>الشخص</th><th>الدور</th>${Object.values(SEC).map(s => `<th>${s}</th>`).join('')}<th>الحالة</th><th></th></tr></thead><tbody>
    <tr><td><b>${esc(A.owner)}</b><div class="t-sub">صاحب الحساب</div></td><td><span class="tag-admin">مدير دائم</span></td>${Object.keys(SEC).map(() => '<td class="small">كامل</td>').join('')}<td>فعّال</td><td></td></tr>
    ${A.perms.filter(x => x.email !== A.owner).map(x => `<tr><td><b>${esc(x.name || x.email)}</b><div class="t-sub ltr">${esc(x.email)}</div></td><td>${x.role === 'admin' ? '<span class="tag-admin">مدير</span>' : 'مخصّص'}</td>${Object.keys(SEC).map(s => `<td class="small">${x.role === 'admin' ? 'كامل' : LVL[x[s]]}${s === 'partners' && x.partnerCode && x.role !== 'admin' ? `<div class="t-sub">${esc(x.partnerCode.replace(/^PAR-\d+ - /, ''))}</div>` : ''}</td>`).join('')}<td>${x.active ? '<span class="fin-dir in">فعّال</span>' : '<span class="fin-dir out">موقوف</span>'}</td><td><button class="chip sm" data-fin="perm" data-k="${esc(x.email)}">تعديل</button></td></tr>`).join('')}
    </tbody></table></div></div>`;
}

/* ---------------- events ---------------- */
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-fin]'); if (!b || !b.closest('#finBox')) return;
  const a = b.dataset.fin, k = b.dataset.k;
  if (a === 'tab') { F.tab = k; F.formOpen = null; if (k === 'admin' && !F.admin) { try { await loadAdmin(); } catch (err) { toast(err.message, 'err'); } } render(); }
  else if (a === 'reload') { F.admin = null; await show(true); if (F.tab === 'admin') { await loadAdmin().catch(() => {}); render(); } }
  else if (a === 'openForm') { F.formOpen = k; render(); const f = document.querySelector('#finBox form input:not([type=hidden])'); if (f) f.focus(); }
  else if (a === 'closeForm') { F.formOpen = null; render(); }
  else if (a === 'proj') { F.openProj = F.openProj === k ? null : k; render(); }
  else if (a === 'perm') { F.editPerm = k || null; render(); }
  else if (a === 'preset') {
    const f = b.closest('form'), P = {partner: {overview: 'view', cashbox: 'none', projects: 'view', jobs: 'none', partners: 'own'}, accountant: {overview: 'view', cashbox: 'edit', projects: 'view', jobs: 'edit', partners: 'none'}, viewer: {overview: 'view', cashbox: 'view', projects: 'view', jobs: 'view', partners: 'view'}}[k];
    Object.entries(P).forEach(([s, v]) => { f.elements[s].value = v; }); f.elements.role.value = 'custom';
  }
});
document.addEventListener('input', e => {
  const el = e.target.closest('[data-fin-in]'); if (!el || !el.closest('#finBox')) return;
  F[el.dataset.finIn] = el.value; const pos = el.selectionStart; render();
  const again = document.querySelector(`#finBox [data-fin-in="${el.dataset.finIn}"]`); if (again) { again.focus(); if (again.setSelectionRange && pos != null) try { again.setSelectionRange(pos, pos); } catch (x) {} }
});
document.addEventListener('submit', async e => {
  const f = e.target.closest('[data-fin-form]'); if (!f || !f.closest('#finBox')) return;
  e.preventDefault();
  const kind = f.dataset.finForm, v = Object.fromEntries(new FormData(f).entries());
  const btn = f.querySelector('[type=submit]'); if (btn) btn.disabled = true;
  try {
    if (kind === 'move') { await api('/cashbox', v); toast('انحفظت الحركة'); }
    else if (kind === 'project') { const r = await api('/projects', v); toast('انضاف المشروع ' + r.code); }
    else if (kind === 'work') { await api('/work', v); toast('انحفظ أجر التنفيذ'); }
    else if (kind === 'job') { const r = await api('/jobs', v); toast('انضافت الطلعة ' + r.code); }
    else if (kind === 'settings') { await api('/admin/settings', {fundShare: (+v.fundShare || 0) / 100, fiscalYear: +v.fiscalYear}); toast('انحفظت الإعدادات'); F.admin = null; }
    else if (kind === 'access') { await api('/admin/access', Object.assign(v, {active: !!f.elements.active.checked})); toast('انحفظت الصلاحيات'); F.editPerm = null; F.admin = null; }
    F.formOpen = null; await show(true);
    if (F.tab === 'admin') { await loadAdmin(); render(); }
  } catch (err) { toast(err.message, 'err'); if (btn) btn.disabled = false; }
});

window.AskonFinance = {boot, reset, show: () => show(false)};
})();
