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
const LVL = {none: 'بلا وصول', view: 'عرض فقط', edit: 'عرض وتعديل', own: 'حسابه فقط'};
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
  try { const r = await api('/me'); F.access = r.access; $('navFinance').hidden = false; document.querySelectorAll('.nav-fin').forEach(x => { x.hidden = false; }); icons(); }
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

/* ---------------- charts: "edit suite" (ink, slate stripes, REC dot, timecode digits) ---------------- */
const kfmt = v => v >= 1000 ? '$' + (v / 1000).toFixed(v >= 10000 ? 0 : 1) + 'k' : '$' + Math.round(v);
const svgEsc = s => esc(s);
function suite(title, tag, tcLabel, tcValue, body) {
  return `<section class="fin-suite"><div class="fin-suite-stripes" aria-hidden="true"></div><div class="fin-suite-body">
    <div class="fin-suite-head"><span class="fin-rec" aria-hidden="true"></span><b>${title}</b><span class="fin-suite-tag ltr">${tag}</span>
    <span class="fin-tc ltr"><small>${tcLabel}</small>${tcValue}</span></div>${body}</div></section>`;
}
function timelineSvg(m, year) {
  const W = 760, H = 300, L = 8, R = 8, mid = 148, amp = 112, n = 12, step = (W - L - R) / n;
  const mx = Math.max(1, ...m.map(x => Math.max(x.in, x.out)));
  const x = i => W - R - step * (i + .5); // RTL: January on the right
  const now = new Date(), cur = now.getFullYear() === +year ? now.getMonth() : -1;
  const cw = Math.min(34, step * .5);
  let g = `<line x1="${L}" x2="${W - R}" y1="${mid}" y2="${mid}" class="tl-axis"/>`;
  m.forEach((v, i) => {
    const ha = v.in / mx * amp, hb = v.out / mx * amp, xi = x(i), net = v.in - v.out;
    g += `<g class="tl-col"><title>${MONTHS[i]}: داخل ${money(v.in)} · خارج ${money(v.out)} · الصافي ${money(net)}</title>
      <rect class="tl-frame" x="${xi - step / 2 + 2}" y="${mid - amp - 12}" width="${step - 4}" height="${amp * 2 + 24}" rx="5"/>
      ${ha > 0 ? `<rect class="tl-in" x="${xi - cw / 2}" y="${mid - 2 - ha}" width="${cw}" height="${ha}" rx="3"/>` : ''}
      ${hb > 0 ? `<rect class="tl-out" x="${xi - cw / 2}" y="${mid + 2}" width="${cw}" height="${hb}" rx="3"/>` : ''}
      ${v.in >= mx * .25 ? `<text class="tl-val" x="${xi}" y="${mid - 8 - ha}">${kfmt(v.in)}</text>` : ''}
      ${v.out >= mx * .25 ? `<text class="tl-val out" x="${xi}" y="${mid + 16 + hb}">${kfmt(v.out)}</text>` : ''}
      <text class="tl-m${i === cur ? ' now' : ''}" x="${xi}" y="${H - 4}">${String(i + 1).padStart(2, '0')}</text></g>`;
  });
  if (cur >= 0) { const px = x(cur); g += `<line class="tl-head" x1="${px}" x2="${px}" y1="16" y2="${H - 20}"/><polygon class="tl-head-cap" points="${px - 8},6 ${px + 8},6 ${px},18"/>`; }
  g += `<text class="tl-leg in" x="${L + 4}" y="22">▲ IN · داخل</text><text class="tl-leg out" x="${L + 4}" y="${H - 26}">▼ OUT · خارج</text>`;
  return `<svg class="fin-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="الحركة الشهرية">${g}</svg>`;
}
function mixerSvg(rows, mode) {
  const shown = rows.slice(0, 8), n = Math.max(shown.length, 1), W = 520, H = 300, seg = 18, top = 26, mh = 210, step = Math.min(W / n, 74), off = (W - step * n) / 2;
  const mx = Math.max(1, ...shown.map(r => r.amount)), sh = mh / seg;
  let g = '';
  shown.forEach((r, i) => {
    const cx = W - off - step * (i + .5), lit = Math.max(1, Math.round(r.amount / mx * seg)), words = String(r.type).split(' ');
    g += `<g class="mx-ch"><title>${svgEsc(r.type)}: ${money(r.amount)}</title>`;
    for (let j = 0; j < seg; j++) {
      const on = j < lit, cls = !on ? 'off' : j >= seg - 3 ? 'hot' : j >= seg - 8 ? 'mid' : 'low';
      g += `<rect class="mx-led ${mode} ${cls}" x="${cx - 12}" y="${top + mh - (j + 1) * sh + 2}" width="24" height="${sh - 4}" rx="2"/>`;
    }
    g += `<text class="mx-val" x="${cx}" y="${top - 9}">${kfmt(r.amount)}</text>
      <text class="mx-name" x="${cx}" y="${H - 22}">${svgEsc(words[0])}</text><text class="mx-name2" x="${cx}" y="${H - 7}">${svgEsc(words.slice(1).join(' '))}</text></g>`;
  });
  return `<svg class="fin-svg" viewBox="0 0 ${W} ${H}" role="img">${g}</svg>`;
}

function vOverview() {
  const o = F.data.overview;
  if (!o) return vPartners();
  const m = o.monthly, now = today().slice(0, 7), cur = m.find(x => x.month === now) || {in: 0, out: 0};
  const outTot = o.byType.reduce((a, r) => a + r.amount, 0), inTot = o.incomeByType.reduce((a, r) => a + r.amount, 0);
  return `<div class="fin-kpis">
      ${kpi('الرصيد الحالي', money(o.totals.balance), o.totals.balance < 0 ? 'neg' : 'hero', 'الداخل ناقص الخارج')}
      ${kpi('إجمالي الداخل', money(o.totals.in), 'pos')}
      ${kpi('إجمالي الخارج', money(o.totals.out), 'out')}
      ${kpi('هذا الشهر', money(cur.in - cur.out), (cur.in - cur.out) < 0 ? 'neg' : '', `داخل ${money(cur.in)} · خارج ${money(cur.out)}`)}
    </div>
    ${suite('الحركة الشهرية', 'TIMELINE · ' + esc(F.data.settings.fiscalYear), 'BALANCE', money(o.totals.balance), timelineSvg(m, F.data.settings.fiscalYear))}
    <div class="fin-2">
      ${suite('أوجه الإنفاق', 'MIXER · OUT', 'OUT', money(outTot), mixerSvg(o.byType, 'out'))}
      ${suite('مصادر الإيرادات', 'MIXER · IN', 'IN', money(inTot), mixerSvg(o.incomeByType, 'in'))}
    </div>
    <p class="muted small">آخر حركة مسجّلة: <span class="ltr">${esc(o.lastDate)}</span></p>`;
}

/* ---------------- tables ---------------- */
// cols: {t: title, v: row => html, a: 'start'|'end'|'center', w: css width, cls}
function table(cols, rows, opts) {
  opts = opts || {};
  const head = cols.map(c => `<th class="a-${c.a || 'start'}">${c.t}</th>`).join('');
  const body = rows.map(r => r.__group ? `<tr class="fin-group"><td colspan="${cols.length}"><div><b>${esc(r.__group)}</b><span>${r.__sub || ''}</span></div></td></tr>`
    : `<tr class="${r.__cls || ''}">${cols.map(c => `<td class="a-${c.a || 'start'} ${c.cls || ''}">${c.v(r)}</td>`).join('')}</tr>`).join('');
  return `<div class="fin-t-wrap"><table class="fin-t"><colgroup>${cols.map(c => `<col style="width:${c.w || 'auto'}">`).join('')}</colgroup>
    <thead><tr>${head}</tr></thead><tbody>${body || `<tr><td colspan="${cols.length}" class="fin-empty">${opts.empty || 'لا توجد بيانات'}</td></tr>`}</tbody>
    ${opts.foot ? `<tfoot><tr>${cols.map(c => `<td class="a-${c.a || 'start'}">${opts.foot(c)}</td>`).join('')}</tr></tfoot>` : ''}</table></div>`;
}
const shortP = s => esc(String(s || '').replace(/^PAR-\d+ - /, ''));
const amt = (r) => `<span class="fin-amt ${r.dir === 'داخل' ? 'in' : r.dir === 'خارج' ? 'out' : 'tr'} ltr">${r.dir === 'داخل' ? '+' : r.dir === 'خارج' ? '−' : '⇄'} ${money(r.amount)}</span>`;
const dirPill = d => `<span class="fin-dir ${d === 'داخل' ? 'in' : d === 'خارج' ? 'out' : 'tr'}">${esc(d)}</span>`;
const rowActions = (kind, r, key) => F.confirm === kind + ':' + r.row
  ? `<span class="fin-confirm"><button class="fin-ia danger" data-fin="del" data-kind="${kind}" data-row="${r.row}" data-key="${esc(r[key])}">حذف</button><button class="fin-ia" data-fin="noDel">إلغاء</button></span>`
  : `<span class="fin-acts"><button class="fin-ia" title="تعديل" data-fin="edit" data-kind="${kind}" data-row="${r.row}"><i data-lucide="pencil"></i></button><button class="fin-ia" title="حذف" data-fin="askDel" data-kind="${kind}" data-row="${r.row}"><i data-lucide="trash-2"></i></button></span>`;
const opt = (arr, val, v, lab) => arr.map(x => { const k = v ? v(x) : x; return `<option value="${esc(k)}" ${String(k).trim() === String(val ?? '').trim() ? 'selected' : ''}>${esc(lab ? lab(x) : x)}</option>`; }).join('');
const formHead = (icon, title, editing) => `<h3><i data-lucide="${editing ? 'pencil' : icon}"></i>${editing ? 'تعديل: ' + esc(editing) : title}</h3>`;
const formBtns = (label, editing) => `<div class="fin-actions"><button class="btn btn-primary" type="submit"><i data-lucide="check"></i><span>${editing ? 'حفظ التعديل' : label}</span></button><button class="btn btn-ghost" type="button" data-fin="closeForm">إلغاء</button></div>`;

function moveForm(r) {
  const L = F.data.lists; if (!L) return '';
  r = r || {date: today(), dir: 'خارج'};
  return `<form class="panel fin-form" data-fin-form="move">${formHead('plus-circle', 'حركة جديدة', r.id)}
    ${r.id ? `<input type="hidden" name="row" value="${r.row}"><input type="hidden" name="id" value="${esc(r.id)}">` : ''}
    <div class="fin-grid">
      <label class="field"><span>التاريخ</span><input class="input" type="date" name="date" value="${esc(r.date)}" required></label>
      <label class="field"><span>الحركة</span><select class="input" name="dir" required>${opt(L.dirs, r.dir)}</select></label>
      <label class="field"><span>النوع</span><select class="input" name="type" required>${opt(L.types, r.type, x => x.trim(), x => x.trim())}</select></label>
      <label class="field"><span>المبلغ ($)</span><input class="input ltr" type="number" name="amount" min="0.01" step="0.01" value="${r.amount || ''}" required></label>
      <label class="field"><span>مشروع أو مصروف</span><select class="input" name="project"><option value="">—</option>${opt(L.projects, r.project, x => x.code, x => x.code + ' · ' + x.name)}${opt(L.jobs, r.project, x => x.code, x => x.code + ' · ' + x.name)}</select></label>
      <label class="field"><span>الشريك</span><select class="input" name="partner"><option value="">—</option>${opt(L.partners, r.partner, x => x.code, x => x.name)}</select></label>
      <label class="field"><span>تفصيل المصروف</span><select class="input" name="detail"><option value="">—</option>${opt(L.details, r.detail)}</select></label>
      <label class="field wide"><span>ملاحظات</span><input class="input" name="note" maxlength="300" value="${esc(r.note || '')}"></label>
    </div>${formBtns('حفظ الحركة', r.id)}</form>`;
}
const PAGE = 60;
function vCashbox() {
  const rows = F.data.cashbox || [];
  const q = F.q.trim().toLowerCase();
  const list = rows.filter(r => (!F.fType || r.type.trim() === F.fType) && (!F.fProj || r.project === F.fProj) && (!q || (r.note + ' ' + r.project + ' ' + r.partner + ' ' + r.detail + ' ' + r.id).toLowerCase().includes(q)));
  const types = [...new Set(rows.map(r => r.type.trim()))];
  const projs = [...new Set(rows.map(r => r.project).filter(Boolean))];
  const tin = list.filter(r => r.dir === 'داخل').reduce((a, r) => a + r.amount, 0), tout = list.filter(r => r.dir === 'خارج').reduce((a, r) => a + r.amount, 0);
  const shown = list.slice(0, F.limit || PAGE);
  // month headers
  const grouped = []; let last = '';
  shown.forEach(r => { const m = r.date.slice(0, 7); if (m !== last) { last = m; const inM = list.filter(x => x.date.startsWith(m)); const a = inM.filter(x => x.dir === 'داخل').reduce((s, x) => s + x.amount, 0), b = inM.filter(x => x.dir === 'خارج').reduce((s, x) => s + x.amount, 0); grouped.push({__group: MONTHS[+m.slice(5, 7) - 1] + ' ' + m.slice(0, 4), __sub: `${inM.length} حركة · داخل <b class="ltr">${money(a)}</b> · خارج <b class="ltr">${money(b)}</b>`}); } grouped.push(r); });
  const editRow = F.editing && F.editing.kind === 'cash' ? rows.find(r => r.row === F.editing.row) : null;
  const edit = can('cashbox', 'edit');
  const cols = [
    {t: 'التاريخ', w: '108px', a: 'center', v: r => `<span class="ltr fin-date">${esc(r.date.slice(5).replace('-', '/'))}</span>`},
    {t: 'الحركة', w: '86px', a: 'center', v: r => dirPill(r.dir)},
    {t: 'النوع والتفصيل', w: '19%', v: r => `<div class="fin-2l"><b>${esc(r.type.trim())}</b>${r.detail ? `<span>${esc(r.detail)}</span>` : ''}</div>`},
    {t: 'المبلغ', w: '128px', a: 'end', v: amt},
    {t: 'مشروع / مصروف', w: '124px', a: 'center', v: r => r.project ? `<span class="fin-code ltr">${esc(r.project)}</span>` : '<span class="fin-dash">—</span>'},
    {t: 'الشريك', w: '92px', a: 'center', v: r => r.partner ? shortP(r.partner) : '<span class="fin-dash">—</span>'},
    {t: 'ملاحظات', v: r => `<span class="fin-note" title="${esc(r.note)}">${esc(r.note)}</span><span class="fin-id ltr">${esc(r.id)}</span>`}
  ];
  if (edit) cols.push({t: '', w: '84px', a: 'center', v: r => rowActions('cash', r, 'id')});
  return `${edit ? (editRow ? moveForm(editRow) : F.formOpen === 'move' ? moveForm() : `<div class="fin-top"><button class="btn btn-primary" data-fin="openForm" data-k="move"><i data-lucide="plus"></i><span>حركة جديدة</span></button></div>`) : ''}
    <div class="fin-filters">
      <input class="input sm" type="search" placeholder="بحث بالملاحظات أو الكود…" value="${esc(F.q)}" data-fin-in="q">
      <select class="input sm" data-fin-in="fType"><option value="">كل الأنواع</option>${types.map(t => `<option ${F.fType === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>
      <select class="input sm" data-fin-in="fProj"><option value="">كل المشاريع والطلعات</option>${projs.map(t => `<option ${F.fProj === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>
      <span class="fin-sum">${list.length} حركة · داخل <b class="ltr pos">${money(tin)}</b> · خارج <b class="ltr out">${money(tout)}</b></span>
    </div>
    ${table(cols, grouped, {empty: 'لا توجد حركات مطابقة'})}
    ${list.length > shown.length ? `<div class="fin-more"><button class="btn btn-ghost" data-fin="more">عرض المزيد (${list.length - shown.length} حركة)</button></div>` : ''}`;
}

function vProjects() {
  const P = F.data.projects || [], edit = can('projects', 'edit');
  const ed = F.editing || {};
  const form = edit ? (ed.kind === 'project' ? projectForm(P.find(p => p.row === ed.row)) : ed.kind === 'work' ? workForm((F.data.work || []).find(w => w.row === ed.row)) : F.formOpen === 'project' ? projectForm() : F.formOpen === 'work' ? workForm() : `<div class="fin-top"><button class="btn btn-primary" data-fin="openForm" data-k="project"><i data-lucide="plus"></i><span>مشروع جديد</span></button><button class="btn btn-ghost" data-fin="openForm" data-k="work"><i data-lucide="hammer"></i><span>أجر تنفيذ لشريك</span></button></div>`) : '';
  return form + `<div class="fin-cards">${P.map(p => {
    const prog = p.contract ? Math.min(100, p.collected / p.contract * 100) : 0;
    const open = F.openProj === p.code;
    const work = (F.data.work || []).filter(w => w.project === p.code);
    return `<article class="panel fin-proj${open ? ' open' : ''}">
      <header data-fin="proj" data-k="${esc(p.code)}"><div><span class="fin-code ltr">${esc(p.code)}</span><h4>${esc(p.name)}</h4><span class="t-sub">${esc(p.client)}${p.service ? ' · ' + esc(p.service) : ''}</span></div><span class="fin-status">${esc(p.status)}</span></header>
      <div class="fin-proj-nums">
        <div><span>قيمة العقد</span><b class="ltr">${money(p.contract)}</b></div>
        <div><span>المحصّل</span><b class="ltr">${money(p.collected)}</b></div>
        <div><span>لدى العميل</span><b class="ltr ${p.due > 0 ? 'warn' : ''}">${money(p.due)}</b></div>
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
        ${work.length ? `<h5>أجور التنفيذ</h5><div class="fin-work">${work.map(w => `<div class="fin-work-row"><span>${shortP(w.partner) || '—'}<em>${esc(w.service)}</em></span><b class="ltr">${money(w.amount)}</b>${edit ? rowActions('work', w, 'id') : ''}</div>`).join('')}</div>` : ''}
        ${edit ? `<div class="fin-proj-acts"><button class="chip sm" data-fin="edit" data-kind="project" data-row="${p.row}"><i data-lucide="pencil"></i>تعديل المشروع</button>${F.confirm === 'project:' + p.row ? `<button class="chip sm danger" data-fin="del" data-kind="project" data-row="${p.row}" data-key="${esc(p.code)}">تأكيد الحذف</button><button class="chip sm" data-fin="noDel">إلغاء</button>` : `<button class="chip sm" data-fin="askDel" data-kind="project" data-row="${p.row}"><i data-lucide="trash-2"></i>حذف</button>`}</div>` : ''}
      </div>` : ''}</article>`;
  }).join('') || '<div class="empty">لا توجد مشاريع</div>'}</div>`;
}
function projectForm(p) {
  const L = F.data.lists || {statuses: []};
  p = p || {start: today(), status: 'معتمد'};
  return `<form class="panel fin-form" data-fin-form="project">${formHead('film', 'مشروع جديد', p.code)}
    ${p.code ? `<input type="hidden" name="row" value="${p.row}"><input type="hidden" name="code" value="${esc(p.code)}">` : ''}<div class="fin-grid">
    <label class="field wide"><span>اسم المشروع</span><input class="input" name="name" required maxlength="120" value="${esc(p.name || '')}"></label>
    <label class="field"><span>العميل</span><input class="input" name="client" maxlength="80" value="${esc(p.client || '')}"></label>
    <label class="field"><span>نوع الخدمة</span><input class="input" name="service" maxlength="60" placeholder="تصوير، تصميم…" value="${esc(p.service || '')}"></label>
    <label class="field"><span>قيمة العقد ($)</span><input class="input ltr" type="number" name="contract" min="1" step="0.01" required value="${p.contract || ''}"></label>
    <label class="field"><span>تاريخ البدء</span><input class="input" type="date" name="date" value="${esc(p.start || today())}"></label>
    <label class="field"><span>الحالة</span><select class="input" name="status">${opt(L.statuses, p.status)}</select></label>
  </div>${formBtns('إضافة المشروع', p.code)}</form>`;
}
function workForm(w) {
  const L = F.data.lists || {partners: [], projects: []};
  w = w || {date: today()};
  return `<form class="panel fin-form" data-fin-form="work">${formHead('hammer', 'أجر تنفيذ لشريك', w.id)}
    ${w.id ? `<input type="hidden" name="row" value="${w.row}"><input type="hidden" name="id" value="${esc(w.id)}">` : ''}<div class="fin-grid">
    <label class="field"><span>الشريك</span><select class="input" name="partner" required>${opt(L.partners, w.partner, x => x.code, x => x.name)}</select></label>
    <label class="field"><span>المشروع</span><select class="input" name="project" required>${opt(L.projects, w.project, x => x.code, x => x.code + ' · ' + x.name)}</select></label>
    <label class="field"><span>الخدمة</span><input class="input" name="service" maxlength="80" placeholder="أيام تصوير، مونتاج…" value="${esc(w.service || '')}"></label>
    <label class="field"><span>القيمة ($)</span><input class="input ltr" type="number" name="amount" min="0.01" step="0.01" required value="${w.amount || ''}"></label>
    <label class="field"><span>التاريخ</span><input class="input" type="date" name="date" value="${esc(w.date || '')}"></label>
    <label class="field wide"><span>ملاحظات</span><input class="input" name="note" maxlength="300" value="${esc(w.note || '')}"></label>
  </div><p class="muted small">هذا يسجّل المستحق للشريك. الدفع الفعلي يُسجَّل من الصندوق بنوع "دفع تنفيذ".</p>${formBtns('حفظ', w.id)}</form>`;
}

function jobForm(j) {
  j = j || {date: today()};
  return `<form class="panel fin-form" data-fin-form="job">${formHead('camera', 'مصروف جديد', j.code)}
    ${j.code ? `<input type="hidden" name="row" value="${j.row}"><input type="hidden" name="code" value="${esc(j.code)}">` : ''}<div class="fin-grid">
    <label class="field wide"><span>الوصف</span><input class="input" name="desc" required maxlength="120" placeholder="تصوير معرض…" value="${esc(j.desc || '')}"></label>
    <label class="field"><span>العميل</span><input class="input" name="client" maxlength="80" value="${esc(j.client || '')}"></label>
    <label class="field"><span>التاريخ</span><input class="input" type="date" name="date" value="${esc(j.date)}"></label>
    <label class="field wide"><span>ملاحظات</span><input class="input" name="note" maxlength="300" value="${esc(j.note || '')}"></label></div>
    ${j.code ? '' : '<p class="muted small">يحصل بعد الحفظ على رمز JOB تلقائياً. سجّل الإيرادات والدفعات في الصندوق بالرمز نفسه.</p>'}${formBtns('إضافة الطلعة', j.code)}</form>`;
}
function vJobs() {
  const J = F.data.jobs || [], edit = can('jobs', 'edit');
  const tot = J.reduce((a, j) => ({in: a.in + j.in, out: a.out + j.out, fund: a.fund + j.fund}), {in: 0, out: 0, fund: 0});
  const ed = F.editing && F.editing.kind === 'job' ? J.find(j => j.row === F.editing.row) : null;
  const cols = [
    {t: 'الكود', w: '96px', a: 'center', v: j => `<span class="fin-code ltr">${esc(j.code)}</span>`},
    {t: 'الطلعة', v: j => `<div class="fin-2l"><b>${esc(j.desc)}</b>${j.client ? `<span>${esc(j.client)}</span>` : ''}</div>`},
    {t: 'التاريخ', w: '112px', a: 'center', v: j => `<span class="ltr fin-date">${esc(j.date)}</span>`},
    {t: 'الداخل', w: '118px', a: 'end', v: j => `<span class="ltr fin-num pos">${money(j.in)}</span>`},
    {t: 'للمنفذين', w: '118px', a: 'end', v: j => `<span class="ltr fin-num out">${money(j.out)}</span>`},
    {t: 'للصندوق', w: '118px', a: 'end', v: j => `<b class="ltr fin-num">${money(j.fund)}</b>`}
  ];
  if (edit) cols.push({t: '', w: '84px', a: 'center', v: j => rowActions('job', j, 'code')});
  const sums = {'الداخل': tot.in, 'للمنفذين': tot.out, 'للصندوق': tot.fund};
  return `${edit ? (ed ? jobForm(ed) : F.formOpen === 'job' ? jobForm() : `<div class="fin-top"><button class="btn btn-primary" data-fin="openForm" data-k="job"><i data-lucide="plus"></i><span>مصروف جديد</span></button></div>`) : ''}
    <div class="fin-kpis">${kpi('عدد الطلعات', J.length)}${kpi('دخل', money(tot.in), 'pos')}${kpi('صُرف للمنفذين', money(tot.out), 'out')}${kpi('المتبقي للصندوق', money(tot.fund), 'hero')}</div>
    ${table(cols, J.slice().reverse(), {empty: 'لا توجد مصروفات', foot: c => c.t === 'الطلعة' ? '<b>المجموع</b>' : sums[c.t] != null ? `<b class="ltr fin-num">${money(sums[c.t])}</b>` : ''})}`;
}

function vPartners() {
  const P = F.data.partners;
  if (!P) return '<div class="empty">ليست لديك صلاحية على هذا القسم</div>';
  const own = F.access.partners === 'own' && F.access.role !== 'admin';
  const t = P.reduce((a, p) => { Object.keys(p).forEach(k => { if (typeof p[k] === 'number') a[k] = (a[k] || 0) + p[k]; }); return a; }, {});
  const n = (k, cls) => ({a: 'end', v: p => `<span class="ltr fin-num ${cls ? cls(p) : ''}">${money(p[k])}</span>`, k});
  const name = {t: 'الشريك', w: '150px', v: p => `<b>${esc(p.name)}</b>`, k: 'name'};
  const footOf = cols => c => c.k === 'name' ? '<b>المجموع</b>' : `<b class="ltr fin-num">${money(t[c.k])}</b>`;
  const c1 = [name, {t: 'أجور التنفيذ', ...n('wages')}, {t: 'حصة الأرباح', ...n('profitShare')}, {t: 'المستحق', ...n('due', () => 'strong')}, {t: 'أجور مدفوعة', ...n('wagesPaid')}, {t: 'أرباح مسحوبة', ...n('withdrawn')}, {t: 'مساهمة أرباح', ...n('contributed')}, {t: 'المتبقي', ...n('remaining', p => p.remaining > 0.004 ? 'warn strong' : 'muted')}];
  const c2 = [name, {t: 'رأس مال مودع', ...n('capitalIn')}, {t: 'رأس مال مسحوب', ...n('capitalOut')}, {t: 'مساهمات أرباح', ...n('contributed')}, {t: 'إجمالي الحصة', ...n('stake', () => 'strong')}];
  const c3 = [{t: 'التاريخ', w: '112px', a: 'center', v: r => `<span class="ltr fin-date">${esc(r.date)}</span>`}, {t: 'النوع', w: '26%', v: r => `<b>${esc(r.type.trim())}</b>`}, {t: 'المبلغ', w: '128px', a: 'end', v: amt}, {t: 'ملاحظات', v: r => `<span class="fin-note">${esc(r.note)}</span>`}];
  return `${own && P[0] ? `<div class="fin-kpis">${kpi('المستحق لك', money(P[0].due))}${kpi('تم الاستلام', money(P[0].paid), 'pos')}${kpi('المتبقي لك', money(P[0].remaining), P[0].remaining > 0 ? 'hero' : '')}${kpi('حصتك في الصندوق', money(P[0].stake))}</div>` : ''}
    <div class="panel flush"><h3><i data-lucide="hand-coins"></i>المستحق والمسدّد</h3>${table(c1, P, {foot: P.length > 1 ? footOf(c1) : null})}</div>
    <div class="panel flush"><h3><i data-lucide="landmark"></i>الحصة بالصندوق</h3>${table(c2, P, {foot: P.length > 1 ? footOf(c2) : null})}</div>
    ${F.data.myMoves ? `<div class="panel flush"><h3><i data-lucide="list"></i>حركاتك</h3>${table(c3, F.data.myMoves, {empty: 'لا توجد حركات'})}</div>` : ''}`;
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
    <div class="panel"><h3><i data-lucide="info"></i>كيف تعمل الصلاحيات</h3><ul class="fin-help">
      <li><b>مدير</b>: عرض وتعديل كامل، مع الوصول إلى لوحة التحكم.</li>
      <li><b>مخصّص</b>: تحدد لكل قسم: بلا وصول، أو عرض فقط، أو عرض وتعديل.</li>
      <li><b>حسابه فقط</b> في قسم الشركاء: يرى المستخدم مستحقاته وحركاته فقط، ويجب ربطه بشريك.</li>
      <li>الحماية على مستوى الخادم: لا تصل إلى المستخدم إلا البيانات المسموح له بها.</li>
      <li>يُسجّل كل تعديل في تبويب Log في الجدول مع البريد والوقت.</li></ul></div></div>
  <div class="panel"><h3><i data-lucide="users-round"></i>المستخدمين والصلاحيات <button class="chip" data-fin="perm" data-k="__new"><i data-lucide="user-plus"></i>شخص جديد</button></h3>
    ${p ? `<form class="fin-form fin-perm" data-fin-form="access"><div class="fin-grid">
      <label class="field"><span>البريد الإلكتروني (نفس بريد الدخول إلى النظام)</span><input class="input ltr" type="email" name="email" value="${esc(p.email)}" ${editing !== '__new' ? 'readonly' : ''} required></label>
      <label class="field"><span>الاسم</span><input class="input" name="name" value="${esc(p.name)}" maxlength="60"></label>
      <label class="field"><span>الدور</span><select class="input" name="role"><option value="custom" ${p.role !== 'admin' ? 'selected' : ''}>مخصّص</option><option value="admin" ${p.role === 'admin' ? 'selected' : ''}>مدير</option></select></label>
      ${['overview', 'cashbox', 'projects', 'jobs'].map(s => `<label class="field"><span>${SEC[s]}</span>${sel(s, p[s], L3)}</label>`).join('')}
      <label class="field"><span>الشركاء</span>${sel('partners', p.partners, L4)}</label>
      <label class="field"><span>ربط بشريك</span><select class="input" name="partnerCode"><option value="">—</option>${A.partners.map(x => `<option value="${esc(x.code)}" ${p.partnerCode === x.code ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>
      <label class="field check"><input type="checkbox" name="active" ${p.active ? 'checked' : ''}><span>الوصول مفعّل</span></label>
    </div><div class="fin-presets"><span class="muted small">قوالب:</span><button type="button" class="chip sm" data-fin="preset" data-k="partner">شريك</button><button type="button" class="chip sm" data-fin="preset" data-k="accountant">محاسب</button><button type="button" class="chip sm" data-fin="preset" data-k="viewer">مشاهد</button></div>
    <div class="fin-actions"><button class="btn btn-primary" type="submit"><i data-lucide="save"></i><span>حفظ الصلاحيات</span></button><button class="btn btn-ghost" type="button" data-fin="perm" data-k="">إلغاء</button></div></form>` : ''}
    ${table([
      {t: 'الشخص', w: '24%', v: x => `<div class="fin-2l"><b>${esc(x.name || x.email)}</b><span class="ltr">${esc(x.email)}</span></div>`},
      {t: 'الدور', w: '96px', a: 'center', v: x => x.owner ? '<span class="tag-admin">مدير دائم</span>' : x.role === 'admin' ? '<span class="tag-admin">مدير</span>' : 'مخصّص'},
      ...Object.keys(SEC).map(s => ({t: SEC[s], a: 'center', v: x => x.role === 'admin' ? '<span class="fin-lvl full">كامل</span>' : `<span class="fin-lvl ${x[s]}">${LVL[x[s]]}</span>${s === 'partners' && x.partnerCode ? `<div class="t-sub">${shortP(x.partnerCode)}</div>` : ''}`})),
      {t: 'الحالة', w: '80px', a: 'center', v: x => x.active ? '<span class="fin-dir in">فعّال</span>' : '<span class="fin-dir out">موقوف</span>'},
      {t: '', w: '84px', a: 'center', v: x => x.owner ? '' : `<button class="chip sm" data-fin="perm" data-k="${esc(x.email)}">تعديل</button>`}
    ], [{owner: true, email: A.owner, name: 'صاحب الحساب', role: 'admin', active: true}, ...A.perms.filter(x => x.email !== A.owner)])}</div>`;
}

/* ---------------- events ---------------- */
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-fin]'); if (!b || !b.closest('#finBox')) return;
  const a = b.dataset.fin, k = b.dataset.k;
  if (a === 'tab') { F.tab = k; F.formOpen = null; F.editing = null; F.confirm = null; if (k === 'admin' && !F.admin) { try { await loadAdmin(); } catch (err) { toast(err.message, 'err'); } } render(); }
  else if (a === 'reload') { F.admin = null; await show(true); if (F.tab === 'admin') { await loadAdmin().catch(() => {}); render(); } }
  else if (a === 'openForm') { F.formOpen = k; render(); const f = document.querySelector('#finBox form input:not([type=hidden])'); if (f) f.focus(); }
  else if (a === 'closeForm') { F.formOpen = null; F.editing = null; render(); }
  else if (a === 'proj') { F.openProj = F.openProj === k ? null : k; render(); }
  else if (a === 'more') { F.limit = (F.limit || PAGE) + PAGE * 2; render(); }
  else if (a === 'edit') { F.editing = {kind: b.dataset.kind, row: +b.dataset.row}; F.formOpen = null; F.confirm = null; render(); const f = document.querySelector('#finBox form'); if (f) f.scrollIntoView({behavior: 'smooth', block: 'center'}); }
  else if (a === 'askDel') { F.confirm = b.dataset.kind + ':' + b.dataset.row; render(); }
  else if (a === 'noDel') { F.confirm = null; render(); }
  else if (a === 'del') {
    const kind = b.dataset.kind, path = {cash: '/cashbox/delete', job: '/jobs/delete', project: '/projects/delete', work: '/work/delete'}[kind];
    const key = {cash: 'id', job: 'code', project: 'code', work: 'id'}[kind];
    b.disabled = true;
    try { await api(path, {row: +b.dataset.row, [key]: b.dataset.key}); toast('تم الحذف'); F.confirm = null; await show(true); }
    catch (err) { toast(err.message, 'err'); F.confirm = null; render(); }
  }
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
    const upd = !!v.row;
    if (kind === 'move') { await api(upd ? '/cashbox/update' : '/cashbox', v); toast(upd ? 'عُدّلت الحركة' : 'تم حفظ الحركة'); }
    else if (kind === 'project') { const r = await api(upd ? '/projects/update' : '/projects', v); toast(upd ? 'عُدّل المشروع' : 'أُضيف المشروع ' + r.code); }
    else if (kind === 'work') { await api(upd ? '/work/update' : '/work', v); toast(upd ? 'عُدّل أجر التنفيذ' : 'تم حفظ أجر التنفيذ'); }
    else if (kind === 'job') { const r = await api(upd ? '/jobs/update' : '/jobs', v); toast(upd ? 'عُدّلت المصروفات' : 'أُضيفت المصروفات ' + r.code); }
    else if (kind === 'settings') { await api('/admin/settings', {fundShare: (+v.fundShare || 0) / 100, fiscalYear: +v.fiscalYear}); toast('تم حفظ الإعدادات'); F.admin = null; }
    else if (kind === 'access') { await api('/admin/access', Object.assign(v, {active: !!f.elements.active.checked})); toast('تم حفظ الصلاحيات'); F.editPerm = null; F.admin = null; }
    F.formOpen = null; F.editing = null; await show(true);
    if (F.tab === 'admin') { await loadAdmin(); render(); }
  } catch (err) { toast(err.message, 'err'); if (btn) btn.disabled = false; }
});

/* summary for the rest of OS: data the signed-in user is already allowed to see (null when none) */
async function peek() {
  if (!API || !F.access) return null;
  if (!F.data) { try { F.data = await api('/data'); F.access = F.data.access; } catch (e) { return null; } }
  const o = F.data.overview, P = F.data.projects || [];
  return {balance: o && o.totals ? o.totals.balance : null, projects: P.map(p => ({code: p.code, name: p.name, contract: p.contract, collected: p.collected, net: p.net, cashExp: p.cashExp, due: p.due})), money};
}
async function addProject(p) {
  if (!API || !F.access) throw new Error('no finance access');
  const r = await api('/projects', {name: String(p.name || '').slice(0, 120), client: String(p.client || '').slice(0, 80), service: String(p.service || '').slice(0, 60), contract: +p.contract || 0, date: p.date || today(), status: p.status || 'معتمد'});
  F.data = null; return r;
}
window.AskonFinance = {boot, reset, show: () => show(false), peek, addProject, canWrite: () => !!F.access};
})();
