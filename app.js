/* AskON OS — demo mode. A small in-browser stand-in for Supabase with sample data, so the system can be
   previewed without touching the real database. Active with ?demo=1, or automatically while config.js is empty.
   Nothing here is saved: a refresh starts from the sample data again. */
(function () {
  'use strict';
  var forced = /[?&]demo=1\b/.test(location.search);
  function iso(offset) { var d = new Date(); d.setDate(d.getDate() + offset); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function uid() { return 'd' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); }
  var now = Date.now(), ago = function (h) { return new Date(now - h * 3600e3).toISOString(); };

  var ME = 'u-karim';
  var DB = {
    profiles: [
      { id: ME, name: 'كريم', role: 'مدير العمليات', unit: 'operations', is_admin: true },
      { id: 'u-leen', name: 'لين', role: 'منتجة', unit: 'creative', is_admin: false },
      { id: 'u-samer', name: 'سامر', role: 'مدير تصوير', unit: 'creative', is_admin: false },
      { id: 'u-rahaf', name: 'رهف', role: 'استشارية استراتيجية', unit: 'strategy', is_admin: false },
      { id: 'u-majd', name: 'مجد', role: 'مونتير', unit: 'creative', is_admin: false },
      { id: 'u-nour', name: 'نور', role: 'مديرة مشاريع', unit: 'operations', is_admin: false }
    ],
    tasks: [], notes: [], attachments: [], projects: [], comments: [], activity: []
  };
  function P(name, client, deadline, status) { var r = { id: uid(), created_at: ago(400), name: name, client: client, deadline: deadline === null ? null : iso(deadline), status: status || 'active' }; DB.projects.push(r); return r; }
  P('كنف في سوريا', 'منظمة كنف', 12); P('حملة توعية صحية', 'منظمة شريكة', 21); P('تقرير الأثر السنوي', 'منظمة شريكة', 15); P('هوية منظمة شريكة', 'منظمة شريكة', 2); P('داخلي', '', null);
  function pid(name) { var p = DB.projects.filter(function (x) { return x.name === name; })[0]; return p ? p.id : null; }
  function T(title, project, unit, who, pri, st, due, desc, sop, h, phase, startOff) {
    var r = { id: uid(), created_at: ago(h || 30), title: title, project: project, project_id: pid(project), unit: unit, assignee_id: who[0] || null, assignee_ids: who,
      priority: pri, status: st, due_date: due === null ? null : iso(due), description: desc || '', sop_checklist: sop || [false, false, false, false],
      phase: phase || null, start_date: due === null ? null : iso(due - (startOff || 0)) };
    DB.tasks.push(r); return r;
  }
  function C(task, who, body, mentions, h) { DB.comments.push({ id: uid(), task_id: task.id, author: who, body: body, mentions: mentions || [], created_at: ago(h) }); }
  function L(task, who, kind, detail, targets, h) { DB.activity.push({ id: uid(), task_id: task ? task.id : null, actor: who, kind: kind, detail: detail || null, targets: targets || [], created_at: ago(h) }); }
  T('جلسة اكتشاف مع فريق المنظمة', 'حملة توعية صحية', 'strategy', ['u-rahaf', ME], 'high', 'backlog', 3, '<ul><li>تحديد المشكلة الجوهرية</li><li>الفئة المستهدفة في ثلاث محافظات</li><li>المخرجات المتوقعة</li></ul>', null, 5, 'prep', 1);
  T('عرض فني ومالي للحملة', 'حملة توعية صحية', 'strategy', ['u-rahaf'], 'medium', 'backlog', 6, '<p>نطاق العمل، التسعير التفصيلي، والجدول الزمني.</p>', null, 8, 'prep', 2);
  T('تصاريح تغطية درعا', 'كنف في سوريا', 'operations', ['u-nour'], 'high', 'completed', -3, '', [true, true, true, true], 90, 'prep', 3);
  var shot = T('قائمة لقطات تغطية درعا', 'كنف في سوريا', 'creative', ['u-samer', 'u-leen'], 'urgent', 'in_progress', 0, '<p>اعتماد المواقع، تصاريح الفريق، وقائمة المعدات.</p>', null, 20, 'prep', 2);
  T('يوم التصوير — درعا', 'كنف في سوريا', 'creative', ['u-samer', 'u-leen', 'u-majd'], 'urgent', 'backlog', 3, '<p>الموقع: المسيفرة. التجمع الساعة ٧ صباحاً.</p>', null, 18, 'shoot', 1);
  var cut = T('مونتاج نسخة ٩:١٦ لتغطية حلب', 'كنف في سوريا', 'creative', ['u-majd'], 'high', 'in_progress', 1, '<p>خطّاف في أول ٣ ثوانٍ، ونص على الشاشة.</p>', null, 26, 'edit', 3);
  T('مونتاج تغطية درعا', 'كنف في سوريا', 'creative', ['u-majd'], 'high', 'backlog', 8, '', null, 16, 'edit', 3);
  T('تنسيق النقل والإقامة لفريق التصوير', 'كنف في سوريا', 'operations', ['u-nour'], 'medium', 'in_progress', 2, '', null, 40, 'prep', 1);
  var grade = T('تصحيح ألوان فيلم إدلب', 'كنف في سوريا', 'creative', ['u-majd', 'u-samer'], 'medium', 'review', 1, '<p>Rec.709 للنسخة التلفزيونية.</p>', [true, true, false, false], 50, 'edit', 2);
  T('تسليم تغطيات الشهر للعميل', 'كنف في سوريا', 'creative', ['u-leen', ME], 'high', 'backlog', 11, '', null, 15, 'deliver', 1);
  T('مراجعة الترجمة الإنكليزية للتقرير', 'تقرير الأثر السنوي', 'language', ['u-leen'], 'low', 'review', 4, '', [true, false, false, false], 60, 'edit', 2);
  var brand = T('تسليم ملفات الهوية البصرية', 'هوية منظمة شريكة', 'creative', ['u-leen', ME], 'high', 'review', -1, '<p>الشعار، دليل الهوية، والقوالب.</p>', [true, true, true, false], 70, 'deliver', 0);
  T('تصوير مقابلات العاملين في الميدان', 'كنف في سوريا', 'creative', ['u-samer'], 'medium', 'completed', -6, '', [true, true, true, true], 120, 'shoot', 1);
  T('خطة توزيع المحتوى على المنصات', 'حملة توعية صحية', 'strategy', ['u-rahaf', 'u-nour'], 'medium', 'completed', -3, '', [true, true, true, true], 140, 'prep', 4);
  T('تجهيز ورشة إطلاق التقرير', 'تقرير الأثر السنوي', 'events', ['u-nour'], 'high', 'backlog', 9, '', null, 3, 'deliver', 2);
  T('أرشفة مواد التصوير على الخادم', 'داخلي', 'operations', ['u-majd'], 'low', 'backlog', null, '', null, 2);
  var weekly = T('إعداد تقرير المتابعة الأسبوعي للعميل', 'كنف في سوريا', 'operations', [ME], 'medium', 'in_progress', 0, '', null, 12, 'deliver', 0);
  T('تصميم صور المنشورات ١:١', 'حملة توعية صحية', 'creative', ['u-leen'], 'medium', 'backlog', 12, '', null, 1, 'edit', 3);

  C(grade, 'u-samer', 'جربت LUT جديد على مشاهد المخيم، @كريم بدنا رأيك قبل ما نعتمده على باقي الفيلم', [ME], 3);
  C(grade, 'u-majd', 'رفعت نسخة مقارنة قبل وبعد. الفرق واضح بالبشرة.', [], 2.5);
  C(shot, 'u-leen', 'التصاريح وصلت، بس الموقع التاني بدو موافقة إضافية من المجلس المحلي', [], 5);
  C(shot, 'u-samer', '@لين تمام، منبلش بالموقع الأول ومنأجل التاني ليوم الخميس', ['u-leen'], 4);
  C(brand, 'u-leen', '@كريم الملفات جاهزة، ناقص بس توقيعك على المراجعة النهائية', [ME], 6);
  L(null, 'u-nour', 'created', 'تنسيق النقل والإقامة لفريق التصوير', [], 30);
  L(brand, 'u-leen', 'mention', 'الملفات جاهزة، ناقص بس توقيعك على المراجعة النهائية', [ME], 6);
  L(shot, 'u-leen', 'comment', 'التصاريح وصلت، بس الموقع التاني بدو موافقة إضافية من المجلس المحلي', ['u-samer'], 5);
  L(cut, 'u-majd', 'file', 'hook_v2.mp4', [], 4.5);
  L(shot, 'u-samer', 'mention', 'تمام، منبلش بالموقع الأول ومنأجل التاني ليوم الخميس', ['u-leen'], 4);
  L(grade, 'u-samer', 'mention', 'جربت LUT جديد على مشاهد المخيم، بدنا رأيك قبل ما نعتمده على باقي الفيلم', [ME], 3);
  L(grade, 'u-majd', 'comment', 'رفعت نسخة مقارنة قبل وبعد. الفرق واضح بالبشرة.', ['u-samer'], 2.5);
  L(grade, 'u-samer', 'status', 'review', [], 2);
  L(weekly, 'u-nour', 'assigned', '', [ME], 1.5);

  function N(title, content, color, unit, pinned, sticker, reactions, h) {
    DB.notes.push({ id: uid(), created_at: ago(h), title: title, content: content, color: color, unit: unit, pinned: !!pinned, sticker: sticker || null, reactions: reactions || {} });
  }
  N('سلسلة «من الميدان»', '<p>حلقات قصيرة من ٦٠ ثانية بصوت العاملين في الميدان، بدون تعليق خارجي.</p>', 'note-pink', 'creative', true, '🎬', { '🔥': ['u-leen', 'u-samer'], '👍': [ME] }, 5);
  N('اختصار زمن المراجعة', '<p>مراجعة فنية يومية الساعة ٤ بدلاً من مراجعة واحدة آخر الأسبوع.</p>', 'note-yellow', 'operations', true, '⚡', { '👍': ['u-nour', 'u-majd'] }, 20);
  N('قالب تقارير الأثر', '<ul><li>رقم واحد كبير</li><li>قصة إنسان</li><li>ما الذي تغيّر</li></ul>', 'note-blue', 'strategy', false, '💡', { '💡': ['u-rahaf'] }, 30);
  N('عدسة ٢٤ مم للمقابلات', '<p>نجربها في التغطية القادمة للحصول على بيئة أوسع خلف المتحدث.</p>', 'note-green', 'creative', false, '📸', {}, 40);
  N('ورشة داخلية: الخطّاف', '<p>ساعة كل شهر نراجع فيها أول ٣ ثوانٍ من فيديوهاتنا.</p>', 'note-purple', 'creative', false, '🎯', { '❤️': ['u-leen'] }, 60);
  N('أسئلة الجلسة الأولى', '<p>ما المشكلة؟ من الجمهور؟ ما الذي سيتغير إن نجحنا؟</p>', 'note-orange', 'strategy', false, '', {}, 80);

  var blobs = {};
  function clone(x) { return JSON.parse(JSON.stringify(x)); }
  function Query(table) { this.t = table; this.op = 'select'; this.f = []; this.ord = null; this.lim = null; this.one = false; this.p = null; }
  Query.prototype.select = function () { return this; };
  Query.prototype.insert = function (rows) { this.op = 'insert'; this.p = Array.isArray(rows) ? rows : [rows]; return this; };
  Query.prototype.update = function (row) { this.op = 'update'; this.p = row; return this; };
  Query.prototype['delete'] = function () { this.op = 'delete'; return this; };
  Query.prototype.eq = function (c, v) { this.f.push([c, v]); return this; };
  Query.prototype.order = function (c, o) { this.ord = [c, o && o.ascending === false ? -1 : 1]; return this; };
  Query.prototype.limit = function (n) { this.lim = n; return this; };
  Query.prototype.maybeSingle = function () { this.one = true; return this; };
  Query.prototype.then = function (res, rej) { var self = this; return new Promise(function (r) { setTimeout(function () { r(self.run()); }, 60); }).then(res, rej); };
  Query.prototype.run = function () {
    var db = DB[this.t] || (DB[this.t] = []), f = this.f, match = function (r) { return f.every(function (x) { return r[x[0]] === x[1]; }); }, out;
    if (this.op === 'insert') {
      out = this.p.map(function (row) {
        var r = Object.assign({ id: uid(), created_at: new Date().toISOString() }, clone(row));
        if (this.t === 'notes') { if (r.pinned === undefined) r.pinned = false; if (!r.reactions) r.reactions = {}; }
        db.unshift(r); return clone(r);
      }, this);
      return { data: out, error: null };
    }
    if (this.op === 'update') { var p = this.p; out = db.filter(match).map(function (r) { Object.assign(r, clone(p)); return clone(r); }); return { data: out, error: null }; }
    if (this.op === 'delete') {
      out = db.filter(match); DB[this.t] = db.filter(function (r) { return !match(r); });
      if (this.t === 'tasks') { var ids = out.map(function (r) { return r.id; }); DB.attachments = DB.attachments.filter(function (a) { return ids.indexOf(a.task_id) < 0; }); }
      return { data: clone(out), error: null };
    }
    out = db.filter(match);
    if (this.ord) { var c = this.ord[0], d = this.ord[1]; out = out.slice().sort(function (a, b) { return (a[c] > b[c] ? 1 : a[c] < b[c] ? -1 : 0) * d; }); }
    if (this.lim) out = out.slice(0, this.lim);
    return this.one ? { data: out[0] ? clone(out[0]) : null, error: null } : { data: clone(out), error: null };
  };

  var session = { user: { id: ME, email: 'demo@askonltd.com' } };
  function client() {
    return {
      from: function (t) { return new Query(t); },
      auth: {
        getSession: function () { return Promise.resolve({ data: { session: session } }); },
        signInWithPassword: function () { return Promise.resolve({ data: session, error: null }); },
        signOut: function () { return Promise.resolve({}); }
      },
      storage: { from: function () { return {
        upload: function (path, file) { blobs[path] = URL.createObjectURL(file); return Promise.resolve({ data: { path: path }, error: null }); },
        remove: function (paths) { paths.forEach(function (p) { if (blobs[p]) URL.revokeObjectURL(blobs[p]); delete blobs[p]; }); return Promise.resolve({ data: [], error: null }); },
        createSignedUrls: function (paths) { return Promise.resolve({ data: paths.map(function (p) { return { path: p, signedUrl: blobs[p] || null }; }) }); },
        createSignedUrl: function (p) { return Promise.resolve({ data: blobs[p] ? { signedUrl: blobs[p] } : null, error: blobs[p] ? null : new Error('missing') }); }
      }; } },
      channel: function () { return { on: function () { return this; }, subscribe: function () { return this; } }; },
      removeChannel: function () { return Promise.resolve(); }
    };
  }
  window.ASKON_DEMO = { forced: forced, client: client, seenAt: now - 24 * 3600e3 };
})();

/* AskON OS v1 — the operations room. Same Supabase schema as the first version (profiles, tasks, notes, attachments). */
(() => {
'use strict';

/* ---------- anti-clickjacking ---------- */
if (window.top !== window.self) { try { window.top.location = window.location.href; } catch (e) { document.documentElement.remove(); } }

/* ---------- config ---------- */
const CFG = window.ASKON_CONFIG || {};
const SUPABASE_URL = CFG.SUPABASE_URL || '';
const SUPABASE_ANON_KEY = CFG.SUPABASE_ANON_KEY || '';
const BUCKET = 'attachments';
const MAX_FILE = 10 * 1024 * 1024;          // 10MB لكل ملف
const MAX_PER_TASK = 20;
const IDLE_MS = 30 * 60 * 1000;             // خروج تلقائي بعد 30 دقيقة خمول
const MAX_RICH = 20000;

const UNITS = {
  strategy:{name:'الاستشارات الاستراتيجية',cls:'u-strategy',icon:'briefcase'},
  creative:{name:'الإنتاج الإعلامي والإبداعي',cls:'u-creative',icon:'clapperboard'},
  operations:{name:'إدارة المشاريع والعمليات',cls:'u-operations',icon:'activity'},
  events:{name:'تنظيم الفعاليات والتجارب',cls:'u-events',icon:'sparkles'},
  language:{name:'الخدمات اللغوية والتواصل',cls:'u-language',icon:'languages'}
};
const BOARDS = [['today','الصبحية','sunrise'],['board','لوح التخطيط','columns-3'],['projects','المشاريع','film'],['table','جدول المهام','rows-3'],['calendar','التقويم والتسليمات','calendar-days'],['notes','لوح الأفكار','sticky-note'],['team','الفريق والوحدات','users']];
const LEVELS = {none:'ممنوع', view:'مشاهدة', edit:'عمل وتعديل'};
const PRESETS = {
  full:{label:'وصول كامل', access:{today:'edit',board:'edit',projects:'edit',table:'edit',calendar:'edit',notes:'edit',team:'view'}},
  exec:{label:'منفّذ', access:{today:'edit',board:'edit',projects:'view',table:'edit',calendar:'view',notes:'view',team:'none'}},
  viewer:{label:'مشاهد فقط', access:{today:'view',board:'view',projects:'view',table:'view',calendar:'view',notes:'view',team:'none'}},
  none:{label:'بدون وصول', access:{today:'none',board:'none',projects:'none',table:'none',calendar:'none',notes:'none',team:'none'}}
};
const PRI = {urgent:'عاجل جدًا',high:'مرتفع',medium:'متوسط',low:'عادي'};
const STATUS = {backlog:'جديدة',in_progress:'قيد التنفيذ',review:'مراجعة الجودة',completed:'مكتملة'};
const PHASES = {prep:'تحضير',shoot:'تصوير',edit:'مونتاج',deliver:'تسليم'};
const PH_ICON = {prep:'clipboard-list',shoot:'video',edit:'scissors',deliver:'send',none:'circle-dashed'};
const NOTE_COLORS = ['note-yellow','note-pink','note-blue','note-green','note-purple','note-orange','note-fuchsia','note-gold'];
const NOTE_PICK = ['note-yellow','note-pink','note-blue','note-green','note-purple','note-orange'];
const STICKERS = ['💡','🎬','📸','🎯','🔥','⭐','❤️','🚀','🎨','✅','⚡','🎤'];
const REACTS = ['👍','❤️','🔥','💡','👏'];
const VIEW_TITLES = {today:'الصبحية',projects:'المشاريع',board:'لوح التخطيط',table:'جدول المهام',calendar:'التقويم والتسليمات',notes:'لوح الأفكار',team:'الفريق والوحدات',finance:'المالية'};
const TEMPLATES = {
  'SOP-002':{title:'جلسة اكتشاف احتياجات العميل (Discovery)',desc:'<ul><li>تحديد المشكلة الجوهرية للعميل</li><li>تحليل الفئة المستهدفة</li><li>صياغة المخرجات المتوقعة في وثيقة</li></ul>'},
  'SOP-003':{title:'إعداد العرض الفني والمالي',desc:'<ul><li>إدراج نطاق العمل</li><li>التسعير التفصيلي</li><li>الجدول الزمني</li><li>مراجعة مدير الحسابات</li></ul>'},
  'MP-005':{title:'تجهيز قائمة اللقطات وأمر العمل',desc:'<ul><li>اعتماد مواقع التصوير</li><li>تراخيص الكوادر</li><li>قائمة المعدات والتجهيزات التقنية</li></ul>'}
};
/* امتداد → نوع MIME معتمد (يطابق قائمة السيرفر) */
const FILE_TYPES = {
  jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',gif:'image/gif',webp:'image/webp',pdf:'application/pdf',
  doc:'application/msword',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls:'application/vnd.ms-excel',xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ppt:'application/vnd.ms-powerpoint',pptx:'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  txt:'text/plain',csv:'text/csv',zip:'application/zip',mp4:'video/mp4',mov:'video/quicktime',mp3:'audio/mpeg',m4a:'audio/mp4',wav:'audio/wav'
};
const DANGEROUS = /\.(exe|bat|cmd|com|scr|msi|js|jse|vbs|ps1|sh|php|jar|html?|svg|xml|dll|lnk|apk)(\.|$)/i;

/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const byId = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const safeId = v => String(v ?? '').replace(/[^\w-]/g,'').slice(0,64);
const pad = n => String(n).padStart(2,'0');
const isoDate = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
let TODAY = isoDate(new Date());
const isDateStr = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}/.test(v);
let LANG = 'ar';
const loc = () => LANG === 'ar' ? 'ar-SY-u-nu-latn' : 'en-GB';
const fmtDate = s => s ? new Date(s + 'T00:00:00').toLocaleDateString(loc(), {day:'numeric', month:'short'}) : '';
const fmtSize = b => b < 1024 ? b + ' B' : b < 1048576 ? Math.round(b/1024) + ' KB' : (b/1048576).toFixed(1) + ' MB';
const initial = n => String(n || '?').trim().charAt(0) || '?';
const avIdx = s => [...String(s||'')].reduce((a,c) => a + c.charCodeAt(0), 0) % 6;
const avatar = (name, id) => `<span class="av av-${avIdx(id||name)}" title="${esc(name)}">${esc(initial(name))}</span>`;
let iconRaf = 0;
const icons = () => { if (iconRaf) return; iconRaf = requestAnimationFrame(() => { iconRaf = 0; if (window.lucide) window.lucide.createIcons(); }); };
const store = {
  get(k){ try { return localStorage.getItem(k); } catch(e){ return null; } },
  set(k,v){ try { localStorage.setItem(k,v); } catch(e){} }
};

/* ---------- الترجمة: النص العربي هو المفتاح ---------- */
const I18N = window.ASKON_I18N || {dict:{}, patterns:[]};
function tr(s, p) {
  s = String(s); let out = s;
  if (LANG === 'en') {
    if (I18N.dict[s] !== undefined) out = I18N.dict[s];
    else for (const [re, fn] of I18N.patterns) { const m = s.match(re); if (m) { out = fn(...m.slice(1)); break; } }
  }
  return p ? out.replace(/\{(\w+)\}/g, (_, k) => (p[k] ?? '')) : out;
}
const NODE_ORIG = new WeakMap(), ARABIC = /[\u0600-\u06FF]/;
function localizeDom(root = document.body) {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {acceptNode: n => {
    const p = n.parentElement; return p && !/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName) && !p.closest('[data-nt]') ? 1 : 2; }});
  const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
  for (const n of nodes) {
    const orig = NODE_ORIG.has(n) ? NODE_ORIG.get(n) : n.nodeValue, key = orig.trim();
    if (!key) continue;
    if (!NODE_ORIG.has(n)) { if (!ARABIC.test(key)) continue; NODE_ORIG.set(n, orig); }
    const out = LANG === 'en' && I18N.dict[key] !== undefined ? orig.replace(key, I18N.dict[key]) : orig;
    if (n.nodeValue !== out) n.nodeValue = out;
  }
  $$('[placeholder],[title],[aria-label]', root).forEach(el => {
    if (el.closest('[data-nt]')) return;
    ['placeholder','title','aria-label'].forEach(a => {
      if (!el.hasAttribute(a)) return; const k = 'ar' + a.replace('-', '');
      if (el.dataset[k] === undefined) { const v = el.getAttribute(a); if (!ARABIC.test(v)) return; el.dataset[k] = v; }
      const orig = el.dataset[k], out = LANG === 'en' && I18N.dict[orig] !== undefined ? I18N.dict[orig] : orig;
      if (el.getAttribute(a) !== out) el.setAttribute(a, out);
    });
  });
}
function applyLangStatic() {
  const h = document.documentElement; h.lang = LANG; h.dir = LANG === 'ar' ? 'rtl' : 'ltr';
  document.title = LANG === 'ar' ? 'AskON OS | غرفة العمليات' : 'AskON OS | Operations room';
  $$('[data-lang-label]').forEach(e => { e.textContent = LANG === 'ar' ? 'EN' : 'عربي'; });
  $$('.rte-area').forEach(a => { a.dir = h.dir; if (a.dataset.phKey) a.dataset.placeholder = tr(a.dataset.phKey); });
  localizeDom(document.body);
}

function toast(msg, type) {
  msg = tr(msg);
  const c = byId('toasts'), t = document.createElement('div');
  t.className = 'toast' + (type ? ' ' + type : ''); t.textContent = msg; c.appendChild(t);
  requestAnimationFrame(() => t.classList.add('in'));
  setTimeout(() => { t.classList.remove('in'); setTimeout(() => t.remove(), 320); }, 3800);
}

/* ==========================================================================
   تنظيف HTML (قائمة بيضاء صارمة) — يمنع XSS في النصوص المنسّقة
   ========================================================================== */
const PALETTE = ['#be123c','#c2410c','#0f764f','#1d4ed8','#7c3aed','#6b7280'];
const OK_CLASSES = new Set(['fs-sm','fs-lg','fs-xl','ta-left','ta-center','ta-right','ta-justify','tc-1','tc-2','tc-3','tc-4','tc-5','tc-6']);
const TAGS = {P:'p',DIV:'div',BR:'br',B:'strong',STRONG:'strong',I:'em',EM:'em',U:'u',S:'s',STRIKE:'s',DEL:'s',H1:'h2',H2:'h2',H3:'h3',H4:'h3',UL:'ul',OL:'ol',LI:'li',BLOCKQUOTE:'blockquote',A:'a',SPAN:'span',FONT:'span'};
const DROP = new Set(['SCRIPT','STYLE','IFRAME','OBJECT','EMBED','SVG','MATH','TEMPLATE','NOSCRIPT','LINK','META','FORM','INPUT','BUTTON','TEXTAREA','SELECT','IMG','VIDEO','AUDIO','CANVAS','HEAD','TITLE']);
const hexOf = c => {
  c = String(c || '').trim().toLowerCase();
  let m = c.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/);
  if (m) { let h = m[1]; if (h.length === 3) h = h.split('').map(x => x + x).join(''); return '#' + h; }
  m = c.match(/^rgba?\(\s*(\d+)\D+(\d+)\D+(\d+)/);
  return m ? '#' + [m[1],m[2],m[3]].map(n => Math.min(255, +n).toString(16).padStart(2,'0')).join('') : '';
};
function classesFor(el) {
  const cls = new Set();
  (el.getAttribute('class') || '').split(/\s+/).forEach(c => { if (OK_CLASSES.has(c)) cls.add(c); });
  const st = el.style || {};
  const ta = String(st.textAlign || el.getAttribute('align') || '').toLowerCase();
  if (['left','center','right','justify'].includes(ta)) cls.add('ta-' + ta);
  const ci = PALETTE.indexOf(hexOf(st.color || el.getAttribute('color')));
  if (ci >= 0) cls.add('tc-' + (ci + 1));
  const sz = parseInt(el.getAttribute('size') || '', 10), fs = String(st.fontSize || '').toLowerCase();
  if (el.tagName === 'FONT' && sz) { if (sz <= 2) cls.add('fs-sm'); else if (sz >= 6) cls.add('fs-xl'); else if (sz >= 4) cls.add('fs-lg'); }
  else if (fs) {
    if (['xx-small','x-small','small'].includes(fs)) cls.add('fs-sm');
    else if (['large','x-large'].includes(fs)) cls.add('fs-lg');
    else if (['xx-large','xxx-large'].includes(fs)) cls.add('fs-xl');
  }
  return [...cls];
}
function cleanInto(src, dst, doc, depth) {
  if (depth > 30) return;
  for (const ch of src.childNodes) {
    if (ch.nodeType === 3) { dst.appendChild(doc.createTextNode(ch.nodeValue)); continue; }
    if (ch.nodeType !== 1) continue;
    const t = ch.tagName.toUpperCase();
    if (DROP.has(t)) continue;
    const mapped = TAGS[t];
    if (!mapped) { cleanInto(ch, dst, doc, depth + 1); continue; }
    if (mapped === 'a') {
      let u = null; try { u = new URL(ch.getAttribute('href') || ''); } catch (e) {}
      if (!u || !['http:','https:','mailto:'].includes(u.protocol)) { cleanInto(ch, dst, doc, depth + 1); continue; }
      const a = doc.createElement('a'); a.setAttribute('href', u.href); a.setAttribute('target','_blank'); a.setAttribute('rel','noopener noreferrer');
      cleanInto(ch, a, doc, depth + 1); dst.appendChild(a); continue;
    }
    const classes = classesFor(ch);
    if (mapped === 'span' && !classes.length) { cleanInto(ch, dst, doc, depth + 1); continue; }
    const el = doc.createElement(mapped);
    if (classes.length) el.className = classes.join(' ');
    if (mapped !== 'br') cleanInto(ch, el, doc, depth + 1);
    dst.appendChild(el);
  }
}
function sanitizeHtml(html) {
  const doc = new DOMParser().parseFromString('<!doctype html><body>' + String(html || '').slice(0, 60000), 'text/html');
  const root = doc.createElement('div');
  cleanInto(doc.body, root, doc, 0);
  return root.innerHTML;
}
const looksHtml = v => /<\/?(p|div|br|b|strong|i|em|u|s|h[1-6]|ul|ol|li|blockquote|a|span|font)\b/i.test(v);
const toHtml = v => { v = String(v || ''); return looksHtml(v) ? sanitizeHtml(v) : esc(v).replace(/\n/g,'<br>'); };
const htmlText = h => (new DOMParser().parseFromString('<body>' + String(h).replace(/<\/(p|div|li|h[1-6]|blockquote)>|<br\s*\/?>/gi, ' $&'), 'text/html').body.textContent || '').replace(/\s+/g,' ').trim();

/* ==========================================================================
   محرر النصوص المنسّقة (أدوات الحجم والخط والألوان والمحاذاة …)
   ========================================================================== */
const RB = (r, icon, title) => `<button type="button" class="rte-btn" data-r="${r}" title="${title}" aria-label="${title}"><i data-lucide="${icon}"></i></button>`;
const DIRECT = {bold:'bold',italic:'italic',underline:'underline',strike:'strikeThrough',ul:'insertUnorderedList',ol:'insertOrderedList',left:'justifyLeft',center:'justifyCenter',right:'justifyRight',undo:'undo',redo:'redo',clear:'removeFormat'};

function buildEditor(host, placeholder) {
  host.innerHTML = `<div class="rte"><div class="rte-bar" role="toolbar" aria-label="أدوات تنسيق النص">
    <select class="rte-sel" data-r="size" aria-label="حجم الخط"><option value="">حجم الخط</option><option value="2">صغير</option><option value="3">عادي</option><option value="5">كبير</option><option value="6">كبير جداً</option></select>
    <select class="rte-sel" data-r="block" aria-label="نمط الفقرة"><option value="">النمط</option><option value="p">فقرة عادية</option><option value="h2">عنوان كبير</option><option value="h3">عنوان فرعي</option></select>
    <span class="rte-sep"></span>${RB('bold','bold','غامق (Ctrl+B)')}${RB('italic','italic','مائل (Ctrl+I)')}${RB('underline','underline','تسطير (Ctrl+U)')}${RB('strike','strikethrough','يتوسطه خط')}
    <span class="rte-sep"></span>
    <span class="rte-color">${RB('colorToggle','palette','لون النص')}<span class="rte-pop" hidden>
      <button type="button" class="sw sw-0" data-r="color" data-v="" aria-label="اللون الافتراضي"></button>${PALETTE.map((c,i) => `<button type="button" class="sw sw-${i+1}" data-r="color" data-v="${c}" aria-label="لون ${i+1}"></button>`).join('')}</span></span>
    <span class="rte-sep"></span>${RB('ul','list','قائمة نقطية')}${RB('ol','list-ordered','قائمة مرقّمة')}${RB('quote','quote','اقتباس')}
    <span class="rte-sep"></span>${RB('right','align-right','محاذاة لليمين')}${RB('center','align-center','توسيط')}${RB('left','align-left','محاذاة لليسار')}
    <span class="rte-sep"></span>${RB('link','link','إدراج رابط')}${RB('clear','remove-formatting','مسح التنسيق')}${RB('undo','undo-2','تراجع')}${RB('redo','redo-2','إعادة')}
  </div><div class="rte-area empty" contenteditable="true" role="textbox" aria-multiline="true" dir="${document.documentElement.dir}" data-ph-key="${esc(placeholder || 'اكتب هنا…')}" data-placeholder="${esc(tr(placeholder || 'اكتب هنا…'))}"></div></div>`;
  if (LANG === 'en') localizeDom(host);
  const area = $('.rte-area', host), pop = $('.rte-pop', host);
  let saved = null;
  const saveSel = () => { const s = getSelection(); if (s.rangeCount && area.contains(s.anchorNode)) saved = s.getRangeAt(0).cloneRange(); };
  const restore = () => { if (saved) { const s = getSelection(); s.removeAllRanges(); s.addRange(saved); } };
  const syncEmpty = () => area.classList.toggle('empty', !area.textContent.trim() && !area.querySelector('ul,ol,blockquote'));
  const state = () => {
    const s = getSelection(); if (!s.rangeCount || !area.contains(s.anchorNode)) return;
    $$('.rte-btn', host).forEach(b => { const c = DIRECT[b.dataset.r]; if (c && /bold|italic|underline|strikeThrough|insertUnorderedList|insertOrderedList/.test(c)) { let on = false; try { on = document.queryCommandState(c); } catch(e){} b.classList.toggle('on', on); } });
  };
  function exec(cmd, val) {
    if (cmd === 'colorToggle') { pop.hidden = !pop.hidden; return; }
    area.focus(); restore();
    const ex = (c, v) => document.execCommand(c, false, v);
    if (DIRECT[cmd]) ex(DIRECT[cmd]);
    else if (cmd === 'size') ex('fontSize', val);
    else if (cmd === 'block') ex('formatBlock', '<' + val + '>');
    else if (cmd === 'quote') ex('formatBlock', '<blockquote>');
    else if (cmd === 'color') { ex('foreColor', val || '#010101'); pop.hidden = true; }
    else if (cmd === 'link') {
      const u = prompt(tr('أدخل الرابط (يبدأ بـ https://)'), 'https://'); if (!u) return;
      let url; try { url = new URL(u.trim()); } catch (e) { toast('رابط غير صالح', 'err'); return; }
      if (!['http:','https:','mailto:'].includes(url.protocol)) { toast('نوع الرابط غير مسموح', 'err'); return; }
      if (getSelection().toString()) ex('createLink', url.href); else ex('insertHTML', `<a href="${esc(url.href)}">${esc(url.href)}</a>`);
    }
    area.dispatchEvent(new Event('input', {bubbles:true})); saveSel(); state();
  }
  host.addEventListener('mousedown', e => { if (e.target.closest('.rte-btn,.sw')) e.preventDefault(); });
  host.addEventListener('click', e => { const b = e.target.closest('button[data-r]'); if (b) exec(b.dataset.r, b.dataset.v); });
  host.addEventListener('change', e => { const s = e.target.closest('select[data-r]'); if (!s) return; if (s.value) exec(s.dataset.r, s.value); s.value = ''; });
  ['keyup','mouseup','focus'].forEach(ev => area.addEventListener(ev, () => { saveSel(); state(); }));
  area.addEventListener('input', syncEmpty);
  area.addEventListener('paste', e => {
    e.preventDefault();
    const cd = e.clipboardData, html = cd.getData('text/html'), text = cd.getData('text/plain');
    document.execCommand('insertHTML', false, html ? sanitizeHtml(html) : esc(text).replace(/\n/g, '<br>'));
  });
  area.addEventListener('drop', e => { if (e.dataTransfer && e.dataTransfer.files.length) e.preventDefault(); });
  document.addEventListener('click', e => { if (!pop.hidden && !e.target.closest('.rte-color')) pop.hidden = true; });
  return {
    el: area,
    getHTML: () => sanitizeHtml(area.innerHTML),
    setHTML: h => { area.innerHTML = toHtml(h); syncEmpty(); },
    isEmpty: () => !area.textContent.trim(),
    focus: () => area.focus()
  };
}

/* ==========================================================================
   الحالة
   ========================================================================== */
const S = {
  team:[], tasks:[], notes:[], attachments:[], attOn:true, v3t:true, v3n:true, noteFilter:'all',
  projects:[], comments:[], activity:[], v4:false, seenAt:0, projKey:null, projFilter:'active', tlZoom:'week', tlScroll:false,
  view:'today', me:null, filters:{search:'',unit:'ALL',assignee:'ALL',priority:'ALL'},
  cal:new Date(new Date().getFullYear(), new Date().getMonth(), 1), calDay:new Date().getDate(), dragId:null
};
const D = {id:null, dirty:false, pending:[], editor:null, mode:'edit', assignees:[]};
const N = {color:'note-yellow', sticker:''};
let NE = null;          // محرر الملاحظات
let sb = null, realtimeCh = null, reloadT = null, lastActive = Date.now(), failCount = 0, lockUntil = 0, confirmCb = null;
const urlCache = new Map();

const fromProfile = r => ({id:safeId(r.id), name:String(r.name||'بدون اسم').slice(0,80), role:String(r.role||'').slice(0,80), unit:UNITS[r.unit]?r.unit:'operations', isAdmin:r.is_admin===true, active:r.active!==false, access:(r.access&&typeof r.access==='object')?r.access:null, units:Array.isArray(r.units)?r.units.filter(u=>UNITS[u]):[]});
const fromTask = r => {
  const description = String(r.description || '').slice(0, 60000);
  return {
    id:safeId(r.id), createdAt:String(r.created_at||''), title:String(r.title||'بدون عنوان').slice(0,200), project:String(r.project||'').slice(0,120),
    unit:UNITS[r.unit]?r.unit:'operations', assigneeIds:(Array.isArray(r.assignee_ids) && r.assignee_ids.length ? r.assignee_ids : (r.assignee_id ? [r.assignee_id] : [])).map(safeId).filter(Boolean).slice(0,12),
    priority:PRI[r.priority]?r.priority:'medium', status:STATUS[r.status]?r.status:'backlog',
    dueDate:isDateStr(r.due_date)?String(r.due_date).slice(0,10):'', description, descText:htmlText(toHtml(description)).slice(0,300),
    sop:Array.isArray(r.sop_checklist)&&r.sop_checklist.length===4?r.sop_checklist.map(Boolean):[false,false,false,false],
    projectId:r.project_id?safeId(r.project_id):'', startDate:isDateStr(r.start_date)?String(r.start_date).slice(0,10):'', phase:PHASES[r.phase]?r.phase:''
  };
};
function cleanReactions(o) {
  const out = {}; if (o && typeof o === 'object') for (const e of REACTS) { const a = o[e]; if (Array.isArray(a)) { const ids = [...new Set(a.map(safeId).filter(Boolean))].slice(0, 50); if (ids.length) out[e] = ids; } }
  return out;
}
const fromNote = r => ({id:safeId(r.id), title:String(r.title||'بدون عنوان').slice(0,200), content:String(r.content||'').slice(0,60000), color:NOTE_COLORS.includes(r.color)?r.color:'note-yellow', unit:UNITS[r.unit]?r.unit:'strategy',
  pinned:r.pinned===true, sticker:STICKERS.includes(r.sticker)?r.sticker:'', reactions:cleanReactions(r.reactions)});
const fromAtt = r => ({id:safeId(r.id), taskId:safeId(r.task_id), name:String(r.name||'ملف').slice(0,160), path:String(r.path||''), size:+r.size||0, mime:String(r.mime||''), by:r.uploaded_by?safeId(r.uploaded_by):''});

const fromProject = r => ({id:safeId(r.id), name:String(r.name||'').slice(0,120), client:String(r.client||'').slice(0,120), deadline:isDateStr(r.deadline)?String(r.deadline).slice(0,10):'', status:['active','done','archived'].includes(r.status)?r.status:'active', createdAt:String(r.created_at||'')});
const fromComment = r => ({id:safeId(r.id), taskId:safeId(r.task_id), author:safeId(r.author), body:String(r.body||'').slice(0,2000), mentions:Array.isArray(r.mentions)?r.mentions.map(safeId):[], at:String(r.created_at||'')});
const fromAct = r => ({id:safeId(r.id), taskId:r.task_id?safeId(r.task_id):'', actor:safeId(r.actor), kind:String(r.kind||''), detail:String(r.detail||'').slice(0,300), targets:Array.isArray(r.targets)?r.targets.map(safeId):[], at:String(r.created_at||'')});
const me = () => S.team.find(m => m.id === S.me);
const isAdmin = () => !!(me() && me().isAdmin);
/* مستوى وصول العضو الحالي للوحة: none | view | edit. access غير موجود = النظام القديم (وصول كامل) */
function level(v) {
  const m = me(); if (!m) return 'none'; if (m.isAdmin) return 'edit'; if (!m.active) return 'none';
  if (v === 'finance') return 'edit';
  if (!m.access) return v === 'team' ? 'view' : 'edit';
  return LEVELS[m.access[v]] ? m.access[v] : 'none';
}
const canSee = v => level(v) !== 'none';
const firstView = () => (BOARDS.find(b => canSee(b[0])) || ['team'])[0];
const mem = id => S.team.find(m => m.id === id);
const isLate = t => t.status !== 'completed' && t.dueDate && t.dueDate < TODAY;
const isUrgentOrLate = t => t.status !== 'completed' && (t.priority === 'urgent' || (t.dueDate && t.dueDate <= TODAY));

/* ==========================================================================
   المصادقة
   ========================================================================== */
function setLoginError(m) { byId('loginError').textContent = m ? tr(m) : ''; }
function showLogin(msg) {
  document.body.classList.add('auth-pending'); byId('loginOverlay').classList.add('show');
  setLoginError(msg); byId('loginBtn').disabled = false; byId('loginBtn').textContent = tr('دخول');
}
function hideLogin() { document.body.classList.remove('auth-pending'); byId('loginOverlay').classList.remove('show'); }
function friendlyAuthError(m) {
  if (/invalid login credentials/i.test(m)) return 'البريد الإلكتروني أو كلمة المرور غير صحيحة';
  if (/not confirmed/i.test(m)) return 'الحساب غير مؤكد. تواصل مع المدير';
  if (/rate limit|too many/i.test(m)) return 'محاولات كثيرة. انتظر قليلاً ثم أعد المحاولة';
  return 'تعذّر تسجيل الدخول: ' + m;
}
async function doLogin(e) {
  e.preventDefault();
  const wait = Math.ceil((lockUntil - Date.now()) / 1000);
  if (wait > 0) return setLoginError(tr('تم إيقاف المحاولات مؤقتاً. أعد المحاولة بعد {n} ثانية', {n: wait}));
  const email = byId('loginEmail').value.trim(), password = byId('loginPassword').value;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setLoginError('أدخل بريداً إلكترونياً صحيحاً');
  if (password.length < 6) return setLoginError('كلمة المرور قصيرة جداً');
  const btn = byId('loginBtn'); btn.disabled = true; btn.textContent = tr('جارٍ الدخول…'); setLoginError('');
  const {data, error} = await sb.auth.signInWithPassword({email, password});
  if (error) {
    if (++failCount >= 5) { lockUntil = Date.now() + 60000; failCount = 0; }
    return showLogin(friendlyAuthError(error.message));
  }
  failCount = 0; byId('loginPassword').value = '';
  await startSession(data.user);
}
async function logout(msg) {
  if (realtimeCh) { try { await sb.removeChannel(realtimeCh); } catch(e){} realtimeCh = null; }
  try { await sb.auth.signOut(); } catch(e){}
  Object.assign(S, {team:[], tasks:[], notes:[], attachments:[], me:null});
  if (window.AskonFinance) window.AskonFinance.reset();
  urlCache.clear(); closeDrawer(true); closeAllLayers();
  showLogin(typeof msg === 'string' ? msg : '');
}
async function startSession(user) {
  try {
    renderSkeleton(); hideLogin();
    let {data:prof, error} = await sb.from('profiles').select('*').eq('id', user.id).maybeSingle();
    if (error) throw error;
    if (!prof) {
      const ins = await sb.from('profiles').insert({id:user.id, name:(user.email||'عضو').split('@')[0], role:'', unit:'operations', is_admin:false}).select().maybeSingle();
      if (ins.error || !ins.data) { await sb.auth.signOut(); return showLogin('حسابك غير مفعّل بعد. تواصل مع المدير.'); }
    }
    if (prof && prof.active === false) { await sb.auth.signOut(); return showLogin('حسابك موقوف. تواصل مع المدير.'); }
    S.me = user.id; initSeen();
    await loadAll();
    applyRole(); populateAssignees(); renderAll(); subscribeRealtime();
    lastActive = Date.now();
    if (window.AskonFinance && !S.demo) window.AskonFinance.boot();
  } catch (err) {
    try { await sb.auth.signOut(); } catch(e){}
    showLogin('تعذّر تحميل البيانات: ' + (err.message || 'خطأ غير معروف'));
  }
}
function applyRole() {
  const m = me();
  document.body.classList.toggle('role-member', !(m && m.isAdmin));
  document.body.classList.toggle('role-admin', !!(m && m.isAdmin));
  $$('.nav-item[data-view]').forEach(n => { if (n.dataset.view !== 'finance') n.hidden = !canSee(n.dataset.view); });
  const none = m && !BOARDS.some(b => canSee(b[0]));
  document.body.classList.toggle('no-access', !!none);
  if (m && !canSee(S.view) && S.view !== 'finance') setView(firstView());
  syncReadOnly();
  if (m) { const a = byId('meAvatar'); a.className = 'av av-' + avIdx(m.id); a.textContent = initial(m.name); byId('meName').textContent = m.name; byId('meRole').textContent = m.isAdmin ? tr('مدير نظام') : (m.role || tr('عضو')); }
}

/* ==========================================================================
   البيانات
   ========================================================================== */
async function loadAll() {
  const [p, t, n] = await Promise.all([
    sb.from('profiles').select('*').order('name'),
    sb.from('tasks').select('*').order('created_at', {ascending:false}),
    sb.from('notes').select('*').order('created_at', {ascending:false})
  ]);
  const err = p.error || t.error || n.error; if (err) throw err;
  S.team = p.data.map(fromProfile); S.tasks = t.data.map(fromTask); S.notes = n.data.map(fromNote);
  try { const q = await sb.from('tasks').select('assignee_ids').limit(1); S.v3t = !q.error; } catch (e) { S.v3t = false; }
  try { const q = await sb.from('notes').select('pinned,sticker,reactions').limit(1); S.v3n = !q.error; } catch (e) { S.v3n = false; }
  if ((!S.v3t || !S.v3n) && !S.warnedV3) { S.warnedV3 = true; toast('يلزم تشغيل ملف update2.sql في Supabase لتفعيل المسؤولين المتعددين والملصقات', 'err'); }
  try {
    const a = await sb.from('attachments').select('*').order('created_at', {ascending:false});
    if (a.error) throw a.error;
    S.attachments = a.data.map(fromAtt); S.attOn = true;
  } catch (e) { S.attachments = []; S.attOn = false; }
  try {
    const [pr, cm, ac] = await Promise.all([
      sb.from('projects').select('*').order('created_at', {ascending:true}),
      sb.from('comments').select('*').order('created_at', {ascending:true}).limit(5000),
      sb.from('activity').select('*').order('created_at', {ascending:false}).limit(400)
    ]);
    if (pr.error || cm.error || ac.error) throw pr.error || cm.error || ac.error;
    S.projects = pr.data.map(fromProject); S.comments = cm.data.map(fromComment); S.activity = ac.data.map(fromAct); S.v4 = true;
  } catch (e) {
    S.projects = []; S.comments = []; S.activity = []; S.v4 = false;
    if (!S.warnedV4) { S.warnedV4 = true; toast('شغّل ملف update3.sql في Supabase لتفعيل المشاريع والتعليقات وسجل النشاط', 'err'); }
  }
  S.cCount = new Map(); S.comments.forEach(c => S.cCount.set(c.taskId, (S.cCount.get(c.taskId) || 0) + 1));
}
async function refresh() {
  try { await loadAll(); applyRole(); populateAssignees(); renderAll(); refreshDrawerExtras(); }
  catch (e) { toast('تعذّرت المزامنة مع السيرفر', 'err'); }
}
const scheduleRefresh = () => { clearTimeout(reloadT); reloadT = setTimeout(refresh, 500); };
function subscribeRealtime() {
  if (realtimeCh) return;
  try { realtimeCh = sb.channel('askon-sync').on('postgres_changes', {event:'*', schema:'public'}, scheduleRefresh).subscribe(); } catch (e) {}
}
/* تنفيذ كتابة مع كشف الرفض بسبب الصلاحيات (RLS) — يعيد الصفوف أو null */
async function run(q) {
  try {
    const {data, error} = await q.select();
    if (error) { toast('خطأ: ' + error.message, 'err'); return null; }
    if (!data || !data.length) { toast('العملية غير مسموحة لحسابك أو العنصر غير موجود', 'err'); return null; }
    return data;
  } catch (e) { toast('تعذّر الاتصال بالسيرفر', 'err'); return null; }
}

/* ==========================================================================
   العرض (Rendering)
   ========================================================================== */
const uName = k => tr(UNITS[k].name);
const sLabel = k => tr(STATUS[k]);
const pLabel = k => tr(PRI[k]);
const statusOptions = cur => Object.keys(STATUS).map(k => `<option value="${k}" ${k === cur ? 'selected' : ''}>${esc(sLabel(k))}</option>`).join('');
const assigneesOf = t => t.assigneeIds.map(mem).filter(Boolean);
function avStack(list, max = 3) {
  if (!list.length) return `<span class="av" title="${esc(tr('غير محدد'))}">؟</span>`;
  const sh = list.slice(0, max), more = list.length - sh.length;
  return `<span class="av-stack">${sh.map(m => avatar(m.name, m.id)).join('')}${more > 0 ? `<span class="av av-more" title="${esc(list.slice(max).map(m => m.name).join('، '))}">+${more}</span>` : ''}</span>`;
}
function filtered() {
  const f = S.filters, q = f.search.trim().toLowerCase();
  return S.tasks.filter(t =>
    (!q || (t.title + ' ' + projName(t) + ' ' + t.descText).toLowerCase().includes(q)) &&
    (f.unit === 'ALL' || t.unit === f.unit) && (f.assignee === 'ALL' || t.assigneeIds.includes(f.assignee)) && (f.priority === 'ALL' || t.priority === f.priority));
}
function dueChip(t) {
  if (!t.dueDate) return '';
  const c = t.status === 'completed' ? 'done' : t.dueDate < TODAY ? 'late' : t.dueDate === TODAY ? 'today' : '';
  return `<span class="due ${c}"><i data-lucide="calendar"></i>${esc(fmtDate(t.dueDate))}</span>`;
}
function renderSkeleton() { Object.keys(STATUS).forEach(s => { byId('col-' + s).innerHTML = '<div class="skel"></div><div class="skel"></div>'; }); }
function populateUnitSelects() {
  const opts = Object.keys(UNITS).map(k => `<option value="${k}">${esc(uName(k))}</option>`).join('');
  ['dwUnit', 'nUnit', 'mUnit'].forEach(id => { const el = byId(id), v = el.value; el.innerHTML = opts; if (v) el.value = v; });
}
function populateAssignees() {
  const f = byId('filterAssignee'), cur = f.value;
  f.innerHTML = `<option value="ALL">${esc(tr('كل الأعضاء'))}</option>` + S.team.map(m => `<option value="${esc(m.id)}">${esc(m.name)}</option>`).join('');
  f.value = S.team.some(m => m.id === cur) ? cur : 'ALL';
  populateUnitSelects(); renderAssigneePicker(); populateProjects();
}
function renderAll() {
  renderKpis(); renderNotifs(); renderSidebar(); renderFilterBar(); renderBoard(); renderTable(); renderCalendar(); renderNotes(); renderTeam();
  renderToday(); renderProjects(); populateProjects();
  icons();
}
function renderKpis() {
  const set = (id, v) => { byId(id).textContent = v; };
  set('kpiTotalTasks', S.tasks.length); set('kpiInProgressTasks', S.tasks.filter(t => t.status === 'in_progress').length);
  set('kpiReviewTasks', S.tasks.filter(t => t.status === 'review').length); set('kpiUrgentTasks', S.tasks.filter(isUrgentOrLate).length);
  set('kpiTeamCount', S.team.length); set('badgeKanban', S.tasks.filter(t => t.status !== 'completed').length); set('badgeNotes', S.notes.length);
  const today = S.tasks.filter(t => t.dueDate === TODAY && t.status !== 'completed').length;
  byId('badgeToday').textContent = today; byId('badgeToday').hidden = !today;
  const al = myAlerts().length; byId('badgeMorning').textContent = al; byId('badgeMorning').hidden = !al;
  byId('badgeProjects').textContent = projectList().filter(p => p.status === 'active').length;
}
function renderNotifs() {
  const list = S.tasks.filter(isUrgentOrLate).sort((a, b) => (a.dueDate || '9') < (b.dueDate || '9') ? -1 : 1), al = myAlerts().slice(0, 12);
  byId('notifBadge').textContent = list.length + al.length; byId('notifBadge').hidden = !(list.length + al.length);
  const alh = al.map(a => { const t = S.tasks.find(x => x.id === a.taskId); if (!t) return '';
    return `<button class="notif-item hit" data-action="goTask" data-id="${esc(t.id)}"><i data-lucide="${a.kind === 'mention' ? 'at-sign' : a.kind === 'comment' ? 'message-circle' : 'user-plus'}"></i><span><b>${esc(alertLine(a))}:</b> ${esc(t.title)}<small>${esc(agoText(a.at))}${a.detail && ['mention','comment'].includes(a.kind) ? ' · ' + esc(a.detail.slice(0, 80)) : ''}</small></span></button>`; }).join('');
  byId('notifList').innerHTML = alh + (list.length ? list.map(t => {
    const late = isLate(t), kind = late ? 'متأخرة' : t.dueDate === TODAY ? 'تسليم اليوم' : 'عاجلة';
    return `<button class="notif-item ${late ? 'late' : ''}" data-action="goTask" data-id="${esc(t.id)}"><i data-lucide="${late ? 'alert-triangle' : t.dueDate === TODAY ? 'calendar-clock' : 'zap'}"></i><span><b class="${late ? 'c-err' : ''}">${esc(tr(kind))}:</b> ${esc(t.title)}${t.dueDate ? `<small>${esc(fmtDate(t.dueDate))}${t.project ? ' · ' + esc(t.project) : ''}</small>` : ''}</span></button>`;
  }).join('') : (alh ? '' : `<div class="empty">${esc(tr('لا توجد مهام عاجلة'))}</div>`));
}
function renderSidebar() {
  byId('sbUnits').innerHTML = Object.entries(UNITS).map(([k, u]) =>
    `<button type="button" class="unit-item ${S.filters.unit === k ? 'active' : ''}" data-action="unit" data-unit="${k}"><i class="ud ${u.cls}"></i><span>${esc(uName(k))}</span><em>${S.tasks.filter(t => t.unit === k && t.status !== 'completed').length}</em></button>`).join('');
}
function renderFilterBar() {
  const chip = byId('unitChip'), u = S.filters.unit;
  chip.hidden = u === 'ALL'; if (u !== 'ALL') chip.textContent = uName(u);
}
function cardHtml(t) {
  const n = S.attachments.filter(x => x.taskId === t.id).length, sd = t.sop.filter(Boolean).length, u = UNITS[t.unit], cc = (S.cCount && S.cCount.get(t.id)) || 0, pn = projName(t);
  return `<article class="card ${u.cls} pri-${t.priority}" draggable="true" tabindex="0" data-action="openTask" data-id="${esc(t.id)}" aria-label="${esc(t.title)}">
    <div class="c-top"><span class="pill ${u.cls}">${esc(uName(t.unit))}</span><span class="pb pb-${t.priority}">${esc(pLabel(t.priority))}</span></div>
    <div class="c-title">${esc(t.title)}</div>
    ${pn ? `<div class="c-proj"><i data-lucide="folder"></i>${esc(pn)}</div>` : ''}
    ${t.descText ? `<div class="c-desc">${esc(t.descText)}</div>` : ''}
    ${t.status === 'review' ? `<div class="sop-bar" title="${sd}/4"><i style="width:${sd * 25}%"></i></div>` : ''}
    <div class="c-meta">${avStack(assigneesOf(t))}${dueChip(t)}<span class="grow"></span>${cc ? `<span class="mi"><i data-lucide="message-circle"></i>${cc}</span>` : ''}${n ? `<span class="mi"><i data-lucide="paperclip"></i>${n}</span>` : ''}</div>
    <select class="input sm touch-move" data-stop data-change="moveStatus" data-id="${esc(t.id)}" aria-label="${esc(tr('نقل المهمة'))}">${statusOptions(t.status)}</select>
  </article>`;
}
function renderBoard() {
  const list = filtered();
  Object.keys(STATUS).forEach(s => {
    const items = list.filter(t => t.status === s);
    byId('count-' + s).textContent = items.length;
    byId('col-' + s).innerHTML = items.length ? items.map(cardHtml).join('') : `<div class="empty">${esc(tr('لا توجد مهام هنا'))}</div>`;
  });
}
function renderTable() {
  const list = filtered(), tb = byId('tableBody');
  tb.innerHTML = list.length ? list.map(t => {
    const as = assigneesOf(t), names = as.slice(0, 2).map(a => esc(a.name)).join('، ') + (as.length > 2 ? ' +' + (as.length - 2) : '');
    return `<tr data-action="openTask" data-id="${esc(t.id)}" tabindex="0">
      <td data-label="${esc(tr('المهمة'))}"><div class="t-title">${esc(t.title)}</div>${projName(t) ? `<div class="t-sub">${esc(projName(t))}</div>` : ''}</td>
      <td data-label="${esc(tr('الوحدة'))}"><span class="pill ${UNITS[t.unit].cls}">${esc(uName(t.unit))}</span></td>
      <td data-label="${esc(tr('المسؤولون'))}"><span class="who">${avStack(as)}${as.length ? `<span>${names}</span>` : `<span class="muted">${esc(tr('غير محدد'))}</span>`}</span></td>
      <td data-label="${esc(tr('الأولوية'))}"><span class="pb pb-${t.priority}">${esc(pLabel(t.priority))}</span></td>
      <td data-label="${esc(tr('التسليم'))}">${dueChip(t) || '—'}</td>
      <td data-label="${esc(tr('الحالة'))}"><select class="input sm" data-stop data-change="moveStatus" data-id="${esc(t.id)}" aria-label="${esc(tr('الحالة'))}">${statusOptions(t.status)}</select></td></tr>`;
  }).join('') : `<tr><td colspan="6"><div class="empty">${esc(tr('لا توجد مهام مطابقة'))}</div></td></tr>`;
}
function renderCalendar() {
  const y = S.cal.getFullYear(), m = S.cal.getMonth(), dim = new Date(y, m + 1, 0).getDate();
  if (S.calDay > dim) S.calDay = dim;
  byId('calTitle').textContent = S.cal.toLocaleDateString(loc(), {month: 'long', year: 'numeric'});
  const wd = window.innerWidth < 720 ? 'narrow' : 'short';
  byId('calDow').innerHTML = [0,1,2,3,4,5,6].map(i => `<span>${esc(new Date(2023, 0, 1 + i).toLocaleDateString(loc(), {weekday: wd}))}</span>`).join('');
  let h = ''; for (let i = 0; i < new Date(y, m, 1).getDay(); i++) h += '<div class="cal-cell off" aria-hidden="true"></div>';
  for (let d = 1; d <= dim; d++) {
    const ds = `${y}-${pad(m + 1)}-${pad(d)}`, ts = S.tasks.filter(t => t.dueDate === ds), open = ts.filter(t => t.status !== 'completed'), late = open.some(isLate);
    h += `<button type="button" class="cal-cell ${ds === TODAY ? 'today' : ''} ${d === S.calDay ? 'sel' : ''}" data-action="selectDay" data-day="${d}" aria-label="${esc(tr('{d}: {n} مهام', {d: d, n: ts.length}))}">
      <span class="dn">${d}</span>${open.length ? `<span class="cnt ${late ? 'late' : ''}">${open.length}</span>` : ''}${ts.slice(0, 2).map(t => `<span class="cal-chip ${UNITS[t.unit].cls}">${esc(t.title)}</span>`).join('')}${ts.length > 2 ? `<span class="cal-more">+${ts.length - 2}</span>` : ''}</button>`;
  }
  byId('calGrid').innerHTML = h;
  const ds = `${y}-${pad(m + 1)}-${pad(S.calDay)}`, ts = S.tasks.filter(t => t.dueDate === ds);
  byId('dayTitle').textContent = tr('مهام {d}', {d: new Date(y, m, S.calDay).toLocaleDateString(loc(), {weekday: 'long', day: 'numeric', month: 'long'})});
  byId('dayList').innerHTML = ts.length ? ts.map(t => `<button type="button" class="day-item ${UNITS[t.unit].cls}" data-action="openTask" data-id="${esc(t.id)}"><b>${esc(t.title)}</b><span>${esc(sLabel(t.status))} · ${esc(pLabel(t.priority))}${projName(t) ? ' · ' + esc(projName(t)) : ''}</span></button>`).join('') : `<div class="empty">${esc(tr('لا توجد تسليمات في هذا اليوم'))}</div>`;
}

/* ---------- لوح الأفكار: لوحات ستوري بورد ملصقة ---------- */
const ROT = [-1.4, 1.1, -.5, 1.6, -1, .7];
function renderNotes() {
  const f = S.noteFilter;
  byId('noteFilters').innerHTML = [['all', 'الكل'], ['pinned', 'المثبّتة']].map(([k, l]) => `<button type="button" class="nf-chip ${f === k ? 'on' : ''}" data-action="noteFilter" data-f="${k}">${esc(tr(l))}</button>`).join('') +
    Object.keys(UNITS).map(k => `<button type="button" class="nf-chip ${f === k ? 'on' : ''}" data-action="noteFilter" data-f="${k}">${esc(uName(k))}</button>`).join('');
  let list = S.notes.filter(n => f === 'all' || (f === 'pinned' ? n.pinned : n.unit === f));
  list = [...list].sort((a, b) => Number(b.pinned) - Number(a.pinned));
  byId('notesGrid').innerHTML = list.length ? list.map((n, i) => {
    const id = esc(n.id);
    return `<article class="note ${n.color} ${n.pinned ? 'pinned' : ''}" tabindex="0" data-action="editNote" data-id="${id}" style="--rot:${ROT[i % 6]}deg">
      ${n.sticker ? `<span class="sticker" aria-hidden="true">${esc(n.sticker)}</span>` : ''}
      <h3>${esc(n.title)}</h3>
      <div class="rich">${toHtml(n.content)}</div>
      <div class="reacts" data-stop>${REACTS.map(e => { const a = n.reactions[e] || [], mine = a.includes(S.me); return `<button type="button" class="react ${mine ? 'mine' : ''}" data-action="react" data-id="${id}" data-e="${e}" aria-pressed="${mine}">${e}${a.length ? `<b>${a.length}</b>` : ''}</button>`; }).join('')}</div>
      <div class="note-foot"><span class="pill ${UNITS[n.unit].cls}">${esc(uName(n.unit))}</span>
        <div class="note-actions" data-stop><button type="button" class="icon-btn" data-action="convertNote" data-id="${id}" title="${esc(tr('تحويل لمهمة'))}" aria-label="${esc(tr('تحويل لمهمة'))}"><i data-lucide="arrow-up-right"></i></button>
        <button type="button" class="icon-btn admin-only" data-action="deleteNote" data-id="${id}" title="${esc(tr('حذف'))}" aria-label="${esc(tr('حذف الملاحظة'))}"><i data-lucide="trash-2"></i></button></div></div>
      <button type="button" class="pin-btn ${n.pinned ? 'on' : ''}" data-action="togglePin" data-id="${id}" aria-pressed="${n.pinned}" aria-label="${esc(tr('تثبيت الملاحظة'))}" title="${esc(tr('تثبيت الملاحظة'))}"><i data-lucide="pin"></i></button>
    </article>`;
  }).join('') : `<div class="empty">${esc(tr('لا توجد ملاحظات هنا بعد. ابدأ بتدوين فكرة جديدة.'))}</div>`;
}
async function react(id, e) {
  const n = S.notes.find(x => x.id === id); if (!n || !REACTS.includes(e)) return;
  if (!S.v3n) { toast('يلزم تشغيل ملف update2.sql في Supabase لتفعيل المسؤولين المتعددين والملصقات', 'err'); return; }
  const set = new Set(n.reactions[e] || []); if (set.has(S.me)) set.delete(S.me); else set.add(S.me);
  const next = {...n.reactions, [e]: [...set]}; if (!next[e].length) delete next[e];
  n.reactions = next; renderNotes(); icons();
  if (!(await run(sb.from('notes').update({reactions: next}).eq('id', id)))) await refresh();
}
async function togglePin(id) {
  const n = S.notes.find(x => x.id === id); if (!n) return;
  if (!S.v3n) { toast('يلزم تشغيل ملف update2.sql في Supabase لتفعيل المسؤولين المتعددين والملصقات', 'err'); return; }
  n.pinned = !n.pinned; renderNotes(); icons();
  if (!(await run(sb.from('notes').update({pinned: n.pinned}).eq('id', id)))) await refresh();
}
async function quickNote() {
  const inp = byId('quickNote'), title = inp.value.trim(); if (!title) return;
  const row = {title: title.slice(0, 200), content: '', color: NOTE_PICK[Math.floor(Math.random() * NOTE_PICK.length)], unit: 'strategy'};
  if (await run(sb.from('notes').insert(row))) { inp.value = ''; toast('تمت إضافة الفكرة', 'ok'); await refresh(); }
}
function renderNoteStyle() {
  byId('nColors').innerHTML = NOTE_PICK.map(c => `<button type="button" class="sw-note ${c} ${N.color === c ? 'on' : ''}" data-action="pickColor" data-c="${c}" aria-pressed="${N.color === c}" aria-label="${esc(tr('لون الملاحظة'))}"></button>`).join('');
  byId('nStickers').innerHTML = `<button type="button" class="stk ${!N.sticker ? 'on' : ''}" data-action="pickSticker" data-s="" aria-label="${esc(tr('بدون ملصق'))}">∅</button>` +
    STICKERS.map(s => `<button type="button" class="stk ${N.sticker === s ? 'on' : ''}" data-action="pickSticker" data-s="${s}" aria-pressed="${N.sticker === s}">${s}</button>`).join('');
}
function renderTeam() {
  byId('unitList').innerHTML = Object.entries(UNITS).map(([k, u]) => `<div class="unit-row"><i class="ud ${u.cls}"></i><span>${esc(uName(k))}</span><b>${esc(tr('{n} مهام', {n: S.tasks.filter(t => t.unit === k && t.status !== 'completed').length}))}</b></div>`).join('');
  const add = byId('addMemberBtn'); if (add) add.hidden = !isAdmin();
  byId('teamGrid').innerHTML = S.team.map(m => {
    const act = S.tasks.filter(t => t.assigneeIds.includes(m.id) && t.status !== 'completed').length, pct = Math.min(Math.round(act / 10 * 100), 100);
    const col = pct > 85 ? 'var(--err)' : pct > 60 ? 'var(--gold)' : 'var(--pos)', id = esc(m.id);
    return `<div class="member"><div class="m-top">${avatar(m.name, m.id)}<div class="m-info"><div class="m-name"><span class="nm">${esc(m.name)}</span>${m.isAdmin ? `<span class="tag-admin">${esc(tr('مدير'))}</span>` : ''}${!m.active ? `<span class="tag-off">${esc(tr('موقوف'))}</span>` : ''}</div><div class="t-sub">${esc(m.role || uName(m.unit))}</div></div>
      <div class="m-acts"><button type="button" class="icon-btn admin-only" data-action="editMember" data-id="${id}" aria-label="${esc(tr('تعديل العضو'))}"><i data-lucide="pencil"></i></button><button type="button" class="icon-btn admin-only" data-action="deleteMember" data-id="${id}" aria-label="${esc(tr('إيقاف العضو'))}" ${m.active ? '' : 'hidden'}><i data-lucide="user-x"></i></button></div></div>
      ${isAdmin() && !m.isAdmin ? `<div class="m-access">${BOARDS.map(b => { const l = m.access ? (m.access[b[0]] || 'none') : (b[0] === 'team' ? 'view' : 'edit'); return `<span class="lv lv-${l}" title="${esc(tr(b[1]) + ' · ' + tr(LEVELS[l]))}"><i data-lucide="${b[2]}"></i></span>`; }).join('')}</div>` : ''}
      <div><div class="bar-meta"><span>${esc(tr('ضغط العمل ({n} مهام)', {n: act}))}</span><span class="ltr">${pct}%</span></div><div class="bar"><i style="width:${pct}%;background:${col}"></i></div></div></div>`;
  }).join('');
}

/* ==========================================================================
   التنقل والطبقات
   ========================================================================== */
function setView(v) {
  if (!VIEW_TITLES[v]) v = 'today';
  if (S.me && v !== 'finance' && !canSee(v) && !(v === 'team' && document.body.classList.contains('no-access'))) { toast('ما عندك صلاحية على هذه اللوحة', 'err'); return; }
  if (v === 'projects' && S.view === 'projects') S.projKey = null;
  S.view = v; if (S.me) { if (v === 'projects') renderProjects(); if (v === 'today') renderToday(); }
  $$('.view').forEach(x => { const on = x.id === 'view-' + v; x.classList.toggle('active', on); if (on) { x.classList.remove('enter'); void x.offsetWidth; x.classList.add('enter'); } });
  $$('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.view === v));
  byId('viewTitle').textContent = tr(VIEW_TITLES[v]);
  const tasksView = v === 'board' || v === 'table';
  byId('kpis').hidden = !tasksView; byId('tasksFilterBar').hidden = !tasksView;
  setSidebar(false); window.scrollTo({top: 0, behavior: 'smooth'}); icons();
  if (v === 'calendar') renderCalendar();
  if (v === 'finance' && window.AskonFinance) window.AskonFinance.show();
  syncReadOnly();
}
function syncReadOnly() { document.body.classList.toggle('ro', !!S.me && S.view !== 'finance' && level(S.view) === 'view'); }
function setSidebar(on) { document.body.classList.toggle('sb-open', !!on); }
const syncScroll = () => document.body.classList.toggle('no-scroll', drawerOpen() || !!$('.modal.open'));
function openModal(id) { byId(id).classList.add('open'); syncScroll(); icons(); }
function closeModal(id) { byId(id).classList.remove('open'); syncScroll(); }
function closeAllLayers() { $$('.modal.open').forEach(m => m.classList.remove('open')); setSidebar(false); byId('notifWrap').classList.remove('open'); syncScroll(); }
function confirmBox(title, msg, cb, ok) {
  byId('cfTitle').textContent = tr(title); byId('cfMsg').textContent = tr(msg); byId('cfOk').textContent = tr(ok || 'تأكيد'); confirmCb = cb; openModal('confirmModal');
}
function applyFilters() {
  S.filters.search = byId('taskSearchInput').value; S.filters.assignee = byId('filterAssignee').value; S.filters.priority = byId('filterPriority').value;
  if (S.filters.search && !['board','table'].includes(S.view)) setView('board');
  renderBoard(); renderTable(); renderSidebar(); renderFilterBar(); icons();
}
function setLang(l) {
  LANG = l === 'en' ? 'en' : 'ar'; store.set('askon_lang', LANG); applyLangStatic();
  byId('viewTitle').textContent = tr(VIEW_TITLES[S.view]);
  populateUnitSelects();
  if (S.me) { applyRole(); populateAssignees(); renderAll(); refreshDrawerExtras(); if (byId('noteModal').classList.contains('open')) renderNoteStyle(); }
  icons();
}

/* ==========================================================================
   درج المهمة (عرض كامل + تعديل)
   ========================================================================== */
const drawerOpen = () => byId('drawer').classList.contains('open');
const fullDate = s => s ? new Date(s + 'T00:00:00').toLocaleDateString(loc(), {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'}) : '';
function renderAssigneePicker() {
  const box = byId('dwAssignees'); if (!box) return;
  box.innerHTML = S.team.length ? S.team.map(m => { const on = D.assignees.includes(m.id);
    return `<button type="button" class="asg-chip ${on ? 'on' : ''}" data-action="toggleAsg" data-id="${esc(m.id)}" aria-pressed="${on}">${avatar(m.name, m.id)}<span>${esc(m.name)}</span><i data-lucide="check"></i></button>`; }).join('') : `<span class="muted small">${esc(tr('لا يوجد أعضاء'))}</span>`;
  icons();
}
function fillEditFields(t) {
  byId('dwTitle').value = t.title; byId('dwStatus').value = t.status; byId('dwPriority').value = t.priority;
  D.assignees = t.assigneeIds.filter(id => mem(id)); byId('dwUnit').value = t.unit; byId('dwDue').value = t.dueDate; byId('dwProject').value = projName(t);
  byId('dwStart').value = t.startDate; byId('dwPhase').value = t.phase;
  D.editor.setHTML(t.description); renderAssigneePicker();
}
function openDrawer(id, preset = {}) {
  const t = id ? S.tasks.find(x => x.id === id) : null; if (id && !t) return;
  if (!D.editor) D.editor = buildEditor(byId('dwEditor'), 'اكتب وصف المهمة ومخرجاتها… استخدم الأدوات أعلاه للتنسيق');
  D.id = t ? t.id : null; D.pending = []; D.dirty = false;
  if (t) fillEditFields(t);
  else {
    byId('dwTitle').value = ''; byId('dwStatus').value = STATUS[preset.status] ? preset.status : 'in_progress'; byId('dwPriority').value = 'medium';
    D.assignees = S.me ? [S.me] : []; byId('dwUnit').value = S.filters.unit !== 'ALL' ? S.filters.unit : 'strategy';
    byId('dwDue').value = preset.due || TODAY; byId('dwProject').value = preset.projectName || ''; D.editor.setHTML(''); renderAssigneePicker();
    byId('dwStart').value = ''; byId('dwPhase').value = '';
  }
  byId('dwTemplate').value = ''; byId('dwTemplateWrap').hidden = !!t; byId('dwDelete').hidden = !t; byId('dwV4').hidden = !S.v4;
  byId('dwComment').value = ''; byId('mentionPop').hidden = true;
  byId('drawer').classList.add('open'); byId('drawer').setAttribute('aria-hidden', 'false'); byId('drawerScrim').classList.add('show'); syncScroll();
  setDrawerMode(t ? 'view' : 'edit');
}
function setDrawerMode(m) {
  D.mode = m; const edit = m === 'edit';
  byId('dwViewPane').hidden = edit; byId('dwEditPane').hidden = !edit; byId('dwFootView').hidden = edit; byId('dwFootEdit').hidden = !edit;
  byId('dwEditTop').hidden = edit || !D.id; byId('dwDelete').hidden = !D.id;
  byId('dwCrumb').textContent = tr(!D.id ? 'مهمة جديدة' : edit ? 'تعديل المهمة' : 'تفاصيل المهمة');
  renderDrawerExtras();
  const body = $('.dw-body'); if (body) body.scrollTop = 0;
  if (edit) setTimeout(() => byId('dwTitle').focus({preventScroll: true}), 200);
}
function startEdit() { const t = S.tasks.find(x => x.id === D.id); if (!t) return; fillEditFields(t); D.dirty = false; D.pending = []; setDrawerMode('edit'); }
function cancelEdit() {
  if (!D.id) { closeDrawer(); return; }
  const back = () => { D.dirty = false; D.pending = []; setDrawerMode('view'); };
  if (D.dirty || D.pending.length) confirmBox('تجاهل التغييرات؟', 'لديك تغييرات غير محفوظة. هل تريد الرجوع بدون حفظها؟', back, 'تجاهل'); else back();
}
function closeDrawer(force) {
  if (!drawerOpen()) return;
  if (!force && D.mode === 'edit' && (D.dirty || D.pending.length)) { confirmBox('تجاهل التغييرات؟', 'لديك تغييرات غير محفوظة. هل تريد إغلاق النافذة بدونها؟', () => closeDrawer(true), 'تجاهل'); return; }
  byId('drawer').classList.remove('open'); byId('drawer').setAttribute('aria-hidden', 'true'); byId('drawerScrim').classList.remove('show');
  D.id = null; D.pending = []; D.dirty = false; syncScroll();
}
function refreshDrawerExtras() { if (drawerOpen()) { renderDrawerExtras(); if (D.mode === 'edit') renderAssigneePicker(); } }
function attItem(a) {
  const isImg = /^image\//.test(a.mime), who = mem(a.by), canDel = isAdmin() || a.by === S.me;
  return `<div class="att"><div class="att-th">${isImg ? `<img data-path="${esc(a.path)}" alt="">` : '<i data-lucide="file-text"></i>'}</div>
    <div class="att-info"><b title="${esc(a.name)}">${esc(a.name)}</b><span>${fmtSize(a.size)}${who ? ' • ' + esc(who.name) : ''}</span></div>
    <button class="icon-btn" data-action="downloadAtt" data-id="${esc(a.id)}" aria-label="${esc(tr('تنزيل'))}" title="${esc(tr('تنزيل'))}"><i data-lucide="download"></i></button>
    ${canDel ? `<button class="icon-btn" data-action="deleteAtt" data-id="${esc(a.id)}" aria-label="${esc(tr('حذف الملف'))}" title="${esc(tr('حذف'))}"><i data-lucide="trash-2"></i></button>` : ''}</div>`;
}
function renderDrawerView(t) {
  const as = assigneesOf(t), late = isLate(t), bu = UNITS[t.unit];
  const created = t.createdAt ? new Date(t.createdAt).toLocaleDateString(loc(), {day: 'numeric', month: 'long', year: 'numeric'}) : '';
  byId('dwViewPane').innerHTML = `
    <div class="vw-tags"><span class="st-pill st-${t.status}">${esc(sLabel(t.status))}</span><span class="pb pb-${t.priority}">${esc(pLabel(t.priority))}</span><span class="pill ${bu.cls}">${esc(uName(t.unit))}</span></div>
    <h2 class="vw-title">${esc(t.title)}</h2>
    <div class="vw-meta">
      <div class="vw-row span2"><span><i data-lucide="users"></i>${esc(tr('المسؤولون'))}</span><b>${as.length ? `<span class="who-list">${as.map(a => `<span class="who">${avatar(a.name, a.id)}${esc(a.name)}</span>`).join('')}</span>` : esc(tr('غير محدد'))}</b></div>
      <div class="vw-row"><span><i data-lucide="calendar"></i>${esc(tr('تاريخ التسليم'))}</span><b class="${late ? 'c-err' : ''}">${t.dueDate ? esc(fullDate(t.dueDate)) + (late ? ' — ' + esc(tr('متأخرة')) : '') : '—'}</b></div>
      <div class="vw-row"><span><i data-lucide="folder"></i>${esc(tr('المشروع / العميل'))}</span><b>${projName(t) ? `<button type="button" class="link" data-action="openProject" data-key="${esc(projKey(t))}">${esc(projName(t))}</button>` : '—'}</b></div>
      ${t.phase || t.startDate ? `<div class="vw-row"><span><i data-lucide="${PH_ICON[t.phase || 'none']}"></i>${esc(tr('المرحلة'))}</span><b>${esc(phLabel(t.phase))}</b></div><div class="vw-row"><span><i data-lucide="calendar-plus"></i>${esc(tr('تاريخ البداية'))}</span><b>${t.startDate ? esc(fullDate(t.startDate)) : '—'}</b></div>` : ''}
      <div class="vw-row"><span><i data-lucide="clock"></i>${esc(tr('تاريخ الإنشاء'))}</span><b>${esc(created) || '—'}</b></div>
    </div>
    <div class="dw-sec"><h4><i data-lucide="file-text"></i>${esc(tr('الوصف والمخرجات'))}</h4>${t.descText ? `<div class="rich vw-desc">${toHtml(t.description)}</div>` : `<div class="vw-empty">${esc(tr('لا يوجد وصف لهذه المهمة. اضغط «تعديل المهمة» لإضافته.'))}</div>`}</div>`;
}
function renderDrawerExtras() {
  const t = D.id ? S.tasks.find(x => x.id === D.id) : null;
  if (D.id && !t) { toast('تم حذف هذه المهمة من مستخدم آخر'); closeDrawer(true); return; }
  const edit = D.mode === 'edit', admin = isAdmin(), labels = ['مراجعة ذاتية (المنفذ)', 'مراجعة فنية (نظير)', 'مراجعة نهائية (مدير)', 'جاهز للاعتماد'];
  if (t && !edit) renderDrawerView(t);
  byId('dwSop').innerHTML = t && t.status === 'review' ? `<h4><i data-lucide="shield"></i>${esc(tr('قائمة مراجعة الجودة (SOP-007)'))}</h4><div class="sop-list">${labels.map((l, i) => {
    const locked = i >= 2 && !admin;
    return `<button class="sop-item ${t.sop[i] ? 'on' : ''} ${locked ? 'locked' : ''}" data-action="toggleSop" data-index="${i}" ${locked ? `disabled title="${esc(tr('للمدير فقط'))}"` : ''}><span class="sop-box"><i data-lucide="check"></i></span>${esc(tr(l))}</button>`;
  }).join('')}</div>` : '';
  const list = D.id ? S.attachments.filter(a => a.taskId === D.id) : [];
  let h = `<h4><i data-lucide="paperclip"></i>${esc(tr('الملفات المرفقة'))} (${list.length + D.pending.length})</h4>`;
  if (!S.attOn) h += edit ? `<div class="notice">${esc(tr('ميزة المرفقات غير مفعّلة بعد. شغّل ملف SQL الخاص بها من Supabase ثم حدّث الصفحة.'))}</div>` : `<div class="vw-empty">${esc(tr('لا توجد ملفات مرفقة'))}</div>`;
  else {
    if (edit) h += `<button type="button" class="drop" data-action="pickFiles"><i data-lucide="upload"></i><b>${esc(tr('اسحب الملفات هنا أو اضغط للاختيار'))}</b><span>${esc(tr('حتى 10 ميغا لكل ملف • صور، PDF، Office، ZIP، صوت وفيديو'))}</span></button>`;
    const items = list.map(attItem).join('') + (edit ? D.pending.map((f, i) => `<div class="att"><div class="att-th"><i data-lucide="file-text"></i></div><div class="att-info"><b>${esc(f.name)}</b><span>${fmtSize(f.size)} • ${esc(tr('سيُرفع عند الحفظ'))}</span></div><button class="icon-btn" data-action="removePending" data-i="${i}" aria-label="${esc(tr('إزالة'))}"><i data-lucide="x"></i></button></div>`).join('') : '');
    h += items ? `<div class="att-list">${items}</div>` : (edit ? '' : `<div class="vw-empty">${esc(tr('لا توجد ملفات مرفقة'))}</div>`);
  }
  byId('dwAtt').innerHTML = h; renderTalk(); icons(); loadThumbs();
}
async function loadThumbs() {
  const imgs = $$('#dwAtt img[data-path]'); if (!imgs.length) return;
  const need = [...new Set(imgs.map(i => i.dataset.path).filter(p => !(urlCache.get(p) && urlCache.get(p).exp > Date.now())))];
  if (need.length) { try { const {data} = await sb.storage.from(BUCKET).createSignedUrls(need, 300); (data || []).forEach(d => { if (d.signedUrl) urlCache.set(d.path, {url: d.signedUrl, exp: Date.now() + 280000}); }); } catch (e) {} }
  imgs.forEach(i => { const c = urlCache.get(i.dataset.path); if (c) i.src = c.url; });
}
async function saveTask() {
  const title = byId('dwTitle').value.trim();
  if (!title) { toast('الرجاء إدخال عنوان المهمة', 'err'); byId('dwTitle').focus(); return; }
  const html = D.editor.getHTML();
  if (html.length > MAX_RICH) { toast('الوصف طويل جداً، اختصره قليلاً', 'err'); return; }
  const ids = D.assignees.filter(id => mem(id)).slice(0, 12);
  const projText = byId('dwProject').value.trim().slice(0, 120), prev = D.id ? S.tasks.find(x => x.id === D.id) : null;
  const ex = projText && findProjByName(projText);
  const row = {
    title: title.slice(0, 200), project: ex ? ex.name : projText, unit: byId('dwUnit').value,
    assignee_id: ids[0] || null, priority: byId('dwPriority').value, status: byId('dwStatus').value,
    due_date: byId('dwDue').value || null, description: D.editor.isEmpty() ? '' : html
  };
  if (S.v3t) row.assignee_ids = ids;
  if (!UNITS[row.unit] || !PRI[row.priority] || !STATUS[row.status]) { toast('قيمة غير صالحة', 'err'); return; }
  if (S.v4) {
    row.start_date = byId('dwStart').value || null; row.phase = PHASES[byId('dwPhase').value] ? byId('dwPhase').value : null;
    if (row.start_date && row.due_date && row.start_date > row.due_date) { toast('تاريخ البداية بعد تاريخ التسليم', 'err'); return; }
  }
  const btn = byId('dwSave'); btn.disabled = true;
  if (S.v4) row.project_id = projText ? await ensureProject(projText) : null;
  let id = D.id, ok = false;
  if (id) ok = !!(await run(sb.from('tasks').update(row).eq('id', id)));
  else { row.sop_checklist = [false, false, false, false]; const d = await run(sb.from('tasks').insert(row)); ok = !!d; id = d && d[0].id; }
  if (ok) {
    if (!prev) await logAct({task: id, kind: 'created', detail: row.title, targets: ids});
    else {
      const acts = [];
      if (prev.status !== row.status) acts.push({task: id, kind: 'status', detail: row.status});
      const added = ids.filter(x => !prev.assigneeIds.includes(x)); if (added.length) acts.push({task: id, kind: 'assigned', targets: added});
      await logAct(acts);
    }
  }
  if (ok && D.pending.length) { await uploadFiles(id, D.pending); D.pending = []; }
  btn.disabled = false;
  if (ok) {
    const keep = D.id; toast(keep ? 'تم حفظ التعديلات' : 'تمت إضافة المهمة', 'ok'); D.dirty = false;
    await refresh();
    const t = keep && S.tasks.find(x => x.id === keep);
    if (t && drawerOpen()) { fillEditFields(t); setDrawerMode('view'); } else closeDrawer(true);
  }
}
function deleteTask() {
  const id = D.id; if (!id) return;
  confirmBox('حذف المهمة', 'سيتم حذف المهمة وجميع ملفاتها نهائياً. هل أنت متأكد؟', async () => {
    const paths = S.attachments.filter(a => a.taskId === id).map(a => a.path);
    if (await run(sb.from('tasks').delete().eq('id', id))) {
      if (paths.length) { try { await sb.storage.from(BUCKET).remove(paths); } catch (e) {} }
      toast('تم حذف المهمة'); closeDrawer(true); await refresh();
    }
  }, 'حذف');
}
async function toggleSop(index) {
  const t = S.tasks.find(x => x.id === D.id); if (!t) return;
  if (index >= 2 && !isAdmin()) { toast('هذه الخطوة للمدير فقط', 'err'); return; }
  const list = [...t.sop]; list[index] = !list[index];
  const upd = {sop_checklist: list}; if (list.every(Boolean)) { upd.status = 'completed'; toast('اكتملت المراجعة! نُقلت المهمة إلى «مكتملة»', 'ok'); }
  if (await run(sb.from('tasks').update(upd).eq('id', t.id))) { if (upd.status) await logAct({task: t.id, kind: 'status', detail: 'completed', targets: t.assigneeIds}); await refresh(); if (upd.status) byId('dwStatus').value = 'completed'; }
}
async function moveStatus(id, status) {
  const t = S.tasks.find(x => x.id === id); if (!t || !STATUS[status] || t.status === status) { renderBoard(); renderTable(); return; }
  if (await run(sb.from('tasks').update({status}).eq('id', id))) { toast(tr('تم النقل إلى: {s}', {s: sLabel(status)})); await logAct({task: id, kind: 'status', detail: status, targets: t.assigneeIds}); }
  await refresh();
}
function applyTemplate() {
  const tp = TEMPLATES[byId('dwTemplate').value]; if (!tp) return;
  byId('dwTitle').value = tr(tp.title); D.editor.setHTML(tr(tp.desc)); D.dirty = true;
}

/* ==========================================================================
   المرفقات (حد 10 ميغا للملف + فحص النوع والمحتوى)
   ========================================================================== */
const extOf = n => (String(n).split('.').pop() || '').toLowerCase();
const safeName = n => String(n).replace(/[\u0000-\u001f\\/:*?"<>|]/g, '_').replace(/^\.+/, '').replace(/\s+/g, ' ').trim().slice(-120) || 'file';
async function sniff(file, ext) {
  const buf = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const is = (...b) => b.every((v, i) => buf[i] === v), asc = (s, o = 0) => [...s].every((c, i) => buf[o + i] === c.charCodeAt(0));
  switch (ext) {
    case 'jpg': case 'jpeg': return is(0xFF,0xD8,0xFF);
    case 'png': return is(0x89,0x50,0x4E,0x47);
    case 'gif': return asc('GIF8');
    case 'webp': return asc('RIFF') && asc('WEBP', 8);
    case 'pdf': return asc('%PDF');
    case 'zip': case 'docx': case 'xlsx': case 'pptx': return is(0x50,0x4B);
    case 'doc': case 'xls': case 'ppt': return is(0xD0,0xCF,0x11,0xE0);
    case 'mp4': case 'mov': case 'm4a': return ['ftyp','moov','mdat','wide','free'].some(k => asc(k, 4));
    case 'mp3': return asc('ID3') || (buf[0] === 0xFF && (buf[1] & 0xE0) === 0xE0);
    case 'wav': return asc('RIFF') && asc('WAVE', 8);
    case 'txt': case 'csv': return !new Uint8Array(await file.slice(0, 2048).arrayBuffer()).includes(0);
  }
  return false;
}
async function validateFile(f) {
  if (!f.size) return tr('الملف فارغ');
  if (f.size > MAX_FILE) return tr('الحجم {s} يتجاوز الحد المسموح (10 ميغا)', {s: fmtSize(f.size)});
  if (DANGEROUS.test(f.name)) return tr('نوع الملف غير مسموح');
  const ext = extOf(f.name); if (!FILE_TYPES[ext]) return tr('صيغة الملف غير مدعومة');
  if (!(await sniff(f, ext))) return tr('محتوى الملف لا يطابق امتداده');
  return '';
}
async function addFiles(fileList) {
  const files = [...fileList]; if (!files.length || !S.attOn) return;
  const have = (D.id ? S.attachments.filter(a => a.taskId === D.id).length : 0) + D.pending.length;
  if (have + files.length > MAX_PER_TASK) { toast(tr('الحد الأقصى {n} ملفاً لكل مهمة', {n: MAX_PER_TASK}), 'err'); return; }
  const good = [];
  for (const f of files) { const err = await validateFile(f); if (err) toast(`${f.name}: ${err}`, 'err'); else good.push(f); }
  if (!good.length) return;
  if (D.id) { toast('جارٍ رفع الملفات…'); await uploadFiles(D.id, good); await refresh(); }
  else { D.pending.push(...good); D.dirty = true; renderDrawerExtras(); }
}
async function uploadFiles(taskId, files) {
  let ok = 0;
  for (const f of files) {
    const ext = extOf(f.name), path = `${S.me}/${taskId}/${crypto.randomUUID()}.${ext}`;
    const up = await sb.storage.from(BUCKET).upload(path, f, {contentType: FILE_TYPES[ext], upsert: false, cacheControl: '3600'});
    if (up.error) { toast(`${tr('تعذّر رفع الملف')}: ${f.name} — ${up.error.message}`, 'err'); continue; }
    const rows = await run(sb.from('attachments').insert({task_id: taskId, name: safeName(f.name), path, size: f.size, mime: FILE_TYPES[ext], uploaded_by: S.me}));
    if (!rows) { try { await sb.storage.from(BUCKET).remove([path]); } catch (e) {} continue; }
    ok++;
  }
  if (ok) { toast(tr('تم رفع {n} ملف', {n: ok}), 'ok'); await logAct({task: taskId, kind: 'file', detail: files.length === 1 ? safeName(files[0].name) : tr('{n} ملفات', {n: ok})}); }
}
async function downloadAtt(id) {
  const a = S.attachments.find(x => x.id === id); if (!a) return;
  try {
    const {data, error} = await sb.storage.from(BUCKET).createSignedUrl(a.path, 60, {download: a.name});
    if (error || !data) throw error || new Error('x');
    const l = document.createElement('a'); l.href = data.signedUrl; l.rel = 'noopener'; document.body.appendChild(l); l.click(); l.remove();
  } catch (e) { toast('تعذّر تنزيل الملف', 'err'); }
}
function deleteAtt(id) {
  const a = S.attachments.find(x => x.id === id); if (!a) return;
  confirmBox('حذف الملف', tr('سيتم حذف «{n}» نهائياً.', {n: a.name}), async () => {
    if (await run(sb.from('attachments').delete().eq('id', id))) { try { await sb.storage.from(BUCKET).remove([a.path]); } catch (e) {} toast('تم حذف الملف'); await refresh(); }
  }, 'حذف');
}

/* ==========================================================================
   الملاحظات والأعضاء
   ========================================================================== */
function openNote(id) {
  const n = id ? S.notes.find(x => x.id === id) : null; if (id && !n) return;
  if (!NE) NE = buildEditor(byId('nEditor'), 'اكتب فكرتك… يمكنك التنسيق بالأدوات أعلاه');
  byId('noteModalTitle').textContent = tr(n ? 'تعديل الملاحظة' : 'ملاحظة جديدة');
  byId('nId').value = n ? n.id : ''; byId('nTitle').value = n ? n.title : ''; byId('nUnit').value = n ? n.unit : 'strategy'; byId('nPinned').checked = !!(n && n.pinned);
  N.color = n ? n.color : NOTE_PICK[Math.floor(Math.random() * NOTE_PICK.length)]; N.sticker = n ? n.sticker : '';
  renderNoteStyle(); NE.setHTML(n ? n.content : ''); openModal('noteModal'); setTimeout(() => byId('nTitle').focus(), 250);
}
async function saveNote() {
  const title = byId('nTitle').value.trim(); if (!title) { toast('الرجاء إدخال عنوان الملاحظة', 'err'); return; }
  const html = NE.getHTML(); if (html.length > MAX_RICH) { toast('المحتوى طويل جداً', 'err'); return; }
  const row = {title: title.slice(0, 200), content: NE.isEmpty() ? '' : html, color: NOTE_COLORS.includes(N.color) ? N.color : 'note-yellow', unit: UNITS[byId('nUnit').value] ? byId('nUnit').value : 'strategy'};
  if (S.v3n) { row.pinned = byId('nPinned').checked; row.sticker = STICKERS.includes(N.sticker) ? N.sticker : null; }
  const id = byId('nId').value;
  if (await run(id ? sb.from('notes').update(row).eq('id', id) : sb.from('notes').insert(row))) { closeModal('noteModal'); toast('تم حفظ الملاحظة', 'ok'); await refresh(); }
}
function convertNote(id) {
  const n = S.notes.find(x => x.id === id); if (!n) return;
  openDrawer(null, {}); byId('dwTitle').value = n.title; D.editor.setHTML(n.content); byId('dwUnit').value = n.unit; byId('dwStatus').value = 'backlog'; D.dirty = true;
  toast('تم نقل الفكرة إلى مهمة جديدة');
}
/* ---------- إدارة الأعضاء (للمدير فقط؛ الحماية الفعلية في RLS) ---------- */
function renderAccessForm(access, units) {
  byId('mAccess').innerHTML = BOARDS.map(([k, label, ic]) => `<div class="acc-row"><span><i data-lucide="${ic}"></i>${esc(tr(label))}</span><div class="seg" role="radiogroup" aria-label="${esc(tr(label))}">${Object.keys(LEVELS).filter(l => k !== 'team' || l !== 'edit').map(l => `<button type="button" class="seg-b ${access[k] === l ? 'on' : ''}" data-action="setLevel" data-k="${k}" data-l="${l}" aria-pressed="${access[k] === l}">${esc(tr(LEVELS[l]))}</button>`).join('')}</div></div>`).join('');
  byId('mUnits').innerHTML = Object.keys(UNITS).map(u => `<label class="chip-check"><input type="checkbox" value="${u}" ${units.includes(u) ? 'checked' : ''}><i class="ud ${UNITS[u].cls}"></i><span>${esc(uName(u))}</span></label>`).join('');
  byId('mPresets').innerHTML = Object.entries(PRESETS).map(([k, p]) => `<button type="button" class="btn btn-ghost sm" data-action="preset" data-k="${k}">${esc(tr(p.label))}</button>`).join('');
  icons();
}
let MA = {};   // مسودة صلاحيات العضو المفتوح
function openMember(id) {
  if (!isAdmin()) return;
  const m = id ? mem(id) : null; if (id && !m) return;
  const isNew = !m;
  byId('mTitle').textContent = tr(isNew ? 'إضافة عضو' : 'بيانات العضو');
  byId('mId').value = m ? m.id : ''; byId('mName').value = m ? m.name : ''; byId('mRole').value = m ? m.role : '';
  byId('mUnit').value = m ? m.unit : 'creative'; byId('mAdmin').checked = !!(m && m.isAdmin); byId('mActive').checked = !m || m.active;
  byId('mEmail').value = ''; byId('mPass').value = '';
  byId('mNewBox').hidden = !isNew; byId('mActiveBox').hidden = isNew;
  MA = Object.assign({}, PRESETS[isNew ? 'exec' : 'full'].access, m && m.access ? m.access : {});
  const units = m ? (m.access ? m.units : Object.keys(UNITS)) : ['creative'];
  renderAccessForm(MA, units); syncAdminBox();
  openModal('memberModal'); setTimeout(() => byId(isNew ? 'mEmail' : 'mName').focus(), 250);
}
function syncAdminBox() { byId('mAccessBox').hidden = byId('mAdmin').checked; }
function setLevel(el) { MA[el.dataset.k] = el.dataset.l; $$('#mAccess .seg-b[data-k="' + el.dataset.k + '"]').forEach(b => { const on = b.dataset.l === el.dataset.l; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); }
function applyPreset(el) { MA = Object.assign({}, PRESETS[el.dataset.k].access); renderAccessForm(MA, $$('#mUnits input:checked').map(i => i.value)); }
function memberPayload() {
  const units = $$('#mUnits input:checked').map(i => i.value).filter(u => UNITS[u]);
  const access = {}; BOARDS.forEach(([k]) => { access[k] = LEVELS[MA[k]] ? MA[k] : 'none'; if (k === 'team' && access[k] === 'edit') access[k] = 'view'; });
  return {name: byId('mName').value.trim().slice(0, 80), role: byId('mRole').value.trim().slice(0, 80), unit: UNITS[byId('mUnit').value] ? byId('mUnit').value : 'operations', is_admin: byId('mAdmin').checked, access, units};
}
async function saveMember() {
  const P = memberPayload(); if (!P.name) { toast('الرجاء إدخال الاسم', 'err'); return; }
  const id = byId('mId').value;
  if (!id) return createMember(P);
  const m = mem(id); if (!m) return;
  P.active = byId('mActive').checked;
  if (m.isAdmin && (!P.is_admin || !P.active) && S.team.filter(x => x.isAdmin && x.active).length === 1) { toast('لا يمكن إزالة صلاحية آخر مدير', 'err'); return; }
  if (id === S.me && (!P.is_admin || !P.active)) { toast('لا يمكنك سحب صلاحياتك من حسابك', 'err'); return; }
  if (await run(sb.from('profiles').update(P).eq('id', m.id))) { closeModal('memberModal'); toast('تم تحديث بيانات العضو', 'ok'); await refresh(); }
}
/* إنشاء حساب: عميل منفصل بدون حفظ جلسة حتى لا يخرج المدير من حسابه، ثم ملف العضو بصلاحياته */
async function createMember(P) {
  const email = byId('mEmail').value.trim().toLowerCase(), pass = byId('mPass').value;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { toast('البريد الإلكتروني غير صحيح', 'err'); return; }
  if (pass.length < 8) { toast('كلمة المرور 8 أحرف على الأقل', 'err'); return; }
  const btn = byId('mSave'); btn.disabled = true;
  try {
    const tmp = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {auth: {persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'askon-invite'}});
    const {data, error} = await tmp.auth.signUp({email, password: pass, options: {emailRedirectTo: location.origin + location.pathname}});
    if (error) throw error;
    const u = data && data.user;
    if (!u || (Array.isArray(u.identities) && u.identities.length === 0)) throw new Error(tr('هذا البريد مسجّل مسبقاً'));
    try { await tmp.auth.signOut(); } catch(e){}
    const {error: e2} = await sb.from('profiles').upsert(Object.assign({id: u.id, active: true}, P));
    if (e2) throw e2;
    closeModal('memberModal'); await refresh();
    toast(data.session ? 'تمت إضافة العضو، يقدر يدخل هلأ' : 'تمت إضافة العضو. لازم يأكّد بريده من الرسالة يلي وصلته', 'ok');
  } catch (err) { toast(tr('تعذّرت الإضافة: ') + (err.message || ''), 'err'); }
  finally { btn.disabled = false; }
}
function deleteMember(id) {
  const m = mem(id); if (!m) return;
  if (id === S.me) { toast('لا يمكنك حذف حسابك أثناء استخدامه', 'err'); return; }
  if (m.isAdmin && S.team.filter(x => x.isAdmin).length === 1) { toast('لا يمكن حذف آخر مدير', 'err'); return; }
  confirmBox('إيقاف العضو', 'سيُوقف حساب العضو وتُسحب كل صلاحياته فوراً. يبقى بالقائمة كموقوف، وبتقدر ترجّعه من زر التعديل.', async () => {
    if (await run(sb.from('profiles').update({active: false, is_admin: false}).eq('id', id))) { toast('تم إيقاف العضو'); await refresh(); }
  }, 'إيقاف');
}
function exportData() {
  const blob = new Blob([JSON.stringify({exportedAt: new Date().toISOString(), team: S.team, tasks: S.tasks.map(({descText, ...t}) => t), notes: S.notes, projects: S.projects, comments: S.comments}, null, 2)], {type: 'application/json'});
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'askon_backup.json'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  toast('تم تنزيل النسخة الاحتياطية', 'ok');
}
function themeIcon() { const b = $('[data-action=toggleTheme]'); if (b) { b.innerHTML = `<i data-lucide="${document.documentElement.dataset.theme === 'dark' ? 'sun' : 'moon'}"></i>`; icons(); } }
function toggleTheme() {
  const dark = document.documentElement.dataset.theme !== 'dark';
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'; store.set('askon_theme', dark ? 'dark' : 'light');
}

/* ==========================================================================
   v2 — المشاريع (تايملاين)، الصبحية، الحكي والسجل، قالب «تغطية جديدة»
   ========================================================================== */
const addDays = (ds, n) => { const d = new Date(ds + 'T00:00:00'); d.setDate(d.getDate() + n); return isoDate(d); };
const dayDiff = (a, b) => Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 864e5);
const reEsc = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function agoText(iso) {
  const s = (Date.now() - new Date(iso).getTime()) / 1000; if (!(s >= -60)) return '';
  if (s < 60) return tr('الآن'); if (s < 3600) return tr('قبل {n} د', {n: Math.floor(s / 60)});
  if (s < 86400) return tr('قبل {n} س', {n: Math.floor(s / 3600)});
  return new Date(iso).toLocaleDateString(loc(), {day: 'numeric', month: 'short'});
}
const phLabel = k => tr(PHASES[k] || 'بدون مرحلة');

/* ---------- المشاريع ---------- */
const projById = id => S.projects.find(p => p.id === id);
const projOf = t => (t.projectId && projById(t.projectId)) || null;
const projName = t => { const p = projOf(t); return p ? p.name : t.project; };
const projKey = t => { const p = projOf(t); return p ? p.id : (t.project.trim() ? 'txt:' + t.project.trim().toLowerCase() : ''); };
function projectList() {
  const map = new Map();
  S.projects.forEach(p => map.set(p.id, {...p, key: p.id, tasks: []}));
  S.tasks.forEach(t => {
    const k = projKey(t); if (!k) return;
    if (!map.has(k)) map.set(k, {id: '', key: k, name: t.project.trim(), client: '', deadline: '', status: 'active', tasks: []});
    map.get(k).tasks.push(t);
  });
  return [...map.values()];
}
const findProjByName = name => { const n = String(name).trim().toLowerCase(); return S.projects.find(p => p.name.trim().toLowerCase() === n); };
async function ensureProject(name) {
  name = String(name || '').trim().slice(0, 120); if (!name || !S.v4) return null;
  const ex = findProjByName(name); if (ex) return ex.id;
  const d = await run(sb.from('projects').insert({name})); if (!d) return null;
  const p = fromProject(d[0]); S.projects.push(p); return p.id;
}
function populateProjects() {
  const names = [...new Set(projectList().filter(p => p.status !== 'archived').map(p => p.name).filter(Boolean))];
  byId('projList').innerHTML = names.map(n => `<option value="${esc(n)}"></option>`).join('');
}

/* ---------- سجل النشاط ---------- */
async function logAct(rows) {
  if (!S.v4) return;
  rows = (Array.isArray(rows) ? rows : [rows]).filter(Boolean).map(r => ({
    task_id: r.task || null, actor: S.me, kind: r.kind, detail: r.detail ? String(r.detail).slice(0, 300) : null,
    targets: [...new Set((r.targets || []).filter(id => id && id !== S.me))].slice(0, 12)
  }));
  if (!rows.length) return;
  try { await sb.from('activity').insert(rows); } catch (e) {}
}
const SEEN_KEY = () => 'askon_seen_' + S.me;
function initSeen() {
  if (S.demo) { S.seenAt = window.ASKON_DEMO.seenAt || Date.now() - 864e5; return; }
  const v = +store.get(SEEN_KEY()); S.seenAt = Math.max(v > 0 ? v : 0, Date.now() - 7 * 864e5);
}
function markSeen() { S.seenAt = Date.now(); if (S.me) store.set(SEEN_KEY(), String(S.seenAt)); }
const isNew = a => a.actor !== S.me && new Date(a.at).getTime() > S.seenAt;
/* تعليق مع إشارة يُسجَّل مرتين (comment + mention) — نعرضه مرة واحدة */
function dedupeActs(list) {
  const keys = new Set(list.filter(a => a.kind === 'mention').map(a => a.taskId + '|' + a.actor + '|' + a.detail));
  return list.filter(a => a.kind !== 'comment' || !keys.has(a.taskId + '|' + a.actor + '|' + a.detail));
}
const forMe = a => a.targets.includes(S.me) && ['mention', 'assigned', 'created', 'comment'].includes(a.kind);
const myAlerts = () => dedupeActs(S.activity.filter(a => isNew(a) && forMe(a)));
function actLine(a) {
  const who = mem(a.actor), w = `<b>${esc(who ? who.name : tr('عضو'))}</b>`;
  const names = a.targets.map(mem).filter(Boolean).map(m => m.id === S.me ? tr('أنت') : m.name).map(esc).join('، ') || '—';
  switch (a.kind) {
    case 'created': return tr('{w} أضاف المهمة', {w});
    case 'status': return tr('{w} نقلها إلى «{s}»', {w, s: esc(STATUS[a.detail] ? sLabel(a.detail) : a.detail)});
    case 'assigned': return tr('{w} أسندها إلى {n}', {w, n: names});
    case 'comment': return tr('{w} علّق', {w});
    case 'mention': return tr('{w} ذكر {n}', {w, n: names});
    case 'file': return tr('{w} رفع ملفاً: {d}', {w, d: `<span class="ltr">${esc(a.detail)}</span>`});
  }
  return w;
}
function alertLine(a) {
  const who = mem(a.actor), w = esc(who ? who.name : tr('عضو'));
  return tr({mention: 'ذكرك {w}', assigned: 'أسند لك {w}', created: 'أسند لك {w}', comment: 'علّق {w}'}[a.kind] || '{w}', {w});
}

/* ---------- الإشارات @ ---------- */
function mentionIds(body) {
  return [...S.team].sort((a, b) => b.name.length - a.name.length)
    .filter(m => new RegExp('@' + reEsc(m.name) + '(?=$|[\\s.,،!?؟:؛)\\]])', 'u').test(body)).map(m => m.id).slice(0, 12);
}
function commentHtml(body) {
  let h = esc(body);
  [...S.team].sort((a, b) => b.name.length - a.name.length).forEach(m => {
    h = h.replace(new RegExp('@' + reEsc(esc(m.name)) + '(?=$|[\\s.,،!?؟:؛)\\]]|&)', 'gu'), `<b class="mention${m.id === S.me ? ' me' : ''}">@${esc(m.name)}</b>`);
  });
  return h.replace(/\n/g, '<br>');
}
const M = {q: null, start: 0, idx: 0, list: []};
function mentionScan() {
  const ta = byId('dwComment'), pos = ta.selectionStart, before = ta.value.slice(0, pos), m = before.match(/(^|\s)@([^\s@]{0,24})$/u);
  const pop = byId('mentionPop');
  if (!m) { pop.hidden = true; M.q = null; return; }
  M.q = m[2]; M.start = pos - m[2].length - 1;
  M.list = S.team.filter(x => x.name.toLowerCase().includes(M.q.toLowerCase())).slice(0, 6); M.idx = 0;
  if (!M.list.length) { pop.hidden = true; return; }
  renderMentionPop(); pop.hidden = false;
}
function renderMentionPop() {
  byId('mentionPop').innerHTML = M.list.map((x, i) => `<button type="button" class="mp-item ${i === M.idx ? 'on' : ''}" data-action="pickMention" data-id="${esc(x.id)}">${avatar(x.name, x.id)}<b>${esc(x.name)}</b><span>${esc(x.role || uName(x.unit))}</span></button>`).join('');
}
function pickMention(id) {
  const m = mem(id), ta = byId('dwComment'); if (!m || M.q === null) return;
  const end = M.start + 1 + M.q.length, ins = '@' + m.name + ' ';
  ta.value = ta.value.slice(0, M.start) + ins + ta.value.slice(end); const c = M.start + ins.length;
  ta.focus(); ta.setSelectionRange(c, c); byId('mentionPop').hidden = true; M.q = null;
}

/* ---------- الحكي والسجل داخل المهمة ---------- */
function renderTalk() {
  const sec = byId('dwTalkSec'), t = D.id && S.tasks.find(x => x.id === D.id);
  if (!t || D.mode === 'edit') { sec.hidden = true; return; }
  sec.hidden = false;
  byId('dwComposer').hidden = !S.v4;
  if (!S.v4) { byId('dwTalkList').innerHTML = `<div class="notice">${esc(tr('شغّل ملف update3.sql في Supabase لتفعيل المشاريع والتعليقات وسجل النشاط'))}</div>`; byId('dwTalkCount').textContent = ''; return; }
  const cs = S.comments.filter(c => c.taskId === t.id), acts = S.activity.filter(a => a.taskId === t.id && !['comment', 'mention'].includes(a.kind));
  const items = [...cs.map(c => ({c, at: c.at})), ...acts.map(a => ({a, at: a.at}))].sort((x, y) => x.at < y.at ? -1 : x.at > y.at ? 1 : 0);
  byId('dwTalkCount').textContent = cs.length ? cs.length : '';
  byId('dwTalkList').innerHTML = items.length ? items.map(it => {
    if (it.a) return `<div class="sys"><i data-lucide="${{created: 'plus', status: 'arrow-left-right', assigned: 'user-plus', file: 'paperclip'}[it.a.kind] || 'dot'}"></i><span>${actLine(it.a)}</span><time>${esc(agoText(it.at))}</time></div>`;
    const c = it.c, au = mem(c.author), mine = c.author === S.me, canDel = mine || isAdmin();
    return `<div class="cmt ${mine ? 'mine' : ''} ${c.mentions.includes(S.me) ? 'hit' : ''}">${avatar(au ? au.name : '?', c.author)}<div class="cmt-b"><div class="cmt-h"><b>${esc(au ? au.name : tr('عضو'))}</b><time>${esc(agoText(c.at))}</time>${canDel ? `<button type="button" class="cmt-x" data-action="delComment" data-id="${esc(c.id)}" aria-label="${esc(tr('حذف التعليق'))}" title="${esc(tr('حذف'))}"><i data-lucide="x"></i></button>` : ''}</div><p>${commentHtml(c.body)}</p></div></div>`;
  }).join('') : `<div class="vw-empty">${esc(tr('ما في حكي على هالمهمة بعد. اكتب أول تعليق، واستخدم @ لتذكر زميلاً.'))}</div>`;
}
async function sendComment() {
  const ta = byId('dwComment'), body = ta.value.trim(), t = S.tasks.find(x => x.id === D.id);
  if (!body || !t || !S.v4) return;
  if (body.length > 2000) { toast('التعليق طويل جداً', 'err'); return; }
  const mentions = mentionIds(body), btn = byId('dwSend'); btn.disabled = true;
  const r = await run(sb.from('comments').insert({task_id: t.id, author: S.me, body, mentions}));
  btn.disabled = false;
  if (!r) return;
  ta.value = ''; byId('mentionPop').hidden = true;
  const rows = [{task: t.id, kind: 'comment', detail: body.slice(0, 160), targets: t.assigneeIds.filter(id => !mentions.includes(id))}];
  if (mentions.length) rows.push({task: t.id, kind: 'mention', detail: body.slice(0, 160), targets: mentions});
  await logAct(rows); await refresh();
  const l = byId('dwTalkList'); if (l.lastElementChild) l.lastElementChild.scrollIntoView({block: 'nearest', behavior: 'smooth'});
}
function delComment(id) {
  confirmBox('حذف التعليق', 'هل تريد حذف هذا التعليق؟', async () => { if (await run(sb.from('comments').delete().eq('id', id))) { toast('تم الحذف'); await refresh(); } }, 'حذف');
}

/* ---------- الصبحية ---------- */
function taskRow(t) {
  const p = projName(t);
  return `<button type="button" class="trow ${UNITS[t.unit].cls}" data-action="openTask" data-id="${esc(t.id)}"><i class="st st-${t.status}"></i><span class="tr-t"><b>${esc(t.title)}</b><small>${esc(sLabel(t.status))}${p ? ' · ' + esc(p) : ''}</small></span>${dueChip(t)}</button>`;
}
function renderToday() {
  const m = me(); if (!m) return;
  const h = new Date().getHours(), greet = h < 12 ? 'صباح الخير' : h < 17 ? 'نهارك سعيد' : 'مسا الخير';
  const mine = S.tasks.filter(t => t.assigneeIds.includes(S.me) && t.status !== 'completed');
  const late = mine.filter(isLate), today = mine.filter(t => t.dueDate === TODAY), soon = mine.filter(t => t.dueDate > TODAY && t.dueDate <= addDays(TODAY, 3));
  const later = mine.filter(t => !late.includes(t) && !today.includes(t) && !soon.includes(t));
  const review = S.tasks.filter(t => t.status === 'review');
  const sum = !late.length && !today.length ? tr('طاولتك نظيفة اليوم. خلّينا نتقدّم بالجاي.') : tr('عندك {a} تسليم اليوم و{b} متأخرة.', {a: today.length, b: late.length});
  const grp = (title, list, cls) => list.length ? `<div class="desk-g ${cls || ''}"><h5>${esc(tr(title))}<em>${list.length}</em></h5>${list.map(taskRow).join('')}</div>` : '';
  const feed = dedupeActs(S.activity.filter(isNew)).slice(0, 30);
  const days = [...Array(7)].map((_, i) => addDays(TODAY, i));
  const shoots = S.tasks.filter(t => t.phase === 'shoot' && t.status !== 'completed' && (t.startDate || t.dueDate) >= TODAY).sort((a, b) => (a.startDate || a.dueDate) < (b.startDate || b.dueDate) ? -1 : 1).slice(0, 4);
  byId('todayBox').innerHTML = `
  <section class="slate">
    <div class="slate-stripes" aria-hidden="true"></div>
    <div class="slate-body">
      <div class="slate-hi"><span class="slate-k">${esc(new Date().toLocaleDateString(loc(), {weekday: 'long', day: 'numeric', month: 'long'}))}</span>
        <h2>${esc(tr(greet))}${LANG === 'ar' ? '، ' : ', '}<span>${esc(m.name)}</span></h2><p>${esc(sum)}</p>
        <div class="slate-cta"><button type="button" class="btn btn-primary" data-action="newTask"><i data-lucide="plus"></i><span>${esc(tr('مهمة جديدة'))}</span></button>
          <button type="button" class="btn btn-gold" data-action="openCoverage"><i data-lucide="clapperboard"></i><span>${esc(tr('تغطية جديدة'))}</span></button></div></div>
      <div class="slate-cells">
        <div><span>${esc(tr('على طاولتي'))}</span><b>${mine.length}</b></div>
        <div class="${late.length ? 'hot' : ''}"><span>${esc(tr('متأخرة'))}</span><b>${late.length}</b></div>
        <div><span>${esc(tr('اليوم'))}</span><b>${today.length}</b></div>
        <div><span>${esc(tr('بالمراجعة'))}</span><b>${review.length}</b></div>
      </div>
    </div>
  </section>
  <div class="today-grid">
    <div class="today-main">
      <section class="panel desk"><h3><i data-lucide="layers"></i>${esc(tr('على طاولتي'))}</h3>
        ${mine.length ? grp('متأخرة', late, 'late') + grp('اليوم', today, 'now') + grp('خلال ٣ أيام', soon) + grp('بعدين', later.slice(0, 6), 'dim') : `<div class="empty">${esc(tr('ما في مهام مسندة إلك حالياً'))}</div>`}
      </section>
      <section class="panel week"><h3><i data-lucide="calendar-range"></i>${esc(tr('الأسبوع الجاي'))}</h3>
        <div class="wk">${days.map(ds => {
          const ts = S.tasks.filter(t => t.dueDate === ds && t.status !== 'completed'), sh = S.tasks.some(t => t.phase === 'shoot' && t.status !== 'completed' && (t.startDate || t.dueDate) <= ds && (t.dueDate || t.startDate) >= ds);
          const d = new Date(ds + 'T00:00:00');
          return `<button type="button" class="wk-d ${ds === TODAY ? 'today' : ''} ${sh ? 'shoot' : ''}" data-action="goDay" data-d="${ds}"><span>${esc(d.toLocaleDateString(loc(), {weekday: 'short'}))}</span><b>${d.getDate()}</b>
            <span class="wk-bars">${ts.slice(0, 5).map(t => `<i class="${UNITS[t.unit].cls}"></i>`).join('')}</span><em>${ts.length ? esc(tr('{n} تسليم', {n: ts.length})) : '—'}</em>${sh ? `<i data-lucide="video" class="wk-cam"></i>` : ''}</button>`;
        }).join('')}</div>
        ${shoots.length ? `<div class="shoots"><h5>${esc(tr('التصوير الجاي'))}</h5>${shoots.map(t => `<button type="button" class="shoot-row" data-action="openTask" data-id="${esc(t.id)}"><i data-lucide="video"></i><b>${esc(t.title)}</b><span>${esc(fmtDate(t.startDate || t.dueDate))}</span>${avStack(assigneesOf(t), 4)}</button>`).join('')}</div>` : ''}
      </section>
    </div>
    <section class="panel feed"><h3><i data-lucide="radio"></i>${esc(tr('صار بغيابك'))}${feed.length ? `<button type="button" class="chip sm" data-action="markSeen"><i data-lucide="check-check"></i><span>${esc(tr('تمام، شفتهم'))}</span></button>` : ''}</h3>
      ${!S.v4 ? `<div class="notice">${esc(tr('شغّل ملف update3.sql في Supabase لتفعيل المشاريع والتعليقات وسجل النشاط'))}</div>` : feed.length ? `<div class="feed-list">${feed.map(a => {
        const t = a.taskId && S.tasks.find(x => x.id === a.taskId), hit = forMe(a);
        return `<button type="button" class="fi ${hit ? 'hit' : ''}" ${t ? `data-action="openTask" data-id="${esc(t.id)}"` : 'disabled'}>${avatar((mem(a.actor) || {}).name || '?', a.actor)}<span class="fi-b"><span class="fi-l">${actLine(a)}</span>${t ? `<small>${esc(t.title)}</small>` : ''}${['comment', 'mention'].includes(a.kind) && a.detail ? `<q>${esc(a.detail)}</q>` : ''}</span><time>${esc(agoText(a.at))}</time></button>`;
      }).join('')}</div>` : `<div class="empty">${esc(tr('ما صار شي جديد من آخر زيارة'))}</div>`}
    </section>
  </div>`;
}

/* ---------- المشاريع: البطاقات ---------- */
function renderProjects() {
  const box = byId('projBox');
  if (S.projKey) { const p = projectList().find(x => x.key === S.projKey); if (p) { renderTimeline(p); return; } S.projKey = null; }
  const f = S.projFilter, all = projectList();
  const list = all.filter(p => f === 'all' || (f === 'active' ? p.status === 'active' : p.status !== 'active'))
    .sort((a, b) => (a.deadline || '9999') < (b.deadline || '9999') ? -1 : (a.deadline || '9999') > (b.deadline || '9999') ? 1 : a.name.localeCompare(b.name));
  box.innerHTML = `
    ${!S.v4 ? `<div class="notice">${esc(tr('المشاريع هنا مأخوذة من حقل «المشروع» في المهام. شغّل ملف update3.sql لتفعيل المشاريع الكاملة: الموعد النهائي، المراحل، وسحب المهام على التايملاين.'))}</div>` : ''}
    <div class="proj-top"><div class="note-filters">${[['active', 'نشطة'], ['done', 'منتهية'], ['all', 'الكل']].map(([k, l]) => `<button type="button" class="nf-chip ${f === k ? 'on' : ''}" data-action="projFilter" data-f="${k}">${esc(tr(l))}</button>`).join('')}</div>
      <span class="grow"></span>
      <button type="button" class="btn btn-ghost" data-action="newProject"><i data-lucide="folder-plus"></i><span>${esc(tr('مشروع جديد'))}</span></button>
      <button type="button" class="btn btn-gold" data-action="openCoverage"><i data-lucide="clapperboard"></i><span>${esc(tr('تغطية جديدة'))}</span></button></div>
    <div class="pgrid">${list.length ? list.map(projCard).join('') : `<div class="empty">${esc(tr('لا توجد مشاريع هنا'))}</div>`}</div>`;
}
function projCard(p) {
  const total = p.tasks.length, done = p.tasks.filter(t => t.status === 'completed').length, pct = total ? Math.round(done / total * 100) : 0;
  const late = p.tasks.filter(isLate).length, team = [...new Set(p.tasks.flatMap(t => t.assigneeIds))].map(mem).filter(Boolean);
  const left = p.deadline ? dayDiff(TODAY, p.deadline) : null;
  const dl = p.deadline ? `<span class="due ${left < 0 && p.status === 'active' ? 'late' : left <= 3 ? 'today' : ''}"><i data-lucide="flag"></i>${esc(fmtDate(p.deadline))}${p.status === 'active' ? ' · ' + esc(left < 0 ? tr('متأخر {n} يوم', {n: -left}) : left === 0 ? tr('اليوم') : tr('باقي {n} يوم', {n: left})) : ''}</span>` : '';
  const ph = ['prep', 'shoot', 'edit', 'deliver'].map(k => { const ts = p.tasks.filter(t => t.phase === k), d = ts.filter(t => t.status === 'completed').length;
    return `<span class="ph-seg ph-${k} ${ts.length && d === ts.length ? 'full' : ''}" title="${esc(phLabel(k))}: ${d}/${ts.length}"><i style="width:${ts.length ? Math.round(d / ts.length * 100) : 0}%"></i></span>`; }).join('');
  return `<button type="button" class="pcard ${p.status !== 'active' ? 'off' : ''}" data-action="openProject" data-key="${esc(p.key)}">
    <span class="perf" aria-hidden="true"></span>
    <span class="pc-h"><b>${esc(p.name)}</b>${late ? `<span class="late-b">${esc(tr('{n} متأخرة', {n: late}))}</span>` : ''}</span>
    <span class="pc-c">${esc(p.client || '—')}</span>
    <span class="ph-bar">${ph}</span>
    <span class="pc-prog"><span class="bar"><i style="width:${pct}%"></i></span><em class="ltr">${done}/${total}</em></span>
    <span class="pc-f">${team.length ? avStack(team, 4) : ''}<span class="grow"></span>${dl}</span>
  </button>`;
}

/* ---------- المشاريع: التايملاين ---------- */
function laneLayout(clips) {
  const ends = []; clips.sort((a, b) => a.s < b.s ? -1 : a.s > b.s ? 1 : 0);
  clips.forEach(c => { let l = ends.findIndex(e => e < c.s); if (l < 0) { l = ends.length; ends.push(c.e); } else ends[l] = c.e; c.lane = l; });
  return Math.max(1, ends.length);
}
function renderTimeline(p) {
  const zoom = S.tlZoom, dw = zoom === 'week' ? 56 : 24, LH = 40;
  const dated = p.tasks.filter(t => t.dueDate || t.startDate), undated = p.tasks.filter(t => !t.dueDate && !t.startDate);
  let a = addDays(TODAY, -3), b = addDays(TODAY, zoom === 'week' ? 14 : 45);
  const clips = dated.map(t => { let s = t.startDate || t.dueDate, e = t.dueDate || t.startDate; if (e < s) [s, e] = [e, s]; if (s < a) a = s; if (e > b) b = e; return {t, s, e, ph: PHASES[t.phase] ? t.phase : 'none'}; });
  if (p.deadline) { if (p.deadline > b) b = p.deadline; if (p.deadline < a) a = p.deadline; }
  a = addDays(a, -2); b = addDays(b, 3);
  const n = dayDiff(a, b) + 1, W = n * dw;
  const tracks = ['prep', 'shoot', 'edit', 'deliver']; if (clips.some(c => c.ph === 'none')) tracks.push('none');
  const lanes = {}; tracks.forEach(k => { lanes[k] = laneLayout(clips.filter(c => c.ph === k)); });
  const total = p.tasks.length, done = p.tasks.filter(t => t.status === 'completed').length;
  let ruler = '', we = '';
  for (let i = 0; i < n; i++) {
    const ds = addDays(a, i), d = new Date(ds + 'T00:00:00'), wd = d.getDay(), first = d.getDate() === 1 || i === 0;
    if (wd === 5 || wd === 6) we += `<i class="tl-we" style="inset-inline-start:${i * dw}px;width:${dw}px"></i>`;
    ruler += `<span class="tl-day ${ds === TODAY ? 'today' : ''} ${first ? 'first' : ''}" style="width:${dw}px">${first ? `<em>${esc(d.toLocaleDateString(loc(), {month: 'short'}))}</em>` : ''}${zoom === 'week' && !first ? `<small>${esc(d.toLocaleDateString(loc(), {weekday: 'short'}))}</small>` : ''}<b>${d.getDate()}</b></span>`;
  }
  const x = ds => dayDiff(a, ds) * dw;
  const trackH = k => lanes[k] * LH + 12;
  const clipHtml = c => {
    const t = c.t, w = (dayDiff(c.s, c.e) + 1) * dw - 4, as = assigneesOf(t);
    const cls = [UNITS[t.unit].cls, 'ph-' + c.ph, t.status === 'completed' ? 'done' : '', isLate(t) ? 'late' : '', t.status === 'in_progress' ? 'live' : ''].join(' ');
    return `<button type="button" class="clip ${cls}" data-action="openClip" data-id="${esc(t.id)}" style="inset-inline-start:${x(c.s) + 2}px;width:${w}px;top:${c.lane * LH + 6}px" title="${esc(t.title)} · ${esc(fmtDate(c.s))}${c.s !== c.e ? ' → ' + esc(fmtDate(c.e)) : ''}"><span class="clip-t">${esc(t.title)}</span>${w > 110 ? `<span class="clip-a">${avStack(as, 2)}</span>` : ''}</button>`;
  };
  const tcode = `${pad(done)}:${pad(total)}`;
  byId('projBox').innerHTML = `
  <div class="tl-head">
    <button type="button" class="icon-btn" data-action="closeProject" aria-label="${esc(tr('رجوع للمشاريع'))}" title="${esc(tr('رجوع للمشاريع'))}"><i data-lucide="arrow-right" class="flip"></i></button>
    <div class="tl-name"><h2>${esc(p.name)}</h2><span>${esc(p.client || '')}${p.deadline ? `${p.client ? ' · ' : ''}${esc(tr('التسليم النهائي'))}: ${esc(fullDate(p.deadline))}` : ''}</span></div>
    <span class="grow"></span>
    <div class="seg" role="group" aria-label="${esc(tr('التكبير'))}">${[['week', 'أسبوع'], ['month', 'شهر']].map(([k, l]) => `<button type="button" class="${zoom === k ? 'on' : ''}" data-action="tlZoom" data-z="${k}">${esc(tr(l))}</button>`).join('')}</div>
    <button type="button" class="chip" data-action="tlToday"><i data-lucide="locate-fixed"></i><span>${esc(tr('اليوم'))}</span></button>
    ${p.id ? `<button type="button" class="icon-btn" data-action="editProject" data-id="${esc(p.id)}" aria-label="${esc(tr('تعديل المشروع'))}" title="${esc(tr('تعديل المشروع'))}"><i data-lucide="settings-2"></i></button>` : ''}
    <button type="button" class="btn btn-ghost sm" data-action="newTaskInProject"><i data-lucide="plus"></i><span>${esc(tr('مهمة'))}</span></button>
    <button type="button" class="btn btn-gold sm" data-action="openCoverage" data-proj="${esc(p.name)}"><i data-lucide="clapperboard"></i><span>${esc(tr('تغطية جديدة'))}</span></button>
  </div>
  <div class="tl" style="--dw:${dw}px">
    <div class="tl-side">
      <div class="tl-corner"><span class="rec sm"><i class="rec-dot"></i><b class="ltr">${tcode}</b></span><small>${esc(tr('{d} من {n} مكتملة', {d: done, n: total}))}</small></div>
      ${tracks.map(k => `<div class="tl-lab ph-${k}" style="height:${trackH(k)}px"><i data-lucide="${PH_ICON[k]}"></i><span>${esc(phLabel(k))}</span><em>${clips.filter(c => c.ph === k).length}</em></div>`).join('')}
    </div>
    <div class="tl-scroll" id="tlScroll"><div class="tl-canvas" style="width:${W}px">
      <div class="tl-ruler">${ruler}</div>
      <div class="tl-body">${we}
        ${tracks.map(k => `<div class="tl-track ph-${k}" data-track="${k}" style="height:${trackH(k)}px">${clips.filter(c => c.ph === k).map(clipHtml).join('')}</div>`).join('')}
        ${p.deadline ? `<div class="tl-deadline" style="inset-inline-start:${x(p.deadline) + dw - 1}px"><span>${esc(tr('التسليم النهائي'))}</span></div>` : ''}
      </div>
      <i class="tl-focus" id="tlFocus" style="inset-inline-start:${x(S.tlFocus && S.tlFocus >= a && S.tlFocus <= b ? S.tlFocus : TODAY) + dw / 2}px"></i>
      <div class="tl-playhead" id="tlPlayhead" style="inset-inline-start:${x(TODAY) + dw / 2}px"><span>${esc(tr('اليوم'))}</span></div>
    </div></div>
  </div>
  <p class="tl-hint">${esc(tr(S.v4 ? 'اسحب أي مقطع يمين أو يسار لتغيير موعده. اضغط عليه لفتح المهمة.' : 'اضغط على أي مقطع لفتح المهمة.'))}</p>
  ${undated.length ? `<div class="panel undated"><h5>${esc(tr('بدون تاريخ'))}<em>${undated.length}</em></h5>${undated.map(taskRow).join('')}</div>` : ''}`;
  if (S.tlScroll) { S.tlScroll = false; requestAnimationFrame(() => { tlToToday('tlFocus'); S.tlFocus = null; }); }
}
function tlToToday(target) {
  const sc = byId('tlScroll'), ph = byId(typeof target === 'string' ? target : 'tlPlayhead'); if (!sc || !ph) return;
  const r = sc.getBoundingClientRect(), pr = ph.getBoundingClientRect();
  sc.scrollLeft += (pr.left - r.left) - r.width / 2;
}
/* سحب المقاطع لتغيير المواعيد */
const TL = {el: null, x0: 0, dx: 0, moved: false};
document.addEventListener('pointerdown', e => {
  const c = e.target.closest && e.target.closest('.clip'); if (!c || e.button !== 0 || !S.v4 || e.pointerType === 'touch') return;
  TL.el = c; TL.x0 = e.clientX; TL.dx = 0; TL.moved = false;
});
document.addEventListener('pointermove', e => {
  if (!TL.el) return; TL.dx = e.clientX - TL.x0;
  if (!TL.moved && Math.abs(TL.dx) > 6) { TL.moved = true; TL.el.classList.add('dragging'); try { TL.el.setPointerCapture(e.pointerId); } catch (err) {} }
  if (TL.moved) { const dw = parseFloat(getComputedStyle(TL.el.closest('.tl')).getPropertyValue('--dw')) || 56; const snap = Math.round(TL.dx / dw) * dw; TL.el.style.transform = `translateX(${snap}px)`; TL.el.dataset.shift = String(Math.round(TL.dx / dw)); }
});
document.addEventListener('pointerup', async () => {
  const c = TL.el; TL.el = null; if (!c || !TL.moved) return;
  c.dataset.moved = '1'; setTimeout(() => { delete c.dataset.moved; }, 400);
  let days = +c.dataset.shift || 0; if (document.documentElement.dir === 'rtl') days = -days;
  const t = S.tasks.find(x => x.id === c.dataset.id);
  if (!t || !days) { c.style.transform = ''; c.classList.remove('dragging'); return; }
  const upd = {}; if (t.dueDate) upd.due_date = addDays(t.dueDate, days); if (t.startDate) upd.start_date = addDays(t.startDate, days);
  if (await run(sb.from('tasks').update(upd).eq('id', t.id))) toast(tr(days > 0 ? 'تأجلت «{t}» {n} يوم' : 'تقدّمت «{t}» {n} يوم', {t: t.title, n: Math.abs(days)}), 'ok');
  await refresh();
});
document.addEventListener('pointercancel', () => { if (TL.el) { TL.el.style.transform = ''; TL.el.classList.remove('dragging'); } TL.el = null; });

/* ---------- نافذة المشروع ---------- */
function openProjectModal(id) {
  if (!S.v4) { toast('شغّل ملف update3.sql في Supabase لتفعيل المشاريع والتعليقات وسجل النشاط', 'err'); return; }
  const p = id ? projById(id) : null;
  byId('pmTitle').textContent = tr(p ? 'تعديل المشروع' : 'مشروع جديد');
  byId('pId').value = p ? p.id : ''; byId('pName').value = p ? p.name : ''; byId('pClient').value = p ? p.client : ''; byId('pDeadline').value = p ? p.deadline : ''; byId('pStatus').value = p ? p.status : 'active';
  byId('pDelete').hidden = !(p && isAdmin());
  openModal('projModal'); setTimeout(() => byId('pName').focus(), 250);
}
async function saveProject() {
  const name = byId('pName').value.trim(); if (!name) { toast('الرجاء إدخال اسم المشروع', 'err'); return; }
  const id = byId('pId').value, ex = findProjByName(name);
  if (ex && ex.id !== id) { toast('في مشروع بنفس الاسم', 'err'); return; }
  const row = {name: name.slice(0, 120), client: byId('pClient').value.trim().slice(0, 120) || null, deadline: byId('pDeadline').value || null, status: ['active', 'done', 'archived'].includes(byId('pStatus').value) ? byId('pStatus').value : 'active'};
  const d = await run(id ? sb.from('projects').update(row).eq('id', id) : sb.from('projects').insert(row)); if (!d) return;
  if (id) { try { await sb.from('tasks').update({project: row.name}).eq('project_id', id); } catch (e) {} }
  else { S.projKey = d[0].id; S.tlScroll = true; }
  closeModal('projModal'); toast('تم حفظ المشروع', 'ok'); await refresh();
}
function deleteProject() {
  const id = byId('pId').value, p = projById(id); if (!p) return;
  confirmBox('حذف المشروع', 'سيُحذف المشروع فقط، وتبقى مهامه موجودة بدون مشروع. هل أنت متأكد؟', async () => {
    try { await sb.from('tasks').update({project: ''}).eq('project_id', id); } catch (e) {}
    if (await run(sb.from('projects').delete().eq('id', id))) { closeModal('projModal'); S.projKey = null; toast('تم حذف المشروع'); await refresh(); }
  }, 'حذف');
}

/* ---------- قالب «تغطية جديدة» ---------- */
const COVER = [
  {k: 'permits', d: -7, s: -10, t: 'تصاريح وموافقات التصوير', r: 'producer', ph: 'prep', u: 'operations', p: 'high'},
  {k: 'shotlist', d: -5, s: -7, t: 'قائمة اللقطات وأمر العمل', r: 'dp', ph: 'prep', u: 'creative', p: 'medium'},
  {k: 'gear', d: -2, s: -2, t: 'تجهيز المعدات وفحصها', r: 'dp', ph: 'prep', u: 'creative', p: 'medium'},
  {k: 'shoot', d: 0, s: 0, t: 'يوم التصوير', r: 'all', ph: 'shoot', u: 'creative', p: 'urgent'},
  {k: 'backup', d: 1, s: 1, t: 'نسخ احتياطي للمواد (٣ نسخ)', r: 'editor', ph: 'edit', u: 'creative', p: 'high'},
  {k: 'cut', d: 5, s: 2, t: 'المونتاج الأول', r: 'editor', ph: 'edit', u: 'creative', p: 'high'},
  {k: 'review', d: 6, s: 6, t: 'مراجعة الجودة الداخلية', r: 'producer', ph: 'edit', u: 'creative', p: 'medium'},
  {k: 'grade', d: 7, s: 7, t: 'تلوين وصوت', r: 'editor', ph: 'edit', u: 'creative', p: 'medium'},
  {k: 'versions', d: 8, s: 8, t: 'نسخ المنصات ١٦:٩ و٩:١٦ و١:١', r: 'editor', ph: 'deliver', u: 'creative', p: 'medium'},
  {k: 'deliver', d: 9, s: 9, t: 'التسليم للعميل', r: 'producer', ph: 'deliver', u: 'creative', p: 'high'}
];
const ROLE_L = {producer: 'المنتج', dp: 'مدير التصوير', editor: 'المونتير', all: 'كل الفريق'};
const CV = {rows: []};
function openCoverage(projName0) {
  const opts = `<option value="">${esc(tr('— بدون —'))}</option>` + S.team.map(m => `<option value="${esc(m.id)}">${esc(m.name)}</option>`).join('');
  const guess = re => (S.team.find(m => re.test(m.role)) || {}).id || '';
  [['cvProducer', /منتج|producer/i], ['cvDp', /تصوير|camera|dp|photograph/i], ['cvEditor', /مونت|edit/i]].forEach(([id, re]) => { const el = byId(id); el.innerHTML = opts; el.value = guess(re); });
  byId('cvProject').value = typeof projName0 === 'string' ? projName0 : ''; byId('cvLoc').value = ''; byId('cvDate').value = addDays(TODAY, 10);
  CV.rows = COVER.map(c => ({...c, on: true, title: tr(c.t), touched: false}));
  renderCoverage(); openModal('covModal'); setTimeout(() => byId(byId('cvProject').value ? 'cvLoc' : 'cvProject').focus(), 250);
}
function covWho(r) {
  const ids = r.r === 'all' ? [byId('cvProducer').value, byId('cvDp').value, byId('cvEditor').value] : [byId({producer: 'cvProducer', dp: 'cvDp', editor: 'cvEditor'}[r.r]).value];
  return [...new Set(ids.filter(Boolean))].filter(id => mem(id));
}
function renderCoverage() {
  const date = byId('cvDate').value, loc0 = byId('cvLoc').value.trim();
  CV.rows.forEach(r => { if (!r.touched) r.title = tr(r.t) + (loc0 ? ' — ' + loc0 : ''); });
  byId('cvPlan').innerHTML = ['prep', 'shoot', 'edit', 'deliver'].map(ph => `<div class="cov-ph ph-${ph}"><h5><i data-lucide="${PH_ICON[ph]}"></i>${esc(phLabel(ph))}</h5>${CV.rows.map((r, i) => r.ph !== ph ? '' : `
    <div class="cov-row ${r.on ? '' : 'off'}">
      <label class="cov-on"><input type="checkbox" data-cv="on" data-i="${i}" ${r.on ? 'checked' : ''} aria-label="${esc(tr('تضمين'))}"></label>
      <span class="cov-d ltr">${r.d === 0 ? 'D' : r.d > 0 ? 'D+' + r.d : 'D' + r.d}</span>
      <input class="input sm" data-cv="title" data-i="${i}" value="${esc(r.title)}" maxlength="200" aria-label="${esc(tr('عنوان المهمة'))}">
      <span class="cov-date">${date ? esc(fmtDate(addDays(date, r.d))) : '—'}</span>
      <span class="cov-who">${covWho(r).length ? avStack(covWho(r).map(mem), 3) : `<em>${esc(tr(ROLE_L[r.r]))}</em>`}</span>
    </div>`).join('')}</div>`).join('');
  const n = CV.rows.filter(r => r.on).length;
  byId('cvGo').querySelector('.bl').textContent = tr('إنشاء {n} مهام', {n});
  icons();
}
async function createCoverage() {
  const projectName = byId('cvProject').value.trim().slice(0, 120), date = byId('cvDate').value, loc0 = byId('cvLoc').value.trim().slice(0, 80);
  if (!projectName) { toast('اكتب اسم المشروع', 'err'); byId('cvProject').focus(); return; }
  if (!date) { toast('حدد يوم التصوير', 'err'); byId('cvDate').focus(); return; }
  const rows = CV.rows.filter(r => r.on && r.title.trim()); if (!rows.length) { toast('اختر مهمة واحدة على الأقل', 'err'); return; }
  const btn = byId('cvGo'); btn.disabled = true;
  const pid = S.v4 ? await ensureProject(projectName) : null;
  const desc = loc0 ? `<p>${esc(tr('الموقع'))}: ${esc(loc0)}</p>` : '';
  const ins = rows.map(r => {
    const ids = covWho(r), row = {title: r.title.trim().slice(0, 200), project: projectName, unit: r.u, assignee_id: ids[0] || null, priority: r.p, status: 'backlog',
      due_date: addDays(date, r.d), description: desc, sop_checklist: [false, false, false, false]};
    if (S.v3t) row.assignee_ids = ids;
    if (S.v4) { row.project_id = pid; row.start_date = addDays(date, Math.min(r.s, r.d)); row.phase = r.ph; }
    return row;
  });
  const d = await run(sb.from('tasks').insert(ins)); btn.disabled = false;
  if (!d) return;
  await logAct(d.map(x => ({task: safeId(x.id), kind: 'created', detail: x.title, targets: Array.isArray(x.assignee_ids) ? x.assignee_ids : [x.assignee_id]})));
  closeModal('covModal'); toast(tr('تم إنشاء {n} مهام للتغطية', {n: d.length}), 'ok');
  await refresh();
  S.projKey = pid || 'txt:' + projectName.toLowerCase(); S.tlScroll = true; S.tlFocus = date; setView('projects');
}

/* ==========================================================================
   الأحداث (بدون أي معالجات inline — متوافق مع CSP الصارم)
   ========================================================================== */
const A = {
  view: el => setView(el.dataset.view), openSidebar: () => setSidebar(true), closeSidebar: () => setSidebar(false),
  unit: el => { S.filters.unit = S.filters.unit === el.dataset.unit ? 'ALL' : el.dataset.unit; if (!['board','table'].includes(S.view)) setView('board'); applyFilters(); },
  newTask: el => openDrawer(null, {status: el.dataset.status}),
  openTask: el => openDrawer(el.dataset.id),
  clearUnit: () => { S.filters.unit = 'ALL'; applyFilters(); },
  newTaskOnDay: () => { const d = new Date(S.cal.getFullYear(), S.cal.getMonth(), S.calDay); openDrawer(null, {due: isoDate(d)}); },
  goTask: el => { byId('notifWrap').classList.remove('open'); openDrawer(el.dataset.id); },
  closeDrawer: () => closeDrawer(), startEdit, cancelEdit, saveTask, deleteTask, toggleSop: el => toggleSop(+el.dataset.index),
  toggleAsg: el => { const id = el.dataset.id, i = D.assignees.indexOf(id); if (i >= 0) D.assignees.splice(i, 1); else if (D.assignees.length < 12) D.assignees.push(id); D.dirty = true; renderAssigneePicker(); },
  pickFiles: () => byId('fileInput').click(), removePending: el => { D.pending.splice(+el.dataset.i, 1); renderDrawerExtras(); },
  downloadAtt: el => downloadAtt(el.dataset.id), deleteAtt: el => deleteAtt(el.dataset.id),
  toggleNotif: () => byId('notifWrap').classList.toggle('open'),
  filterMine: () => { byId('filterAssignee').value = S.me; applyFilters(); toast('تم عرض مهامك فقط'); },
  resetFilters: () => { byId('taskSearchInput').value = ''; byId('filterAssignee').value = 'ALL'; byId('filterPriority').value = 'ALL'; S.filters.unit = 'ALL'; applyFilters(); },
  prevMonth: () => { S.cal = new Date(S.cal.getFullYear(), S.cal.getMonth() - 1, 1); renderCalendar(); },
  nextMonth: () => { S.cal = new Date(S.cal.getFullYear(), S.cal.getMonth() + 1, 1); renderCalendar(); },
  today: () => { const n = new Date(); S.cal = new Date(n.getFullYear(), n.getMonth(), 1); S.calDay = n.getDate(); renderCalendar(); },
  selectDay: el => { S.calDay = +el.dataset.day; renderCalendar(); icons(); },
  newNote: () => openNote(), editNote: el => openNote(el.dataset.id), saveNote, closeNote: () => closeModal('noteModal'),
  convertNote: el => convertNote(el.dataset.id), togglePin: el => togglePin(el.dataset.id), react: el => react(el.dataset.id, el.dataset.e),
  noteFilter: el => { S.noteFilter = el.dataset.f; renderNotes(); icons(); }, quickNote,
  pickColor: el => { N.color = el.dataset.c; renderNoteStyle(); }, pickSticker: el => { N.sticker = el.dataset.s; renderNoteStyle(); },
  deleteNote: el => confirmBox('حذف الملاحظة', 'هل تريد حذف هذه الملاحظة نهائياً؟', async () => { if (await run(sb.from('notes').delete().eq('id', el.dataset.id))) { toast('تم الحذف'); await refresh(); } }, 'حذف'),
  editMember: el => openMember(el.dataset.id), addMember: () => openMember(null), setLevel, preset: applyPreset, saveMember, closeMember: () => closeModal('memberModal'), deleteMember: el => deleteMember(el.dataset.id),
  cfOk: () => { const f = confirmCb; confirmCb = null; closeModal('confirmModal'); if (f) f(); },
  cfCancel: () => { confirmCb = null; closeModal('confirmModal'); },
  logout: () => logout(), toggleTheme: () => { toggleTheme(); themeIcon(); }, exportData, toggleLang: () => setLang(LANG === 'ar' ? 'en' : 'ar'),
  openCoverage: el => openCoverage(el.dataset.proj || ''), closeCov: () => closeModal('covModal'), createCoverage,
  markSeen: () => { markSeen(); renderToday(); renderNotifs(); renderKpis(); icons(); },
  goDay: el => { const d = new Date(el.dataset.d + 'T00:00:00'); S.cal = new Date(d.getFullYear(), d.getMonth(), 1); S.calDay = d.getDate(); setView('calendar'); },
  projFilter: el => { S.projFilter = el.dataset.f; renderProjects(); icons(); },
  openProject: el => { S.projKey = el.dataset.key; S.tlScroll = true; if (S.view !== 'projects') setView('projects'); else { renderProjects(); icons(); window.scrollTo({top: 0}); } },
  closeProject: () => { S.projKey = null; renderProjects(); icons(); },
  tlZoom: el => { S.tlZoom = el.dataset.z === 'month' ? 'month' : 'week'; S.tlScroll = true; renderProjects(); icons(); },
  tlToday: () => tlToToday(),
  openClip: el => { if (el.dataset.moved) return; openDrawer(el.dataset.id); },
  newProject: () => openProjectModal(), editProject: el => openProjectModal(el.dataset.id), saveProject, deleteProject, closeProj: () => closeModal('projModal'),
  newTaskInProject: () => { const p = projectList().find(x => x.key === S.projKey); openDrawer(null, {projectName: p ? p.name : '', status: 'backlog'}); },
  sendComment, delComment: el => delComment(el.dataset.id), pickMention: el => pickMention(el.dataset.id),
  togglePw: el => { const i = byId('loginPassword'), show = i.type === 'password'; i.type = show ? 'text' : 'password'; el.innerHTML = `<i data-lucide="${show ? 'eye-off' : 'eye'}"></i>`; icons(); }
};
document.addEventListener('click', e => {
  if (!e.target.closest('#notifWrap')) byId('notifWrap').classList.remove('open');
  const el = e.target.closest('[data-action]'); if (!el) return;
  const stop = e.target.closest('[data-stop]'); if (stop && el.contains(stop) && el !== stop) return;
  const fn = A[el.dataset.action]; if (fn) { fn(el, e); }
});
document.addEventListener('change', e => {
  const el = e.target.closest('[data-change]'); if (!el) return;
  const k = el.dataset.change;
  if (k === 'filters') applyFilters(); else if (k === 'moveStatus') moveStatus(el.dataset.id, el.value);
  else if (k === 'template') applyTemplate(); else if (k === 'files') { addFiles(el.files); el.value = ''; }
});
let searchT = 0;
document.addEventListener('input', e => { if (e.target.dataset && e.target.dataset.input === 'search') { clearTimeout(searchT); searchT = setTimeout(applyFilters, 160); } });
byId('drawer').addEventListener('input', () => { D.dirty = true; });
byId('drawer').addEventListener('change', e => { if (!e.target.matches('[data-change]')) D.dirty = true; });
byId('dwComment').addEventListener('input', mentionScan);
byId('dwComment').addEventListener('click', mentionScan);
byId('mAdmin').addEventListener('change', syncAdminBox);
byId('dwComment').addEventListener('keydown', e => {
  const pop = byId('mentionPop');
  if (!pop.hidden && M.list.length) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); M.idx = (M.idx + (e.key === 'ArrowDown' ? 1 : -1) + M.list.length) % M.list.length; renderMentionPop(); return; }
    if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); pickMention(M.list[M.idx].id); return; }
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); pop.hidden = true; M.q = null; return; }
  }
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); sendComment(); }
});
byId('covModal').addEventListener('input', e => {
  const el = e.target;
  if (el.dataset.cv === 'title') { const r = CV.rows[+el.dataset.i]; if (r) { r.title = el.value; r.touched = true; } return; }
  if (el.id === 'cvLoc' || el.id === 'cvDate') renderCoverage();
});
byId('covModal').addEventListener('change', e => {
  const el = e.target;
  if (el.dataset.cv === 'on') { const r = CV.rows[+el.dataset.i]; if (r) { r.on = el.checked; renderCoverage(); } return; }
  if (el.tagName === 'SELECT' || el.id === 'cvDate') renderCoverage();
});
byId('quickNote').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); quickNote(); } });
$$('[data-modal]').forEach(o => o.addEventListener('mousedown', e => { if (e.target === o && o.id !== 'confirmModal') closeModal(o.id); }));

/* سحب وإفلات المهام */
document.addEventListener('dragstart', e => { const c = e.target instanceof Element && e.target.closest('.card'); if (!c) return; S.dragId = c.dataset.id; e.dataTransfer.setData('text/plain', S.dragId); e.dataTransfer.effectAllowed = 'move'; c.classList.add('dragging'); });
document.addEventListener('dragend', () => { S.dragId = null; $$('.dragging').forEach(x => x.classList.remove('dragging')); $$('.drag-over').forEach(x => x.classList.remove('drag-over')); });
document.addEventListener('dragover', e => {
  const t = e.target instanceof Element ? e.target : null; if (!t) return;
  const col = t.closest('.col'), zone = t.closest('.drop');
  if (col && S.dragId) { e.preventDefault(); col.classList.add('drag-over'); }
  else if (zone) { e.preventDefault(); zone.classList.add('over'); }
  else if (e.dataTransfer && [...(e.dataTransfer.types || [])].includes('Files') && !t.closest('.rte-area')) e.preventDefault();
});
document.addEventListener('dragleave', e => { const t = e.target instanceof Element ? e.target : null; if (!t) return; const col = t.closest('.col'); if (col && !col.contains(e.relatedTarget)) col.classList.remove('drag-over'); const z = t.closest('.drop'); if (z && !z.contains(e.relatedTarget)) z.classList.remove('over'); });
document.addEventListener('drop', e => {
  const t = e.target instanceof Element ? e.target : null; if (!t) return;
  const col = t.closest('.col'), zone = t.closest('.drop');
  if (col && S.dragId) { e.preventDefault(); col.classList.remove('drag-over'); moveStatus(S.dragId, col.dataset.status); }
  else if (zone) { e.preventDefault(); zone.classList.remove('over'); addFiles(e.dataTransfer.files); }
  else if (e.dataTransfer && e.dataTransfer.files.length && !t.closest('.rte-area')) e.preventDefault();
});

/* لوحة المفاتيح */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (byId('confirmModal').classList.contains('open')) A.cfCancel();
    else if ($('.modal.open')) closeModal($('.modal.open').id);
    else if (drawerOpen()) closeDrawer();
    else { setSidebar(false); byId('notifWrap').classList.remove('open'); }
    return;
  }
  if (e.key === 'Tab') {
    const layer = $('.modal.open .modal-card') || (drawerOpen() ? byId('drawer') : null);
    if (layer) {
      const f = $$('a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea,[contenteditable=true]', layer).filter(x => x.offsetParent !== null);
      if (f.length) { const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); } }
    }
    return;
  }
  const tag = e.target.tagName, typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target.isContentEditable;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && S.me) { e.preventDefault(); byId('taskSearchInput').focus(); return; }
  if ((e.key === 'Enter' || e.key === ' ') && !typing && e.target.matches && e.target.matches('.card,.note,tr[data-action]')) { e.preventDefault(); e.target.click(); return; }
  if (!typing && !e.ctrlKey && !e.metaKey && !e.altKey && drawerOpen() && D.mode === 'view' && D.id && !$('.modal.open') && ['e','E','ث'].includes(e.key)) { e.preventDefault(); startEdit(); return; }
  if (typing || !S.me || e.ctrlKey || e.metaKey || e.altKey || $('.modal.open') || drawerOpen()) return;
  if (e.key === 'n' || e.key === 'N' || e.key === 'ن') { e.preventDefault(); openDrawer(null); }
  else if (e.key === '/') { e.preventDefault(); byId('taskSearchInput').focus(); }
});

/* شريط REC: توقيت حي */
setInterval(() => {
  if (document.hidden) return; const d = new Date();
  const s = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}:${pad(Math.floor(d.getMilliseconds() / 41.7))}`;
  $$('[data-tc]').forEach(x => { x.textContent = s; });
}, 83);
let rsT = 0; window.addEventListener('resize', () => { clearTimeout(rsT); rsT = setTimeout(() => { if (S.me && S.view === 'calendar') renderCalendar(); }, 200); });

/* خروج تلقائي عند الخمول */
['mousemove','keydown','click','touchstart','scroll'].forEach(ev => document.addEventListener(ev, () => { lastActive = Date.now(); }, {passive: true, capture: true}));
setInterval(() => { if (S.me && Date.now() - lastActive > IDLE_MS) logout('انتهت الجلسة بسبب عدم النشاط. سجّل الدخول من جديد.'); }, 30000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.me) { TODAY = isoDate(new Date()); scheduleRefresh(); } });

/* ==========================================================================
   التشغيل
   ========================================================================== */
async function init() {
  try { document.execCommand('defaultParagraphSeparator', false, 'p'); } catch (e) {}
  const saved = store.get('askon_theme');
  document.documentElement.dataset.theme = (saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
  LANG = store.get('askon_lang') === 'en' ? 'en' : 'ar'; applyLangStatic(); themeIcon(); populateUnitSelects();
  byId('loginForm').addEventListener('submit', doLogin);
  setView('today'); icons();
  const configured = /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(SUPABASE_URL) && SUPABASE_ANON_KEY.length >= 20 && !/PASTE/i.test(SUPABASE_ANON_KEY);
  // demo: a local copy with sample data, for previews. Never touches the real database.
  if (window.ASKON_DEMO && (window.ASKON_DEMO.forced || !configured)) {
    sb = window.ASKON_DEMO.client(); S.demo = true; byId('demoFlag').hidden = false;
    const {data: {session}} = await sb.auth.getSession();
    return startSession(session.user);
  }
  if (!configured) { byId('demoLink').hidden = false; return showLogin('إعدادات الاتصال غير مكتملة. انسخ config.example.js إلى config.js وضع فيه رابط Supabase والمفتاح العام.'); }
  if (!window.supabase) return showLogin('تعذّر تحميل مكتبة Supabase. تحقق من الاتصال بالإنترنت.');
  sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {auth: {persistSession: true, autoRefreshToken: true}});
  try {
    const {data: {session}} = await sb.auth.getSession();
    if (session) await startSession(session.user); else showLogin();
  } catch (e) { showLogin('تعذّر الاتصال بالسيرفر'); }
}
// bridge for the finance module (finance.js): login token and shared UI helpers only
window.AskonOS = {
  token: async () => { try { const {data} = await sb.auth.getSession(); return data && data.session ? data.session.access_token : ''; } catch (e) { return ''; } },
  toast: (m, t) => toast(m, t), icons: () => icons(), esc: s => esc(s), lang: () => LANG, setView: v => setView(v)
};
init();
})();
