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
  DB.clients = [
    { id: uid(), name: 'منظمة شريكة', sector: 'منظمة إنسانية', contact: 'أ. سلمى الحسن — مديرة التواصل', phone: '+963 944 123 456', email: 'salma@example.org', owner_id: ME, notes: 'بيدفعوا على دفعتين. بيحبوا الستايل الهادي.', created_at: ago(24 * 270) },
    { id: uid(), name: 'منظمة كنف', sector: 'منظمة تنموية', contact: 'م. باسل', phone: '+963 933 222 111', owner_id: 'u-nour', created_at: ago(24 * 120) },
    { id: uid(), name: 'مطعم بيت جدي', sector: 'مطعم', contact: 'أبو سامي', phone: '+963 955 000 777', owner_id: 'u-rahaf', created_at: ago(24 * 20) },
    { id: uid(), name: 'آسكون', sector: 'عمل داخلي', internal: true, owner_id: ME, created_at: ago(24 * 400) }
  ];
  function cid(name) { var c = DB.clients.filter(function (x) { return x.name === name; })[0]; return c ? c.id : null; }
  function P(name, client, deadline, status, extra) { var r = { id: uid(), created_at: ago(24 * 15), name: name, client_id: cid(client), deadline: deadline === null ? null : iso(deadline), status: status || 'active', team: [], milestones: [], links: [] }; for (var k in (extra || {})) r[k] = extra[k]; DB.projects.push(r); return r; }
  P('كنف في سوريا', 'منظمة كنف', 12, 'active', { lead_id: 'u-nour', description: 'وثائقي قصير عن مشاريع كنف بالمحافظات + ريل للسوشال.', team: [{ id: 'u-samer', role: 'تصوير' }, { id: 'u-majd', role: 'مونتاج' }],
    milestones: [{ id: 'm1', label: 'الموجز', date: iso(-14), done: true }, { id: 'm2', label: 'التصوير', date: iso(-3), done: true }, { id: 'm3', label: 'أول نسخة للعميل', date: iso(0), done: false }] });
  P('حملة توعية صحية', 'منظمة شريكة', 21, 'active', { lead_id: 'u-rahaf', description: 'حملة توعية بتلات محافظات: ريل ٦٠ ثانية + نسخة مربعة + بوستر.', team: [{ id: 'u-leen', role: 'إنتاج' }],
    links: [{ label: 'الموجز', url: 'https://example.org/brief.pdf' }, { label: 'الهوية البصرية', url: 'https://example.org/brand.zip' }],
    milestones: [{ id: 'm4', label: 'جلسة الاكتشاف', date: iso(3), done: false }, { id: 'm5', label: 'التصوير', date: iso(10), done: false }] });
  P('تقرير الأثر السنوي', 'منظمة شريكة', 15, 'active', { lead_id: ME });
  P('هوية منظمة شريكة', 'منظمة شريكة', 2, 'active', { lead_id: 'u-leen' });
  P('تغطية مؤتمر الشباب', 'منظمة شريكة', -9, 'delivered', { lead_id: 'u-samer', description: '٦ فيديوهات قصيرة و٨٠ صورة.' });
  P('فيديو يوم المتطوع', 'منظمة شريكة', -30, 'done'); P('بروفايل المنظمة', 'منظمة شريكة', -80, 'done');
  P('إعلان المنيو الجديد', 'مطعم بيت جدي', 6, 'active', { lead_id: 'u-rahaf', team: [{ id: 'u-samer', role: 'تصوير' }] });
  P('داخلي', 'آسكون', null, 'active', { lead_id: ME, description: 'أعمال آسكون الداخلية: الموقع، الفيديو التعريفي، منصات التواصل.' });
  function pid(name) { var p = DB.projects.filter(function (x) { return x.name === name; })[0]; return p ? p.id : null; }
  function T(title, project, unit, who, pri, st, due, desc, sop, h, phase, startOff) {
    var r = { id: uid(), created_at: ago(h || 30), title: title, project: project, project_id: pid(project), unit: unit, assignee_id: who[0] || null, assignee_ids: who,
      priority: pri, status: st, due_date: due === null ? null : iso(due), description: desc || '', sop_checklist: sop || [false, false, false, false],
      start_date: due === null ? null : iso(due - (startOff || 0)) };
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
  C(grade, 'u-majd', 'رفعت نسخة مقارنة قبل وبعد. الفرق واضح في البشرة.', [], 2.5);
  C(shot, 'u-leen', 'التصاريح وصلت، بس الموقع التاني بدو موافقة إضافية من المجلس المحلي', [], 5);
  C(shot, 'u-samer', '@لين تمام، منبلش بالموقع الأول ومنأجل التاني ليوم الخميس', ['u-leen'], 4);
  C(brand, 'u-leen', '@كريم الملفات جاهزة، ناقص بس توقيعك على المراجعة النهائية', [ME], 6);
  L(null, 'u-nour', 'created', 'تنسيق النقل والإقامة لفريق التصوير', [], 30);
  L(brand, 'u-leen', 'mention', 'الملفات جاهزة، ناقص بس توقيعك على المراجعة النهائية', [ME], 6);
  L(shot, 'u-leen', 'comment', 'التصاريح وصلت، بس الموقع التاني بدو موافقة إضافية من المجلس المحلي', ['u-samer'], 5);
  L(cut, 'u-majd', 'file', 'hook_v2.mp4', [], 4.5);
  L(shot, 'u-samer', 'mention', 'تمام، منبلش بالموقع الأول ومنأجل التاني ليوم الخميس', ['u-leen'], 4);
  L(grade, 'u-samer', 'mention', 'جربت LUT جديد على مشاهد المخيم، بدنا رأيك قبل ما نعتمده على باقي الفيلم', [ME], 3);
  L(grade, 'u-majd', 'comment', 'رفعت نسخة مقارنة قبل وبعد. الفرق واضح في البشرة.', ['u-samer'], 2.5);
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

  /* v5: وسوم، مراحل، مواعيد بوقت، ومشروع مقترح */
  DB.tags = [['اجتماعات', '#6f55c9'], ['قانوني', '#3a6fd8'], ['تصوير', '#b8862f'], ['تسليم', '#2f8f6a'], ['تسويق', '#c2621f']].map(function (x) { return { id: uid(), name: x[0], color: x[1], created_by: ME }; });
  DB.app_settings = [];
  DB.tasks.forEach(function (t) { t.tags = []; t.created_by = (t.assignee_ids || [])[0] || ME; t.blocked = /الهوية البصرية/.test(t.title); });
  DB.tasks.forEach(function (t) { if (/يوم التصوير/.test(t.title)) { t.all_day = true; t.tags = ['تصوير']; t.location = 'المسيفرة'; } if (/^تسليم/.test(t.title)) t.tags = ['تسليم']; });
  function E(title, day, time, tags, who, loc) { DB.tasks.push({ id: uid(), created_at: ago(2), title: title, project: '', project_id: null, unit: 'operations', assignee_id: who[0], assignee_ids: who, priority: 'medium', status: 'backlog', due_date: iso(day), due_time: time, all_day: false, tags: tags, location: loc || null, description: '', sop_checklist: [false, false, false, false], created_by: ME }); }
  E('اجتماع مع منظمة شريكة على عرض السعر', 0, '10:00', ['اجتماعات'], [ME, 'u-rahaf'], 'المكتب');
  E('موعد مع المحامي بخصوص عقد الشراكة', 3, '12:30', ['قانوني'], [ME], 'مكتب المحامي');
  E('دفع إيجار المكتب', 1, null, [], [ME]);
  E('تصوير إعلان المطعم', 5, '09:00', ['تصوير'], ['u-samer', ME], 'باب توما');
  DB.projects.push({ id: uid(), created_at: ago(5), name: 'باقة تصوير منتجات شهرية', client_id: cid('مطعم بيت جدي'), deadline: null, status: 'proposed', team: [], milestones: [], links: [], proposed_by: 'u-rahaf', description: 'باقة شهرية بسعر ثابت: ٢٠ صورة منتج وريل واحد.' });
  (function () { var pr = DB.projects[0], aid = uid(), v1 = uid(), v2 = uid();
    DB.review_assets = [{ id: aid, project_id: pr.id, title: 'ريل الإطلاق — 9:16', owner_id: 'u-majd', status: 'client', created_by: ME, created_at: ago(30) }];
    DB.review_versions = [{ id: v1, asset_id: aid, n: 1, state: 'archived', shared: false, file_key: null, file_name: 'reel_v1.mp4', duration: 58, created_at: ago(30) }, { id: v2, asset_id: aid, n: 2, state: 'ready', shared: true, file_key: 'y', file_name: 'reel_v2.mp4', duration: 61, orig_key: 'z', orig_size: 734003200, created_at: ago(5) }];
    DB.review_comments = [{ id: uid(), version_id: v2, t: 12.4, body: 'الافتتاحية طويلة شوي', source: 'client', client_name: 'سلمى', resolved: false, created_at: ago(2) }, { id: uid(), version_id: v2, t: 40, body: 'تغيير لون العنوان', source: 'team', author: ME, resolved: true, created_at: ago(3) }];
    DB.review_links = [{ id: uid(), asset_id: aid, token: 'a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6', active: true, allow_download: false, download_after_approve: true, created_at: ago(4) }];
  })();
  (function () { var hp = DB.projects.filter(function (x) { return x.name === 'حملة توعية صحية'; })[0], cp = DB.projects.filter(function (x) { return x.name === 'تغطية مؤتمر الشباب'; })[0];
    function A(pr, title, owner, status, vers, due) { var id = uid(); DB.review_assets.push({ id: id, project_id: pr.id, title: title, owner_id: owner, status: status, created_by: ME, created_at: ago(40), due: due == null ? null : iso(due) });
      for (var i = 1; i <= vers; i++) DB.review_versions.push({ id: uid(), asset_id: id, n: i, state: i < vers ? 'archived' : 'ready', shared: i === vers && status !== 'internal', file_key: i === vers ? 'k' : null, file_name: 'v' + i + '.mp4', duration: 58, created_at: ago(30 - i * 5) });
      if (status === 'approved') DB.review_links.push({ id: uid(), asset_id: id, token: 'b' + id.replace(/[^a-f0-9]/g, '').slice(0, 30).padEnd(30, '0'), active: true, allow_download: false, download_after_approve: true, approved_name: 'سلمى', approved_at: new Date(now - 20 * 3600e3).toISOString(), created_at: ago(30) }); return id; }
    A(hp, 'ريل ٩:١٦ — ٦٠ ث', 'u-leen', 'approved', 3, -1); var sq = A(hp, 'نسخة مربعة 1:1', 'u-leen', 'client', 2, 4); A(hp, 'تيزر ١٥ ث', 'u-samer', 'internal', 1, 6); A(hp, 'بوستر الإطلاق', 'u-majd', 'internal', 0, 8);
    var sv = DB.review_versions.filter(function (v) { return v.asset_id === sq && v.state === 'ready'; })[0];
    [[10, 'الشعار صغير، كبّروه شوي'], [24, 'غيّروا هالمشهد بلقطة الأطفال'], [45, 'النص العربي فيه غلطة']].forEach(function (c) { DB.review_comments.push({ id: uid(), version_id: sv.id, t: c[0], body: c[1], source: 'client', client_name: 'سلمى', resolved: false, created_at: ago(2) }); });
    A(cp, 'فيديو اليوم الأول', 'u-samer', 'approved', 2); A(cp, 'فيديو الختام', 'u-majd', 'approved', 1);
    DB.activity.push({ id: uid(), task_id: null, actor: null, kind: 'client_comment', detail: 'الشعار صغير', targets: [ME], created_at: ago(2), project_id: hp.id, meta: { client_name: 'سلمى', asset: sq, asset_title: 'نسخة مربعة 1:1' } });
  })();
  (function () {
    function pr(n) { return DB.projects.filter(function (x) { return x.name === n; })[0] || {}; }
    var G = [['Sony FX3', 'كاميرا'], ['عدسة 24–70', 'عدسة'], ['Sony V5', 'كاميرا'], ['عدسة 70–200', 'عدسة'], ['DJI Ronin', 'غيمبل'], ['ترايبود', 'حامل'], ['كاميرا 360', 'كاميرا'], ['إضاءة', 'إضاءة']];
    DB.gear = G.map(function (g) { return { id: uid(), name: g[0], kind: g[1], active: true, created_at: ago(500) }; });
    function gid(n) { return DB.gear.filter(function (g) { return g.name === n; })[0].id; }
    var menu = pr('إعلان المنيو الجديد'), heal = pr('حملة توعية صحية'), kanaf = pr('كنف في سوريا');
    DB.shoots = [
      { id: uid(), project_id: menu.id, title: 'تصوير المنيو الجديد', date: iso(0), call_time: '10:00', location: 'مطعم بيت جدي — باب توما', map_url: 'https://maps.google.com/?q=Bab+Touma', contact: 'أبو سامي · 0955 000 777', notes: 'الإضاءة طبيعية قبل 12. اللبس أسود.', crew: [ME, 'u-samer'],
        shots: [{ id: 's1', text: 'لقطة عامة للمطعم من الباب', done: true }, { id: 's2', text: 'الطبق الرئيسي — بطيء 120fps', done: false }, { id: 's3', text: 'الشيف عم يحضّر — يدين قريبة', done: false }, { id: 's4', text: 'ضحكة الزبائن عالطاولة', done: false }], created_by: ME, created_at: ago(30) },
      { id: uid(), project_id: heal.id, title: 'تصوير حملة التوعية — اليوم الأول', date: iso(3), call_time: '08:30', location: 'مستوصف المزة', contact: 'د. ريم', notes: '', crew: ['u-samer', 'u-leen', 'u-majd'], shots: [], created_by: ME, created_at: ago(20) },
      { id: uid(), project_id: kanaf.id, title: 'مقابلات كنف — حمص', date: iso(7), call_time: '09:00', location: 'حمص — مركز كنف', contact: '', notes: '', crew: ['u-samer'], shots: [], created_by: ME, created_at: ago(10) }
    ];
    DB.contracts = []; DB.contract_templates = [];
    (function () { var cl = function (p) { return p.client_id || null; }, cn = function (p) { var c = DB.clients.filter(function (x) { return x.id === p.client_id; })[0]; return c ? c.name : ''; };
      function I(p, kind, status, seq, items, issue, due, cur, rate) { var doc = { to: { name: cn(p), contact: '', addr: '' }, project: p.name || '', ref: '', po: '', items: items, cur: cur || 'USD', rate: rate || 0, discount: 0, notes: '', payNote: '' }, t = items.reduce(function (a, x) { return a + x.q * x.p; }, 0), id = uid();
        DB.invoices.push({ id: id, seq: seq, kind: kind, status: status, client_id: cl(p), project_id: p.id || null, to_name: cn(p), doc: doc, currency: cur || 'USD', total: t, issue_date: issue == null ? null : iso(issue), due_date: due == null ? null : iso(due), created_at: ago(20 - (seq || 9)) }); return id; }
      DB.invoices = []; DB.invoice_payments = [];
      I(menu, 'deposit', 'issued', 1, [{ d: 'الدفعة المقدمة 50% — إعلان المنيو الجديد', q: 1, p: 800 }], -10, -3, 'USD', 14000);
      var b = I(heal, 'milestone', 'issued', 2, [{ d: 'الدفعة المرحلية — اعتماد المسودات', q: 1, p: 1200 }], -6, 2);
      var c = I(heal, 'change', 'issued', 3, [{ d: 'تعديل إضافي على النسخة المربعة', q: 2, p: 150 }], -4, 3);
      I(menu, 'final', 'draft', null, [{ d: 'الدفعة الختامية 50% — إعلان المنيو الجديد', q: 1, p: 800 }], null, null, 'USD', 14000);
      DB.invoice_payments.push({ id: uid(), invoice_id: b, seq: 1, amount: 500, currency: 'USD', amount_inv: 500, method: 'shamcash', paid_on: iso(-2), ref: 'SC-77812', created_at: ago(2) }, { id: uid(), invoice_id: c, seq: 2, amount: 4200000, currency: 'SYP', rate: 14000, amount_inv: 300, method: 'cash', paid_on: iso(-1), created_at: ago(1) });
    })();
    DB.shoot_templates = [['معرض', 'store', [['لقطة تأسيسية للمكان من الخارج', 'Establishing', 'ثابتة'], ['مدخل المعرض — لقطة عامة', 'WS عامة', 'مشي بالرونين'], ['الزوار بين الأجنحة', 'MS متوسطة', 'Tracking'], ['تفاصيل المنتجات', 'Detail / Insert', 'Slider'], ['مقابلة مع المنظّم', 'Interview A-cam', 'ثابتة']]],
      ['مقابلة', 'mic', [['الضيف واسع مع المكان', 'Interview A-cam', 'ثابتة'], ['قريبة على الضيف', 'Interview B-cam', 'ثابتة'], ['الضيف أثناء المشي', 'MS متوسطة', 'مشي بالرونين'], ['Room tone 30 ثانية', 'WS عامة', 'ثابتة']]]]
      .map(function (t) { return { id: uid(), name: t[0], icon: t[1], shots: t[2].map(function (x, i) { return { id: 't' + i, text: x[0], size: x[1], move: x[2], speed: 'عادي', prio: 'must', angle: 'مستوى العين' }; }), cam: {}, created_by: ME, created_at: ago(30) }; });
    Object.assign(DB.shoots[0], { status: 'ready', cam: { orient: '16:9 أفقي', res: '4K UHD 3840', codec: 'XAVC S 4:2:2 10bit', fps: '25', shutter: 'حسب قاعدة 180°', iso: 'Base 800', profile: 'S-Cinetone', wb: '5600K نهار', stab: 'مطفي (مع الرونين/التريبود)', focus: 'AF-C تتبّع وجه/عين', audio: 'مايك خارجي XLR', note: 'الطعام بالسلو موشن 120، الباقي 25.' },
      crew_roles: [{ u: ME, role: 'مخرج', at: '09:30' }, { u: 'u-samer', role: 'مصور A', phone: '0944 123 456' }, { u: 'u-leen', role: 'مسؤول الملفات DIT' }, { name: 'رامي (فريلانس)', role: 'إضاءة', phone: '0933 222 111' }],
      site: { phone: '0955 000 777', power: 'yes', parking: 'قدام الباب الخلفي', reps: 'أبو سامي (صاحب المطعم)' } });
    DB.shoots[0].shots = DB.shoots[0].shots.map((x, i) => ({ ...x, size: ['Establishing', 'ECU قريبة جداً', 'MCU متوسطة قريبة', 'CU قريبة'][i] || '', move: ['Push in', 'Slider', 'بالإيد', 'بالإيد'][i] || '', speed: i === 1 ? 'سلو موشن 120' : 'عادي', angle: 'مستوى العين', prio: i === 3 ? 'nice' : 'must', body: 'Sony FX3', lens: i === 1 ? '70–200' : '24–70', ovr: i === 1 ? { fps: '120' } : {} }));
    DB.gear_bookings = [];
    [['Sony FX3', 0], ['عدسة 24–70', 0], ['DJI Ronin', 0], ['إضاءة', 0], ['Sony V5', 1], ['عدسة 70–200', 1], ['ترايبود', 1], ['Sony FX3', 2]].forEach(function (x) { var sh = DB.shoots[x[1]]; DB.gear_bookings.push({ id: uid(), gear_id: gid(x[0]), shoot_id: sh.id, project_id: sh.project_id, date_from: sh.date, date_to: sh.date, holder: sh.crew[0], note: sh.title, created_by: ME, created_at: ago(5) }); });
    DB.gear_bookings.push({ id: uid(), gear_id: gid('كاميرا 360'), shoot_id: null, project_id: null, date_from: iso(1), date_to: iso(2), holder: 'u-samer', note: 'تجربة لقطات 360 للمكتب', created_by: ME, created_at: ago(3) });
    var cs = DB.clients.filter(function (c) { return c.name === 'منظمة شريكة'; })[0], cr = DB.clients.filter(function (c) { return c.name === 'مطعم بيت جدي'; })[0], ck = DB.clients.filter(function (c) { return c.internal; })[0];
    DB.content_items = [
      { id: uid(), client_id: cs.id, date: iso(0), platform: 'instagram', kind: 'reel', title: 'ريل إطلاق الحملة', status: 'approved', owner_id: 'u-leen', created_at: ago(40) },
      { id: uid(), client_id: cs.id, date: iso(2), platform: 'facebook', kind: 'post', title: 'بوست معلومة صحية #1', status: 'ready', owner_id: 'u-majd', created_at: ago(40) },
      { id: uid(), client_id: cs.id, date: iso(5), platform: 'instagram', kind: 'carousel', title: 'كاروسيل نصائح الشتاء', status: 'making', owner_id: 'u-majd', created_at: ago(40) },
      { id: uid(), client_id: cr.id, date: iso(1), platform: 'instagram', kind: 'reel', title: 'ريل الطبق الجديد', status: 'making', owner_id: 'u-rahaf', created_at: ago(40) },
      { id: uid(), client_id: cr.id, date: iso(4), platform: 'tiktok', kind: 'video', title: 'كواليس المطبخ', status: 'planned', owner_id: 'u-samer', created_at: ago(40) },
      { id: uid(), client_id: ck.id, date: iso(-2), platform: 'instagram', kind: 'reel', title: 'ريل آسكون التعريفي', status: 'published', owner_id: ME, link: 'https://instagram.com/askon', created_at: ago(60) },
      { id: uid(), client_id: ck.id, date: iso(9), platform: 'linkedin', kind: 'post', title: 'إعلان خدمة الإدارة الشهرية', status: 'planned', owner_id: ME, created_at: ago(5) }
    ];
    DB.quotes = [
      { id: uid(), seq: 12, client_id: cr.id, title: 'باقة تصوير منتجات شهرية', items: [{ d: 'جلسة تصوير منتجات (20 صورة)', q: 1, p: 250 }, { d: 'ريل قصير مع مونتاج', q: 2, p: 150 }, { d: 'إدارة صفحة انستغرام — شهر', q: 1, p: 200 }], currency: 'USD', discount: 50, status: 'sent', valid_until: iso(10), notes: 'الدفع 50% مقدّم و50% عند التسليم.', created_by: ME, created_at: ago(48) },
      { id: uid(), seq: 11, client_id: cs.id, title: 'حملة توعية صحية', items: [{ d: 'ريل 60 ثانية', q: 1, p: 900 }, { d: 'نسخة مربعة', q: 1, p: 200 }, { d: 'بوستر', q: 1, p: 150 }], currency: 'USD', discount: 0, status: 'accepted', project_id: heal.id, created_by: ME, created_at: ago(400) }
    ];
    DB.quotes.unshift({ id: uid(), seq: 13, client_id: null, to_name: 'مطعم الياسمين', to_contact: 'أبو خالد · 0944 111 222', title: 'فيديو افتتاح الفرع الجديد', items: [{ d: 'يوم تصوير افتتاح', q: 1, p: 400 }, { d: 'فيديو 90 ثانية مع مونتاج', q: 1, p: 350 }], currency: 'USD', discount: 50, status: 'sent', valid_until: iso(10), created_by: ME, created_at: ago(1), doc: { mode: 'full', challenges: ['الفرع الجديد بحي ما بيعرف المطعم، والجمهور هناك أصغر عمراً.', ''] } });
    DB.client_links = []; DB.brand_assets = window.__demoBrand ? Object.keys(window.__demoBrand).map(k => ({ key: k, data: window.__demoBrand[k] })) : [];
    heal.pay_due = iso(4); heal.pay_note = 'الدفعة الثانية 50% عند التسليم';
  })();
  DB.tasks.forEach(function (t, i) { if (t.due_time) t.remind_before = 30; });
  DB.notes.forEach(function (n, i) { n.created_by = ['u-leen', 'u-nour', 'u-rahaf', 'u-samer', 'u-leen', 'u-rahaf'][i] || ME; });

  var blobs = {};
  function clone(x) { return JSON.parse(JSON.stringify(x)); }
  function trig(t, r) {
    var yr = function (v) { return String(v || '').slice(0, 4); }, mx = function (list, k, y) { return list.filter(function (x) { return x !== r && x.seq && yr(x[k]) === y; }).reduce(function (m, x) { return Math.max(m, x.seq); }, 0) + 1; };
    if (t === 'invoices') { if (!r.status || r.status === 'draft') { r.seq = null; return; } if (!r.seq) { r.issue_date = r.issue_date || new Date().toISOString().slice(0, 10); r.seq = mx(DB.invoices, 'issue_date', yr(r.issue_date)); } }
    if (t === 'invoice_payments') { r.paid_on = r.paid_on || new Date().toISOString().slice(0, 10); r.seq = mx(DB.invoice_payments, 'paid_on', yr(r.paid_on)); }
  }
  function Query(table) { this.t = table; this.op = 'select'; this.f = []; this.ord = null; this.lim = null; this.one = false; this.p = null; }
  Query.prototype.select = function () { return this; };
  Query.prototype.insert = function (rows) { this.op = 'insert'; this.p = Array.isArray(rows) ? rows : [rows]; return this; };
  Query.prototype.update = function (row) { this.op = 'update'; this.p = row; return this; };
  Query.prototype['delete'] = function () { this.op = 'delete'; return this; };
  Query.prototype.upsert = function (row) { this.op = 'upsert'; this.p = row; return this; };
  Query.prototype.eq = function (c, v) { this.f.push([c, v]); return this; };
  Query.prototype['in'] = function (c, v) { this.f.push([c, v, 'in']); return this; };
  Query.prototype.order = function (c, o) { this.ord = [c, o && o.ascending === false ? -1 : 1]; return this; };
  Query.prototype.limit = function (n) { this.lim = n; return this; };
  Query.prototype.maybeSingle = function () { this.one = true; return this; };
  Query.prototype.then = function (res, rej) { var self = this; return new Promise(function (r) { setTimeout(function () { r(self.run()); }, 60); }).then(res, rej); };
  Query.prototype.run = function () {
    var db = DB[this.t] || (DB[this.t] = []), f = this.f, match = function (r) { return f.every(function (x) { return x[2] === 'in' ? x[1].indexOf(r[x[0]]) >= 0 : r[x[0]] === x[1]; }); }, out;
    if (this.op === 'insert') {
      out = this.p.map(function (row) {
        var r = Object.assign({ id: uid(), created_at: new Date().toISOString() }, clone(row));
        if (this.t === 'notes') { if (r.pinned === undefined) r.pinned = false; if (!r.reactions) r.reactions = {}; }
        db.unshift(r); trig(this.t, r); return clone(r);
      }, this);
      return { data: out, error: null };
    }
    if (this.op === 'upsert') { var row = clone(this.p), k = row.key ? 'key' : 'id', ex = db.filter(function (r) { return r[k] === row[k]; })[0]; if (ex) Object.assign(ex, row); else db.push(row); return { data: [clone(ex || row)], error: null }; }
    if (this.op === 'update') { var p = this.p, tt = this.t; out = db.filter(match).map(function (r) { Object.assign(r, clone(p)); trig(tt, r); return clone(r); }); return { data: out, error: null }; }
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
      rpc: function () { return Promise.resolve({ data: null, error: null }); },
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
const BOARDS = [['studio','اليوم','sun'],['projects','العملاء والمشاريع','building-2'],['production','الإنتاج والمعدات','clapperboard'],['content','تقويم المحتوى','layout-grid'],['ideas','الأفكار','lightbulb'],['agenda','الأجندة','calendar-days']];
const LEVELS = {none:'ممنوع', view:'مشاهدة', edit:'عمل وتعديل'};
const PRESETS = {
  full:{label:'وصول كامل', access:{studio:'edit',projects:'edit',ideas:'edit',agenda:'edit'}},
  exec:{label:'منفّذ', access:{studio:'edit',projects:'view',ideas:'edit',agenda:'edit'}},
  viewer:{label:'مشاهد فقط', access:{studio:'view',projects:'view',ideas:'view',agenda:'view'}},
  none:{label:'بدون وصول', access:{studio:'none',projects:'none',ideas:'none',agenda:'none'}}
};
/* المفاتيح القديمة قبل التحديث → الجديدة */
const OLD_KEYS = {studio:['today'], projects:['projects','board','table'], production:['projects'], content:['projects'], ideas:['notes'], agenda:['calendar']};
const TAG_COLORS = ['#AD2074','#6f55c9','#3a6fd8','#1f8f8a','#2f8f6a','#b8862f','#c2621f','#c2264f'];
const PRI = {urgent:'عاجل جدًا',high:'مرتفع',medium:'متوسط',low:'عادي'};
const STATUS = {backlog:'جديدة',in_progress:'قيد التنفيذ',review:'مراجعة الجودة',completed:'مكتملة'};
const NOTE_COLORS = ['note-yellow','note-pink','note-blue','note-green','note-purple','note-orange','note-fuchsia','note-gold'];
const NOTE_PICK = ['note-yellow','note-pink','note-blue','note-green','note-purple','note-orange'];
const STICKERS = ['💡','🎬','📸','🎯','🔥','⭐','❤️','🚀','🎨','✅','⚡','🎤'];
const REACTS = ['👍','❤️','🔥','💡','👏'];
const VIEW_TITLES = {studio:'اليوم',production:'الإنتاج',content:'المحتوى',projects:'العملاء',deliveries:'التسليمات',ideas:'الأفكار',quotes:'عروض الأسعار',contracts:'العقود',invoices:'الفواتير',agenda:'الأجندة',admin:'الإدارة',finance:'المالية'};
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

function toast(msg, type, act) {
  msg = tr(msg);
  const c = byId('toasts'), t = document.createElement('div');
  t.className = 'toast' + (type ? ' ' + type : ''); t.textContent = msg;
  if (act && act.action) { const b = document.createElement('button'); b.type = 'button'; b.className = 'toast-act'; b.dataset.action = act.action; b.textContent = act.label; b.addEventListener('click', () => { t.classList.remove('in'); setTimeout(() => t.remove(), 200); }); t.appendChild(b); }
  c.appendChild(t);
  requestAnimationFrame(() => t.classList.add('in'));
  setTimeout(() => { t.classList.remove('in'); setTimeout(() => t.remove(), 320); }, act ? 6000 : 3800);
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
const S = {dlvScope:'all', dlvClient:'', dlvOwner:'', dlvAll:false, gear:[], shoots:[], bookings:[], quotes:[], cLinks:[], content:[], prodTab:'shoots', cliTab:'projects', contentClient:'', contentMonth:'',
  team:[], tasks:[], notes:[], attachments:[], attOn:true, v3t:true, v3n:true, noteFilter:'all',
  projects:[], comments:[], activity:[], v4:false, seenAt:0, projKey:null, projFilter:'active', cliQ:'', clientKey:null,
  view:'studio', me:null, tags:[], v5:false, ideaSel:null, ideaSort:'hot', ideaUnit:'ALL', agWho:'me', agWeek:0, agTag:'', adminTab:'approvals', projStatus:'active', filters:{search:'',unit:'ALL',assignee:'ALL',priority:'ALL'},
  cal:new Date(new Date().getFullYear(), new Date().getMonth(), 1), calDay:new Date().getDate(), dragId:null
};
const D = {id:null, dirty:false, pending:[], editor:null, mode:'edit', assignees:[]};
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
    projectId:r.project_id?safeId(r.project_id):'', startDate:isDateStr(r.start_date)?String(r.start_date).slice(0,10):'',
    startTime:/^\d{2}:\d{2}/.test(r.start_time||'')?String(r.start_time).slice(0,5):'', dueTime:/^\d{2}:\d{2}/.test(r.due_time||'')?String(r.due_time).slice(0,5):'', allDay:r.all_day===true,
    location:String(r.location||'').slice(0,160), tags:Array.isArray(r.tags)?r.tags.map(x=>String(x).slice(0,40)).filter(Boolean).slice(0,12):[], blocked:r.blocked===true, createdBy:r.created_by?safeId(r.created_by):'', remindBefore:Number.isInteger(r.remind_before)?r.remind_before:null
  };
};
function cleanReactions(o) {
  const out = {}; if (o && typeof o === 'object') for (const e of REACTS) { const a = o[e]; if (Array.isArray(a)) { const ids = [...new Set(a.map(safeId).filter(Boolean))].slice(0, 50); if (ids.length) out[e] = ids; } }
  return out;
}
const fromNote = r => ({id:safeId(r.id), title:String(r.title||'بدون عنوان').slice(0,200), content:String(r.content||'').slice(0,60000), color:NOTE_COLORS.includes(r.color)?r.color:'note-yellow', unit:UNITS[r.unit]?r.unit:'strategy',
  pinned:r.pinned===true, sticker:STICKERS.includes(r.sticker)?r.sticker:'', reactions:cleanReactions(r.reactions), createdBy:r.created_by?safeId(r.created_by):'', createdAt:String(r.created_at||'')});
const fromAtt = r => ({id:safeId(r.id), taskId:safeId(r.task_id), name:String(r.name||'ملف').slice(0,160), path:String(r.path||''), size:+r.size||0, mime:String(r.mime||''), by:r.uploaded_by?safeId(r.uploaded_by):''});

const fromProject = r => ({id:safeId(r.id), name:String(r.name||'').slice(0,120), deadline:isDateStr(r.deadline)?String(r.deadline).slice(0,10):'', status:['proposed','active','delivered','done','rejected'].includes(r.status)?r.status:(r.status==='archived'?'done':'active'), createdAt:String(r.created_at||''),
  proposedBy:r.proposed_by?safeId(r.proposed_by):'', reviewNote:String(r.review_note||'').slice(0,400), ideaId:r.idea_id?safeId(r.idea_id):'', description:String(r.description||'').slice(0,2000), clientId:r.client_id?safeId(r.client_id):'', client:'',
  leadId:r.lead_id?safeId(r.lead_id):'', payDue:isDateStr(r.pay_due)?String(r.pay_due).slice(0,10):'', payNote:String(r.pay_note||'').slice(0,300), team:(Array.isArray(r.team)?r.team:[]).filter(x=>x&&x.id).map(x=>({id:safeId(x.id), role:String(x.role||'').slice(0,40)})).slice(0,20),
  milestones:(Array.isArray(r.milestones)?r.milestones:[]).filter(x=>x&&x.label).map(x=>({id:String(x.id||Math.random().toString(36).slice(2,9)).replace(/[^\w-]/g,'').slice(0,20), label:String(x.label).slice(0,60), date:isDateStr(x.date)?String(x.date).slice(0,10):'', done:x.done===true})).slice(0,20),
  links:(Array.isArray(r.links)?r.links:[]).filter(x=>x&&/^https?:\/\//i.test(String(x.url||''))).map(x=>({label:String(x.label||x.url).slice(0,60), url:String(x.url).slice(0,500)})).slice(0,12)});
const fromComment = r => ({id:safeId(r.id), taskId:r.task_id?safeId(r.task_id):'', noteId:r.note_id?safeId(r.note_id):'', author:safeId(r.author), body:String(r.body||'').slice(0,2000), mentions:Array.isArray(r.mentions)?r.mentions.map(safeId):[], at:String(r.created_at||'')});
const fromAct = r => ({id:safeId(r.id), taskId:r.task_id?safeId(r.task_id):'', actor:safeId(r.actor), kind:String(r.kind||''), detail:String(r.detail||'').slice(0,300), targets:Array.isArray(r.targets)?r.targets.map(safeId):[], at:String(r.created_at||''), projectId:r.project_id?safeId(r.project_id):'', noteId:r.note_id?safeId(r.note_id):'', meta:r.meta&&typeof r.meta==='object'?r.meta:null});
const me = () => S.team.find(m => m.id === S.me);
const isAdmin = () => !!(me() && me().isAdmin);
/* مستوى وصول العضو الحالي للوحة: none | view | edit. access غير موجود = النظام القديم (وصول كامل) */
function level(v) {
  const m = me(); if (!m) return 'none'; if (m.isAdmin) return 'edit'; if (!m.active) return 'none';
  if (v === 'finance') return 'edit';
  if (v === 'admin') return 'none';
  if (v === 'deliveries') v = 'projects'; /* نفس بيانات المشاريع ونفس صلاحيتها */
  if (!m.access) return 'edit';
  if (LEVELS[m.access[v]]) return m.access[v];
  const old = (OLD_KEYS[v] || []).map(k => m.access[k]).filter(x => LEVELS[x]);
  return old.includes('edit') ? 'edit' : old.includes('view') ? 'view' : 'none';
}
const canSee = v => level(v) !== 'none';
const firstView = () => (BOARDS.find(b => canSee(b[0])) || ['studio'])[0];
const mem = id => S.team.find(m => m.id === id);
const isLate = t => t.status !== 'completed' && t.dueDate && t.dueDate < TODAY;
const isUrgentOrLate = t => t.status !== 'completed' && (t.priority === 'urgent' || (t.dueDate && t.dueDate <= TODAY));

/* ==========================================================================
   المصادقة
   ========================================================================== */
function setLoginError(m) { byId('loginError').textContent = m ? tr(m) : ''; }
function showLogin(msg) {
  document.body.classList.add('auth-pending'); byId('loginOverlay').classList.add('show');
  byId('mfaForm').hidden = true; byId('loginForm').hidden = false;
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
/* --- التحقق بخطوتين (تطبيق مصادقة) ---
   الحماية الفعلية بقاعدة البيانات (askon_mfa_ok): من فعّلها لا تُفتح بياناته بكلمة المرور وحدها. */
let mfaFactor = null, mfaEnroll = null;
const mfaCodeOk = c => /^\d{6}$/.test(c);
const mfaDigits = v => String(v || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, '');
function mfaErrorText(m) {
  if (/invalid|expired|incorrect/i.test(m || '')) return 'الرمز غير صحيح أو انتهت صلاحيته';
  if (/rate limit|too many/i.test(m || '')) return 'محاولات كثيرة. انتظر قليلاً ثم أعد المحاولة';
  return 'تعذّر التحقق. حاول مرة أخرى';
}
async function mfaNeeded() {
  if (S.demo) return false;
  const {data, error} = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
  if (error) throw error;
  return data.nextLevel === 'aal2' && data.currentLevel !== 'aal2';
}
async function showMfa() {
  const {data, error} = await sb.auth.mfa.listFactors();
  mfaFactor = !error && data.totp && data.totp[0] ? data.totp[0].id : null;
  if (!mfaFactor) { try { await sb.auth.signOut(); } catch (e) {} return showLogin('تعذّر التحقق. حاول مرة أخرى'); }
  document.body.classList.add('auth-pending'); byId('loginOverlay').classList.add('show');
  byId('loginForm').hidden = true; byId('mfaForm').hidden = false;
  byId('mfaCode').value = ''; byId('mfaError').textContent = ''; byId('mfaCode').focus();
}
async function doMfa(e) {
  e.preventDefault();
  const code = mfaDigits(byId('mfaCode').value), err = m => { byId('mfaError').textContent = m ? tr(m) : ''; };
  if (!mfaCodeOk(code)) return err('أدخل الرمز المكوّن من 6 أرقام');
  const btn = byId('mfaBtn'); btn.disabled = true; err('');
  try {
    const {error} = await sb.auth.mfa.challengeAndVerify({factorId: mfaFactor, code});
    if (error) { byId('mfaCode').value = ''; byId('mfaCode').focus(); return err(mfaErrorText(error.message)); }
    const {data: {user}} = await sb.auth.getUser();
    await startSession(user);
  } catch (x) { err('تعذّر التحقق. حاول مرة أخرى'); }
  finally { btn.disabled = false; }
}
async function mfaOpen() {
  if (S.demo) { toast('غير متاح في النسخة التجريبية'); return; }
  const {data, error} = await sb.auth.mfa.listFactors();
  if (error) { toast('تعذّر التحقق. حاول مرة أخرى', 'err'); return; }
  const on = data.totp && data.totp[0];
  if (on) {
    mfaFactor = on.id; mfaEnroll = null;
    byId('mfaBox').innerHTML = `<p><b>${esc(tr('التحقق بخطوتين مفعّل على حسابك'))}</b></p><p class="muted small">${esc(tr('يُطلب رمز من هاتفك عند كل تسجيل دخول. لا تعطّله إلا إذا أردت نقله إلى هاتف جديد.'))}</p>`;
    byId('mfaFoot').innerHTML = `<button type="button" class="btn btn-ghost" data-action="closeMfa">${esc(tr('إغلاق'))}</button><button type="button" class="btn btn-danger" data-action="mfaOff">${esc(tr('إيقاف'))}</button>`;
    return openModal('mfaModal');
  }
  /* محاولات تفعيل سابقة لم تكتمل */
  for (const f of (data.all || []).filter(f => f.status !== 'verified')) { try { await sb.auth.mfa.unenroll({factorId: f.id}); } catch (e) {} }
  const r = await sb.auth.mfa.enroll({factorType: 'totp', issuer: 'AskON OS', friendlyName: 'AskON OS'});
  if (r.error) { toast('تعذّر بدء التفعيل. حاول مرة أخرى', 'err'); return; }
  mfaEnroll = r.data;
  byId('mfaBox').innerHTML = `<p>${esc(tr('1. افتح تطبيق مصادقة على هاتفك، مثل Google Authenticator، وامسح هذا الرمز:'))}</p>
    <div class="mfa-qr"><img alt="QR" id="mfaQr"></div>
    <p class="muted small">${esc(tr('أو أدخل هذا المفتاح يدوياً في التطبيق:'))}</p><p class="mfa-key ltr">${esc(r.data.totp.secret)}</p>
    <label class="field"><span>${esc(tr('2. أدخل الرمز الظاهر في التطبيق'))}</span><input type="text" id="mfaNew" class="input mfa-code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" dir="ltr"></label>
    <p class="muted small">${esc(tr('احتفظ بالمفتاح في مكان آمن. إذا فقدت هاتفك تحتاجه لإضافة الحساب إلى هاتف جديد.'))}</p>`;
  /* المكتبة ترجع SVG غير مرمّز داخل data: فنرمّزه لتقبله كل المتصفحات */
  byId('mfaQr').src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(String(r.data.totp.qr_code).replace(/^data:image\/svg\+xml;[^,]*,/, ''));
  byId('mfaFoot').innerHTML = `<button type="button" class="btn btn-primary" data-action="mfaConfirm">${esc(tr('تفعيل'))}</button><button type="button" class="btn btn-ghost" data-action="closeMfa">${esc(tr('إلغاء'))}</button>`;
  openModal('mfaModal');
}
async function mfaConfirm() {
  if (!mfaEnroll) return;
  const code = mfaDigits(byId('mfaNew').value);
  if (!mfaCodeOk(code)) { toast('أدخل الرمز المكوّن من 6 أرقام', 'err'); return; }
  const {error} = await sb.auth.mfa.challengeAndVerify({factorId: mfaEnroll.id, code});
  if (error) { toast(mfaErrorText(error.message), 'err'); return; }
  mfaEnroll = null; closeModal('mfaModal'); byId('mfaBox').innerHTML = ''; toast('تم تفعيل التحقق بخطوتين', 'ok');
}
function closeMfa() {
  closeModal('mfaModal'); byId('mfaBox').innerHTML = '';
  if (mfaEnroll) { const id = mfaEnroll.id; mfaEnroll = null; sb.auth.mfa.unenroll({factorId: id}).catch(() => {}); }
}
function mfaOff() {
  confirmBox('إيقاف التحقق بخطوتين', 'ستكفي كلمة المرور وحدها لدخول حسابك. هل تريد المتابعة؟', async () => {
    const {error} = await sb.auth.mfa.unenroll({factorId: mfaFactor});
    if (error) { toast('تعذّر الإيقاف. حاول مرة أخرى', 'err'); return; }
    try { await sb.auth.refreshSession(); } catch (e) {}
    closeModal('mfaModal'); toast('تم إيقاف التحقق بخطوتين');
  }, 'إيقاف');
}
async function startSession(user) {
  try {
    if (await mfaNeeded()) return showMfa();
    renderSkeleton(); hideLogin();
    let {data:prof, error} = await sb.from('profiles').select('*').eq('id', user.id).maybeSingle();
    if (error) throw error;
    if (!prof) {
      const ins = await sb.from('profiles').insert({id:user.id, name:(user.email||'عضو').split('@')[0], role:'', unit:'operations', is_admin:false}).select().maybeSingle();
      /* الحساب الجديد يبدأ موقوفاً حتى يفعّله المدير من صفحة الأعضاء */
      if (ins.error || !ins.data || ins.data.active === false) { await sb.auth.signOut(); return showLogin('حسابك غير مفعّل بعد. تواصل مع المدير.'); }
    }
    if (prof && prof.active === false) { await sb.auth.signOut(); return showLogin('حسابك موقوف. تواصل مع المدير.'); }
    S.me = user.id; initSeen();
    await loadAll();
    applyRole(); populateAssignees(); renderAll(); subscribeRealtime();
    registerSW(); ensureCronLink(); setTimeout(() => { const u = new URLSearchParams(location.search); if (u.get('view') && (BOARDS.some(b => b[0] === u.get('view')) || ['agenda','finance','quotes','ideas','contracts','invoices','deliveries'].includes(u.get('view')))) setView(u.get('view')); if (u.get('new')) A.newAny && A.newAny(); if (u.get('view') || u.get('new')) { u.delete('view'); u.delete('new'); history.replaceState(null, '', location.pathname + (u.toString() ? '?' + u : '') + location.hash); } handleHash(); checkReminders(); }, 300);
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
  $$('.nav-item[data-view]').forEach(n => { const v = n.dataset.view; if (v === 'finance') return; n.hidden = ['admin', 'quotes', 'contracts', 'invoices'].includes(v) ? !isAdmin() : !canSee(v); });
  const none = m && !m.isAdmin && !BOARDS.some(b => canSee(b[0]));
  document.body.classList.toggle('no-access', !!none);
  if (m && !none && S.view !== 'finance' && (S.view === 'admin' ? !isAdmin() : !canSee(S.view))) setView(firstView());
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
  S.cCount = new Map(); S.comments.forEach(c => { const k = c.taskId || 'n:' + c.noteId; S.cCount.set(k, (S.cCount.get(k) || 0) + 1); });
  try {
    const tg = await sb.from('tags').select('*').order('name', {ascending: true});
    if (tg.error) throw tg.error;
    S.tags = tg.data.map(r => ({id: safeId(r.id), name: String(r.name || '').slice(0, 40), color: /^#[0-9a-f]{6}$/i.test(r.color) ? r.color : '#AD2074', by: r.created_by ? safeId(r.created_by) : ''}));
    S.v5 = true;
  } catch (e) { S.tags = []; S.v5 = false; }
  await loadV6(); await loadV9();
}
async function refresh() {
  try { await loadAll(); applyRole(); populateAssignees(); renderAll(); refreshDrawerExtras(); }
  catch (e) { toast('تعذّرت المزامنة مع الخادم', 'err'); }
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
  } catch (e) { toast('تعذّر الاتصال بالخادم', 'err'); return null; }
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
function renderSkeleton() { const b = byId('studioBox'); if (b && !b.innerHTML) b.innerHTML = '<div class="skel"></div><div class="skel"></div>'; }
function populateUnitSelects() {
  const opts = Object.keys(UNITS).map(k => `<option value="${k}">${esc(uName(k))}</option>`).join('');
  ['mUnit'].forEach(id => { const el = byId(id); if (!el) return; const v = el.value; el.innerHTML = opts; if (v) el.value = v; });
}
function populateAssignees() {
  populateUnitSelects(); populateProjects();
}
function renderAll() {
  renderKpis(); renderNotifs(); populateProjects(); renderCurrent();
  icons();
}
/* بس الشاشة المفتوحة بتنرسم — الباقي بينرسم لما تنفتح */
function renderCurrent() {
  if (!S.me) return;
  const v = S.view;
  if (v === 'studio') renderStudio(); else if (v === 'projects') renderProjects(); else if (v === 'ideas') renderIdeas();
  else if (v === 'agenda') renderAgenda(); else if (v === 'admin') renderAdmin();
  else if (v === 'production') renderProduction(); else if (v === 'content') renderContent(); else if (v === 'deliveries') renderDeliveries(); else if (v === 'quotes') renderQuotes(); else if (v === 'contracts') renderContracts(); else if (v === 'invoices') renderInvoices();
}
function renderKpis() {
  const nf = byId('navFinance'); $$('.nav-fin').forEach(x => { x.hidden = !nf || nf.hidden; });
  const set = (id, n) => { const el = byId(id); if (el) { el.textContent = n; el.hidden = !n; } };
  set('badgeStudio', myAlerts().length);
  $$('.badge-dlv').forEach(el => { const n = canSee('deliveries') ? dlvMine().length : 0; el.textContent = n; el.hidden = !n; });
  set('badgeAdmin', isAdmin() ? S.projects.filter(p => p.status === 'proposed').length : 0);
  set('badgeIdeas', S.notes.filter(n => n.createdAt && new Date(n.createdAt).getTime() > S.seenAt && n.createdBy !== S.me).length);
}
function renderNotifs() {
  const list = S.tasks.filter(isUrgentOrLate).sort((a, b) => (a.dueDate || '9') < (b.dueDate || '9') ? -1 : 1), al = myAlerts().slice(0, 12);
  byId('notifBadge').textContent = list.length + al.length; byId('notifBadge').hidden = !(list.length + al.length);
  const alh = al.map(a => { const t = S.tasks.find(x => x.id === a.taskId);
    if (a.kind === 'contract' && a.meta && a.meta.contract) return `<button class="notif-item hit" data-action="ctOpen" data-id="${esc(a.meta.contract)}"><i data-lucide="file-signature"></i><span><b>${esc(a.detail.slice(0, 120))}</b><small>${esc(agoText(a.at))}</small></span></button>`;
    if (a.kind === 'shoot' && a.meta && a.meta.shoot) return `<button class="notif-item hit" data-action="openShoot" data-id="${esc(a.meta.shoot)}"><i data-lucide="${a.meta.what === 'gear' ? 'alert-triangle' : a.meta.what === 'files' ? 'hard-drive' : 'clapperboard'}"></i><span><b>${esc(alertLine(a))}</b> ${esc(a.detail.slice(0, 120))}<small>${esc(agoText(a.at))}</small></span></button>`;
    if (!t && a.projectId) return `<button class="notif-item hit" data-action="openReviewFromAct" data-p="${esc(a.projectId)}" data-a="${esc((a.meta && a.meta.asset) || '')}"><i data-lucide="${a.kind === 'client_approved' ? 'badge-check' : 'clapperboard'}"></i><span><b>${esc(alertLine(a))}</b> ${esc(a.detail.slice(0, 80))}<small>${esc(agoText(a.at))}</small></span></button>`;
    if (!t) return '';
    return `<button class="notif-item hit" data-action="goTask" data-id="${esc(t.id)}"><i data-lucide="${a.kind === 'mention' ? 'at-sign' : a.kind === 'comment' ? 'message-circle' : 'user-plus'}"></i><span><b>${esc(alertLine(a))}:</b> ${esc(t.title)}<small>${esc(agoText(a.at))}${a.detail && ['mention','comment'].includes(a.kind) ? ' · ' + esc(a.detail.slice(0, 80)) : ''}</small></span></button>`; }).join('');
  byId('notifList').innerHTML = alh + (list.length ? list.map(t => {
    const late = isLate(t), kind = late ? 'متأخرة' : t.dueDate === TODAY ? 'تسليم اليوم' : 'عاجلة';
    return `<button class="notif-item ${late ? 'late' : ''}" data-action="goTask" data-id="${esc(t.id)}"><i data-lucide="${late ? 'alert-triangle' : t.dueDate === TODAY ? 'calendar-clock' : 'zap'}"></i><span><b class="${late ? 'c-err' : ''}">${esc(tr(kind))}:</b> ${esc(t.title)}${t.dueDate ? `<small>${esc(fmtDate(t.dueDate))}${t.project ? ' · ' + esc(t.project) : ''}</small>` : ''}</span></button>`;
  }).join('') : (alh ? '' : `<div class="empty">${esc(tr('لا توجد مهام عاجلة'))}</div>`));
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
/* ---------- لوح الأفكار: لوحات ستوري بورد ملصقة ---------- */
async function react(id, e) {
  const n = S.notes.find(x => x.id === id); if (!n || !REACTS.includes(e)) return;
  if (!S.v3n) { toast('يلزم تشغيل ملف update2.sql في Supabase لتفعيل المسؤولين المتعددين والملصقات', 'err'); return; }
  const set = new Set(n.reactions[e] || []); if (set.has(S.me)) set.delete(S.me); else set.add(S.me);
  const next = {...n.reactions, [e]: [...set]}; if (!next[e].length) delete next[e];
  n.reactions = next; renderIdeas(); icons();
  if (!(await run(sb.from('notes').update({reactions: next}).eq('id', id)))) await refresh();
}
async function togglePin(id) {
  const n = S.notes.find(x => x.id === id); if (!n) return;
  if (!S.v3n) { toast('يلزم تشغيل ملف update2.sql في Supabase لتفعيل المسؤولين المتعددين والملصقات', 'err'); return; }
  n.pinned = !n.pinned; renderIdeas(); icons();
  if (!(await run(sb.from('notes').update({pinned: n.pinned}).eq('id', id)))) await refresh();
}
/* ==========================================================================
   التنقل والطبقات
   ========================================================================== */
function setView(v) {
  if (!VIEW_TITLES[v]) v = 'studio';
  if (['admin', 'quotes', 'contracts', 'invoices'].includes(v) && S.me && !isAdmin()) { toast('هذا القسم للمدراء فقط', 'err'); return; }
  if (S.me && v !== 'finance' && v !== 'admin' && v !== 'quotes' && v !== 'contracts' && v !== 'invoices' && !canSee(v)) { toast('ليست لديك صلاحية على هذه اللوحة', 'err'); return; }
  if (v === 'projects' && S.view === 'projects') S.projKey = null;
  S.view = v; closeMore(); const tt = byId('tlTitle'); if (tt) tt.textContent = tr(VIEW_TITLES[v]); renderCurrent();
  $$('.view').forEach(x => { const on = x.id === 'view-' + v; x.classList.toggle('active', on); if (on) { x.classList.remove('enter'); void x.offsetWidth; x.classList.add('enter'); } });
  $$('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.view === v));
  document.title = 'AskON OS | ' + tr(VIEW_TITLES[v]);
  window.scrollTo({top: 0, behavior: 'smooth'}); icons();
  if (v === 'finance' && window.AskonFinance) window.AskonFinance.show();
  syncReadOnly();
}
function closeMore() { const w = byId('moreSheet'); if (w) w.hidden = true; }
function syncReadOnly() { document.body.classList.toggle('ro', !!S.me && S.view !== 'finance' && level(S.view) === 'view'); }
function setSidebar(on) { document.body.classList.toggle('sb-open', !!on); }
const syncScroll = () => document.body.classList.toggle('no-scroll', drawerOpen() || !!$('.modal.open') || C.open);
function openModal(id) { byId(id).classList.add('open'); syncScroll(); icons(); }
function closeModal(id) { byId(id).classList.remove('open'); syncScroll(); }
function closeAllLayers() { $$('.modal.open').forEach(m => m.classList.remove('open')); byId('notifWrap').classList.remove('open'); byId('searchPop').hidden = true; syncScroll(); }
/* ---------- طباعة موحّدة: A4 + اسم ملف واضح + تذكير بالإعدادات أول مرة ---------- */
const isSafari = /^((?!chrome|android|crios|fxios|edg).)*safari/i.test(navigator.userAgent);
function printDoc(cls, name) {
  const go = () => {
    const old = document.title, fn = String(name || 'AskON').replace(/[\\/:*?"<>|#]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120);
    document.title = fn; document.body.classList.add('printing', cls);
    const done = () => { document.title = old; document.body.classList.remove('printing', cls); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done); setTimeout(() => { window.print(); setTimeout(done, 1500); }, 80);
  };
  if (store.get('askon_print_ok2') === '1') { go(); return; }
  confirmBox('إعدادات الطباعة / PDF', (isSafari ? 'في Safari: اختر حجم الورق A4 من القائمة.\n' : '') + 'الحجم: A4 (مضبوط تلقائياً)\nالهوامش: Default (افتراضي) — وليس «الحد الأدنى»\nالمقياس: 100%\nفعّل «Background graphics / رسومات الخلفية» لتظهر الألوان والختم\nللحفظ كملف PDF: الوجهة «Save as PDF»', () => { store.set('askon_print_ok2', '1'); go(); }, 'حسناً، اطبع');
}
function confirmBox(title, msg, cb, ok) {
  byId('cfTitle').textContent = tr(title); byId('cfMsg').textContent = tr(msg); byId('cfOk').textContent = tr(ok || 'تأكيد'); confirmCb = cb; openModal('confirmModal');
}
function setLang(l) {
  LANG = l === 'en' ? 'en' : 'ar'; store.set('askon_lang', LANG); applyLangStatic();
  populateUnitSelects();
  if (S.me) { applyRole(); populateAssignees(); renderAll(); refreshDrawerExtras(); }
  icons();
}

/* ==========================================================================
   درج المهمة (عرض كامل + تعديل)
   ========================================================================== */
const drawerOpen = () => byId('drawer').classList.contains('open');
const fullDate = s => s ? new Date(s + 'T00:00:00').toLocaleDateString(loc(), {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'}) : '';
function openDrawer(id) {
  const t = id ? S.tasks.find(x => x.id === id) : null; if (!t) return;
  D.id = t.id; D.pending = []; D.dirty = false;
  byId('dwComment').value = ''; byId('mentionPop').hidden = true;
  byId('drawer').classList.add('open'); byId('drawer').setAttribute('aria-hidden', 'false'); byId('drawerScrim').classList.add('show'); syncScroll();
  setDrawerMode('view');
}
function setDrawerMode() {
  D.mode = 'view'; byId('dwCrumb').textContent = tr('تفاصيل المهمة'); byId('dwDelete').hidden = false;
  renderDrawerExtras();
  const body = $('.dw-body'); if (body) body.scrollTop = 0;
}
function startEdit() { if (D.id) openComposer('task', {id: D.id}); }
function closeDrawer(force) {
  if (!drawerOpen()) return;
  byId('drawer').classList.remove('open'); byId('drawer').setAttribute('aria-hidden', 'true'); byId('drawerScrim').classList.remove('show');
  D.id = null; D.pending = []; D.dirty = false; syncScroll();
}
function refreshDrawerExtras() { if (drawerOpen()) renderDrawerExtras(); }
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
      <div class="vw-row"><span><i data-lucide="folder"></i>${esc(tr('المشروع'))}</span><b>${projName(t) ? `<button type="button" class="link" data-action="openProject" data-key="${esc(projKey(t))}">${esc(projName(t))}</button>` : '—'}</b></div>
      ${t.startDate ? `<div class="vw-row"><span><i data-lucide="calendar-plus"></i>${esc(tr('تاريخ البداية'))}</span><b>${t.startDate ? esc(fullDate(t.startDate)) : '—'}</b></div>` : ''}
      ${t.dueTime || t.allDay ? `<div class="vw-row"><span><i data-lucide="clock-3"></i>${esc(tr('الوقت'))}</span><b class="ltr">${t.allDay ? esc(tr('طول اليوم')) : esc(t.dueTime)}</b></div>` : ''}
      ${t.remindBefore != null ? `<div class="vw-row"><span><i data-lucide="bell-ring"></i>${esc(tr('تذكير'))}</span><b>${esc(tr((REMIND.find(r => r[0] === String(t.remindBefore)) || ['', 'قبل ' + t.remindBefore + ' دقيقة'])[1]))}</b></div>` : ''}
      ${t.blocked ? `<div class="vw-row"><span><i data-lucide="octagon-alert"></i>${esc(tr('الحالة'))}</span><b class="c-err">${esc(tr('متوقفة'))}</b></div>` : ''}
      ${t.location ? `<div class="vw-row"><span><i data-lucide="map-pin"></i>${esc(tr('المكان'))}</span><b>${esc(t.location)}</b></div>` : ''}
      ${t.tags.length ? `<div class="vw-row span2"><span><i data-lucide="hash"></i>${esc(tr('الوسوم'))}</span><b>${tagChips(t.tags)}</b></div>` : ''}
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
  if (!S.attOn) h += edit ? `<div class="notice">${esc(tr('ميزة المرفقات غير مفعّلة بعد. شغّل ملف SQL الخاص بها في Supabase ثم حدّث الصفحة.'))}</div>` : `<div class="vw-empty">${esc(tr('لا توجد ملفات مرفقة'))}</div>`;
  else {
    if (edit) h += `<button type="button" class="drop" data-action="pickFiles"><i data-lucide="upload"></i><b>${esc(tr('اسحب الملفات هنا أو اضغط للاختيار'))}</b><span>${esc(tr('حتى 10 ميغابايت لكل ملف • صور، PDF، Office، ZIP، صوت وفيديو'))}</span></button>`;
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
  if (await run(sb.from('tasks').update(upd).eq('id', t.id))) { if (upd.status) await logAct({task: t.id, kind: 'status', detail: 'completed', targets: t.assigneeIds}); await refresh(); }
}
async function moveStatus(id, status) {
  const t = S.tasks.find(x => x.id === id); if (!t || !STATUS[status] || t.status === status) { renderCurrent(); icons(); return; }
  if (await run(sb.from('tasks').update({status}).eq('id', id))) { toast(tr('تم النقل إلى: {s}', {s: sLabel(status)})); await logAct({task: id, kind: 'status', detail: status, targets: t.assigneeIds}); }
  await refresh();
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
function convertNote(id) {
  const n = S.notes.find(x => x.id === id); if (!n) return;
  openComposer('task', {title: n.title, desc: n.content});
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
/* إنشاء حساب: عبر دالة add-member على الخادم (للمدير فقط)، ثم ملف العضو بصلاحياته. التسجيل العام غير مطلوب */
async function createMember(P) {
  const email = byId('mEmail').value.trim().toLowerCase(), pass = byId('mPass').value;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { toast('البريد الإلكتروني غير صحيح', 'err'); return; }
  if (pass.length < 8) { toast('كلمة المرور 8 أحرف على الأقل', 'err'); return; }
  const btn = byId('mSave'); btn.disabled = true;
  try {
    const {data, error} = await sb.functions.invoke('add-member', {body: {email, password: pass}});
    if (error) throw new Error(tr('تعذّر الاتصال بالخادم'));
    if (data.error === 'exists') throw new Error(tr('هذا البريد مسجّل مسبقاً'));
    if (data.error === 'weak') throw new Error(tr('كلمة المرور ضعيفة، اختر كلمة أقوى'));
    if (!data.id) throw new Error(tr('هذه العملية للمدير فقط'));
    const {error: e2} = await sb.from('profiles').upsert(Object.assign({id: data.id, active: true}, P));
    if (e2) throw e2;
    closeModal('memberModal'); await refresh();
    toast('تمت إضافة العضو، ويمكنه تسجيل الدخول الآن', 'ok');
  } catch (err) { toast(tr('تعذّرت الإضافة: ') + (err.message || ''), 'err'); }
  finally { btn.disabled = false; }
}
function deleteMember(id) {
  const m = mem(id); if (!m) return;
  if (id === S.me) { toast('لا يمكنك حذف حسابك أثناء استخدامه', 'err'); return; }
  if (m.isAdmin && S.team.filter(x => x.isAdmin).length === 1) { toast('لا يمكن حذف آخر مدير', 'err'); return; }
  confirmBox('إيقاف العضو', 'سيُوقف حساب العضو وتُسحب جميع صلاحياته فوراً، ويبقى في القائمة كموقوف ويمكن إعادة تفعيله من زر التعديل.', async () => {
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
  if (S.v5 && !isAdmin()) return null; /* الأعضاء بيقترحوا المشاريع من «اقترح مشروع»، ما بتنعمل لحالها */
  const row = {name, status: 'active'}; const ac = S.clients.find(c => c.internal); if (ac) row.client_id = ac.id;
  const d = await run(sb.from('projects').insert(row)); if (!d) return null;
  const p = fromProject(d[0]); p.client = ac ? ac.name : ''; S.projects.push(p); return p.id;
}
function populateProjects() {
  const names = [...new Set(projectList().filter(p => ['active','delivered','done'].includes(p.status)).map(p => p.name).filter(Boolean))];
  byId('projList').innerHTML = names.map(n => `<option value="${esc(n)}"></option>`).join('');
  byId('tagList').innerHTML = S.tags.map(g => `<option value="#${esc(g.name)}"></option>`).join('');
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
const forMe = a => a.targets.includes(S.me) && a.actor !== S.me && ['mention', 'assigned', 'created', 'comment', 'client_comment', 'client_approved', 'approved', 'rejected', 'review_ready', 'shoot', 'contract'].includes(a.kind);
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
  const who = mem(a.actor), w = esc(who ? who.name : (a.meta && a.meta.client_name) || tr(a.actor ? 'عضو' : 'العميل')), at = esc((a.meta && a.meta.asset_title) || '');
  return tr({mention: 'ذكرك {w}', assigned: 'أسند لك {w}', created: 'أسند لك {w}', comment: 'علّق {w}', client_comment: 'ملاحظة من {w} على «{a}»', client_approved: '{w} وافق على «{a}» ✓', approved: 'تم تفعيل مشروعك', rejected: 'رُفض اقتراحك', review_ready: '{w} رفع نسخة جديدة: {a}', shoot: '{w}', contract: '✍️'}[a.kind] || '{w}', {w, a: at});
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
  }).join('') : `<div class="vw-empty">${esc(tr('لا توجد تعليقات على هذه المهمة بعد. اكتب أول تعليق، واستخدم @ لذكر زميل.'))}</div>`;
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

function taskRow(t) {
  const p = projName(t);
  return `<button type="button" class="trow ${UNITS[t.unit].cls}" data-action="openTask" data-id="${esc(t.id)}"><i class="st st-${t.status}"></i><span class="tr-t"><b>${esc(t.title)}</b><small>${esc(sLabel(t.status))}${p ? ' · ' + esc(p) : ''}</small></span>${dueChip(t)}</button>`;
}
/* ==========================================================================
   v5 — غرفة المونتاج: الاستوديو، الأجندة، المشاريع بمراحل مرنة، جدار الأفكار، الإدارة
   ========================================================================== */
const AR_DIGITS = s => String(s).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
const weekStart = off => { const d = new Date(TODAY + 'T00:00:00'); d.setDate(d.getDate() - d.getDay() + (off || 0) * 7); return isoDate(d); };
const dayName = ds => new Date(ds + 'T00:00:00').toLocaleDateString(loc(), {weekday: 'long'});
const dayNum = ds => String(new Date(ds + 'T00:00:00').getDate()).padStart(2, '0');
const isOpen = t => t.status !== 'completed';
/* بنودي: المسندة إلي، أو يلي عملتها أنا وما إلها حدا */
const isMine = (t, uid = S.me) => t.assigneeIds.includes(uid) || (!t.assigneeIds.length && t.createdBy === uid);
const tagOf = name => S.tags.find(x => x.name === name);
const tagColor = name => { const g = tagOf(name); if (g) return g.color; return TAG_COLORS[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % TAG_COLORS.length]; };
const itemColor = t => t.tags.length ? tagColor(t.tags[0]) : getComputedStyle(document.documentElement).getPropertyValue('--u-' + t.unit).trim() || '#AD2074';
function tagChips(list) { return list.map(n => `<span class="tg" style="--tg:${esc(tagColor(n))}">#${esc(n)}</span>`).join(''); }
function parseTagList(str) {
  return [...new Set(AR_DIGITS(str || '').split(/[\s,،]+/).map(x => x.replace(/^#+/, '').trim()).filter(x => x && x.length <= 40))].slice(0, 12);
}
async function ensureTags(names) {
  if (!S.v5) return;
  const miss = names.filter(n => !tagOf(n)); if (!miss.length) return;
  const rows = miss.map(n => ({name: n, color: TAG_COLORS[(S.tags.length + miss.indexOf(n)) % TAG_COLORS.length], created_by: S.me}));
  try { const {data} = await sb.from('tags').insert(rows).select(); (data || []).forEach(r => S.tags.push({id: safeId(r.id), name: r.name, color: r.color, by: S.me})); } catch (e) {}
}
/* الأيام يلي بيظهر فيها البند: من البداية للتسليم، أو يوم التسليم بس */
function itemDays(t) {
  if (!t.dueDate && !t.startDate) return [];
  let a = t.startDate || t.dueDate, b = t.dueDate || t.startDate; if (b < a) [a, b] = [b, a];
  const n = Math.min(dayDiff(a, b), 40), out = []; for (let i = 0; i <= n; i++) out.push(addDays(a, i)); return out;
}
const onDay = (t, ds) => itemDays(t).includes(ds);
const timeOf = t => t.allDay ? '' : (t.dueTime || '');
const byTime = (a, b) => (a.allDay ? 0 : 1) - (b.allDay ? 0 : 1) || (timeOf(a) || '99') .localeCompare(timeOf(b) || '99') || (PRI_ORDER[a.priority] - PRI_ORDER[b.priority]);
const PRI_ORDER = {urgent: 0, high: 1, medium: 2, low: 3};
function dueAt(t) { if (!t.dueDate) return null; return new Date(t.dueDate + 'T' + (t.allDay || !t.dueTime ? '23:59' : t.dueTime) + ':00'); }
function defaultUnit() { const m = me(); if (!m) return 'operations'; if (m.isAdmin || !m.access) return m.unit; return m.units.includes(m.unit) ? m.unit : (m.units[0] || m.unit); }

/* ---------- الإضافة السريعة: سطر واحد، والباقي اختياري ---------- */
const WD = [['الأحد', 'الاحد', 'احد'], ['الاثنين', 'الإثنين', 'اثنين', 'إثنين'], ['الثلاثاء', 'الثلاثاء', 'ثلاثاء'], ['الأربعاء', 'الاربعاء', 'أربعاء', 'الأربعاء'], ['الخميس', 'خميس'], ['الجمعة', 'الجمعة', 'جمعة'], ['السبت', 'سبت']];
function parseQuick(raw) {
  let s = ' ' + AR_DIGITS(raw) + ' ';
  const out = {tags: [], due: '', time: '', allDay: false};
  s = s.replace(/#([^\s#]{1,40})/g, (m, t) => { out.tags.push(t); return ' '; });
  s = s.replace(/\s(طول اليوم|كل اليوم|يوم كامل)(?=\s)/, () => { out.allDay = true; return ' '; });
  s = s.replace(/\s(?:الساعة|الساعه|ساعة|الس)?\s*([01]?\d|2[0-3])[:.٫]([0-5]\d)(?=\s)/, (m, h, mi) => { out.time = pad(+h) + ':' + mi; return ' '; });
  s = s.replace(/\s(\d{4})-(\d{1,2})-(\d{1,2})(?=\s)/, (m, y, mo, d) => { out.due = `${y}-${pad(+mo)}-${pad(+d)}`; return ' '; });
  if (!out.due) s = s.replace(/\s(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?(?=\s)/, (m, d, mo, y) => {
    let yr = y ? (+y < 100 ? 2000 + +y : +y) : new Date().getFullYear(); let ds = `${yr}-${pad(+mo)}-${pad(+d)}`;
    if (!y && ds < TODAY) ds = `${yr + 1}-${pad(+mo)}-${pad(+d)}`; out.due = ds; return ' '; });
  if (!out.due) s = s.replace(/\s(اليوم|هلأ|بكرا|بكرة|بكره|غدا|غداً|بعد بكرا|بعد بكرة)(?=\s)/, (m, w) => { out.due = addDays(TODAY, /^بعد/.test(w) ? 2 : /اليوم|هلأ/.test(w) ? 0 : 1); return ' '; });
  if (!out.due) {
    WD.some((names, i) => names.some(nm => { const re = new RegExp('\\s(?:يوم\\s)?' + nm + '(?=\\s)'); if (!re.test(s)) return false;
      s = s.replace(re, ' '); const cur = new Date(TODAY + 'T00:00:00').getDay(); let d = (i - cur + 7) % 7; out.due = addDays(TODAY, d); return true; }));
  }
  out.title = s.replace(/\s+/g, ' ').trim().slice(0, 200);
  if (out.time && !out.due) out.due = TODAY;
  return out;
}
function quickBox(ctx) {
  const ph = ctx === 'project' ? 'أضف إلى هذا المشروع: مهمة، موعد، أو غير ذلك…' : ctx === 'idea' ? 'لديك فكرة؟ اكتبها…' : 'ما الذي تريد إضافته؟ مثال: موعد مع المحامي الخميس 12:30';
  return `<button type="button" class="qa-trigger" data-action="qaOpen" data-ctx="${ctx}"><span class="qa-plus"><i data-lucide="${ctx === 'idea' ? 'lightbulb' : 'plus'}"></i></span><span class="qa-ph">${esc(tr(ph))}</span><kbd class="ltr">N</kbd></button>`;
}
function qaOpen(ctx) {
  if (ctx === 'idea') { openComposer('idea'); return; }
  const p = ctx === 'project' ? curProject() : null; openComposer('task', p ? {projectName: p.name} : {});
}
/* ==========================================================================
   v8 — الإضافة الموحّدة: سطر واحد + رقاقات بتتعبّى لحالها. نافذة بالنص، مو درج من الجنب.
   أنواع: مهمة، مشروع، عميل، فكرة، تسليم
   ========================================================================== */
const C = {open: false, kind: '', id: null, pop: '', more: false, v: {}, src: {}, pending: [], dirty: false, ed: null};
const CK = {task: ['مهمة جديدة', 'تعديل'], project: ['مشروع جديد', 'إعدادات المشروع'], client: ['عميل جديد', 'تعديل العميل'], idea: ['فكرة جديدة', 'تعديل الفكرة'], asset: ['تسليم جديد', 'تعديل التسليم'], shoot: ['يوم تصوير جديد', 'تعديل التصوير'], content: ['محتوى جديد', 'تعديل المحتوى'], gear: ['قطعة معدات جديدة', 'تعديل القطعة'], booking: ['حجز معدات', 'تعديل الحجز']};
const CKIND = [['task', 'مهمة', 'check-square'], ['shoot', 'تصوير', 'clapperboard'], ['content', 'محتوى', 'layout-grid'], ['project', 'مشروع', 'folder'], ['client', 'عميل', 'building-2'], ['idea', 'فكرة', 'lightbulb']];
const CPH = {task: 'ما الذي تريد إضافته؟ مثال: موعد مع المحامي الخميس 12:30 مع كريم #قانوني', project: 'اسم المشروع… مثلاً: ريل إطلاق الحملة', client: 'اسم العميل… مثال: مطعم بيت جدي', idea: 'ما الفكرة؟', asset: 'ما هو التسليم؟ مثال: ريل الإطلاق 9:16', shoot: 'ما هو التصوير؟ مثال: تصوير المنيو الأحد 10:00', content: 'ما هو المحتوى؟ مثال: ريل العرض الجديد الخميس', gear: 'اسم القطعة… مثلاً: مايك لاسلكي', booking: 'سبب الحجز؟ مثال: تصوير خارجي'};
const actMembers = () => S.team.filter(m => m.active);
const firstOf = n => String(n || '').trim().split(/\s+/)[0] || '';
const dueLabel = (d, t) => !d ? '' : (d === TODAY ? tr('اليوم') : d === addDays(TODAY, 1) ? tr('غداً') : dayName(d) + ' ' + fmtDate(d)) + (t ? ' · ' + t : '');

const PLATFORMS = {instagram: ['انستغرام', 'instagram'], facebook: ['فيسبوك', 'facebook'], tiktok: ['تيك توك', 'music-2'], youtube: ['يوتيوب', 'youtube'], linkedin: ['لينكدإن', 'linkedin'], x: ['إكس', 'twitter'], other: ['غير', 'globe']};
const CKINDS = {reel: 'ريل', post: 'بوست', story: 'ستوري', carousel: 'كاروسيل', video: 'فيديو'};
const CSTATUS = {planned: ['مخطط', ''], making: ['قيد الإنشاء', 'blue'], ready: ['جاهز للمراجعة', 'gold'], approved: ['موافق', 'pos'], published: ['نُشر', 'fu']};
function gearBusy(gearId, from, to, ex = {}) {
  return S.bookings.find(b => b.gearId === gearId && b.from <= to && b.to >= from && (!ex.shoot || b.shootId !== ex.shoot) && (!ex.booking || b.id !== ex.booking)) || null;
}
function busyText(b) { const sh = b.shootId && S.shoots.find(x => x.id === b.shootId), h = mem(b.holder); return [sh ? sh.title : b.note, h ? firstOf(h.name) : ''].filter(Boolean).join(' · '); }
function openComposer(kind, opts = {}) {
  if (!CK[kind]) return;
  closeAllLayers();
  C.open = true; C.kind = kind; C.id = opts.id || null; C.pop = ''; C.more = false; C.src = {}; C.pending = []; C.dirty = false; C.v = {};
  const v = C.v; let text = '';
  if (kind === 'task') {
    const t = C.id ? S.tasks.find(x => x.id === C.id) : null; if (C.id && !t) return;
    if (t) { text = t.title; Object.assign(v, {due: t.dueDate, time: t.allDay ? '' : (t.dueTime || ''), allDay: t.allDay, people: t.assigneeIds.filter(id => mem(id)), project: projName(t), remind: t.remindBefore == null ? '' : String(t.remindBefore), tags: [...t.tags], urgent: t.priority === 'urgent', done: t.status === 'completed', blocked: t.blocked, loc: t.location, desc: t.description}); C.more = !!(t.location || htmlText(t.description || '').trim()); }
    else { text = opts.title || opts.text || ''; Object.assign(v, {due: opts.due || '', time: opts.time || '', allDay: !!opts.allDay, people: opts.people || (S.me ? [S.me] : []), project: opts.projectName || '', remind: '', tags: opts.tags || [], urgent: false, done: false, blocked: false, loc: '', desc: opts.desc || ''}); if (v.due) C.src.due = 'manual'; if (v.time) C.src.time = 'manual'; }
    v.manualTags = [...v.tags]; v.status0 = t ? t.status : (STATUS[opts.status] ? opts.status : 'backlog');
  } else if (kind === 'project') {
    const p = C.id ? projById(C.id) : null; if (C.id && !p) return;
    text = p ? p.name : (opts.name || opts.text || '');
    Object.assign(v, {client: p ? p.clientId : (opts.clientId || S.clientKey || ''), newClient: '', deadline: p ? p.deadline : '', lead: p ? p.leadId : S.me, team: p ? p.team.map(x => ({...x})) : [], status: p ? p.status : 'active', desc: p ? p.description : (opts.desc || ''), ideaId: opts.ideaId || ''});
    C.more = !!v.desc;
  } else if (kind === 'client') {
    const c = C.id ? S.clients.find(x => x.id === C.id) : null; if (C.id && !c) return;
    text = c ? c.name : (opts.text || '');
    Object.assign(v, {sector: c ? c.sector : '', contact: c ? c.contact : '', phone: c ? c.phone : '', email: c ? c.email : '', owner: c ? c.ownerId : S.me, notes: c ? c.notes : ''});
    C.more = !!v.notes;
  } else if (kind === 'idea') {
    const n = C.id ? S.notes.find(x => x.id === C.id) : null; if (C.id && !n) return;
    text = n ? n.title : (opts.title || opts.text || '');
    Object.assign(v, {color: n ? n.color : NOTE_PICK[Math.floor(Math.random() * NOTE_PICK.length)], sticker: n ? n.sticker : '', pinned: !!(n && n.pinned), desc: n ? n.content : ''});
    C.more = !!htmlText(v.desc || '').trim();
  } else if (kind === 'shoot') {
    const sh = C.id ? S.shoots.find(x => x.id === C.id) : null; if (C.id && !sh) return;
    text = sh ? sh.title : (opts.text || '');
    Object.assign(v, {due: sh ? sh.date : (opts.due || ''), time: sh ? sh.call : '', project: sh ? (projById(sh.projectId) || {}).name || '' : (opts.projectName || ''), loc: sh ? sh.location : '', map: sh ? sh.map : '', contact: sh ? sh.contact : '', people: sh ? [...sh.crew] : (S.me ? [S.me] : []), gear: sh ? S.bookings.filter(b => b.shootId === sh.id).map(b => b.gearId) : [], notes: sh ? sh.notes : ''});
    if (v.due) C.src.due = 'manual'; if (v.time) C.src.time = 'manual'; C.more = !!v.notes;
  } else if (kind === 'content') {
    const ci = C.id ? S.content.find(x => x.id === C.id) : null; if (C.id && !ci) return;
    text = ci ? ci.title : (opts.text || '');
    Object.assign(v, {client: ci ? ci.clientId : (opts.clientId || S.clientKey || S.contentClient || ''), due: ci ? ci.date : (opts.due || ''), platform: ci ? ci.platform : 'instagram', ckind: ci ? ci.kind : 'reel', owner: ci ? ci.ownerId : S.me, cstatus: ci ? ci.status : 'planned', asset: ci ? ci.assetId : '', caption: ci ? ci.caption : '', link: ci ? ci.link : ''});
    if (v.due) C.src.due = 'manual'; C.more = !!(v.caption || v.link);
  } else if (kind === 'gear') {
    const g = C.id ? S.gear.find(x => x.id === C.id) : null; if (C.id && !g) return;
    text = g ? g.name : (opts.text || ''); Object.assign(v, {gkind: g ? g.kind : '', serial: g ? g.serial : '', active: g ? g.active : true, notes: g ? g.notes : ''});
  } else if (kind === 'booking') {
    const b = C.id ? S.bookings.find(x => x.id === C.id) : null; if (C.id && !b) return;
    text = b ? b.note : (opts.text || '');
    Object.assign(v, {gearId: b ? b.gearId : (opts.gearId || ''), from: b ? b.from : (opts.from || TODAY), to: b ? b.to : (opts.to || opts.from || TODAY), holder: b ? b.holder : S.me, project: b ? (projById(b.projectId) || {}).name || '' : ''});
  } else if (kind === 'asset') {
    const a = C.id ? S.rAssets.find(x => x.id === C.id) : null;
    text = a ? a.title : ''; Object.assign(v, {owner: a ? a.ownerId : S.me, due: a ? a.due : '', projectId: a ? a.projectId : opts.pick ? '' : (curProject() || {}).id || '', pick: !a && !!opts.pick});
    if (v.pick) C.pop = 'dproject';
  }
  byId('cmpKind').textContent = tr(CK[kind][C.id ? 1 : 0]);
  C.switch = !!opts.switch && !C.id;
  byId('cmpKinds').innerHTML = C.switch ? CKIND.filter(([k]) => k !== 'client' || canEditProj()).map(([k, l, ic]) => `<button type="button" class="ck ${k === kind ? 'on' : ''}" data-action="cmpKindSw" data-k="${k}"><i data-lucide="${ic}"></i><span>${esc(tr(l))}</span></button>`).join('') : '';
  byId('cmpKinds').hidden = !C.switch; byId('cmpKind').hidden = C.switch;
  const inp = byId('cmpInput'); inp.value = text; inp.placeholder = tr(CPH[kind]); inp.maxLength = kind === 'task' ? 240 : 160;
  byId('cmpNote').hidden = !(kind === 'project' && !C.id && !isAdmin());
  if (['task', 'shoot', 'content'].includes(kind) && !C.id && text) cmpParse();
  cmpRenderAll();
  const w = byId('composer'); w.hidden = false; requestAnimationFrame(() => w.classList.add('open')); syncScroll();
  setTimeout(() => { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }, 60);
}
function closeComposer(force) {
  if (!C.open) return;
  if (!force && C.dirty && byId('cmpInput').value.trim()) { confirmBox('تجاهل؟', 'توجد تغييرات غير محفوظة. هل تريد الإغلاق دون حفظ؟', () => closeComposer(true), 'تجاهل'); return; }
  C.open = false; const w = byId('composer'); w.classList.remove('open'); setTimeout(() => { if (!C.open) w.hidden = true; }, 160); syncScroll();
}
/* فهم السطر وإنت عم تكتب (للمهام) */
function cmpParse() {
  if (C.kind === 'shoot' || C.kind === 'content') {
    const v = C.v, q = parseQuick(byId('cmpInput').value);
    const set = (k, val) => { if (val) { v[k] = val; C.src[k] = 'text'; } else if (C.src[k] === 'text') { v[k] = ''; C.src[k] = null; } };
    set('due', q.due); if (C.kind === 'shoot') set('time', q.time);
    return;
  }
  if (C.kind !== 'task') return;
  const v = C.v, raw = byId('cmpInput').value, q = parseQuick(raw);
  const set = (k, val) => { if (val) { v[k] = val; C.src[k] = 'text'; } else if (C.src[k] === 'text') { v[k] = ''; C.src[k] = null; } };
  set('due', q.due); set('time', q.time); v.allDay = q.allDay || (C.src.allDay === 'manual' && v.allDay);
  v.tags = [...new Set([...v.manualTags, ...q.tags])];
  const textPeople = actMembers().filter(m => { const f = firstOf(m.name); return f.length > 1 && new RegExp('(^|\\s)(@|مع\\s+)' + f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?=\\s|$|،)').test(raw); }).map(m => m.id);
  v.textPeople = textPeople;
  if (v.time && C.src.remind !== 'manual' && !C.id) v.remind = '30'; else if (!v.time && C.src.remind !== 'manual' && !C.id) v.remind = '';
}
function cmpTitle() {
  let s = byId('cmpInput').value;
  if (C.kind === 'shoot' || C.kind === 'content') return parseQuick(s).title;
  if (C.kind === 'task') { s = parseQuick(s).title; actMembers().forEach(m => { const f = firstOf(m.name); if (f.length > 1) s = s.replace(new RegExp('(^|\\s)(@|مع\\s+)' + f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?=\\s|$|،)', 'g'), ' '); }); }
  return s.replace(/\s+/g, ' ').trim();
}
const cmpPeople = () => [...new Set([...(C.v.people || []), ...(C.v.textPeople || [])])].filter(id => mem(id));
function chip(key, icon, label, on, opts = {}) {
  return `<button type="button" class="cc ${on ? 'on' : ''} ${C.pop === key ? 'act' : ''} ${opts.cls || ''}" data-action="cmpChip" data-k="${key}" aria-expanded="${C.pop === key}">${icon ? `<i data-lucide="${icon}"></i>` : ''}<span>${esc(label)}</span></button>`;
}
function cmpChips() {
  const v = C.v, k = C.kind, out = [];
  if (k === 'task') {
    out.push(chip('due', 'calendar', v.due ? dueLabel(v.due, v.time) + (v.allDay && !v.time ? ' · ' + tr('طول اليوم') : '') : tr('موعد'), !!v.due));
    const ppl = cmpPeople(); out.push(chip('people', 'user', ppl.length ? ppl.map(id => firstOf(mem(id).name)).join('، ') : tr('من؟'), ppl.length > 0));
    out.push(chip('project', 'folder', v.project || tr('مشروع'), !!v.project));
    if (v.time || v.remind) out.push(chip('remind', 'bell', tr((REMIND.find(r => r[0] === String(v.remind)) || REMIND[0])[1]), v.remind !== ''));
    out.push(chip('tags', 'hash', v.tags.length ? v.tags.join(' · ') : tr('وسم'), v.tags.length > 0));
    out.push(chip('urgent', 'flame', tr('عاجل'), v.urgent, {cls: 'hot'}));
    if (C.id) out.push(chip('done', 'check', tr(v.done ? 'منجزة ✓' : 'هل أُنجزت؟'), v.done, {cls: 'pos'}));
    if (S.v7 && (v.project || v.blocked)) out.push(chip('blocked', 'octagon-alert', tr('متوقفة'), v.blocked, {cls: 'hot'}));
  } else if (k === 'project') {
    const c = S.clients.find(x => x.id === v.client);
    out.push(chip('client', 'building-2', v.client === '__new' ? (v.newClient || tr('عميل جديد…')) : c ? c.name : tr('العميل'), !!v.client));
    out.push(chip('deadline', 'flag', v.deadline ? tr('التسليم {d}', {d: fmtDate(v.deadline)}) : tr('التسليم'), !!v.deadline));
    const ld = mem(v.lead); out.push(chip('lead', 'user-round-check', ld ? tr('المسؤول: {n}', {n: firstOf(ld.name)}) : tr('المسؤول'), !!ld));
    out.push(chip('team', 'users', v.team.length ? tr('الفريق ({n})', {n: v.team.length}) : tr('الفريق'), v.team.length > 0));
    if (C.id && ['active', 'delivered', 'done'].includes(v.status)) out.push(chip('pstatus', 'circle-dot', tr(PSTATUS[v.status][0]), true));
  } else if (k === 'client') {
    out.push(chip('sector', 'briefcase', v.sector || tr('المجال'), !!v.sector));
    out.push(chip('contact', 'user', v.contact || tr('جهة الاتصال لدى العميل'), !!v.contact));
    out.push(chip('phone', 'phone', v.phone || tr('الهاتف'), !!v.phone, {cls: v.phone ? 'ltr-v' : ''}));
    out.push(chip('email', 'mail', v.email || tr('البريد الإلكتروني'), !!v.email, {cls: v.email ? 'ltr-v' : ''}));
    const ow = mem(v.owner); out.push(chip('owner', 'user-round-check', ow ? tr('معنا: {n}', {n: firstOf(ow.name)}) : tr('المسؤول لدينا'), !!ow));
  } else if (k === 'idea') {
    out.push(`<button type="button" class="cc on ${C.pop === 'color' ? 'act' : ''}" data-action="cmpChip" data-k="color"><span class="cc-sw ${esc(v.color)}"></span><span>${esc(tr('لون'))}</span></button>`);
    out.push(chip('sticker', '', v.sticker ? v.sticker + ' ' + tr('ملصق') : tr('ملصق'), !!v.sticker));
    out.push(chip('pinned', 'pin', tr('تثبيت'), v.pinned));
  } else if (k === 'asset') {
    if (v.pick) { const p = projById(v.projectId); out.push(chip('dproject', 'folder', p ? [p.client, p.name].filter(Boolean).join(' · ') : tr('العميل والمشروع'), !!p)); }
    const ow = mem(v.owner); out.push(chip('owner', 'scissors', ow ? tr('المونتير: {n}', {n: firstOf(ow.name)}) : tr('المونتير'), !!ow));
    out.push(chip('due', 'calendar', v.due ? tr('موعده {d}', {d: fmtDate(v.due)}) : tr('موعد'), !!v.due));
  }
  if (k === 'shoot') {
    out.push(chip('due', 'calendar', v.due ? dueLabel(v.due, v.time) : tr('اليوم والساعة'), !!v.due));
    out.push(chip('project', 'folder', v.project || tr('مشروع'), !!v.project));
    out.push(chip('loc', 'map-pin', v.loc || tr('المكان'), !!v.loc));
    const ppl = cmpPeople(); out.push(chip('people', 'users', ppl.length ? ppl.map(id => firstOf(mem(id).name)).join('، ') : tr('الفريق'), ppl.length > 0));
    out.push(chip('gear', 'camera', v.gear.length ? tr('معدات ({n})', {n: v.gear.length}) : tr('المعدات'), v.gear.length > 0));
    out.push(chip('contact', 'phone', v.contact || tr('المسؤول في الموقع'), !!v.contact));
  } else if (k === 'content') {
    const c = S.clients.find(x => x.id === v.client);
    out.push(chip('client', 'building-2', c ? c.name : tr('العميل'), !!c));
    out.push(chip('due', 'calendar', v.due ? dueLabel(v.due) : tr('موعد النشر'), !!v.due));
    out.push(chip('platform', PLATFORMS[v.platform][1], tr(PLATFORMS[v.platform][0]), true));
    out.push(chip('ckind', 'film', tr(CKINDS[v.ckind]), true));
    out.push(chip('cstatus', 'circle-dot', tr(CSTATUS[v.cstatus][0]), v.cstatus !== 'planned'));
    const ow = mem(v.owner); out.push(chip('owner', 'user', ow ? firstOf(ow.name) : tr('من؟'), !!ow));
    const a = v.asset && S.rAssets.find(x => x.id === v.asset); out.push(chip('asset', 'play-square', a ? a.title : tr('ربط بتسليم'), !!a));
  } else if (k === 'gear') {
    out.push(chip('gkind', 'tag', v.gkind || tr('النوع'), !!v.gkind));
    out.push(chip('serial', 'hash', v.serial || tr('الرقم التسلسلي'), !!v.serial));
    if (C.id) out.push(chip('active', 'power', tr(v.active ? 'جارية' : 'موقوفة'), v.active, {cls: v.active ? 'pos' : 'hot'}));
  } else if (k === 'booking') {
    const g = S.gear.find(x => x.id === v.gearId); out.push(chip('gearOne', 'camera', g ? g.name : tr('القطعة'), !!g));
    out.push(chip('range', 'calendar-range', v.from === v.to ? fmtDate(v.from) : fmtDate(v.from) + ' ← ' + fmtDate(v.to), true));
    const h = mem(v.holder); out.push(chip('owner', 'user', h ? tr('مع {n}', {n: firstOf(h.name)}) : tr('مع من؟'), !!h));
    out.push(chip('project', 'folder', v.project || tr('مشروع'), !!v.project));
  }
  if (!['asset', 'gear', 'booking'].includes(k)) out.push(`<button type="button" class="cc ghost ${C.more ? 'act' : ''}" data-action="cmpMore"><i data-lucide="${C.more ? 'chevron-up' : 'align-left'}"></i><span>${esc(tr(k === 'idea' ? 'الشرح' : k === 'client' ? 'ملاحظات' : 'تفاصيل'))}</span></button>`);
  return out.join('');
}
function memberBtns(sel, multi, act) {
  return actMembers().map(m => { const on = multi ? sel.includes(m.id) : sel === m.id;
    return `<button type="button" class="cp-m ${on ? 'on' : ''}" data-action="${act}" data-id="${esc(m.id)}" aria-pressed="${on}">${avatar(m.name, m.id)}<span class="cp-n">${esc(m.name)}</span>${on ? '<i data-lucide="check"></i>' : ''}</button>`; }).join('');
}
function textPop(key, label, val, type = 'text', ph = '') {
  return `<form class="cp-text" data-cmp-text="${key}" autocomplete="off"><label><span class="sr">${esc(tr(label))}</span><input type="${type}" class="input ${type !== 'text' ? 'ltr' : ''}" id="cmpTxt" value="${esc(val || '')}" maxlength="${type === 'email' ? 120 : 120}" placeholder="${esc(tr(ph || label))}"></label><button type="submit" class="btn btn-primary sm">${esc(tr('حسناً'))}</button>${val ? `<button type="button" class="btn btn-ghost sm" data-action="cmpClear" data-k="${key}">${esc(tr('مسح'))}</button>` : ''}</form>`;
}
function calHtml(sel, ym, act, nav, range) {
  const [y, m] = ym.split('-').map(Number), first = new Date(y, m - 1, 1), off = (first.getDay() + 1) % 7, days = new Date(y, m, 0).getDate();
  const iso = d => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`, wd = ['سبت', 'أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة'];
  const title = first.toLocaleDateString(loc(), {month: 'long', year: 'numeric'});
  let cells = ''; for (let i = 0; i < off; i++) cells += '<span></span>';
  for (let d = 1; d <= days; d++) { const k = iso(d), on = range ? (k === range[0] || k === range[1]) : k === sel, mid = range && range[0] && range[1] && k > range[0] && k < range[1];
    cells += `<button type="button" class="cal-d ${on ? 'on' : ''} ${mid ? 'mid' : ''} ${k === TODAY ? 'today' : ''} ${k < TODAY ? 'past' : ''}" data-action="${act}" data-d="${k}">${d}</button>`; }
  return `<div class="cal9"><div class="cal-h"><button type="button" class="icon-btn sm" data-action="${nav}" data-n="-1" aria-label="${esc(tr('الشهر السابق'))}"><i data-lucide="chevron-right" class="flip"></i></button><b>${esc(title)}</b><button type="button" class="icon-btn sm" data-action="${nav}" data-n="1" aria-label="${esc(tr('الشهر القادم'))}"><i data-lucide="chevron-left" class="flip"></i></button></div>
    <div class="cal-w">${wd.map(x => `<span>${esc(tr(x))}</span>`).join('')}</div><div class="cal-g">${cells}</div></div>`;
}
const ymOf = d => (d || TODAY).slice(0, 7), ymAdd = (ym, n) => { const [y, m] = ym.split('-').map(Number), d = new Date(y, m - 1 + n, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };
function cmpPopHtml() {
  const v = C.v, p = C.pop;
  if (!p) return '';
  if (p === 'due' || p === 'deadline') {
    const val = p === 'due' ? v.due : v.deadline, wk = addDays(TODAY, 7);
    const quick = [[TODAY, 'اليوم'], [addDays(TODAY, 1), 'غداً'], [addDays(TODAY, 2), 'بعد غد'], [wk, 'بعد أسبوع']];
    return `<div class="cp-q">${quick.map(([d, l]) => `<button type="button" class="cp-b ${val === d ? 'on' : ''}" data-action="cmpDate" data-d="${d}">${esc(tr(l))}<small>${esc(fmtDate(d))}</small></button>`).join('')}<button type="button" class="cp-b ${!val ? 'on' : ''}" data-action="cmpDate" data-d="">${esc(tr('بلا موعد'))}</button></div>
      ${calHtml(val, C.calM || ymOf(val), 'cmpDate', 'cmpCalNav')}
      <div class="cp-row">${p === 'due' && C.kind === 'task' ? `<label class="cp-l"><span>${esc(tr('ساعة (اختياري)'))}</span><input type="time" class="input ltr" id="cmpTimeIn" value="${esc(v.time || '')}" data-change="cmpTimeIn"></label>` : ''}</div>`;
  }
  if (p === 'people') return `<div class="cp-ms">${memberBtns(cmpPeople(), true, 'cmpPerson')}</div>`;
  if (p === 'lead') return `<div class="cp-ms">${memberBtns(v.lead, false, 'cmpLead')}</div>`;
  if (p === 'owner') return `<div class="cp-ms">${memberBtns(v.owner, false, 'cmpOwner')}</div>`;
  if (p === 'team') return `<div class="cp-team">${actMembers().map(m => { const x = v.team.find(t => t.id === m.id);
    return `<div class="cp-tr ${x ? 'on' : ''}"><button type="button" class="cp-m ${x ? 'on' : ''}" data-action="cmpTeam" data-id="${esc(m.id)}" aria-pressed="${!!x}">${avatar(m.name, m.id)}<span class="cp-n">${esc(m.name)}</span>${x ? '<i data-lucide="check"></i>' : ''}</button>${x ? `<input type="text" class="input sm" maxlength="40" data-role="${esc(m.id)}" value="${esc(x.role)}" placeholder="${esc(tr('الدور: تصوير، مونتاج…'))}">` : ''}</div>`; }).join('')}</div>`;
  if (p === 'dproject') {
    const list = S.projects.filter(x => ['active', 'delivered'].includes(x.status)), names = [...new Set(list.map(x => x.client))].sort((a, b) => a.localeCompare(b, 'ar'));
    return `<div class="cp-list">${names.map(n => `<div class="cp-gh">${esc(n || tr('بلا عميل'))}</div>${list.filter(x => x.client === n).map(x => `<button type="button" class="cp-li ${v.projectId === x.id ? 'on' : ''}" data-action="cmpDProject" data-id="${esc(x.id)}"><b>${esc(x.name)}</b></button>`).join('')}`).join('') || `<div class="muted small">${esc(tr('لا توجد مشاريع جارية. أضف المشروع من صفحة العميل أولاً.'))}</div>`}</div>`;
  }
  if (p === 'project') {
    const list = S.projects.filter(x => ['active', 'delivered'].includes(x.status));
    return `<div class="cp-list">${list.map(x => `<button type="button" class="cp-li ${v.project === x.name ? 'on' : ''}" data-action="cmpProject" data-n="${esc(x.name)}"><b>${esc(x.name)}</b><small>${esc(x.client || '')}</small></button>`).join('') || `<div class="muted small">${esc(tr('لا توجد مشاريع جارية'))}</div>`}
      <button type="button" class="cp-li ${!v.project ? 'on' : ''}" data-action="cmpProject" data-n=""><b>${esc(tr('بلا مشروع'))}</b></button></div>`;
  }
  if (p === 'remind') return `<div class="cp-q">${REMIND.map(([val, l]) => `<button type="button" class="cp-b ${String(v.remind) === val ? 'on' : ''}" data-action="cmpRemind" data-v="${val}">${esc(tr(l))}</button>`).join('')}</div>`;
  if (p === 'tags') return `<div class="cp-q">${[...new Set([...S.tags.map(g => g.name), ...v.tags])].map(n => `<button type="button" class="cp-b ${v.tags.includes(n) ? 'on' : ''}" data-action="cmpTag" data-n="${esc(n)}" style="--tg:${esc(tagColor(n))}">#${esc(n)}</button>`).join('')}</div>${textPop('newtag', 'وسم جديد', '', 'text', 'وسم جديد…')}`;
  if (p === 'client') return `<div class="cp-list">${S.clients.map(c => `<button type="button" class="cp-li ${v.client === c.id ? 'on' : ''}" data-action="cmpClient" data-id="${esc(c.id)}"><b>${esc(c.name)}</b><small>${esc(c.internal ? tr('عمل داخلي') : c.sector)}</small></button>`).join('')}</div>${canEditProj() ? textPop('newclient', 'عميل جديد', v.client === '__new' ? v.newClient : '', 'text', '+ عميل جديد… اكتب اسمه') : ''}`;
  if (p === 'pstatus') return `<div class="cp-q">${['active', 'delivered', 'done'].map(s => `<button type="button" class="cp-b ${v.status === s ? 'on' : ''}" data-action="cmpPStatus" data-s="${s}">${esc(tr(PSTATUS[s][0]))}${s === 'delivered' ? `<small>${esc(tr('بانتظار موافقة أو دفعة'))}</small>` : ''}</button>`).join('')}</div>`;
  if (p === 'sector') return textPop('sector', 'المجال', v.sector, 'text', 'منظمة، مطعم، شركة…');
  if (p === 'contact') return textPop('contact', 'الشخص المسؤول لدى العميل', v.contact, 'text', 'أ. سلمى — مديرة التواصل');
  if (p === 'phone') return textPop('phone', 'الهاتف / واتساب', v.phone, 'tel', '+963 9xx xxx xxx');
  if (p === 'email') return textPop('email', 'البريد الإلكتروني', v.email, 'email', 'name@example.com');
  if (p === 'color') return `<div class="cp-q">${NOTE_PICK.map(c => `<button type="button" class="cp-sw ${c} ${v.color === c ? 'on' : ''}" data-action="cmpColor" data-c="${c}" aria-label="${esc(tr('لون'))}" aria-pressed="${v.color === c}"></button>`).join('')}</div>`;
  if (p === 'sticker') return `<div class="cp-q"><button type="button" class="cp-b ${!v.sticker ? 'on' : ''}" data-action="cmpSticker" data-s="">∅</button>${STICKERS.map(s => `<button type="button" class="cp-b stk ${v.sticker === s ? 'on' : ''}" data-action="cmpSticker" data-s="${s}">${s}</button>`).join('')}</div>`;
  if (p === 'loc') return textPop('loc', 'المكان', v.loc, 'text', 'استوديو، مطعم الشام، المزة…') + `<form class="cp-text" data-cmp-text="map" autocomplete="off"><label><span class="sr">${esc(tr('رابط الخريطة'))}</span><input type="url" class="input ltr" id="cmpTxt2" value="${esc(v.map || '')}" placeholder="${esc(tr('رابط الخريطة (اختياري)'))}"></label><button type="submit" class="btn btn-ghost sm">${esc(tr('حفظ الرابط'))}</button></form>`;
  if (p === 'gear') {
    const d = v.due || TODAY;
    return `<div class="cp-ms">${S.gear.filter(g => g.active).map(g => { const on = v.gear.includes(g.id), busy = !on && gearBusy(g.id, d, d, {shoot: C.id});
      return `<button type="button" class="cp-m ${on ? 'on' : ''} ${busy ? 'busy' : ''}" data-action="cmpGear" data-id="${esc(g.id)}" ${busy ? 'disabled' : ''} aria-pressed="${on}"><i data-lucide="${busy ? 'lock' : 'camera'}"></i><span class="cp-n">${esc(g.name)}${busy ? `<small>${esc(tr('محجوزة: {w}', {w: busyText(busy)}))}</small>` : ''}</span>${on ? '<i data-lucide="check"></i>' : ''}</button>`; }).join('') || `<div class="muted small">${esc(tr('لا توجد معدات مسجّلة'))}</div>`}</div><div class="muted small" style="margin-top:8px">${esc(tr('الحجز على يوم {d}', {d: fmtDate(d)}))}</div>`;
  }
  if (p === 'gearOne') return `<div class="cp-ms">${S.gear.filter(g => g.active).map(g => { const busy = gearBusy(g.id, v.from, v.to, {booking: C.id}), on = v.gearId === g.id;
    return `<button type="button" class="cp-m ${on ? 'on' : ''} ${busy && !on ? 'busy' : ''}" data-action="cmpGearOne" data-id="${esc(g.id)}" ${busy && !on ? 'disabled' : ''}><i data-lucide="${busy && !on ? 'lock' : 'camera'}"></i><span class="cp-n">${esc(g.name)}${busy && !on ? `<small>${esc(busyText(busy))}</small>` : ''}</span></button>`; }).join('')}</div>`;
  if (p === 'range') return `<div class="cal-range"><span>${esc(tr('من'))} <b>${esc(v.from ? fmtDate(v.from) : '—')}</b></span><span>${esc(tr('لـ'))} <b>${esc(v.to ? fmtDate(v.to) : '—')}</b></span><small class="muted">${esc(tr(C.rangeStep ? 'اختر الآن يوم النهاية' : 'اختر يوم البداية، ثم يوم النهاية'))}</small></div>${calHtml('', C.calM || ymOf(v.from), 'cmpRange', 'cmpCalNav', [v.from, v.to])}`;
  if (p === 'platform') return `<div class="cp-q">${Object.entries(PLATFORMS).map(([k, [l]]) => `<button type="button" class="cp-b ${v.platform === k ? 'on' : ''}" data-action="cmpSet" data-f="platform" data-v="${k}">${esc(tr(l))}</button>`).join('')}</div>`;
  if (p === 'ckind') return `<div class="cp-q">${Object.entries(CKINDS).map(([k, l]) => `<button type="button" class="cp-b ${v.ckind === k ? 'on' : ''}" data-action="cmpSet" data-f="ckind" data-v="${k}">${esc(tr(l))}</button>`).join('')}</div>`;
  if (p === 'cstatus') return `<div class="cp-q">${Object.entries(CSTATUS).map(([k, [l]]) => `<button type="button" class="cp-b ${v.cstatus === k ? 'on' : ''}" data-action="cmpSet" data-f="cstatus" data-v="${k}">${esc(tr(l))}</button>`).join('')}</div>`;
  if (p === 'asset') { const ps = S.projects.filter(x => x.clientId === v.client).map(x => x.id), as = S.rAssets.filter(a => ps.includes(a.projectId));
    return `<div class="cp-list">${as.map(a => `<button type="button" class="cp-li ${v.asset === a.id ? 'on' : ''}" data-action="cmpSet" data-f="asset" data-v="${esc(a.id)}"><b>${esc(a.title)}</b><small>${esc((projById(a.projectId) || {}).name || '')}</small></button>`).join('') || `<div class="muted small">${esc(tr(v.client ? 'لا توجد تسليمات لهذا العميل بعد' : 'اختر العميل أولاً'))}</div>`}${v.asset ? `<button type="button" class="cp-li" data-action="cmpSet" data-f="asset" data-v=""><b>${esc(tr('بلا ربط'))}</b></button>` : ''}</div>`; }
  if (p === 'gkind') return textPop('gkind', 'النوع', v.gkind, 'text', 'كاميرا، عدسة، إضاءة، صوت…');
  if (p === 'serial') return textPop('serial', 'الرقم التسلسلي', v.serial, 'text', 'اختياري');
  return '';
}
function cmpMoreHtml() {
  const k = C.kind, v = C.v;
  if (k === 'task') return `<div id="cmpEd"></div><div class="cm-row"><label class="cm-l"><i data-lucide="map-pin"></i><span class="sr">${esc(tr('المكان'))}</span><input type="text" class="input" id="cmpLoc" maxlength="160" value="${esc(v.loc || '')}" placeholder="${esc(tr('المكان (اختياري)'))}"></label>
    ${S.attOn ? `<label class="cm-file btn btn-ghost"><i data-lucide="paperclip"></i><span>${esc(tr(C.pending.length ? '{n} ملفات' : 'ملفات', {n: C.pending.length}))}</span><input type="file" multiple id="cmpFiles" data-change="cmpFiles" hidden></label>` : ''}</div>`;
  if (k === 'idea') return `<div id="cmpEd"></div>`;
  if (k === 'shoot') return `<textarea class="input" id="cmpDesc" rows="4" maxlength="3000" placeholder="${esc(tr('ملاحظات للفريق: اللباس، الدخول، المواقف؛ وتُضاف قائمة اللقطات من ورقة التصوير…'))}">${esc(v.notes || '')}</textarea>`;
  if (k === 'content') return `<textarea class="input" id="cmpDesc" rows="4" maxlength="4000" placeholder="${esc(tr('النص المرافق…'))}">${esc(v.caption || '')}</textarea><input type="url" class="input ltr" id="cmpLink" maxlength="500" value="${esc(v.link || '')}" placeholder="${esc(tr('رابط البوست بعد النشر (اختياري)'))}">`;
  if (k === 'project') return `<textarea class="input" id="cmpDesc" rows="3" maxlength="2000" placeholder="${esc(tr('ما المطلوب؟ سطران يوضحان الفكرة لأي عضو…'))}">${esc(v.desc || '')}</textarea>`;
  if (k === 'client') return `<textarea class="input" id="cmpDesc" rows="3" maxlength="2000" placeholder="${esc(tr('طريقة الدفع، التفضيلات، والملاحظات المهمة…'))}">${esc(v.notes || '')}</textarea>`;
  return '';
}
function cmpRenderAll() {
  byId('cmpChips').innerHTML = cmpChips();
  const pop = byId('cmpPop'), ph = cmpPopHtml(); pop.innerHTML = ph; pop.hidden = !ph;
  const more = byId('cmpMore');
  if (C.more) { if (!more.dataset.k || more.dataset.k !== C.kind + (C.id || '')) { more.innerHTML = cmpMoreHtml(); more.dataset.k = C.kind + (C.id || ''); cmpMountEd(); } more.hidden = false; }
  else { more.hidden = true; }
  if (!C.more) { more.innerHTML = ''; more.dataset.k = ''; }
  const canDel = C.id && ((C.kind === 'task') || (C.kind === 'project' && isAdmin()) || (C.kind === 'client' && isAdmin() && !(S.clients.find(c => c.id === C.id) || {}).internal) || (C.kind === 'idea') || ['shoot', 'content', 'booking'].includes(C.kind) || (C.kind === 'gear' && isAdmin()) || (C.kind === 'asset' && (isAdmin() || (S.rAssets.find(a => a.id === C.id) || {}).createdBy === S.me)));
  byId('cmpDel').hidden = !canDel;
  byId('cmpPreview').innerHTML = C.kind === 'task' && !C.id ? cmpPreviewText() : '';
  icons();
}
function cmpPreviewText() {
  const t = cmpTitle(); if (!t) return esc(tr('Enter للحفظ · Esc للإغلاق'));
  return esc(tr('ستُضاف: «{t}»', {t: t.slice(0, 60)}));
}
function cmpMountEd() {
  const host = byId('cmpEd'); if (!host) return;
  C.ed = buildEditor(host, tr(C.kind === 'idea' ? 'اشرح الفكرة…' : 'ملاحظات ومخرجات…'));
  C.ed.setHTML(C.v.desc || '');
}
function cmpReadMore() {
  if (!C.more) return;
  if (C.ed && byId('cmpEd')) C.v.desc = C.ed.isEmpty() ? '' : C.ed.getHTML();
  const loc = byId('cmpLoc'); if (loc) C.v.loc = loc.value.trim().slice(0, 160);
  const d = byId('cmpDesc'); if (d) { if (C.kind === 'client' || C.kind === 'shoot') C.v.notes = d.value.trim().slice(0, 3000); else if (C.kind === 'content') C.v.caption = d.value.trim().slice(0, 4000); else C.v.desc = d.value.trim().slice(0, 2000); }
  const lk = byId('cmpLink'); if (lk) C.v.link = lk.value.trim().slice(0, 500);
  $$('#cmpPop [data-role]').forEach(i => { const x = C.v.team && C.v.team.find(t => t.id === i.dataset.role); if (x) x.role = i.value.trim().slice(0, 40); });
}
function cmpChip(k) {
  cmpReadMore(); const v = C.v;
  const toggles = {urgent: 'urgent', done: 'done', blocked: 'blocked', pinned: 'pinned', active: 'active'};
  if (toggles[k]) { v[toggles[k]] = !v[toggles[k]]; C.dirty = true; C.pop = ''; cmpRenderAll(); return; }
  $$('#cmpPop [data-role]').forEach(i => { const x = v.team && v.team.find(t => t.id === i.dataset.role); if (x) x.role = i.value.trim().slice(0, 40); });
  C.pop = C.pop === k ? '' : k; C.calM = ''; C.rangeStep = 0; cmpRenderAll();
  const f = $('#cmpPop input:not([type=date]):not([type=time])'); if (f && C.pop) setTimeout(() => f.focus(), 30);
}
function cmpSetText(key, val) {
  const v = C.v; val = String(val || '').trim();
  if (key === 'newtag') { const n = val.replace(/^#/, '').replace(/\s+/g, '_').slice(0, 40); if (n && !v.tags.includes(n)) { v.manualTags.push(n); v.tags.push(n); } C.dirty = true; cmpRenderAll(); return; }
  if (key === 'map') { if (val && !/^https?:\/\//i.test(val)) { toast('يجب أن يبدأ الرابط بـ https://', 'err'); return; } C.v.map = val.slice(0, 500); C.dirty = true; C.pop = ''; cmpRenderAll(); return; }
  if (key === 'newclient') { if (!val) return; const ex = S.clients.find(c => c.name === val); if (ex) { v.client = ex.id; v.newClient = ''; } else { v.client = '__new'; v.newClient = val.slice(0, 120); } }
  else if (key === 'email') { if (val && !/^\S+@\S+\.\S+$/.test(val)) { toast('البريد الإلكتروني غير صحيح', 'err'); return; } v.email = val.slice(0, 120); }
  else v[key] = val.slice(0, key === 'phone' ? 40 : 120);
  C.dirty = true; C.pop = ''; cmpRenderAll(); byId('cmpInput').focus();
}
async function cmpSave() {
  cmpReadMore();
  const k = C.kind, v = C.v, title = cmpTitle();
  if (!title) { toast(k === 'task' ? 'اكتب ما تريد إضافته' : 'اكتب الاسم', 'err'); byId('cmpInput').focus(); return; }
  const btn = byId('cmpGo'); if (btn.disabled) return; btn.disabled = true;
  try {
    if (k === 'task') await cmpSaveTask(title);
    else if (k === 'project') await cmpSaveProject(title);
    else if (k === 'client') await cmpSaveClient(title);
    else if (k === 'idea') await cmpSaveIdea(title);
    else if (k === 'asset') await cmpSaveAsset(title);
    else if (k === 'shoot') await cmpSaveShoot(title);
    else if (k === 'content') await cmpSaveContent(title);
    else if (k === 'gear') await cmpSaveGear(title);
    else if (k === 'booking') await cmpSaveBooking(title);
  } finally { btn.disabled = false; }
}
async function cmpSaveTask(title) {
  const v = C.v, prev = C.id ? S.tasks.find(x => x.id === C.id) : null;
  if (level(S.view === 'projects' ? 'projects' : S.view) === 'view' && !prev) { toast('لديك صلاحية العرض فقط هنا', 'err'); return; }
  const ids = cmpPeople().slice(0, 12), projText = (v.project || '').slice(0, 120), ex = projText && findProjByName(projText);
  if (v.desc && v.desc.length > MAX_RICH) { toast('الوصف طويل جداً', 'err'); return; }
  const status = prev ? (v.done ? 'completed' : (prev.status === 'completed' ? 'in_progress' : prev.status)) : (v.done ? 'completed' : v.status0);
  const row = {title: title.slice(0, 200), project: ex ? ex.name : projText, unit: prev ? prev.unit : defaultUnit(), assignee_id: ids[0] || null,
    priority: v.urgent ? 'urgent' : (prev && prev.priority !== 'urgent' ? prev.priority : 'medium'), status, due_date: v.due || null, description: v.desc || ''};
  if (S.v5) { row.all_day = !!v.allDay && !v.time; row.due_time = v.time || null; row.location = v.loc || null; row.tags = v.tags.slice(0, 12); }
  if (S.v6) row.remind_before = v.remind === '' || v.remind == null ? null : +v.remind;
  if (S.v3t) row.assignee_ids = ids;
  if (S.v7) row.blocked = !!v.blocked && status !== 'completed';
  if (row.tags && row.tags.length) await ensureTags(row.tags);
  if (S.v4) row.project_id = projText ? await ensureProject(projText) : null;
  let id = C.id, ok;
  if (id) ok = !!(await run(sb.from('tasks').update(row).eq('id', id)));
  else { row.sop_checklist = [false, false, false, false]; const d = await run(sb.from('tasks').insert(row)); ok = !!d; id = d && d[0].id; }
  if (!ok) return;
  if (!prev) await logAct({task: id, kind: 'created', detail: row.title, targets: ids.filter(x => x !== S.me)});
  else { const acts = []; if (prev.status !== row.status) acts.push({task: id, kind: 'status', detail: row.status, targets: prev.assigneeIds}); const added = ids.filter(x => !prev.assigneeIds.includes(x)); if (added.length) acts.push({task: id, kind: 'assigned', targets: added}); if (acts.length) await logAct(acts); }
  if (C.pending.length) await uploadFiles(id, C.pending);
  const wasEdit = !!prev; closeComposer(true);
  toast(wasEdit ? 'تم الحفظ' : (row.due_date ? tr('أُضيفت إلى {d}', {d: fmtDate(row.due_date)}) : 'أُضيفت'), 'ok');
  await refresh();
  if (wasEdit && drawerOpen() && D.id === id) { const t = S.tasks.find(x => x.id === id); if (t) setDrawerMode('view'); }
}
async function cmpSaveProject(name) {
  const v = C.v, p = C.id ? projById(C.id) : null, ex = findProjByName(name);
  if (ex && ex.id !== C.id) { toast('يوجد مشروع بالاسم نفسه', 'err'); return; }
  let clientId = v.client;
  if (clientId === '__new') { const d = await run(sb.from('clients').insert({name: v.newClient, created_by: S.me, owner_id: S.me})); if (!d) return; clientId = d[0].id; }
  if (!clientId && S.v7) { toast('اختر العميل (الأعمال الداخلية تحت «آسكون»)', 'err'); C.pop = 'client'; cmpRenderAll(); return; }
  const row = {name: name.slice(0, 120), deadline: v.deadline || null, client_id: clientId || null, description: (v.desc || '').trim() || null};
  if (S.v7) { row.lead_id = v.lead || null; row.team = v.team.filter(t => mem(t.id)).slice(0, 20); }
  const propose = !p && !isAdmin();
  if (p) { if (['active', 'delivered', 'done'].includes(v.status) && p.status !== 'proposed' && p.status !== 'rejected') row.status = v.status; }
  else { row.status = propose ? 'proposed' : 'active'; row.proposed_by = S.me; if (v.ideaId) row.idea_id = v.ideaId; if (!propose) { row.approved_by = S.me; row.approved_at = new Date().toISOString(); } }
  const d = await run(p ? sb.from('projects').update(row).eq('id', p.id) : sb.from('projects').insert(row)); if (!d) return;
  if (p && p.name !== row.name) { try { await sb.from('tasks').update({project: row.name}).eq('project_id', p.id); } catch (e) {} }
  if (!p) { S.projKey = d[0].id; S.clientKey = clientId || null; try { await sb.from('activity').insert({actor: S.me, kind: propose ? 'proposed' : 'project', detail: row.name, targets: [], project_id: d[0].id}); } catch (e) {} }
  closeComposer(true); toast(propose ? 'أُرسل الاقتراح إلى المدير' : 'تم حفظ المشروع', 'ok');
  if (!p && S.view !== 'projects') { await refresh(); setView('projects'); } else await refresh();
}
async function cmpSaveClient(name) {
  const v = C.v, id = C.id;
  if (S.clients.some(c => c.name === name && c.id !== id)) { toast('يوجد عميل بالاسم نفسه', 'err'); return; }
  const row = {name: name.slice(0, 120), contact: v.contact || null, phone: v.phone || null, email: v.email || null, notes: v.notes || null};
  if (S.v7) { row.sector = v.sector || null; row.owner_id = v.owner || null; }
  const d = await run(id ? sb.from('clients').update(row).eq('id', id) : sb.from('clients').insert({...row, created_by: S.me})); if (!d) return;
  closeComposer(true); toast('تم الحفظ', 'ok');
  if (!id && d[0]) { S.clientKey = d[0].id; S.projKey = null; if (S.view !== 'projects') { await refresh(); setView('projects'); return; } }
  await refresh();
}
async function cmpSaveIdea(title) {
  const v = C.v, n = C.id ? S.notes.find(x => x.id === C.id) : null;
  if (v.desc && v.desc.length > MAX_RICH) { toast('المحتوى طويل جداً', 'err'); return; }
  const row = {title: title.slice(0, 200), content: v.desc || '', color: NOTE_COLORS.includes(v.color) ? v.color : 'note-yellow', unit: n ? n.unit : defaultUnit()};
  if (S.v3n) { row.pinned = !!v.pinned; row.sticker = STICKERS.includes(v.sticker) ? v.sticker : null; }
  if (await run(n ? sb.from('notes').update(row).eq('id', n.id) : sb.from('notes').insert(row))) { closeComposer(true); toast(n ? 'تم الحفظ' : 'أُضيفت إلى جدار الأفكار', 'ok'); await refresh(); }
}
async function cmpSaveAsset(title) {
  const v = C.v; if (!v.projectId) { toast(v.pick ? 'اختر العميل والمشروع أولاً' : 'افتح مشروعاً أولاً', 'err'); if (v.pick) { C.pop = 'dproject'; cmpRenderAll(); } return; }
  const row = {title: title.slice(0, 160), owner_id: v.owner || S.me}; if (S.v7) row.due = v.due || null;
  if (C.id) { if (await run(sb.from('review_assets').update(row).eq('id', C.id))) { closeComposer(true); toast('تم الحفظ', 'ok'); await refresh(); } return; }
  const d = await run(sb.from('review_assets').insert({...row, project_id: v.projectId, created_by: S.me})); if (!d) return;
  closeComposer(true); await refresh(); openReview(d[0].id);
}
async function cmpSaveShoot(title) {
  const v = C.v; if (!v.due) { toast('حدّد يوم التصوير', 'err'); C.pop = 'due'; cmpRenderAll(); return; }
  const pid = v.project ? (findProjByName(v.project) || {}).id || null : null;
  const row = {title: title.slice(0, 160), date: v.due, call_time: v.time || null, location: v.loc || null, map_url: v.map || null, contact: v.contact || null, notes: v.notes || null, crew: cmpPeople().slice(0, 30), project_id: pid};
  let id = C.id; const d = await run(id ? sb.from('shoots').update(row).eq('id', id) : sb.from('shoots').insert(row)); if (!d) return; id = id || d[0].id;
  const had = S.bookings.filter(b => b.shootId === id), keep = v.gear;
  const rm = had.filter(b => !keep.includes(b.gearId) || b.from !== v.due).map(b => b.id);
  if (rm.length) await run(sb.from('gear_bookings').delete().in('id', rm));
  const add = keep.filter(g => !had.some(b => b.gearId === g && b.from === v.due && !rm.includes(b.id)));
  if (add.length) await run(sb.from('gear_bookings').insert(add.map(g => ({gear_id: g, shoot_id: id, project_id: pid, date_from: v.due, date_to: v.due, holder: S.me, note: row.title}))));
  { const prev = C.id ? ((S.shoots.find(x => x.id === C.id) || {}).crew || []) : [], fresh = cmpPeople().filter(x => x !== S.me && !prev.includes(x)); if (fresh.length) await shNotify({id, title: row.title, projectId: pid}, fresh, tr('أضافك إلى يوم تصوير «{t}» — {d}', {t: row.title, d: fmtDate(v.due)}), 'crew'); }
  const wasNew = !C.id; closeComposer(true); toast(wasNew ? tr('تم حجز يوم التصوير {d}', {d: fmtDate(v.due)}) : 'تم الحفظ', 'ok');
  if (wasNew) { S.shootKey = id; if (S.view !== 'production') { await refresh(); setView('production'); return; } } await refresh();
}
async function cmpSaveContent(title) {
  const v = C.v; if (!v.client) { toast('اختر العميل', 'err'); C.pop = 'client'; cmpRenderAll(); return; }
  if (!v.due) { toast('حدّد موعد النشر', 'err'); C.pop = 'due'; cmpRenderAll(); return; }
  const row = {title: title.slice(0, 160), client_id: v.client, date: v.due, platform: v.platform, kind: v.ckind, status: v.cstatus, owner_id: v.owner || null, asset_id: v.asset || null, caption: v.caption || null, link: v.link && /^https?:\/\//i.test(v.link) ? v.link : null};
  if (await run(C.id ? sb.from('content_items').update(row).eq('id', C.id) : sb.from('content_items').insert(row))) { closeComposer(true); toast('تم الحفظ', 'ok'); await refresh(); }
}
async function cmpSaveGear(name) {
  const v = C.v, row = {name: name.slice(0, 80), kind: v.gkind || null, serial: v.serial || null, active: v.active !== false};
  if (await run(C.id ? sb.from('gear').update(row).eq('id', C.id) : sb.from('gear').insert(row))) { closeComposer(true); toast('تم الحفظ', 'ok'); await refresh(); }
}
async function cmpSaveBooking(note) {
  const v = C.v; if (!v.gearId) { toast('اختر القطعة', 'err'); C.pop = 'gearOne'; cmpRenderAll(); return; }
  if (v.to < v.from) { toast('تاريخ النهاية قبل البداية', 'err'); return; }
  const busy = gearBusy(v.gearId, v.from, v.to, {booking: C.id}); if (busy) { toast(tr('القطعة محجوزة: {w}', {w: busyText(busy)}), 'err'); return; }
  const row = {gear_id: v.gearId, date_from: v.from, date_to: v.to, holder: v.holder || null, note: note.slice(0, 200), project_id: v.project ? (findProjByName(v.project) || {}).id || null : null};
  if (await run(C.id ? sb.from('gear_bookings').update(row).eq('id', C.id) : sb.from('gear_bookings').insert(row))) { closeComposer(true); toast('تم الحجز', 'ok'); await refresh(); }
}
function cmpDelete() {
  const k = C.kind, id = C.id; if (!id) return;
  if (k === 'task') { closeComposer(true); D.id = id; deleteTask(); return; }
  if (k === 'project') { closeComposer(true); deleteProject(id); return; }
  if (k === 'client') { closeComposer(true); deleteClient(id); return; }
  if (k === 'idea') { closeComposer(true); confirmBox('حذف الفكرة', 'ستُحذف الفكرة نهائياً.', async () => { if (await run(sb.from('notes').delete().eq('id', id))) { toast('تم الحذف'); await refresh(); } }, 'حذف'); return; }
  if (k === 'asset') { closeComposer(true); RV.id = id; rvDelAsset(); }
  const del = (tbl, msg) => { closeComposer(true); confirmBox('حذف', msg, async () => { if (await run(sb.from(tbl).delete().eq('id', id))) { toast('تم الحذف'); await refresh(); } }, 'حذف'); };
  if (k === 'shoot') del('shoots', 'سيُحذف يوم التصوير مع حجوزات المعدات الخاصة به.');
  if (k === 'content') del('content_items', 'سيُحذف هذا المحتوى من التقويم.');
  if (k === 'gear') del('gear', 'ستُحذف القطعة مع جميع حجوزاتها. لإيقافها مؤقتاً فقط، حدّدها كـ«موقوفة».');
  if (k === 'booking') del('gear_bookings', 'سيُحذف الحجز.');
}
async function cmpFiles(list) {
  const files = [...list]; if (!files.length) return;
  if (C.pending.length + files.length > MAX_PER_TASK) { toast(tr('الحد الأقصى {n} ملفاً لكل مهمة', {n: MAX_PER_TASK}), 'err'); return; }
  for (const f of files) { const err = await validateFile(f); if (err) toast(`${f.name}: ${err}`, 'err'); else C.pending.push(f); }
  C.dirty = true; const lbl = $('.cm-file span'); if (lbl) lbl.textContent = tr(C.pending.length ? '{n} ملفات' : 'ملفات', {n: C.pending.length});
}

/* ==========================================================================
   v9 — الإنتاج: أيام التصوير (ورقة التصوير) + حجز المعدات
   ========================================================================== */
const crewOf = sh => sh.crew.map(id => mem(id)).filter(Boolean);
const gearOfShoot = sh => S.bookings.filter(b => b.shootId === sh.id).map(b => S.gear.find(g => g.id === b.gearId)).filter(Boolean);
const dayShort = d => new Date(d + 'T00:00:00').toLocaleDateString(loc(), {weekday: 'short'});
function date9(d) { return `<span class="date9 ${d === TODAY ? 'today' : ''}"><b class="ltr">${esc(String(+d.slice(8, 10)))}</b><small>${esc(d === TODAY ? tr('اليوم') : dayShort(d))}</small></span>`; }
function shootRow(sh) {
  const p = projById(sh.projectId), crew = crewOf(sh), gear = gearOfShoot(sh), done = sh.shots.filter(x => x.done).length;
  return `<button type="button" class="row9 shoot-row" data-action="openShoot" data-id="${esc(sh.id)}">${date9(sh.date)}
    <span class="r-main"><b>${esc(sh.title)}</b><small>${esc([sh.call ? tr('الساعة {t}', {t: sh.call}) : '', sh.location, p ? p.name : ''].filter(Boolean).join(' · ') || '—')}</small></span>
    <span class="r-side">${sh.files.ready ? `<span class="pill9 ed-${sh.files.edSt || 'new'}"><i data-lucide="scissors"></i>${esc([(mem(sh.files.editor) || {}).name ? firstOf(mem(sh.files.editor).name) : '', tr(sh.files.edSt === 'done' ? 'منتهٍ' : sh.files.edSt === 'working' ? 'قيد العمل' : sh.files.edSt === 'received' ? 'استلم' : 'تم التسليم')].filter(Boolean).join(' · '))}</span>` : `<span class="pill9 sh-st-${sh.status}">${esc(tr((SH_ST.find(x => x[0] === sh.status) || SH_ST[0])[1]))}</span>`}${gear.length ? `<span class="pill9"><i data-lucide="camera"></i>${gear.length}</span>` : ''}${sh.shots.length ? `<span class="pill9 ${done === sh.shots.length ? 'pos' : ''}"><i data-lucide="list-checks"></i>${done}/${sh.shots.length}</span>` : ''}${crew.length ? avStack(crew, 4) : ''}</span>
    <i data-lucide="chevron-left" class="flip-r"></i></button>`;
}
function renderProduction() {
  const box = byId('prodBox'); if (!box || !S.me) return;
  if (!S.v9) { box.innerHTML = `<div class="ph9"><div><h1>${esc(tr('الإنتاج'))}</h1></div></div><div class="notice">${esc(tr('تعمل صفحة الإنتاج بعد تحديث قاعدة البيانات (ملف supabase/2026-12-19-v9-production-money-content.sql).'))}</div>`; return; }
  if (S.shootKey) { const sh = S.shoots.find(x => x.id === S.shootKey); if (sh) { renderShootSheet(box, sh); return; } S.shootKey = null; }
  const up = S.shoots.filter(x => x.date >= TODAY).sort((a, b) => (a.date + a.call).localeCompare(b.date + b.call));
  const past = S.shoots.filter(x => x.date < TODAY).sort((a, b) => b.date.localeCompare(a.date));
  const wk = up.filter(x => x.date <= addDays(TODAY, 6)).length, busyToday = S.gear.filter(g => g.active && gearBusy(g.id, TODAY, TODAY)).length;
  const canE = level('production') === 'edit', tab = ['gear', 'tpl'].includes(S.prodTab) ? S.prodTab : 'shoots';
  box.innerHTML = `
  <div class="ph9"><div><h1>${esc(tr('الإنتاج'))}</h1><p>${esc([wk ? tr('{n} تصويرات هذا الأسبوع', {n: wk}) : tr('لا يوجد تصوير هذا الأسبوع'), tr('{n} من {m} قطع محجوزة اليوم', {n: busyToday, m: S.gear.filter(g => g.active).length})].join(' · '))}</p></div><span class="grow"></span>
    ${canE ? `<button type="button" class="btn btn-ghost" data-action="newBooking"><i data-lucide="calendar-plus"></i><span>${esc(tr('حجز معدات'))}</span></button><button type="button" class="btn btn-rec" data-action="newShoot"><i data-lucide="clapperboard"></i><span>${esc(tr('يوم تصوير'))}</span></button>` : ''}</div>
  <div class="tabs9" role="tablist"><button type="button" class="${tab === 'shoots' ? 'on' : ''}" data-action="prodTab" data-t="shoots"><i data-lucide="clapperboard"></i>${esc(tr('أيام التصوير'))}<em>${up.length}</em></button><button type="button" class="${tab === 'gear' ? 'on' : ''}" data-action="prodTab" data-t="gear"><i data-lucide="camera"></i>${esc(tr('المعدات'))}<em>${S.gear.filter(g => g.active).length}</em></button><button type="button" class="${tab === 'tpl' ? 'on' : ''}" data-action="prodTab" data-t="tpl"><i data-lucide="layout-template"></i>${esc(tr('قوالب اللقطات'))}<em>${(S.shTpls || []).length}</em></button></div>
  ${tab === 'shoots' ? `
    <section class="card9"><div class="sec-h"><h2>${esc(tr('القادم'))}</h2></div>${up.length ? up.map(shootRow).join('') : `<div class="vw-empty">${esc(tr('لا يوجد تصوير محجوز. «يوم تصوير» يُنشئ ورقة تصوير تتضمن المكان والفريق والمعدات واللقطات.'))}</div>`}</section>
    ${past.length ? `<section class="card9" style="margin-top:14px"><div class="sec-h"><h2>${esc(tr('السابقة'))}</h2><span class="muted small">${past.length}</span></div>${past.slice(0, 8).map(shootRow).join('')}</section>` : ''}`
  : tab === 'tpl' ? renderTplTab() : gearBoard()}`;
}
function gearBoard() {
  const off = S.gearOff || 0, start = addDays(TODAY, off * 7), days = [...Array(7)].map((_, i) => addDays(start, i));
  const gear = S.gear.filter(g => g.active || isAdmin()), canE = level('production') === 'edit';
  return `<section class="card9 gb">
    <div class="sec-h"><h2>${esc(tr('توزيع المعدات'))}</h2><span class="muted small">${esc(fmtDate(days[0]) + ' ← ' + fmtDate(days[6]))}</span><span class="grow"></span>
      <div class="seg sm"><button type="button" data-action="gearOff" data-d="-1" aria-label="${esc(tr('الأسبوع السابق'))}"><i data-lucide="chevron-right" class="flip"></i></button><button type="button" class="${off === 0 ? 'on' : ''}" data-action="gearOff" data-d="0">${esc(tr('هذا الأسبوع'))}</button><button type="button" data-action="gearOff" data-d="1" aria-label="${esc(tr('الأسبوع القادم'))}"><i data-lucide="chevron-left" class="flip"></i></button></div>
      ${isAdmin() ? `<button type="button" class="link" data-action="newGear"><i data-lucide="plus"></i>${esc(tr('قطعة جديدة'))}</button>` : ''}</div>
    <div class="gb-scroll"><div class="gb-grid" style="--d:7">
      <div class="gb-h gb-corner"></div>${days.map(d => `<div class="gb-h ${d === TODAY ? 'today' : ''}"><b>${esc(dayShort(d))}</b><span class="ltr">${esc(d.slice(8, 10))}</span></div>`).join('')}
      ${gear.map(g => `<button type="button" class="gb-name ${g.active ? '' : 'off'}" ${isAdmin() ? `data-action="editGear" data-id="${esc(g.id)}"` : 'disabled'}><b>${esc(g.name)}</b><small>${esc(g.active ? g.kind : tr('موقوفة'))}</small></button>
        ${days.map(d => { const b = gearBusy(g.id, d, d); if (!b) return `<button type="button" class="gb-c free" ${canE && g.active ? `data-action="bookCell" data-g="${esc(g.id)}" data-d="${d}" aria-label="${esc(tr('احجز {g} يوم {d}', {g: g.name, d: fmtDate(d)}))}"` : 'disabled'}><i data-lucide="plus"></i></button>`;
          const sh = b.shootId && S.shoots.find(x => x.id === b.shootId), h = mem(b.holder), first = b.from === d || d === days[0];
          return `<button type="button" class="gb-c busy ${sh ? 'sh' : ''}" data-action="${sh ? 'openShoot' : 'editBooking'}" data-id="${esc(sh ? sh.id : b.id)}" title="${esc(busyText(b))}">${first ? `<span>${esc((sh ? sh.title : b.note) || '—')}</span>${h ? `<small>${esc(firstOf(h.name))}</small>` : ''}` : ''}</button>`; }).join('')}`).join('')}
    </div></div>
    <div class="gb-legend"><span><i class="lg sh"></i>${esc(tr('محجوزة لتصوير'))}</span><span><i class="lg bk"></i>${esc(tr('حجز مستقل'))}</span>${canE ? `<span class="muted">${esc(tr('انقر على خانة فارغة للحجز'))}</span>` : ''}</div>
  </section>`;
}
/* ==========================================================================
   يوم التصوير الكامل — إعدادات الكاميرا، اللقطات، الفريق، الموقع، المعدات، الملفات
   ========================================================================== */
const SH_ST = [['prep', 'تحضير', 'pencil-ruler'], ['ready', 'جاهز', 'circle-check'], ['shooting', 'قيد التصوير', 'clapperboard'], ['done', 'انتهى التصوير', 'flag'], ['filed', 'تم حفظ الملفات', 'hard-drive']];
const CAM_F = [
  ['orient', 'الاتجاه', ['16:9 أفقي', '9:16 عمودي', '1:1 مربع', '4:5', '2.39:1 سينمائي']],
  ['res', 'الدقة', ['4K DCI 4096', '4K UHD 3840', 'FHD 1920', 'HD 1280']],
  ['codec', 'الكودك', ['XAVC S 4:2:0 8bit', 'XAVC S 4:2:2 10bit', 'XAVC HS 4:2:2 10bit', 'XAVC S-I 4:2:2 10bit', 'ProRes RAW (خارجي)']],
  ['bitrate', 'البت ريت', ['60M', '100M', '150M', '200M', '280M', '600M']],
  ['fps', 'الفريمات', ['23.98', '24', '25', '29.97', '30', '50', '59.94', '60', '100', '120']],
  ['shutter', 'الشتر', ['حسب قاعدة 180°', '1/48', '1/50', '1/60', '1/100', '1/120', '1/200', '1/240', 'Auto']],
  ['iso', 'ISO', ['Base 800', 'Base 12800', 'Auto ISO', '100', '200', '400', '640', '1600', '3200', '6400']],
  ['aperture', 'الفتحة', ['f/1.4', 'f/1.8', 'f/2', 'f/2.8', 'f/4', 'f/5.6', 'f/8', 'f/11']],
  ['wb', 'الوايت بالانس', ['Auto', '3200K تنغستن', '4300K', '5600K نهار', '6500K غيم', 'Custom (كرت رمادي)']],
  ['profile', 'البروفايل', ['S-Log3', 'S-Cinetone', 'HLG3', 'Standard / Rec.709', 'Cine EI']],
  ['gamut', 'الألوان (Gamut)', ['S-Gamut3.Cine', 'S-Gamut3', 'Rec.709', 'Rec.2020']],
  ['nd', 'فلتر ND', ['بدون', 'Variable ND', 'ND 0.6', 'ND 0.9', 'ND 1.2']],
  ['focus', 'الفوكس', ['AF-C تتبّع وجه/عين', 'AF-C منطقة', 'AF-S', 'MF يدوي']],
  ['stab', 'التثبيت', ['Active', 'Standard', 'مطفي (مع الرونين/التريبود)']],
  ['audio', 'الصوت', ['مايك الكاميرا', 'مايك خارجي XLR', 'وايرلس لاف', 'بدون صوت']],
  ['alevel', 'مستوى الصوت', ['Auto', 'يدوي −12dB', 'يدوي −18dB']],
  ['tc', 'التايم كود', ['Free Run', 'Rec Run', 'مزامنة مع كاميرا B']]];
const SHOT_F = {
  size: ['Establishing', 'EWS عامة جداً', 'WS عامة', 'MS متوسطة', 'MCU متوسطة قريبة', 'CU قريبة', 'ECU قريبة جداً', 'Detail / Insert', 'Two-shot', 'OTS فوق الكتف', 'POV', 'B-roll', 'Interview A-cam', 'Interview B-cam', '360'],
  angle: ['مستوى العين', 'عالية High', 'منخفضة Low', 'من فوق Top-down', 'مايلة Dutch', 'من الأرض Ground'],
  move: ['ثابتة', 'Pan', 'Tilt', 'Push in', 'Pull out', 'Tracking', 'Orbit', 'مشي بالرونين', 'بالإيد', 'Slider', 'Whip pan', 'Reveal', 'Crane / Jib'],
  speed: ['عادي', 'سلو موشن 50', 'سلو موشن 100', 'سلو موشن 120', 'تايم لابس', 'هايبر لابس'],
  audio: ['في صوت', 'بدون صوت', 'Room tone', 'صوت منفصل']};
const SHOT_OVR = ['orient', 'res', 'fps', 'shutter', 'iso', 'aperture', 'wb', 'profile', 'nd', 'focus', 'stab'];
const CREW_ROLES = ['مخرج', 'منتج', 'مدير تصوير DOP', 'مصور A', 'مصور B', 'مساعد كاميرا', 'صوت', 'إضاءة', 'مسؤول الملفات DIT', 'مونتير', 'مساعد إنتاج', 'مكياج', 'سائق'];
const SHOT_TPL = [
  ['expo', 'معرض', 'store', [['لقطة تأسيسية للمكان من الخارج', 'Establishing', 'ثابتة', 'عادي', 'must'], ['مدخل المعرض — لقطة عامة', 'WS عامة', 'مشي بالرونين', 'عادي', 'must'], ['الزوار بين الأجنحة', 'MS متوسطة', 'Tracking', 'عادي', 'must'], ['تفاصيل المنتجات المعروضة', 'Detail / Insert', 'Slider', 'سلو موشن 50', 'must'], ['لقاءات وأحاديث بين الحضور', 'Two-shot', 'بالإيد', 'عادي', 'nice'], ['مقابلة مع المنظّم', 'Interview A-cam', 'ثابتة', 'عادي', 'must'], ['لقطة عامة من فوق', 'EWS عامة جداً', 'Pan', 'عادي', 'nice'], ['هايبر لابس للحركة', 'WS عامة', 'ثابتة', 'هايبر لابس', 'nice']]],
  ['interview', 'مقابلة', 'mic', [['الضيف واسع مع المكان', 'Interview A-cam', 'ثابتة', 'عادي', 'must'], ['قريبة على الضيف', 'Interview B-cam', 'ثابتة', 'عادي', 'must'], ['تفاصيل اليدين والتعابير', 'Detail / Insert', 'بالإيد', 'عادي', 'nice'], ['الضيف أثناء المشي (B-roll)', 'MS متوسطة', 'مشي بالرونين', 'سلو موشن 50', 'must'], ['الضيف في مكان عمله', 'B-roll', 'Slider', 'عادي', 'must'], ['Room tone 30 ثانية', 'WS عامة', 'ثابتة', 'عادي', 'must']]],
  ['product', 'منتج', 'package', [['المنتج على خلفية نظيفة', 'MS متوسطة', 'ثابتة', 'عادي', 'must'], ['دوران حول المنتج', 'MCU متوسطة قريبة', 'Orbit', 'سلو موشن 50', 'must'], ['تفاصيل الخامة والشعار', 'ECU قريبة جداً', 'Slider', 'سلو موشن 100', 'must'], ['المنتج بالاستخدام', 'MS متوسطة', 'بالإيد', 'عادي', 'must'], ['فتح العبوة', 'Top-down', 'ثابتة', 'عادي', 'nice'], ['لقطة ختامية للمنتج', 'CU قريبة', 'Push in', 'سلو موشن 120', 'must']]],
  ['event', 'فعالية', 'party-popper', [['المكان قبل وصول الحضور', 'Establishing', 'ثابتة', 'تايم لابس', 'nice'], ['وصول الضيوف', 'MS متوسطة', 'بالإيد', 'عادي', 'must'], ['الكلمات على المسرح', 'MS متوسطة', 'ثابتة', 'عادي', 'must'], ['ردود فعل الجمهور', 'CU قريبة', 'بالإيد', 'عادي', 'must'], ['لقطة عامة للقاعة', 'EWS عامة جداً', 'Pan', 'عادي', 'must'], ['تفاصيل الديكور', 'Detail / Insert', 'Slider', 'سلو موشن 50', 'nice'], ['مقابلات سريعة', 'Interview A-cam', 'بالإيد', 'عادي', 'nice']]],
  ['food', 'مطعم', 'utensils', [['واجهة المطعم', 'Establishing', 'Push in', 'عادي', 'must'], ['الأجواء في الداخل', 'WS عامة', 'مشي بالرونين', 'عادي', 'must'], ['الشيف أثناء التحضير', 'MCU متوسطة قريبة', 'بالإيد', 'عادي', 'must'], ['تفاصيل الطبخ والنار', 'ECU قريبة جداً', 'ثابتة', 'سلو موشن 120', 'must'], ['الطبق جاهزاً — لقطة علوية', 'Top-down', 'ثابتة', 'عادي', 'must'], ['الزبائن أثناء تناول الطعام', 'CU قريبة', 'بالإيد', 'سلو موشن 50', 'nice']]],
  ['estate', 'عقارات', 'building-2', [['المبنى من الخارج', 'Establishing', 'Pull out', 'عادي', 'must'], ['المدخل والممر', 'WS عامة', 'مشي بالرونين', 'عادي', 'must'], ['لقطة عامة لكل غرفة', 'WS عامة', 'Pan', 'عادي', 'must'], ['تفاصيل التشطيب', 'Detail / Insert', 'Slider', 'عادي', 'nice'], ['الإطلالة من النافذة', 'WS عامة', 'Reveal', 'عادي', 'must'], ['تايم لابس للغروب', 'EWS عامة جداً', 'ثابتة', 'تايم لابس', 'nice']]]];
const sStr = (v, n) => String(v ?? '').slice(0, n);
const sPick = (v, list) => list.includes(v) ? v : '';
function cleanCam(r) { const o = {}; if (r && typeof r === 'object') { CAM_F.forEach(([k]) => { if (r[k]) o[k] = sStr(r[k], 40); }); if (r.note) o.note = sStr(r.note, 600); } return o; }
function cleanShot(x, i) {
  const st = ['done', 'redo', 'cut'].includes(x.st) ? x.st : x.done === true ? 'done' : '';
  const o = {id: String(x.id || ('s' + i + Math.random().toString(36).slice(2, 7))).replace(/[^\w-]/g, '').slice(0, 20), text: sStr(x.text, 200), st, done: st === 'done',
    size: sStr(x.size, 40), angle: sStr(x.angle, 40), move: sStr(x.move, 40), speed: sStr(x.speed, 40), audio: sStr(x.audio, 40), body: sStr(x.body, 60), lens: sStr(x.lens, 60), focal: sStr(x.focal, 20),
    prio: x.prio === 'nice' ? 'nice' : 'must', ref: /^https?:\/\//i.test(String(x.ref || '')) ? sStr(x.ref, 400) : '', note: sStr(x.note, 400), take: sStr(x.take, 20), ovr: {}};
  if (x.ovr && typeof x.ovr === 'object') SHOT_OVR.forEach(k => { if (x.ovr[k]) o.ovr[k] = sStr(x.ovr[k], 40); });
  return o;
}
function cleanSite(r) { r = r && typeof r === 'object' ? r : {}; return {phone: sStr(r.phone, 40), parking: sStr(r.parking, 300), power: ['yes', 'no', 'bring'].includes(r.power) ? r.power : '', permits: sStr(r.permits, 300), storage: sStr(r.storage, 300), reps: sStr(r.reps, 300), releases: r.releases === true, note: sStr(r.note, 800)}; }
function cleanGearOut(r) { r = r && typeof r === 'object' ? r : {};
  return {items: (Array.isArray(r.items) ? r.items : []).slice(0, 60).map(x => ({id: safeId(x && x.id), bat: sStr(x && x.bat, 6), cards: sStr(x && x.cards, 6), back: ['ok', 'missing', 'damaged'].includes(x && x.back) ? x.back : '', note: sStr(x && x.note, 300)})).filter(x => x.id),
    outAt: sStr(r.outAt, 40), outBy: r.outBy ? safeId(r.outBy) : '', backAt: sStr(r.backAt, 40), backBy: r.backBy ? safeId(r.backBy) : ''}; }
function cleanFiles(r) { r = r && typeof r === 'object' ? r : {};
  return {owner: r.owner ? safeId(r.owner) : '', editor: r.editor ? safeId(r.editor) : '', cards: (Array.isArray(r.cards) ? r.cards : []).slice(0, 40).map(x => ({label: sStr(x && x.label, 80), dump: !!(x && x.dump), backup: !!(x && x.backup)})),
    where: sStr(r.where, 400), size: sStr(r.size, 40), ready: r.ready === true, readyAt: sStr(r.readyAt, 40),
    drive: sStr(r.drive, 80), folder: sStr(r.folder, 300), due: isDateStr(r.due) ? String(r.due).slice(0, 10) : '', brief: sStr(r.brief, 1500), edSt: ['received', 'working', 'done'].includes(r.edSt) ? r.edSt : ''}; }
function cleanRoles(a, crew) {
  const list = (Array.isArray(a) ? a : []).slice(0, 40).map(x => ({u: x && x.u ? safeId(x.u) : '', name: sStr(x && x.name, 80), role: sStr(x && x.role, 60), at: /^\d\d:\d\d$/.test(String(x && x.at)) ? x.at : '', phone: sStr(x && x.phone, 40)}))
    .filter(x => x.u ? crew.includes(x.u) : x.name);
  crew.forEach(u => { if (!list.some(x => x.u === u)) list.push({u, name: '', role: '', at: '', phone: ''}); });
  return list;
}
const shCanE = () => level('production') === 'edit';
const shOnCrew = sh => sh.crew.includes(S.me);
const camOf = (sh, x) => Object.assign({}, sh.cam, x ? x.ovr : {});
const shutterFor = fps => { const f = parseFloat(fps); if (!f) return ''; const n = Math.round(f * 2); return '1/' + ({48: 50, 47: 50, 50: 50, 60: 60, 59: 60, 100: 100, 119: 120, 120: 120, 200: 200, 240: 240}[n] || n); };
const camVal = (c, k) => k === 'shutter' && c.shutter === 'حسب قاعدة 180°' ? (shutterFor(c.fps) ? shutterFor(c.fps) + ' (180°)' : c.shutter) : c[k] || '';
const lensOpts = () => [...new Set([...S.gear.filter(g => /عدس|lens/i.test(g.kind + g.name)).map(g => g.name), '24–70', '70–200', '16–35', '50mm', '85mm'])];
const bodyOpts = () => [...new Set([...S.gear.filter(g => /كامير|camera/i.test(g.kind + g.name)).map(g => g.name), 'Sony FX3', 'Sony V5', 'كاميرا 360', 'موبايل'])];
const selF = (path, val, opts, ro, ph, cls) => `<select class="input sm ${cls || ''}" data-sf="${path}" ${ro ? 'disabled' : ''} aria-label="${esc(ph || '')}"><option value="">${esc(ph || '—')}</option>${[...new Set([...(val && !opts.includes(val) ? [val] : []), ...opts])].map(o => `<option ${o === val ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
const inF = (path, val, ro, ph, cls, extra) => `<input class="input sm ${cls || ''}" data-sf="${path}" value="${esc(val || '')}" ${ro ? 'readonly' : ''} placeholder="${esc(ph || '')}" aria-label="${esc(ph || '')}" ${extra || ''}>`;
async function shPatch(sh, cols, quiet) {
  const ok = await run(sb.from('shoots').update(cols).eq('id', sh.id)); if (!ok) return false;
  if (cols.shots) sh.shots = cols.shots.map(cleanShot); if (cols.cam) sh.cam = cleanCam(cols.cam); if (cols.site) sh.site = cleanSite(cols.site);
  if (cols.crew) sh.crew = cols.crew; if (cols.crew_roles) sh.roles = cleanRoles(cols.crew_roles, sh.crew);
  if (cols.gear_out) sh.gearOut = cleanGearOut(cols.gear_out); if (cols.files) sh.files = cleanFiles(cols.files); if (cols.status) sh.status = cols.status;
  if (cols.contact !== undefined) sh.contact = cols.contact || '';
  if (!quiet) toast('تم الحفظ', 'ok'); return true;
}
const shRerender = () => { const y = window.scrollY; renderProduction(); icons(); window.scrollTo(0, y); };
async function shNotify(sh, targets, detail, what) {
  targets = [...new Set(targets.filter(u => u && u !== S.me))]; if (!targets.length) return;
  try { await sb.from('activity').insert({actor: S.me, kind: 'shoot', detail: String(detail).slice(0, 300), targets, project_id: sh.projectId || null, meta: {shoot: sh.id, what, shoot_title: sh.title}}); } catch (e) {}
}
function shSetPath(obj, path, val) { const ks = path.split('.'); let o = obj; for (let i = 0; i < ks.length - 1; i++) { const k = ks[i]; if (o[k] == null) o[k] = /^\d+$/.test(ks[i + 1]) ? [] : {}; o = o[k]; } o[ks[ks.length - 1]] = val; }
function shFieldX(el) {
  const p = el.dataset.sf; if (p.endsWith('.prio')) { const fake = {dataset: {sf: p}, value: el.value === 'اختيارية' ? 'nice' : 'must', tagName: 'SELECT', classList: el.classList}; return shField(fake); }
  if (p === 'site.power') { const fake = {dataset: {sf: p}, value: {'تتوفر كهرباء': 'yes', 'لا يوجد': 'no', 'سنحضر مولدة/بطاريات': 'bring'}[el.value] || '', tagName: 'SELECT', classList: el.classList}; return shField(fake); }
  if (p.startsWith('shots.') && p.endsWith('.ref') && el.value && !/^https?:\/\//i.test(el.value)) { toast('يجب أن يبدأ الرابط بـ https://', 'err'); return; }
  return shField(el);
}
async function goField(el) {
  const sh = S.shoots.find(x => x.id === S.shootKey); if (!sh) return; const go = JSON.parse(JSON.stringify(sh.gearOut)), p = el.dataset.go;
  let x = p.startsWith('new:') ? null : go.items[+p]; if (!x) { const gid = p.startsWith('new:') ? p.slice(4) : ''; if (!gid) return; x = go.items.find(z => z.id === gid); if (!x) { x = {id: gid, bat: '', cards: '', back: '', note: ''}; go.items.push(x); } }
  x[el.dataset.k] = String(el.value).slice(0, el.dataset.k === 'note' ? 300 : 6);
  if (await shPatch(sh, {gear_out: go}, true)) { el.classList.add('saved'); setTimeout(() => el.classList.remove('saved'), 700); if (p.startsWith('new:')) shRerender(); }
}
async function shField(el) {
  const sh = S.shoots.find(x => x.id === S.shootKey); if (!sh) return;
  const path = el.dataset.sf, top = path.split('.')[0], rest = path.slice(top.length + 1), val = el.type === 'checkbox' ? el.checked : el.value;
  const map = {cam: ['cam', () => Object.assign({}, sh.cam)], site: ['site', () => Object.assign({}, sh.site)], shots: ['shots', () => JSON.parse(JSON.stringify(sh.shots))], crew: ['crew_roles', () => JSON.parse(JSON.stringify(sh.roles))], gear: ['gear_out', () => JSON.parse(JSON.stringify(sh.gearOut))], files: ['files', () => JSON.parse(JSON.stringify(sh.files))]};
  if (top === 'contact') { await shPatch(sh, {contact: String(val).slice(0, 160) || null}, true); return; }
  const m = map[top]; if (!m) return; const obj = m[1](); shSetPath(obj, rest, val);
  if (top === 'cam' && !val) delete obj[rest]; if (top === 'shots' && /\.ovr\./.test(rest) && !val) { const [i, , k] = rest.split('.'); delete obj[+i].ovr[k]; }
  if (top === 'shots') obj.forEach(x => { x.done = x.st === 'done'; });
  if (await shPatch(sh, {[m[0]]: obj}, true)) { el.classList.add('saved'); setTimeout(() => el.classList.remove('saved'), 700); if (el.tagName === 'SELECT' || el.type === 'checkbox') shRerender(); }
}

function shotCard(sh, x, i, canE, canMark) {
  const open = S.shotOpen === x.id, c = camOf(sh, x), chips = [x.size, x.angle !== 'مستوى العين' ? x.angle : '', x.move, x.speed !== 'عادي' ? x.speed : '', x.body, x.lens + (x.focal ? ' · ' + x.focal + 'mm' : '')].filter(Boolean);
  const ovr = Object.keys(x.ovr || {}), stB = (s, ic, l) => `<button type="button" class="sst ${s} ${x.st === s ? 'on' : ''}" ${canMark ? `data-action="shotSt" data-i="${i}" data-s="${s}"` : 'disabled'} aria-pressed="${x.st === s}" title="${esc(tr(l))}"><i data-lucide="${ic}"></i><span>${esc(tr(l))}</span></button>`;
  return `<div class="shot9 st-${x.st || 'todo'} ${open ? 'open' : ''} ${x.prio === 'must' ? 'must' : ''}" data-shot="${esc(x.id)}">
    <div class="shot9-h">
      <span class="shot9-n ltr">${pad(i + 1)}</span>
      <div class="shot9-m"><b>${esc(x.text)}</b>${x.prio === 'must' ? `<em class="must-tag">${esc(tr('إلزامية'))}</em>` : ''}
        <div class="shot9-chips">${chips.map(t => `<span>${esc(t)}</span>`).join('')}${ovr.map(k => `<span class="ovr ltr">${esc(camVal(c, k))}</span>`).join('')}${x.take ? `<span class="take">${esc(tr('أفضل لقطة: {t}', {t: x.take}))}</span>` : ''}${x.ref ? `<a href="${esc(x.ref)}" target="_blank" rel="noopener" class="ref"><i data-lucide="link"></i>${esc(tr('مرجع'))}</a>` : ''}</div>
        ${x.note && !open ? `<small class="shot9-note">${esc(x.note)}</small>` : ''}</div>
      <div class="shot9-st">${stB('done', 'check', 'تمت')}${stB('redo', 'rotate-ccw', 'إعادة')}${stB('cut', 'x', 'ملغاة')}</div>
      ${canE ? `<button type="button" class="icon-btn sm shot9-del" data-action="shotDel" data-i="${i}" aria-label="${esc(tr('حذف اللقطة'))}" title="${esc(tr('حذف اللقطة'))}"><i data-lucide="trash-2"></i></button>` : ''}
      <button type="button" class="icon-btn sm shot9-tg" data-action="shotOpen" data-id="${esc(x.id)}" aria-expanded="${open}" aria-label="${esc(tr('التفاصيل'))}"><i data-lucide="${open ? 'chevron-up' : 'sliders-horizontal'}"></i></button>
    </div>
    ${open ? `<div class="shot9-ed">
      <label class="wide"><span>${esc(tr('وصف اللقطة'))}</span>${inF(`shots.${i}.text`, x.text, !canE, tr('ماذا سنصوّر؟'), '', 'maxlength="200"')}</label>
      <label><span>${esc(tr('حجم اللقطة'))}</span>${selF(`shots.${i}.size`, x.size, SHOT_F.size, !canE)}</label>
      <label><span>${esc(tr('الزاوية'))}</span>${selF(`shots.${i}.angle`, x.angle, SHOT_F.angle, !canE)}</label>
      <label><span>${esc(tr('حركة الكاميرا'))}</span>${selF(`shots.${i}.move`, x.move, SHOT_F.move, !canE)}</label>
      <label><span>${esc(tr('السرعة'))}</span>${selF(`shots.${i}.speed`, x.speed, SHOT_F.speed, !canE)}</label>
      <label><span>${esc(tr('الكاميرا'))}</span>${selF(`shots.${i}.body`, x.body, bodyOpts(), !canE)}</label>
      <label><span>${esc(tr('العدسة'))}</span>${selF(`shots.${i}.lens`, x.lens, lensOpts(), !canE)}</label>
      <label><span>${esc(tr('البعد البؤري (mm)'))}</span>${inF(`shots.${i}.focal`, x.focal, !canE, '35', 'ltr', 'inputmode="numeric" maxlength="8"')}</label>
      <label><span>${esc(tr('الصوت'))}</span>${selF(`shots.${i}.audio`, x.audio, SHOT_F.audio, !canE)}</label>
      <label><span>${esc(tr('الأولوية'))}</span>${selF(`shots.${i}.prio`, x.prio === 'nice' ? 'اختيارية' : 'إلزامية', ['إلزامية', 'اختيارية'], !canE, 'الأولوية')}</label>
      <label><span>${esc(tr('أفضل لقطة'))}</span>${inF(`shots.${i}.take`, x.take, !canMark, tr('مثال: 3'), 'ltr', 'maxlength="20"')}</label>
      <label class="wide"><span>${esc(tr('رابط مرجعي (صورة أو فيديو للأسلوب المطلوب)'))}</span>${inF(`shots.${i}.ref`, x.ref, !canE, 'https://…', 'ltr', 'type="url" maxlength="400"')}</label>
      <label class="wide"><span>${esc(tr('ملاحظة (للمصور أو للمونتير)'))}</span>${inF(`shots.${i}.note`, x.note, !canMark, tr('مثال: في اللقطة 2 مرّ شخص أمام الكاميرا'), '', 'maxlength="400"')}</label>
      <div class="wide shot9-ovr"><span class="lbl">${esc(tr('إعدادات مختلفة عن إعدادات اليوم (اختياري)'))}</span>
        <div class="ovr-grid">${SHOT_OVR.map(k => { const f = CAM_F.find(z => z[0] === k); return `<label><span>${esc(tr(f[1]))}</span>${selF(`shots.${i}.ovr.${k}`, (x.ovr || {})[k] || '', f[2], !canE, sh.cam[k] ? tr('مثل إعداد اليوم: {v}', {v: camVal(sh.cam, k)}) : tr('مثل إعداد اليوم'))}</label>`; }).join('')}</div></div>
      ${canE ? `<div class="wide shot9-acts"><button type="button" class="link" data-action="shotMove" data-i="${i}" data-d="-1"><i data-lucide="arrow-up"></i>${esc(tr('للأعلى'))}</button><button type="button" class="link" data-action="shotMove" data-i="${i}" data-d="1"><i data-lucide="arrow-down"></i>${esc(tr('للأسفل'))}</button><button type="button" class="link" data-action="shotDup" data-i="${i}"><i data-lucide="copy"></i>${esc(tr('تكرار'))}</button><span class="grow"></span><button type="button" class="link danger-txt" data-action="shotDel" data-i="${i}"><i data-lucide="trash-2"></i>${esc(tr('حذف'))}</button></div>` : ''}
    </div>` : ''}</div>`;
}
function tplPicker() {
  const t = (S.shTpls || []).find(x => x.id === S.tplPick); if (!t) return '';
  return `<div class="tpl-pick"><div class="sec-h"><h3><i data-lucide="${esc(t.icon)}"></i>${esc(t.name)}</h3><span class="muted small">${esc(tr('أزل التحديد عن اللقطات غير المطلوبة'))}</span><span class="grow"></span><button type="button" class="link" data-action="tplPickAll">${esc(tr('تحديد الكل / إلغاء التحديد'))}</button></div>
    <div class="tpl-pick-l">${t.shots.map((x, i) => `<label><input type="checkbox" class="tpk" value="${i}" checked><span class="ltr">${pad(i + 1)}</span><b>${esc(x.text)}</b><small>${esc([x.size, x.move, x.speed !== 'عادي' ? x.speed : ''].filter(Boolean).join(' · '))}</small></label>`).join('')}</div>
    <div class="go-acts"><button type="button" class="btn btn-rec sm" data-action="tplApply" data-id="${esc(t.id)}"><i data-lucide="plus"></i>${esc(tr('إضافة المحدّد'))}</button><button type="button" class="btn btn-ghost sm" data-action="tplPickClose">${esc(tr('إلغاء'))}</button></div></div>`;
}
function renderTplTab() {
  const canE = shCanE(), list = S.shTpls || [];
  if (!S.v9t) return `<div class="notice">${esc(tr('تعمل القوالب بعد تحديث قاعدة البيانات.'))}</div>`;
  if (S.tplEdit) { const d = S.tplDraft; if (d) return tplEditor(d); }
  return `<section class="card9"><div class="sec-h"><h2>${esc(tr('قوالب اللقطات'))}</h2><span class="muted small">${esc(tr('مجموعات لقطات جاهزة تُضاف إلى يوم التصوير بنقرة واحدة'))}</span><span class="grow"></span>${canE ? `<button type="button" class="btn btn-rec sm" data-action="tplNew"><i data-lucide="plus"></i>${esc(tr('قالب جديد'))}</button>` : ''}</div>
    <div class="tpl-grid">${list.map(t => `<div class="tpl-card"><div class="tpl-card-h"><i data-lucide="${esc(t.icon)}"></i><b>${esc(t.name)}</b><em>${esc(tr('{n} لقطات', {n: t.shots.length}))}</em></div>
      <ol>${t.shots.slice(0, 5).map(x => `<li>${esc(x.text)}</li>`).join('')}${t.shots.length > 5 ? `<li class="muted">${esc(tr('و {n} المزيد…', {n: t.shots.length - 5}))}</li>` : ''}</ol>
      ${canE ? `<div class="tpl-card-a"><button type="button" class="link" data-action="tplEdit" data-id="${esc(t.id)}"><i data-lucide="pencil"></i>${esc(tr('تعديل'))}</button><button type="button" class="link" data-action="tplDup" data-id="${esc(t.id)}"><i data-lucide="copy"></i>${esc(tr('نسخة'))}</button><span class="grow"></span>${isAdmin() || t.by === S.me ? `<button type="button" class="link danger-txt" data-action="tplDel" data-id="${esc(t.id)}"><i data-lucide="trash-2"></i>${esc(tr('حذف'))}</button>` : ''}</div>` : ''}</div>`).join('') || `<div class="vw-empty">${esc(tr('لا توجد قوالب. أنشئ أول قالب.'))}</div>`}</div></section>`;
}
const TPL_ICONS = ['bookmark', 'store', 'mic', 'package', 'party-popper', 'utensils', 'building-2', 'car', 'shirt', 'heart-pulse', 'graduation-cap', 'plane', 'dumbbell', 'baby', 'camera', 'clapperboard'];
function tplEditor(d) {
  return `<section class="card9 tpl-ed"><nav class="crumb"><button type="button" class="link" data-action="tplEditClose">${esc(tr('القوالب'))}</button><i data-lucide="chevron-left" class="flip-r"></i><b>${esc(d.name || tr('قالب جديد'))}</b></nav>
    <div class="tpl-ed-top"><label><span>${esc(tr('اسم القالب'))}</span><input class="input" data-td="name" value="${esc(d.name)}" maxlength="80" placeholder="${esc(tr('مثال: حفل زفاف، رياضة، بودكاست…'))}"></label>
      <div class="tpl-icons"><span>${esc(tr('الأيقونة'))}</span><div>${TPL_ICONS.map(ic => `<button type="button" class="${d.icon === ic ? 'on' : ''}" data-action="tplIcon" data-ic="${ic}" aria-label="${ic}"><i data-lucide="${ic}"></i></button>`).join('')}</div></div></div>
    <div class="tpl-rows">${d.shots.map((x, i) => `<div class="tpl-row"><span class="ltr">${pad(i + 1)}</span>
      <input class="input sm tr-t" data-td="shots.${i}.text" value="${esc(x.text)}" maxlength="200" placeholder="${esc(tr('وصف اللقطة'))}">
      <select class="input sm" data-td="shots.${i}.size" aria-label="${esc(tr('الحجم'))}"><option value="">${esc(tr('الحجم'))}</option>${SHOT_F.size.map(o => `<option ${o === x.size ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>
      <select class="input sm" data-td="shots.${i}.move" aria-label="${esc(tr('الحركة'))}"><option value="">${esc(tr('الحركة'))}</option>${SHOT_F.move.map(o => `<option ${o === x.move ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>
      <select class="input sm" data-td="shots.${i}.speed" aria-label="${esc(tr('السرعة'))}">${SHOT_F.speed.map(o => `<option ${o === (x.speed || 'عادي') ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>
      <select class="input sm" data-td="shots.${i}.prio" aria-label="${esc(tr('الأولوية'))}"><option value="must" ${x.prio !== 'nice' ? 'selected' : ''}>${esc(tr('إلزامية'))}</option><option value="nice" ${x.prio === 'nice' ? 'selected' : ''}>${esc(tr('اختيارية'))}</option></select>
      <span class="tpl-row-a"><button type="button" class="icon-btn sm" data-action="tplRowMove" data-i="${i}" data-d="-1" aria-label="${esc(tr('للأعلى'))}"><i data-lucide="arrow-up"></i></button><button type="button" class="icon-btn sm" data-action="tplRowMove" data-i="${i}" data-d="1" aria-label="${esc(tr('للأسفل'))}"><i data-lucide="arrow-down"></i></button><button type="button" class="icon-btn sm" data-action="tplRowDel" data-i="${i}" aria-label="${esc(tr('حذف'))}"><i data-lucide="trash-2"></i></button></span></div>`).join('') || `<div class="vw-empty">${esc(tr('لا توجد لقطات في القالب'))}</div>`}</div>
    <button type="button" class="link q-addrow" data-action="tplRowAdd"><i data-lucide="plus"></i>${esc(tr('لقطة'))}</button>
    <div class="go-acts"><button type="button" class="btn btn-rec" data-action="tplSaveEdit"><i data-lucide="save"></i>${esc(tr('حفظ القالب'))}</button><button type="button" class="btn btn-ghost" data-action="tplEditClose">${esc(tr('إلغاء'))}</button></div></section>`;
}
function tdRead() { const d = S.tplDraft; if (!d) return; $$('[data-td]').forEach(el => { const k = el.dataset.td; if (k === 'name') d.name = el.value; else { const [, i, f] = k.split('.'); if (d.shots[+i]) d.shots[+i][f] = el.value; } }); }
function shTabShots(sh, canE, canMark) {
  const n = sh.shots.length, dn = sh.shots.filter(x => x.st === 'done').length, redo = sh.shots.filter(x => x.st === 'redo').length, mustLeft = sh.shots.filter(x => x.prio === 'must' && !x.st).length;
  return `<section class="card9 cs-shots9">
    <div class="sec-h"><h2>${esc(tr('اللقطات'))}</h2>${n ? `<span class="pill9 ${dn === n ? 'pos' : ''}">${dn}/${n}</span>` : ''}${redo ? `<span class="pill9 warn">${esc(tr('{n} إعادة', {n: redo}))}</span>` : ''}${mustLeft ? `<span class="pill9 neg">${esc(tr('{n} «إلزامية» متبقية', {n: mustLeft}))}</span>` : ''}<span class="grow"></span>
      ${canE ? `<div class="sh-tpl-wrap"><button type="button" class="btn btn-ghost sm" data-action="tplMenu"><i data-lucide="layout-template"></i>${esc(tr('إضافة من قالب'))}</button>${S.tplOpen ? `<div class="sh-tpl card9">
        <small class="muted">${esc(tr('اختر قالباً، ثم حدّد اللقطات المطلوبة'))}</small>${(S.shTpls || []).map(t => `<button type="button" data-action="tplPick" data-id="${esc(t.id)}"><i data-lucide="${esc(t.icon)}"></i>${esc(t.name)}<em>${t.shots.length}</em></button>`).join('') || `<div class="vw-empty sm">${esc(tr('لا توجد قوالب بعد'))}</div>`}
        <button type="button" class="sh-tpl-mng" data-action="tplManage"><i data-lucide="settings-2"></i>${esc(tr('إدارة القوالب (إضافة، تعديل، حذف)'))}</button>
        ${n && S.v9t ? `<div class="sh-tpl-save"><input class="input sm" id="tplName" maxlength="80" value="${esc(sh.title)}" aria-label="${esc(tr('اسم القالب'))}"><button type="button" class="btn btn-ghost sm" data-action="tplSave"><i data-lucide="bookmark-plus"></i>${esc(tr('حفظ لقطات هذا اليوم كقالب'))}</button></div>` : ''}</div>` : ''}</div>` : ''}</div>
    ${S.tplPick ? tplPicker() : ''}
    <div class="shot9-list">${sh.shots.map((x, i) => shotCard(sh, x, i, canE, canMark)).join('') || `<div class="vw-empty">${esc(tr('لا توجد لقطات بعد. اكتب أول لقطة في الأسفل، أو اختر قالباً جاهزاً.'))}</div>`}</div>
    ${canE ? `<form class="shot-add" data-shot-form autocomplete="off"><input class="input" id="shotIn" maxlength="200" placeholder="${esc(tr('لقطة جديدة… ثم اضغط Enter'))}" aria-label="${esc(tr('لقطة جديدة'))}"><button type="submit" class="btn btn-ghost sm"><i data-lucide="plus"></i></button></form>` : ''}
  </section>`;
}
function shTabCam(sh, canE) {
  const c = sh.cam;
  return `<section class="card9"><div class="sec-h"><h2>${esc(tr('إعدادات الكاميرا لليوم'))}</h2><span class="muted small">${esc(tr(canE ? 'تُطبّق على جميع اللقطات، ويمكن تخصيص إعدادات كل لقطة على حدة' : 'يحددها مدير التصوير'))}</span></div>
    <div class="cam-grid">${CAM_F.map(([k, l, opts]) => `<label class="cam-f ${c[k] ? 'set' : ''}"><span>${esc(tr(l))}</span>${canE ? selF('cam.' + k, c[k] || '', opts, false) : `<b class="ltr">${esc(camVal(c, k) || '—')}</b>`}${k === 'shutter' && c.shutter === 'حسب قاعدة 180°' && shutterFor(c.fps) ? `<small class="ltr">= ${esc(shutterFor(c.fps))}</small>` : ''}</label>`).join('')}</div>
    <label class="cam-note"><span>${esc(tr('ملاحظة للمصور'))}</span>${canE ? `<textarea class="input" rows="2" data-sf="cam.note" maxlength="600" placeholder="${esc(tr('مثال: التصوير بالكامل بـ S-Log3 مع تعريض +1.5'))}">${esc(c.note || '')}</textarea>` : `<p class="brief">${esc(c.note || '—')}</p>`}</label>
  </section>`;
}
function shTabTeam(sh, canE) {
  const free = S.team.filter(m => m.active && !sh.crew.includes(m.id)), si = sh.site;
  return `<div class="cs-two">
  <section class="card9"><div class="sec-h"><h2>${esc(tr('الفريق بالأدوار'))}</h2><span class="muted small">${sh.roles.length}</span></div>
    <div class="crew9">${sh.roles.map((r, i) => { const m = r.u ? mem(r.u) : null, nm = m ? m.name : r.name, ph = r.phone, wa = ph.replace(/[^\d+]/g, '').replace(/^0/, '963').replace(/^\+/, '');
      return `<div class="crew9-r">${avatar(nm, r.u || nm)}<div class="crew9-m"><b>${esc(nm)}</b>${!m ? `<small class="muted">${esc(tr('من خارج الفريق'))}</small>` : ''}</div>
        ${selF(`crew.${i}.role`, r.role, CREW_ROLES, !canE, tr('الدور'), 'crew9-role')}
        ${inF(`crew.${i}.at`, r.at, !canE, sh.call || tr('الوصول'), 'ltr crew9-at', `type="time" title="${esc(tr('ساعة الوصول'))}"`)}
        ${inF(`crew.${i}.phone`, ph, !canE, tr('الرقم'), 'ltr crew9-ph', 'inputmode="tel" maxlength="40"')}
        ${ph ? `<a class="icon-btn sm" href="tel:${esc(ph.replace(/[^\d+]/g, ''))}" aria-label="${esc(tr('اتصال'))}"><i data-lucide="phone"></i></a><a class="icon-btn sm" href="https://wa.me/${esc(wa)}" target="_blank" rel="noopener" aria-label="WhatsApp"><i data-lucide="message-circle"></i></a>` : ''}
        ${canE ? `<button type="button" class="icon-btn sm" data-action="crewDel" data-i="${i}" aria-label="${esc(tr('إزالة'))}"><i data-lucide="x"></i></button>` : ''}</div>`; }).join('') || `<div class="vw-empty">${esc(tr('لا يوجد أحد بعد'))}</div>`}</div>
    ${canE ? `<div class="crew9-add"><select class="input sm" id="crewPick" aria-label="${esc(tr('أضف من الفريق'))}"><option value="">${esc(tr('أضف من الفريق…'))}</option>${free.map(m => `<option value="${esc(m.id)}">${esc(m.name)}</option>`).join('')}</select><button type="button" class="btn btn-ghost sm" data-action="crewAdd"><i data-lucide="user-plus"></i>${esc(tr('إضافة'))}</button>
      <span class="muted small">${esc(tr('أو'))}</span><input class="input sm" id="crewExt" maxlength="80" placeholder="${esc(tr('اسم من خارج الفريق (مستقل)'))}"><button type="button" class="btn btn-ghost sm" data-action="crewAddExt"><i data-lucide="plus"></i></button></div>` : ''}
  </section>
  <section class="card9"><div class="sec-h"><h2>${esc(tr('الموقع والتنسيق'))}</h2></div>
    <div class="site9">
      <div class="site9-loc"><i data-lucide="map-pin"></i><div><b>${esc(sh.location || tr('لم يُحدّد المكان'))}</b>${sh.map ? `<a href="${esc(sh.map)}" target="_blank" rel="noopener" class="link"><i data-lucide="navigation"></i>${esc(tr('افتح الخريطة'))}</a>` : ''}</div>${canE ? `<button type="button" class="link" data-action="editShoot" data-id="${esc(sh.id)}">${esc(tr('تغيير'))}</button>` : ''}</div>
      <label><span>${esc(tr('المسؤول في الموقع (من طرف العميل)'))}</span>${inF('contact', sh.contact, !canE, tr('الاسم'), '', 'maxlength="160"')}</label>
      <label><span>${esc(tr('رقمه'))}</span><div class="ph-row">${inF('site.phone', si.phone, !canE, '09…', 'ltr', 'inputmode="tel" maxlength="40"')}${si.phone ? `<a class="icon-btn sm" href="tel:${esc(si.phone.replace(/[^\d+]/g, ''))}" aria-label="${esc(tr('اتصال'))}"><i data-lucide="phone"></i></a>` : ''}</div></label>
      <label><span>${esc(tr('الكهرباء في الموقع'))}</span>${selF('site.power', {yes: 'تتوفر كهرباء', no: 'لا يوجد', bring: 'سنحضر مولدة/بطاريات'}[si.power] || '', ['تتوفر كهرباء', 'لا يوجد', 'سنحضر مولدة/بطاريات'], !canE)}</label>
      <label><span>${esc(tr('مواقف السيارات'))}</span>${inF('site.parking', si.parking, !canE, tr('أين نركن السيارات؟'), '', 'maxlength="300"')}</label>
      <label><span>${esc(tr('التصاريح'))}</span>${inF('site.permits', si.permits, !canE, tr('هل يوجد تصريح؟ ومن أي جهة؟'), '', 'maxlength="300"')}</label>
      <label><span>${esc(tr('مكان وضع المعدات'))}</span>${inF('site.storage', si.storage, !canE, tr('غرفة، سيارة…'), '', 'maxlength="300"')}</label>
      <label class="wide"><span>${esc(tr('الحضور من طرف العميل'))}</span>${inF('site.reps', si.reps, !canE, tr('الأسماء والصفات'), '', 'maxlength="300"')}</label>
      <label class="wide chk"><input type="checkbox" data-sf="site.releases" ${si.releases ? 'checked' : ''} ${canE ? '' : 'disabled'}><span>${esc(tr('نحتاج إلى موافقة الأشخاص الظاهرين في التصوير'))}</span></label>
      <label class="wide"><span>${esc(tr('ملاحظات الموقع'))}</span><textarea class="input" rows="2" data-sf="site.note" maxlength="800" ${canE ? '' : 'readonly'}>${esc(si.note)}</textarea></label>
    </div>
  </section></div>`;
}
function shTabGear(sh, canE, canMark) {
  const gear = gearOfShoot(sh), go = sh.gearOut, it = id => go.items.find(x => x.id === id) || {id, bat: '', cards: '', back: '', note: ''}, back = !!go.backAt;
  const bad = gear.filter(g => ['missing', 'damaged'].includes(it(g.id).back));
  return `<section class="card9"><div class="sec-h"><h2>${esc(tr('المعدات الخارجة'))}</h2><span class="muted small">${gear.length}</span><span class="grow"></span>
      ${canE ? `<button type="button" class="link" data-action="editShoot" data-id="${esc(sh.id)}"><i data-lucide="pencil"></i>${esc(tr('تغيير القطع'))}</button>` : ''}
      ${gear.length ? `<button type="button" class="btn btn-ghost sm" data-action="shPrint" data-m="gear"><i data-lucide="file-down"></i>${esc(tr('قائمة المعدات PDF'))}</button>` : ''}</div>
    <div class="go-steps"><span class="${go.outAt ? 'ok' : ''}"><i data-lucide="${go.outAt ? 'circle-check' : 'circle'}"></i>${esc(go.outAt ? tr('خرجت {d} · {w}', {d: shTime(go.outAt), w: (mem(go.outBy) || {}).name || ''}) : tr('لم تخرج بعد'))}</span><i data-lucide="arrow-left" class="flip-r"></i>
      <span class="${back ? (bad.length ? 'bad' : 'ok') : ''}"><i data-lucide="${back ? (bad.length ? 'alert-triangle' : 'circle-check') : 'circle'}"></i>${esc(back ? (bad.length ? tr('أُعيدت — {n} قطع بها مشكلة', {n: bad.length}) : tr('أُعيدت كلها {d} · {w}', {d: shTime(go.backAt), w: (mem(go.backBy) || {}).name || ''})) : tr('لم تُعد بعد'))}</span></div>
    ${gear.length ? `<table class="go-tbl"><thead><tr><th>${esc(tr('القطعة'))}</th><th class="n">${esc(tr('بطاريات'))}</th><th class="n">${esc(tr('بطاقات'))}</th><th>${esc(tr('الإرجاع'))}</th><th>${esc(tr('ملاحظة'))}</th></tr></thead><tbody>
      ${gear.map(g => { const x = it(g.id), j = go.items.findIndex(z => z.id === g.id), p = j < 0 ? 'new:' + g.id : j;
        return `<tr class="${x.back ? 'b-' + x.back : ''}"><td><b>${esc(g.name)}</b><small class="muted">${esc([g.kind, g.serial].filter(Boolean).join(' · '))}</small></td>
        <td class="n"><input class="input sm ltr" data-go="${p}" data-k="bat" value="${esc(x.bat)}" inputmode="numeric" maxlength="6" ${canMark ? '' : 'readonly'} aria-label="${esc(tr('بطاريات'))}"></td>
        <td class="n"><input class="input sm ltr" data-go="${p}" data-k="cards" value="${esc(x.cards)}" inputmode="numeric" maxlength="6" ${canMark ? '' : 'readonly'} aria-label="${esc(tr('بطاقات'))}"></td>
        <td><div class="seg sm go-back">${[['ok', 'أُعيدت', 'check'], ['missing', 'مفقودة', 'help-circle'], ['damaged', 'بها مشكلة', 'alert-triangle']].map(([k, l, ic]) => `<button type="button" class="${x.back === k ? 'on ' + k : ''}" ${canMark && go.outAt ? `data-action="goBack" data-g="${esc(g.id)}" data-s="${k}"` : 'disabled'}><i data-lucide="${ic}"></i>${esc(tr(l))}</button>`).join('')}</div></td>
        <td><input class="input sm" data-go="${p}" data-k="note" value="${esc(x.note)}" maxlength="300" ${canMark ? '' : 'readonly'} placeholder="${esc(tr('خدش، عطل في زر…'))}" aria-label="${esc(tr('ملاحظة'))}"></td></tr>`; }).join('')}</tbody></table>
      ${canMark ? `<div class="go-acts">${!go.outAt ? `<button type="button" class="btn btn-rec" data-action="goOut"><i data-lucide="log-out"></i>${esc(tr('تسجيل خروج المعدات من المكتب'))}</button><span class="muted small">${esc(tr('اطبع القائمة واصطحبها معك، وسجّل الخروج هنا عند المغادرة'))}</span>` : !back ? `<button type="button" class="btn btn-rec" data-action="goReturn"><i data-lucide="log-in"></i>${esc(tr('أُعيدت المعدات — إغلاق الإرجاع'))}</button><span class="muted small">${esc(tr('حدّد حالة كل قطعة «أُعيدت» أو «مفقودة» أو «بها مشكلة» ثم أغلق الإرجاع'))}</span>` : `<button type="button" class="link" data-action="goReopen"><i data-lucide="rotate-ccw"></i>${esc(tr('إعادة فتح الإرجاع'))}</button>`}</div>` : ''}`
    : `<div class="vw-empty">${esc(tr('لم تُحجز معدات لهذا اليوم. من «تعديل» ← المعدات.'))}</div>`}
  </section>`;
}
function shTabFiles(sh, canE, canMark) {
  const f = sh.files, crewM = sh.crew.map(mem).filter(Boolean), allOk = f.cards.length && f.cards.every(c => c.dump && c.backup), ed = f.editor && mem(f.editor);
  return `<section class="card9"><div class="sec-h"><h2>${esc(tr('الملفات بعد التصوير'))}</h2>${f.ready ? `<span class="pill9 pos"><i data-lucide="check"></i>${esc(tr('سُلّمت للمونتاج'))}</span>` : ''}</div>
    <div class="files9-top">
      <label><span>${esc(tr('مسؤول الملفات'))}</span><select class="input sm" data-sf="files.owner" ${canE ? '' : 'disabled'}><option value="">—</option>${crewM.concat(S.team.filter(m => m.active && !sh.crew.includes(m.id))).map(m => `<option value="${esc(m.id)}" ${f.owner === m.id ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}</select></label>
    </div>
    <div class="files9-rule"><i data-lucide="shield-check"></i>${esc(tr('القاعدة: لا تُهيّأ البطاقة إلا بعد حفظ نسختين منها.'))}</div>
    <div class="cards9">${f.cards.map((c, i) => `<div class="card9r ${c.dump && c.backup ? 'safe' : ''}">
      <i data-lucide="sd-card"></i>${inF(`files.cards.${i}.label`, c.label, !canMark, tr('اسم الكرت'), 'card9r-l', 'maxlength="80"')}
      <label class="chk"><input type="checkbox" data-sf="files.cards.${i}.dump" ${c.dump ? 'checked' : ''} ${canMark ? '' : 'disabled'}><span>${esc(tr('نُسخت إلى القرص'))}</span></label>
      <label class="chk"><input type="checkbox" data-sf="files.cards.${i}.backup" ${c.backup ? 'checked' : ''} ${canMark ? '' : 'disabled'}><span>${esc(tr('نسخة احتياطية ثانية'))}</span></label>
      <span class="card9r-st">${c.dump && c.backup ? `<i data-lucide="check-check"></i>${esc(tr('جاهز للفرمتة'))}` : `<i data-lucide="lock"></i>${esc(tr('لا تُهيّأ'))}`}</span>
      ${canMark ? `<button type="button" class="icon-btn sm" data-action="cardDel" data-i="${i}" aria-label="${esc(tr('حذف'))}"><i data-lucide="x"></i></button>` : ''}</div>`).join('') || `<div class="vw-empty">${esc(tr('أضف البطاقات المستخدمة'))}</div>`}</div>
    ${canMark ? `<div class="cards9-add"><button type="button" class="link" data-action="cardAdd"><i data-lucide="plus"></i>${esc(tr('بطاقة'))}</button>${gearOfShoot(sh).some(g => +((sh.gearOut.items.find(x => x.id === g.id) || {}).cards) > 0) && !f.cards.length ? `<button type="button" class="link" data-action="cardsFromGear"><i data-lucide="wand-2"></i>${esc(tr('إضافة البطاقات من قائمة المعدات'))}</button>` : ''}</div>` : ''}
    <div class="files9-loc">
      <label><span>${esc(tr('الحجم التقريبي'))}</span>${inF('files.size', f.size, !canMark, '480 GB', 'ltr', 'maxlength="40"')}</label>
    </div>
    ${f.ready ? edPanel(sh, canE) : canMark ? (S.handOpen ? handForm(sh) : `<div class="go-acts"><button type="button" class="btn btn-rec" data-action="handOpen"><i data-lucide="send"></i>${esc(tr('تسليم للمونتير'))}</button>${f.cards.length && !allOk ? `<span class="muted small warn-txt">${esc(tr('تنبيه: توجد بطاقات لم تُحفظ منها نسختان بعد'))}</span>` : ''}</div>`) : ''}
  </section>`;
}

const ED_ST = [['received', 'تم الاستلام', 'inbox'], ['working', 'قيد العمل', 'scissors'], ['done', 'منجزة', 'circle-check']];
const driveOpts = () => [...new Set(S.gear.filter(g => /هارد|hard|ssd|drive|تخزين/i.test(g.kind + ' ' + g.name)).map(g => g.name))];
const slug9 = t => String(t || '').trim().replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, '-').slice(0, 60);
function folderFor(sh) { const p = projById(sh.projectId), c = p ? clientOf(p) : null; return [sh.date.slice(0, 4), c && !c.internal ? slug9(c.name) : p ? slug9(p.name) : 'Askon', sh.date + '_' + slug9(sh.title)].join(' / '); }
function handForm(sh) {
  const f = sh.files, drives = driveOpts(), dv = f.drive || drives[0] || '';
  return `<div class="hand9"><div class="sec-h"><h3>${esc(tr('تسليم للمونتير'))}</h3><span class="grow"></span><button type="button" class="icon-btn sm" data-action="handClose" aria-label="${esc(tr('إغلاق'))}"><i data-lucide="x"></i></button></div>
    <div class="hand9-g">
      <label><span>${esc(tr('المونتير'))}</span><select class="input sm" id="hEd"><option value="">${esc(tr('اختر…'))}</option>${S.team.filter(m => m.active).map(m => `<option value="${esc(m.id)}" ${f.editor === m.id ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}</select></label>
      <label><span>${esc(tr('الهارد'))}</span><input class="input sm" id="hDrive" list="hDrives" value="${esc(dv)}" maxlength="80" placeholder="${esc(tr('هارد آسكون 2'))}"><datalist id="hDrives">${drives.map(d => `<option value="${esc(d)}">`).join('')}</datalist></label>
      <label class="wide"><span>${esc(tr('المجلد'))}</span><input class="input sm ltr-auto" id="hFolder" value="${esc(f.folder || folderFor(sh))}" maxlength="300"></label>
      <label><span>${esc(tr('موعد التسليم (اختياري)'))}</span><input class="input sm ltr" type="date" id="hDue" value="${esc(f.due)}"></label>
      <label class="wide"><span>${esc(tr('ملاحظات للمونتير (اختياري)'))}</span><textarea class="input" id="hBrief" rows="3" maxlength="1500" placeholder="${esc(tr('المدة، المقاس (ريل / عرضي)، الموسيقى، وأي تفاصيل مهمة…'))}">${esc(f.brief)}</textarea></label>
    </div>
    ${!drives.length ? `<p class="muted small">${esc(tr('نصيحة: أضف أقراص التخزين كقطع في قسم المعدات (النوع: هارد) لتظهر في القائمة.'))}</p>` : ''}
    <div class="go-acts"><button type="button" class="btn btn-rec" data-action="handSend"><i data-lucide="send"></i>${esc(tr('تسليم'))}</button><span class="muted small">${esc(tr('يصل إشعار إلى المونتير، وتظهر المهمة في صفحة «اليوم» الخاصة به'))}</span></div></div>`;
}
function edPanel(sh, canE) {
  const f = sh.files, ed = mem(f.editor), mine = f.editor === S.me, canSt = mine || canE, st = f.edSt || '', p = projById(sh.projectId), left = f.due ? dayDiff(TODAY, f.due) : null;
  const done = sh.shots.filter(x => x.st !== 'cut');
  return `<div class="ed9">
    <div class="ed9-h"><div>${ed ? avatar(ed.name, ed.id) : ''}<div><small class="muted">${esc(tr('سُلّم للمونتير'))}</small><b>${esc(ed ? ed.name : '—')}</b></div></div>
      <div class="seg ed9-st">${ED_ST.map(([k, l, ic]) => `<button type="button" class="${st === k ? 'on ' + k : ''}" ${canSt ? `data-action="edSt" data-s="${k}"` : 'disabled'}><i data-lucide="${ic}"></i>${esc(tr(l))}</button>`).join('')}</div></div>
    <dl class="ed9-kv">
      <div><dt>${esc(tr('مكان الملفات'))}</dt><dd><b>${esc(f.drive || '—')}</b>${f.folder ? `<code class="ltr-auto">${esc(f.folder)}</code><button type="button" class="link" data-action="copyText" data-t="${esc([f.drive, f.folder].filter(Boolean).join(' / '))}"><i data-lucide="copy"></i>${esc(tr('نسخ'))}</button>` : ''}</dd></div>
      <div><dt>${esc(tr('موعد التسليم'))}</dt><dd>${f.due ? `${esc(fullDate(f.due))} <span class="pill9 ${left < 0 && st !== 'done' ? 'neg' : left <= 1 && st !== 'done' ? 'warn' : ''}">${esc(left === 0 ? tr('اليوم') : left < 0 ? tr('متأخر') : leftText(left))}</span>` : esc(tr('بدون موعد'))}</dd></div>
      <div><dt>${esc(tr('تم التسليم'))}</dt><dd>${esc(shTime(f.readyAt))}</dd></div>
      ${f.brief ? `<div class="wide"><dt>${esc(tr('ملاحظات'))}</dt><dd class="brief">${esc(f.brief)}</dd></div>` : ''}
    </dl>
    ${done.length ? `<div class="ed9-shots"><h4>${esc(tr('اللقطات'))}</h4>${done.map(x => `<div class="ed9-shot"><span class="ltr">${pad(sh.shots.indexOf(x) + 1)}</span><b>${esc(x.text)}</b><small>${esc([x.size, x.speed && x.speed !== 'عادي' ? x.speed : '', x.st === 'redo' ? tr('تحتاج إعادة') : ''].filter(Boolean).join(' · '))}</small>${x.take ? `<em>${esc(tr('أفضل لقطة: {t}', {t: x.take}))}</em>` : ''}${x.note ? `<i class="nt">${esc(x.note)}</i>` : ''}</div>`).join('')}</div>` : ''}
    <div class="go-acts">${p ? `<button type="button" class="btn btn-ghost sm" data-action="openProject" data-key="${esc(p.id)}"><i data-lucide="clapperboard"></i>${esc(tr('افتح المشروع وغرفة المراجعة'))}</button>` : ''}${canE ? `<span class="grow"></span><button type="button" class="link" data-action="filesUnready"><i data-lucide="rotate-ccw"></i>${esc(tr('إلغاء التسليم'))}</button>` : ''}</div>
  </div>`;
}
const shTime = iso => { if (!iso) return ''; const d = new Date(iso); return isNaN(d) ? '' : fmtDate(iso.slice(0, 10)) + ' ' + d.toLocaleTimeString('en-GB', {hour: '2-digit', minute: '2-digit'}); };
function renderShootSheet(box, sh) {
  const p = projById(sh.projectId), c = p ? clientOf(p) : null, canE = shCanE(), canMark = canE || shOnCrew(sh);
  const d = new Date(sh.date + 'T00:00:00'), left = dayDiff(TODAY, sh.date), tab = ['shots', 'cam', 'team', 'gear', 'files'].includes(S.shTab) ? S.shTab : 'shots';
  const stI = SH_ST.findIndex(x => x[0] === sh.status), n = sh.shots.length, dn = sh.shots.filter(x => x.st === 'done').length, gear = gearOfShoot(sh);
  const camSum = ['res', 'fps', 'profile', 'orient'].map(k => sh.cam[k]).filter(Boolean).map(v => v.split(' ')[0]);
  box.innerHTML = `
  <nav class="crumb"><button type="button" class="link" data-action="closeShoot">${esc(tr('الإنتاج'))}</button><i data-lucide="chevron-left" class="flip-r"></i><b>${esc(sh.title)}</b></nav>
  <section class="cs-hero">
    <div class="cs-date"><span class="cs-dn">${esc(d.toLocaleDateString(loc(), {weekday: 'long'}))}</span><b class="ltr">${esc(String(d.getDate()))}</b><span>${esc(d.toLocaleDateString(loc(), {month: 'long'}))}</span></div>
    <div class="cs-main"><div class="cs-kick">${esc(tr('ورقة التصوير'))}${left === 0 ? ' · ' + esc(tr('اليوم')) : left > 0 ? ' · ' + esc(leftText(left)) : ''}</div><h1>${esc(sh.title)}</h1>
      <div class="cs-facts">
        ${sh.call ? `<span><i data-lucide="clock-3"></i>${esc(tr('التجمّع {t}', {t: sh.call}))}</span>` : ''}
        ${sh.location ? `<span><i data-lucide="map-pin"></i>${esc(sh.location)}</span>` : ''}
        ${camSum.length ? `<span class="ltr"><i data-lucide="aperture"></i>${esc(camSum.join(' · '))}</span>` : ''}
        ${p ? `<button type="button" class="link" data-action="openProject" data-key="${esc(p.id)}"><i data-lucide="folder"></i>${esc(p.name)}${c && !c.internal ? ' · ' + esc(c.name) : ''}</button>` : ''}
      </div></div>
    <div class="cs-acts">${sh.map ? `<a class="btn btn-ghost sm" href="${esc(sh.map)}" target="_blank" rel="noopener"><i data-lucide="navigation"></i>${esc(tr('الخريطة'))}</a>` : ''}
      <button type="button" class="btn btn-ghost sm" data-action="shareShoot" data-id="${esc(sh.id)}"><i data-lucide="send"></i>${esc(tr('أرسلها للفريق'))}</button>
      <button type="button" class="btn btn-ghost sm" data-action="shPrint" data-m="sheet"><i data-lucide="file-down"></i>${esc(tr('ورقة التصوير PDF'))}</button>
      ${canE ? `<button type="button" class="btn btn-rec sm" data-action="editShoot" data-id="${esc(sh.id)}"><i data-lucide="pencil"></i>${esc(tr('تعديل'))}</button>` : ''}</div>
  </section>
  <ol class="sh-steps">${SH_ST.map(([k, l, ic], i) => `<li class="${i < stI ? 'past' : i === stI ? 'now' : ''}"><button type="button" ${canE ? `data-action="shStatus" data-s="${k}"` : 'disabled'}><i data-lucide="${ic}"></i><span>${esc(tr(l))}</span></button></li>`).join('')}</ol>
  <div class="tabs9 sh-tabs" role="tablist">${[['shots', 'اللقطات', 'list-video', n ? dn + '/' + n : ''], ['cam', 'إعدادات الكاميرا', 'aperture', Object.keys(sh.cam).filter(k => k !== 'note').length || ''], ['team', 'الفريق والموقع', 'users', sh.roles.length || ''], ['gear', 'المعدات', 'camera', gear.length || ''], ['files', 'الملفات', 'hard-drive', sh.files.ready ? '✓' : sh.files.cards.length || '']].map(([k, l, ic, b]) => `<button type="button" role="tab" aria-selected="${tab === k}" class="${tab === k ? 'on' : ''}" data-action="shTab" data-t="${k}"><i data-lucide="${ic}"></i>${esc(tr(l))}${b !== '' ? `<em>${esc(String(b))}</em>` : ''}</button>`).join('')}</div>
  ${tab === 'shots' ? shTabShots(sh, canE, canMark) : tab === 'cam' ? shTabCam(sh, canE) : tab === 'team' ? shTabTeam(sh, canE) : tab === 'gear' ? shTabGear(sh, canE, canMark) : shTabFiles(sh, canE, canMark)}
  ${sh.notes ? `<section class="card9" style="margin-top:14px"><div class="sec-h"><h2>${esc(tr('ملاحظات عامة'))}</h2></div><p class="brief">${esc(sh.notes)}</p></section>` : ''}
  <div id="csPaper" class="cs-paper" aria-hidden="true"></div>`;
}
/* ---------- الورقة الرسمية للطباعة ---------- */
function shPaper(sh, mode) {
  const p = projById(sh.projectId), c = p ? clientOf(p) : null, gear = gearOfShoot(sh), go = sh.gearOut, it = id => go.items.find(x => x.id === id) || {};
  const logo = byId('app').querySelector('.side-brand svg.logo'), brand = logo ? logo.outerHTML : 'ASKON';
  const head = (t, en) => `<header class="cp-head">${brand}<div><span class="cp-kick">${esc(t)}</span><span class="cp-en ltr">${esc(en)}</span></div></header>
    <h1 class="cp-title">${esc(sh.title)}</h1>
    <dl class="cp-facts"><div><dt>${esc(tr('التاريخ'))}</dt><dd>${esc(fullDate(sh.date))}</dd></div><div><dt>${esc(tr('التجمّع'))}</dt><dd class="ltr">${esc(sh.call || '—')}</dd></div><div><dt>${esc(tr('المكان'))}</dt><dd>${esc(sh.location || '—')}</dd></div><div><dt>${esc(tr('المشروع'))}</dt><dd>${esc(p ? p.name + (c && !c.internal ? ' · ' + c.name : '') : '—')}</dd></div></dl>`;
  const foot = `<footer class="cp-foot"><span>${esc(tr('آسكون كرييتف — دمشق'))}</span><span class="ltr">askonltd.com</span></footer>`;
  if (mode === 'gear') return `<article class="cp">${head(tr('قائمة المعدات — خروج وإرجاع'), 'Equipment Check-out / Check-in')}
    <table class="cp-tbl"><thead><tr><th class="i">#</th><th>${esc(tr('القطعة'))}</th><th>${esc(tr('النوع / الرقم التسلسلي'))}</th><th class="n">${esc(tr('بطاريات'))}</th><th class="n">${esc(tr('بطاقات'))}</th><th class="ck">${esc(tr('خرجت'))}</th><th class="ck">${esc(tr('أُعيدت'))}</th><th>${esc(tr('ملاحظات'))}</th></tr></thead>
    <tbody>${gear.map((g, i) => `<tr><td class="i ltr">${pad(i + 1)}</td><td><b>${esc(g.name)}</b></td><td>${esc([g.kind, g.serial].filter(Boolean).join(' · '))}</td><td class="n ltr">${esc(it(g.id).bat || '')}</td><td class="n ltr">${esc(it(g.id).cards || '')}</td><td class="ck"><span class="box"></span></td><td class="ck"><span class="box"></span></td><td>${esc(it(g.id).note || '')}</td></tr>`).join('')}
      ${[0, 1].map(() => `<tr class="blank"><td></td><td></td><td></td><td></td><td></td><td class="ck"><span class="box"></span></td><td class="ck"><span class="box"></span></td><td></td></tr>`).join('')}</tbody></table>
    <div class="cp-check"><b>${esc(tr('قبل الخروج'))}</b>${['البطاريات مشحونة', 'البطاقات فارغة ومهيّأة', 'الكبلات والشواحن', 'الفلاتر وأغطية العدسات', 'الحامل والرونين متوازن'].map(t => `<span><span class="box"></span>${esc(tr(t))}</span>`).join('')}</div>
    <div class="cp-sigs"><div><span>${esc(tr('استلام المعدات (الخروج)'))}</span><i></i><small>${esc(tr('الاسم والتوقيع والساعة'))}</small></div><div><span>${esc(tr('تسليم المعدات (الإرجاع)'))}</span><i></i><small>${esc(tr('الاسم والتوقيع والساعة'))}</small></div><div><span>${esc(tr('تأكيد المكتب'))}</span><i></i><small>${esc(tr('الاسم والتوقيع'))}</small></div></div>
    ${foot}</article>`;
  const camRows = CAM_F.filter(([k]) => sh.cam[k]);
  return `<article class="cp">${head(tr('ورقة يوم التصوير'), 'Call Sheet')}
    <section class="cp-sec cp-two">
      <div><h2>${esc(tr('الفريق'))}</h2><table class="cp-tbl sm"><thead><tr><th>${esc(tr('الاسم'))}</th><th>${esc(tr('الدور'))}</th><th class="n">${esc(tr('الوصول'))}</th><th>${esc(tr('الرقم'))}</th></tr></thead><tbody>${sh.roles.map(r => { const m = r.u ? mem(r.u) : null; return `<tr><td><b>${esc(m ? m.name : r.name)}</b></td><td>${esc(r.role || '—')}</td><td class="n ltr">${esc(r.at || sh.call || '')}</td><td class="ltr">${esc(r.phone || '')}</td></tr>`; }).join('') || `<tr><td colspan="4">—</td></tr>`}</tbody></table></div>
      <div><h2>${esc(tr('الموقع'))}</h2><dl class="cp-kv">
        <div><dt>${esc(tr('العنوان'))}</dt><dd>${esc(sh.location || '—')}${sh.map ? `<br><span class="ltr cp-url">${esc(sh.map)}</span>` : ''}</dd></div>
        ${sh.contact || sh.site.phone ? `<div><dt>${esc(tr('المسؤول في الموقع'))}</dt><dd>${esc(sh.contact)} <span class="ltr">${esc(sh.site.phone)}</span></dd></div>` : ''}
        ${sh.site.power ? `<div><dt>${esc(tr('الكهرباء'))}</dt><dd>${esc(tr({yes: 'تتوفر كهرباء', no: 'لا يوجد', bring: 'سنحضر مولدة/بطاريات'}[sh.site.power]))}</dd></div>` : ''}
        ${sh.site.parking ? `<div><dt>${esc(tr('مواقف السيارات'))}</dt><dd>${esc(sh.site.parking)}</dd></div>` : ''}
        ${sh.site.permits ? `<div><dt>${esc(tr('التصاريح'))}</dt><dd>${esc(sh.site.permits)}</dd></div>` : ''}
        ${sh.site.storage ? `<div><dt>${esc(tr('المعدات'))}</dt><dd>${esc(sh.site.storage)}</dd></div>` : ''}
        ${sh.site.reps ? `<div><dt>${esc(tr('من طرف العميل'))}</dt><dd>${esc(sh.site.reps)}</dd></div>` : ''}
        ${sh.site.releases ? `<div><dt>${esc(tr('تنبيه'))}</dt><dd>${esc(tr('نحتاج إلى موافقة الأشخاص الظاهرين في التصوير'))}</dd></div>` : ''}
        ${sh.site.note ? `<div><dt>${esc(tr('ملاحظات'))}</dt><dd>${esc(sh.site.note)}</dd></div>` : ''}</dl></div>
    </section>
    ${camRows.length || sh.cam.note ? `<section class="cp-sec"><h2>${esc(tr('إعدادات الكاميرا لليوم'))}</h2><div class="cp-cam">${camRows.map(([k, l]) => `<div><small>${esc(tr(l))}</small><b class="ltr">${esc(camVal(sh.cam, k))}</b></div>`).join('')}</div>${sh.cam.note ? `<p class="cp-note">${esc(sh.cam.note)}</p>` : ''}</section>` : ''}
    <section class="cp-sec"><h2>${esc(tr('قائمة اللقطات'))}</h2>
      <table class="cp-tbl shots"><thead><tr><th class="i">#</th><th>${esc(tr('اللقطة'))}</th><th>${esc(tr('الحجم / الزاوية'))}</th><th>${esc(tr('الحركة / السرعة'))}</th><th>${esc(tr('الكاميرا / العدسة'))}</th><th>${esc(tr('إعداد مختلف'))}</th><th class="ck">✓</th></tr></thead>
      <tbody>${sh.shots.map((x, i) => `<tr class="${x.prio === 'must' ? 'must' : ''}"><td class="i ltr">${pad(i + 1)}</td><td><b>${esc(x.text)}</b>${x.prio === 'must' ? ` <em>${esc(tr('إلزامية'))}</em>` : ''}${x.note ? `<small>${esc(x.note)}</small>` : ''}</td><td>${esc([x.size, x.angle].filter(Boolean).join(' · '))}</td><td>${esc([x.move, x.speed && x.speed !== 'عادي' ? x.speed : ''].filter(Boolean).join(' · '))}</td><td>${esc([x.body, x.lens, x.focal ? x.focal + 'mm' : ''].filter(Boolean).join(' · '))}</td><td class="ltr">${esc(Object.keys(x.ovr || {}).map(k => camVal(camOf(sh, x), k)).join(' · '))}</td><td class="ck"><span class="box ${x.st === 'done' ? 'on' : ''}"></span></td></tr>`).join('') || `<tr><td colspan="7">—</td></tr>`}</tbody></table></section>
    ${gear.length ? `<section class="cp-sec"><h2>${esc(tr('المعدات'))}</h2><p class="cp-gear">${gear.map(g => esc(g.name)).join(' · ')}</p></section>` : ''}
    ${sh.notes ? `<section class="cp-sec"><h2>${esc(tr('ملاحظات عامة'))}</h2><p class="cp-note">${esc(sh.notes)}</p></section>` : ''}
    ${foot}</article>`;
}
async function saveShots(sh, list) { if (await shPatch(sh, {shots: list}, true)) shRerender(); }
function shootText(sh) {
  const p = projById(sh.projectId), gear = gearOfShoot(sh).map(g => g.name), cam = ['res', 'fps', 'profile', 'orient'].map(k => sh.cam[k]).filter(Boolean);
  return [`🎬 ${sh.title}`, `📅 ${fullDate(sh.date)}${sh.call ? ' — ' + tr('التجمّع {t}', {t: sh.call}) : ''}`, sh.location ? `📍 ${sh.location}` : '', sh.map || '', p ? `📁 ${p.name}` : '',
    sh.contact ? `📞 ${tr('في الموقع:')} ${sh.contact} ${sh.site.phone}` : '',
    sh.roles.length ? '\n👥 ' + tr('الفريق:') + '\n' + sh.roles.map(r => { const m = r.u ? mem(r.u) : null; return `• ${m ? m.name : r.name}${r.role ? ' — ' + r.role : ''}${r.at && r.at !== sh.call ? ' (' + r.at + ')' : ''}`; }).join('\n') : '',
    cam.length ? `\n🎥 ${cam.join(' · ')}` : '', gear.length ? `🧰 ${gear.join('، ')}` : '', sh.cam.note ? sh.cam.note : '', sh.notes ? `\n${sh.notes}` : '',
    sh.shots.length ? '\n' + tr('اللقطات:') + '\n' + sh.shots.map((x, i) => `${i + 1}. ${x.text}${x.size ? ' — ' + x.size : ''}${x.prio === 'must' ? ' ⭐' : ''}`).join('\n') : ''].filter(Boolean).join('\n');
}
async function shareShoot(id) {
  const sh = S.shoots.find(x => x.id === id); if (!sh) return; const text = shootText(sh);
  if (navigator.share) { try { await navigator.share({title: sh.title, text}); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(text); toast('تم النسخ — ألصقها في مجموعة الفريق', 'ok'); } catch (e) { window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener'); }
}

/* ==========================================================================
   v9 — تقويم المحتوى (سوشال ميديا) لكل العملاء
   ========================================================================== */
function contentChip(ci, withClient) {
  const c = S.clients.find(x => x.id === ci.clientId), st = CSTATUS[ci.status];
  return `<button type="button" class="ct-chip st-${ci.status}" data-action="editContent" data-id="${esc(ci.id)}" title="${esc(ci.title + ' — ' + tr(st[0]))}"><i data-lucide="${PLATFORMS[ci.platform][1]}"></i><span>${esc(ci.title)}</span>${withClient && c ? `<small>${esc(c.name)}</small>` : ''}</button>`;
}
function renderContent() {
  const box = byId('contentBox'); if (!box || !S.me) return;
  if (!S.v9) { box.innerHTML = `<div class="ph9"><div><h1>${esc(tr('المحتوى'))}</h1></div></div><div class="notice">${esc(tr('يعمل تقويم المحتوى بعد تحديث قاعدة البيانات (ملف supabase/2026-12-19-v9-production-money-content.sql).'))}</div>`; return; }
  const ym = S.contentMonth || TODAY.slice(0, 7), [y, m] = ym.split('-').map(Number), first = new Date(y, m - 1, 1), daysIn = new Date(y, m, 0).getDate();
  const startDow = (first.getDay() + 1) % 7; /* الأسبوع بيبلّش السبت */
  const cf = S.contentClient, items = S.content.filter(ci => (!cf || ci.clientId === cf) && ci.date.slice(0, 7) === ym);
  const clientsWith = S.clients.filter(c => S.content.some(ci => ci.clientId === c.id));
  const counts = Object.keys(CSTATUS).map(k => [k, items.filter(ci => ci.status === k).length]);
  const canE = level('content') === 'edit';
  const cells = []; for (let i = 0; i < startDow; i++) cells.push('<div class="ct-day pad"></div>');
  for (let d = 1; d <= daysIn; d++) { const ds = `${ym}-${pad(d)}`, list = items.filter(ci => ci.date === ds);
    cells.push(`<div class="ct-day ${ds === TODAY ? 'today' : ''} ${ds < TODAY ? 'past' : ''}"><div class="ct-dh"><span class="ltr">${d}</span>${canE ? `<button type="button" class="ct-add" data-action="newContentOn" data-d="${ds}" aria-label="${esc(tr('أضف محتوى يوم {d}', {d: fmtDate(ds)}))}"><i data-lucide="plus"></i></button>` : ''}</div>${list.map(ci => contentChip(ci, !cf)).join('')}</div>`); }
  const monthName = first.toLocaleDateString(loc(), {month: 'long', year: 'numeric'});
  const byDay = [...new Set(items.map(ci => ci.date))].sort();
  box.innerHTML = `
  <div class="ph9"><div><h1>${esc(tr('المحتوى'))}</h1><p>${esc(items.length ? tr('{n} منشورات بـ{m}', {n: items.length, m: first.toLocaleDateString(loc(), {month: 'long'})}) : tr('لا يوجد محتوى مخطط لهذا الشهر'))}</p></div><span class="grow"></span>
    ${canE ? `<button type="button" class="btn btn-rec" data-action="newContent"><i data-lucide="plus"></i><span>${esc(tr('محتوى جديد'))}</span></button>` : ''}</div>
  <div class="ct-bar">
    <div class="ct-clients"><button type="button" class="nf-chip ${!cf ? 'on' : ''}" data-action="contentClient" data-id="">${esc(tr('كل العملاء'))}</button>${clientsWith.map(c => `<button type="button" class="nf-chip ${cf === c.id ? 'on' : ''}" data-action="contentClient" data-id="${esc(c.id)}">${esc(c.name)}</button>`).join('')}</div>
    <span class="grow"></span>
    <div class="ct-month"><button type="button" class="icon-btn" data-action="contentMonth" data-d="-1" aria-label="${esc(tr('الشهر السابق'))}"><i data-lucide="chevron-right" class="flip"></i></button><b>${esc(monthName)}</b><button type="button" class="icon-btn" data-action="contentMonth" data-d="1" aria-label="${esc(tr('الشهر القادم'))}"><i data-lucide="chevron-left" class="flip"></i></button>${ym !== TODAY.slice(0, 7) ? `<button type="button" class="link" data-action="contentMonth" data-d="0">${esc(tr('هذا الشهر'))}</button>` : ''}</div>
  </div>
  <div class="ct-legend">${counts.map(([k, n]) => `<span class="st-${k}"><i></i>${esc(tr(CSTATUS[k][0]))} <b class="ltr">${n}</b></span>`).join('')}</div>
  <section class="ct-cal card9"><div class="ct-wd">${['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'].map(w => `<span>${esc(tr(w))}</span>`).join('')}</div><div class="ct-grid">${cells.join('')}</div></section>
  <section class="ct-list card9">${byDay.length ? byDay.map(ds => `<div class="ct-lday"><div class="ct-lh">${date9(ds)}<b>${esc(fullDate(ds))}</b></div>${items.filter(ci => ci.date === ds).map(ci => { const c = S.clients.find(x => x.id === ci.clientId), st = CSTATUS[ci.status];
      return `<button type="button" class="row9" data-action="editContent" data-id="${esc(ci.id)}"><span class="ct-pi st-${ci.status}"><i data-lucide="${PLATFORMS[ci.platform][1]}"></i></span><span class="r-main"><b>${esc(ci.title)}</b><small>${esc([c ? c.name : '', tr(CKINDS[ci.kind]), tr(PLATFORMS[ci.platform][0])].filter(Boolean).join(' · '))}</small></span><span class="pill9 ${st[1]}">${esc(tr(st[0]))}</span></button>`; }).join('')}</div>`).join('') : `<div class="vw-empty">${esc(tr('لا يوجد محتوى مخطط لهذا الشهر'))}</div>`}</section>`;
}

/* ==========================================================================
   v9 — بوابة الزبون، محتوى العميل، عروض الأسعار، الأرشيف، الدفعات
   ========================================================================== */
const portalUrl = tok => `${location.origin}${location.pathname.replace(/[^/]*$/, '')}portal.html#${tok}`;
function portalCard(c) {
  const l = S.cLinks.find(x => x.clientId === c.id && x.active);
  if (!l) return `<section class="card9 portal-card"><div class="pc-ic"><i data-lucide="globe"></i></div><div class="grow"><b>${esc(tr('بوابة العميل'))}</b><p class="muted">${esc(tr('رابط واحد لـ«{c}» يعرض فيه جميع مشاريعه وتسليماته ومحتواه، ويتيح له الموافقة والتعليق من المكان نفسه دون الحاجة إلى حساب.', {c: c.name}))}</p></div><button type="button" class="btn btn-rec" data-action="portalCreate" data-id="${esc(c.id)}"><i data-lucide="link"></i><span>${esc(tr('إنشاء الرابط'))}</span></button></section>`;
  const url = portalUrl(l.token), phone = (c.phone || '').replace(/[^\d]/g, '');
  const msg = tr('مرحباً، هذا رابطكم الخاص لمتابعة أعمالكم مع آسكون: {u}', {u: url});
  return `<section class="card9 portal-card on"><div class="pc-ic"><i data-lucide="globe"></i></div><div class="grow"><b>${esc(tr('بوابة العميل مفعّلة'))}</b><div class="lk-url ltr">${esc(url)}</div></div>
    <div class="pc-acts"><button type="button" class="btn btn-ghost sm" data-action="copyText" data-t="${esc(url)}"><i data-lucide="copy"></i>${esc(tr('نسخ'))}</button>
    <a class="btn btn-ghost sm" href="https://wa.me/${esc(phone)}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener"><i data-lucide="message-circle"></i>WhatsApp</a>
    <a class="btn btn-ghost sm" href="${esc(url)}" target="_blank" rel="noopener"><i data-lucide="external-link"></i>${esc(tr('عرض'))}</a>
    <button type="button" class="btn btn-ghost sm danger-txt" data-action="portalOff" data-id="${esc(l.id)}"><i data-lucide="link-2-off"></i>${esc(tr('إيقاف الرابط'))}</button></div></section>`;
}
function clientContentTab(c) {
  const list = S.content.filter(ci => ci.clientId === c.id).sort((a, b) => a.date.localeCompare(b.date));
  const up = list.filter(ci => ci.date >= TODAY), past = list.filter(ci => ci.date < TODAY).reverse().slice(0, 8);
  const row = ci => { const st = CSTATUS[ci.status], a = ci.assetId && S.rAssets.find(x => x.id === ci.assetId);
    return `<button type="button" class="row9" data-action="editContent" data-id="${esc(ci.id)}">${date9(ci.date)}<span class="r-main"><b>${esc(ci.title)}</b><small>${esc([tr(CKINDS[ci.kind]), tr(PLATFORMS[ci.platform][0]), a ? tr('مربوط بـ«{a}»', {a: a.title}) : ''].filter(Boolean).join(' · '))}</small></span><span class="pill9 ${st[1]}">${esc(tr(st[0]))}</span></button>`; };
  return `<section class="card9"><div class="sec-h"><h2>${esc(tr('القادم'))}</h2><span class="grow"></span>${level('content') === 'edit' ? `<button type="button" class="link" data-action="newContentFor" data-id="${esc(c.id)}"><i data-lucide="plus"></i>${esc(tr('محتوى جديد'))}</button>` : ''}<button type="button" class="link" data-action="contentOf" data-id="${esc(c.id)}"><i data-lucide="calendar"></i>${esc(tr('افتح بالتقويم'))}</button></div>
    ${up.length ? up.map(row).join('') : `<div class="vw-empty">${esc(tr('لا يوجد محتوى مخطط لهذا العميل'))}</div>`}</section>
    ${past.length ? `<section class="card9" style="margin-top:14px"><div class="sec-h"><h2>${esc(tr('نُشر مؤخراً'))}</h2></div>${past.map(row).join('')}</section>` : ''}`;
}
/* عروض الأسعار */
const qNum = q => 'Q-' + String(q.seq || 0).padStart(4, '0');
const qSub = q => q.items.reduce((a, x) => a + x.q * x.p, 0);
const qTotal = q => Math.max(0, qSub(q) - q.discount);
const QST = {draft: ['مسودة', ''], sent: ['أُرسل', 'blue'], accepted: ['مقبول', 'pos'], rejected: ['مرفوض', 'err']};
const money9 = (n, cur) => (cur === 'SYP' ? new Intl.NumberFormat('en-US', {maximumFractionDigits: 0}).format(n) + ' ل.س' : (cur === 'EUR' ? '€' : '$') + new Intl.NumberFormat('en-US', {maximumFractionDigits: 2}).format(n));
const qName = q => { const c = q.clientId && S.clients.find(x => x.id === q.clientId); return c ? c.name : q.toName; };
const brandImg = k => { const v = S.brand && S.brand[k]; return typeof v === 'string' && /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(v) ? v : ''; };
function qRow(q) {
  return `<button type="button" class="row9 q-row" data-action="openQuote" data-id="${esc(q.id)}"><span class="q-num ltr">${esc(qNum(q))}</span><span class="r-main"><b>${esc(q.title)}</b><small>${esc([qName(q) || tr('بدون عميل'), fmtDate(q.at.slice(0, 10)), q.items.length ? tr('{n} بنود', {n: q.items.length}) : '', q.projectId && projById(q.projectId) ? tr('تحوّل إلى مشروع') : ''].filter(Boolean).join(' · '))}</small></span><b class="ltr q-amt">${esc(money9(qTotal(q), q.currency))}</b><span class="pill9 ${QST[q.status][1]}">${esc(tr(QST[q.status][0]))}</span></button>`;
}
function renderQuotes() {
  const box = byId('quotesBox'); if (!box || !S.me) return;
  if (!isAdmin()) { box.innerHTML = `<div class="vw-empty">${esc(tr('هذا القسم للمدراء فقط'))}</div>`; return; }
  if (S.quoteKey) { const q = S.quotes.find(x => x.id === S.quoteKey); if (q) { renderQuote(box, q); return; } S.quoteKey = null; S.qDraft = null; }
  const f = S.qFilter || 'all', qq = (S.qSearch || '').trim().toLowerCase();
  const list = S.quotes.filter(q => (f === 'all' || q.status === f) && (!qq || (q.title + ' ' + qName(q) + ' ' + qNum(q)).toLowerCase().includes(qq)));
  const open = S.quotes.filter(q => q.status === 'draft' || q.status === 'sent'), usd = a => a.filter(q => q.currency === 'USD').reduce((t, q) => t + qTotal(q), 0);
  const won = S.quotes.filter(q => q.status === 'accepted'), decided = S.quotes.filter(q => q.status === 'accepted' || q.status === 'rejected');
  box.innerHTML = `
  <header class="ph9"><div><h1>${esc(tr('عروض الأسعار'))}</h1><p class="muted">${esc(tr('لأي عميل، مسجّل أو جديد. عند قبول العرض يتحوّل إلى مشروع، ويُنشأ العميل إن لم يكن موجوداً.'))}</p></div><span class="grow"></span>
    <button type="button" class="btn btn-ghost" data-action="brandToggle"><i data-lucide="stamp"></i><span>${esc(tr('التوقيع والختم'))}</span></button>
    <button type="button" class="btn btn-rec" data-action="newQuote"><i data-lucide="plus"></i><span>${esc(tr('عرض سعر جديد'))}</span></button></header>
  ${S.brandOpen || !brandImg('sign') || !brandImg('stamp') ? `<section class="card9 q-brandset"><div class="sec-h"><h2>${esc(tr('التوقيع والختم'))}</h2><span class="muted small">${esc(tr('يُطبعان تلقائياً على جميع عروض الأسعار. صورة PNG بخلفية شفافة، ولا يطّلع عليهما إلا المدراء.'))}</span></div>
    <div class="q-brandgrid">${[['sign', 'التوقيع'], ['stamp', 'الختم']].map(([k, l]) => `<label class="q-brandslot"><span class="q-brandpic">${brandImg(k) ? `<img src="${brandImg(k)}" alt="">` : `<i data-lucide="upload"></i>`}</span><b>${esc(tr(l))}</b><small>${esc(tr(brandImg(k) ? 'انقر للتغيير' : 'انقر للرفع'))}</small><input type="file" accept="image/png" data-brand="${k}" hidden></label>`).join('')}</div></section>` : ''}
  <div class="q-stats">
    <div class="card9 q-stat"><small>${esc(tr('مفتوحة'))}</small><b>${open.length}</b><span class="ltr">${esc(money9(usd(open), 'USD'))}</span></div>
    <div class="card9 q-stat"><small>${esc(tr('مقبولة'))}</small><b>${won.length}</b><span class="ltr">${esc(money9(usd(won), 'USD'))}</span></div>
    <div class="card9 q-stat"><small>${esc(tr('نسبة القبول'))}</small><b class="ltr">${decided.length ? Math.round(won.length / decided.length * 100) + '%' : '—'}</b><span>${esc(tr('من {n} عروض محسومة', {n: decided.length}))}</span></div>
  </div>
  <div class="q-tools"><div class="tabs9">${[['all', 'الكل', S.quotes.length], ['draft', 'مسودة'], ['sent', 'أُرسل'], ['accepted', 'مقبول'], ['rejected', 'مرفوض']].map(t => `<button type="button" class="${f === t[0] ? 'on' : ''}" data-action="qFilter" data-f="${t[0]}">${esc(tr(t[1]))}<em>${t[2] ?? S.quotes.filter(q => q.status === t[0]).length}</em></button>`).join('')}</div>
    <input class="input sm" id="qSearch" value="${esc(S.qSearch || '')}" placeholder="${esc(tr('ابحث عن عرض أو عميل…'))}" aria-label="${esc(tr('بحث'))}"></div>
  <section class="card9">${list.length ? list.map(qRow).join('') : `<div class="vw-empty">${esc(tr(S.quotes.length ? 'لا توجد عروض هنا' : 'لا توجد عروض بعد. انقر «عرض سعر جديد» واكتب اسم العميل.'))}</div>`}</section>`;
}
function renderQuote(box, q) {
  const dd = S.qDraft && S.qDraft.id === q.id ? S.qDraft : null;
  if ((dd ? dd.doc : q.doc).mode === 'full') { renderProposal(box, q); return; }
  renderQuoteQuick(box, q);
}
function renderQuoteQuick(box, q) {
  const c = S.clients.find(x => x.id === q.clientId), d = S.qDraft && S.qDraft.id === q.id ? S.qDraft : (S.qDraft = JSON.parse(JSON.stringify(q)));
  const locked = d.status === 'accepted', sub = qSub(d), total = qTotal(d), proj = d.projectId && projById(d.projectId);
  box.innerHTML = `
  <nav class="crumb"><button type="button" class="link" data-action="quoteBack">${esc(tr('عروض الأسعار'))}</button><i data-lucide="chevron-left" class="flip-r"></i><b class="ltr">${esc(qNum(d))}</b></nav>
  <div class="q-bar"><span class="pill9 ${QST[d.status][1]}">${esc(tr(QST[d.status][0]))}</span>${proj ? `<button type="button" class="link" data-action="openProject" data-key="${esc(proj.id)}"><i data-lucide="folder"></i>${esc(proj.name)}</button>` : ''}<span class="grow"></span>
    ${!locked ? `<button type="button" class="btn btn-ghost sm" data-action="qSave"><i data-lucide="save"></i>${esc(tr('حفظ'))}</button>` : ''}
    <button type="button" class="btn btn-ghost sm" data-action="qPrint"><i data-lucide="file-down"></i>${esc(tr('PDF / طباعة'))}</button>
    ${S.v9c ? (() => { const ex = S.contracts.find(c => c.quoteId === d.id && c.status !== 'void'); return `<button type="button" class="btn btn-ghost sm" data-action="ctFromQuote" data-id="${esc(d.id)}"><i data-lucide="file-signature"></i>${esc(tr(ex ? 'افتح العقد' : 'إنشاء عقد'))}</button>`; })() : ''}
    ${d.status === 'draft' ? `<button type="button" class="btn btn-ghost sm" data-action="qStatus" data-s="sent"><i data-lucide="send"></i>${esc(tr('تحديد كمُرسل'))}</button>` : ''}
    ${!locked && d.status !== 'rejected' ? `<button type="button" class="btn btn-ghost sm danger-txt" data-action="qStatus" data-s="rejected">${esc(tr('مرفوض'))}</button><button type="button" class="btn btn-rec sm" data-action="qAccept"><i data-lucide="check"></i>${esc(tr('وافق العميل ← إنشاء مشروع'))}</button>` : ''}
    ${!locked ? `<button type="button" class="icon-btn sm" data-action="qDelete" aria-label="${esc(tr('حذف'))}" title="${esc(tr('حذف'))}"><i data-lucide="trash-2"></i></button>` : ''}</div>
  ${!locked ? qSetCard(d, false) : ''}
  <article class="q-doc" id="qDoc">
    <header class="q-head"><div class="q-brand">${byId('app').querySelector('.side-brand svg.logo') ? byId('app').querySelector('.side-brand svg.logo').outerHTML : 'ASKON'}<small>Askon Creative Agency · askonltd.com</small></div>
      <div class="q-meta"><b>${esc(tr('عرض سعر'))}</b><span class="ltr">${esc(qNum(d))}</span><span>${esc(fullDate(d.at ? d.at.slice(0, 10) : TODAY))}</span></div></header>
    <div class="q-to"><span class="muted">${esc(tr('إلى'))}</span>${locked ? `<b>${esc(qName(d))}</b>${d.toContact ? `<span>${esc(d.toContact)}</span>` : ''}` : `<input class="q-toname" data-q="toName" list="qClients" value="${esc(c ? c.name : d.toName)}" maxlength="160" placeholder="${esc(tr('اسم العميل أو الشركة…'))}" aria-label="${esc(tr('اسم العميل'))}"><datalist id="qClients">${S.clients.filter(x => !x.internal).map(x => `<option value="${esc(x.name)}">`).join('')}</datalist><input class="q-tocontact" data-q="toContact" value="${esc(d.toContact || (c && c.contact) || '')}" maxlength="300" placeholder="${esc(tr('الشخص المسؤول، الهاتف، البريد (اختياري)'))}" aria-label="${esc(tr('تواصل'))}"><small class="q-tohint">${esc(tr(c ? 'عميل مسجّل لدينا' : 'إذا لم يكن الاسم من العملاء، يُنشأ عميل جديد عند قبول العرض'))}</small>`}</div>
    <input class="q-title" data-q="title" value="${esc(d.title)}" maxlength="160" ${locked ? 'readonly' : ''} aria-label="${esc(tr('عنوان العرض'))}">
    <table class="q-items"><thead><tr><th class="i">#</th><th>${esc(tr('البند'))}</th><th class="n">${esc(tr('الكمية'))}</th><th class="n">${esc(tr('السعر'))}</th><th class="n">${esc(tr('المجموع'))}</th><th class="x"></th></tr></thead>
      <tbody>${d.items.map((x, i) => `<tr><td class="i ltr">${String(i + 1).padStart(2, '0')}</td><td><input data-qi="${i}" data-k="d" value="${esc(x.d)}" maxlength="300" placeholder="${esc(tr('وصف البند…'))}" ${locked ? 'readonly' : ''}></td><td class="n"><input class="ltr" type="number" min="0" step="1" data-qi="${i}" data-k="q" value="${x.q}" ${locked ? 'readonly' : ''}></td><td class="n"><input class="ltr" type="number" min="0" step="0.01" data-qi="${i}" data-k="p" value="${x.p}" ${locked ? 'readonly' : ''}></td><td class="n ltr">${esc(money9(x.q * x.p, d.currency))}</td><td class="x">${!locked ? `<button type="button" class="icon-btn sm" data-action="qDelItem" data-i="${i}" aria-label="${esc(tr('حذف البند'))}"><i data-lucide="x"></i></button>` : ''}</td></tr>`).join('')}</tbody></table>
    ${!locked ? `<button type="button" class="link q-addrow" data-action="qAddItem"><i data-lucide="plus"></i>${esc(tr('بند جديد'))}</button>` : ''}
    <div class="q-foot">
      <div class="q-side">${(d.doc.hide || []).includes('qnotes') ? '' : `
        <label class="wide${d.notes ? '' : ' q-nonotes'}"><span>${esc(tr('ملاحظات وشروط'))}</span><textarea class="input" data-q="notes" rows="3" maxlength="3000" placeholder="${esc(tr('الدفع، مدة التسليم، عدد التعديلات…'))}" ${locked ? 'readonly' : ''}>${esc(d.notes)}</textarea>${d.notes ? `<div class="q-notes-p">${esc(d.notes)}</div>` : ''}</label>`}</div>
      <div class="q-sum"><div><span>${esc(tr('المجموع'))}</span><b class="ltr">${esc(money9(sub, d.currency))}</b></div>
        ${+d.discount ? `<div><span>${esc(tr('خصم'))}</span><b class="ltr">− ${esc(money9(d.discount, d.currency))}</b></div>` : ''}
        <div class="tot"><span>${esc(tr('الإجمالي'))}</span><b class="ltr">${esc(money9(total, d.currency))}</b></div></div>
    </div>
    ${d.validUntil ? `<p class="q-valid">${esc(tr('العرض صالح لغاية {d}', {d: fullDate(d.validUntil)}))}</p>` : ''}
    ${(d.doc.hide || []).includes('qink') && (d.doc.hide || []).includes('qok') ? '' : `<div class="q-auth">${(d.doc.hide || []).includes('qink') ? '' : `<div class="q-auth-box"><span class="q-auth-l">${esc(tr('عن آسكون كرييتف'))}</span><div class="q-ink">${brandImg('stamp') ? `<img class="q-stamp" src="${brandImg('stamp')}" alt="${esc(tr('ختم الشركة'))}">` : ''}${brandImg('sign') ? `<img class="q-signimg" src="${brandImg('sign')}" alt="${esc(tr('التوقيع'))}">` : ''}</div><span class="q-auth-n">${esc(tr('التوقيع والختم'))}</span></div>`}
      ${(d.doc.hide || []).includes('qok') ? '' : `<div class="q-auth-box"><span class="q-auth-l">${esc(tr('موافقة العميل'))}</span><div class="q-ink"></div><span class="q-auth-n">${esc(tr('الاسم والتوقيع والتاريخ'))}</span></div>`}</div>`}
    <footer class="q-sign"><span>${esc(tr('آسكون كرييتف — دمشق'))}</span><span class="ltr">askonltd.com</span></footer>
  </article>`;
}

/* ===== العرض الفني والمالي المتكامل ===== */
const QP_UNITS = [
  ['Strategy & Consulting', 'الاستشارات والاستراتيجية', 'قيادة مرحلة الفهم والتخطيط وتصميم إطار عمل تموضع البراند والرسائل الرئيسية.', 'استراتيجية التواصل، معايير التموضع، خطة الرسائل وتحديد الجمهور المستهدف.'],
  ['Operations & PM', 'العمليات وإدارة المشاريع', 'التنسيق اليومي، إدارة الموارد والالتزام بالجدول الزمني وضبط معايير الجودة.', 'تقارير تقدم العمل، لوحة المتابعة المشتركة، ميثاق إدارة المشروع.'],
  ['Creative & Production', 'الإنتاج الإعلامي والإبداعي', 'تنفيذ وإنتاج المواد السمعية والبصرية والإبداعية عالية الدقة لخدمة الأهداف.', 'الهوية البصرية للمشروع، السيناريوهات المعتمدة، المواد الإعلامية والوثائقية النهائية.'],
  ['Events Management', 'إدارة الفعاليات والتجارب', 'تصميم وإدارة أي لقاءات أو تجارب تفاعلية أو إطلاقات تخدم مخرجات المشروع.', 'تصميم تجربة الحضور، خطة الإشراف اللوجستي، مصفوفة إدارة الفعاليات الطارئة.'],
  ['Language & Communication', 'الخدمات اللغوية والتواصل', 'صياغة المراسلات، تدقيق الرسائل، وضمان جودة الترجمة المزدوجة للمخرجات.', 'الترجمة التخصصية للتقارير، الخطابات الرسمية، والرسائل الإعلامية المزدوجة.']];
const QP_PHASES = [
  ['Phase I: الفهم والتصميم', 'Discovery & Design', 'عقد اجتماع الانطلاق، مراجعة الوثائق المرجعية وتطوير هيكل الحل الأولي.', 'ميثاق المشروع (Project Charter)، تقرير جلسة الاستكشاف المعتمد.', 'الأسبوع 1 - 2'],
  ['Phase II: التطوير الإبداعي', 'Creative & Scripting', 'صياغة السيناريوهات، تطوير الاتجاهات البصرية، وتصميم خطط الاتصال الإعلامية.', 'السيناريو النهائي، الهوية البصرية، جدول إنتاج المحتوى.', 'الأسبوع 3 - 4'],
  ['Phase III: التنفيذ والإنتاج', 'Execution & Production', 'عمليات التصوير والإنتاج، المونتاج الأولي، الترجمة والخدمات اللغوية الموازية.', 'مسودات المخرجات الإعلامية، التصاميم المفتوحة للمراجعة الفنية.', 'الأسبوع 5 - 7'],
  ['Phase IV: مراجعة الجودة والإغلاق', 'Quality Assurance & Closure', 'تطبيق مراجعة الجودة الرباعية، دمج الملاحظات، الأرشفة الرقمية والتقييم.', 'الملفات والأصول الرقمية النهائية المعتمدة، نموذج استخلاص الدروس.', 'الأسبوع 8']];
const QP_PAY = [[40, 'دفعة مقدمة عند توقيع العقد وبدء التشغيل الفعلي للمشروع.'], [40, 'عند اعتماد المسودات الأولية وقبل البدء بالمراجعة النهائية للعمل.'], [20, 'دفعة نهائية عند تسليم كافة الأصول الرقمية المعتمدة رسمياً للعميل.']];
const QP_CH_PH = ['وصف دقيق للمشكلة الحقيقية المكتشفة، مثل ضعف تموضع العلامة التجارية في السوق أو عدم وضوح الرسائل الموجهة.', 'الفجوة الحالية بين الأداء المستهدف والوضع الراهن، وتأثير ذلك على الفئات المستهدفة.', 'القيود التشغيلية أو اللوجستية التي تؤثر على استمرارية أو انتشار الحلول الحالية.'];
const QP_GOV = [['نظام مراجعة الجودة الرباعي (SOP-007)', 'لن يتم تسليم أي مسودة أو مخرج نهائي للعميل إلا بعد اجتيازه مراحل المراجعة المعتمدة: مراجعة ذاتية من المنفذ، مراجعة فنية من الزميل، مراجعة نهائية من مدير المشروع، واعتماد الإصدار النهائي.'],
  ['السرية التامة وأمن المعلومات', 'تُعامل جميع معلومات وبيانات العميل كأصول حساسة ومحمية بالكامل، مع تفعيل بروتوكول حماية البيانات والتحقق البشري الصارم.'],
  ['حوكمة استخدام الذكاء الاصطناعي (AI Governance)', 'الالتزام بعدم رفع أي أوراق سرية أو بيانات مالية حساسة تابعة للمشروع على منصات الذكاء الاصطناعي التوليدية المفتوحة أو العامة، وضمان الرقابة والحكم البشري المسؤول بنسبة 100% على كافة المخرجات.']];
const QP_SECS = [['intro', 'الملخص التنفيذي'], ['solution', 'هيكل الحل'], ['timeline', 'المخطط الزمني'], ['governance', 'الجودة والبيانات']];
const Q_QK = [['qnotes', 'ملاحظات وشروط'], ['qink', 'توقيع وختم آسكون'], ['qok', 'خانة موافقة العميل']];
function qSetCard(d, full) {
  const doc = d.doc || {}, hide = doc.hide || [], secs = full ? QP_SECS : Q_QK;
  return `<section class="card9 ct-set q-set"><div class="sec-h"><h2>${esc(tr('إعدادات العرض'))}</h2><span class="muted small">${esc(tr('يمكن تعديل جميع النصوص في الورقة أدناه مباشرة'))}</span></div>
    <div class="ct-set-g"><div class="ct-opts"><span class="lbl">${esc(tr('أقسام العرض'))}</span>${secs.map(([k, l]) => `<label class="chk"><input type="checkbox" data-qsec="${k}" ${hide.includes(k) ? '' : 'checked'}><span>${esc(tr(l))}</span></label>`).join('')}</div>
      <div class="ct-nums">
        <label class="ct-port"><span>${esc(tr('نوع العرض'))}</span><select class="input sm" data-qmode="1"><option value="quick" ${full ? '' : 'selected'}>${esc(tr('عرض سعر سريع'))}</option><option value="full" ${full ? 'selected' : ''}>${esc(tr('عرض فني ومالي متكامل'))}</option></select></label>
        <label><span>${esc(tr('العملة'))}</span><select class="input sm" data-q="currency">${['USD', 'SYP', 'EUR'].map(k => `<option value="${k}" ${d.currency === k ? 'selected' : ''}>${k}</option>`).join('')}</select></label>
        ${full && d.currency === 'USD' ? `<label><span>${esc(tr('سعر الصرف (اختياري)'))}</span><input type="number" min="0" step="1" class="input sm ltr" data-qd="rate" value="${doc.rate || ''}" placeholder="${esc(tr('لإظهار ما يعادل بالليرة'))}"></label>` : ''}
        <label><span>${esc(tr('خصم'))}</span><input class="input sm ltr" type="number" min="0" step="0.01" data-q="discount" value="${d.discount}"></label>
        <label><span>${esc(tr('صالح حتى'))}</span><input type="date" class="input sm ltr" data-q="validUntil" value="${esc(d.validUntil)}"></label>
      </div></div></section>`;
}
const qpIntro = name => `بناءً على جلسة الاكتشاف والنقاشات المستفيضة التي أجراها فريق الاستشارات في AskON مع ممثلي شريكنا الكريم ${name || '[اسم العميل]'}، يسعدنا تقديم هذا العرض الفني والمالي المتكامل لتصميم وتطوير الحلول الاستراتيجية والإعلامية التي تلبي تطلعاتكم وتدعم حضوركم الفعال في السوق.`;
const qStr = (v, n) => String(v ?? '').slice(0, n);
function qDocClean(raw) {
  const r = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}, arr = (a, n) => (Array.isArray(a) ? a : []).slice(0, n);
  const o = {mode: r.mode === 'full' ? 'full' : 'quick'};
  if (r.intro != null) o.intro = qStr(r.intro, 3000);
  if (Array.isArray(r.challenges)) o.challenges = arr(r.challenges, 12).map(x => qStr(x, 600));
  if (Array.isArray(r.units)) o.units = arr(r.units, 12).map(u => ({en: qStr(u && u.en, 80), ar: qStr(u && u.ar, 80), role: qStr(u && u.role, 600), out: qStr(u && u.out, 600), on: !(u && u.on === false)}));
  if (Array.isArray(r.phases)) o.phases = arr(r.phases, 12).map(x => ({name: qStr(x && x.name, 120), en: qStr(x && x.en, 120), act: qStr(x && x.act, 600), out: qStr(x && x.out, 600), when: qStr(x && x.when, 60)}));
  if (Array.isArray(r.pay)) o.pay = arr(r.pay, 8).map(x => ({pct: Math.max(0, Math.min(100, +(x && x.pct) || 0)), label: qStr(x && x.label, 300)}));
  o.rate = Math.max(0, +r.rate || 0);
  o.hide = arr(r.hide, 12).filter(k => QP_SECS.some(x => x[0] === k) || Q_QK.some(x => x[0] === k));
  return o;
}
function qpFill(doc) {
  if (!doc.challenges) doc.challenges = ['', '', ''];
  if (!doc.units) doc.units = QP_UNITS.map(u => ({en: u[0], ar: u[1], role: u[2], out: u[3], on: true}));
  if (!doc.phases) doc.phases = QP_PHASES.map(x => ({name: x[0], en: x[1], act: x[2], out: x[3], when: x[4]}));
  if (!doc.pay) doc.pay = QP_PAY.map(x => ({pct: x[0], label: x[1]}));
  if (!doc.hide) doc.hide = [];
  return doc;
}
const qpNum = q => 'AskON-P-' + (q.at ? q.at.slice(0, 4) : TODAY.slice(0, 4)) + '-' + String(q.seq || 0).padStart(3, '0');
function qModeSeg(d, locked) {
  if (locked) return '';
  const m = d.doc && d.doc.mode === 'full' ? 'full' : 'quick';
  return `<div class="seg q-mode" role="group" aria-label="${esc(tr('نوع العرض'))}"><button type="button" class="${m === 'quick' ? 'on' : ''}" data-action="qMode" data-m="quick">${esc(tr('عرض سريع'))}</button><button type="button" class="${m === 'full' ? 'on' : ''}" data-action="qMode" data-m="full">${esc(tr('عرض متكامل'))}</button></div>`;
}
const qpTa = (path, val, ro, ph, cls) => `<textarea class="qp-ta ${cls || ''}" data-qd="${path}" rows="1" ${ro} placeholder="${esc(ph || '')}">${esc(val)}</textarea>`;
const qpIn = (path, val, ro, ph, cls, extra) => `<input class="qp-in ${cls || ''}" data-qd="${path}" value="${esc(val)}" ${ro} placeholder="${esc(ph || '')}" ${extra || ''}>`;
function renderProposal(box, q) {
  const c = q.clientId && S.clients.find(x => x.id === q.clientId), d = S.qDraft && S.qDraft.id === q.id ? S.qDraft : (S.qDraft = JSON.parse(JSON.stringify(q)));
  const doc = qpFill(d.doc), locked = d.status === 'accepted', ro = locked ? 'readonly' : '', sub = qSub(d), total = qTotal(d), proj = d.projectId && projById(d.projectId);
  const name = (c ? c.name : d.toName) || '', hid = k => doc.hide.includes(k), rate = doc.rate, dual = d.currency === 'USD' && rate > 0;
  const syp = n => new Intl.NumberFormat('en-US', {maximumFractionDigits: 0}).format(n * rate) + ' ل.س';
  let n = 0; const num = () => String(++n).padStart(2, '0');
  const brand = byId('app').querySelector('.side-brand svg.logo') ? byId('app').querySelector('.side-brand svg.logo').outerHTML : 'ASKON';
  const delBtn = (act, i) => locked ? '' : `<button type="button" class="icon-btn sm qp-x" data-action="${act}" data-i="${i}" aria-label="${esc(tr('حذف'))}"><i data-lucide="x"></i></button>`;
  const secH = (t, en) => `<h2 class="qp-h"><span class="qp-n ltr">${num()}</span><span>${esc(t)}</span><small class="ltr">${esc(en)}</small></h2>`;
  box.innerHTML = `
  <nav class="crumb"><button type="button" class="link" data-action="quoteBack">${esc(tr('عروض الأسعار'))}</button><i data-lucide="chevron-left" class="flip-r"></i><b class="ltr">${esc(qpNum(d))}</b></nav>
  <div class="q-bar"><span class="pill9 ${QST[d.status][1]}">${esc(tr(QST[d.status][0]))}</span>${proj ? `<button type="button" class="link" data-action="openProject" data-key="${esc(proj.id)}"><i data-lucide="folder"></i>${esc(proj.name)}</button>` : ''}<span class="grow"></span>
    ${!locked ? `<button type="button" class="btn btn-ghost sm" data-action="qSave"><i data-lucide="save"></i>${esc(tr('حفظ'))}</button>` : ''}
    <button type="button" class="btn btn-ghost sm" data-action="qPrint"><i data-lucide="file-down"></i>${esc(tr('PDF / طباعة'))}</button>
    ${S.v9c ? (() => { const ex = S.contracts.find(c => c.quoteId === d.id && c.status !== 'void'); return `<button type="button" class="btn btn-ghost sm" data-action="ctFromQuote" data-id="${esc(d.id)}"><i data-lucide="file-signature"></i>${esc(tr(ex ? 'افتح العقد' : 'إنشاء عقد'))}</button>`; })() : ''}
    ${d.status === 'draft' ? `<button type="button" class="btn btn-ghost sm" data-action="qStatus" data-s="sent"><i data-lucide="send"></i>${esc(tr('تحديد كمُرسل'))}</button>` : ''}
    ${!locked && d.status !== 'rejected' ? `<button type="button" class="btn btn-ghost sm danger-txt" data-action="qStatus" data-s="rejected">${esc(tr('مرفوض'))}</button><button type="button" class="btn btn-rec sm" data-action="qAccept"><i data-lucide="check"></i>${esc(tr('وافق العميل ← إنشاء مشروع'))}</button>` : ''}
    ${!locked ? `<button type="button" class="icon-btn sm" data-action="qDelete" aria-label="${esc(tr('حذف'))}" title="${esc(tr('حذف'))}"><i data-lucide="trash-2"></i></button>` : ''}</div>
  ${!locked ? qSetCard(d, true) : ''}
  <article class="q-doc qp" id="qDoc">
    <div class="qp-run-h"><span>AskON Creative Agency</span><span>Integrated Technical &amp; Financial Proposal</span></div>
    <div class="qp-run-f"><span>AskON Creative Agency — Confidential</span><span class="ltr">${esc(qpNum(d))}</span></div>

    <section class="qp-cover"><svg class="qp-motif" viewBox="0 0 200 180" aria-hidden="true"><path d="M100 6 L194 174 H6 Z" fill="none" stroke="currentColor" stroke-width="1"/><path d="M100 46 L160 152 H40 Z" fill="none" stroke="currentColor" stroke-width=".6"/><circle cx="131" cy="132" r="9" fill="currentColor"/></svg>
      <div class="qp-cv-top">${brand}<span class="qp-tag"><b class="ltr">KEEP ON ASKING</b><span>خليك عم تسأل</span></span></div>
      <div class="qp-cv-mid">
        <span class="qp-kick">${esc(tr('العرض الفني والمالي المتكامل'))}</span><span class="qp-kick-en ltr">Integrated Technical &amp; Financial Proposal</span>
        <input class="q-title qp-title" data-q="title" value="${esc(d.title)}" maxlength="160" ${ro} placeholder="${esc(tr('اسم المشروع / المبادرة'))}" aria-label="${esc(tr('اسم المشروع'))}">
        <div class="qp-for"><span>${esc(tr('مقدّم إلى'))}</span>${locked ? `<b>${esc(name)}</b>` : `<input class="q-toname" data-q="toName" list="qClients" value="${esc(name)}" maxlength="160" placeholder="${esc(tr('اسم الجهة أو الشركة…'))}" aria-label="${esc(tr('اسم العميل'))}"><datalist id="qClients">${S.clients.filter(x => !x.internal).map(x => `<option value="${esc(x.name)}">`).join('')}</datalist>`}
          ${locked ? (d.toContact ? `<small>${esc(d.toContact)}</small>` : '') : `<input class="q-tocontact" data-q="toContact" value="${esc(d.toContact || (c && c.contact) || '')}" maxlength="300" placeholder="${esc(tr('عناية: الشخص المسؤول (اختياري)'))}" aria-label="${esc(tr('تواصل'))}">`}
          ${!locked ? `<small class="q-tohint">${esc(tr(c ? 'عميل مسجّل لدينا' : 'إذا لم يكن الاسم من العملاء، يُنشأ عميل جديد عند قبول العرض'))}</small>` : ''}</div>
      </div>
      <dl class="qp-facts">
        <div><dt>${esc(tr('الرقم المرجعي'))}</dt><dd class="ltr">${esc(qpNum(d))}</dd></div>
        <div><dt>${esc(tr('تاريخ التقديم'))}</dt><dd>${esc(fullDate(d.at ? d.at.slice(0, 10) : TODAY))}</dd></div>
        <div><dt>${esc(tr('صالح لغاية'))}</dt><dd>${esc(d.validUntil ? fullDate(d.validUntil) : '—')}</dd></div>
      </dl>
      <div class="qp-cv-foot"><span>${esc(tr('أُعدّ من قِبل آسكون كرييتف — دمشق'))}</span><span class="ltr">askonltd.com</span></div>
    </section>

    ${!hid('intro') ? `<section class="qp-sec">${secH(tr('الملخص التنفيذي وفهم احتياج العميل'), 'Executive Summary & Client Context')}
      <h3 class="qp-h3">${esc(tr('مقدمة'))}</h3>
      ${qpTa('intro', doc.intro != null ? doc.intro : qpIntro(name), ro, '', 'qp-p')}
      <h3 class="qp-h3">${esc(tr('تشخيص المشكلة وتحديد التحديات'))}</h3>
      <p class="qp-p">تؤمن AskON بمبدأها التشغيلي الأول: <b>«ابدأ بالمشكلة، لا بالخدمة»</b>. من خلال تحليلنا الأولي لسياق عملكم، تم تحديد التحديات الرئيسية التالية التي يهدف هذا المشروع إلى معالجتها بشكل جذري:</p>
      <ol class="qp-ch">${doc.challenges.map((x, i) => `<li><span class="qp-chn">${esc(tr(['التحدي الأول', 'التحدي الثاني', 'التحدي الثالث', 'التحدي الرابع', 'التحدي الخامس', 'التحدي السادس'][i] || 'تحدٍّ'))}</span>${qpTa('challenges.' + i, x, ro, QP_CH_PH[i] || tr('اكتب التحدي…'))}${delBtn('qpDel', 'challenges.' + i)}</li>`).join('')}</ol>
      ${!locked ? `<button type="button" class="link q-addrow" data-action="qpAdd" data-k="challenges"><i data-lucide="plus"></i>${esc(tr('تحدٍّ جديد'))}</button>` : ''}
    </section>` : ''}

    ${!hid('solution') ? `<section class="qp-sec">${secH(tr('هيكل الحل والخدمات المقترحة'), 'Proposed Solution Architecture')}
      <p class="qp-p">لمواجهة التحديات المذكورة، تم تصميم الحل المقترح كمنظومة متكاملة تستفيد من نموذج التكامل التشغيلي (Integration Model) لوحدات AskON، مما يضمن تقديم قيمة تفوق مجرد مخرجات معزولة:</p>
      <div class="qp-units">${doc.units.map((u, i) => `<div class="qp-unit ${u.on ? '' : 'off'}">
        <div class="qp-u-h">${!locked ? `<label class="qp-u-on"><input type="checkbox" data-qd="units.${i}.on" ${u.on ? 'checked' : ''}><span class="sr">${esc(tr('ضمن العرض'))}</span></label>` : ''}<b class="ltr">${esc(u.en)}</b><span>${esc(u.ar)}</span></div>
        <div class="qp-u-b"><div><small>${esc(tr('الدور في هذا المشروع'))}</small>${qpTa(`units.${i}.role`, u.role, ro)}</div><div><small>${esc(tr('المخرجات المتوقعة'))}</small>${qpTa(`units.${i}.out`, u.out, ro)}</div></div></div>`).join('')}</div>
    </section>` : ''}

    ${!hid('timeline') ? `<section class="qp-sec">${secH(tr('المخطط الزمني ومراحل التسليم'), 'Project Timeline & Milestones')}
      <p class="qp-p">لضمان أعلى معايير الجودة والانضباط التشغيلي، سيتم تقسيم تنفيذ المشروع إلى مراحل زمنية متتالية، تخضع كل منها لنقاط التحقق ومراجعة الجودة المعتمدة في AskON:</p>
      <ol class="qp-tl">${doc.phases.map((x, i) => `<li><div class="qp-tl-dot ltr">${String(i + 1).padStart(2, '0')}</div><div class="qp-tl-c">
        <div class="qp-tl-h">${qpIn(`phases.${i}.name`, x.name, ro, tr('اسم المرحلة'), 'qp-tl-name')}${qpIn(`phases.${i}.when`, x.when, ro, tr('الأسبوع…'), 'qp-tl-when')}${delBtn('qpDel', 'phases.' + i)}</div>
        ${qpIn(`phases.${i}.en`, x.en, ro, 'English', 'qp-tl-en ltr')}
        <div class="qp-tl-g"><div><small>${esc(tr('الأنشطة والخطوات'))}</small>${qpTa(`phases.${i}.act`, x.act, ro)}</div><div><small>${esc(tr('المخرجات الملموسة'))}</small>${qpTa(`phases.${i}.out`, x.out, ro)}</div></div></div></li>`).join('')}</ol>
      ${!locked ? `<button type="button" class="link q-addrow" data-action="qpAdd" data-k="phases"><i data-lucide="plus"></i>${esc(tr('مرحلة جديدة'))}</button>` : ''}
    </section>` : ''}

    <section class="qp-sec qp-fin">${secH(tr('العرض المالي وشروط الدفع'), 'Financial Proposal & Payment Terms')}
      <p class="qp-p">استناداً إلى نموذج التسعير المعتمد في AskON بما يناسب معطيات السوق، نوضح القيمة المالية للمشروع ومحطات السداد المقترحة:</p>
      <table class="q-items"><thead><tr><th class="i">#</th><th>${esc(tr('البند / المخرج'))}</th><th class="n">${esc(tr('الكمية'))}</th><th class="n">${esc(tr('السعر'))}</th><th class="n">${esc(tr('المجموع'))}</th>${dual ? `<th class="n">${esc(tr('بالليرة السورية'))}</th>` : ''}<th class="x"></th></tr></thead>
        <tbody>${d.items.map((x, i) => `<tr><td class="i ltr">${String(i + 1).padStart(2, '0')}</td><td><input data-qi="${i}" data-k="d" value="${esc(x.d)}" maxlength="300" placeholder="${esc(tr('وصف البند…'))}" ${ro}></td><td class="n"><input class="ltr" type="number" min="0" step="1" data-qi="${i}" data-k="q" value="${x.q}" ${ro}></td><td class="n"><input class="ltr" type="number" min="0" step="0.01" data-qi="${i}" data-k="p" value="${x.p}" ${ro}></td><td class="n ltr">${esc(money9(x.q * x.p, d.currency))}</td>${dual ? `<td class="n ltr qp-syp">${esc(syp(x.q * x.p))}</td>` : ''}<td class="x">${!locked ? `<button type="button" class="icon-btn sm" data-action="qDelItem" data-i="${i}" aria-label="${esc(tr('حذف البند'))}"><i data-lucide="x"></i></button>` : ''}</td></tr>`).join('')}</tbody></table>
      ${!locked ? `<button type="button" class="link q-addrow" data-action="qAddItem"><i data-lucide="plus"></i>${esc(tr('بند جديد'))}</button>` : ''}
      <div class="q-foot">
        <div class="q-side">
          <label class="wide${d.notes ? '' : ' q-nonotes'}"><span>${esc(tr('ملاحظات وشروط إضافية'))}</span><textarea class="input" data-q="notes" rows="2" maxlength="3000" placeholder="${esc(tr('مدة التسليم، عدد التعديلات…'))}" ${ro}>${esc(d.notes)}</textarea>${d.notes ? `<div class="q-notes-p">${esc(d.notes)}</div>` : ''}</label></div>
        <div class="q-sum"><div><span>${esc(tr('المجموع'))}</span><b class="ltr">${esc(money9(sub, d.currency))}</b></div>
          ${+d.discount ? `<div><span>${esc(tr('خصم'))}</span><b class="ltr">− ${esc(money9(d.discount, d.currency))}</b></div>` : ''}
          <div class="tot"><span>${esc(tr('الإجمالي'))}</span><b class="ltr">${esc(money9(total, d.currency))}</b></div>${dual ? `<div class="qp-sum-syp"><span>${esc(tr('ما يعادل'))}</span><b class="ltr">${esc(syp(total))}</b></div>` : ''}</div>
      </div>
      <h3 class="qp-h3">${esc(tr('محطات السداد'))}</h3>
      <div class="qp-pay">${doc.pay.map((x, i) => `<div class="qp-pay-r"><span class="qp-pct"><input class="ltr" type="number" min="0" max="100" data-qd="pay.${i}.pct" value="${x.pct}" ${ro} aria-label="%"><b>%</b></span>${qpTa(`pay.${i}.label`, x.label, ro, tr('موعد الدفع؟'))}<b class="ltr qp-pay-amt">${esc(money9(total * x.pct / 100, d.currency))}</b>${delBtn('qpDel', 'pay.' + i)}</div>`).join('')}
        ${(() => { const t = doc.pay.reduce((a, x) => a + x.pct, 0); return t !== 100 ? `<div class="qp-pay-warn">${esc(tr('مجموع الدفعات {t}% — يجب أن يساوي 100%', {t}))}</div>` : ''; })()}</div>
      ${!locked ? `<button type="button" class="link q-addrow" data-action="qpAdd" data-k="pay"><i data-lucide="plus"></i>${esc(tr('دفعة جديدة'))}</button>` : ''}
      ${d.validUntil ? `<p class="q-valid">${esc(tr('العرض صالح لغاية {d}', {d: fullDate(d.validUntil)}))}</p>` : ''}
    </section>

    ${!hid('governance') ? `<section class="qp-sec">${secH(tr('حوكمة جودة العمل وحماية البيانات'), 'Operational Quality & Data Governance')}
      <p class="qp-p">تلتزم AskON بتقديم حلول مستقرة تضاهي المعايير العالمية، متمسكة في هذا المقترح بالسياسات التالية:</p>
      <div class="qp-gov">${QP_GOV.map((g, i) => `<div><i data-lucide="${['badge-check', 'lock', 'cpu'][i]}"></i><b>${esc(g[0])}</b><p>${esc(g[1])}</p></div>`).join('')}</div>
    </section>` : ''}

    <section class="qp-sec qp-appr">${secH(tr('آلية الموافقة والاعتماد'), 'Approval & Acceptance')}
      <p class="qp-p">يُمثّل هذا العرض وثيقة التفاهم المشترك للمتطلبات الفنية والمالية والجدول الزمني المقترح. في حال اعتمادكم للعرض، يرجى التوقيع أدناه ليقوم فريق العمل ببدء صياغة العقد وتشغيل المشروع.</p>
      <div class="q-auth">
        <div class="q-auth-box"><span class="q-auth-l">${esc(tr('موافقة واعتماد الإدارة (AskON)'))}</span><div class="q-ink">${brandImg('stamp') ? `<img class="q-stamp" src="${brandImg('stamp')}" alt="${esc(tr('ختم الشركة'))}">` : ''}${brandImg('sign') ? `<img class="q-signimg" src="${brandImg('sign')}" alt="${esc(tr('التوقيع'))}">` : ''}</div><span class="q-auth-n">${esc(tr('التوقيع والختم'))}</span><span class="q-auth-d">${esc(tr('التاريخ: {d}', {d: fullDate(d.at ? d.at.slice(0, 10) : TODAY)}))}</span></div>
        <div class="q-auth-box"><span class="q-auth-l">${esc(tr('موافقة واعتماد العميل'))}</span><div class="qp-lines"><span>${esc(tr('الاسم الكريم'))}</span><span>${esc(tr('الوظيفة والصفة'))}</span></div><div class="q-ink"></div><span class="q-auth-n">${esc(tr('التوقيع والختم'))}</span><span class="q-auth-d">${esc(tr('تاريخ الاعتماد:'))}&nbsp;&nbsp;&nbsp;/&nbsp;&nbsp;&nbsp;/</span></div>
      </div>
    </section>
    <footer class="q-sign"><span>${esc(tr('آسكون كرييتف — دمشق'))}</span><span class="ltr">askonltd.com</span></footer>
  </article>`;
  setTimeout(qpGrow, 0);
}
function qpGrow() { $$('#qDoc textarea.qp-ta').forEach(t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; }); }
function qpSet(doc, path, val) { const ks = path.split('.'); let o = doc; for (let i = 0; i < ks.length - 1; i++) { o = o[ks[i]]; if (o == null) return; } o[ks[ks.length - 1]] = val; }
/* ==========================================================================
   العقود — من عرض السعر لعقد رسمي، طباعة يدوية، توقيع آسكون، وتوقيع الزبون أونلاين
   ========================================================================== */
const CT_ST = {draft: ['مسودة', ''], sent: ['أُرسل للتوقيع', 'blue'], signed: ['وقّع العميل', 'gold'], active: ['نافذ', 'pos'], void: ['ملغى', 'neg']};
const ctNo = c => 'SC-' + (c.at ? c.at.slice(0, 4) : TODAY.slice(0, 4)) + '-' + String(c.seq || 0).padStart(3, '0');
const ctTpl = () => S.ctTpl || (window.AskonContract && window.AskonContract.DEFAULT);
const ctLogo = () => { const l = byId('app').querySelector('.side-brand svg.logo'); return l ? l.outerHTML : ''; };
const ctName = c => { const cl = c.clientId && S.clients.find(x => x.id === c.clientId); return (c.doc && c.doc.p2 && c.doc.p2.name) || (cl ? cl.name : c.toName) || ''; };
const signUrl = c => location.origin + location.pathname.replace(/[^/]*$/, '') + 'sign.html#' + c.token;
function ctFresh(src) {
  const T = ctTpl(), AC = window.AskonContract, q = src || {}, qd = q.doc || {};
  return {tplVer: T.version, form: T.form || 'SC-001', p1: {...T.p1}, notice: T.notice, preamble: T.preamble, closing: T.closing,
    clauses: T.clauses.map(c => ({k: c.k, title: c.title, en: c.en || '', body: c.body, alt: c.alt || '', opt: !!c.opt || c.k === 'portfolio', on: c.opt || c.k === 'portfolio' ? c.def !== false : true})), portfolio: 'allow',
    p2: {name: q.name || '', reg: '', addr: '', email: '', rep: q.contact || '', title: ''}, project: q.title || '', date: TODAY, city: 'دمشق',
    sow: (q.items || [{d: '', q: 1, p: 0}]).map(x => ({d: x.d, q: x.q, p: x.p, on: true})), currency: q.currency || 'USD', rate: +qd.rate || 0, discount: +q.discount || 0,
    pay: Array.isArray(qd.pay) && qd.pay.length ? qd.pay.map(x => ({pct: x.pct, label: x.label})) : [{pct: 40, label: 'دفعة مقدمة عند توقيع العقد'}, {pct: 40, label: 'عند اعتماد المسودات الأولية'}, {pct: 20, label: 'عند التسليم النهائي'}],
    phases: Array.isArray(qd.phases) ? qd.phases.map(x => ({name: x.name, when: x.when})) : [], rev: 2, days: 3, excl: AC.EXCL, notes: q.notes || ''};
}
function ctDocClean(r) {
  const s = (v, n) => String(v ?? '').slice(0, n), arr = (a, n) => (Array.isArray(a) ? a : []).slice(0, n); r = r && typeof r === 'object' ? r : {};
  return {tplVer: s(r.tplVer || 'v4', 20), form: s(r.form || 'SC-001', 20), p1: Object.fromEntries(['name', 'brand', 'reg', 'addr', 'email', 'rep', 'title'].map(k => [k, s((r.p1 || {})[k], 300)])),
    notice: s(r.notice, 1500), preamble: s(r.preamble, 4000), closing: s(r.closing, 1000),
    clauses: arr(r.clauses, 40).map(c => ({k: s(c && c.k, 30), title: s(c && c.title, 160), en: s(c && c.en, 120), body: s(c && c.body, 5000), alt: s(c && c.alt, 3000), opt: !!(c && c.opt) || (c && c.k) === 'portfolio', on: !(c && c.on === false) && !((c && c.k) === 'portfolio' && r.portfolio === 'deny')})), portfolio: 'allow',
    p2: Object.fromEntries(['name', 'reg', 'addr', 'email', 'rep', 'title'].map(k => [k, s((r.p2 || {})[k], 200)])), project: s(r.project, 160), date: isDateStr(r.date) ? r.date.slice(0, 10) : '', city: s(r.city || 'دمشق', 60),
    sow: arr(r.sow, 80).map(x => ({d: s(x && x.d, 300), q: Math.max(0, +(x && x.q) || 0), p: Math.max(0, +(x && x.p) || 0), on: !(x && x.on === false), added: !!(x && x.added)})),
    currency: ['USD', 'SYP', 'EUR'].includes(r.currency) ? r.currency : 'USD', rate: Math.max(0, +r.rate || 0), discount: Math.max(0, +r.discount || 0),
    pay: arr(r.pay, 10).map(x => ({pct: Math.max(0, Math.min(100, +(x && x.pct) || 0)), label: s(x && x.label, 200)})), phases: arr(r.phases, 20).map(x => ({name: s(x && x.name, 160), when: s(x && x.when, 60)})),
    rev: Math.max(0, Math.min(10, +r.rev || 2)), days: Math.max(1, Math.min(30, +r.days || 3)), excl: s(r.excl, 2000), notes: s(r.notes, 3000)};
}
const fromContract = r => ({id: safeId(r.id), seq: +r.seq || 0, quoteId: r.quote_id ? safeId(r.quote_id) : '', clientId: r.client_id ? safeId(r.client_id) : '', projectId: r.project_id ? safeId(r.project_id) : '', toName: String(r.to_name || '').slice(0, 160),
  status: CT_ST[r.status] ? r.status : 'draft', doc: ctDocClean(r.doc), token: /^[a-f0-9]{36}$/.test(r.sign_token || '') ? r.sign_token : '', clientSig: r.client_sig && typeof r.client_sig === 'object' ? r.client_sig : null,
  askonSig: r.askon_sig && typeof r.askon_sig === 'object' ? r.askon_sig : null, signedAt: String(r.signed_at || ''), activeAt: String(r.active_at || ''), at: String(r.created_at || '')});
function renderContracts() {
  const box = byId('ctBox'); if (!box || !S.me) return;
  if (!isAdmin()) { box.innerHTML = `<div class="vw-empty">${esc(tr('هذا القسم للمدراء فقط'))}</div>`; return; }
  if (!S.v9c) { box.innerHTML = `<div class="ph9"><div><h1>${esc(tr('العقود'))}</h1></div></div><div class="notice">${esc(tr('تعمل العقود بعد تحديث قاعدة البيانات (ملف supabase/2026-12-20c-contracts.sql).'))}</div>`; return; }
  if (S.ctTplEdit) { renderCtTpl(box); return; }
  if (S.ctKey) { const c = S.contracts.find(x => x.id === S.ctKey); if (c) { renderContract(box, c); return; } S.ctKey = null; S.ctDraft = null; }
  const f = S.ctFilter || 'all', list = S.contracts.filter(c => f === 'all' || c.status === f), open = S.contracts.filter(c => c.status === 'sent').length;
  box.innerHTML = `<header class="ph9"><div><h1>${esc(tr('العقود'))}</h1><p class="muted">${esc(tr('عقد تقديم الخدمات (SC-001) — من عرض سعر أو من البداية. القالب الحالي: {v}', {v: ctTpl().version}))}</p></div><span class="grow"></span>
    <button type="button" class="btn btn-ghost" data-action="ctTplOpen"><i data-lucide="file-cog"></i><span>${esc(tr('قالب العقد'))}</span></button>
    <button type="button" class="btn btn-rec" data-action="ctNew"><i data-lucide="plus"></i><span>${esc(tr('عقد جديد'))}</span></button></header>
    ${open ? `<div class="notice">${esc(tr('في {n} عقود بانتظار توقيع العميل', {n: open}))}</div>` : ''}
    <div class="tabs9">${[['all', 'الكل'], ['draft', 'مسودة'], ['sent', 'أُرسل للتوقيع'], ['signed', 'وقّع العميل'], ['active', 'نافذ']].map(([k, l]) => `<button type="button" class="${f === k ? 'on' : ''}" data-action="ctFilter" data-f="${k}">${esc(tr(l))}<em>${k === 'all' ? S.contracts.length : S.contracts.filter(c => c.status === k).length}</em></button>`).join('')}</div>
    <section class="card9">${list.map(c => { const tot = window.AskonContract.totalOf(c.doc); return `<button type="button" class="row9 q-row" data-action="ctOpen" data-id="${esc(c.id)}"><span class="q-num ltr">${esc(ctNo(c))}</span><span class="r-main"><b>${esc(ctName(c) || tr('بدون عميل'))}</b><small>${esc([c.doc.project, fmtDate(c.at.slice(0, 10)), c.signedAt ? tr('توقيع {d}', {d: fmtDate(c.signedAt.slice(0, 10))}) : ''].filter(Boolean).join(' · '))}</small></span><b class="ltr q-amt">${esc(window.AskonContract.money(tot, c.doc.currency))}</b><span class="pill9 ${CT_ST[c.status][1]}">${esc(tr(CT_ST[c.status][0]))}</span></button>`; }).join('') || `<div class="vw-empty">${esc(tr(S.contracts.length ? 'لا توجد عقود هنا' : 'لا توجد عقود بعد. من عرض سعر مقبول انقر «إنشاء عقد»، أو «عقد جديد».'))}</div>`}</section>`;
}
function renderContract(box, c) {
  const d = S.ctDraft && S.ctDraft.id === c.id ? S.ctDraft : (S.ctDraft = JSON.parse(JSON.stringify(c))), doc = d.doc, locked = ['signed', 'active', 'void'].includes(d.status), q = d.quoteId && S.quotes.find(x => x.id === d.quoteId), proj = d.projectId && projById(d.projectId);
  const optCl = doc.clauses.map((x, i) => [x, i]).filter(([x]) => x.opt), AC = window.AskonContract, payT = doc.pay.reduce((a, x) => a + x.pct, 0);
  const sig = d.clientSig, AS = d.askonSig || (S.brand ? {sign: brandImg('sign'), stamp: brandImg('stamp')} : {});
  box.innerHTML = `<nav class="crumb"><button type="button" class="link" data-action="ctBack">${esc(tr('العقود'))}</button><i data-lucide="chevron-left" class="flip-r"></i><b class="ltr">${esc(ctNo(d))}</b></nav>
  <div class="q-bar"><span class="pill9 ${CT_ST[d.status][1]}">${esc(tr(CT_ST[d.status][0]))}</span>${q ? `<button type="button" class="link" data-action="openQuote" data-id="${esc(q.id)}"><i data-lucide="receipt"></i>${esc(qNum(q))}</button>` : ''}${proj ? `<button type="button" class="link" data-action="openProject" data-key="${esc(proj.id)}"><i data-lucide="folder"></i>${esc(proj.name)}</button>` : ''}<span class="grow"></span>
    ${!locked ? `<button type="button" class="btn btn-ghost sm" data-action="ctSave"><i data-lucide="save"></i>${esc(tr('حفظ'))}</button>` : ''}
    <div class="ct-pdf"><button type="button" class="btn btn-ghost sm" data-action="ctPdfMenu"><i data-lucide="file-down"></i>${esc(tr('PDF'))}<i data-lucide="chevron-down"></i></button>${S.ctPdf ? `<div class="ct-pdf-m card9">
      <button type="button" data-action="ctPrint" data-m="hand"><i data-lucide="pen-line"></i><span><b>${esc(tr('للطباعة والتوقيع باليد'))}</b><small>${esc(tr('خانات توقيع فارغة للطرفين'))}</small></span></button>
      <button type="button" data-action="ctPrint" data-m="askon"><i data-lucide="stamp"></i><span><b>${esc(tr('موقّع ومختوم من آسكون'))}</b><small>${esc(tr(AS.sign ? 'توقيعك وختمك مطبوعان، ويوقّع العميل يدوياً' : 'ارفع التوقيع والختم من قسم عروض الأسعار أولاً'))}</small></span></button>
      ${sig && sig.img ? `<button type="button" data-action="ctPrint" data-m="final"><i data-lucide="badge-check"></i><span><b>${esc(tr('النسخة النهائية الموقّعة'))}</b><small>${esc(tr('التوقيعان + سجل التوقيع'))}</small></span></button>` : ''}</div>` : ''}</div>
    ${d.status === 'draft' ? `<button type="button" class="btn btn-rec sm" data-action="ctSend"><i data-lucide="send"></i>${esc(tr('رابط توقيع للعميل'))}</button>` : ''}
    ${['draft', 'sent'].includes(d.status) ? `<button type="button" class="btn btn-ghost sm" data-action="ctHand"><i data-lucide="pen-line"></i>${esc(tr('توقيع يدوي'))}</button>` : ''}
    ${['signed', 'active'].includes(d.status) && S.v9i ? (() => { const n = S.invs.filter(x => x.contractId === d.id && x.status !== 'void').length; return n ? `<button type="button" class="btn btn-ghost sm" data-action="invCtList" data-id="${esc(d.id)}"><i data-lucide="receipt-text"></i>${esc(tr('الفواتير ({n})', {n}))}</button>` : `<button type="button" class="btn btn-ghost sm" data-action="invFromContract" data-id="${esc(d.id)}"><i data-lucide="receipt-text"></i>${esc(tr('ولّد فواتير الدفعات'))}</button>`; })() : ''}
    ${d.status === 'signed' ? `<button type="button" class="btn btn-rec sm" data-action="ctActivate"><i data-lucide="check-circle-2"></i>${esc(tr('تفعيل العقد'))}</button>` : ''}
    ${d.status === 'draft' ? `<button type="button" class="icon-btn sm" data-action="ctDelete" aria-label="${esc(tr('حذف'))}" title="${esc(tr('حذف'))}"><i data-lucide="trash-2"></i></button>` : !['void', 'active'].includes(d.status) ? `<button type="button" class="link danger-txt" data-action="ctVoid">${esc(tr('إلغاء العقد'))}</button>` : ''}</div>
  ${d.status === 'sent' && d.token ? `<div class="ct-link"><i data-lucide="link"></i><div><b>${esc(tr('رابط التوقيع جاهز — أرسله للعميل'))}</b><code class="ltr">${esc(signUrl(d))}</code></div><button type="button" class="btn btn-ghost sm" data-action="copyText" data-t="${esc(signUrl(d))}"><i data-lucide="copy"></i>${esc(tr('نسخ'))}</button><a class="btn btn-ghost sm" href="https://wa.me/?text=${encodeURIComponent(tr('مرحباً، هذا رابط عقد آسكون للمراجعة والتوقيع: ') + signUrl(d))}" target="_blank" rel="noopener"><i data-lucide="message-circle"></i>WhatsApp</a><button type="button" class="link" data-action="ctUnsend">${esc(tr('إعادة إلى مسودة'))}</button></div>` : ''}
  ${sig ? `<div class="ct-signed"><i data-lucide="badge-check"></i><span>${esc(sig.method === 'hand' ? tr('سُجّل كموقّع يدوياً {d}', {d: fmtDate(String(sig.at).slice(0, 10))}) : tr('توقيع {n}{t} إلكترونياً {d}', {n: sig.name, t: sig.title ? ' (' + sig.title + ')' : '', d: new Date(sig.at).toLocaleString(loc())}))}${sig.portfolio ? ' · ' + esc(tr(sig.portfolio === 'yes' ? 'وافق على عرض الشغل' : 'لم يوافق على عرض العمل')) : ''}</span></div>` : ''}
  ${!locked ? `<section class="card9 ct-set"><div class="sec-h"><h2>${esc(tr('إعدادات العقد'))}</h2><span class="muted small">${esc(tr('يمكن تعديل جميع النصوص في الورقة أدناه مباشرة'))}</span></div>
    <div class="ct-set-g">
      <div class="ct-opts"><span class="lbl">${esc(tr('بنود إضافية'))}</span>${optCl.map(([x, i]) => `<label class="chk"><input type="checkbox" data-cd="clauses.${i}.on" ${x.on ? 'checked' : ''}><span>${esc(x.k === 'portfolio' ? tr('عرض الأعمال (البورتفوليو)') : x.title)}</span></label>`).join('')}</div>
      <div class="ct-nums">
        <label><span>${esc(tr('جولات التعديل'))}</span><input class="input sm ltr" type="number" min="0" max="10" data-cd="rev" value="${doc.rev}"></label>
        <label><span>${esc(tr('مهلة المراجعة (أيام عمل)'))}</span><input class="input sm ltr" type="number" min="1" max="30" data-cd="days" value="${doc.days}"></label>
        <label><span>${esc(tr('العملة'))}</span><select class="input sm" data-cd="currency">${['USD', 'SYP', 'EUR'].map(k => `<option ${doc.currency === k ? 'selected' : ''}>${k}</option>`).join('')}</select></label>
        ${doc.currency === 'USD' ? `<label><span>${esc(tr('سعر الصرف (اختياري)'))}</span><input class="input sm ltr" type="number" min="0" data-cd="rate" value="${doc.rate || ''}"></label>` : ''}
        <label><span>${esc(tr('خصم'))}</span><input class="input sm ltr" type="number" min="0" step="0.01" data-cd="discount" value="${doc.discount || 0}"></label>
      </div>
      ${doc.clauses.some(x => x.k === 'excl' && x.on) ? `<label class="ct-excl"><span>${esc(tr('المستثنيات (سطر لكل بند، ابدأ بـ •)'))}</span><textarea class="input" rows="4" data-cd="excl">${esc(doc.excl)}</textarea></label>` : ''}
    </div>
    ${payT !== 100 ? `<div class="qp-pay-warn">${esc(tr('مجموع الدفعات {t}% — يجب أن يساوي 100%', {t: payT}))}</div>` : ''}
    <p class="muted small">${esc(tr('الرموز {rev} و {days} و {excl} في النصوص تُستبدل تلقائياً بالأرقام والمستثنيات عند الطباعة.'))}</p>
    <p class="muted small ct-legal"><i data-lucide="scale"></i>${esc(tr('العقد نموذج داخلي؛ يُنصح بمراجعة البنود الإضافية الجديدة (الإنهاء، القوة القاهرة…) من قبل محامٍ قبل اعتمادها.'))}</p></section>` : ''}
  <div class="ct-wrap" id="ctDoc">${AC.render(doc, {edit: !locked, mode: 'screen', no: ctNo(d), logo: ctLogo(), askon: AS, askonSigned: false, client: sig})}</div>
  <div id="ctPaper" class="ct-paper"></div>`;
}
function ctRead() {
  const d = S.ctDraft; if (!d) return; const doc = d.doc;
  $$('#ctBox [data-cd]').forEach(el => { const path = el.dataset.cd, v = el.type === 'checkbox' ? el.checked : el.value, ks = path.split('.');
    let o = doc; for (let i = 0; i < ks.length - 1; i++) { o = o[ks[i]]; if (o == null) return; }
    const k = ks[ks.length - 1]; o[k] = ['q', 'p', 'pct', 'rate', 'discount', 'rev', 'days'].includes(k) ? Math.max(0, +v || 0) : v; });
}
async function ctSave(quiet) {
  ctRead(); const d = S.ctDraft; if (!d) return false; const doc = ctDocClean(d.doc), nm = doc.p2.name.trim(), mc = nm && S.clients.find(x => x.name.trim().toLowerCase() === nm.toLowerCase());
  const row = {doc, to_name: nm.slice(0, 160) || null, client_id: mc ? mc.id : (d.clientId || null), updated_at: new Date().toISOString()};
  if (!(await run(sb.from('contracts').update(row).eq('id', d.id)))) return false; if (!quiet) toast('تم الحفظ', 'ok'); await refresh(); return true;
}
function ctPrint(mode) {
  const c = S.contracts.find(x => x.id === S.ctKey); if (!c) return; const doc = S.ctDraft && S.ctDraft.id === c.id && !['signed', 'active', 'void'].includes(c.status) ? (ctRead(), ctDocClean(S.ctDraft.doc)) : c.doc;
  const AS = c.askonSig || {sign: brandImg('sign'), stamp: brandImg('stamp')};
  if (mode === 'askon' && !AS.sign) { toast('ارفع التوقيع والختم من قسم عروض الأسعار أولاً', 'err'); return; }
  byId('ctPaper').innerHTML = window.AskonContract.render(doc, {mode, no: ctNo(c), logo: ctLogo(), askon: AS, client: c.clientSig, hash: c.clientSig && c.clientSig.hash});
  S.ctPdf = false; renderContracts(); icons(); byId('ctPaper').innerHTML = window.AskonContract.render(doc, {mode, no: ctNo(c), logo: ctLogo(), askon: AS, client: c.clientSig, hash: c.clientSig && c.clientSig.hash});
  printDoc('print-ct', `AskON ${ctNo(c)} ${ctName(c)} — ${tr({hand: 'للتوقيع باليد', askon: 'موقّع من آسكون', final: 'نسخة نهائية موقّعة'}[mode])}`);
}
/* ---------- محرر قالب العقد ---------- */
function renderCtTpl(box) {
  const t = S.ctTplDraft || (S.ctTplDraft = JSON.parse(JSON.stringify(ctTpl())));
  box.innerHTML = `<nav class="crumb"><button type="button" class="link" data-action="ctTplClose">${esc(tr('العقود'))}</button><i data-lucide="chevron-left" class="flip-r"></i><b>${esc(tr('قالب العقد'))} ${esc(t.version)}</b></nav>
  <section class="card9 ctt"><div class="sec-h"><h2>${esc(tr('قالب عقد تقديم الخدمات'))}</h2><span class="muted small">${esc(tr('يُنشئ أي تعديل إصداراً جديداً، وتحتفظ العقود السابقة بإصدارها.'))}</span></div>
    <h3>${esc(tr('بيانات آسكون (الطرف الأول)'))}</h3>
    <div class="ctt-g">${[['name', 'اسم الشركة'], ['brand', 'الاسم التجاري'], ['reg', 'السجل التجاري'], ['email', 'البريد'], ['rep', 'المفوض بالتوقيع'], ['title', 'الصفة'], ['addr', 'العنوان']].map(([k, l]) => `<label class="${k === 'addr' ? 'wide' : ''}"><span>${esc(tr(l))}</span><input class="input sm" data-tt="p1.${k}" value="${esc(t.p1[k] || '')}"></label>`).join('')}</div>
    <label class="ctt-f"><span>${esc(tr('إشعار الحوكمة'))}</span><textarea class="input" rows="3" data-tt="notice">${esc(t.notice)}</textarea></label>
    <label class="ctt-f"><span>${esc(tr('التمهيد'))}</span><textarea class="input" rows="4" data-tt="preamble">${esc(t.preamble)}</textarea></label>
    <h3>${esc(tr('البنود'))}</h3><p class="muted small">${esc(tr('يمكنك استخدام {rev} لعدد جولات التعديل، {days} لمهلة المراجعة، {excl} لقائمة المستثنيات. السطر الذي يبدأ بـ • يظهر كنقطة.'))}</p>
    <div class="ctt-cls">${t.clauses.map((c, i) => `<div class="ctt-cl"><div class="ctt-cl-h"><span class="ltr">${pad(i + 1)}</span><input class="input sm" data-tt="clauses.${i}.title" value="${esc(c.title)}" placeholder="${esc(tr('عنوان البند'))}"><input class="input sm ltr" data-tt="clauses.${i}.en" value="${esc(c.en || '')}" placeholder="English"><label class="chk"><input type="checkbox" data-tt="clauses.${i}.opt" ${c.opt ? 'checked' : ''}><span>${esc(tr('اختياري'))}</span></label>${c.opt ? `<label class="chk"><input type="checkbox" data-tt="clauses.${i}.def" ${c.def !== false ? 'checked' : ''}><span>${esc(tr('مفعّل افتراضياً'))}</span></label>` : ''}<span class="grow"></span><button type="button" class="icon-btn sm" data-action="cttMove" data-i="${i}" data-d="-1" aria-label="${esc(tr('للأعلى'))}"><i data-lucide="arrow-up"></i></button><button type="button" class="icon-btn sm" data-action="cttMove" data-i="${i}" data-d="1" aria-label="${esc(tr('للأسفل'))}"><i data-lucide="arrow-down"></i></button><button type="button" class="icon-btn sm" data-action="cttDel" data-i="${i}" aria-label="${esc(tr('حذف'))}"><i data-lucide="trash-2"></i></button></div>${c.k === 'portfolio' ? `<small class="muted">${esc(tr('نص الموافقة على العرض'))}</small>` : ''}<textarea class="input" rows="4" data-tt="clauses.${i}.body">${esc(c.body)}</textarea>${c.k === 'portfolio' ? `<small class="muted">${esc(tr('نص عدم الموافقة'))}</small><textarea class="input" rows="3" data-tt="clauses.${i}.alt">${esc(c.alt || '')}</textarea>` : ''}</div>`).join('')}</div>
    <button type="button" class="link q-addrow" data-action="cttAdd"><i data-lucide="plus"></i>${esc(tr('بند جديد'))}</button>
    <label class="ctt-f"><span>${esc(tr('نص الختام قبل التوقيع'))}</span><textarea class="input" rows="2" data-tt="closing">${esc(t.closing)}</textarea></label>
    <div class="go-acts"><button type="button" class="btn btn-rec" data-action="cttSave"><i data-lucide="save"></i>${esc(tr('حفظ كإصدار جديد'))}</button><button type="button" class="btn btn-ghost" data-action="ctTplClose">${esc(tr('إلغاء'))}</button></div></section>`;
}
function cttRead() { const t = S.ctTplDraft; if (!t) return; $$('[data-tt]').forEach(el => { const ks = el.dataset.tt.split('.'), v = el.type === 'checkbox' ? el.checked : el.value; let o = t; for (let i = 0; i < ks.length - 1; i++) { o = o[ks[i]]; if (o == null) return; } o[ks[ks.length - 1]] = v; }); }
/* ==========================================================================
   الفواتير — فاتورة رسمية باسم شركة أسكون للاستشارات، دفعات بإيصال قبض، كشف حساب
   ========================================================================== */
const INV_ST = {draft: ['مسودة', ''], issued: ['صادرة', 'blue'], partial: ['مدفوعة جزئياً', 'gold'], paid: ['مدفوعة', 'pos'], late: ['متأخرة', 'err'], void: ['ملغاة', '']};
const INV_KINDS = [['standard', 'فاتورة'], ['deposit', 'دفعة مقدمة'], ['milestone', 'دفعة مرحلية'], ['final', 'فاتورة ختامية'], ['change', 'أمر تعديل إضافي']];
const INV_METHODS = [['cash', 'نقدي', 'banknote'], ['bank', 'تحويل بنكي', 'landmark'], ['shamcash', 'شام كاش', 'smartphone']];
const IVA = () => window.AskonInvoice;
const INV_OPTS = [['refs', 'مرجع العقد والعميل'], ['words', 'المبلغ كتابةً'], ['eq', 'ما يعادل بالليرة السورية'], ['pm', 'طرق الدفع المعتمدة'], ['notes', 'ملاحظات وشروط'], ['recv', 'خانة استلام العميل']];
const r2 = n => Math.round((+n || 0) * 100) / 100;
const invNo = i => i && i.seq ? 'INV-' + (i.issue || TODAY).slice(0, 4) + '-' + String(i.seq).padStart(3, '0') : '';
const rcNo = p => 'RC-' + (p.date || TODAY).slice(0, 4) + '-' + String(p.seq || 0).padStart(3, '0');
const invPays = i => (S.invPays || []).filter(p => p.invId === i.id).sort((a, b) => (a.date + a.seq).localeCompare(b.date + b.seq));
const invPaid = i => r2(invPays(i).reduce((a, p) => a + p.amountInv, 0));
const invBal = i => i.status === 'issued' ? Math.max(0, r2(i.total - invPaid(i))) : 0;
const invName = i => (i.doc.to && i.doc.to.name) || (i.clientId && (S.clients.find(c => c.id === i.clientId) || {}).name) || i.toName || '';
const invCKey = i => i.clientId || ('n:' + invName(i).trim().toLowerCase());
const invUrl = i => location.origin + location.pathname.replace(/[^/]*$/, '') + 'invoice.html#' + i.token;
function invState(i) {
  if (i.status !== 'issued') return i.status; const pd = invPaid(i);
  if (i.total > 0 && pd >= i.total - 0.005) return 'paid';
  if (i.due && i.due < TODAY) return 'late';
  return pd > 0 ? 'partial' : 'issued';
}
function invDocClean(r) {
  const s = (v, n) => String(v ?? '').slice(0, n); r = r && typeof r === 'object' ? r : {}; const to = r.to && typeof r.to === 'object' ? r.to : {};
  return {to: {name: s(to.name, 160), contact: s(to.contact, 160), addr: s(to.addr, 200)}, project: s(r.project, 160), ref: s(r.ref, 40), po: s(r.po, 60),
    items: (Array.isArray(r.items) ? r.items : []).slice(0, 60).map(x => ({d: s(x && x.d, 300), q: Math.max(0, +(x && x.q) || 0), p: Math.max(0, +(x && x.p) || 0)})),
    cur: ['USD', 'SYP', 'EUR'].includes(r.cur) ? r.cur : 'USD', rate: Math.max(0, +r.rate || 0), discount: Math.max(0, +r.discount || 0), notes: s(r.notes, 2000), payNote: s(r.payNote, 300),
    hide: (Array.isArray(r.hide) ? r.hide : []).filter(k => INV_OPTS.some(x => x[0] === k))};
}
const fromInvoice = r => ({id: safeId(r.id), seq: +r.seq || 0, kind: IVA() && IVA().KIND[r.kind] ? r.kind : 'standard', status: ['draft', 'issued', 'void'].includes(r.status) ? r.status : 'draft',
  clientId: r.client_id ? safeId(r.client_id) : '', projectId: r.project_id ? safeId(r.project_id) : '', contractId: r.contract_id ? safeId(r.contract_id) : '', quoteId: r.quote_id ? safeId(r.quote_id) : '',
  toName: String(r.to_name || '').slice(0, 160), doc: invDocClean(r.doc), currency: ['USD', 'SYP', 'EUR'].includes(r.currency) ? r.currency : 'USD', total: Math.max(0, +r.total || 0),
  issue: isDateStr(r.issue_date) ? String(r.issue_date).slice(0, 10) : '', due: isDateStr(r.due_date) ? String(r.due_date).slice(0, 10) : '', token: /^[a-f0-9]{36}$/.test(r.token || '') ? r.token : '',
  askonSig: r.askon_sig && typeof r.askon_sig === 'object' ? r.askon_sig : null, ack: r.ack && typeof r.ack === 'object' && r.ack.name ? {name: String(r.ack.name).slice(0, 120), at: String(r.ack.at || '')} : null,
  file: r.signed_file && typeof r.signed_file === 'object' && r.signed_file.path ? {path: String(r.signed_file.path).slice(0, 300), name: String(r.signed_file.name || 'file').slice(0, 160), at: String(r.signed_file.at || '')} : null,
  at: String(r.created_at || '')});
const fromPay = r => ({id: safeId(r.id), invId: safeId(r.invoice_id), seq: +r.seq || 0, amount: +r.amount || 0, cur: ['USD', 'SYP', 'EUR'].includes(r.currency) ? r.currency : 'USD', rate: +r.rate || 0, amountInv: +r.amount_inv || 0,
  method: ['cash', 'bank', 'shamcash'].includes(r.method) ? r.method : 'cash', date: isDateStr(r.paid_on) ? String(r.paid_on).slice(0, 10) : TODAY, ref: String(r.ref || '').slice(0, 120), note: String(r.note || '').slice(0, 500), at: String(r.created_at || '')});
async function loadInvoices() {
  if (!isAdmin()) { S.invs = []; S.invPays = []; S.v9i = false; return; }
  try { const [iv, pp] = await Promise.all([sb.from('invoices').select('*').order('created_at', {ascending: false}), sb.from('invoice_payments').select('*').order('paid_on')]);
    S.v9i = !iv.error; S.invs = iv.error ? [] : iv.data.map(fromInvoice); S.invPays = pp.error ? [] : pp.data.map(fromPay); } catch (e) { S.v9i = false; S.invs = []; S.invPays = []; }
}
/* مجموع حسب العملة: {USD: 100, SYP: 5000} → "$100 · 5,000 ل.س" */
const curSum = (list, f) => list.reduce((m, x) => { const v = f(x); if (v) m[x.c] = r2((m[x.c] || 0) + v); return m; }, {});
const curTxt = m => { const k = Object.keys(m).filter(c => m[c]); return k.length ? k.map(c => money9(m[c], c)).join(' · ') : money9(0, 'USD'); };
function invRow(i) {
  const st = invState(i), bal = invBal(i), K = IVA().KIND[i.kind][0];
  return `<button type="button" class="row9 q-row iv-row" data-action="invOpen" data-id="${esc(i.id)}"><span class="q-num ltr">${esc(invNo(i) || tr('مسودة'))}</span>
    <span class="r-main"><b>${esc(invName(i) || tr('بدون عميل'))}</b><small>${esc([i.doc.project, tr(K), i.issue ? fmtDate(i.issue) : ''].filter(Boolean).join(' · '))}</small></span>
    <span class="iv-amt"><b class="ltr">${esc(money9(i.total, i.currency))}</b>${['partial', 'late'].includes(st) && bal ? `<small>${esc(tr('الباقي {v}', {v: money9(bal, i.currency)}))}</small>` : ''}</span>
    <span class="iv-due">${i.due && i.status === 'issued' ? esc(fmtDate(i.due)) : '—'}</span><span class="pill9 ${INV_ST[st][1]}">${esc(tr(INV_ST[st][0]))}${st === 'late' ? ' · ' + esc(tr('{n} يوم', {n: dayDiff(i.due, TODAY)})) : ''}</span></button>`;
}
function renderInvoices() {
  const box = byId('ivBox'); if (!box || !S.me) return;
  if (!isAdmin()) { box.innerHTML = `<div class="vw-empty">${esc(tr('هذا القسم للمدراء فقط'))}</div>`; return; }
  if (!S.v9i) { box.innerHTML = `<div class="ph9"><div><h1>${esc(tr('الفواتير'))}</h1></div></div><div class="notice">${esc(tr('تعمل الفواتير بعد تحديث قاعدة البيانات (ملف supabase/2026-12-22-invoices.sql).'))}</div>`; return; }
  if (S.invKey) { const i = S.invs.find(x => x.id === S.invKey); if (i) { renderInvoice(box, i); return; } S.invKey = null; S.invDraft = null; }
  if (S.invClient) { renderStatement(box, S.invClient); return; }
  const live = S.invs.filter(i => i.status === 'issued'), mo = TODAY.slice(0, 7), tab = S.invTab || 'all';
  const kp = [
    ['صدر هذا الشهر', curSum(live.filter(i => i.issue.slice(0, 7) === mo).map(i => ({c: i.currency, i})), x => x.i.total), ''],
    ['المحصّل هذا الشهر', curSum((S.invPays || []).filter(p => p.date.slice(0, 7) === mo).map(p => ({c: (S.invs.find(i => i.id === p.invId) || {}).currency || 'USD', p})), x => x.p.amountInv), 'pos'],
    ['المستحق', curSum(live.map(i => ({c: i.currency, i})), x => invBal(x.i)), ''],
    ['المتأخر', curSum(live.filter(i => invState(i) === 'late').map(i => ({c: i.currency, i})), x => invBal(x.i)), 'neg']];
  const late = live.filter(i => invState(i) === 'late').length, soon = live.filter(i => ['issued', 'partial'].includes(invState(i)) && i.due && dayDiff(TODAY, i.due) <= 2).length;
  let body = '';
  if (tab === 'clients') {
    const g = new Map(); S.invs.filter(i => i.status !== 'void').forEach(i => { const k = invCKey(i); if (!g.has(k)) g.set(k, {k, name: invName(i) || tr('بدون عميل'), list: []}); g.get(k).list.push(i); });
    const rows = [...g.values()].map(x => ({...x, inv: curSum(x.list.filter(i => i.status === 'issued').map(i => ({c: i.currency, i})), y => y.i.total), paid: curSum(x.list.map(i => ({c: i.currency, i})), y => invPaid(y.i)), bal: curSum(x.list.map(i => ({c: i.currency, i})), y => invBal(y.i)), late: x.list.some(i => invState(i) === 'late')}))
      .sort((a, b) => Number(b.late) - Number(a.late) || a.name.localeCompare(b.name, 'ar'));
    body = `<section class="card9">${rows.map(x => `<button type="button" class="row9 iv-grow" data-action="invClient" data-k="${esc(x.k)}"><span class="r-main"><b>${esc(x.name)}</b><small>${esc(tr('{n} فواتير', {n: x.list.length}))}</small></span>
      <span class="iv-kv"><small>${esc(tr('الفواتير'))}</small><b class="ltr">${esc(curTxt(x.inv))}</b></span><span class="iv-kv"><small>${esc(tr('المدفوع'))}</small><b class="ltr">${esc(curTxt(x.paid))}</b></span><span class="iv-kv ${x.late ? 'neg' : ''}"><small>${esc(tr('الرصيد'))}</small><b class="ltr">${esc(curTxt(x.bal))}</b></span><i data-lucide="chevron-left" class="flip-r"></i></button>`).join('') || `<div class="vw-empty">${esc(tr('لا توجد فواتير بعد.'))}</div>`}</section>`;
  } else if (tab === 'projects') {
    const g = new Map(); S.invs.filter(i => i.status !== 'void').forEach(i => { const k = i.projectId || ('n:' + (i.doc.project || '').trim()); if (!g.has(k)) g.set(k, {k, pid: i.projectId, name: (i.projectId && (projById(i.projectId) || {}).name) || i.doc.project || tr('بدون مشروع'), client: invName(i), list: []}); g.get(k).list.push(i); });
    body = `<section class="card9">${[...g.values()].map(x => { const inv = curSum(x.list.filter(i => i.status === 'issued').map(i => ({c: i.currency, i})), y => y.i.total), bal = curSum(x.list.map(i => ({c: i.currency, i})), y => invBal(y.i));
      return `<button type="button" class="row9 iv-grow" data-action="invProj" data-k="${esc(x.k)}"><span class="r-main"><b>${esc(x.name)}</b><small>${esc([x.client, tr('{n} فواتير', {n: x.list.length})].filter(Boolean).join(' · '))}</small></span><span class="iv-kv"><small>${esc(tr('الفواتير'))}</small><b class="ltr">${esc(curTxt(inv))}</b></span><span class="iv-kv"><small>${esc(tr('الرصيد'))}</small><b class="ltr">${esc(curTxt(bal))}</b></span><i data-lucide="chevron-left" class="flip-r"></i></button>`; }).join('') || `<div class="vw-empty">${esc(tr('لا توجد فواتير بعد.'))}</div>`}</section>`;
  } else {
    const f = S.invFilter || 'all', pk = S.invProjK, ck = S.invCt;
    let list = S.invs.filter(i => (f === 'all' || invState(i) === f) && (!pk || (i.projectId || ('n:' + (i.doc.project || '').trim())) === pk) && (!ck || i.contractId === ck));
    const KO = {deposit: 0, milestone: 1, standard: 1, change: 1, final: 2}; list.sort((x, y) => (y.issue || y.at.slice(0, 10)).localeCompare(x.issue || x.at.slice(0, 10)) || (y.seq - x.seq) || (KO[x.kind] - KO[y.kind]));
    const cnt = k => S.invs.filter(i => (k === 'all' || invState(i) === k) && (!pk || (i.projectId || ('n:' + (i.doc.project || '').trim())) === pk) && (!ck || i.contractId === ck)).length;
    const chip = pk ? (projById(pk) || {}).name || pk.slice(2) : ck ? ctNo(S.contracts.find(c => c.id === ck) || {}) : '';
    body = `<div class="iv-filt"><div class="seg">${[['all', 'الكل'], ['draft', 'مسودة'], ['issued', 'صادرة'], ['partial', 'مدفوعة جزئياً'], ['late', 'متأخرة'], ['paid', 'مدفوعة'], ['void', 'ملغاة']].map(([k, l]) => `<button type="button" class="${f === k ? 'on' : ''}" data-action="invFilter" data-f="${k}">${esc(tr(l))}<em>${cnt(k)}</em></button>`).join('')}</div>
      ${chip ? `<span class="tg iv-chip">${esc(chip)}<button type="button" data-action="invClearFilter" aria-label="${esc(tr('إزالة الفلتر'))}"><i data-lucide="x"></i></button></span>` : ''}</div>
      <section class="card9">${list.length ? `<div class="iv-hrow"><span>${esc(tr('الرقم'))}</span><span>${esc(tr('العميل · المشروع'))}</span><span>${esc(tr('المبلغ'))}</span><span>${esc(tr('الاستحقاق'))}</span><span>${esc(tr('الحالة'))}</span></div>` + list.map(invRow).join('') : `<div class="vw-empty">${esc(tr(S.invs.length ? 'لا توجد فواتير بهذا الفلتر.' : 'لا توجد فواتير بعد. أنشئ فاتورة جديدة، أو ولّد فواتير الدفعات من صفحة العقد.'))}</div>`}</section>`;
  }
  box.innerHTML = `<header class="ph9"><div><h1>${esc(tr('الفواتير'))}</h1><p class="muted">${esc(tr('فواتير رسمية باسم شركة أسكون للاستشارات: دفعات العقود، وأوامر التعديل، والفواتير المستقلة.'))}</p></div><span class="grow"></span>
    <button type="button" class="btn btn-rec" data-action="invNew"><i data-lucide="plus"></i><span>${esc(tr('فاتورة جديدة'))}</span></button></header>
    ${late || soon ? `<div class="notice">${esc([late ? tr('فواتير متأخرة: {n}', {n: late}) : '', soon ? tr('فواتير مستحقة خلال يومين: {n}', {n: soon}) : ''].filter(Boolean).join(' · '))}</div>` : ''}
    <div class="iv-kpis">${kp.map(([l, m, c]) => `<div class="${c}"><span>${esc(tr(l))}</span><b class="ltr">${esc(curTxt(m))}</b></div>`).join('')}</div>
    <div class="tabs9">${[['all', 'كل الفواتير', S.invs.length], ['clients', 'حسب العميل', new Set(S.invs.map(invCKey)).size], ['projects', 'حسب المشروع', new Set(S.invs.filter(i => i.projectId || i.doc.project).map(i => i.projectId || i.doc.project)).size]].map(([k, l, n]) => `<button type="button" class="${tab === k ? 'on' : ''}" data-action="invTab" data-t="${k}">${esc(tr(l))}<em>${n}</em></button>`).join('')}</div>
    ${body}`;
}
/* ---------- كشف حساب العميل ---------- */
function stRows(key) {
  const list = S.invs.filter(i => invCKey(i) === key), out = {};
  list.filter(i => i.status === 'issued').forEach(i => { (out[i.currency] = out[i.currency] || []).push({date: i.issue, text: tr('فاتورة {n}', {n: invNo(i)}) + (i.doc.project ? ' — ' + i.doc.project : ''), debit: i.total, credit: 0, o: 0});
    invPays(i).forEach(p => out[i.currency].push({date: p.date, text: tr('إيصال {n} · {m}', {n: rcNo(p), m: IVA().METHOD[p.method]}) + ' — ' + invNo(i), debit: 0, credit: p.amountInv, o: 1})); });
  Object.values(out).forEach(a => a.sort((x, y) => (x.date + x.o).localeCompare(y.date + y.o)));
  return {list, cur: out};
}
function renderStatement(box, key) {
  const {list, cur} = stRows(key); if (!list.length) { S.invClient = null; renderInvoices(); return; }
  const name = invName(list[0]) || tr('بدون عميل'), A = IVA();
  box.innerHTML = `<nav class="crumb"><button type="button" class="link" data-action="invBack">${esc(tr('الفواتير'))}</button><i data-lucide="chevron-left" class="flip-r"></i><b>${esc(tr('كشف حساب'))} — ${esc(name)}</b></nav>
    <div class="q-bar"><span class="grow"></span><button type="button" class="btn btn-ghost sm" data-action="invNew" data-client="${esc(key.startsWith('n:') ? '' : key)}" data-name="${esc(name)}"><i data-lucide="plus"></i>${esc(tr('فاتورة لهذا العميل'))}</button>
      <button type="button" class="btn btn-ghost sm" data-action="invStPrint" data-m="hand"><i data-lucide="printer"></i>${esc(tr('طباعة الكشف'))}</button><button type="button" class="btn btn-ghost sm" data-action="invStPrint" data-m="askon"><i data-lucide="stamp"></i>${esc(tr('كشف مختوم'))}</button></div>
    ${Object.keys(cur).length ? Object.entries(cur).map(([c, rows]) => { let b = 0; const dr = r2(rows.reduce((a, r) => a + r.debit, 0)), cr = r2(rows.reduce((a, r) => a + r.credit, 0));
      return `<div class="iv-kpis three"><div><span>${esc(tr('إجمالي الفواتير'))}</span><b class="ltr">${esc(money9(dr, c))}</b></div><div class="pos"><span>${esc(tr('المدفوع'))}</span><b class="ltr">${esc(money9(cr, c))}</b></div><div class="${dr - cr > 0.005 ? 'neg' : ''}"><span>${esc(tr('الرصيد المستحق'))}</span><b class="ltr">${esc(money9(r2(dr - cr), c))}</b></div></div>
      <section class="card9 iv-led"><table><thead><tr><th>${esc(tr('التاريخ'))}</th><th>${esc(tr('البيان'))}</th><th>${esc(tr('مدين'))}</th><th>${esc(tr('دائن'))}</th><th>${esc(tr('الرصيد'))}</th></tr></thead><tbody>${rows.map(r => { b = r2(b + r.debit - r.credit); return `<tr><td>${esc(fmtDate(r.date))}</td><td>${esc(r.text)}</td><td class="ltr">${r.debit ? esc(money9(r.debit, c)) : '—'}</td><td class="ltr">${r.credit ? esc(money9(r.credit, c)) : '—'}</td><td class="ltr"><b>${esc(money9(b, c))}</b></td></tr>`; }).join('')}</tbody></table></section>`; }).join('')
      : `<div class="notice">${esc(tr('لا توجد فواتير صادرة لهذا العميل بعد، فقط مسودات.'))}</div>`}
    <div class="sec-h cp-sec"><h2>${esc(tr('فواتير العميل'))}</h2><span class="tg">${list.length}</span></div><section class="card9">${list.map(invRow).join('')}</section>
    <div id="ivPaper" class="iv-paper"></div>`;
}
/* ---------- صفحة الفاتورة ---------- */
function renderInvoice(box, i) {
  const ed = i.status === 'draft', d = ed ? (S.invDraft && S.invDraft.id === i.id ? S.invDraft : (S.invDraft = JSON.parse(JSON.stringify(i)))) : i, doc = d.doc, A = IVA();
  const st = invState(i), pays = invPays(i), paid = invPaid(i), bal = invBal(i), ct = i.contractId && S.contracts.find(c => c.id === i.contractId), proj = i.projectId && projById(i.projectId);
  const AS = i.askonSig || (brandImg('sign') ? {sign: brandImg('sign'), stamp: brandImg('stamp')} : {});
  const projOpts = S.projects.filter(p => !d.clientId || p.clientId === d.clientId || p.id === d.projectId);
  box.innerHTML = `<nav class="crumb"><button type="button" class="link" data-action="invBack">${esc(tr('الفواتير'))}</button><i data-lucide="chevron-left" class="flip-r"></i><b class="ltr">${esc(invNo(i) || tr('مسودة'))}</b></nav>
  <div class="q-bar"><span class="pill9 ${INV_ST[st][1]}">${esc(tr(INV_ST[st][0]))}</span>${ct ? `<button type="button" class="link" data-action="ctOpen" data-id="${esc(ct.id)}"><i data-lucide="file-signature"></i>${esc(ctNo(ct))}</button>` : ''}${proj ? `<button type="button" class="link" data-action="openProject" data-key="${esc(proj.id)}"><i data-lucide="folder"></i>${esc(proj.name)}</button>` : ''}
    ${!ed && invCKey(i) ? `<button type="button" class="link" data-action="invClient" data-k="${esc(invCKey(i))}"><i data-lucide="book-open"></i>${esc(tr('كشف الحساب'))}</button>` : ''}<span class="grow"></span>
    ${ed ? `<button type="button" class="btn btn-ghost sm" data-action="invSave"><i data-lucide="save"></i>${esc(tr('حفظ'))}</button>` : ''}
    <div class="ct-pdf"><button type="button" class="btn btn-ghost sm" data-action="invPdfMenu"><i data-lucide="file-down"></i>PDF<i data-lucide="chevron-down"></i></button>${S.invPdf ? `<div class="ct-pdf-m card9">
      <button type="button" data-action="invPrint" data-m="hand"><i data-lucide="pen-line"></i><span><b>${esc(tr('للطباعة والتوقيع باليد'))}</b><small>${esc(tr('خانات التوقيع والختم فارغة'))}</small></span></button>
      <button type="button" data-action="invPrint" data-m="askon"><i data-lucide="stamp"></i><span><b>${esc(tr('موقّعة ومختومة من آسكون'))}</b><small>${esc(tr(AS.sign ? 'توقيعك وختمك مطبوعان، ويوقّع العميل بالاستلام' : 'ارفع التوقيع والختم من قسم عروض الأسعار أولاً'))}</small></span></button></div>` : ''}</div>
    ${ed ? `<button type="button" class="btn btn-rec sm" data-action="invIssue"><i data-lucide="check-circle-2"></i>${esc(tr('إصدار الفاتورة'))}</button>` : ''}
    ${i.status === 'issued' && st !== 'paid' ? `<button type="button" class="btn btn-rec sm" data-action="invPayOpen"><i data-lucide="hand-coins"></i>${esc(tr('تسجيل دفعة'))}</button>` : ''}
    ${i.status === 'issued' && !i.token ? `<button type="button" class="btn btn-ghost sm" data-action="invLink"><i data-lucide="link"></i>${esc(tr('رابط للعميل'))}</button>` : ''}
    ${i.status === 'issued' ? `<button type="button" class="btn btn-ghost sm" data-action="invFileUp"><i data-lucide="upload"></i>${esc(tr(i.file ? 'استبدال النسخة الموقّعة' : 'رفع النسخة الموقّعة'))}</button>` : ''}
    ${i.status === 'issued' && !pays.length ? `<button type="button" class="link" data-action="invUnissue">${esc(tr('إعادة إلى مسودة'))}</button><button type="button" class="link danger-txt" data-action="invVoid">${esc(tr('إلغاء الفاتورة'))}</button>` : ''}
    ${i.status !== 'issued' && !pays.length ? `<button type="button" class="icon-btn sm" data-action="invDelete" aria-label="${esc(tr('حذف'))}" title="${esc(tr('حذف'))}"><i data-lucide="trash-2"></i></button>` : ''}
    <input type="file" id="ivFile" accept="application/pdf,image/jpeg,image/png,image/webp" hidden></div>
  ${i.ack ? `<div class="ct-signed"><i data-lucide="badge-check"></i><span>${esc(tr('أكّد العميل ({n}) استلام الفاتورة إلكترونياً {d}', {n: i.ack.name, d: i.ack.at ? new Date(i.ack.at).toLocaleString(loc()) : ''}))}</span></div>` : ''}
  ${i.status === 'issued' && i.token ? `<div class="ct-link"><i data-lucide="link"></i><div><b>${esc(tr('رابط الفاتورة للعميل'))}</b><code class="ltr">${esc(invUrl(i))}</code></div><button type="button" class="btn btn-ghost sm" data-action="copyText" data-t="${esc(invUrl(i))}"><i data-lucide="copy"></i>${esc(tr('نسخ'))}</button><a class="btn btn-ghost sm" href="https://wa.me/?text=${encodeURIComponent(tr('مرحباً، هذه فاتورة شركة أسكون للاستشارات رقم {n}: ', {n: invNo(i)}) + invUrl(i))}" target="_blank" rel="noopener"><i data-lucide="message-circle"></i>WhatsApp</a><button type="button" class="link" data-action="invUnlink">${esc(tr('إيقاف الرابط'))}</button></div>` : ''}
  ${i.file ? `<div class="iv-file"><i data-lucide="file-check-2"></i><div><b>${esc(tr('النسخة الموقّعة مرفوعة'))}</b><small>${esc([i.file.name, i.file.at ? fmtDate(i.file.at.slice(0, 10)) : ''].filter(Boolean).join(' · '))}</small></div><button type="button" class="btn btn-ghost sm" data-action="invFileView"><i data-lucide="eye"></i>${esc(tr('عرض'))}</button><button type="button" class="icon-btn sm" data-action="invFileDel" aria-label="${esc(tr('حذف الملف'))}" title="${esc(tr('حذف الملف'))}"><i data-lucide="trash-2"></i></button></div>` : ''}
  ${ed ? `<section class="card9 ct-set iv-set"><div class="sec-h"><h2>${esc(tr('إعدادات الفاتورة'))}</h2><span class="muted small">${esc(tr('البيان والمبالغ تُعدّل مباشرة في الورقة أدناه، والرقم يُعطى عند الإصدار'))}</span></div>
    <div class="ct-set-g"><div class="ct-opts"><span class="lbl">${esc(tr('عناصر الفاتورة'))}</span>${INV_OPTS.map(([k, l]) => `<label class="chk"><input type="checkbox" data-ivh="${k}" ${doc.hide.includes(k) ? '' : 'checked'}><span>${esc(tr(l))}</span></label>`).join('')}</div>
    <div class="ct-nums iv-set-g">
      <label><span>${esc(tr('نوع الفاتورة'))}</span><select class="input sm" data-ivs="kind">${INV_KINDS.map(([k, l]) => `<option value="${k}" ${d.kind === k ? 'selected' : ''}>${esc(tr(l))}</option>`).join('')}</select></label>
      <label><span>${esc(tr('العميل'))}</span><input class="input sm" data-ivs="client" list="ivClients" value="${esc(doc.to.name)}" placeholder="${esc(tr('اختر عميلاً أو اكتب اسماً'))}"><datalist id="ivClients">${S.clients.filter(c => !c.internal).map(c => `<option value="${esc(c.name)}">`).join('')}</datalist></label>
      <label><span>${esc(tr('المشروع'))}</span><select class="input sm" data-ivs="project"><option value="">${esc(tr('بدون مشروع'))}</option>${projOpts.map(p => `<option value="${esc(p.id)}" ${d.projectId === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select></label>
      <label><span>${esc(tr('العقد'))}</span><select class="input sm" data-ivs="contract"><option value="">${esc(tr('بدون عقد'))}</option>${S.contracts.filter(c => c.status !== 'void' && (!d.clientId || !c.clientId || c.clientId === d.clientId || c.id === d.contractId)).map(c => `<option value="${esc(c.id)}" ${d.contractId === c.id ? 'selected' : ''}>${esc(ctNo(c) + ' — ' + (ctName(c) || ''))}</option>`).join('')}</select></label>
      <label><span>${esc(tr('تاريخ الإصدار'))}</span><input type="date" class="input sm ltr" data-ivs="issue" value="${esc(d.issue)}"><small class="muted">${esc(tr('اتركه فارغاً ليأخذ تاريخ يوم الإصدار'))}</small></label>
      <label><span>${esc(tr('تاريخ الاستحقاق'))}</span><input type="date" class="input sm ltr" data-ivs="due" value="${esc(d.due)}"></label>
      <label><span>${esc(tr('العملة'))}</span><select class="input sm" data-ivs="cur">${['USD', 'SYP', 'EUR'].map(k => `<option ${doc.cur === k ? 'selected' : ''}>${k}</option>`).join('')}</select></label>
      ${doc.cur === 'USD' ? `<label><span>${esc(tr('سعر الصرف (لإظهار ما يعادل بالليرة)'))}</span><input type="number" min="0" class="input sm ltr" data-ivs="rate" value="${doc.rate || ''}" placeholder="14000"></label>` : ''}
      <label><span>${esc(tr('خصم'))}</span><input type="number" min="0" step="0.01" class="input sm ltr" data-ivs="discount" value="${doc.discount || 0}"></label>
      <label class="wide"><span>${esc(tr('ملاحظة تحت طرق الدفع (اختياري)'))}</span><input class="input sm" data-ivs="payNote" value="${esc(doc.payNote)}" maxlength="300" placeholder="${esc(tr('مثال: يُرجى ذكر رقم الفاتورة عند التحويل'))}"></label>
    </div></div></section>` : ''}
  ${i.status !== 'draft' ? `<section class="card9 iv-pays"><div class="sec-h"><h2>${esc(tr('الدفعات وإيصالات القبض'))}</h2><span class="grow"></span><span class="muted small ltr">${esc(money9(paid, i.currency))} / ${esc(money9(i.total, i.currency))}</span></div>
    <div class="iv-prog"><i style="width:${i.total ? Math.min(100, Math.round(paid / i.total * 100)) : 0}%"></i></div>
    ${pays.map(p => `<div class="iv-pay"><span class="q-num ltr">${esc(rcNo(p))}</span><span class="r-main"><b><span class="ltr">${esc(money9(p.amount, p.cur))}</span>${p.cur !== i.currency ? ` <small class="ltr">≈ ${esc(money9(p.amountInv, i.currency))}</small>` : ''}</b><small>${esc([fmtDate(p.date), tr(INV_METHODS.find(m => m[0] === p.method)[1]), p.ref].filter(Boolean).join(' · '))}</small></span>
      <button type="button" class="btn btn-ghost sm" data-action="invRcPrint" data-id="${esc(p.id)}" data-m="askon"><i data-lucide="printer"></i>${esc(tr('الإيصال'))}</button><button type="button" class="icon-btn sm" data-action="invPayDel" data-id="${esc(p.id)}" aria-label="${esc(tr('حذف الدفعة'))}" title="${esc(tr('حذف الدفعة'))}"><i data-lucide="trash-2"></i></button></div>`).join('') || `<div class="vw-empty">${esc(tr('لم تُسجّل أي دفعة بعد.'))}</div>`}
    ${S.invPayOpen && i.status === 'issued' ? invPayForm(i, bal) : ''}</section>` : ''}
  <div class="ct-wrap" id="ivDoc">${A.render({no: invNo(d), kind: d.kind, issue: d.issue, due: d.due, doc, status: i.status, paid: ed ? 0 : paid}, {edit: ed, mode: 'screen', logo: ctLogo(), askon: AS, ack: i.ack})}</div>
  <div id="ivPaper" class="iv-paper"></div>`;
  if (S.invPayOpen) setTimeout(() => { const a = byId('ivpAmt'); if (a) a.focus(); }, 30);
}
function invPayForm(i, bal) {
  const pc = S.invPayCur || i.currency, rate = S.invPayRate != null ? S.invPayRate : (i.doc.rate || ''), m = S.invPayM || 'cash';
  return `<div class="iv-pform"><h3>${esc(tr('تسجيل دفعة جديدة'))}</h3><div class="iv-pform-g">
    <label><span>${esc(tr('المبلغ'))}</span><input id="ivpAmt" type="number" min="0" step="any" class="input sm ltr" value="${pc === i.currency ? bal : ''}"></label>
    <label><span>${esc(tr('العملة'))}</span><select id="ivpCur" class="input sm" data-change="ivpCur">${['USD', 'SYP', 'EUR'].map(k => `<option ${pc === k ? 'selected' : ''}>${k}</option>`).join('')}</select></label>
    ${pc !== i.currency ? `<label><span>${esc(tr('سعر الصرف (1 {a} = ? {b})', i.currency === 'SYP' ? {a: pc, b: 'SYP'} : {a: i.currency, b: pc}))}</span><input id="ivpRate" type="number" min="0" step="any" class="input sm ltr" value="${esc(rate)}"></label>` : ''}
    <label><span>${esc(tr('تاريخ الدفع'))}</span><input id="ivpDate" type="date" class="input sm ltr" value="${TODAY}"></label>
    <div class="wide"><span class="lbl">${esc(tr('طريقة الدفع'))}</span><div class="seg iv-meth">${INV_METHODS.map(([k, l, ic]) => `<button type="button" class="${m === k ? 'on' : ''}" data-action="ivpMethod" data-m="${k}"><i data-lucide="${ic}"></i>${esc(tr(l))}</button>`).join('')}</div></div>
    <label><span>${esc(tr(m === 'cash' ? 'اسم الدافع / ملاحظة (اختياري)' : 'رقم العملية / المرجع'))}</span><input id="ivpRef" class="input sm" maxlength="120"></label>
    <label><span>${esc(tr('ملاحظة (اختياري)'))}</span><input id="ivpNote" class="input sm" maxlength="500"></label>
  </div><div class="sg-err iv-err" id="ivpErr" hidden></div><div class="go-acts"><button type="button" class="btn btn-rec" data-action="invPaySave"><i data-lucide="check"></i>${esc(tr('حفظ وإصدار الإيصال'))}</button><button type="button" class="btn btn-ghost" data-action="invPayCancel">${esc(tr('إلغاء'))}</button></div></div>`;
}
function invRead() {
  const d = S.invDraft; if (!d) return; const doc = d.doc;
  $$('#ivBox [data-iv]').forEach(el => { const ks = el.dataset.iv.split('.'); let o = doc; for (let k = 0; k < ks.length - 1; k++) { o = o[ks[k]]; if (o == null) return; }
    const k = ks[ks.length - 1]; o[k] = ['q', 'p'].includes(k) ? Math.max(0, +el.value || 0) : el.value; });
  $$('#ivBox [data-ivs]').forEach(el => { const k = el.dataset.ivs, v = el.value;
    if (k === 'kind') d.kind = v; else if (k === 'issue') d.issue = v; else if (k === 'due') d.due = v; else if (k === 'project') d.projectId = v; else if (k === 'contract') d.contractId = v;
    else if (k === 'client') { const c = S.clients.find(x => x.name.trim().toLowerCase() === v.trim().toLowerCase()); if (v.trim() !== doc.to.name.trim()) { doc.to.name = v; if (c && !doc.to.contact) doc.to.contact = [c.contact, c.phone].filter(Boolean).join(' · '); } d.clientId = c ? c.id : ''; }
    else if (k === 'cur') doc.cur = v; else if (k === 'rate' || k === 'discount') doc[k] = Math.max(0, +v || 0); else if (k === 'payNote') doc.payNote = v; });
}
function invRowOf(d) {
  const doc = invDocClean(d.doc); doc.items = doc.items.filter(x => x.d.trim() || x.p);
  return {kind: d.kind, client_id: d.clientId || null, project_id: d.projectId || null, contract_id: d.contractId || null, to_name: doc.to.name.trim().slice(0, 160) || null, doc, currency: doc.cur, total: IVA().totalOf(doc),
    issue_date: d.issue || null, due_date: d.due || null, updated_at: new Date().toISOString()};
}
async function invSave(quiet) {
  invRead(); const d = S.invDraft; if (!d) return false;
  if (!(await run(sb.from('invoices').update(invRowOf(d)).eq('id', d.id)))) return false; if (!quiet) toast('تم الحفظ', 'ok'); await refresh(); return true;
}
function invFresh(o) {
  o = o || {}; const c = o.clientId && S.clients.find(x => x.id === o.clientId), p = o.projectId && projById(o.projectId), ct = o.contractId && S.contracts.find(x => x.id === o.contractId);
  return {to: {name: (ct && ct.doc.p2.name) || (c && c.name) || o.name || '', contact: c ? [c.contact, c.phone].filter(Boolean).join(' · ') : ((ct && ct.doc.p2.rep) || ''), addr: (ct && ct.doc.p2.addr) || ''},
    project: (p && p.name) || (ct && ct.doc.project) || '', ref: ct ? ctNo(ct) : '', po: '', items: o.items || [{d: '', q: 1, p: 0}], cur: (ct && ct.doc.currency) || 'USD', rate: (ct && ct.doc.rate) || 0, discount: 0,
    notes: ct ? tr('تُسدد هذه الفاتورة وفق الملحق المالي للعقد رقم {n}.', {n: ctNo(ct)}) : '', payNote: ''};
}
function invPrintPaper(html, cls, name) { const pp = byId('ivPaper'); if (!pp) return; pp.innerHTML = html; S.invPdf = false; printDoc('print-iv', name); }
function invArgs(i) { return {no: invNo(i), kind: i.kind, issue: i.issue, due: i.due, doc: i.doc, status: i.status, paid: invPaid(i)}; }
/* شارة الفواتير بصفحة المشروع والعميل */
function projInvCard(p) {
  if (!S.v9i) return ''; const list = S.invs.filter(i => i.projectId === p.id && i.status !== 'void');
  const bal = curSum(list.map(i => ({c: i.currency, i})), x => invBal(x.i)), paid = curSum(list.map(i => ({c: i.currency, i})), x => invPaid(x.i));
  return `<section class="pj-card iv-pj"><div class="sec-h"><h2>${esc(tr('الفواتير'))}</h2><span class="lock-tag"><i data-lucide="lock"></i>${esc(tr('للمدير فقط'))}</span><span class="grow"></span>
    ${list.length ? `<span class="muted small">${esc(tr('المحصّل {a} · المتبقي {b}', {a: curTxt(paid), b: curTxt(bal)}))}</span>` : ''}<button type="button" class="link" data-action="invNew" data-project="${esc(p.id)}" data-client="${esc(p.clientId || '')}"><i data-lucide="plus"></i>${esc(tr('فاتورة'))}</button></div>
    ${list.length ? `<div class="iv-mini">${list.map(invRow).join('')}</div>` : `<div class="vw-empty">${esc(tr('لا توجد فواتير لهذا المشروع.'))}</div>`}</section>`;
}
const INV_A = {
  invOpen: el => { byId('searchPop').hidden = true; S.invKey = el.dataset.id; S.invDraft = null; S.invPdf = false; S.invPayOpen = false; if (S.view !== 'invoices') setView('invoices'); else { renderInvoices(); icons(); } window.scrollTo({top: 0}); },
  invBack: () => { if (S.invKey && S.invDraft && S.invs.find(x => x.id === S.invKey && x.status === 'draft')) invSave(true); S.invKey = null; S.invDraft = null; S.invClient = null; S.invPayOpen = false; renderInvoices(); icons(); },
  invTab: el => { S.invTab = el.dataset.t; S.invProjK = null; S.invCt = null; renderInvoices(); icons(); },
  invFilter: el => { S.invFilter = el.dataset.f; renderInvoices(); icons(); },
  invClearFilter: () => { S.invProjK = null; S.invCt = null; renderInvoices(); icons(); },
  invProj: el => { S.invTab = 'all'; S.invFilter = 'all'; S.invProjK = el.dataset.k; renderInvoices(); icons(); },
  invClient: el => { S.invKey = null; S.invDraft = null; S.invClient = el.dataset.k; if (S.view !== 'invoices') setView('invoices'); else { renderInvoices(); icons(); } window.scrollTo({top: 0}); },
  invNew: async el => { if (!isAdmin()) return; const ds = (el && el.dataset) || {}, o = {clientId: ds.client || '', projectId: ds.project || '', name: ds.name || ''};
    if (o.projectId && !o.clientId) o.clientId = (projById(o.projectId) || {}).clientId || '';
    const doc = invFresh(o), d = await run(sb.from('invoices').insert({kind: 'standard', client_id: o.clientId || null, project_id: o.projectId || null, to_name: doc.to.name || null, doc, currency: doc.cur, total: 0}));
    if (!d) return; await refresh(); INV_A.invOpen({dataset: {id: d[0].id}}); setTimeout(() => { const n = $('#ivBox [data-iv="items.0.d"]'); if (n) n.focus(); }, 80); },
  invFromContract: el => { const c = S.contracts.find(x => x.id === (el.dataset.id || S.ctKey)); if (!c) return; const ex = S.invs.filter(i => i.contractId === c.id && i.status !== 'void');
    const go = async () => { const tot = window.AskonContract.totalOf(c.doc), pay = c.doc.pay.length ? c.doc.pay : [{pct: 100, label: 'قيمة العقد'}], n = pay.length;
      const rows = pay.map((x, k) => { const kind = n === 1 ? 'standard' : k === 0 ? 'deposit' : k === n - 1 ? 'final' : 'milestone', amt = r2(tot * x.pct / 100);
        const doc = invFresh({clientId: c.clientId, projectId: c.projectId, contractId: c.id, items: [{d: `${x.label} (${x.pct}%)${c.doc.project ? ' — ' + c.doc.project : ''}`, q: 1, p: amt}]});
        return {kind, client_id: c.clientId || null, project_id: c.projectId || null, contract_id: c.id, quote_id: c.quoteId || null, to_name: doc.to.name || null, doc, currency: doc.cur, total: IVA().totalOf(doc), due_date: k === 0 ? TODAY : null}; });
      if (!(await run(sb.from('invoices').insert(rows)))) return; toast(tr('أُنشئت {n} فواتير مسودة من العقد — راجعها وأصدرها عند استحقاق كل دفعة', {n: rows.length}), 'ok');
      S.ctKey = null; S.ctDraft = null; S.invKey = null; S.invClient = null; S.invTab = 'all'; S.invFilter = 'all'; S.invProjK = null; S.invCt = c.id; await refresh(); setView('invoices'); };
    if (ex.length) confirmBox('فواتير العقد', tr('يوجد {n} فواتير مرتبطة بهذا العقد. هل تريد توليد فواتير الدفعات من جديد؟', {n: ex.length}), go, 'توليد'); else go(); },
  invCtList: el => { S.invKey = null; S.invClient = null; S.invTab = 'all'; S.invFilter = 'all'; S.invProjK = null; S.invCt = el.dataset.id; setView('invoices'); },
  invSave: () => invSave(),
  invItemAdd: () => { invRead(); S.invDraft.doc.items.push({d: '', q: 1, p: 0}); renderInvoices(); icons(); const n = $$('#ivBox [data-iv$=".d"]').pop(); if (n) n.focus(); },
  invItemDel: el => { invRead(); S.invDraft.doc.items.splice(+el.dataset.i, 1); if (!S.invDraft.doc.items.length) S.invDraft.doc.items.push({d: '', q: 1, p: 0}); const y = window.scrollY; renderInvoices(); icons(); window.scrollTo(0, y); },
  invPdfMenu: () => { S.invPdf = !S.invPdf; const y = window.scrollY; renderInvoices(); icons(); window.scrollTo(0, y); },
  invPrint: async el => { const i = S.invs.find(x => x.id === S.invKey); if (!i) return; if (i.status === 'draft' && !(await invSave(true))) return; const j = S.invs.find(x => x.id === S.invKey), m = el.dataset.m;
    const AS = j.askonSig || {sign: brandImg('sign'), stamp: brandImg('stamp')}; if (m === 'askon' && !AS.sign) { toast('ارفع التوقيع والختم من قسم عروض الأسعار أولاً', 'err'); return; }
    S.invPdf = false; renderInvoices(); icons();
    invPrintPaper(IVA().render(invArgs(j), {mode: m, logo: ctLogo(), askon: AS, ack: j.ack}), 'print-iv', `AskON ${invNo(j) || tr('مسودة فاتورة')} ${invName(j)}${m === 'hand' ? ' — ' + tr('للتوقيع باليد') : ''}`); },
  invIssue: async () => { if (!(await invSave(true))) return; const i = S.invs.find(x => x.id === S.invKey); if (!i) return;
    if (!invName(i).trim()) { toast('اكتب اسم العميل أولاً', 'err'); return; } if (!(i.total > 0)) { toast('أضف بنداً بمبلغ قبل الإصدار', 'err'); return; }
    confirmBox('إصدار الفاتورة', tr('ستأخذ الفاتورة رقماً رسمياً بقيمة {v}، ولن يمكن تعديلها بعد الإصدار إلا بإعادتها إلى مسودة قبل تسجيل أي دفعة.', {v: money9(i.total, i.currency)}), async () => {
      if (await run(sb.from('invoices').update({status: 'issued', issue_date: i.issue || TODAY, updated_at: new Date().toISOString()}).eq('id', i.id))) { S.invDraft = null; toast('صدرت الفاتورة', 'ok'); await refresh(); } }, 'إصدار'); },
  invUnissue: () => confirmBox('إعادة إلى مسودة', 'سيُحرَّر رقم الفاتورة ويتوقف رابط العميل، ويمكنك تعديلها مجدداً.', async () => { if (await run(sb.from('invoices').update({status: 'draft', seq: null, token: null, ack: null, updated_at: new Date().toISOString()}).eq('id', S.invKey))) { S.invDraft = null; await refresh(); } }, 'إعادة'),
  invVoid: () => confirmBox('إلغاء الفاتورة', 'ستُلغى الفاتورة ويتوقف رابطها، وتبقى محفوظة في السجل برقمها.', async () => { if (await run(sb.from('invoices').update({status: 'void', token: null, updated_at: new Date().toISOString()}).eq('id', S.invKey))) { S.invDraft = null; await refresh(); } }, 'إلغاء'),
  invDelete: () => { const i = S.invs.find(x => x.id === S.invKey); confirmBox('حذف الفاتورة', 'ستُحذف الفاتورة نهائياً.', async () => { if (await run(sb.from('invoices').delete().eq('id', S.invKey))) { if (i && i.file) { try { await sb.storage.from('invoice-files').remove([i.file.path]); } catch (e) {} } S.invKey = null; S.invDraft = null; toast('تم الحذف'); await refresh(); } }, 'حذف'); },
  invLink: async () => { const i = S.invs.find(x => x.id === S.invKey); if (!i) return; const tok = [...crypto.getRandomValues(new Uint8Array(18))].map(b => b.toString(16).padStart(2, '0')).join(''), as = brandImg('sign') ? {sign: brandImg('sign'), stamp: brandImg('stamp')} : null;
    if (await run(sb.from('invoices').update({token: tok, askon_sig: as, updated_at: new Date().toISOString()}).eq('id', i.id))) { toast('الرابط جاهز — انسخه وأرسله للعميل', 'ok'); await refresh(); } },
  invUnlink: () => confirmBox('إيقاف الرابط', 'لن يتمكن العميل من فتح الفاتورة من الرابط الحالي.', async () => { if (await run(sb.from('invoices').update({token: null, updated_at: new Date().toISOString()}).eq('id', S.invKey))) await refresh(); }, 'إيقاف'),
  invFileUp: () => { const f = byId('ivFile'); if (!f) return; f.value = ''; f.onchange = async () => { const file = f.files[0]; if (!file) return; const i = S.invs.find(x => x.id === S.invKey); if (!i) return;
      const ext = (file.name.split('.').pop() || '').toLowerCase(), mime = {pdf: 'application/pdf', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp'}[ext];
      if (!mime || file.type && file.type !== mime) { toast('الملف يجب أن يكون PDF أو صورة (JPG / PNG / WEBP)', 'err'); return; } if (file.size > 15 * 1048576) { toast('حجم الملف أكبر من 15 ميغابايت', 'err'); return; }
      const path = `${i.id}/${Date.now()}.${ext}`; toast('جارٍ رفع الملف…');
      const up = await sb.storage.from('invoice-files').upload(path, file, {contentType: mime, upsert: false}); if (up.error) { toast('تعذّر رفع الملف', 'err'); return; }
      if (await run(sb.from('invoices').update({signed_file: {path, name: file.name.slice(0, 160), type: mime, size: file.size, at: new Date().toISOString()}, updated_at: new Date().toISOString()}).eq('id', i.id))) {
        if (i.file) { try { await sb.storage.from('invoice-files').remove([i.file.path]); } catch (e) {} } toast('رُفعت النسخة الموقّعة', 'ok'); await refresh(); } else { try { await sb.storage.from('invoice-files').remove([path]); } catch (e) {} } };
    f.click(); },
  invFileView: async () => { const i = S.invs.find(x => x.id === S.invKey); if (!i || !i.file) return; const w = window.open('', '_blank');
    const {data, error} = await sb.storage.from('invoice-files').createSignedUrl(i.file.path, 120); if (error || !data) { if (w) w.close(); toast('تعذّر فتح الملف', 'err'); return; } if (w) w.location = data.signedUrl; else location.href = data.signedUrl; },
  invFileDel: () => confirmBox('حذف النسخة الموقّعة', 'سيُحذف الملف المرفوع من الفاتورة.', async () => { const i = S.invs.find(x => x.id === S.invKey); if (!i || !i.file) return;
    if (await run(sb.from('invoices').update({signed_file: null, updated_at: new Date().toISOString()}).eq('id', i.id))) { try { await sb.storage.from('invoice-files').remove([i.file.path]); } catch (e) {} await refresh(); } }, 'حذف'),
  invPayOpen: () => { S.invPayOpen = true; S.invPayCur = null; S.invPayRate = null; S.invPayM = 'cash'; renderInvoices(); icons(); const f = $('.iv-pform'); if (f) f.scrollIntoView({block: 'center'}); },
  invPayCancel: () => { S.invPayOpen = false; renderInvoices(); icons(); },
  ivpMethod: el => { S.invPayM = el.dataset.m; $$('.iv-meth button').forEach(b => b.classList.toggle('on', b.dataset.m === S.invPayM)); const r = byId('ivpRef'), l = r && r.previousElementSibling; if (l) l.textContent = tr(S.invPayM === 'cash' ? 'اسم الدافع / ملاحظة (اختياري)' : 'رقم العملية / المرجع'); },
  invPaySave: async () => { const i = S.invs.find(x => x.id === S.invKey); if (!i) return; const err = byId('ivpErr'), fail = m => { err.textContent = tr(m); err.hidden = false; };
    const amt = r2(byId('ivpAmt').value), cur = byId('ivpCur').value, rEl = byId('ivpRate'), rate = rEl ? +rEl.value || 0 : 0, date = byId('ivpDate').value || TODAY;
    if (!(amt > 0)) return fail('اكتب مبلغ الدفعة');
    if (cur !== i.currency && !(rate > 0)) return fail('اكتب سعر الصرف لتحويل المبلغ إلى عملة الفاتورة');
    const inv = cur === i.currency ? amt : (i.currency === 'SYP' ? r2(amt * rate) : r2(amt / rate)), bal = invBal(i);
    if (inv > bal + 0.01) return fail(tr('المبلغ أكبر من الرصيد المتبقي ({v})', {v: money9(bal, i.currency)}));
    const d = await run(sb.from('invoice_payments').insert({invoice_id: i.id, amount: amt, currency: cur, rate: cur !== i.currency ? rate : null, amount_inv: inv, method: S.invPayM || 'cash', paid_on: date, ref: byId('ivpRef').value.trim().slice(0, 120) || null, note: byId('ivpNote').value.trim().slice(0, 500) || null}));
    if (!d) return; S.invPayOpen = false; await refresh(); const p = (S.invPays || []).find(x => x.id === safeId(d[0].id));
    toast(tr(inv >= bal - 0.005 ? 'سُجّلت الدفعة — الفاتورة مدفوعة بالكامل' : 'سُجّلت الدفعة'), 'ok', p ? {label: tr('طباعة الإيصال'), action: 'invRcLast'} : null); S.invRcLast = p ? p.id : null; },
  invRcLast: () => { if (S.invRcLast) INV_A.invRcPrint({dataset: {id: S.invRcLast, m: 'askon'}}); },
  invRcPrint: el => { const p = (S.invPays || []).find(x => x.id === el.dataset.id); if (!p) return; const i = S.invs.find(x => x.id === p.invId); if (!i) return;
    const upto = r2(invPays(i).filter(x => (x.date + String(x.seq).padStart(5, '0')) <= (p.date + String(p.seq).padStart(5, '0'))).reduce((a, x) => a + x.amountInv, 0));
    const AS = i.askonSig || {sign: brandImg('sign'), stamp: brandImg('stamp')}, m = AS.sign ? el.dataset.m : 'hand';
    invPrintPaper(IVA().receipt({no: rcNo(p), date: p.date, amount: p.amount, cur: p.cur, amountInv: p.amountInv, method: p.method, ref: p.ref, note: p.note}, {no: invNo(i), doc: i.doc, total: i.total, paidAfter: upto}, {logo: ctLogo(), askon: AS, mode: m}), 'print-iv', `AskON ${rcNo(p)} ${invName(i)}`); },
  invPayDel: el => confirmBox('حذف الدفعة', 'سيُحذف إيصال القبض وتعود القيمة إلى رصيد الفاتورة.', async () => { if (await run(sb.from('invoice_payments').delete().eq('id', el.dataset.id))) { toast('حُذفت الدفعة'); await refresh(); } }, 'حذف'),
  invStPrint: el => { const {list, cur} = stRows(S.invClient); if (!list.length) return; const AS = {sign: brandImg('sign'), stamp: brandImg('stamp')}, m = el.dataset.m === 'askon' && AS.sign ? 'askon' : 'hand', name = invName(list[0]);
    const cs = Object.keys(cur); if (!cs.length) { toast('لا توجد فواتير صادرة لطباعة الكشف', 'err'); return; }
    invPrintPaper(cs.map(c => IVA().statement({name, cur: c, rows: cur[c]}, {logo: ctLogo(), askon: AS, mode: m, today: TODAY})).join(''), 'print-iv', `AskON ${tr('كشف حساب')} ${name} ${TODAY}`); }
};
function qRead() {
  const d = S.qDraft; if (!d) return;
  $$('#quotesBox [data-q]').forEach(el => { const k = el.dataset.q; d[k] = k === 'discount' ? Math.max(0, +el.value || 0) : el.value; });
  $$('#quotesBox [data-qd]').forEach(el => { const k = el.dataset.qd; let v = el.type === 'checkbox' ? el.checked : el.value;
    if (k === 'rate' || /\.pct$/.test(k)) v = Math.max(0, +v || 0);
    if (k === 'intro') { const nm = (d.toName || '').trim() || (d.clientId && (S.clients.find(x => x.id === d.clientId) || {}).name) || ''; d.doc.intro = v.trim() === qpIntro(nm).trim() ? null : v; return; }
    qpSet(d.doc, k, v); });
  $$('#qDoc [data-qi]').forEach(el => { const it = d.items[+el.dataset.qi]; if (!it) return; const k = el.dataset.k; it[k] = k === 'd' ? el.value.slice(0, 300) : Math.max(0, +el.value || 0); });
}
async function qSave(quiet) {
  qRead(); const d = S.qDraft; if (!d) return false;
  if (!d.title.trim()) { toast('اكتب عنوان العرض', 'err'); return false; }
  const nm = (d.toName || '').trim(), mc = nm && S.clients.find(x => x.name.trim().toLowerCase() === nm.toLowerCase());
  d.clientId = mc ? mc.id : '';
  const row = {client_id: d.clientId || null, to_name: nm.slice(0, 160) || null, to_contact: (d.toContact || '').trim().slice(0, 300) || null, title: d.title.trim().slice(0, 160), items: d.items.filter(x => x.d.trim() || x.p), currency: d.currency, discount: d.discount, valid_until: d.validUntil || null, notes: d.notes.trim() || null, updated_at: new Date().toISOString()};
  if (S.qDocCol !== false) { const dc = qDocClean(d.doc); if (d.doc.intro === null) delete dc.intro; row.doc = dc; }
  const ok = await run(sb.from('quotes').update(row).eq('id', d.id)); if (!ok) return false;
  if (!quiet) toast('تم الحفظ', 'ok'); await refresh(); return true;
}
async function qAccept() {
  if (!(await qSave(true))) return; const q = S.quotes.find(x => x.id === S.quoteKey); if (!q) return; let c = q.clientId && S.clients.find(x => x.id === q.clientId);
  if (!c && !q.toName.trim()) { toast('اكتب اسم العميل في العرض أولاً', 'err'); return; }
  confirmBox('وافق العميل', tr(c ? 'سيُنشأ مشروع «{t}» تحت «{c}» بقيمة {m}، وسيُضاف سطر إلى الملف المالي.' : 'سيُنشأ عميل جديد «{c}» ومشروع «{t}» ضمنه بقيمة {m}، وسيُضاف سطر إلى الملف المالي.', {t: q.title, c: c ? c.name : q.toName, m: money9(qTotal(q), q.currency)}), async () => {
    if (!c) { const nc = await run(sb.from('clients').insert({name: q.toName.trim().slice(0, 120), contact: q.toContact || null, created_by: S.me, ...(S.v7 ? {owner_id: S.me} : {})})); if (!nc) return; c = {id: nc[0].id, name: nc[0].name}; await run(sb.from('quotes').update({client_id: c.id}).eq('id', q.id)); }
    const desc = q.items.map(x => `• ${x.d}${x.q > 1 ? ' ×' + x.q : ''}`).join('\n').slice(0, 2000);
    const d = await run(sb.from('projects').insert({name: q.title.slice(0, 120), client_id: c.id, status: 'active', description: desc, lead_id: S.me, proposed_by: S.me, approved_by: S.me, approved_at: new Date().toISOString()})); if (!d) return;
    await run(sb.from('quotes').update({status: 'accepted', project_id: d[0].id, updated_at: new Date().toISOString()}).eq('id', q.id));
    let fin = '';
    if (q.currency === 'USD' && window.AskonFinance && window.AskonFinance.canWrite && window.AskonFinance.canWrite()) {
      try { const r = await window.AskonFinance.addProject({name: q.title, client: c.name, contract: qTotal(q), service: q.items[0] ? q.items[0].d.slice(0, 60) : ''}); fin = r && r.code ? ' · ' + r.code : ''; } catch (e) { toast('أُنشئ المشروع، لكن لم يُضف إلى الملف المالي — أضفه من قسم المالية', 'err'); }
    }
    toast(tr('تحوّل إلى مشروع{f}', {f: fin}), 'ok'); S.quoteKey = null; S.qDraft = null; S.projKey = d[0].id; S.clientKey = c.id; await refresh(); setView('projects');
  }, 'إنشاء المشروع');
}
function clientArchiveTab(c, ps) {
  const shf = S.shoots.filter(sh => ps.some(p => p.id === sh.projectId) && sh.files.where).sort((a, b) => b.date.localeCompare(a.date));
  const shHtml = shf.length ? `<section class="card9" style="margin-top:14px"><div class="sec-h"><h2>${esc(tr('ملفات التصوير الخام'))}</h2><span class="muted small">${esc(tr('من أيام التصوير'))}</span></div>${shf.map(sh => `<button type="button" class="row9" data-action="openShoot" data-id="${esc(sh.id)}">${date9(sh.date)}<span class="r-main"><b>${esc(sh.title)}</b><small><i data-lucide="hard-drive"></i> ${esc(sh.files.where)}${sh.files.size ? ' · ' + esc(sh.files.size) : ''}</small></span>${sh.files.ready ? `<span class="pill9 pos">${esc(tr('سُلّمت للمونتاج'))}</span>` : ''}</button>`).join('')}</section>` : '';
  const q = (S.archQ || '').trim().toLowerCase();
  const list = S.rAssets.filter(a => a.status === 'approved' && ps.some(p => p.id === a.projectId)).map(a => ({a, p: projById(a.projectId), v: rvLatest(a.id), l: S.rLinks.find(k => k.assetId === a.id && k.approvedAt)}))
    .filter(x => !q || (x.a.title + ' ' + (x.p ? x.p.name : '') + ' ' + x.a.rawLoc).toLowerCase().includes(q))
    .sort((x, y) => ((y.l && y.l.approvedAt) || '').localeCompare((x.l && x.l.approvedAt) || ''));
  return `<section class="card9"><div class="sec-h"><h2>${esc(tr('التسليمات النهائية'))}</h2><span class="muted small">${esc(tr('كل فيديو وافق عليه العميل'))}</span><span class="grow"></span>
    <label class="cl-search sm"><i data-lucide="search"></i><span class="sr">${esc(tr('بحث'))}</span><input type="search" id="archQ" value="${esc(S.archQ || '')}" placeholder="${esc(tr('ابحث في الأرشيف…'))}"></label></div>
    ${list.length ? list.map(({a, p, v, l}) => `<div class="row9 arch-row"><button type="button" class="dl-th ${v ? '' : 'empty'}" data-action="openReview" data-id="${esc(a.id)}" aria-label="${esc(a.title)}"><i data-lucide="${v ? 'play' : 'film'}"></i></button>
      <span class="r-main"><b>${esc(a.title)}</b><small>${esc([p ? p.name : '', v ? 'V' + v.n : '', l ? tr('وافق {d}', {d: fmtDate(l.approvedAt.slice(0, 10))}) : ''].filter(Boolean).join(' · '))}</small></span>
      <label class="arch-raw"><i data-lucide="hard-drive"></i><span class="sr">${esc(tr('مكان المادة الخام'))}</span><input class="input sm" data-change="rawLoc" data-id="${esc(a.id)}" value="${esc(a.rawLoc)}" maxlength="300" placeholder="${esc(tr('مكان المواد الخام؟ هارد 2 / مجلد…'))}"></label></div>`).join('')
      : `<div class="vw-empty">${esc(tr(q ? 'لا توجد نتائج' : 'لا توجد تسليمات معتمدة لهذا العميل بعد'))}</div>`}</section>` + shHtml;
}
function paymentsCard(p) {
  return `<section class="pj-card pay-card"><div class="sec-h"><h2>${esc(tr('الدفعات'))}</h2><span class="lock-tag"><i data-lucide="lock"></i>${esc(tr('للمدير فقط'))}</span></div>
    <div class="pay-grid"><div class="pay-n" id="payFin"><span>${esc(tr('العقد · المحصّل · الباقي'))}</span><b class="ltr">…</b></div>
      <label class="pay-f"><span>${esc(tr('الدفعة القادمة'))}</span><input type="date" class="input sm ltr" data-change="payDue" data-id="${esc(p.id)}" value="${esc(p.payDue)}"></label>
      <label class="pay-f wide"><span>${esc(tr('ملاحظة'))}</span><input class="input sm" data-change="payNote" data-id="${esc(p.id)}" value="${esc(p.payNote)}" maxlength="300" placeholder="${esc(tr('مثال: 50% عند التسليم'))}"></label>
      ${p.payDue ? `<button type="button" class="btn btn-ghost sm" data-action="payRemind" data-id="${esc(p.id)}"><i data-lucide="bell-plus"></i>${esc(tr('ذكّرني بالمطالبة'))}</button>` : ''}</div></section>`;
}
async function fillPayFin(p) {
  const el = byId('payFin'); if (!el) return; const f = window.AskonFinance && window.AskonFinance.peek ? await window.AskonFinance.peek() : null, b = el && el.querySelector('b'); if (!b) return;
  const norm = x => String(x || '').trim().toLowerCase(), fp = f && f.projects.find(x => norm(x.name) === norm(p.name));
  b.textContent = fp ? `${f.money(fp.contract)} · ${f.money(fp.collected)} · ${f.money(Math.max(0, (+fp.contract || 0) - (+fp.collected || 0)))}` : tr('غير مسجّل في الملف المالي');
}

/* ---------- بحث شامل ---------- */
function renderSearch() {
  const pop = byId('searchPop'), q = byId('taskSearchInput').value.trim().toLowerCase();
  if (!q) { pop.hidden = true; return; }
  const ts = S.tasks.filter(t => (t.title + ' ' + projName(t) + ' ' + t.descText + ' ' + t.tags.join(' ') + ' ' + t.location).toLowerCase().includes(q)).slice(0, 7);
  const ps = S.projects.filter(p => (p.name + ' ' + p.client).toLowerCase().includes(q)).slice(0, 4);
  const cs = (S.clients || []).filter(c => (c.name + ' ' + c.contact).toLowerCase().includes(q)).slice(0, 3);
  const shs = (S.shoots || []).filter(x => (x.title + ' ' + x.location).toLowerCase().includes(q)).slice(0, 3), cis = (S.content || []).filter(ci => ci.title.toLowerCase().includes(q)).slice(0, 3);
  const ivs = isAdmin() ? (S.invs || []).filter(i => (invNo(i) + ' ' + invName(i) + ' ' + i.doc.project).toLowerCase().includes(q)).slice(0, 4) : [];
  const ns = S.notes.filter(n => n.title.toLowerCase().includes(q)).slice(0, 4);
  const ms = S.team.filter(m => m.name.toLowerCase().includes(q)).slice(0, 3);
  const sec = (h, items) => items ? `<div class="sp-h">${esc(tr(h))}</div>${items}` : '';
  const html = sec('بنود', ts.map(t => `<button type="button" class="sp-i" data-action="openTask" data-id="${esc(t.id)}"><i class="sp-dot" style="background:${esc(itemColor(t))}"></i><b>${esc(t.title)}</b><small>${esc([projName(t), t.dueDate ? fmtDate(t.dueDate) : ''].filter(Boolean).join(' · '))}</small></button>`).join(''))
    + sec('تصوير', shs.map(x => `<button type="button" class="sp-i" data-action="openShoot" data-id="${esc(x.id)}"><i data-lucide="clapperboard"></i><b>${esc(x.title)}</b><small>${esc(fmtDate(x.date))}</small></button>`).join(''))
    + sec('محتوى', cis.map(ci => `<button type="button" class="sp-i" data-action="editContent" data-id="${esc(ci.id)}"><i data-lucide="layout-grid"></i><b>${esc(ci.title)}</b><small>${esc(fmtDate(ci.date))}</small></button>`).join(''))
    + sec('عملاء', cs.map(c => `<button type="button" class="sp-i" data-action="openClient" data-id="${esc(c.id)}"><i data-lucide="building-2"></i><b>${esc(c.name)}</b><small>${esc(c.sector || c.contact)}</small></button>`).join(''))
    + sec('مشاريع', ps.map(p => `<button type="button" class="sp-i" data-action="openProject" data-key="${esc(p.id)}"><i data-lucide="film"></i><b>${esc(p.name)}</b><small>${esc(p.client)}</small></button>`).join(''))
    + sec('فواتير', ivs.map(i => `<button type="button" class="sp-i" data-action="invOpen" data-id="${esc(i.id)}"><i data-lucide="receipt-text"></i><b>${esc(invNo(i) || tr('مسودة'))} — ${esc(invName(i))}</b><small>${esc(money9(i.total, i.currency))}</small></button>`).join(''))
    + sec('أفكار', ns.map(n => `<button type="button" class="sp-i" data-action="openIdea" data-id="${esc(n.id)}"><i data-lucide="lightbulb"></i><b>${esc(n.title)}</b></button>`).join(''))
    + sec('أشخاص', ms.map(m => `<button type="button" class="sp-i" data-action="agendaOf" data-id="${esc(m.id)}">${avatar(m.name, m.id)}<b>${esc(m.name)}</b><small>${esc(m.role)}</small></button>`).join(''));
  pop.innerHTML = html || `<div class="sp-empty">${esc(tr('لا توجد نتائج'))}</div>`; pop.hidden = false; icons();
}

/* ---------- صف بند (الأجندة والمشاريع) ---------- */
function itemRow(t, opts = {}) {
  const as = assigneesOf(t), p = projName(t), done = t.status === 'completed';
  const when = opts.time === false ? '' : `<span class="ir-when ltr">${t.allDay ? `<em>${esc(tr('طول اليوم'))}</em>` : t.dueTime ? esc(t.dueTime) : `<em>${esc(tr('بأي وقت'))}</em>`}</span>`;
  const sub = [opts.noProject ? '' : p, t.location, opts.showDue && t.dueDate ? fmtDate(t.dueDate) : '', as.length && !(as.length === 1 && as[0].id === S.me) ? as.map(a => a.name).join('، ') : ''].filter(Boolean);
  const cc = (S.cCount && S.cCount.get(t.id)) || 0;
  return `<div class="ir ${done ? 'done' : ''} ${isLate(t) ? 'late' : ''} ${opts.time === false ? 'no-when' : ''}" style="--ic:${esc(itemColor(t))}">
    ${when}<i class="ir-bar" aria-hidden="true"></i>
    <button type="button" class="ir-chk" data-action="toggleDone" data-id="${esc(t.id)}" aria-pressed="${done}" aria-label="${esc(tr(done ? 'إعادة فتحها' : 'منجزة'))}"><i data-lucide="check"></i></button>
    <button type="button" class="ir-main" data-action="openTask" data-id="${esc(t.id)}"><b>${esc(t.title)}</b>${sub.length ? `<small>${esc(sub.join(' · '))}</small>` : ''}</button>
    <span class="ir-tags">${tagChips(t.tags.slice(0, 2))}${t.priority === 'urgent' ? `<span class="tg hot">${esc(tr('عاجل'))}</span>` : ''}${cc ? `<span class="mi"><i data-lucide="message-circle"></i>${cc}</span>` : ''}</span>
  </div>`;
}
async function toggleDone(id) {
  const t = S.tasks.find(x => x.id === id); if (!t) return;
  const status = t.status === 'completed' ? 'in_progress' : 'completed';
  t.status = status; renderCurrent(); icons();
  if (await run(sb.from('tasks').update({status}).eq('id', id))) await logAct({task: id, kind: 'status', detail: status, targets: t.assigneeIds});
  await refresh();
}

function isoWeek(ds) { const d = new Date(ds + 'T00:00:00'); d.setDate(d.getDate() + 4 - (d.getDay() || 7)); const y = new Date(d.getFullYear(), 0, 1); return pad(Math.ceil(((d - y) / 864e5 + 1) / 7)); }
function startItem(id) { moveStatus(id, 'in_progress'); }

/* ---------- الأجندة ---------- */
function renderAgenda() {
  const box = byId('agendaBox'); if (!box || !S.me) return;
  const who = S.agWho, ws = weekStart(S.agWeek), days = [...Array(7)].map((_, i) => addDays(ws, i));
  const person = who === 'me' ? S.me : who === 'all' ? null : who;
  const pool = S.tasks.filter(t => (person ? isMine(t, person) : true) && (!S.agTag || t.tags.includes(S.agTag)));
  const pm = person && person !== S.me ? mem(person) : null;
  const dayBlocks = days.map(d => {
    const items = pool.filter(t => onDay(t, d)).sort(byTime);
    const shs = (S.shoots || []).filter(x => x.date === d && (!person || x.crew.includes(person))), cts = (S.content || []).filter(ci => ci.date === d && (!person || ci.ownerId === person) && !S.agTag);
    if (!items.length && !shs.length && !cts.length && d !== TODAY) return '';
    return `<section class="ag-day ${d === TODAY ? 'today' : ''}" aria-label="${esc(dayName(d))}">
      <h3><b class="ltr">${dayNum(d)}</b>${esc(dayName(d))}${d === TODAY ? ` · ${esc(tr('اليوم'))}` : ''}<span class="grow"></span><button type="button" class="icon-btn sm" data-action="addOnDay" data-d="${d}" aria-label="${esc(tr('أضف إلى هذا اليوم'))}"><i data-lucide="plus"></i></button></h3>
      ${shs.map(x => `<button type="button" class="ag-x ag-shoot" data-action="openShoot" data-id="${esc(x.id)}"><span class="ag-xt ltr">${esc(x.call || '')}</span><i data-lucide="clapperboard"></i><span class="r-main"><b>${esc(x.title)}</b><small>${esc([tr('تصوير'), x.location].filter(Boolean).join(' · '))}</small></span></button>`).join('')}
      ${items.length ? items.map(t => itemRow(t, {})).join('') : (shs.length || cts.length ? '' : `<div class="vw-empty">${esc(tr('لا توجد مهام اليوم'))}</div>`)}
      ${cts.map(ci => { const c = S.clients.find(x => x.id === ci.clientId); return `<button type="button" class="ag-x st-${ci.status}" data-action="editContent" data-id="${esc(ci.id)}"><span class="ag-xt"></span><i data-lucide="${PLATFORMS[ci.platform][1]}"></i><span class="r-main"><b>${esc(ci.title)}</b><small>${esc([tr('نشر'), c ? c.name : '', tr(CSTATUS[ci.status][0])].filter(Boolean).join(' · '))}</small></span></button>`; }).join('')}</section>`;
  }).join('');
  const undated = pool.filter(t => !t.dueDate && !t.startDate && isOpen(t)).slice(0, 30);
  const range = `${fmtDate(ws)} – ${fmtDate(addDays(ws, 6))}`;
  /* روزنامة الشهر */
  const md = new Date(ws + 'T00:00:00'), y = md.getFullYear(), mo = md.getMonth(), dim = new Date(y, mo + 1, 0).getDate();
  let cal = [0, 1, 2, 3, 4, 5, 6].map(i => `<span class="mc-dow">${esc(new Date(2023, 0, 1 + i).toLocaleDateString(loc(), {weekday: 'narrow'}))}</span>`).join('');
  for (let i = 0; i < new Date(y, mo, 1).getDay(); i++) cal += '<span></span>';
  for (let d = 1; d <= dim; d++) { const ds = `${y}-${pad(mo + 1)}-${pad(d)}`, n = pool.filter(t => onDay(t, ds) && isOpen(t)).length;
    cal += `<button type="button" class="mc-d ${ds === TODAY ? 'today' : ''} ${days.includes(ds) ? 'wk' : ''} ${n ? 'has' : ''}" data-action="goDay" data-d="${ds}" aria-label="${esc(ds)}">${d}</button>`; }
  const tagCount = n => S.tasks.filter(t => t.tags.includes(n) && isOpen(t)).length;
  box.innerHTML = `
  ${level('agenda') === 'edit' ? quickBox('agenda') : ''}
  <div class="ag-wrap">
    <div class="ag-main">
      <div class="ag-head">
        <h1>${esc(pm ? tr('أجندة {n}', {n: pm.name}) : who === 'all' ? tr('أجندة الفريق') : tr('أجندتي'))}</h1>
        <span class="muted ltr">${esc(range)}</span><span class="grow"></span>
        <div class="seg" role="group" aria-label="${esc(tr('أجندة من'))}">
          <button type="button" class="${who === 'me' ? 'on' : ''}" data-action="agWho" data-w="me">${esc(tr('أنا'))}</button>
          <button type="button" class="${who === 'all' ? 'on' : ''}" data-action="agWho" data-w="all">${esc(tr('كل الفريق'))}</button>
        </div>
        <select class="input sm" data-change="agPerson" aria-label="${esc(tr('أجندة شخص'))}"><option value="">${esc(tr('شخص معيّن…'))}</option>${S.team.filter(x => x.id !== S.me && x.active).map(x => `<option value="${esc(x.id)}" ${who === x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select>
        <div class="seg"><button type="button" data-action="agWeek" data-d="-1" aria-label="${esc(tr('الأسبوع الماضي'))}"><i data-lucide="chevron-right" class="flip"></i></button><button type="button" class="${S.agWeek === 0 ? 'on' : ''}" data-action="agWeek" data-d="0">${esc(tr('هذا الأسبوع'))}</button><button type="button" data-action="agWeek" data-d="1" aria-label="${esc(tr('الأسبوع القادم'))}"><i data-lucide="chevron-left" class="flip"></i></button></div>
      </div>
      ${S.agTag ? `<div class="ag-filter">${esc(tr('مصفّى على'))} ${tagChips([S.agTag])}<button type="button" class="link" data-action="agTag" data-t="">${esc(tr('إزالة الفلتر'))}</button></div>` : ''}
      ${dayBlocks || `<div class="vw-empty big">${esc(tr('لا يوجد شيء هذا الأسبوع'))}</div>`}
      ${undated.length ? `<section class="ag-day undated"><h3>${esc(tr('بلا موعد'))}<em>${undated.length}</em></h3>${undated.map(t => itemRow(t, {time: false})).join('')}</section>` : ''}
    </div>
    <aside class="ag-side">
      <section class="panel5"><div class="sec-h"><h2>${esc(tr('الوسوم'))}</h2>${S.v5 ? `<button type="button" class="link" data-action="newTag"><i data-lucide="plus"></i>${esc(tr('وسم جديد'))}</button>` : ''}</div>
        <p class="muted small">${esc(tr('يمكن لأي عضو إنشاء وسم بلون خاص، والنقر على الوسم يصفّي الأجندة حسبه.'))}</p>
        <div class="tg-list">${S.tags.length ? S.tags.map(g => `<button type="button" class="tg ${S.agTag === g.name ? 'on' : ''}" style="--tg:${esc(g.color)}" data-action="agTag" data-t="${esc(g.name)}">#${esc(g.name)}<em>${tagCount(g.name) || ''}</em></button>`).join('') : `<span class="muted small">${esc(tr(S.v5 ? 'لا توجد وسوم بعد. اكتب #وسم في أي مهمة ليُنشأ تلقائياً.' : 'الوسوم متاحة بعد تحديث قاعدة البيانات.'))}</span>`}</div>
      </section>
      <section class="panel5"><div class="sec-h"><h2>${esc(new Date(y, mo, 1).toLocaleDateString(loc(), {month: 'long', year: 'numeric'}))}</h2></div><div class="mcal">${cal}</div></section>
    </aside>
  </div>`;
}

/* ---------- العملاء والمشاريع (v7): العميل أولاً، بعدين المشروع. بدون قوالب ولا مراحل ---------- */
const PSTATUS = {proposed: ['مقترح', 'gold'], active: ['جارٍ', 'blue'], delivered: ['مسلّم', 'pos'], done: ['منتهي', ''], rejected: ['مرفوض', 'hot']};
const curProject = () => S.projKey ? S.projects.find(p => p.id === S.projKey) || null : null;
const clientOf = p => S.clients.find(c => c.id === p.clientId) || null;
const projectsOf = c => S.projects.filter(p => p.clientId === c.id && p.status !== 'rejected');
const tasksOf = p => S.tasks.filter(t => t.projectId === p.id);
const canEditProj = () => isAdmin() || level('projects') === 'edit';
const canEditThis = p => isAdmin() || (level('projects') === 'edit' && p.status !== 'proposed') || (p.status === 'proposed' && p.proposedBy === S.me);
const sinceText = iso => iso ? new Date(iso).toLocaleDateString(loc(), {month: 'long', year: 'numeric'}) : '';
const leftText = d => d === 0 ? tr('اليوم') : d === 1 ? tr('غداً') : d > 0 ? tr('متبقٍ {n} يوم', {n: d}) : tr('متأخر {n} يوم', {n: -d});
/* حالة التسليم: [النص، اللون، المفتاح] — بتتغيّر لحالها من غرفة المونتاج */
function dlvState(a) {
  const v = rvLatest(a.id), oc = rvOpenClient(a.id), up = rvVersionsOf(a.id).some(x => x.state === 'uploading');
  if (a.status === 'approved') return [tr('وافق العميل ✓'), 'pos', 'ok'];
  if (oc) return [tr('{n} ملاحظات العميل', {n: oc}), 'gold', 'notes'];
  if (!v) return [tr(up ? 'جارٍ الرفع…' : 'لم يبدأ بعد'), '', 'none'];
  if (a.status === 'client') return [tr('لدى العميل'), 'blue', 'client'];
  if (a.status === 'changes') return [tr('تتضمن تعديلات'), 'hot', 'changes'];
  return [tr('مراجعة داخلية'), 'gold', 'internal'];
}
function projTeam(p) {
  const out = [], add = (id, role) => { const m = mem(id); if (!m) return; const ex = out.find(x => x.m.id === id); if (ex) { if (!ex.role && role) ex.role = role; return; } out.push({m, role: role || ''}); };
  if (p.leadId) add(p.leadId, tr('مسؤول المشروع'));
  p.team.forEach(x => add(x.id, x.role));
  rvAssetsOf(p.id).forEach(a => a.ownerId && add(a.ownerId, ''));
  tasksOf(p).filter(isOpen).forEach(t => t.assigneeIds.forEach(id => add(id, '')));
  return out;
}
function pStats(p) {
  const as = rvAssetsOf(p.id), ts = tasksOf(p), ok = as.filter(a => a.status === 'approved').length;
  const notes = as.reduce((n, a) => n + rvOpenClient(a.id), 0), blocked = ts.filter(t => t.blocked && isOpen(t)), late = ts.filter(isLate).length;
  const ms = p.milestones.filter(m => !m.done && m.date).sort((a, b) => a.date.localeCompare(b.date))[0] || null;
  const left = p.deadline ? dayDiff(TODAY, p.deadline) : null, tDone = ts.filter(t => !isOpen(t)).length;
  const pct = as.length ? Math.round(ok / as.length * 100) : ts.length ? Math.round(tDone / ts.length * 100) : 0;
  const risk = p.status === 'active' && (late > 0 || blocked.length > 0 || (left !== null && left <= 3 && pct < 70));
  return {as, ts, ok, notes, blocked, late, ms, left, pct, risk, waiting: as.filter(a => a.status === 'client').length};
}
function projPill(p, x) {
  if (p.status !== 'active') return `<span class="tg ${PSTATUS[p.status][1]}">${esc(tr(PSTATUS[p.status][0]))}</span>`;
  if (x.risk) return `<span class="tg hot">${esc(tr('في خطر'))}</span>`;
  if (x.notes) return `<span class="tg gold">${esc(tr('ملاحظات العميل'))}</span>`;
  if (x.waiting) return `<span class="tg blue">${esc(tr('لدى العميل'))}</span>`;
  return `<span class="tg pos">${esc(tr('قيد السير'))}</span>`;
}

function renderProjects() {
  const box = byId('projBox'); if (!box || !S.me) return;
  if (S.projKey) { const p = curProject(); if (p) { renderProjectPage(p); return; } S.projKey = null; }
  if (S.clientKey) { const c = S.clients.find(x => x.id === S.clientKey); if (c) { renderClientPage(c); return; } S.clientKey = null; }
  renderClientList();
}

/* ---------- قائمة العملاء ---------- */
function renderClientList() {
  const box = byId('projBox'), q = (S.cliQ || '').trim().toLowerCase();
  const rows = S.clients.filter(c => !q || [c.name, c.sector, c.contact].join(' ').toLowerCase().includes(q) || projectsOf(c).some(p => p.name.toLowerCase().includes(q)))
    .map(c => { const ps = projectsOf(c), st = ps.map(p => pStats(p));
      return {c, ps, act: ps.filter(p => p.status === 'active'), del: ps.filter(p => p.status === 'delivered'), done: ps.filter(p => p.status === 'done'), prop: ps.filter(p => p.status === 'proposed'),
        need: st.reduce((n, x) => n + x.notes + x.blocked.length, 0), risk: st.some(x => x.risk),
        next: ps.filter(p => p.status === 'active' && p.deadline).sort((a, b) => a.deadline.localeCompare(b.deadline))[0] || null}; })
    .sort((a, b) => Number(b.need > 0) - Number(a.need > 0) || b.act.length - a.act.length || Number(a.c.internal) - Number(b.c.internal) || a.c.name.localeCompare(b.c.name, 'ar'));
  const props = S.projects.filter(p => p.status === 'proposed' && (isAdmin() || p.proposedBy === S.me));
  box.innerHTML = `
  <div class="cl-top"><div><div class="kick ltr">CLIENTS</div><h1>${esc(tr('العملاء'))}</h1><p class="muted">${esc(tr('{n} عملاء · {m} مشاريع جارية', {n: S.clients.length, m: S.projects.filter(p => p.status === 'active').length}))}</p></div>
    <span class="grow"></span>
    <label class="cl-search"><i data-lucide="search"></i><span class="sr">${esc(tr('بحث'))}</span><input type="search" id="cliQ" value="${esc(S.cliQ || '')}" placeholder="${esc(tr('ابحث عن عميل أو مشروع…'))}"></label>
    ${canEditProj() ? `<button type="button" class="btn btn-ghost" data-action="newClient"><i data-lucide="building-2"></i><span>${esc(tr('عميل جديد'))}</span></button>` : ''}
    <button type="button" class="btn btn-rec" data-action="newProject"><span class="rb" aria-hidden="true"></span><span>${esc(tr(isAdmin() ? 'مشروع جديد' : 'اقترح مشروع'))}</span></button></div>
  ${!S.v7 ? `<div class="notice">${esc(tr('تعمل صفحات العملاء الجديدة بعد تحديث قاعدة البيانات (ملف supabase/2026-12-12f-client-first.sql).'))}</div>` : ''}
  ${props.length ? `<section class="cl-props"><div class="sec-h"><h2><i data-lucide="hourglass"></i> ${esc(tr(isAdmin() ? 'مشاريع مقترحة بانتظار موافقتك' : 'اقتراحاتك'))}</h2></div>
    ${props.map(p => { const by = mem(p.proposedBy); return `<div class="cl-prop"><button type="button" class="link" data-action="openProject" data-key="${esc(p.id)}"><b>${esc(p.name)}</b></button><small>${esc([p.client, by ? tr('اقترحه {n}', {n: by.name}) : ''].filter(Boolean).join(' · '))}</small><span class="grow"></span>${isAdmin() ? `<button type="button" class="btn btn-pos sm" data-action="approveProject" data-id="${esc(p.id)}">${esc(tr('وافق'))}</button><button type="button" class="btn btn-ghost sm" data-action="rejectProject" data-id="${esc(p.id)}">${esc(tr('رفض'))}</button>` : `<span class="tg gold">${esc(tr('بانتظار المدير'))}</span>`}</div>`; }).join('')}</section>` : ''}
  <div class="cl-grid">${rows.length ? rows.map(clientCard).join('') : `<div class="vw-empty big">${esc(tr(q ? 'لا توجد نتائج' : 'لا يوجد عملاء بعد. ابدأ بـ«عميل جديد».'))}</div>`}</div>`;
}
function clientCard(r) {
  const c = r.c, own = mem(c.ownerId);
  return `<button type="button" class="cl-card ${r.need ? 'need' : ''}" data-action="openClient" data-id="${esc(c.id)}">
    <span class="cl-h"><span class="cl-logo av-${avIdx(c.id)}">${esc(initial(c.name))}</span><span class="cl-n"><b>${esc(c.name)}</b><small>${esc([c.internal ? tr('عمل داخلي') : c.sector, own ? tr('مع {n}', {n: own.name}) : ''].filter(Boolean).join(' · ') || '—')}</small></span>${r.need ? `<span class="cl-need">${esc(tr('{n} تحتاج متابعة', {n: r.need}))}</span>` : ''}</span>
    <span class="cl-nums"><span><b class="ltr">${r.act.length}</b>${esc(tr('جارية'))}</span><span><b class="ltr">${r.del.length}</b>${esc(tr('مسلّمة'))}</span><span><b class="ltr">${r.done.length}</b>${esc(tr('منتهية'))}</span>${r.prop.length ? `<span class="c-gold"><b class="ltr">${r.prop.length}</b>${esc(tr('مقترحة'))}</span>` : ''}</span>
    <span class="cl-f">${r.next ? `<i data-lucide="flag"></i>${esc(tr('أقرب تسليم: {d}', {d: fmtDate(r.next.deadline)}))} <em>${esc(r.next.name)}</em>` : `<span class="muted">${esc(r.act.length ? tr('لا توجد مواعيد تسليم') : tr('لا توجد أعمال حالياً'))}</span>`}${r.risk ? `<span class="grow"></span><span class="c-err">${esc(tr('في خطر'))}</span>` : ''}</span>
  </button>`;
}

/* ---------- صفحة العميل ---------- */
function renderClientPage(c) {
  const box = byId('projBox'), ps = projectsOf(c), own = mem(c.ownerId), canE = canEditProj();
  const st = new Map(ps.map(p => [p.id, pStats(p)]));
  const act = ps.filter(p => p.status === 'active').sort((a, b) => Number(st.get(b.id).risk) - Number(st.get(a.id).risk) || (a.deadline || '9').localeCompare(b.deadline || '9'));
  const del = ps.filter(p => p.status === 'delivered'), done = ps.filter(p => p.status === 'done').sort((a, b) => (b.deadline || b.createdAt).localeCompare(a.deadline || a.createdAt)), prop = ps.filter(p => p.status === 'proposed');
  /* شو ناطر منّا هلأ */
  const need = [];
  ps.forEach(p => { rvAssetsOf(p.id).forEach(a => { const n = rvOpenClient(a.id); if (n) need.push({k: 'notes', html: `<span class="tg gold">${esc(tr('{n} ملاحظات', {n}))}</span><span class="nd-t">${esc(tr('ملاحظات العميل على «{a}»', {a: a.title}))} <small>${esc(p.name)}</small></span>`, act: `data-action="openReview" data-id="${esc(a.id)}"`}); }); });
  ps.forEach(p => tasksOf(p).filter(t => t.blocked && isOpen(t)).forEach(t => need.push({k: 'blocked', html: `<span class="tg hot">${esc(tr('متوقفة'))}</span><span class="nd-t">${esc(t.title)} <small>${esc(p.name)}</small></span>`, act: `data-action="openTask" data-id="${esc(t.id)}"`})));
  act.forEach(p => { const x = st.get(p.id); if (p.deadline && x.left !== null && x.left <= 3) need.push({k: 'due', html: `<span class="tg ${x.left < 0 ? 'hot' : 'blue'}">${esc(tr('تسليم'))}</span><span class="nd-t">${esc(tr('«{p}» — التسليم النهائي {d}', {p: p.name, d: leftText(x.left)}))}</span>`, act: `data-action="openProject" data-key="${esc(p.id)}"`});
    p.milestones.filter(m => !m.done && m.date && dayDiff(TODAY, m.date) <= 2).forEach(m => need.push({k: 'ms', html: `<span class="tg blue">${esc(tr('موعد'))}</span><span class="nd-t">${esc(m.label)} · ${esc(leftText(dayDiff(TODAY, m.date)))} <small>${esc(p.name)}</small></span>`, act: `data-action="openProject" data-key="${esc(p.id)}"`})); });
  if (isAdmin()) ps.filter(p => p.payDue && dayDiff(TODAY, p.payDue) <= 3 && ['active', 'delivered'].includes(p.status)).forEach(p => need.push({k: 'pay', html: `<span class="tg gold">${esc(tr('دفعة'))}</span><span class="nd-t">${esc(tr('«{p}» — {d}', {p: p.name, d: leftText(dayDiff(TODAY, p.payDue))}))}${p.payNote ? ` <small>${esc(p.payNote)}</small>` : ''}</span>`, act: `data-action="openProject" data-key="${esc(p.id)}"`}));
  if (isAdmin() && S.v9i) S.invs.filter(i => i.clientId === c.id && i.status === 'issued' && ['late', 'issued', 'partial'].includes(invState(i)) && i.due && dayDiff(TODAY, i.due) <= 2).forEach(i => need.push({k: 'inv', html: `<span class="tg ${invState(i) === 'late' ? 'hot' : 'gold'}">${esc(tr('فاتورة'))}</span><span class="nd-t">${esc(tr('{n} — الباقي {v} · {d}', {n: invNo(i), v: money9(invBal(i), i.currency), d: leftText(dayDiff(TODAY, i.due))}))}</span>`, act: `data-action="invOpen" data-id="${esc(i.id)}"`}));
  const waiting = ps.reduce((n, p) => n + st.get(p.id).waiting, 0);
  const phone = (c.phone || '').replace(/[^\d]/g, '');
  box.innerHTML = `
  <nav class="crumb" aria-label="${esc(tr('موقعك'))}"><button type="button" class="link" data-action="goClients">${esc(tr('العملاء'))}</button><i data-lucide="chevron-left" class="flip-r"></i><b>${esc(c.name)}</b></nav>
  <section class="cp-head">
    <span class="cp-logo av-${avIdx(c.id)}">${esc(initial(c.name))}</span>
    <div class="cp-n"><h1>${esc(c.name)}</h1><p>${esc([c.internal ? tr('أعمال آسكون الداخلية') : c.sector, c.at ? tr('عميل من {d}', {d: sinceText(c.at)}) : '', own ? tr('المسؤول عنه لدينا: {n}', {n: own.name}) : ''].filter(Boolean).join(' · '))}</p></div>
    <span class="grow"></span>
    ${!c.internal ? `<div class="cp-contact">${c.contact ? `<b>${esc(c.contact)}</b>` : `<span class="muted">${esc(tr('لا توجد جهة اتصال'))}</span>`}${c.phone ? `<span class="ltr muted">${esc(c.phone)}</span>` : ''}<span class="cp-btns">${phone ? `<a class="btn btn-ghost sm" href="https://wa.me/${esc(phone)}" target="_blank" rel="noopener"><i data-lucide="message-circle"></i>WhatsApp</a>` : ''}${c.email ? `<a class="btn btn-ghost sm" href="mailto:${esc(c.email)}"><i data-lucide="mail"></i>${esc(tr('إيميل'))}</a>` : ''}</span></div>` : ''}
    ${canE && !c.internal && S.v9 ? `<button type="button" class="btn btn-ghost sm cp-portal-btn" data-action="portalToggle"><i data-lucide="globe"></i>${esc(tr('بوابة العميل'))}</button>` : ''}
    ${canE ? `<button type="button" class="icon-btn" data-action="editClient" data-id="${esc(c.id)}" aria-label="${esc(tr('تعديل العميل'))}" title="${esc(tr('تعديل العميل'))}"><i data-lucide="pencil"></i></button>` : ''}
  </section>
  ${c.notes ? `<div class="cp-notes"><i data-lucide="sticky-note"></i><span>${esc(c.notes)}</span></div>` : ''}
  <div class="cp-stats">
    <div><span>${esc(tr('مشاريع جارية'))}</span><b class="ltr">${act.length}</b></div>
    <div class="${waiting ? 'wait' : ''}"><span>${esc(tr('تسليمات بانتظار رد العميل'))}</span><b class="ltr">${waiting}</b></div>
    <div><span>${esc(tr('مشاريع منجزة'))}</span><b class="ltr">${done.length + del.length}</b></div>
    ${isAdmin() ? `<div class="fin" id="cpFin"><span>${esc(tr('العقود / المحصّل · للمدير'))}</span><b class="ltr">…</b></div>` : ''}
  </div>
  ${S.portalOpen && canE && !c.internal ? portalCard(c) : ''}${isAdmin() && S.v9 && !c.internal ? (() => { const n = S.quotes.filter(q => q.clientId === c.id).length; return `<div class="cp-qlink"><button type="button" class="link" data-action="newQuote" data-id="${esc(c.id)}"><i data-lucide="receipt"></i>${esc(tr('عرض سعر لهذا العميل'))}</button>${n ? `<button type="button" class="link muted" data-action="quotesOf" data-id="${esc(c.id)}">${esc(tr('{n} عروض سابقة', {n}))}</button>` : ''}${S.v9i ? (() => { const iv = S.invs.filter(i => i.clientId === c.id && i.status !== 'void'), b = curSum(iv.map(i => ({c: i.currency, i})), x => invBal(x.i)); return `<button type="button" class="link" data-action="invNew" data-client="${esc(c.id)}"><i data-lucide="receipt-text"></i>${esc(tr('فاتورة لهذا العميل'))}</button>${iv.length ? `<button type="button" class="link muted" data-action="invClient" data-k="${esc(c.id)}">${esc(tr('كشف الحساب · الرصيد {b}', {b: curTxt(b)}))}</button>` : ''}`; })() : ''}</div>`; })() : ''}
  ${need.length ? `<section class="cp-need"><div class="sec-h"><h2>${esc(tr('مطلوب منا الآن'))}</h2><span class="muted small">${esc(tr('من جميع مشاريع هذا العميل'))}</span></div>${need.slice(0, 8).map(n => `<button type="button" class="nd" ${n.act}>${n.html}<i data-lucide="chevron-left" class="flip-r"></i></button>`).join('')}</section>` : ''}
  <div class="tabs9">${[['projects', 'المشاريع', 'folder', ps.length], ['content', 'المحتوى', 'layout-grid', S.content.filter(ci => ci.clientId === c.id && ci.date >= TODAY).length], ['archive', 'الأرشيف', 'archive', S.rAssets.filter(a => a.status === 'approved' && ps.some(p => p.id === a.projectId)).length]].filter(t => S.v9 || t[0] === 'projects').map(([k, l, ic, n]) => `<button type="button" class="${S.cliTab === k ? 'on' : ''}" data-action="cliTab" data-t="${k}"><i data-lucide="${ic}"></i>${esc(tr(l))}${n ? `<em>${n}</em>` : ''}</button>`).join('')}</div>
  ${S.cliTab === 'content' ? clientContentTab(c) : S.cliTab === 'archive' ? clientArchiveTab(c, ps) : `
  <div class="sec-h cp-sec"><h2>${esc(tr('جارية'))}</h2><span class="tg">${act.length}</span><span class="grow"></span>${canE || !isAdmin() ? `<button type="button" class="link" data-action="newProjectFor" data-id="${esc(c.id)}"><i data-lucide="plus"></i>${esc(tr(isAdmin() ? 'مشروع جديد لهذا العميل' : 'اقترح مشروعاً لهذا العميل'))}</button>` : ''}</div>
  <div class="pc-grid">${act.length ? act.map(p => projCard(p, st.get(p.id))).join('') : `<div class="vw-empty">${esc(tr('لا توجد أعمال جارية مع هذا العميل حالياً.'))}</div>`}</div>
  ${prop.length ? `<div class="sec-h cp-sec"><h2>${esc(tr('مقترحة'))}</h2><span class="tg gold">${prop.length}</span></div><div class="pc-grid">${prop.map(p => projCard(p, st.get(p.id))).join('')}</div>` : ''}
  ${del.length ? `<div class="sec-h cp-sec"><h2>${esc(tr('مسلّمة'))}</h2><span class="muted small">${esc(tr('بانتظار الموافقة النهائية أو الدفعة'))}</span></div>
    <div class="ptable">${del.map(p => { const x = st.get(p.id); return `<button type="button" class="pt-row" data-action="openProject" data-key="${esc(p.id)}"><b>${esc(p.name)}</b><span>${x.as.length ? esc(tr('{a} من {b} تسليمات موافق عليها', {a: x.ok, b: x.as.length})) : '—'}</span><span class="muted">${esc(p.deadline ? fmtDate(p.deadline) : '')}</span><i data-lucide="chevron-left" class="flip-r"></i></button>`; }).join('')}</div>` : ''}
  ${done.length ? `<div class="sec-h cp-sec"><h2>${esc(tr('منتهية'))}</h2><span class="tg">${done.length}</span></div>
    <div class="ptable">${(S.showAllDone ? done : done.slice(0, 5)).map(p => { const x = st.get(p.id); return `<button type="button" class="pt-row" data-action="openProject" data-key="${esc(p.id)}"><b>${esc(p.name)}</b><span>${esc(x.as.length ? tr('{n} تسليمات', {n: x.as.length}) : tr('{n} بنود', {n: x.ts.length}))}</span><span class="muted">${esc(p.deadline ? sinceText(p.deadline + 'T00:00:00') : '')}</span><i data-lucide="chevron-left" class="flip-r"></i></button>`; }).join('')}
    ${done.length > 5 ? `<button type="button" class="link pt-more" data-action="showAllDone">${esc(tr(S.showAllDone ? 'أقل' : 'عرض الكل ({n})', {n: done.length}))}</button>` : ''}</div>` : ''}`}`;
  if (isAdmin()) (async () => { const f = window.AskonFinance && window.AskonFinance.peek ? await window.AskonFinance.peek() : null, el = byId('cpFin'); if (!el) return;
    const b = el.querySelector('b'); if (!f) { b.textContent = '—'; return; }
    const norm = s => String(s || '').trim().toLowerCase(), fs = f.projects.filter(x => ps.some(p => norm(p.name) === norm(x.name)) || norm(x.client) === norm(c.name));
    const sum = k => fs.reduce((a, x) => a + (+x[k] || 0), 0); b.textContent = fs.length ? `${f.money(sum('contract'))} / ${f.money(sum('collected'))}` : '—'; })();
}
function projCard(p, x) {
  const left = x.left, team = projTeam(p).map(t => t.m);
  return `<button type="button" class="pc ${x.risk ? 'risk' : ''} ${p.status}" data-action="openProject" data-key="${esc(p.id)}">
    <span class="pc-h"><b>${esc(p.name)}</b>${projPill(p, x)}</span>
    <span class="pc-m">${esc([p.deadline ? tr('التسليم {d}', {d: fmtDate(p.deadline)}) + (p.status === 'active' && left !== null ? ' · ' + leftText(left) : '') : tr('بلا موعد تسليم'), x.ms ? tr('القادم: {m}', {m: x.ms.label}) : ''].filter(Boolean).join(' · '))}</span>
    ${x.as.length ? `<span class="pc-d"><span class="dl-dots">${x.as.map(a => `<i class="ds-${dlvState(a)[2]}" title="${esc(a.title + ' — ' + dlvState(a)[0])}"></i>`).join('')}</span><span>${esc(tr('{n} تسليمات · {a} موافق', {n: x.as.length, a: x.ok}))}${x.notes ? ' · ' + esc(tr('{n} ملاحظات العميل', {n: x.notes})) : ''}</span></span>` : `<span class="pc-d muted">${esc(x.ts.length ? tr('{a} من {b} مهام منجزة', {a: x.ts.filter(t => !isOpen(t)).length, b: x.ts.length}) : tr('لا توجد تسليمات بعد'))}</span>`}
    <span class="pc-f"><span class="bar"><i style="width:${x.pct}%"></i></span>${team.length ? avStack(team, 4) : ''}</span>
  </button>`;
}

/* ---------- صفحة المشروع ---------- */
function msNodes(p, canE) {
  const ms = [...p.milestones].sort((a, b) => (a.date || '9').localeCompare(b.date || '9'));
  const nextId = (ms.find(m => !m.done) || {}).id;
  const nodes = ms.map(m => `<div class="ms ${m.done ? 'dn' : m.id === nextId ? 'nw' : ''}">
      <button type="button" class="ms-dot" ${canE ? `data-action="msToggle" data-id="${esc(m.id)}" title="${esc(tr(m.done ? 'إعادة فتحه' : 'تحديد كمنجز'))}"` : 'disabled'} aria-label="${esc(m.label)}"></button>
      <b>${esc(m.label)}</b><small>${esc(m.date ? fmtDate(m.date) + (m.done ? '' : ' · ' + leftText(dayDiff(TODAY, m.date))) : '—')}</small>
      ${canE ? `<button type="button" class="ms-x" data-action="msDel" data-id="${esc(m.id)}" aria-label="${esc(tr('حذف'))}">×</button>` : ''}</div>`);
  if (p.deadline) nodes.push(`<div class="ms end ${p.status !== 'active' ? 'dn' : ''}"><span class="ms-dot"></span><b>${esc(tr('التسليم النهائي'))}</b><small>${esc(fmtDate(p.deadline) + (p.status === 'active' ? ' · ' + leftText(dayDiff(TODAY, p.deadline)) : ''))}</small></div>`);
  return `<div class="ms-line" style="--n:${Math.max(1, nodes.length)}">${nodes.join('') || `<div class="ms-empty muted small">${esc(tr('لا توجد مواعيد مهمة بعد — أضف ما تريد تذكّره: تصوير، أول نسخة، اجتماع…'))}</div>`}</div>
    ${canE ? `<form class="ms-add" data-ms-form autocomplete="off"><input class="input sm" id="msLabel" maxlength="60" placeholder="${esc(tr('موعد جديد… مثال: التصوير'))}" aria-label="${esc(tr('اسم الموعد'))}"><input class="input sm ltr" type="date" id="msDate" aria-label="${esc(tr('التاريخ'))}"><button type="submit" class="btn btn-ghost sm"><i data-lucide="plus"></i><span>${esc(tr('إضافة'))}</span></button></form>` : ''}`;
}
function projActLine(a) {
  const who = mem(a.actor), w = esc(who ? who.name : (a.meta && a.meta.client_name) || tr(a.actor ? 'عضو' : 'العميل')), at = esc((a.meta && a.meta.asset_title) || a.detail || '');
  if (a.kind === 'client_comment') return tr('{w} علّق على «{a}»', {w: `<b>${w}</b>`, a: at});
  if (a.kind === 'client_approved') return tr('{w} وافق على «{a}» ✓', {w: `<b>${w}</b>`, a: at});
  if (a.kind === 'review_ready') return tr('نسخة جديدة جاهزة: {a}', {a: `<b>${esc(a.detail)}</b>`});
  if (a.kind === 'proposed') return tr('{w} اقترح المشروع', {w: `<b>${w}</b>`});
  if (a.kind === 'approved') return tr('تم تفعيل المشروع ✓');
  if (a.kind === 'project') return tr('{w} إنشاء المشروع', {w: `<b>${w}</b>`});
  const t = a.taskId && S.tasks.find(x => x.id === a.taskId);
  return actLine(a) + (t ? ` — ${esc(t.title)}` : '');
}
function renderProjectPage(p) {
  const box = byId('projBox'), c = clientOf(p), x = pStats(p), canE = canEditThis(p), lead = mem(p.leadId), by = p.proposedBy && mem(p.proposedBy);
  const live = p.status !== 'proposed' && p.status !== 'rejected', team = projTeam(p);
  const cols = [['backlog', 'قيد العمل', t => t.status === 'backlog'], ['in_progress', 'قيد التنفيذ', t => t.status === 'in_progress' || t.status === 'review'], ['completed', 'منجزة', t => t.status === 'completed']];
  const ord = (a, b) => Number(b.blocked) - Number(a.blocked) || (a.dueDate || '9').localeCompare(b.dueDate || '9');
  const card = t => `<article class="card kb ${t.blocked && isOpen(t) ? 'blk' : ''} ${isOpen(t) ? '' : 'dn'}" draggable="${canE}" tabindex="0" data-action="openTask" data-id="${esc(t.id)}" aria-label="${esc(t.title)}">
      <span class="kb-t">${esc(t.title)}</span>
      <span class="kb-m">${t.assigneeIds.length ? esc(assigneesOf(t).map(a => a.name).join('، ')) : ''}${t.dueDate ? `<span class="${isLate(t) ? 'c-err' : ''}">${esc(fmtDate(t.dueDate))}${t.dueTime && !t.allDay ? ' ' + esc(t.dueTime) : ''}</span>` : ''}${t.blocked && isOpen(t) ? `<span class="c-err">${esc(tr('متوقفة'))}</span>` : ''}</span>
      ${canE && isOpen(t) ? `<button type="button" class="kb-flag ${t.blocked ? 'on' : ''}" data-action="toggleBlocked" data-id="${esc(t.id)}" title="${esc(tr(t.blocked ? 'غير متوقفة' : 'تحديد كمتوقف'))}" aria-label="${esc(tr(t.blocked ? 'غير متوقفة' : 'تحديد كمتوقف'))}"><i data-lucide="octagon-alert"></i></button>` : ''}
    </article>`;
  const acts = S.activity.filter(a => a.projectId === p.id || (a.taskId && x.ts.some(t => t.id === a.taskId)) || (a.meta && a.meta.asset && x.as.some(r => r.id === a.meta.asset))).slice(0, 8);
  box.innerHTML = `
  <nav class="crumb" aria-label="${esc(tr('موقعك'))}"><button type="button" class="link" data-action="goClients">${esc(tr('العملاء'))}</button><i data-lucide="chevron-left" class="flip-r"></i>${c ? `<button type="button" class="link" data-action="openClient" data-id="${esc(c.id)}">${esc(c.name)}</button><i data-lucide="chevron-left" class="flip-r"></i>` : ''}<b>${esc(p.name)}</b></nav>
  ${p.status === 'proposed' ? `<div class="prop-banner"><i data-lucide="hourglass"></i><div><b>${esc(tr('مشروع مقترح · بانتظار موافقة المدير'))}</b><span>${esc(by ? tr('اقترحه {n}', {n: by.name}) : '')}</span></div><span class="grow"></span>${isAdmin() ? `<button type="button" class="btn btn-pos" data-action="approveProject" data-id="${esc(p.id)}">${esc(tr('موافقة وتفعيل'))}</button><button type="button" class="btn btn-ghost" data-action="rejectProject" data-id="${esc(p.id)}">${esc(tr('رفض مع ملاحظة'))}</button>` : ''}</div>` : ''}
  ${p.status === 'rejected' && p.reviewNote ? `<div class="notice">${esc(tr('ملاحظة المدير'))}: ${esc(p.reviewNote)}</div>` : ''}
  <section class="pj-head">
    <div class="pj-top">
      <div class="pj-n"><h1>${esc(p.name)}</h1><p>${esc([c ? c.name : '', p.createdAt ? tr('بدأنا {d}', {d: fmtDate(p.createdAt.slice(0, 10))}) : '', lead ? tr('المسؤول: {n}', {n: lead.name}) : ''].filter(Boolean).join(' · '))}</p></div>
      <span class="grow"></span>
      ${live && canE ? `<div class="seg sm pj-st" role="group" aria-label="${esc(tr('حالة المشروع'))}">${['active', 'delivered', 'done'].map(k => `<button type="button" class="${p.status === k ? 'on' : ''}" data-action="setPStatus" data-id="${esc(p.id)}" data-s="${k}">${esc(tr(PSTATUS[k][0]))}</button>`).join('')}</div>` : projPill(p, x)}
      ${canE ? `<button type="button" class="icon-btn" data-action="editProject" data-id="${esc(p.id)}" aria-label="${esc(tr('إعدادات المشروع'))}" title="${esc(tr('إعدادات المشروع'))}"><i data-lucide="settings-2"></i></button>` : ''}
    </div>
    ${live ? `<div class="pj-prog"><span class="bar"><i style="width:${x.pct}%"></i></span><span>${esc(x.as.length ? tr('{a} من {b} تسليمات موافق عليها', {a: x.ok, b: x.as.length}) : x.ts.length ? tr('{a} من {b} مهام منجزة', {a: x.ts.filter(t => !isOpen(t)).length, b: x.ts.length}) : tr('لا يوجد شيء بعد'))}</span>${isAdmin() ? `<span class="grow"></span><span class="pj-fin" id="ppFin"></span>` : ''}</div>` : ''}
    ${msNodes(p, canE && live)}
  </section>

  <section class="pj-card">
    <div class="sec-h"><h2>${esc(tr('المطلوب'))}</h2><span class="grow"></span>${canE && !S.briefEdit ? `<button type="button" class="link" data-action="editBrief"><i data-lucide="pencil"></i>${esc(tr('تعديل'))}</button>` : ''}</div>
    ${S.briefEdit && canE ? `<label class="field"><span class="sr">${esc(tr('المطلوب'))}</span><textarea class="input" id="briefText" rows="4" maxlength="2000" placeholder="${esc(tr('يطلب العميل…'))}">${esc(p.description)}</textarea></label>
      <label class="field"><span>${esc(tr('روابط وملفات — كل رابط في سطر: الاسم | الرابط'))}</span><textarea class="input ltr" id="briefLinks" rows="3" maxlength="3000" placeholder="الموجز | https://…">${esc(p.links.map(l => l.label + ' | ' + l.url).join('\n'))}</textarea></label>
      <div class="row-btns"><button type="button" class="btn btn-primary sm" data-action="saveBrief">${esc(tr('حفظ'))}</button><button type="button" class="btn btn-ghost sm" data-action="cancelBrief">${esc(tr('إلغاء'))}</button></div>`
    : `${p.description ? `<p class="brief">${esc(p.description)}</p>` : `<p class="muted">${esc(tr('لم يُكتب المطلوب بعد. سطران من التوضيح يوفّران الكثير من الأسئلة.'))}</p>`}
      ${p.links.length || (c && !c.internal && (c.contact || c.phone)) ? `<div class="brief-links">${p.links.map(l => `<a class="tg blnk" href="${esc(l.url)}" target="_blank" rel="noopener"><i data-lucide="link"></i>${esc(l.label)}</a>`).join('')}${c && !c.internal && (c.contact || c.phone) ? `<span class="tg"><i data-lucide="user"></i>${esc([c.contact, c.phone].filter(Boolean).join(' · '))}</span>` : ''}</div>` : ''}`}
  </section>

  ${live ? `<section class="pj-card">
    <div class="sec-h"><h2>${esc(tr('التسليمات'))}</h2>${x.as.length ? `<span class="tg">${esc(tr('{a} من {b} موافق', {a: x.ok, b: x.as.length}))}</span>` : ''}<span class="muted small">${esc(tr('يفتح كل تسليم غرفة المونتاج'))}</span><span class="grow"></span>${canE || level('studio') === 'edit' ? `<button type="button" class="btn btn-rec sm" data-action="newAsset"><span class="rb" aria-hidden="true"></span><span>${esc(tr('تسليم جديد'))}</span></button>` : ''}</div>
    ${x.as.length ? `<div class="dl-list">${x.as.map(a => { const v = rvLatest(a.id), vs = rvVersionsOf(a.id).filter(y => y.state !== 'uploading'), s = dlvState(a), ow = mem(a.ownerId), lastC = S.rComments.filter(cm => vs.some(y => y.id === cm.versionId)).sort((m, n) => n.at.localeCompare(m.at))[0];
      const link = S.rLinks.find(l => l.assetId === a.id && l.approvedAt);
      const sub = a.status === 'approved' && link ? tr('{n} وافق {d}', {n: link.approvedName || tr('العميل'), d: agoText(link.approvedAt)}) : lastC ? tr('آخر ملاحظة: {b}', {b: lastC.body.slice(0, 60)}) : v ? tr('تم الرفع {d}', {d: agoText(v.at)}) : tr('ارفع أول نسخة من غرفة المونتاج');
      return `<button type="button" class="dl-row" data-action="openReview" data-id="${esc(a.id)}">
        <span class="dl-th ${v ? '' : 'empty'}"><i data-lucide="${v ? 'play' : 'film'}"></i>${v && v.duration ? `<em class="ltr">${esc(fmtTC(v.duration))}</em>` : ''}</span>
        <span class="dl-b"><b>${esc(a.title)}</b><span class="dl-vs">${vs.map(y => `<i class="${y.state === 'archived' ? 'old' : ''} ${v && y.id === v.id ? 'cur' : ''}">V${y.n}</i>`).join('')}</span><small>${esc([ow ? ow.name : '', a.due ? tr('موعده {d}', {d: fmtDate(a.due)}) : '', sub].filter(Boolean).join(' · '))}</small></span>
        <span class="tg ${s[1]}">${esc(s[0])}</span><i data-lucide="chevron-left" class="flip-r"></i></button>`; }).join('')}</div>`
      : `<div class="vw-empty">${esc(tr('لا توجد تسليمات بعد. كل فيديو يُسلّم للعميل يُعدّ تسليماً (ريل، نسخة مربعة، تيزر…).'))}</div>`}
  </section>

  <section class="pj-card">
    <div class="sec-h"><h2>${esc(tr('الأعمال المتبقية'))}</h2><span class="muted small">${esc(tr('كل ما ليس تسليماً: مواعيد، استشارات قانونية، حجوزات، مشتريات…'))}</span></div>
    ${level('projects') === 'edit' || canE ? quickBox('project') : ''}
    <div class="kb-board">${cols.map(([k, l, f]) => { const items = x.ts.filter(f).sort(ord); return `<div class="col kb-col" data-status="${k}"><div class="kb-h"><b>${esc(tr(l))}</b><em class="ltr">${items.length}</em></div>${items.slice(0, k === 'completed' ? 6 : 40).map(card).join('') || `<div class="kb-empty">—</div>`}${k === 'completed' && items.length > 6 ? `<div class="muted small kb-more">${esc(tr('و{n} المزيد', {n: items.length - 6}))}</div>` : ''}</div>`; }).join('')}</div>
  </section>

  ${isAdmin() && S.v9 ? paymentsCard(p) : ''}${isAdmin() ? projInvCard(p) : ''}
  <div class="pj-2">
    <section class="pj-card"><div class="sec-h"><h2>${esc(tr('الفريق'))}</h2><span class="grow"></span>${canE ? `<button type="button" class="link" data-action="editProject" data-id="${esc(p.id)}"><i data-lucide="pencil"></i>${esc(tr('تعديل'))}</button>` : ''}</div>
      ${team.length ? team.map(t => `<div class="tm-row">${avatar(t.m.name, t.m.id)}<b>${esc(t.m.name)}</b><span class="muted">${esc(t.role || t.m.role || '')}</span></div>`).join('') : `<div class="vw-empty">${esc(tr('لا يوجد أعضاء في هذا المشروع بعد'))}</div>`}</section>
    <section class="pj-card"><div class="sec-h"><h2>${esc(tr('آخر نشاط'))}</h2></div>
      ${acts.length ? acts.map(a => `<div class="ac-row"><span>${projActLine(a)}</span><time>${esc(agoText(a.at))}</time></div>`).join('') : `<div class="vw-empty">—</div>`}</section>
  </div>` : ''}`;
  if (isAdmin() && live) { fillProjectFinance(p); if (S.v9) fillPayFin(p); }
}
async function fillProjectFinance(p) {
  const el = byId('ppFin'); if (!el) return;
  const f = window.AskonFinance && window.AskonFinance.peek ? await window.AskonFinance.peek() : null; const box = byId('ppFin'); if (!box || !f) return;
  const norm = s => String(s || '').trim().toLowerCase(), fp = f.projects.find(x => norm(x.name) === norm(p.name)); if (!fp) return;
  box.innerHTML = `<i data-lucide="lock"></i>${esc(tr('العقد'))} <b class="ltr">${esc(f.money(fp.contract))}</b> · ${esc(tr('المحصّل'))} <b class="ltr">${esc(f.money(fp.collected))}</b> · <button type="button" class="link" data-action="view" data-view="finance"><span class="ltr">${esc(fp.code)}</span></button>`; icons();
}
/* المواعيد المهمة: حرّة لكل مشروع */
async function saveMilestones(p, list) { if (await run(sb.from('projects').update({milestones: list}).eq('id', p.id))) { p.milestones = list; renderProjects(); icons(); } }
function msToggle(id) { const p = curProject(); if (!p) return; saveMilestones(p, p.milestones.map(m => m.id === id ? {...m, done: !m.done} : m)); }
function msDel(id) { const p = curProject(); if (!p) return; saveMilestones(p, p.milestones.filter(m => m.id !== id)); }
function msAdd() {
  const p = curProject(), label = byId('msLabel').value.trim().slice(0, 60), date = byId('msDate').value; if (!p) return;
  if (!label) { toast('اكتب اسم الموعد', 'err'); byId('msLabel').focus(); return; }
  if (p.milestones.length >= 20) { toast('مواعيد كثيرة', 'err'); return; }
  saveMilestones(p, [...p.milestones, {id: Math.random().toString(36).slice(2, 9), label, date: isDateStr(date) ? date : '', done: false}]);
}
async function saveBrief() {
  const p = curProject(); if (!p) return;
  const links = byId('briefLinks').value.split('\n').map(l => { const i = l.lastIndexOf('|'), label = (i > 0 ? l.slice(0, i) : '').trim(), url = (i > 0 ? l.slice(i + 1) : l).trim(); return /^https?:\/\/\S+$/i.test(url) ? {label: (label || url.replace(/^https?:\/\//, '')).slice(0, 60), url: url.slice(0, 500)} : null; }).filter(Boolean).slice(0, 12);
  if (await run(sb.from('projects').update({description: byId('briefText').value.trim().slice(0, 2000) || null, links}).eq('id', p.id))) { S.briefEdit = false; toast('تم الحفظ', 'ok'); await refresh(); }
}
async function toggleBlocked(id) {
  const t = S.tasks.find(x => x.id === id); if (!t) return;
  if (await run(sb.from('tasks').update({blocked: !t.blocked}).eq('id', id))) { toast(t.blocked ? 'لم تعد متوقفة' : 'تم وضع علامة «متوقفة» — ستظهر في الصفحة الرئيسية وصفحة العميل'); await refresh(); }
}
async function setProjectStatus(id, st) {
  const p = projById(id); if (!p || !PSTATUS[st] || p.status === st) return;
  if (await run(sb.from('projects').update({status: st}).eq('id', id))) { toast(tr('أصبح «{s}»', {s: tr(PSTATUS[st][0])}), 'ok'); await refresh(); }
}

function deleteClient(id) {
  id = id || '';
  const c = S.clients.find(x => x.id === id); if (!c || c.internal) return;
  const n = S.projects.filter(p => p.clientId === id).length;
  if (n) { toast(tr('لدى هذا العميل {n} مشاريع. انقلها إلى عميل آخر أو احذفها أولاً.', {n}), 'err'); return; }
  confirmBox('حذف العميل', tr('سيُحذف «{n}» نهائياً.', {n: c.name}), async () => { if (await run(sb.from('clients').delete().eq('id', id))) { S.clientKey = null; toast('تم الحذف'); await refresh(); } }, 'حذف');
}

function deleteProject(id) {
  const p = projById(id); if (!p) return;
  const rvIds = S.rVersions.filter(v => S.rAssets.some(a => a.id === v.assetId && a.projectId === id)).map(v => v.id);
  const nA = S.rAssets.filter(a => a.projectId === id).length;
  confirmBox('حذف المشروع', nA ? tr('سيُحذف المشروع مع تسليماته ({n}) مع الفيديوهات والملاحظات نهائياً، وتبقى المهام دون مشروع. لحذف فيديو واحد فقط، افتحه من غرفة المونتاج واحذفه من هناك.', {n: nA}) : 'سيُحذف المشروع فقط، وتبقى بنوده موجودة بدون مشروع. هل أنت متأكد؟', async () => {
    await rvWipeFiles(rvIds);
    try { await sb.from('tasks').update({project: ''}).eq('project_id', id); } catch (e) {}
    if (await run(sb.from('projects').delete().eq('id', id))) { S.projKey = null; S.clientKey = p.clientId || null; toast('تم حذف المشروع'); await refresh(); }
  }, 'حذف');
}
async function approveProject(id) {
  const p = projById(id); if (!p || !isAdmin()) return;
  if (await run(sb.from('projects').update({status: 'active', approved_by: S.me, approved_at: new Date().toISOString(), review_note: null}).eq('id', id))) {
    if (p.proposedBy) { try { await sb.from('activity').insert({actor: S.me, kind: 'approved', detail: p.name, targets: [p.proposedBy], project_id: id}); } catch (e) {} }
    toast(tr('تم تفعيل «{n}»', {n: p.name}), 'ok'); await refresh();
  }
}
function rejectProject(id) {
  const p = projById(id); if (!p || !isAdmin()) return;
  byId('rvId').value = id; byId('rvNote').value = ''; byId('rvName').textContent = p.name; openModal('reviewModal'); setTimeout(() => byId('rvNote').focus(), 200);
}
async function confirmReject() {
  const id = byId('rvId').value, p = projById(id); if (!p) return;
  const note = byId('rvNote').value.trim().slice(0, 400);
  if (await run(sb.from('projects').update({status: 'rejected', review_note: note || null}).eq('id', id))) {
    if (p.proposedBy) { try { await sb.from('activity').insert({actor: S.me, kind: 'rejected', detail: note || p.name, targets: [p.proposedBy], project_id: id}); } catch (e) {} }
    closeModal('reviewModal'); toast('رُفض الاقتراح وأُرسلت الملاحظة'); await refresh();
  }
}

/* ---------- جدار الأفكار ---------- */
function ideaScore(n) { return Object.values(n.reactions).reduce((a, x) => a + x.length, 0) + (S.cCount.get('n:' + n.id) || 0); }
function renderIdeas() {
  const box = byId('ideasBox'); if (!box || !S.me) return;
  const edit = level('ideas') === 'edit', u = S.ideaUnit;
  let list = S.notes.filter(n => u === 'ALL' || n.unit === u);
  list = [...list].sort((a, b) => Number(b.pinned) - Number(a.pinned) || (S.ideaSort === 'hot' ? ideaScore(b) - ideaScore(a) : 0) || (b.createdAt || '').localeCompare(a.createdAt || ''));
  if (S.ideaSel && !S.notes.some(n => n.id === S.ideaSel)) S.ideaSel = null;
  const sel = S.ideaSel ? S.notes.find(n => n.id === S.ideaSel) : null;
  const promoted = id => S.projects.find(p => p.ideaId === id);
  box.innerHTML = `
  <div class="iw-wrap ${sel ? 'has-thread' : ''}">
    <div class="iw-main">
      <div class="pj-top"><div><div class="kick ltr">STORYBOARD WALL</div><h1>${esc(tr('جدار الأفكار'))}</h1></div><span class="grow"></span>
        <div class="seg">${[['hot', 'الأكثر تفاعل'], ['new', 'الأحدث']].map(([k, l]) => `<button type="button" class="${S.ideaSort === k ? 'on' : ''}" data-action="ideaSort" data-s="${k}">${esc(tr(l))}</button>`).join('')}</div></div>
      ${edit ? quickBox('idea') : ''}
      <div class="note-filters">${[['ALL', 'الكل'], ...Object.keys(UNITS).map(k => [k, UNITS[k].name])].map(([k, l]) => `<button type="button" class="nf-chip ${u === k ? 'on' : ''}" data-action="ideaUnit" data-u="${k}">${esc(tr(l))}</button>`).join('')}</div>
      <div class="iw-grid">${list.length ? list.map((n, i) => { const cc = S.cCount.get('n:' + n.id) || 0, pr = promoted(n.id), au = mem(n.createdBy);
        return `<article class="frame ${S.ideaSel === n.id ? 'sel' : ''}" style="--rot:${[-0.6, 0.5, -0.3, 0.7][i % 4]}deg">
          <div class="fr-top ltr"><span>SC ${pad(i + 1)}</span>${n.pinned ? '<i data-lucide="pin"></i>' : ''}<span>${esc(n.unit.toUpperCase())}</span></div>
          <button type="button" class="fr-shot ${n.color}" data-action="openIdea" data-id="${esc(n.id)}" aria-label="${esc(n.title)}">${n.sticker ? `<span class="fr-st">${esc(n.sticker)}</span>` : '<i></i>'}</button>
          <h3><button type="button" class="link" data-action="openIdea" data-id="${esc(n.id)}">${esc(n.title)}</button></h3>
          <div class="fr-by">${esc(au ? au.name : '')}${n.createdAt ? (au ? ' · ' : '') + esc(agoText(n.createdAt)) : ''}</div>
          ${pr ? `<button type="button" class="fr-proj" data-action="openProject" data-key="${esc(pr.id)}"><i data-lucide="film"></i>${esc(tr(pr.status === 'proposed' ? 'تحوّلت إلى مشروع مقترح' : pr.status === 'rejected' ? 'رُفض كمشروع' : 'تحوّلت إلى مشروع'))}</button>` : ''}
          <div class="reacts">${REACTS.map(e => { const a = n.reactions[e] || [], mine = a.includes(S.me); return `<button type="button" class="react ${mine ? 'mine' : ''}" data-action="react" data-id="${esc(n.id)}" data-e="${e}" aria-pressed="${mine}" ${edit ? '' : 'disabled'}>${e}${a.length ? `<b>${a.length}</b>` : ''}</button>`; }).join('')}
            <button type="button" class="react talk" data-action="openIdea" data-id="${esc(n.id)}"><i data-lucide="message-circle"></i>${cc ? `<b>${cc}</b>` : ''}</button></div>
        </article>`; }).join('') : `<div class="vw-empty big">${esc(tr('لا توجد أفكار بعد. أضف أول فكرة.'))}</div>`}</div>
    </div>
    ${sel ? ideaThread(sel, edit, promoted(sel.id)) : ''}
  </div>`;
}
function ideaThread(n, edit, pr) {
  const cs = S.comments.filter(c => c.noteId === n.id), au = mem(n.createdBy), mineOrAdmin = isAdmin() || n.createdBy === S.me;
  return `<aside class="iw-thread" aria-label="${esc(tr('النقاش'))}">
    <div class="sec-h"><span class="kick ltr">THREAD</span><span class="grow"></span>${edit ? `<button type="button" class="icon-btn sm" data-action="editNote" data-id="${esc(n.id)}" aria-label="${esc(tr('تعديل'))}"><i data-lucide="pencil"></i></button>` : ''}${mineOrAdmin ? `<button type="button" class="icon-btn sm" data-action="deleteNote" data-id="${esc(n.id)}" aria-label="${esc(tr('حذف'))}"><i data-lucide="trash-2"></i></button>` : ''}<button type="button" class="icon-btn sm" data-action="closeIdea" aria-label="${esc(tr('إغلاق'))}"><i data-lucide="x"></i></button></div>
    <h2>${esc(n.title)}</h2><div class="muted small">${esc(au ? au.name : '')} · ${esc(uName(n.unit))}</div>
    ${htmlText(toHtml(n.content)).trim() ? `<div class="rich">${toHtml(n.content)}</div>` : ''}
    <div class="thread">${cs.length ? cs.map(c => { const a = mem(c.author), mine = c.author === S.me; return `<div class="cmt ${mine ? 'mine' : ''}">${avatar(a ? a.name : '?', c.author)}<div class="cmt-b"><div class="cmt-h"><b>${esc(a ? a.name : tr('عضو'))}</b><time>${esc(agoText(c.at))}</time>${mine || isAdmin() ? `<button type="button" class="cmt-x" data-action="delComment" data-id="${esc(c.id)}" aria-label="${esc(tr('حذف التعليق'))}"><i data-lucide="x"></i></button>` : ''}</div><p>${commentHtml(c.body)}</p></div></div>`; }).join('') : `<div class="vw-empty">${esc(tr('لا يوجد نقاش بعد. ما رأيك؟'))}</div>`}</div>
    ${S.v5 ? `<div class="composer"><textarea id="ideaComment" class="input" rows="2" maxlength="2000" placeholder="${esc(tr('اكتب تعليقاً، واذكر زميلاً بـ @الاسم'))}" aria-label="${esc(tr('تعليق'))}"></textarea><button type="button" class="btn btn-primary sm" data-action="sendIdeaComment" data-id="${esc(n.id)}"><i data-lucide="send" class="flip"></i></button></div>` : `<div class="notice">${esc(tr('النقاش على الأفكار متاح بعد تحديث قاعدة البيانات'))}</div>`}
    ${pr ? `<button type="button" class="btn btn-ghost btn-block" data-action="openProject" data-key="${esc(pr.id)}"><i data-lucide="film"></i><span>${esc(tr('افتح المشروع'))}</span></button>`
      : `<button type="button" class="btn btn-rec btn-block" data-action="promoteIdea" data-id="${esc(n.id)}"><span class="rb" aria-hidden="true"></span><span>${esc(tr(isAdmin() ? 'تحويل إلى مشروع' : 'تحويل إلى مشروع مقترح'))}</span></button><p class="muted small">${esc(tr(isAdmin() ? 'تُنشأ كمشروع جارٍ مباشرة.' : 'تُضاف إلى المشاريع كـ«مقترح»، ويقرر المدير قبولها أو رفضها.'))}</p>`}
  </aside>`;
}
async function sendIdeaComment(id) {
  const ta = byId('ideaComment'), body = ta ? ta.value.trim() : '', n = S.notes.find(x => x.id === id); if (!body || !n) return;
  const mentions = mentionIds(body);
  const r = await run(sb.from('comments').insert({note_id: id, author: S.me, body: body.slice(0, 2000), mentions})); if (!r) return;
  const targets = [...new Set([n.createdBy, ...mentions].filter(Boolean))];
  try { await sb.from('activity').insert({actor: S.me, kind: mentions.length ? 'mention' : 'comment', detail: body.slice(0, 160), targets: targets.filter(x => x !== S.me), note_id: id}); } catch (e) {}
  await refresh();
}
function promoteIdea(id) {
  const n = S.notes.find(x => x.id === id); if (!n) return;
  openComposer('project', {name: n.title, desc: htmlText(toHtml(n.content)).slice(0, 600), ideaId: n.id});
}

/* ---------- الإدارة ---------- */
function renderAdmin() {
  const box = byId('adminBox'); if (!box || !isAdmin()) { if (box) box.innerHTML = ''; return; }
  const tab = S.adminTab, props = S.projects.filter(p => p.status === 'proposed');
  const tabs = [['approvals', 'بانتظار موافقتك', props.length], ['weekly', 'الملخص الأسبوعي', 0], ['members', 'الأعضاء والصلاحيات', S.team.length], ['tags', 'الوسوم', 0], ['finance', 'المالية', 0]];
  let body = '';
  if (tab === 'approvals') {
    body = `<section class="panel5 gold"><div class="sec-h"><h2>${esc(tr('مشاريع مقترحة'))}</h2></div>${props.length ? props.map(p => { const by = mem(p.proposedBy), idea = p.ideaId && S.notes.find(n => n.id === p.ideaId);
      return `<div class="appr"><span class="appr-th ltr">NEW</span><div class="appr-t"><button type="button" class="link" data-action="openProject" data-key="${esc(p.id)}"><b>${esc(p.name)}</b></button><small>${esc([by ? tr('اقترحه {n}', {n: by.name}) : '', idea ? tr('من جدار الأفكار') : '', p.client].filter(Boolean).join(' · '))}</small>${p.description ? `<p>${esc(p.description)}</p>` : ''}</div>
        <button type="button" class="btn btn-pos" data-action="approveProject" data-id="${esc(p.id)}">${esc(tr('موافقة وتفعيل'))}</button><button type="button" class="btn btn-ghost" data-action="rejectProject" data-id="${esc(p.id)}">${esc(tr('رفض مع ملاحظة'))}</button></div>`; }).join('') : `<div class="vw-empty">${esc(tr('لا يوجد ما ينتظرك'))}</div>`}</section>`;
  } else if (tab === 'members') {
    const lv = (m, k) => { if (m.isAdmin) return ''; const l = (() => { if (!m.access) return 'edit'; if (LEVELS[m.access[k]]) return m.access[k]; const o = (OLD_KEYS[k] || []).map(x => m.access[x]); return o.includes('edit') ? 'edit' : o.includes('view') ? 'view' : 'none'; })();
      return `<td><span class="lvp lv-${l}">${esc(tr({none: 'ممنوع', view: 'مشاهدة', edit: 'عمل'}[l]))}</span></td>`; };
    body = `<section class="panel5"><div class="sec-h"><h2>${esc(tr('الأعضاء والصلاحيات'))}</h2><span class="lv-legend"><i class="lv-edit"></i>${esc(tr('عمل وتعديل'))} <i class="lv-view"></i>${esc(tr('مشاهدة'))} <i class="lv-none"></i>${esc(tr('ممنوع'))}</span><span class="grow"></span><button type="button" class="btn btn-rec" data-action="addMember"><span class="rb" aria-hidden="true"></span><span>${esc(tr('إضافة عضو'))}</span></button></div>
      <div class="table-wrap"><table class="tbl5"><thead><tr><th>${esc(tr('العضو'))}</th>${BOARDS.map(b => `<th>${esc(tr(b[1]))}</th>`).join('')}<th>${esc(tr('الحالة'))}</th><th><span class="sr">${esc(tr('إجراءات'))}</span></th></tr></thead><tbody>
      ${[...S.team].sort((a, b) => Number(b.isAdmin) - Number(a.isAdmin) || Number(b.active) - Number(a.active)).map(m => `<tr class="${m.active ? '' : 'off'}"><th scope="row"><span class="who">${avatar(m.name, m.id)}<span><b>${esc(m.name)}</b><small>${esc(m.isAdmin ? tr('مدير · وصول كامل') : (m.role || uName(m.unit)))}</small></span></span></th>
        ${m.isAdmin ? `<td colspan="${BOARDS.length}" class="c-gold small">${esc(tr('وصول كامل لجميع الأقسام'))}</td>` : BOARDS.map(b => lv(m, b[0])).join('')}
        <td><span class="st-dot ${m.active ? 'active' : 'rejected'}">${esc(tr(m.active ? 'فعّال' : 'موقوف'))}</span></td>
        <td class="acts">${m.id === S.me ? '' : `<button type="button" class="btn btn-ghost sm" data-action="editMember" data-id="${esc(m.id)}">${esc(tr(m.active ? 'تعديل' : 'إعادة'))}</button>${m.active ? `<button type="button" class="icon-btn sm" data-action="deleteMember" data-id="${esc(m.id)}" aria-label="${esc(tr('إيقاف العضو'))}" title="${esc(tr('إيقاف'))}"><i data-lucide="user-x"></i></button>` : ''}`}</td></tr>`).join('')}
      </tbody></table></div></section>`;
  } else if (tab === 'tags') {
    body = `<div class="adm-2"><section class="panel5"><div class="sec-h"><h2>${esc(tr('الوسوم'))}</h2><span class="grow"></span>${S.v5 ? `<button type="button" class="link" data-action="newTag"><i data-lucide="plus"></i>${esc(tr('وسم جديد'))}</button>` : ''}</div>
        <div class="tg-admin">${S.tags.length ? S.tags.map(g => `<div class="tg-row"><span class="tg" style="--tg:${esc(g.color)}">#${esc(g.name)}</span><small class="muted">${S.tasks.filter(t => t.tags.includes(g.name)).length}</small><span class="grow"></span><button type="button" class="icon-btn sm" data-action="delTag" data-id="${esc(g.id)}" aria-label="${esc(tr('حذف الوسم'))}"><i data-lucide="trash-2"></i></button></div>`).join('') : `<div class="vw-empty">${esc(tr(S.v5 ? 'لا توجد وسوم بعد' : 'بعد تحديث الداتابيس'))}</div>`}</div></section>
      </div>`;
  } else if (tab === 'weekly') {
    body = weeklyHtml();
  } else if (tab === 'finance') {
    body = `<section class="panel5"><div class="sec-h"><h2>${esc(tr('الصندوق'))}</h2></div><div id="admFin" class="adm-fin"><span class="muted small">${esc(tr('جارٍ التحميل…'))}</span></div><button type="button" class="btn btn-gold" data-action="view" data-view="finance"><i data-lucide="wallet"></i><span>${esc(tr('افتح المالية كاملة'))}</span></button></section>`;
  }
  box.innerHTML = `<div class="adm-wrap">
    <nav class="adm-nav" aria-label="${esc(tr('أقسام الإدارة'))}"><div class="kick ltr">CONTROL ROOM</div>${tabs.map(([k, l, n]) => `<button type="button" class="${tab === k ? 'on' : ''}" data-action="adminTab" data-t="${k}">${esc(tr(l))}${n ? `<em class="${k === 'approvals' ? 'hot' : ''}">${n}</em>` : ''}</button>`).join('')}</nav>
    <div class="adm-main">${!S.v5 ? `<div class="notice">${esc(tr('تتطلب بعض الميزات تحديث قاعدة البيانات (ملف supabase/2026-12-07-studio.sql).'))}</div>` : ''}${body}</div></div>`;
  if (tab === 'finance') (async () => { const el = byId('admFin'); const f = window.AskonFinance && window.AskonFinance.peek ? await window.AskonFinance.peek() : null; if (!byId('admFin')) return;
    byId('admFin').innerHTML = f && f.balance != null ? `<div class="big-num ltr ${f.balance < 0 ? 'c-err' : ''}">${esc(f.money(f.balance))}</div><div class="muted small">${esc(tr('الرصيد الحالي من الشيت المالي'))}</div>` : `<span class="muted small">${esc(tr('لا يوجد وصول إلى الجدول المالي من هذا الحساب'))}</span>`; })();
}
function openTagModal() { byId('tgName').value = ''; byId('tgColors').innerHTML = TAG_COLORS.map((c, i) => `<label class="tgc"><input type="radio" name="tgc" value="${c}" ${i === S.tags.length % TAG_COLORS.length ? 'checked' : ''}><span style="background:${c}"></span></label>`).join(''); openModal('tagModal'); setTimeout(() => byId('tgName').focus(), 200); }
async function saveTag() {
  const name = byId('tgName').value.replace(/^#+/, '').trim().slice(0, 40), color = ($('input[name=tgc]:checked') || {}).value || TAG_COLORS[0];
  if (!name || /\s/.test(name)) { toast('اسم الوسم كلمة واحدة دون فراغات', 'err'); return; }
  if (tagOf(name)) { toast('الوسم موجود', 'err'); return; }
  if (await run(sb.from('tags').insert({name, color, created_by: S.me}))) { closeModal('tagModal'); toast('أُنشئ الوسم', 'ok'); await refresh(); }
}
function delTag(id) {
  const g = S.tags.find(x => x.id === id); if (!g) return;
  confirmBox('حذف الوسم', tr('سيُزال «#{n}» من القائمة، وتحتفظ المهام المرتبطة به بالاسم كنص.', {n: g.name}), async () => { if (await run(sb.from('tags').delete().eq('id', id))) { toast('تم الحذف'); await refresh(); } }, 'حذف');
}

/* ==========================================================================
   v6 — الاستوديو الجديد، التذكيرات والإشعارات، غرفة العرض، العملاء، الملخص الأسبوعي
   ========================================================================== */
const RV_API = (window.ASKON_CONFIG && window.ASKON_CONFIG.REVIEW_API) || 'https://review.askonltd.com';
const RV_STATUS = {internal: ['مراجعة داخلية', 'gold'], changes: ['تتضمن تعديلات', 'hot'], ready: ['جاهزة للعميل', 'pos'], client: ['لدى العميل', 'blue'], approved: ['وافق العميل ✓', 'pos']};
const REMIND = [['', 'بلا تذكير'], ['0', 'في الموعد'], ['15', 'قبل ١٥ دقيقة'], ['30', 'قبل نصف ساعة'], ['60', 'قبل ساعة'], ['180', 'قبل ٣ ساعات'], ['1440', 'قبل يوم']];
const fmtTC = t => { t = Math.max(0, Math.floor(+t || 0)); const h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = t % 60; return (h ? h + ':' : '') + pad(m) + ':' + pad(s); };
const rvAssetsOf = pid => S.rAssets.filter(a => a.projectId === pid);
const rvVersionsOf = aid => S.rVersions.filter(v => v.assetId === aid).sort((a, b) => a.n - b.n);
const rvLatest = aid => { const v = rvVersionsOf(aid).filter(x => x.state === 'ready'); return v[v.length - 1] || null; };
const rvOpenClient = aid => S.rComments.filter(c => !c.resolved && c.source === 'client' && rvVersionsOf(aid).some(v => v.id === c.versionId)).length;
const fromRA = r => ({id: safeId(r.id), projectId: safeId(r.project_id), title: String(r.title || '').slice(0, 160), due: isDateStr(r.due) ? String(r.due).slice(0, 10) : '', rawLoc: String(r.raw_location || '').slice(0, 300), ownerId: r.owner_id ? safeId(r.owner_id) : '', status: RV_STATUS[r.status] ? r.status : 'internal', createdBy: r.created_by ? safeId(r.created_by) : '', at: String(r.created_at || ''), upd: String(r.updated_at || '')});
const fromRV = r => ({id: safeId(r.id), assetId: safeId(r.asset_id), n: +r.n || 1, fileKey: String(r.file_key || ''), fileName: String(r.file_name || ''), size: +r.file_size || 0, duration: +r.duration || 0, origKey: String(r.orig_key || ''), origName: String(r.orig_name || ''), origSize: +r.orig_size || 0, state: r.state === 'ready' ? 'ready' : r.state === 'archived' ? 'archived' : 'uploading', shared: r.shared === true, note: String(r.note || '').slice(0, 400), by: r.uploaded_by ? safeId(r.uploaded_by) : '', at: String(r.created_at || '')});
const fromRC = r => ({id: safeId(r.id), versionId: safeId(r.version_id), t: +r.t || 0, body: String(r.body || '').slice(0, 2000), source: r.source === 'client' ? 'client' : 'team', author: r.author ? safeId(r.author) : '', clientName: String(r.client_name || '').slice(0, 60), resolved: r.resolved === true, at: String(r.created_at || '')});
const fromRL = r => ({id: safeId(r.id), assetId: safeId(r.asset_id), token: String(r.token || '').replace(/[^a-f0-9]/g, ''), label: String(r.label || '').slice(0, 80), active: r.active !== false, expires: isDateStr(r.expires_at) ? String(r.expires_at).slice(0, 10) : '', hasPass: !!r.pass_hash, dl: r.allow_download !== false, dlAfter: !!r.download_after_approve, approvedV: r.approved_version ? safeId(r.approved_version) : '', approvedName: String(r.approved_name || '').slice(0, 60), approvedAt: String(r.approved_at || ''), at: String(r.created_at || '')});
const fromClient = r => ({id: safeId(r.id), name: String(r.name || '').slice(0, 120), sector: String(r.sector || '').slice(0, 80), ownerId: r.owner_id ? safeId(r.owner_id) : '', internal: r.internal === true, at: String(r.created_at || ''), contact: String(r.contact || '').slice(0, 120), phone: String(r.phone || '').slice(0, 40), email: String(r.email || '').slice(0, 120), notes: String(r.notes || '').slice(0, 2000)});
/* ---------- v9: الإنتاج، المعدات، المحتوى، عروض الأسعار، روابط البوابة ---------- */
const hhmm = t => t ? String(t).slice(0, 5) : '';
const fromGear = r => ({id: safeId(r.id), name: String(r.name || '').slice(0, 80), kind: String(r.kind || '').slice(0, 40), serial: String(r.serial || '').slice(0, 80), notes: String(r.notes || '').slice(0, 400), active: r.active !== false});
const fromShoot = r => { const crew = (Array.isArray(r.crew) ? r.crew : []).map(safeId).filter(Boolean); return {id: safeId(r.id), projectId: r.project_id ? safeId(r.project_id) : '', title: String(r.title || '').slice(0, 160), date: isDateStr(r.date) ? String(r.date).slice(0, 10) : '', call: hhmm(r.call_time), end: hhmm(r.end_time),
  location: String(r.location || '').slice(0, 200), map: /^https?:\/\//i.test(String(r.map_url || '')) ? String(r.map_url) : '', contact: String(r.contact || '').slice(0, 160), notes: String(r.notes || '').slice(0, 3000),
  shots: (Array.isArray(r.shots) ? r.shots : []).filter(x => x && x.text).map(cleanShot).slice(0, 120), crew, createdBy: r.created_by ? safeId(r.created_by) : '',
  status: ['prep', 'ready', 'shooting', 'done', 'filed'].includes(r.status) ? r.status : 'prep', cam: cleanCam(r.cam), site: cleanSite(r.site), roles: cleanRoles(r.crew_roles, crew), gearOut: cleanGearOut(r.gear_out), files: cleanFiles(r.files)}; };
const fromBooking = r => ({id: safeId(r.id), gearId: safeId(r.gear_id), shootId: r.shoot_id ? safeId(r.shoot_id) : '', projectId: r.project_id ? safeId(r.project_id) : '', from: String(r.date_from || '').slice(0, 10), to: String(r.date_to || '').slice(0, 10), holder: r.holder ? safeId(r.holder) : '', note: String(r.note || '').slice(0, 200)});
const fromQuote = r => ({id: safeId(r.id), seq: +r.seq || 0, clientId: r.client_id ? safeId(r.client_id) : '', toName: String(r.to_name || '').slice(0, 160), toContact: String(r.to_contact || '').slice(0, 300), projectId: r.project_id ? safeId(r.project_id) : '', title: String(r.title || '').slice(0, 160),
  items: (Array.isArray(r.items) ? r.items : []).map(x => ({d: String((x && x.d) || '').slice(0, 300), q: Math.max(0, +((x && x.q)) || 0), p: Math.max(0, +((x && x.p)) || 0)})).slice(0, 60),
  currency: ['USD', 'SYP', 'EUR'].includes(r.currency) ? r.currency : 'USD', discount: Math.max(0, +r.discount || 0), status: ['draft', 'sent', 'accepted', 'rejected'].includes(r.status) ? r.status : 'draft',
  validUntil: isDateStr(r.valid_until) ? String(r.valid_until).slice(0, 10) : '', notes: String(r.notes || '').slice(0, 3000), at: String(r.created_at || ''), doc: qDocClean(r.doc)});
const fromCLink = r => ({id: safeId(r.id), clientId: safeId(r.client_id), token: /^[a-f0-9]{36}$/.test(r.token) ? r.token : '', active: r.active !== false});
const fromContent = r => ({id: safeId(r.id), clientId: safeId(r.client_id), projectId: r.project_id ? safeId(r.project_id) : '', date: isDateStr(r.date) ? String(r.date).slice(0, 10) : '', platform: PLATFORMS[r.platform] ? r.platform : 'other', kind: CKINDS[r.kind] ? r.kind : 'post',
  title: String(r.title || '').slice(0, 160), caption: String(r.caption || '').slice(0, 4000), status: CSTATUS[r.status] ? r.status : 'planned', assetId: r.asset_id ? safeId(r.asset_id) : '', ownerId: r.owner_id ? safeId(r.owner_id) : '', link: /^https?:\/\//i.test(String(r.link || '')) ? String(r.link).slice(0, 500) : ''});
async function loadV9() {
  S.gear = []; S.shoots = []; S.bookings = []; S.quotes = []; S.invs = S.invs || []; S.invPays = S.invPays || []; S.cLinks = []; S.content = []; S.v9 = false;
  try {
    const [g, sh, b, ci, cl] = await Promise.all([sb.from('gear').select('*').order('name'), sb.from('shoots').select('*').order('date'), sb.from('gear_bookings').select('*').order('date_from'), sb.from('content_items').select('*').order('date'), sb.from('client_links').select('*').order('created_at')]);
    if (g.error || sh.error || b.error || ci.error) throw g.error || sh.error || b.error || ci.error;
    S.gear = g.data.map(fromGear); S.shoots = sh.data.map(fromShoot); S.bookings = b.data.map(fromBooking); S.content = ci.data.map(fromContent); S.cLinks = cl.error ? [] : cl.data.map(fromCLink); S.v9 = true;
    const tp = await sb.from('shoot_templates').select('*').order('created_at'); S.v9t = !tp.error; S.shTpls = tp.error ? [] : tp.data.map(r => ({id: safeId(r.id), name: String(r.name || '').slice(0, 80), shots: (Array.isArray(r.shots) ? r.shots : []).filter(x => x && x.text).map(cleanShot), cam: cleanCam(r.cam), icon: /^[a-z0-9-]{1,30}$/.test(r.icon || '') ? r.icon : 'bookmark', by: r.created_by ? safeId(r.created_by) : ''}));
    if (isAdmin()) { const q = await sb.from('quotes').select('*').order('seq', {ascending: false}); S.quotes = q.error ? [] : q.data.map(fromQuote); if (!q.error && q.data.length) S.qDocCol = 'doc' in q.data[0]; { const [ct, tp] = await Promise.all([sb.from('contracts').select('*').order('seq', {ascending: false}), sb.from('contract_templates').select('*').order('created_at', {ascending: false}).limit(1)]); S.v9c = !ct.error; S.contracts = ct.error ? [] : ct.data.map(fromContract); S.ctTpl = !tp.error && tp.data.length && tp.data[0].body && Array.isArray(tp.data[0].body.clauses) ? {...tp.data[0].body, version: String(tp.data[0].version)} : null; }
      if (!S.brand) { const br = await sb.from('brand_assets').select('key,data'); S.brand = {}; if (!br.error) br.data.forEach(r => { if (r.key === 'sign' || r.key === 'stamp') S.brand[r.key] = r.data; }); }
      await loadInvoices(); }
  } catch (e) { S.v9 = false; }
}
async function loadV6() {
  try {
    const [ra, rv, rc, cl] = await Promise.all([sb.from('review_assets').select('*').order('created_at'), sb.from('review_versions').select('*').order('n'), sb.from('review_comments').select('*').order('t').limit(5000), sb.from('clients').select('*').order('name')]);
    if (ra.error || rv.error || rc.error || cl.error) throw ra.error || rv.error || rc.error || cl.error;
    S.rAssets = ra.data.map(fromRA); S.rVersions = rv.data.map(fromRV); S.rComments = rc.data.map(fromRC); S.clients = cl.data.map(fromClient); S.v6 = true;
    const rl = await sb.from('review_links').select('*').order('created_at'); S.rLinks = rl.error ? [] : rl.data.map(fromRL);
  } catch (e) { S.rAssets = []; S.rVersions = []; S.rComments = []; S.rLinks = []; S.clients = []; S.v6 = false; }
  S.v7 = S.clients.some(c => c.internal);
  S.clients.sort((a, b) => a.name.localeCompare(b.name, 'ar'));
  S.projects.forEach(p => { const c = S.clients.find(x => x.id === p.clientId); p.client = c ? c.name : ''; });
}
async function rvApi(path, opts = {}) {
  const {data: {session}} = await sb.auth.getSession();
  const r = await fetch(RV_API + path, Object.assign({}, opts, {headers: Object.assign({authorization: 'Bearer ' + (session ? session.access_token : ''), 'content-type': 'application/json'}, opts.headers || {})}));
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'خطأ في الخادم'); return j;
}

/* ---------- الاستوديو ---------- */
function renderStudio() {
  const box = byId('studioBox'), m = me(); if (!box || !m) return;
  if (document.body.classList.contains('no-access')) { box.innerHTML = `<div class="no-access-msg"><i data-lucide="lock"></i><b>${esc(tr('لا توجد لوحات متاحة لحسابك بعد'))}</b><span>${esc(tr('تواصل مع المدير لتحديد صلاحياتك.'))}</span></div>`; return; }
  const h = new Date().getHours(), greet = h < 12 ? 'صباح الخير' : h < 17 ? 'نهارك سعيد' : 'مساء الخير';
  const mine = S.tasks.filter(t => isMine(t)), today = mine.filter(t => isOpen(t) && onDay(t, TODAY)).sort(byTime);
  const timed = today.filter(t => t.dueTime && !t.allDay), loose = today.filter(t => !t.dueTime || t.allDay);
  const nextT = timed.find(t => t.dueTime >= pad(h) + ':' + pad(new Date().getMinutes()));
  const tmr = mine.filter(t => isOpen(t) && t.dueDate === addDays(TODAY, 1)).length;
  const late = mine.filter(t => isOpen(t) && isLate(t));
  const bits = [];
  bits.push(today.length ? tr('لديك {n} مهام اليوم', {n: today.length}) : tr('لا توجد مهام اليوم'));
  if (nextT) bits.push(tr('القادم: {t} الساعة {h}', {t: nextT.title, h: nextT.dueTime}));
  if (tmr) bits.push(tr('والغد {n}', {n: tmr}));
  const shToday = S.shoots.filter(x => x.date === TODAY && (isAdmin() || x.crew.includes(S.me)));
  if (shToday.length) bits.push(tr('ولديك تصوير: {t}', {t: shToday[0].title}));
  /* يومي بالساعات */
  const hrs = timed.map(t => +t.dueTime.slice(0, 2)), nowH = h + new Date().getMinutes() / 60;
  const h0 = Math.min(9, ...hrs, Math.floor(nowH)), h1 = Math.max(18, ...hrs.map(x => x + 1), Math.ceil(nowH));
  const H = 44, lanes = []; const placed = timed.map(t => { const mm = (+t.dueTime.slice(0, 2) - h0) * 60 + +t.dueTime.slice(3, 5); let ln = lanes.findIndex(e => e <= mm); if (ln < 0) { ln = lanes.length; lanes.push(0); } lanes[ln] = mm + 50; return {t, top: mm / 60 * H, ln}; });
  const nl = Math.max(1, lanes.length);
  const day = `<div class="md-hours" style="height:${(h1 - h0) * H}px">
      ${[...Array(h1 - h0 + 1)].map((_, i) => `<div class="md-h" style="top:${i * H}px"><span class="ltr">${pad(h0 + i)}:00</span></div>`).join('')}
      ${placed.map(({t, top, ln}) => `<button type="button" class="md-ev ${t.status === 'completed' ? 'done' : ''}" data-action="openTask" data-id="${esc(t.id)}" style="top:${top}px;--ic:${esc(itemColor(t))};inset-inline-start:calc(64px + (100% - 64px) / ${nl} * ${ln});width:calc((100% - 64px) / ${nl} - 6px)"><b class="ltr">${esc(t.dueTime)}</b> ${esc(t.title)}${t.location ? `<small>${esc(t.location)}</small>` : ''}</button>`).join('')}
      ${nowH >= h0 && nowH <= h1 ? `<i class="md-now" style="top:${(nowH - h0) * H}px"></i>` : ''}
    </div>`;
  /* بدها انتباه */
  const att = [];
  late.slice(0, 4).forEach(t => att.push({ic: 'alert-triangle', cls: 'hot', html: `<b>${esc(t.title)}</b><small>${esc(tr('متأخرة من {d}', {d: fmtDate(t.dueDate)}))}</small>`, act: `data-action="openTask" data-id="${esc(t.id)}"`}));
  S.tasks.filter(t => t.blocked && isOpen(t) && (isAdmin() || isMine(t))).slice(0, 3).forEach(t => att.push({ic: 'octagon-alert', cls: 'hot', html: `<b>${esc(tr('متوقفة: {t}', {t: t.title}))}</b><small>${esc(projName(t) || '')}</small>`, act: `data-action="openTask" data-id="${esc(t.id)}"`}));
  S.shoots.filter(sh => sh.files.ready && sh.files.editor === S.me && sh.files.edSt !== 'done').forEach(sh => { const dl = sh.files.due ? dayDiff(TODAY, sh.files.due) : null; att.push({ic: 'scissors', cls: dl !== null && dl < 0 ? 'hot' : dl !== null && dl <= 1 ? 'gold' : '', html: `<b>${esc(tr('مونتاج: {t}', {t: sh.title}))}</b><small>${esc([sh.files.edSt === 'working' ? tr('قيد العمل') : sh.files.edSt === 'received' ? tr('تم استلامه') : tr('جديد'), sh.files.due ? tr('التسليم {d}', {d: fmtDate(sh.files.due)}) : '', sh.files.drive].filter(Boolean).join(' · '))}</small>`, act: `data-action="openEdit" data-id="${esc(sh.id)}"`}); });
  if (isAdmin()) S.projects.filter(p => p.payDue && p.payDue <= TODAY && ['active', 'delivered'].includes(p.status)).slice(0, 3).forEach(p => att.push({ic: 'wallet', cls: 'gold', html: `<b>${esc(tr('دفعة مستحقة: {p}', {p: p.name}))}</b><small>${esc(p.payNote || p.client || '')}</small>`, act: `data-action="openProject" data-key="${esc(p.id)}"`}));
  S.content.filter(ci => ci.status === 'ready' && ci.date >= TODAY && (isAdmin() || ci.ownerId === S.me)).slice(0, 3).forEach(ci => { const c = S.clients.find(x => x.id === ci.clientId); att.push({ic: 'layout-grid', cls: '', html: `<b>${esc(tr('محتوى بانتظار المراجعة: {t}', {t: ci.title}))}</b><small>${esc([c ? c.name : '', fmtDate(ci.date)].filter(Boolean).join(' · '))}</small>`, act: `data-action="editContent" data-id="${esc(ci.id)}"`}); });
  if (late.length > 4) att.push({ic: 'list', cls: 'hot', html: `<b>${esc(tr('و{n} متأخرات أخرى', {n: late.length - 4}))}</b>`, act: 'data-action="view" data-view="agenda"'});
  myAlerts().slice(0, 4).forEach(a => { const it = S.tasks.find(x => x.id === a.taskId); const w = mem(a.actor);
    if (a.kind === 'contract' && a.meta && a.meta.contract) { att.push({ic: 'file-signature', cls: 'pos', html: `<b>${esc(a.detail.slice(0, 90))}</b><small>${esc(tr('فعّل العقد من صفحة العقود'))}</small>`, act: `data-action="ctOpen" data-id="${esc(a.meta.contract)}"`}); return; }
    if (a.kind === 'shoot' && a.meta && a.meta.shoot) { att.push({ic: a.meta.what === 'gear' ? 'alert-triangle' : 'clapperboard', cls: a.meta.what === 'gear' ? 'neg' : '', html: `<b>${esc(alertLine(a))}</b><small>${esc(a.detail.slice(0, 90))}</small>`, act: `data-action="openShoot" data-id="${esc(a.meta.shoot)}"`}); return; }
    if (it) att.push({ic: a.kind === 'mention' ? 'at-sign' : 'message-circle', cls: '', html: `<b>${esc(alertLine(a))}</b><small>${esc(it.title)}${a.detail && ['mention', 'comment'].includes(a.kind) ? ' — ' + esc(a.detail.slice(0, 70)) : ''}</small>`, act: `data-action="openTask" data-id="${esc(it.id)}"`});
    else if (a.projectId) att.push({ic: a.kind === 'client_approved' ? 'badge-check' : 'message-square-quote', cls: a.kind === 'client_approved' ? 'pos' : 'gold', html: `<b>${esc(alertLine(a))}</b><small>${esc(a.detail.slice(0, 90))}</small>`, act: `data-action="openReviewFromAct" data-p="${esc(a.projectId)}" data-a="${esc((a.meta && a.meta.asset) || '')}"`}); });
  if (S.v6) {
    S.rAssets.filter(a => (a.ownerId === S.me || isAdmin()) && rvOpenClient(a.id)).slice(0, 4).forEach(a => att.push({ic: 'message-square-quote', cls: 'gold', html: `<b>${esc(tr('{n} ملاحظات عميل مفتوحة', {n: rvOpenClient(a.id)}))}</b><small>${esc(a.title)} · ${esc((projById(a.projectId) || {}).name || '')}</small>`, act: `data-action="openReview" data-id="${esc(a.id)}"`}));
    if (isAdmin()) S.rAssets.filter(a => a.status === 'internal' && rvLatest(a.id)).slice(0, 3).forEach(a => att.push({ic: 'clapperboard', cls: '', html: `<b>${esc(tr('نسخة V{n} بانتظار مراجعتك', {n: rvLatest(a.id).n}))}</b><small>${esc(a.title)}</small>`, act: `data-action="openReview" data-id="${esc(a.id)}"`}));
  }
  if (isAdmin()) { const pr = S.projects.filter(p => p.status === 'proposed'); if (pr.length) att.push({ic: 'hourglass', cls: 'gold', html: `<b>${esc(tr('{n} مشاريع مقترحة بانتظارك', {n: pr.length}))}</b><small>${esc(pr.map(p => p.name).slice(0, 2).join('، '))}</small>`, act: 'data-action="adminGo" data-t="approvals"'}); }
  /* المشاريع الشغّالة */
  const act = S.projects.filter(p => p.status === 'active').map(p => ({p, s: pStats(p)})).sort((a, b) => Number(b.s.risk) - Number(a.s.risk) || (a.p.deadline || '9').localeCompare(b.p.deadline || '9'));
  const strip = act.map(({p, s: x}) => `<button type="button" class="ps ${x.risk ? 'risk' : ''}" data-action="openProject" data-key="${esc(p.id)}">
      <span class="ps-h"><b>${esc(p.name)}</b><span class="ps-dot">${esc(tr(x.risk ? 'في خطر' : 'قيد السير'))}</span></span>
      <span class="ps-c">${esc(p.client || '—')}</span>
      ${x.as.length ? `<span class="dl-dots">${x.as.map(a => `<i class="ds-${dlvState(a)[2]}" title="${esc(a.title)}"></i>`).join('')}</span><span class="ps-st">${esc(tr('{a} من {b} تسليمات', {a: x.ok, b: x.as.length}))}</span>` : `<span class="bar"><i style="width:${x.pct}%"></i></span>`}
      <span class="ps-f">${x.ms ? `<span><i data-lucide="milestone"></i>${esc(x.ms.label)} · ${esc(fmtDate(x.ms.date))}</span>` : ''}${p.deadline ? `<span><i data-lucide="flag"></i>${esc(fmtDate(p.deadline))}</span>` : ''}${x.late ? `<span class="c-err">${esc(tr('{n} متأخرة', {n: x.late}))}</span>` : ''}${x.notes ? `<span class="c-gold"><i data-lucide="message-square-quote"></i>${x.notes}</span>` : ''}${x.blocked.length ? `<span class="c-err"><i data-lucide="octagon-alert"></i>${x.blocked.length}</span>` : ''}</span>
    </button>`).join('');
  let weekOpen = true; try { weekOpen = localStorage.getItem('askon_week') !== '0'; } catch (e) {}
  box.innerHTML = `
  <div class="today-line"><div><div class="kick ltr">${esc(new Date().toLocaleDateString('en-GB', {weekday: 'long', day: '2-digit', month: 'long'}).toUpperCase())}</div>
    <h1>${esc(tr(greet))} ${esc(m.name)}</h1><p>${esc(bits.join('، '))}.</p></div>
    <div class="tl-stats"><div><b class="ltr">${today.length}</b><span>${esc(tr('اليوم'))}</span></div><div><b class="ltr">${mine.filter(isOpen).length}</b><span>${esc(tr('مفتوح'))}</span></div><div class="${late.length ? 'hot' : ''}"><b class="ltr">${late.length}</b><span>${esc(tr('متأخر'))}</span></div>${shToday.length ? `<div class="fu"><b class="ltr">${shToday.length}</b><span>${esc(tr('تصوير'))}</span></div>` : ''}</div></div>
  ${level('studio') === 'edit' ? quickBox('studio') : ''}
  <div class="st2">
    <section class="panel5 myday" aria-labelledby="mdH"><div class="sec-h"><h2 id="mdH">${esc(tr('يومي'))}</h2><span class="muted small">${esc(fullDate(TODAY))}</span><span class="grow"></span><button type="button" class="link" data-action="addOnDay" data-d="${TODAY}"><i data-lucide="plus"></i>${esc(tr('أضف لليوم'))}</button></div>
      ${timed.length ? day : `<div class="vw-empty">${esc(tr('لا توجد مواعيد بوقت محدد اليوم'))}</div>`}
      ${loose.length ? `<div class="md-loose"><div class="pg-h">${esc(tr('بأي وقت اليوم'))}</div>${loose.map(t => itemRow(t, {time: false})).join('')}</div>` : ''}
    </section>
    <section class="panel5 attn" aria-labelledby="atH"><div class="sec-h"><h2 id="atH">${esc(tr('تحتاج متابعة'))}</h2>${att.length ? `<em class="cnt">${att.length}</em>` : ''}<span class="grow"></span>${att.length > 7 ? `<button type="button" class="link" data-action="toggleNotif">${esc(tr('و{n} المزيد', {n: att.length - 7}))}</button>` : ''}${myAlerts().length ? `<button type="button" class="link" data-action="markSeen">${esc(tr('تحديد كمقروء'))}</button>` : ''}</div>
      ${att.length ? att.slice(0, 7).map(x => `<button type="button" class="at-i ${x.cls}" ${x.act}><i data-lucide="${x.ic}"></i><span>${x.html}</span></button>`).join('') : `<div class="all-good"><i data-lucide="badge-check"></i><b>${esc(tr('كل شيء على ما يرام'))}</b><span>${esc(tr('لا يوجد ما يتطلب إجراءً منك الآن'))}</span></div>`}
    </section>
  </div>
  ${S.v9 ? (() => { const shs = S.shoots.filter(x => x.date >= TODAY && x.date <= addDays(TODAY, 7)).sort((a, b) => (a.date + a.call).localeCompare(b.date + b.call)).slice(0, 4);
      const cts = S.content.filter(ci => ci.date >= TODAY && ci.date <= addDays(TODAY, 2) && ci.status !== 'published').sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5);
      return `<div class="st3"><section class="panel5"><div class="sec-h"><h2>${esc(tr('تصوير قريب'))}</h2><span class="grow"></span><button type="button" class="link" data-action="view" data-view="production">${esc(tr('الإنتاج'))}</button></div>${shs.length ? shs.map(shootRow).join('') : `<div class="vw-empty">${esc(tr('لا يوجد تصوير هذا الأسبوع'))}</div>`}</section>
        <section class="panel5"><div class="sec-h"><h2>${esc(tr('محتوى اليوم والغد'))}</h2><span class="grow"></span><button type="button" class="link" data-action="view" data-view="content">${esc(tr('التقويم'))}</button></div>${cts.length ? cts.map(ci => { const c = S.clients.find(x => x.id === ci.clientId), st = CSTATUS[ci.status]; return `<button type="button" class="row9" data-action="editContent" data-id="${esc(ci.id)}"><span class="ct-pi st-${ci.status}"><i data-lucide="${PLATFORMS[ci.platform][1]}"></i></span><span class="r-main"><b>${esc(ci.title)}</b><small>${esc([c ? c.name : '', ci.date === TODAY ? tr('اليوم') : dayName(ci.date)].filter(Boolean).join(' · '))}</small></span><span class="pill9 ${st[1]}">${esc(tr(st[0]))}</span></button>`; }).join('') : `<div class="vw-empty">${esc(tr('لا يوجد نشر قريب'))}</div>`}</section></div>`; })() : ''}
  <section class="strip5" aria-labelledby="psH"><div class="sec-h"><h2 id="psH">${esc(tr('المشاريع الجارية'))}</h2><span class="muted small">${act.length}</span><span class="grow"></span><button type="button" class="link" data-action="view" data-view="projects">${esc(tr('كل المشاريع'))}</button></div>
    <div class="ps-row">${strip || `<div class="vw-empty">${esc(tr('لا توجد مشاريع جارية'))}</div>`}</div></section>
  <section class="tl5 ${weekOpen ? '' : 'folded'}" aria-labelledby="tl5H"><div class="sec-h"><button type="button" class="fold" data-action="toggleWeek" aria-expanded="${weekOpen}"><i data-lucide="chevron-down"></i><h2 id="tl5H">${esc(tr('هذا الأسبوع'))}</h2></button><span class="ltr muted small">WEEK ${esc(isoWeek(weekStart(0)))}</span><span class="grow"></span><button type="button" class="link" data-action="view" data-view="agenda">${esc(tr('افتح الأجندة'))}</button></div>
    ${weekOpen ? weekTimeline() : ''}</section>
  ${isAdmin() ? `<section class="pulse" aria-labelledby="puH"><div class="sec-h"><h2 id="puH">${esc(tr('نبض الشركة'))}</h2><span class="lock-tag"><i data-lucide="lock"></i>${esc(tr('للمدير فقط'))}</span></div>${pulseHtml()}</section>` : ''}`;
  if (isAdmin()) fillPulseCash();
}
function weekTimeline() {
  const ws = weekStart(0), days = [...Array(7)].map((_, i) => addDays(ws, i)), we = addDays(ws, 6);
  const wk = S.tasks.filter(x => isMine(x) && itemDays(x).some(d => d >= ws && d <= we));
  const lanes = [['timed', 'مواعيد', x => !x.allDay && x.dueTime], ['allday', 'طول اليوم', x => x.allDay], ['tasks', 'مهام', x => !x.allDay && !x.dueTime]];
  let row = 2;
  const tracks = lanes.map(([k, l, f]) => {
    const items = wk.filter(f).sort(byTime); if (!items.length) return '';
    const ends = [], placed = items.map(x => { const ds = itemDays(x).filter(d => d >= ws && d <= we), a = dayDiff(ws, ds[0]), n = ds.length;
      let ln = ends.findIndex(e => e < a); if (ln < 0) { ln = ends.length; ends.push(a + n - 1); } else ends[ln] = a + n - 1; return {x, a, n, ln}; });
    const r0 = row; row += ends.length;
    return `<div class="tl5-lab" style="grid-row:${r0} / span ${ends.length}">${esc(tr(l))}</div>` + placed.map(({x, a, n, ln}) =>
      `<button type="button" class="tl5-clip ${x.status === 'completed' ? 'done' : ''} ${isLate(x) ? 'late' : ''}" data-action="openTask" data-id="${esc(x.id)}" style="grid-column:${a + 2} / span ${n};grid-row:${r0 + ln};--ic:${esc(itemColor(x))}" title="${esc(x.title)}">${k === 'timed' ? `<span class="ltr">${esc(x.dueTime)}</span> ` : ''}${esc(x.title)}</button>`).join('');
  }).join('');
  const todayCol = days.indexOf(TODAY);
  return `<div class="tl5-scroll"><div class="tl5-grid">
      <div></div>${days.map(d => `<button type="button" class="tl5-day ${d === TODAY ? 'today' : ''}" data-action="goDay" data-d="${d}">${esc(dayName(d))} <b class="ltr">${dayNum(d)}</b></button>`).join('')}
      ${tracks || `<div class="tl5-empty" style="grid-row:2">${esc(tr('لا توجد مهام هذا الأسبوع.'))}</div>`}
      ${todayCol >= 0 ? `<i class="tl5-head" style="--c:${todayCol}"></i>` : ''}
    </div></div>`;
}
function pulseHtml() {
  const ws = weekStart(0), we = addDays(ws, 6), people = S.team.filter(x => x.active);
  const load = people.map(p => { const its = S.tasks.filter(t => isOpen(t) && isMine(t, p.id)); return {p, week: its.filter(t => itemDays(t).some(d => d >= ws && d <= we)).length, today: its.filter(t => onDay(t, TODAY)).length, late: its.filter(isLate).length}; }).sort((a, b) => b.week - a.week);
  const mx = Math.max(1, ...load.map(x => x.week));
  const deliv = projectList().filter(p => p.status === 'active' && p.deadline && p.deadline >= TODAY && p.deadline <= addDays(TODAY, 14)).sort((a, b) => a.deadline.localeCompare(b.deadline));
  const atClient = S.v6 ? S.rAssets.filter(a => a.status === 'client') : [];
  return `<div class="pu-grid">
    <div class="panel5"><div class="sec-h"><h3>${esc(tr('توزيع المهام هذا الأسبوع'))}</h3></div>${load.map(x => `<button type="button" class="pu-row" data-action="agendaOf" data-id="${esc(x.p.id)}">${avatar(x.p.name, x.p.id)}<b>${esc(x.p.name)}</b><span class="pu-bar"><i style="width:${Math.round(x.week / mx * 100)}%"></i></span><em class="ltr">${x.week}</em>${x.late ? `<span class="tg hot">${x.late}</span>` : ''}</button>`).join('')}</div>
    <div class="panel5"><div class="sec-h"><h3>${esc(tr('تسليمات المشاريع (أسبوعين)'))}</h3></div>${deliv.length ? deliv.map(p => `<button type="button" class="pu-d" data-action="openProject" data-key="${esc(p.id)}"><span class="ltr">${esc(fmtDate(p.deadline))}</span><b>${esc(p.name)}</b><small>${esc(tr('بعد {n} يوم', {n: dayDiff(TODAY, p.deadline)}))}</small></button>`).join('') : `<div class="vw-empty">${esc(tr('لا توجد تسليمات قريبة'))}</div>`}
      ${atClient.length ? `<div class="pg-h">${esc(tr('لدى العميل للمراجعة'))}</div>${atClient.map(a => `<button type="button" class="pu-d" data-action="openReview" data-id="${esc(a.id)}"><i data-lucide="clapperboard"></i><b>${esc(a.title)}</b><small>${esc((projById(a.projectId) || {}).name || '')}</small></button>`).join('')}` : ''}</div>
    <div class="panel5 pu-cash"><div class="sec-h"><h3>${esc(tr('الصندوق'))}</h3></div><div id="puCash"><span class="muted small">…</span></div><button type="button" class="link" data-action="view" data-view="finance">${esc(tr('افتح المالية'))}</button></div>
  </div>`;
}
async function fillPulseCash() {
  const f = window.AskonFinance && window.AskonFinance.peek ? await window.AskonFinance.peek() : null, el = byId('puCash'); if (!el) return;
  el.innerHTML = f && f.balance != null ? `<div class="big-num ltr ${f.balance < 0 ? 'c-err' : ''}">${esc(f.money(f.balance))}</div><div class="muted small">${esc(tr('الرصيد الحالي'))}</div>` : `<span class="muted small">${esc(tr('لا يوجد وصول إلى الجدول المالي'))}</span>`;
}

/* ---------- التذكيرات (داخل المنصة) + الإشعارات (Web Push) ---------- */
function remindAt(t) { if (t.remindBefore == null || !t.dueDate) return null; const d = new Date(t.dueDate + 'T' + (t.dueTime && !t.allDay ? t.dueTime : '09:00') + ':00'); return new Date(d.getTime() - t.remindBefore * 60e3); }
let remindShown = new Set(); try { remindShown = new Set(JSON.parse(localStorage.getItem('askon_reminded') || '[]')); } catch (e) {}
function checkReminders() {
  if (!S.me || !S.tasks.length) return;
  const now = Date.now();
  S.tasks.filter(t => isOpen(t) && isMine(t)).forEach(t => {
    const r = remindAt(t); if (!r) return; const key = t.id + '@' + r.getTime();
    if (r.getTime() <= now && r.getTime() > now - 15 * 60e3 && !remindShown.has(key)) {
      remindShown.add(key);
      toast(tr('⏰ تذكير: {t}', {t: t.title}) + (t.dueTime && !t.allDay ? ' · ' + t.dueTime : ''), 'ok');
      try { if (!localStorage.getItem('askon_push') && 'Notification' in window && Notification.permission === 'granted' && document.hidden && navigator.serviceWorker) navigator.serviceWorker.ready.then(r => r.showNotification('⏰ ' + t.title, {body: t.dueTime ? tr('الساعة {h}', {h: t.dueTime}) : '', tag: 'r:' + t.id, data: {url: location.origin + '/#task=' + t.id}})); } catch (e) {}
    }
  });
  try { localStorage.setItem('askon_reminded', JSON.stringify([...remindShown].slice(-200))); } catch (e) {}
}
setInterval(checkReminders, 30e3);
const pushSupported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
async function registerSW() { if (!('serviceWorker' in navigator) || window.ASKON_DEMO) return null; try { return await navigator.serviceWorker.register('/sw.js'); } catch (e) { return null; } }
async function enablePush() {
  if (!pushSupported()) { toast(/iPhone|iPad/.test(navigator.userAgent) ? 'على iPhone: أضف المنصة إلى الشاشة الرئيسية (مشاركة ← إضافة إلى الشاشة الرئيسية)، ثم افتحها من هناك وجرّب' : 'هذا المتصفح لا يدعم الإشعارات', 'err'); return; }
  const perm = await Notification.requestPermission(); if (perm !== 'granted') { toast('يجب السماح بالإشعارات من إعدادات المتصفح', 'err'); return; }
  try {
    const reg = await registerSW() || await navigator.serviceWorker.ready;
    const {key} = await fetch(RV_API + '/api/vapid').then(r => r.json());
    const sub = await reg.pushManager.subscribe({userVisibleOnly: true, applicationServerKey: Uint8Array.from(atob(key.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((key.length + 3) % 4)), c => c.charCodeAt(0))});
    const j = sub.toJSON();
    const {error} = await sb.from('push_subs').upsert({user_id: S.me, endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth, ua: navigator.userAgent.slice(0, 160)}, {onConflict: 'endpoint'});
    if (error) throw error;
    try { localStorage.setItem('askon_push', '1'); } catch (e) {}
    await rvApi('/api/push/test', {method: 'POST', body: '{}'}).catch(() => {});
    toast('تم تفعيل الإشعارات على هذا الجهاز ✓', 'ok'); renderPushItem();
  } catch (e) { toast(tr('تعذّر تفعيل الإشعارات: {e}', {e: e.message || ''}), 'err'); }
}
function renderPushItem() { const el = byId('pushItem'); if (!el) return; let on = false; try { on = !!localStorage.getItem('askon_push') && Notification.permission === 'granted'; } catch (e) {} el.querySelector('span').textContent = tr(on ? 'الإشعارات مفعّلة ✓ (تجربة)' : 'تفعيل الإشعارات على هذا الجهاز'); }
async function pushToggle() { let on = false; try { on = !!localStorage.getItem('askon_push') && Notification.permission === 'granted'; } catch (e) {} if (on) { await rvApi('/api/push/test', {method: 'POST', body: '{}'}).then(() => toast('أُرسل إشعار تجريبي')).catch(e => toast(e.message, 'err')); } else enablePush(); }
/* المدير: ربط خادم الإشعارات بالداتابيس — مرة وحدة، لحاله */
async function ensureCronLink() {
  if (!isAdmin() || !S.v6 || window.ASKON_DEMO) return;
  try { if (localStorage.getItem('askon_cron_v1')) return; } catch (e) {}
  try { const j = await rvApi('/api/setup', {method: 'POST', body: '{}'}); const {error} = await sb.rpc('askon_set_secret', {k: 'cron', v: j.cron}); if (!error) localStorage.setItem('askon_cron_v1', '1'); } catch (e) {}
}

/* ---------- قسم التسليمات: كل تسليمات الشركة، مرتبة حسب «الدور عند مين» ---------- */
const DLV_COLS = [
  ['none', 'بانتظار أول نسخة', 'الدور على المونتير', 'film'],
  ['internal', 'مراجعة داخلية', 'الدور على المراجِع', 'eye'],
  ['changes', 'تعديلات مطلوبة', 'الدور على المونتير', 'scissors'],
  ['client', 'لدى العميل', 'بانتظار رد العميل', 'send']
];
const dlvOpenOn = v => v ? S.rComments.filter(c => c.versionId === v.id && !c.resolved) : [];
/* المرحلة من نفس حالة غرفة المونتاج: نسخة جديدة ← مراجعة، ملاحظة ← تعديلات، مشاركة ← لدى العميل */
function dlvStage(a) {
  if (a.status === 'approved') return 'done';
  const v = rvLatest(a.id); if (!v) return 'none';
  if (a.status === 'changes' || dlvOpenOn(v).some(c => c.source === 'client')) return 'changes';
  return a.status === 'client' ? 'client' : 'internal';
}
function dlvMyTurn(a) {
  const st = dlvStage(a), p = projById(a.projectId);
  if (st === 'none' || st === 'changes') return a.ownerId ? a.ownerId === S.me : isAdmin();
  return st === 'internal' && (isAdmin() || !!(p && p.leadId === S.me));
}
const dlvList = () => S.rAssets.filter(a => { const p = projById(a.projectId); return p && p.status !== 'rejected'; });
const dlvMine = () => dlvList().filter(dlvMyTurn);
const dlvApproval = a => { const l = S.rLinks.filter(x => x.assetId === a.id && x.approvedAt).sort((x, y) => y.approvedAt.localeCompare(x.approvedAt))[0]; return {name: l ? l.approvedName : '', at: l ? l.approvedAt : a.upd || a.at}; };
function dlvSince(a, st) {
  const v = rvLatest(a.id); if (!v) return a.at;
  return st === 'internal' ? v.at : (a.upd || v.at);
}
const dlvDays = iso => Math.max(0, dayDiff(isoDate(new Date(iso)), TODAY));
const daysAgo = n => n === 0 ? tr('منذ اليوم') : n === 1 ? tr('منذ يوم') : n === 2 ? tr('منذ يومين') : n <= 10 ? tr('منذ {n} أيام', {n}) : tr('منذ {n} يوماً', {n});
/* صورة من الفيديو: المقطع نفسه موقوف عند أول ثانية، ويُحمَّل فقط عند ظهور البطاقة */
const DLV_VID = new Map();
let dlvIO = null;
async function dlvThumb(host) {
  const id = host.dataset.v; let el = DLV_VID.get(id);
  if (!el) {
    if (window.ASKON_DEMO) return;
    el = document.createElement('video'); el.muted = true; el.playsInline = true; el.preload = 'metadata'; el.tabIndex = -1; el.setAttribute('aria-hidden', 'true');
    DLV_VID.set(id, el);
    el.addEventListener('loadeddata', () => { el.classList.add('ok'); });
    el.addEventListener('error', () => { DLV_VID.delete(id); el.remove(); });
    try { const j = await rvApi('/api/team/media', {method: 'POST', body: JSON.stringify({v: id, kind: 'review'})}); el.src = j.url + '#t=1'; }
    catch (e) { DLV_VID.delete(id); return; }
  }
  const now = host.isConnected ? host : $(`#dlvBox [data-v="${id}"]`); if (now && el.parentNode !== now) now.prepend(el);
}
function dlvThumbs() {
  if (dlvIO) dlvIO.disconnect();
  dlvIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { dlvIO.unobserve(e.target); dlvThumb(e.target); } }), {rootMargin: '120px'});
  $$('#dlvBox [data-v]').forEach(h => { if (DLV_VID.has(h.dataset.v)) dlvThumb(h); else dlvIO.observe(h); });
}
function dlvCard(a, st) {
  const p = projById(a.projectId), v = rvLatest(a.id), ow = mem(a.ownerId), up = rvVersionsOf(a.id).some(x => x.state === 'uploading');
  const vids = rvVersionsOf(a.id).map(x => x.id), notes = S.rComments.filter(c => !c.resolved && vids.includes(c.versionId)).length;
  const turn = dlvMyTurn(a), days = dlvDays(dlvSince(a, st)), left = a.due ? dayDiff(TODAY, a.due) : null;
  return `<article class="dv-card ${turn ? 'mine' : ''}">
    <button type="button" class="dv-main" data-action="openReview" data-id="${esc(a.id)}">
      <span class="dv-th ${v ? '' : 'empty'}" ${v ? `data-v="${esc(v.id)}"` : ''}><i data-lucide="${v ? 'play' : 'film'}"></i>${v ? `<b class="ltr">V${v.n}</b>` : ''}${v && v.duration ? `<em class="ltr">${esc(fmtTC(v.duration))}</em>` : ''}</span>
      <span class="dv-t">${esc(a.title)}</span>
      <span class="dv-tags">${turn ? `<span class="tg">${esc(tr('دورك'))}</span>` : ''}${notes ? `<span class="tg gold">${esc(tr('ملاحظات مفتوحة: {n}', {n: notes}))}</span>` : st === 'changes' ? `<span class="tg pos">${esc(tr('عولجت الملاحظات، بانتظار نسخة جديدة'))}</span>` : ''}${st === 'none' && up ? `<span class="tg blue">${esc(tr('جارٍ الرفع…'))}</span>` : ''}${left !== null ? `<span class="tg ${left < 0 ? 'hot' : left <= 2 ? 'gold' : 'quiet'}">${esc(leftText(left))}</span>` : ''}</span>
      <span class="dv-f">${ow ? `${avatar(ow.name, ow.id)}<span>${esc(firstOf(ow.name))}</span>` : `<span>${esc(tr('بلا مونتير'))}</span>`}<span class="grow"></span><time class="${st === 'client' && days >= 3 ? 'slow' : ''}">${esc(daysAgo(days))}</time></span>
    </button>
    <button type="button" class="dv-p" data-action="openProject" data-key="${esc(p.id)}" title="${esc(tr('فتح صفحة المشروع'))}">${esc([p.client, p.name].filter(Boolean).join(' · '))}</button>
  </article>`;
}
function renderDeliveries() {
  const box = byId('dlvBox'); if (!box || !S.me) return;
  if (!S.v6) { box.innerHTML = `<div class="ph9"><div><h1>${esc(tr('التسليمات'))}</h1></div></div><div class="notice">${esc(tr('تعذّر تحميل التسليمات. أعد تحميل الصفحة.'))}</div>`; return; }
  const all = dlvList(), clients = S.clients.filter(c => all.some(a => projById(a.projectId).clientId === c.id)), owners = S.team.filter(m => all.some(a => a.ownerId === m.id));
  if (S.dlvClient && !clients.some(c => c.id === S.dlvClient)) S.dlvClient = '';
  if (S.dlvOwner && !owners.some(m => m.id === S.dlvOwner)) S.dlvOwner = '';
  const base = all.filter(a => (!S.dlvClient || projById(a.projectId).clientId === S.dlvClient) && (!S.dlvOwner || a.ownerId === S.dlvOwner));
  const turnN = base.filter(dlvMyTurn).length, list = S.dlvScope === 'turn' ? base.filter(dlvMyTurn) : S.dlvScope === 'own' ? base.filter(a => a.ownerId === S.me) : base;
  const by = {none: [], internal: [], changes: [], client: [], done: []}; list.forEach(a => by[dlvStage(a)].push(a));
  DLV_COLS.forEach(([k]) => by[k].sort((a, b) => Number(dlvMyTurn(b)) - Number(dlvMyTurn(a)) || (a.due || '9').localeCompare(b.due || '9') || dlvSince(a, k).localeCompare(dlvSince(b, k))));
  by.done.sort((a, b) => dlvApproval(b).at.localeCompare(dlvApproval(a).at));
  const openN = all.filter(a => a.status !== 'approved').length, mineN = dlvMine().length, canNew = isAdmin() || canEditProj() || level('studio') === 'edit';
  const filtering = S.dlvScope !== 'all' || S.dlvClient || S.dlvOwner, done = S.dlvAll ? by.done : by.done.slice(0, 6);
  box.innerHTML = `
  <div class="ph9"><div><h1>${esc(tr('التسليمات'))}</h1><p>${esc([tr('تسليمات مفتوحة: {n}', {n: openN}), mineN ? tr('بانتظار إجراء منك: {n}', {n: mineN}) : tr('لا شيء بانتظارك')].join(' · '))}</p></div><span class="grow"></span>
    ${canNew ? `<button type="button" class="btn btn-rec" data-action="newDelivery"><i data-lucide="plus"></i><span>${esc(tr('تسليم جديد'))}</span></button>` : ''}</div>
  <div class="dv-bar"><div class="seg">${[['all', 'الكل', 0], ['turn', 'دوري الآن', turnN], ['own', 'تسليماتي', 0]].map(([k, l, n]) => `<button type="button" class="${S.dlvScope === k ? 'on' : ''}" data-action="dlvScope" data-f="${k}" aria-pressed="${S.dlvScope === k}">${esc(tr(l))}${n ? ` <em>${n}</em>` : ''}</button>`).join('')}</div>
    <select class="input sm" data-change="dlvClient" aria-label="${esc(tr('العميل'))}"><option value="">${esc(tr('كل العملاء'))}</option>${clients.map(c => `<option value="${esc(c.id)}" ${S.dlvClient === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>
    <select class="input sm" data-change="dlvOwner" aria-label="${esc(tr('المونتير'))}"><option value="">${esc(tr('كل المونتيرين'))}</option>${owners.map(m => `<option value="${esc(m.id)}" ${S.dlvOwner === m.id ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}</select>
    ${filtering ? `<button type="button" class="link" data-action="dlvReset">${esc(tr('إلغاء التصفية'))}</button>` : ''}</div>
  ${!list.length ? `<div class="vw-empty">${esc(tr(filtering ? 'لا توجد تسليمات مطابقة لهذه التصفية.' : 'لا توجد تسليمات بعد. كل فيديو يُسلّم للعميل يُعدّ تسليماً (ريل، نسخة مربعة، تيزر…).'))}</div>` : `
  <div class="dv-board">${DLV_COLS.map(([k, l, who, ic]) => `<section class="dv-col dv-${k} ${by[k].length ? '' : 'nil'}"><header><i data-lucide="${ic}"></i><div><h2>${esc(tr(l))}</h2><small>${esc(tr(who))}</small></div><b class="ltr">${by[k].length}</b></header>${by[k].map(a => dlvCard(a, k)).join('') || `<p class="dv-nil">${esc(tr('لا يوجد شيء هنا'))}</p>`}</section>`).join('')}</div>
  ${by.done.length ? `<section class="card9 dv-done"><div class="sec-h"><h2>${esc(tr('معتمدة'))}</h2><span class="tg pos">${by.done.length}</span><span class="muted small">${esc(tr('وافق عليها العميل وجاهزة للتنزيل'))}</span></div>
    ${done.map(a => { const p = projById(a.projectId), ap = dlvApproval(a), v = rvLatest(a.id);
      return `<button type="button" class="row9" data-action="openReview" data-id="${esc(a.id)}"><span class="dv-ok"><i data-lucide="check"></i></span><span class="r-main"><b>${esc(a.title)}</b><small>${esc([p.client, p.name, v ? 'V' + v.n : ''].filter(Boolean).join(' · '))}</small></span><small class="muted">${esc([ap.name, ap.at ? agoText(ap.at) : ''].filter(Boolean).join(' · '))}</small><i data-lucide="chevron-left" class="flip-r"></i></button>`; }).join('')}
    ${by.done.length > 6 ? `<button type="button" class="link pt-more" data-action="dlvAll">${esc(tr(S.dlvAll ? 'أقل' : 'عرض الكل ({n})', {n: by.done.length}))}</button>` : ''}</section>` : ''}`}`;
  dlvThumbs();
}

/* ---------- غرفة العرض: داخل صفحة المشروع ---------- */
function reviewSection(p) {
  if (!S.v6 || !p.id) return '';
  const as = rvAssetsOf(p.id), canW = level('projects') !== 'none' && (isAdmin() || level('studio') === 'edit' || level('projects') === 'edit');
  return `<section class="rv-sec" aria-labelledby="rvH"><div class="sec-h"><h2 id="rvH"><i data-lucide="clapperboard"></i> ${esc(tr('غرفة العرض'))}</h2><span class="muted small">${esc(tr('نسخ الفيديو، وملاحظات دقيقة بالثانية، ورابط للعميل'))}</span><span class="grow"></span>${canW ? `<button type="button" class="btn btn-rec sm" data-action="newAsset"><span class="rb" aria-hidden="true"></span><span>${esc(tr('تسليم جديد'))}</span></button>` : ''}</div>
    ${as.length ? `<div class="rv-grid">${as.map(a => { const v = rvLatest(a.id), up = rvVersionsOf(a.id).some(x => x.state === 'uploading'), oc = rvOpenClient(a.id), st = RV_STATUS[a.status], ow = mem(a.ownerId);
      return `<button type="button" class="rv-card" data-action="openReview" data-id="${esc(a.id)}"><span class="rv-th"><span class="ltr">${v ? 'V' + v.n : up ? '…' : '—'}</span>${v && v.duration ? `<em class="ltr">${esc(fmtTC(v.duration))}</em>` : ''}</span>
        <span class="rv-t"><b>${esc(a.title)}</b><span class="tg ${st[1]}">${esc(tr(st[0]))}</span><small>${esc([ow ? ow.name : '', v ? agoText(v.at) : tr('لم يُرفع شيء بعد')].filter(Boolean).join(' · '))}${oc ? ` · <span class="c-gold">${esc(tr('{n} ملاحظات العميل', {n: oc}))}</span>` : ''}</small></span></button>`; }).join('')}</div>`
      : `<div class="vw-empty">${esc(tr('لا توجد تسليمات بعد. «تسليم جديد» = فيديو للمراجعة أو للإرسال إلى العميل.'))}</div>`}
  </section>`;
}
/* ---------- غرفة العرض: المشغّل ---------- */
const RV = {id: null, v: null, filter: 'all', cap: null, up: null};
function openReview(id) { const a = S.rAssets.find(x => x.id === id); if (!a) return; RV.id = id; const vs = rvVersionsOf(id).filter(x => x.state === 'ready'); RV.v = vs.length ? vs[vs.length - 1].id : null; RV.cap = null; RV.filter = 'all'; renderReview(true); openModal('reviewRoom'); }
function rvCanManage() { return isAdmin() || level('projects') === 'edit'; }
function renderReview(fresh) {
  const a = S.rAssets.find(x => x.id === RV.id), box = byId('rvBox'); if (!a || !box) return;
  const p = projById(a.projectId), vs = rvVersionsOf(a.id), v = vs.find(x => x.id === RV.v), st = RV_STATUS[a.status];
  const links = S.rLinks.filter(l => l.assetId === a.id), canW = isAdmin() || level('studio') === 'edit' || level('projects') === 'edit';
  const cs = v ? S.rComments.filter(c => c.versionId === v.id && (RV.filter === 'all' || (RV.filter === 'open' ? !c.resolved : c.source === RV.filter))).sort((x, y) => x.t - y.t) : [];
  const uploading = vs.filter(x => x.state === 'uploading');
  box.innerHTML = `
  <header class="rr-head">
    <button type="button" class="icon-btn" data-action="closeReview2" aria-label="${esc(tr('إغلاق'))}"><i data-lucide="x"></i></button>
    <div class="rr-t"><div class="kick ltr">REVIEW ROOM · ${esc(p ? p.name : '')}</div><h2>${esc(a.title)}</h2></div>
    <span class="tg ${st[1]}">${esc(tr(st[0]))}</span><span class="grow"></span>
    <div class="seg">${vs.filter(x => x.state !== 'uploading').map(x => `<button type="button" class="${x.id === RV.v ? 'on' : ''}${x.state === 'archived' ? ' arch' : ''}" ${x.state === 'archived' ? `title="${esc(tr('حُذف الفيديو، والملاحظات محفوظة'))}"` : ''} data-action="rvVersion" data-id="${esc(x.id)}">V${x.n}${x.shared ? ' <i class="sh-dot" title="' + esc(tr('مشاركة مع العميل')) + '"></i>' : ''}</button>`).join('') || `<button type="button" disabled>—</button>`}</div>
    ${canW ? `<button type="button" class="btn btn-ghost" data-action="rvUpload"><i data-lucide="upload"></i><span>${esc(tr('رفع نسخة جديدة'))}</span></button>` : ''}
    ${rvCanManage() && v && v.state === 'ready' && !v.shared ? `<button type="button" class="btn btn-gold" data-action="rvShare"><i data-lucide="send"></i><span>${esc(tr('جاهزة للعميل'))}</span></button>` : ''}
    ${isAdmin() || a.createdBy === S.me ? `<button type="button" class="icon-btn" data-action="rvDelAsset" title="${esc(tr('حذف الفيديو بالكامل'))}" aria-label="${esc(tr('حذف الفيديو بالكامل'))}"><i data-lucide="trash-2"></i></button>` : ''}
    ${rvCanManage() ? `<button type="button" class="btn btn-rec" data-action="rvLinks"><span class="rb" aria-hidden="true"></span><span>${esc(tr('رابط العميل'))}${links.length ? ` · ${links.filter(l => l.active).length}` : ''}</span></button>` : ''}
  </header>
  ${uploading.length || RV.up ? `<div class="rr-up">${RV.up ? `<b>${esc(RV.up.label)}</b><span class="bar"><i style="width:${RV.up.pct}%"></i></span><em class="ltr">${RV.up.pct}%</em>` : `<span class="muted small">${esc(tr('توجد نسخة لم يكتمل رفعها.'))}</span>${uploading.map(x => `<button type="button" class="link small" data-action="rvDropVersion" data-id="${esc(x.id)}">${esc(tr('احذف V{n} المفقودة', {n: x.n}))}</button>`).join('')}`}</div>` : ''}
  <div class="rr-body">
    <section class="rr-stage">
      ${v && v.state === 'archived' ? `<div class="rr-empty rr-arch"><i data-lucide="archive"></i><b>${esc(tr('فيديو V{n} تم الحذف', {n: v.n}))}</b><span>${esc(tr('حُذف تلقائياً عند رفع نسخة أحدث لتوفير المساحة، والملاحظات عليه محفوظة للتأكد من تنفيذها.'))}</span>${isAdmin() || v.by === S.me ? `<button type="button" class="link small c-err" data-action="rvDropVersion" data-id="${esc(v.id)}">${esc(tr('احذف V{n} مع ملاحظاتها', {n: v.n}))}</button>` : ''}</div>`
      : v ? `<video id="rvVideo" controls playsinline preload="metadata"></video>
      <div class="rr-tl" id="rvTl" aria-label="${esc(tr('الجدول الزمني'))}"><div class="track"></div><div class="fill" id="rvFill"></div><div id="rvMk"></div><div class="head" id="rvHead"></div></div>
      <div class="rr-tlbar"><span class="ltr tc" id="rvNow">00:00</span><span class="grow"></span><span class="lg"><i class="mk-team"></i>${esc(tr('الفريق'))}</span><span class="lg"><i class="mk-client"></i>${esc(tr('العميل'))}</span>${v.origKey ? `<button type="button" class="link small" data-action="rvDownload"><i data-lucide="download"></i>${esc(tr('الأصلية'))} <span class="ltr">${esc(fmtSize(v.origSize))}</span></button>` : ''}${isAdmin() || v.by === S.me ? `<button type="button" class="link small c-err" data-action="rvDropVersion" data-id="${esc(v.id)}"><i data-lucide="trash-2"></i>${esc(tr('حذف V{n}', {n: v.n}))}</button>` : ''}</div>
      ${v.note ? `<div class="notice small">${esc(v.note)}</div>` : ''}`
      : `<div class="rr-empty"><i data-lucide="film"></i><b>${esc(tr('لا توجد نسخة بعد'))}</b><span>${esc(tr('ارفع نسخة المراجعة (MP4)، والنسخة الأصلية اختيارياً'))}</span>${canW ? `<button type="button" class="btn btn-rec" data-action="rvUpload"><span class="rb"></span><span>${esc(tr('رفع V1'))}</span></button>` : ''}</div>`}
    </section>
    <aside class="rr-side">
      ${v ? `<div class="seg sm">${[['all', 'الكل'], ['open', 'مفتوحة'], ['team', 'الفريق'], ['client', 'العميل']].map(([k, l]) => `<button type="button" class="${RV.filter === k ? 'on' : ''}" data-action="rvFilter" data-f="${k}">${esc(tr(l))}</button>`).join('')}</div>
      <div class="rr-list">${cs.length ? cs.map(c => { const au = mem(c.author), mineC = c.author === S.me;
        return `<div class="rc ${c.source} ${c.resolved ? 'done' : ''}"><button type="button" class="rc-t ltr" data-action="rvSeek" data-t="${c.t}">${esc(fmtTC(c.t))}</button>
          <div class="rc-b"><div class="rc-h"><b>${esc(c.source === 'client' ? (c.clientName || tr('العميل')) : (au ? au.name : tr('عضو')))}</b>${c.source === 'client' ? `<span class="tg gold">${esc(tr('عميل'))}</span>` : ''}<time>${esc(agoText(c.at))}</time></div><p>${esc(c.body)}</p></div>
          <span class="rc-a">${canW ? `<button type="button" class="ir-chk" style="--ic:var(--pos)" data-action="rvResolve" data-id="${esc(c.id)}" aria-pressed="${c.resolved}" aria-label="${esc(tr(c.resolved ? 'إعادة فتحها' : 'تم التعديل'))}"><i data-lucide="check"></i></button>` : ''}${mineC || isAdmin() ? `<button type="button" class="cmt-x" data-action="rvDelComment" data-id="${esc(c.id)}" aria-label="${esc(tr('حذف'))}"><i data-lucide="x"></i></button>` : ''}</span></div>`; }).join('') : `<div class="vw-empty">${esc(tr(RV.filter === 'all' ? 'لا توجد ملاحظات على هذه النسخة بعد' : 'لا يوجد شيء هنا'))}</div>`}</div>
      ${canW && v.state !== 'archived' ? `<div class="rr-cmp"><div class="rr-at">${esc(tr('ملاحظة عند'))} <span class="qa-chip ltr" id="rvCap">00:00</span><span class="grow"></span><span class="muted small" id="rvPaused"></span></div>
        <textarea id="rvBody" class="input" rows="2" maxlength="2000" placeholder="${esc(tr('اكتب الملاحظة… يتوقف الفيديو تلقائياً عند اللحظة'))}" aria-label="${esc(tr('ملاحظة'))}"></textarea>
        <button type="button" class="btn btn-primary" data-action="rvSend">${esc(tr('أضف الملاحظة'))}</button></div>` : ''}` : ''}
    </aside>
  </div>`;
  icons();
  if (v && v.state !== 'archived') {
    const vid = byId('rvVideo');
    rvApi('/api/team/media', {method: 'POST', body: JSON.stringify({v: v.id, kind: 'review'})}).then(j => { if (byId('rvVideo') === vid) { vid.src = j.url; if (RV.seek) { vid.currentTime = RV.seek; RV.seek = null; } } }).catch(e => toast(tr('تعذّر تشغيل الفيديو: {e}', {e: e.message}), 'err'));
    vid.addEventListener('timeupdate', rvTick); vid.addEventListener('loadedmetadata', () => { rvMarks(); rvTick(); });
    const tl = byId('rvTl'); tl.onpointerdown = e => { rvSeekAt(e); tl.setPointerCapture(e.pointerId); tl.onpointermove = rvSeekAt; }; tl.onpointerup = () => { tl.onpointermove = null; };
    const ta = byId('rvBody'); if (ta) { ta.addEventListener('focus', () => { if (!vid.paused) vid.pause(); RV.cap = vid.currentTime || 0; byId('rvCap').textContent = fmtTC(RV.cap); byId('rvPaused').textContent = tr('⏸ موقوف'); }); ta.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) rvSend(); }); }
  }
}
function rvPos(t) { const vid = byId('rvVideo'); return vid && vid.duration ? Math.max(0, Math.min(100, t / vid.duration * 100)) : 0; }
function rvTick() { const vid = byId('rvVideo'); if (!vid) return; byId('rvNow').textContent = fmtTC(vid.currentTime) + (vid.duration ? ' / ' + fmtTC(vid.duration) : ''); byId('rvFill').style.width = rvPos(vid.currentTime) + '%'; byId('rvHead').style.insetInlineStart = rvPos(vid.currentTime) + '%'; const ta = byId('rvBody'); if (ta && document.activeElement !== ta) byId('rvCap').textContent = fmtTC(vid.currentTime); }
function rvSeekAt(e) { const vid = byId('rvVideo'), r = byId('rvTl').getBoundingClientRect(); let x = (e.clientX - r.left) / r.width; if (document.documentElement.dir === 'rtl') x = 1 - x; if (vid.duration) vid.currentTime = Math.max(0, Math.min(1, x)) * vid.duration; }
function rvMarks() { const el = byId('rvMk'); if (!el) return; el.innerHTML = S.rComments.filter(c => c.versionId === RV.v).map(c => `<button type="button" class="mk ${c.source} ${c.resolved ? 'done' : ''}" style="inset-inline-start:${rvPos(c.t)}%" data-action="rvSeek" data-t="${c.t}" title="${esc(fmtTC(c.t) + ' — ' + c.body.slice(0, 60))}" aria-label="${esc(fmtTC(c.t))}"></button>`).join(''); $$('#rvMk .mk').forEach(b => b.addEventListener('pointerdown', e => e.stopPropagation())); }
function rvSeek(t) { const vid = byId('rvVideo'); if (!vid) return; vid.currentTime = +t; vid.play().catch(() => {}); }
async function rvSend() {
  const ta = byId('rvBody'), body = ta ? ta.value.trim() : '', vid = byId('rvVideo'); if (!body || !RV.v) return;
  const t = RV.cap != null ? RV.cap : (vid ? vid.currentTime : 0);
  const d = await run(sb.from('review_comments').insert({version_id: RV.v, t: Math.round(t * 10) / 10, body: body.slice(0, 2000), source: 'team', author: S.me})); if (!d) return;
  S.rComments.push(fromRC(d[0])); RV.cap = null; RV.seek = vid ? vid.currentTime : null;
  const a = S.rAssets.find(x => x.id === RV.id);
  if (a && a.status === 'internal') { await sb.from('review_assets').update({status: 'changes', updated_at: new Date().toISOString()}).eq('id', a.id); a.status = 'changes'; }
  if (a && a.ownerId && a.ownerId !== S.me) { try { await sb.from('activity').insert({actor: S.me, kind: 'comment', detail: `${a.title} @ ${fmtTC(t)}: ${body.slice(0, 120)}`, targets: [a.ownerId], project_id: a.projectId, meta: {asset: a.id, asset_title: a.title, t}}); } catch (e) {} }
  renderReview();
}
async function rvResolve(id) { const c = S.rComments.find(x => x.id === id); if (!c) return; c.resolved = !c.resolved; const vid = byId('rvVideo'); RV.seek = vid ? vid.currentTime : null; renderReview(); await run(sb.from('review_comments').update({resolved: c.resolved, resolved_by: c.resolved ? S.me : null}).eq('id', id)); }
async function rvDelComment(id) { if (!await run(sb.from('review_comments').delete().eq('id', id))) return; S.rComments = S.rComments.filter(x => x.id !== id); const vid = byId('rvVideo'); RV.seek = vid ? vid.currentTime : null; renderReview(); }
async function rvShare() {
  const a = S.rAssets.find(x => x.id === RV.id), v = S.rVersions.find(x => x.id === RV.v); if (!a || !v) return;
  if (!await run(sb.from('review_versions').update({shared: true}).eq('id', v.id))) return;
  await sb.from('review_assets').update({status: 'client', updated_at: new Date().toISOString()}).eq('id', a.id);
  v.shared = true; a.status = 'client'; toast(tr('V{n} تمت مشاركتها مع العميل', {n: v.n}), 'ok');
  if (!S.rLinks.some(l => l.assetId === a.id && l.active)) await rvNewLink(true); else { renderReview(); rvShowLinks(); }
}
async function rvDownload() { const v = S.rVersions.find(x => x.id === RV.v); if (!v) return; try { const j = await rvApi('/api/team/media', {method: 'POST', body: JSON.stringify({v: v.id, kind: 'orig'})}); location.href = j.url; } catch (e) { toast(e.message, 'err'); } }
async function rvDropVersion(id) {
  const v = S.rVersions.find(x => x.id === id); if (!v) return;
  confirmBox('حذف النسخة', tr('سيتم حذف V{n} وملفاتها وملاحظاتها نهائياً.', {n: v.n}), async () => {
    try { await rvApi('/api/del', {method: 'POST', body: JSON.stringify({v: id})}); } catch (e) {}
    if (await run(sb.from('review_versions').delete().eq('id', id))) { toast('تم الحذف'); await refresh(); if (RV.v === id) RV.v = (rvLatest(RV.id) || {}).id || null; renderReview(); }
  }, 'حذف');
}
async function rvWipeFiles(versionIds) { for (const id of versionIds) { try { await rvApi('/api/del', {method: 'POST', body: JSON.stringify({v: id})}); } catch (e) {} } }
function rvDelAsset() {
  const a = S.rAssets.find(x => x.id === RV.id); if (!a) return;
  const vs = rvVersionsOf(a.id);
  confirmBox('حذف الفيديو', tr('سيُحذف «{t}» بجميع نسخه ({n}) مع ملفاته وملاحظاته وروابط العميل نهائياً، ويبقى المشروع كما هو.', {t: a.title, n: vs.length}), async () => {
    await rvWipeFiles(vs.map(v => v.id));
    if (await run(sb.from('review_assets').delete().eq('id', a.id))) { closeModal('reviewRoom'); RV.id = null; toast('حُذف الفيديو'); await refresh(); }
  }, 'حذف');
}
/* رفع نسخة: نسخة مراجعة (MP4) + أصلية اختيارية — على قطع بتكمّل إذا انقطع النت */
function rvUploadDialog() { byId('upReview').value = ''; byId('upOrig').value = ''; byId('upNote').value = ''; byId('upInfo').textContent = ''; openModal('uploadModal'); }
function fileDuration(file) { return new Promise(res => { try { const v = document.createElement('video'), u = URL.createObjectURL(file); v.preload = 'metadata'; v.onloadedmetadata = () => { res(isFinite(v.duration) ? v.duration : 0); URL.revokeObjectURL(u); }; v.onerror = () => { res(0); URL.revokeObjectURL(u); }; v.src = u; setTimeout(() => res(0), 8000); } catch (e) { res(0); } }); }
async function uploadFile(vid, kind, file, label, base, span) {
  const st = await rvApi('/api/up/start', {method: 'POST', body: JSON.stringify({v: vid, kind, name: file.name, size: file.size, type: file.type || 'video/mp4'})});
  const n = Math.max(1, Math.ceil(file.size / st.part)), parts = [];
  const {data: {session}} = await sb.auth.getSession();
  for (let i = 0; i < n; i++) {
    const blob = file.slice(i * st.part, Math.min(file.size, (i + 1) * st.part));
    let ok = false, err;
    for (let tries = 0; tries < 4 && !ok; tries++) {
      try {
        const res = await new Promise((resolve, reject) => {
          const x = new XMLHttpRequest(); x.open('PUT', `${RV_API}/api/up/part?key=${encodeURIComponent(st.key)}&id=${encodeURIComponent(st.id)}&n=${i + 1}`);
          x.setRequestHeader('authorization', 'Bearer ' + session.access_token);
          x.upload.onprogress = e => { if (e.lengthComputable) { RV.up = {label, pct: Math.round(base + span * ((i * st.part + e.loaded) / file.size))}; rvUpTick(); } };
          x.onload = () => x.status < 300 ? resolve(JSON.parse(x.responseText)) : reject(new Error('part ' + x.status)); x.onerror = () => reject(new Error('network')); x.send(blob);
        });
        parts.push(res); ok = true;
      } catch (e) { err = e; await new Promise(r => setTimeout(r, 1500 * (tries + 1))); }
    }
    if (!ok) { await rvApi('/api/up/abort', {method: 'POST', body: JSON.stringify({key: st.key, id: st.id})}).catch(() => {}); throw err; }
  }
  const done = await rvApi('/api/up/done', {method: 'POST', body: JSON.stringify({key: st.key, id: st.id, parts})});
  return {key: done.key, size: done.size};
}
function rvUpTick() { const box = $('.rr-up'); if (box && RV.up) { box.querySelector('b').textContent = RV.up.label; box.querySelector('.bar i').style.width = RV.up.pct + '%'; box.querySelector('em').textContent = RV.up.pct + '%'; } else if (RV.up) renderReview(); }
async function startUpload() {
  const fr = byId('upReview').files[0], fo = byId('upOrig').files[0], note = byId('upNote').value.trim().slice(0, 400);
  if (!fr) { toast('اختر نسخة المراجعة (MP4)', 'err'); return; }
  if (!/mp4|quicktime|webm/i.test(fr.type) && !/\.(mp4|m4v|mov|webm)$/i.test(fr.name)) { toast('يجب أن تكون نسخة المراجعة بصيغة MP4', 'err'); return; }
  if (fr.size > 5 * 1024 ** 3) { toast('حجم نسخة المراجعة أكبر من 5 غيغابايت', 'err'); return; }
  if (fo && !/\.(mp4|m4v|mov|webm|mxf|mkv|avi|wav|mp3|m4a|jpe?g|png|tiff?|webp|pdf|zip)$/i.test(fo.name)) { toast('نوع النسخة الأصلية غير مدعوم. اضغط الملف بصيغة ZIP ثم ارفعه', 'err'); return; }
  if (fo && fo.size > 50 * 1024 ** 3) { toast('حجم النسخة الأصلية أكبر من 50 غيغابايت', 'err'); return; }
  if (RV.up) { toast('يوجد رفع قيد التنفيذ', 'err'); return; }
  const a = S.rAssets.find(x => x.id === RV.id); if (!a) return;
  closeModal('uploadModal');
  const n = Math.max(0, ...rvVersionsOf(a.id).map(x => x.n)) + 1, dur = await fileDuration(fr);
  const d = await run(sb.from('review_versions').insert({asset_id: a.id, n, state: 'uploading', note: note || null, uploaded_by: S.me, duration: dur ? Math.round(dur * 10) / 10 : null})); if (!d) return;
  const vid = d[0].id; S.rVersions.push(fromRV(d[0]));
  const total = fr.size + (fo ? fo.size : 0), spanR = fo ? Math.round(fr.size / total * 100) : 100;
  RV.up = {label: tr('جارٍ رفع V{n} — نسخة المراجعة', {n}), pct: 0}; renderReview();
  window.onbeforeunload = () => tr('يوجد رفع قيد التنفيذ');
  try {
    const r = await uploadFile(vid, 'review', fr, tr('جارٍ رفع V{n} — نسخة المراجعة', {n}), 0, spanR);
    const upd = {file_key: r.key, file_name: fr.name.slice(0, 200), file_size: r.size, mime: (fr.type || 'video/mp4').slice(0, 80)};
    if (fo) { const o = await uploadFile(vid, 'orig', fo, tr('جارٍ رفع V{n} — النسخة الأصلية', {n}), spanR, 100 - spanR); Object.assign(upd, {orig_key: o.key, orig_name: fo.name.slice(0, 200), orig_size: o.size}); }
    upd.state = 'ready';
    if (!await run(sb.from('review_versions').update(upd).eq('id', vid))) throw new Error('db');
    await sb.from('review_assets').update({status: 'internal', updated_at: new Date().toISOString()}).eq('id', a.id);
    try { await rvApi('/api/archive', {method: 'POST', body: JSON.stringify({v: vid})}); } catch (e) {}
    const admins = S.team.filter(x => x.isAdmin && x.active && x.id !== S.me).map(x => x.id);
    if (admins.length) { try { await sb.from('activity').insert({actor: S.me, kind: 'review_ready', detail: `${a.title} V${n}`, targets: admins, project_id: a.projectId, meta: {asset: a.id, asset_title: a.title}}); } catch (e) {} }
    RV.up = null; window.onbeforeunload = null; toast(tr('تم رفع V{n} ✓', {n}), 'ok');
    await refresh(); RV.v = vid; renderReview();
  } catch (e) { RV.up = null; window.onbeforeunload = null; toast(tr('وقف الرفع: {e}. يمكنك حذف النسخة غير المكتملة وإعادة الرفع.', {e: e.message || ''}), 'err'); await refresh(); renderReview(); }
}
/* روابط الزبون */
function rvLinkUrl(l) { return `${RV_API}/r/${l.token}`; }
function rvShowLinks() {
  const a = S.rAssets.find(x => x.id === RV.id); if (!a) return;
  const links = S.rLinks.filter(l => l.assetId === a.id), shared = rvVersionsOf(a.id).filter(v => v.shared && v.state === 'ready');
  byId('lkBox').innerHTML = `
    ${shared.length ? `<p class="muted small">${esc(tr('يرى العميل: {v}', {v: shared.map(v => 'V' + v.n).join('، ')}))}</p>` : `<p class="notice small">${esc(tr('لا توجد نسخة «جاهزة للعميل» بعد، وسيرى العميل رسالة بذلك.'))}</p>`}
    ${links.map(l => `<div class="lk ${l.active ? '' : 'off'}">
      <div class="lk-url"><input class="input ltr" readonly value="${esc(rvLinkUrl(l))}" aria-label="${esc(tr('الرابط'))}"><button type="button" class="btn btn-primary sm" data-action="lkCopy" data-id="${esc(l.id)}">${esc(tr('نسخ'))}</button><a class="btn btn-ghost sm" href="https://wa.me/?text=${encodeURIComponent(tr('مرحباً، هذا رابط مراجعة «{t}» من آسكون، يمكنكم مشاهدة الفيديو وكتابة ملاحظاتكم على أي لحظة منه: ', {t: a.title}) + rvLinkUrl(l))}" target="_blank" rel="noopener">WhatsApp</a></div>
      ${l.approvedAt ? `<div class="banner-ok">${esc(tr('✓ {n} وافق على V{v} — {d}', {n: l.approvedName || tr('العميل'), v: (S.rVersions.find(v => v.id === l.approvedV) || {}).n || '?', d: fmtDate(l.approvedAt.slice(0, 10))}))}</div>` : ''}
      <div class="lk-opts">
        <label class="field check"><input type="checkbox" data-change="lkActive" data-id="${esc(l.id)}" ${l.active ? 'checked' : ''}><span>${esc(tr('الرابط فعّال'))}</span></label>
        <label class="field"><span>${esc(tr('تنزيل النسخة الأصلية'))}</span><select class="input sm" data-change="lkDl" data-id="${esc(l.id)}"><option value="after" ${!l.dl && l.dlAfter ? 'selected' : ''}>${esc(tr('بعد الموافقة فقط'))}</option><option value="always" ${l.dl ? 'selected' : ''}>${esc(tr('دائماً'))}</option><option value="never" ${!l.dl && !l.dlAfter ? 'selected' : ''}>${esc(tr('لا'))}</option></select></label>
        <label class="field"><span>${esc(tr('ينتهي بـ'))}</span><input type="date" class="input sm" data-change="lkExp" data-id="${esc(l.id)}" value="${esc(l.expires)}"></label>
        <label class="field"><span>${esc(tr(l.hasPass ? 'كلمة مرور (موجودة — اكتب كلمة جديدة أو اتركها فارغة لإزالتها)' : 'كلمة مرور (اختياري)'))}</span><input type="text" class="input sm" maxlength="60" data-change="lkPass" data-id="${esc(l.id)}" placeholder="${esc(l.hasPass ? '••••' : '')}"></label>
      </div></div>`).join('')}
    <button type="button" class="btn btn-ghost" data-action="lkNew"><i data-lucide="plus"></i><span>${esc(tr(links.length ? 'رابط آخر' : 'إنشاء رابط'))}</span></button>`;
  openModal('linkModal'); icons();
}
async function rvNewLink(show) {
  const a = S.rAssets.find(x => x.id === RV.id); if (!a) return;
  const d = await run(sb.from('review_links').insert({asset_id: a.id, created_by: S.me, allow_download: false, download_after_approve: true})); if (!d) return;
  S.rLinks.push(fromRL(d[0])); renderReview(); rvShowLinks();
}
async function lkUpdate(id, patch, label) { if (await run(sb.from('review_links').update(patch).eq('id', id))) { const l = S.rLinks.find(x => x.id === id); if (l) Object.assign(l, {active: patch.active ?? l.active, dl: patch.allow_download ?? l.dl, dlAfter: patch.download_after_approve ?? l.dlAfter, expires: patch.expires_at !== undefined ? (patch.expires_at || '').slice(0, 10) : l.expires}); toast(label || 'تم الحفظ'); } }

/* ---------- الملخص الأسبوعي (للمدير) ---------- */
function weeklyHtml() {
  const off = S.weekOff || 0, ws = weekStart(off), we = addDays(ws, 6), inW = iso => iso && iso.slice(0, 10) >= ws && iso.slice(0, 10) <= we;
  const doneActs = dedupeById(S.activity.filter(a => a.kind === 'status' && a.detail === 'completed' && inW(a.at)));
  const done = doneActs.map(a => S.tasks.find(t => t.id === a.taskId)).filter(t => t && t.status === 'completed');
  const late = S.tasks.filter(t => isOpen(t) && t.dueDate && t.dueDate < (off === 0 ? TODAY : addDays(we, 1)));
  const next = S.tasks.filter(t => isOpen(t) && t.dueDate && t.dueDate > we && t.dueDate <= addDays(we, 7)).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const created = S.tasks.filter(t => inW(t.createdAt)).length;
  const byPerson = S.team.filter(x => x.active).map(p => ({p, d: done.filter(t => isMine(t, p.id)).length, l: late.filter(t => isMine(t, p.id)).length})).filter(x => x.d || x.l).sort((a, b) => b.d - a.d);
  const proj = S.projects.filter(p => p.status === 'active').map(p => { const x = pStats(p); return {p, x, done: x.ts.filter(t => !isOpen(t)).length, total: x.ts.length}; });
  const rvActs = S.activity.filter(a => ['client_comment', 'client_approved', 'review_ready'].includes(a.kind) && inW(a.at));
  const props = S.projects.filter(p => inW(p.createdAt) && ['proposed', 'active', 'rejected'].includes(p.status) && p.proposedBy);
  const li = t => `<li><button type="button" class="link" data-action="openTask" data-id="${esc(t.id)}">${esc(t.title)}</button><small>${esc([projName(t), assigneesOf(t).map(a => a.name).join('، '), t.dueDate ? fmtDate(t.dueDate) : ''].filter(Boolean).join(' · '))}</small></li>`;
  return `<div class="wk-head"><div class="seg">${[[-1, 'الأسبوع الماضي'], [0, 'هذا الأسبوع']].map(([k, l]) => `<button type="button" class="${off === k ? 'on' : ''}" data-action="weekOff" data-o="${k}">${esc(tr(l))}</button>`).join('')}</div><span class="muted ltr">${esc(fmtDate(ws))} – ${esc(fmtDate(we))}</span><span class="grow"></span><button type="button" class="btn btn-ghost" data-action="printWeekly"><i data-lucide="printer"></i><span>${esc(tr('طباعة / PDF'))}</span></button></div>
  <div class="wk-sheet" id="wkSheet">
    <div class="wk-title"><div class="kick ltr">ASKON · WEEKLY</div><h2>${esc(tr('الملخص الأسبوعي'))}</h2><span class="muted">${esc(fullDate(ws))} – ${esc(fullDate(we))}</span></div>
    <div class="wk-kpis"><div><b class="ltr">${done.length}</b><span>${esc(tr('منجزة'))}</span></div><div class="${late.length ? 'hot' : ''}"><b class="ltr">${late.length}</b><span>${esc(tr('متأخرة'))}</span></div><div><b class="ltr">${next.length}</b><span>${esc(tr('الأسبوع القادم'))}</span></div><div><b class="ltr">${created}</b><span>${esc(tr('أُضيفت'))}</span></div></div>
    <div class="wk-cols">
      <section><h3>✓ ${esc(tr('المنجز'))}</h3>${done.length ? `<ul>${done.slice(0, 40).map(li).join('')}</ul>` : `<p class="muted">—</p>`}</section>
      <section><h3>⚠ ${esc(tr('المتأخر'))}</h3>${late.length ? `<ul>${late.slice(0, 40).map(li).join('')}</ul>` : `<p class="muted">${esc(tr('لا توجد مهام متأخرة 👏'))}</p>`}</section>
      <section><h3>→ ${esc(tr('القادم'))}</h3>${next.length ? `<ul>${next.slice(0, 40).map(li).join('')}</ul>` : `<p class="muted">—</p>`}</section>
    </div>
    <div class="wk-cols two">
      <section><h3>${esc(tr('الفريق'))}</h3>${byPerson.length ? `<table class="tbl5 sm"><thead><tr><th>${esc(tr('العضو'))}</th><th>${esc(tr('إنجاز'))}</th><th>${esc(tr('متأخر'))}</th></tr></thead><tbody>${byPerson.map(x => `<tr><th scope="row">${esc(x.p.name)}</th><td>${x.d}</td><td class="${x.l ? 'c-err' : ''}">${x.l}</td></tr>`).join('')}</tbody></table>` : `<p class="muted">—</p>`}</section>
      <section><h3>${esc(tr('المشاريع الجارية'))}</h3>${proj.length ? `<ul>${proj.map(x => `<li><button type="button" class="link" data-action="openProject" data-key="${esc(x.p.id)}">${esc(x.p.name)}</button><small>${esc([x.p.client, x.x.as.length ? tr('{a} من {b} تسليمات', {a: x.x.ok, b: x.x.as.length}) : `${x.done}/${x.total}`, x.p.deadline ? tr('التسليم {d}', {d: fmtDate(x.p.deadline)}) : ''].filter(Boolean).join(' · '))}</small></li>`).join('')}</ul>` : `<p class="muted">—</p>`}
        ${rvActs.length || props.length ? `<h3>${esc(tr('غرفة العرض والاقتراحات'))}</h3><ul>${rvActs.slice(0, 12).map(a => `<li>${esc(alertLine(a))}<small>${esc(a.detail.slice(0, 80))}</small></li>`).join('')}${props.map(p => `<li>${esc(tr('اقتراح: {n}', {n: p.name}))}<small>${esc(tr({proposed: 'بانتظار', active: 'مقبول', rejected: 'مرفوض'}[p.status]))}</small></li>`).join('')}</ul>` : ''}</section>
    </div>
  </div>`;
}
function dedupeById(list) { const seen = new Set(); return list.filter(a => { if (seen.has(a.taskId)) return false; seen.add(a.taskId); return true; }); }

/* ---------- روابط مباشرة (#task= / #project= / #admin=) ---------- */
function handleHash(h) {
  h = h || location.hash; if (!h || h.length < 2 || !S.me) return;
  const q = new URLSearchParams(h.slice(1));
  if (q.get('task') && S.tasks.some(t => t.id === q.get('task'))) openDrawer(q.get('task'));
  else if (q.get('project')) { S.projKey = q.get('project'); S.view = ''; setView('projects'); if (q.get('review')) setTimeout(() => openReview(q.get('review')), 200); }
  else if (q.get('admin')) { S.adminTab = q.get('admin'); setView('admin'); }
  history.replaceState(null, '', location.pathname + location.search);
}
window.addEventListener('hashchange', () => handleHash());
if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', e => { if (e.data && e.data.open) { const u = new URL(e.data.open, location.origin); handleHash(u.hash); } });

/* ==========================================================================
   الأحداث (بدون أي معالجات inline — متوافق مع CSP الصارم)
   ========================================================================== */
const A = {
  view: el => { $$('.modal.open').forEach(m => m.classList.remove('open')); syncScroll(); setView(el.dataset.view); }, openSidebar: () => setSidebar(true), closeSidebar: () => setSidebar(false),
  newTask: el => openComposer('task', {status: el.dataset.status}),
  openTask: el => openDrawer(el.dataset.id),
  goTask: el => { byId('notifWrap').classList.remove('open'); openDrawer(el.dataset.id); },
  closeDrawer: () => closeDrawer(), startEdit, deleteTask, toggleSop: el => toggleSop(+el.dataset.index),
  pickFiles: () => byId('fileInput').click(), removePending: el => { D.pending.splice(+el.dataset.i, 1); renderDrawerExtras(); },
  downloadAtt: el => downloadAtt(el.dataset.id), deleteAtt: el => deleteAtt(el.dataset.id),
  toggleNotif: () => byId('notifWrap').classList.toggle('open'),
  newNote: () => openComposer('idea'), editNote: el => openComposer('idea', {id: el.dataset.id}),
  convertNote: el => convertNote(el.dataset.id), togglePin: el => togglePin(el.dataset.id), react: el => react(el.dataset.id, el.dataset.e),
  deleteNote: el => confirmBox('حذف الملاحظة', 'هل تريد حذف هذه الملاحظة نهائياً؟', async () => { if (await run(sb.from('notes').delete().eq('id', el.dataset.id))) { toast('تم الحذف'); await refresh(); } }, 'حذف'),
  editMember: el => openMember(el.dataset.id), addMember: () => openMember(null), setLevel, preset: applyPreset, saveMember, closeMember: () => closeModal('memberModal'), deleteMember: el => deleteMember(el.dataset.id),
  cfOk: () => { const f = confirmCb; confirmCb = null; closeModal('confirmModal'); if (f) f(); },
  cfCancel: () => { confirmCb = null; closeModal('confirmModal'); },
  logout: () => logout(), toggleTheme: () => { toggleTheme(); themeIcon(); }, exportData, toggleLang: () => setLang(LANG === 'ar' ? 'en' : 'ar'),
  markSeen: () => { markSeen(); renderCurrent(); renderNotifs(); renderKpis(); icons(); },
  goDay: el => { S.agWeek = Math.floor(dayDiff(weekStart(0), el.dataset.d) / 7); setView('agenda'); },
  projFilter: el => { S.projStatus = el.dataset.f; renderProjects(); icons(); },
  openProject: el => { byId('searchPop').hidden = true; S.projKey = el.dataset.key; S.quoteKey = null; S.qDraft = null; if (S.view !== 'projects') { S.view = ''; setView('projects'); } else { renderProjects(); icons(); window.scrollTo({top: 0}); } },
  qaOpen: el => qaOpen(el.dataset.ctx), toggleDone: el => toggleDone(el.dataset.id), startItem: el => startItem(el.dataset.id),
  agWho: el => { S.agWho = el.dataset.w; renderAgenda(); icons(); }, agWeek: el => { const d = +el.dataset.d; S.agWeek = d === 0 ? 0 : S.agWeek + d; renderAgenda(); icons(); },
  agTag: el => { S.agTag = S.agTag === el.dataset.t ? '' : el.dataset.t; renderAgenda(); icons(); },
  agendaOf: el => { byId('searchPop').hidden = true; S.agWho = el.dataset.id === S.me ? 'me' : el.dataset.id; S.agWeek = 0; setView('agenda'); },
  addOnDay: el => openComposer('task', {due: el.dataset.d}),
  newTag: () => openTagModal(), saveTag, closeTag: () => closeModal('tagModal'), delTag: el => delTag(el.dataset.id),
  approveProject: el => approveProject(el.dataset.id), rejectProject: el => rejectProject(el.dataset.id), confirmReject, closeReview: () => closeModal('reviewModal'),
  ideaSort: el => { S.ideaSort = el.dataset.s; renderIdeas(); icons(); }, ideaUnit: el => { S.ideaUnit = el.dataset.u; renderIdeas(); icons(); },
  openIdea: el => { byId('searchPop').hidden = true; S.ideaSel = el.dataset.id; if (S.view !== 'ideas') setView('ideas'); else { renderIdeas(); icons(); } },
  closeIdea: () => { S.ideaSel = null; renderIdeas(); icons(); },
  sendIdeaComment: el => sendIdeaComment(el.dataset.id), promoteIdea: el => promoteIdea(el.dataset.id),
  adminTab: el => { S.adminTab = el.dataset.t; renderAdmin(); icons(); },
  toggleMe: () => { byId('meWrap').classList.toggle('open'); renderPushItem(); },
  logoHome: async el => { el.classList.add('spin'); S.projKey = null; S.clientKey = null; closeAllLayers(); setView('studio'); await refresh(); setTimeout(() => el.classList.remove('spin'), 500); },
  openReview: el => { byId('searchPop').hidden = true; openReview(el.dataset.id); },
  openReviewFromAct: el => { byId('notifWrap').classList.remove('open'); if (el.dataset.a && S.rAssets.some(a => a.id === el.dataset.a)) openReview(el.dataset.a); else { S.projKey = el.dataset.p; S.view = ''; setView('projects'); } },
  newAsset: () => openComposer('asset'), newDelivery: () => openComposer('asset', {pick: true}),
  dlvScope: el => { S.dlvScope = el.dataset.f; renderDeliveries(); icons(); }, dlvReset: () => { S.dlvScope = 'all'; S.dlvClient = ''; S.dlvOwner = ''; renderDeliveries(); icons(); }, dlvAll: () => { S.dlvAll = !S.dlvAll; renderDeliveries(); icons(); }, editAsset: el => openComposer('asset', {id: el.dataset.id}),
  closeReview2: () => { const v = byId('rvVideo'); if (v) v.pause(); closeModal('reviewRoom'); renderCurrent(); renderKpis(); icons(); },
  rvVersion: el => { RV.v = el.dataset.id; RV.cap = null; renderReview(); }, rvUpload: () => rvUploadDialog(), startUpload, closeUpload: () => closeModal('uploadModal'),
  rvShare, rvLinks: () => rvShowLinks(), lkNew: () => rvNewLink(true), closeLinks: () => closeModal('linkModal'),
  lkCopy: el => { const l = S.rLinks.find(x => x.id === el.dataset.id); if (l) navigator.clipboard.writeText(rvLinkUrl(l)).then(() => toast('نسخ الرابط ✓', 'ok')).catch(() => toast(rvLinkUrl(l))); },
  rvFilter: el => { RV.filter = el.dataset.f; const v = byId('rvVideo'); RV.seek = v ? v.currentTime : null; renderReview(); },
  rvSeek: el => rvSeek(el.dataset.t), rvSend, rvResolve: el => rvResolve(el.dataset.id), rvDelComment: el => rvDelComment(el.dataset.id), rvDownload, rvDelAsset, rvDropVersion: el => rvDropVersion(el.dataset.id),
  toggleWeek: () => { try { localStorage.setItem('askon_week', localStorage.getItem('askon_week') === '0' ? '1' : '0'); } catch (e) {} renderStudio(); icons(); },
  adminGo: el => { S.adminTab = el.dataset.t; setView('admin'); },
  openClient: el => { byId('searchPop').hidden = true; if (S.clientKey !== el.dataset.id) { S.cliTab = 'projects'; S.portalOpen = false; } S.clientKey = el.dataset.id; S.projKey = null; S.quoteKey = null; if (S.view !== 'projects') { S.view = ''; setView('projects'); } else { renderProjects(); icons(); window.scrollTo({top: 0}); } },
  goClients: () => { S.clientKey = null; S.projKey = null; S.quoteKey = null; S.qDraft = null; renderProjects(); icons(); window.scrollTo({top: 0}); },
  newClient: () => openComposer('client'), editClient: el => openComposer('client', {id: el.dataset.id}),
  newProjectFor: el => openComposer('project', {clientId: el.dataset.id}), setPStatus: el => setProjectStatus(el.dataset.id, el.dataset.s),
  msToggle: el => msToggle(el.dataset.id), msDel: el => msDel(el.dataset.id), msAdd: () => msAdd(), editBrief: () => { S.briefEdit = true; renderProjects(); icons(); }, saveBrief, cancelBrief: () => { S.briefEdit = false; renderProjects(); icons(); },
  toggleBlocked: el => toggleBlocked(el.dataset.id), showAllDone: () => { S.showAllDone = !S.showAllDone; renderProjects(); icons(); },
  weekOff: el => { S.weekOff = +el.dataset.o; renderAdmin(); icons(); }, printWeekly: () => { printDoc('print-weekly', tr('AskON — التقرير الأسبوعي')); },
  pushToggle, mfaOpen, mfaConfirm, mfaOff, closeMfa,
  closeProject: () => { const p = curProject(); S.projKey = null; if (p && p.clientId) S.clientKey = p.clientId; renderProjects(); icons(); window.scrollTo({top: 0}); },
  cmpKindSw: el => { const t = byId('cmpInput').value; C.dirty = false; openComposer(el.dataset.k, {switch: true, text: t, title: t, name: t}); },
  cmpGear: el => { const id = el.dataset.id, v = C.v; v.gear = v.gear.includes(id) ? v.gear.filter(x => x !== id) : [...v.gear, id]; C.dirty = true; cmpRenderAll(); },
  cmpGearOne: el => { C.v.gearId = el.dataset.id; C.dirty = true; C.pop = ''; cmpRenderAll(); },
  cmpSet: el => { C.v[el.dataset.f] = el.dataset.v; C.dirty = true; C.pop = ''; cmpRenderAll(); },
  newAny: () => { closeMore(); if (S.view === 'quotes' && isAdmin()) { A.newQuote(); return; } const v = S.view, p = v === 'projects' ? curProject() : null;
    const kind = v === 'ideas' ? 'idea' : v === 'content' ? 'content' : v === 'production' ? 'shoot' : 'task';
    openComposer(kind, Object.assign({switch: true}, p ? {projectName: p.name} : {}, v === 'projects' && S.clientKey && !p ? {clientId: S.clientKey} : {})); },
  openMore: () => { const w = byId('moreSheet'); w.hidden = false; icons(); }, closeMore: () => closeMore(),
  newShoot: () => openComposer('shoot'), editShoot: el => openComposer('shoot', {id: el.dataset.id}), newBooking: () => openComposer('booking'), editBooking: el => openComposer('booking', {id: el.dataset.id}),
  newGear: () => openComposer('gear'), editGear: el => openComposer('gear', {id: el.dataset.id}),
  bookCell: el => openComposer('booking', {gearId: el.dataset.g, from: el.dataset.d, to: el.dataset.d}),
  openShoot: el => { byId('searchPop').hidden = true; S.handOpen = false; S.shootKey = el.dataset.id; if (S.view !== 'production') { setView('production'); } else { renderProduction(); icons(); } window.scrollTo({top: 0}); },
  closeShoot: () => { S.shootKey = null; renderProduction(); icons(); }, prodTab: el => { S.prodTab = el.dataset.t; S.shootKey = null; renderProduction(); icons(); },
  gearOff: el => { const d = +el.dataset.d; S.gearOff = d === 0 ? 0 : (S.gearOff || 0) + d; renderProduction(); icons(); },
  shotUndo: () => { const d = S.lastDel, sh = d && S.shoots.find(x => x.id === d.sh); if (!sh) return; const l = [...sh.shots]; l.splice(d.i, 0, d.x); S.lastDel = null; saveShots(sh, l); },
  shTab: el => { S.shTab = el.dataset.t; S.tplOpen = false; shRerender(); },
  shStatus: async el => { const sh = S.shoots.find(x => x.id === S.shootKey); if (sh && await shPatch(sh, {status: el.dataset.s}, true)) shRerender(); },
  shotSt: async el => { const sh = S.shoots.find(x => x.id === S.shootKey); if (!sh) return; const i = +el.dataset.i, s = el.dataset.s; await saveShots(sh, sh.shots.map((x, j) => j === i ? {...x, st: x.st === s ? '' : s, done: x.st !== s && s === 'done'} : x)); },
  shotOpen: el => { S.shotOpen = S.shotOpen === el.dataset.id ? null : el.dataset.id; shRerender(); },
  shotMove: el => { const sh = S.shoots.find(x => x.id === S.shootKey); if (!sh) return; const i = +el.dataset.i, j = i + +el.dataset.d; if (j < 0 || j >= sh.shots.length) return; const l = [...sh.shots]; [l[i], l[j]] = [l[j], l[i]]; saveShots(sh, l); },
  shotDup: el => { const sh = S.shoots.find(x => x.id === S.shootKey); if (!sh) return; const i = +el.dataset.i, l = [...sh.shots]; const cp = {...JSON.parse(JSON.stringify(l[i])), id: Math.random().toString(36).slice(2, 9), st: '', take: ''}; l.splice(i + 1, 0, cp); S.shotOpen = cp.id; saveShots(sh, l); },
  tplMenu: () => { S.tplOpen = !S.tplOpen; shRerender(); },
  tplPick: el => { S.tplPick = el.dataset.id; S.tplOpen = false; shRerender(); },
  tplPickClose: () => { S.tplPick = null; shRerender(); },
  tplPickAll: () => { const cb = $$('.tpk'), all = cb.every(c => c.checked); cb.forEach(c => { c.checked = !all; }); },
  tplManage: () => { S.tplOpen = false; S.shootKey = null; S.prodTab = 'tpl'; if (S.view !== 'production') setView('production'); else { renderProduction(); icons(); } },
  tplApply: async el => { const sh = S.shoots.find(x => x.id === S.shootKey), t = (S.shTpls || []).find(x => x.id === el.dataset.id); if (!sh || !t) return;
    const idx = $$('.tpk').filter(c => c.checked).map(c => +c.value); if (!idx.length) { toast('حدّد لقطة واحدة على الأقل', 'err'); return; }
    const add = idx.map(i => ({...t.shots[i], id: Math.random().toString(36).slice(2, 9), st: '', take: ''})); const cols = {shots: [...sh.shots, ...add]};
    if (t.cam && Object.keys(t.cam).length && !Object.keys(sh.cam).length) cols.cam = t.cam;
    if (await shPatch(sh, cols, true)) { S.tplPick = null; toast(tr('أُضيفت {n} لقطات', {n: add.length}), 'ok'); shRerender(); } },
  tplNew: () => { S.tplEdit = 'new'; S.tplDraft = {id: '', name: '', icon: 'bookmark', shots: [{text: '', size: '', move: '', speed: 'عادي', prio: 'must'}]}; renderProduction(); icons(); const n = $('[data-td="name"]'); if (n) n.focus(); },
  tplEdit: el => { const t = (S.shTpls || []).find(x => x.id === el.dataset.id); if (!t) return; S.tplEdit = t.id; S.tplDraft = JSON.parse(JSON.stringify(t)); renderProduction(); icons(); },
  tplDup: async el => { const t = (S.shTpls || []).find(x => x.id === el.dataset.id); if (!t) return; if (await run(sb.from('shoot_templates').insert({name: (t.name + ' ' + tr('(نسخة)')).slice(0, 80), icon: t.icon, shots: t.shots, cam: t.cam}))) { toast('أُنشئت نسخة', 'ok'); await refresh(); } },
  tplEditClose: () => { S.tplEdit = null; S.tplDraft = null; renderProduction(); icons(); },
  tplIcon: el => { tdRead(); S.tplDraft.icon = el.dataset.ic; renderProduction(); icons(); },
  tplRowAdd: () => { tdRead(); S.tplDraft.shots.push({text: '', size: '', move: '', speed: 'عادي', prio: 'must'}); renderProduction(); icons(); const r = $$('.tr-t'); if (r.length) r[r.length - 1].focus(); },
  tplRowDel: el => { tdRead(); S.tplDraft.shots.splice(+el.dataset.i, 1); renderProduction(); icons(); },
  tplRowMove: el => { tdRead(); const l = S.tplDraft.shots, i = +el.dataset.i, j = i + +el.dataset.d; if (j < 0 || j >= l.length) return; [l[i], l[j]] = [l[j], l[i]]; renderProduction(); icons(); },
  tplSaveEdit: async () => { tdRead(); const d = S.tplDraft, name = d.name.trim().slice(0, 80); if (!name) { toast('اكتب اسم القالب', 'err'); return; }
    const shots = d.shots.filter(x => x.text.trim()).map((x, i) => cleanShot({...x, id: x.id || 't' + i + Math.random().toString(36).slice(2, 6), st: ''}, i)); if (!shots.length) { toast('أضف لقطة واحدة على الأقل', 'err'); return; }
    const row = {name, icon: TPL_ICONS.includes(d.icon) ? d.icon : 'bookmark', shots, updated_at: new Date().toISOString()};
    if (await run(d.id ? sb.from('shoot_templates').update(row).eq('id', d.id) : sb.from('shoot_templates').insert(row))) { S.tplEdit = null; S.tplDraft = null; toast('تم حفظ القالب', 'ok'); await refresh(); } },
  tplSave: () => { const sh = S.shoots.find(x => x.id === S.shootKey); if (!sh) return; S.tplOpen = false;
    const name = ((byId('tplName') || {}).value || '').trim().slice(0, 80); if (!name) { toast('اكتب اسم القالب', 'err'); return; }
    (async () => { if (await run(sb.from('shoot_templates').insert({name, shots: sh.shots.map(x => ({...x, st: '', done: false, take: '', note: ''})), cam: sh.cam}))) { toast('تم حفظ القالب', 'ok'); await refresh(); } })(); },
  tplDel: el => confirmBox('حذف القالب', 'سيُحذف القالب فقط، ولن تتأثر أيام التصوير.', async () => { if (await run(sb.from('shoot_templates').delete().eq('id', el.dataset.id))) { toast('تم الحذف'); await refresh(); } }, 'حذف'),
  crewAdd: async () => { const sh = S.shoots.find(x => x.id === S.shootKey), u = byId('crewPick') && byId('crewPick').value; if (!sh || !u || sh.crew.includes(u)) return;
    const crew = [...sh.crew, u], roles = [...sh.roles, {u, name: '', role: '', at: '', phone: ''}];
    if (await shPatch(sh, {crew, crew_roles: roles}, true)) { await shNotify(sh, [u], tr('أضافك إلى يوم تصوير «{t}» — {d}', {t: sh.title, d: fmtDate(sh.date)}), 'crew'); shRerender(); } },
  crewAddExt: async () => { const sh = S.shoots.find(x => x.id === S.shootKey), nm = (byId('crewExt') && byId('crewExt').value || '').trim().slice(0, 80); if (!sh || !nm) return;
    if (await shPatch(sh, {crew_roles: [...sh.roles, {u: '', name: nm, role: '', at: '', phone: ''}]}, true)) shRerender(); },
  crewDel: async el => { const sh = S.shoots.find(x => x.id === S.shootKey); if (!sh) return; const r = sh.roles[+el.dataset.i]; if (!r) return;
    const roles = sh.roles.filter((_, j) => j !== +el.dataset.i), cols = {crew_roles: roles}; if (r.u) cols.crew = sh.crew.filter(x => x !== r.u);
    if (await shPatch(sh, cols, true)) shRerender(); },
  goOut: async () => { const sh = S.shoots.find(x => x.id === S.shootKey); if (!sh) return; const go = {...sh.gearOut, outAt: new Date().toISOString(), outBy: S.me};
    if (await shPatch(sh, {gear_out: go, ...(['prep', 'ready'].includes(sh.status) ? {status: 'shooting'} : {})}, true)) { toast('سُجّل خروج المعدات', 'ok'); shRerender(); } },
  goBack: async el => { const sh = S.shoots.find(x => x.id === S.shootKey); if (!sh) return; const go = JSON.parse(JSON.stringify(sh.gearOut)); let x = go.items.find(z => z.id === el.dataset.g);
    if (!x) { x = {id: el.dataset.g, bat: '', cards: '', back: '', note: ''}; go.items.push(x); } x.back = x.back === el.dataset.s ? '' : el.dataset.s; if (await shPatch(sh, {gear_out: go}, true)) shRerender(); },
  goReturn: async () => { const sh = S.shoots.find(x => x.id === S.shootKey); if (!sh) return; const gear = gearOfShoot(sh), it = id => sh.gearOut.items.find(z => z.id === id) || {};
    const left = gear.filter(g => !it(g.id).back); if (left.length) { toast(tr('في {n} قطع لم تُحدّد حالتها بعد: {l}', {n: left.length, l: left.map(g => g.name).join('، ')}), 'err'); return; }
    const bad = gear.filter(g => ['missing', 'damaged'].includes(it(g.id).back)), go = {...sh.gearOut, backAt: new Date().toISOString(), backBy: S.me};
    if (await shPatch(sh, {gear_out: go, ...(['prep', 'ready', 'shooting'].includes(sh.status) ? {status: 'done'} : {})}, true)) {
      if (bad.length) await shNotify(sh, S.team.filter(m => m.isAdmin && m.active).map(m => m.id), tr('مشكلة في المعدات بعد «{t}»: {l}', {t: sh.title, l: bad.map(g => g.name + ' (' + tr(it(g.id).back === 'missing' ? 'مفقودة' : 'بها مشكلة') + ')').join('، ')}), 'gear');
      toast(bad.length ? tr('سُجّل الإرجاع — أُرسل تنبيه للمدراء بشأن {n} قطع', {n: bad.length}) : 'أُعيدت جميع المعدات ✓', bad.length ? 'err' : 'ok'); shRerender(); } },
  goReopen: async () => { const sh = S.shoots.find(x => x.id === S.shootKey); if (sh && await shPatch(sh, {gear_out: {...sh.gearOut, backAt: '', backBy: ''}}, true)) shRerender(); },
  cardAdd: async () => { const sh = S.shoots.find(x => x.id === S.shootKey); if (!sh) return; const f = JSON.parse(JSON.stringify(sh.files)); f.cards.push({label: tr('بطاقة {n}', {n: f.cards.length + 1}), dump: false, backup: false}); if (await shPatch(sh, {files: f}, true)) shRerender(); },
  cardDel: async el => { const sh = S.shoots.find(x => x.id === S.shootKey); if (!sh) return; const f = JSON.parse(JSON.stringify(sh.files)); f.cards.splice(+el.dataset.i, 1); if (await shPatch(sh, {files: f}, true)) shRerender(); },
  cardsFromGear: async () => { const sh = S.shoots.find(x => x.id === S.shootKey); if (!sh) return; const f = JSON.parse(JSON.stringify(sh.files));
    gearOfShoot(sh).forEach(g => { const n = Math.min(10, +((sh.gearOut.items.find(x => x.id === g.id) || {}).cards) || 0); for (let k = 1; k <= n; k++) f.cards.push({label: `${g.name} · ${tr('بطاقة')} ${k}`, dump: false, backup: false}); });
    if (await shPatch(sh, {files: f}, true)) shRerender(); },
  handOpen: () => { S.handOpen = true; shRerender(); },
  handClose: () => { S.handOpen = false; shRerender(); },
  handSend: async () => { const sh = S.shoots.find(x => x.id === S.shootKey); if (!sh) return; const ed = byId('hEd').value, drive = byId('hDrive').value.trim().slice(0, 80), folder = byId('hFolder').value.trim().slice(0, 300), due = byId('hDue').value, brief = byId('hBrief').value.trim().slice(0, 1500);
    if (!ed) { toast('اختر المونتير', 'err'); return; } if (!drive) { toast('اكتب الهارد', 'err'); return; }
    const f = {...sh.files, editor: ed, drive, folder, due: isDateStr(due) ? due : '', brief, where: [drive, folder].filter(Boolean).join(' / '), ready: true, readyAt: new Date().toISOString(), edSt: ''};
    if (await shPatch(sh, {files: f, status: 'filed'}, true)) { S.handOpen = false; await shNotify(sh, [ed], tr('أسند إليك مونتاج «{t}»{d}', {t: sh.title, d: f.due ? ' — ' + tr('التسليم {d}', {d: fmtDate(f.due)}) : ''}), 'files'); toast('سُلّم للمونتير ✓', 'ok'); shRerender(); } },
  edSt: async el => { const sh = S.shoots.find(x => x.id === S.shootKey); if (!sh) return; const s = el.dataset.s, f = {...sh.files, edSt: sh.files.edSt === s ? '' : s};
    if (await shPatch(sh, {files: f}, true)) { if (s === 'done' && f.edSt === 'done') await shNotify(sh, [sh.createdBy, ...S.team.filter(m => m.isAdmin && m.active).map(m => m.id)], tr('انتهى مونتاج «{t}»', {t: sh.title}), 'files'); shRerender(); } },
  openEdit: el => { S.shTab = 'files'; A.openShoot(el); },
  filesReady: async () => { const sh = S.shoots.find(x => x.id === S.shootKey); if (!sh) return; const f = {...sh.files, ready: true, readyAt: new Date().toISOString()};
    if (await shPatch(sh, {files: f, status: 'filed'}, true)) { if (f.editor) await shNotify(sh, [f.editor], tr('ملفات «{t}» جاهزة للمونتاج — {w}', {t: sh.title, w: f.where}), 'files'); toast('سُلّمت للمونتاج ✓', 'ok'); shRerender(); } },
  filesUnready: () => confirmBox('إلغاء التسليم', 'سيعود التسليم إليك، ولن يظهر بعد ذلك في صفحة المونتير.', async () => { const sh = S.shoots.find(x => x.id === S.shootKey); if (sh && await shPatch(sh, {files: {...sh.files, ready: false, readyAt: '', edSt: ''}, status: 'done'}, true)) shRerender(); }, 'إعادة'),
  shPrint: el => { const sh = S.shoots.find(x => x.id === S.shootKey); if (!sh) return; const pp = byId('csPaper'); if (!pp) return; pp.innerHTML = shPaper(sh, el.dataset.m === 'gear' ? 'gear' : 'sheet');
    printDoc('print-cs', `AskON ${el.dataset.m === 'gear' ? tr('قائمة معدات') : tr('ورقة تصوير')} ${sh.title} ${sh.date}`); },
  shotToggle: el => { const sh = S.shoots.find(x => x.id === S.shootKey); if (!sh) return; const i = +el.dataset.i; saveShots(sh, sh.shots.map((x, j) => j === i ? {...x, done: !x.done} : x)); },
  shotDel: el => { const sh = S.shoots.find(x => x.id === S.shootKey); if (!sh) return; const i = +el.dataset.i; S.shotOpen = null; S.lastDel = {sh: sh.id, x: sh.shots[i], i}; toast(tr('حُذفت اللقطة'), 'ok', {label: tr('تراجع'), action: 'shotUndo'}); saveShots(sh, sh.shots.filter((x, j) => j !== i)); },
  shareShoot: el => shareShoot(el.dataset.id), printPage: () => printDoc('print-any', document.title),
  newContent: () => openComposer('content', {clientId: S.view === 'content' ? S.contentClient : ''}), newContentOn: el => openComposer('content', {due: el.dataset.d, clientId: S.view === 'content' ? S.contentClient : S.clientKey || ''}), editContent: el => openComposer('content', {id: el.dataset.id}),
  contentClient: el => { S.contentClient = el.dataset.id; renderContent(); icons(); },
  contentMonth: el => { const d = +el.dataset.d; if (!d) S.contentMonth = ''; else { const [y, m] = (S.contentMonth || TODAY.slice(0, 7)).split('-').map(Number), n = new Date(y, m - 1 + d, 1); S.contentMonth = `${n.getFullYear()}-${pad(n.getMonth() + 1)}`; } renderContent(); icons(); },
  cliTab: el => { S.cliTab = el.dataset.t; renderProjects(); icons(); },
  portalToggle: () => { S.portalOpen = !S.portalOpen; renderProjects(); icons(); },
  portalCreate: async el => { const d = await run(sb.from('client_links').insert({client_id: el.dataset.id, created_by: S.me})); if (d) { toast('تم إنشاء رابط للعميل', 'ok'); await refresh(); } },
  portalOff: el => confirmBox('إيقاف الرابط', 'لن يتمكن العميل من فتح البوابة بهذا الرابط بعد الآن، ويمكنك إنشاء رابط جديد في أي وقت.', async () => { if (await run(sb.from('client_links').update({active: false}).eq('id', el.dataset.id))) { toast('متوقف'); await refresh(); } }, 'إيقاف'),
  copyText: async el => { try { await navigator.clipboard.writeText(el.dataset.t); toast('تم النسخ', 'ok'); } catch (e) { toast('تعذّر النسخ', 'err'); } },
  newContentFor: el => openComposer('content', {clientId: el.dataset.id}), contentOf: el => { S.contentClient = el.dataset.id; setView('content'); },
  newQuote: async el => { if (!isAdmin()) return; const cid = el && el.dataset && el.dataset.id, c = cid && S.clients.find(x => x.id === cid);
    const d = await run(sb.from('quotes').insert({client_id: c ? c.id : null, to_name: c ? c.name : null, title: tr('عرض سعر جديد'), items: [{d: '', q: 1, p: 0}], valid_until: addDays(TODAY, 30), ...(S.qDocCol !== false ? {doc: {mode: 'full'}} : {})})); if (!d) return;
    await refresh(); S.quoteKey = d[0].id; S.qDraft = null; if (S.view !== 'quotes') setView('quotes'); else { renderQuotes(); icons(); }
    setTimeout(() => { const t = $(c ? '.q-title' : '.q-toname'); if (t) { t.focus(); t.select && t.select(); } }, 80); },
  openQuote: el => { byId('searchPop').hidden = true; S.quoteKey = el.dataset.id; S.qDraft = null; if (S.view !== 'quotes') setView('quotes'); else { renderQuotes(); icons(); } window.scrollTo({top: 0}); },
  quoteBack: async () => { if (S.qDraft && S.qDraft.status !== 'accepted') await qSave(true); S.quoteKey = null; S.qDraft = null; renderQuotes(); icons(); },
  quotesOf: el => { const c = S.clients.find(x => x.id === el.dataset.id); S.qFilter = 'all'; S.qSearch = c ? c.name : ''; S.quoteKey = null; setView('quotes'); },
  ctFilter: el => { S.ctFilter = el.dataset.f; renderContracts(); icons(); },
  ctOpen: el => { byId('searchPop').hidden = true; S.ctKey = el.dataset.id; S.ctDraft = null; S.ctPdf = false; if (S.view !== 'contracts') setView('contracts'); else { renderContracts(); icons(); } window.scrollTo({top: 0}); },
  ctBack: async () => { if (S.ctDraft && S.ctDraft.status === 'draft') await ctSave(true); S.ctKey = null; S.ctDraft = null; renderContracts(); icons(); },
  ctNew: async () => { if (!isAdmin()) return; const d = await run(sb.from('contracts').insert({doc: ctFresh({})})); if (!d) return; await refresh(); A.ctOpen({dataset: {id: d[0].id}}); setTimeout(() => { const n = $('[data-cd="p2.name"]'); if (n) n.focus(); }, 80); },
  ctFromQuote: async el => { const q = S.quotes.find(x => x.id === el.dataset.id); if (!q) return; const ex = S.contracts.find(c => c.quoteId === q.id && c.status !== 'void'); if (ex) { A.ctOpen({dataset: {id: ex.id}}); return; }
    if (S.qDraft && S.qDraft.id === q.id && q.status !== 'accepted') await qSave(true); const qq = S.quotes.find(x => x.id === q.id) || q, cl = qq.clientId && S.clients.find(x => x.id === qq.clientId);
    const doc = ctFresh({name: cl ? cl.name : qq.toName, contact: qq.toContact, title: qq.title, items: qq.items, currency: qq.currency, discount: qq.discount, notes: qq.notes, doc: qq.doc});
    const d = await run(sb.from('contracts').insert({quote_id: qq.id, client_id: qq.clientId || null, project_id: qq.projectId || null, to_name: doc.p2.name || null, doc})); if (!d) return; toast('أُنشئ العقد من عرض السعر', 'ok'); await refresh(); A.ctOpen({dataset: {id: d[0].id}}); },
  ctSave: () => ctSave(),
  ctPdfMenu: () => { ctRead(); S.ctPdf = !S.ctPdf; renderContracts(); icons(); },
  ctPrint: el => ctPrint(el.dataset.m),
  ctSowAdd: () => { ctRead(); S.ctDraft.doc.sow.push({d: '', q: 1, p: 0, on: true, added: true}); renderContracts(); icons(); const r = $$('[data-cd$=".d"]'); if (r.length) r[r.length - 1].focus(); },
  ctSowDel: el => { ctRead(); S.ctDraft.doc.sow.splice(+el.dataset.i, 1); renderContracts(); icons(); },
  ctPayAdd: () => { ctRead(); S.ctDraft.doc.pay.push({pct: 0, label: ''}); renderContracts(); icons(); },
  ctPayDel: el => { ctRead(); S.ctDraft.doc.pay.splice(+el.dataset.i, 1); renderContracts(); icons(); },
  ctPhAdd: () => { ctRead(); S.ctDraft.doc.phases.push({name: '', when: ''}); renderContracts(); icons(); },
  ctPhDel: el => { ctRead(); S.ctDraft.doc.phases.splice(+el.dataset.i, 1); renderContracts(); icons(); },
  ctSend: async () => { if (!(await ctSave(true))) return; const c = S.contracts.find(x => x.id === S.ctKey); if (!c) return;
    if (!c.doc.p2.name.trim()) { toast('اكتب اسم الطرف الثاني أولاً', 'err'); return; }
    const tok = [...crypto.getRandomValues(new Uint8Array(18))].map(b => b.toString(16).padStart(2, '0')).join(''), as = brandImg('sign') ? {sign: brandImg('sign'), stamp: brandImg('stamp')} : null;
    if (await run(sb.from('contracts').update({status: 'sent', sign_token: tok, askon_sig: as, updated_at: new Date().toISOString()}).eq('id', c.id))) { S.ctDraft = null; toast('الرابط جاهز — انسخه وأرسله للعميل', 'ok'); await refresh(); } },
  ctUnsend: () => confirmBox('إعادة إلى مسودة', 'سيتوقف رابط التوقيع، ويمكنك تعديل العقد مجدداً.', async () => { if (await run(sb.from('contracts').update({status: 'draft', sign_token: null, updated_at: new Date().toISOString()}).eq('id', S.ctKey))) { S.ctDraft = null; await refresh(); } }, 'إعادة'),
  ctHand: () => confirmBox('توقيع يدوي', 'يُسجّل العقد كمطبوع وموقّع ورقياً من الطرفين. احتفظ بالنسخة الورقية المختومة.', async () => { if (S.ctDraft && S.ctDraft.status === 'draft' && !(await ctSave(true))) return;
    if (await run(sb.from('contracts').update({status: 'signed', sign_token: null, client_sig: {method: 'hand', at: new Date().toISOString(), by: S.me}, signed_at: new Date().toISOString(), updated_at: new Date().toISOString()}).eq('id', S.ctKey))) { S.ctDraft = null; toast('سُجّل كموقّع', 'ok'); await refresh(); } }, 'تسجيل كموقّع'),
  ctActivate: async () => { const c = S.contracts.find(x => x.id === S.ctKey); if (!c) return; const first = c.doc.pay[0];
    if (!(await run(sb.from('contracts').update({status: 'active', active_at: new Date().toISOString(), updated_at: new Date().toISOString()}).eq('id', c.id)))) return;
    if (c.projectId) { try { await sb.from('projects').update({pay_due: TODAY, pay_note: first ? tr('{l} ({p}%) — عقد {n}', {l: first.label, p: first.pct, n: ctNo(c)}).slice(0, 200) : ctNo(c)}).eq('id', c.projectId); } catch (e) {} }
    S.ctDraft = null; toast(c.projectId ? 'العقد نافذ ✓ وسُجّلت الدفعة الأولى في المشروع' : 'العقد نافذ ✓', 'ok'); await refresh(); },
  ctVoid: () => confirmBox('إلغاء العقد', 'سيُلغى العقد ويتوقف رابط التوقيع، ويبقى محفوظاً في السجل.', async () => { if (await run(sb.from('contracts').update({status: 'void', sign_token: null, updated_at: new Date().toISOString()}).eq('id', S.ctKey))) { S.ctDraft = null; await refresh(); } }, 'إلغاء'),
  ctDelete: () => confirmBox('حذف العقد', 'سيُحذف العقد نهائياً.', async () => { if (await run(sb.from('contracts').delete().eq('id', S.ctKey))) { S.ctKey = null; S.ctDraft = null; toast('تم الحذف'); await refresh(); } }, 'حذف'),
  ctTplOpen: () => { S.ctTplEdit = true; S.ctTplDraft = null; renderContracts(); icons(); },
  ctTplClose: () => { S.ctTplEdit = false; S.ctTplDraft = null; renderContracts(); icons(); },
  cttAdd: () => { cttRead(); S.ctTplDraft.clauses.splice(S.ctTplDraft.clauses.length - 1, 0, {k: 'c' + Date.now().toString(36), title: '', en: '', body: '', opt: true, def: true}); renderContracts(); icons(); },
  cttDel: el => { cttRead(); S.ctTplDraft.clauses.splice(+el.dataset.i, 1); renderContracts(); icons(); },
  cttMove: el => { cttRead(); const l = S.ctTplDraft.clauses, i = +el.dataset.i, j = i + +el.dataset.d; if (j < 0 || j >= l.length) return; [l[i], l[j]] = [l[j], l[i]]; renderContracts(); icons(); },
  cttSave: async () => { cttRead(); const t = S.ctTplDraft; t.clauses = t.clauses.filter(c => c.title.trim() && c.body.trim()); if (!t.clauses.length) { toast('يجب أن يحتوي القالب على بنود', 'err'); return; }
    const m = /^v(\d+)/.exec(ctTpl().version || 'v4'), ver = 'v' + ((m ? +m[1] : 4) + 1); const body = {...t, version: ver};
    if (await run(sb.from('contract_templates').insert({version: ver, body}))) { S.ctTplEdit = false; S.ctTplDraft = null; toast(tr('تم حفظ القالب {v}', {v: ver}), 'ok'); await refresh(); } },
  qMode: el => { if (!S.qDraft) return; qRead(); S.qDraft.doc.mode = el.dataset.m === 'full' ? 'full' : 'quick'; if (S.qDraft.doc.mode === 'full') qpFill(S.qDraft.doc); renderQuotes(); icons(); },
  qpSec: el => { qRead(); const h = S.qDraft.doc.hide, k = el.dataset.k, i = h.indexOf(k); if (i >= 0) h.splice(i, 1); else h.push(k); renderQuotes(); icons(); },
  qpAdd: el => { qRead(); const doc = S.qDraft.doc, k = el.dataset.k; if (k === 'challenges') doc.challenges.push(''); else if (k === 'phases') doc.phases.push({name: tr('مرحلة جديدة'), en: '', act: '', out: '', when: ''}); else if (k === 'pay') doc.pay.push({pct: 0, label: ''}); renderQuotes(); icons(); },
  qpDel: el => { qRead(); const [k, i] = el.dataset.i.split('.'), a = S.qDraft.doc[k]; if (Array.isArray(a)) a.splice(+i, 1); renderQuotes(); icons(); },
  brandToggle: () => { S.brandOpen = !S.brandOpen; renderQuotes(); icons(); },
  qFilter: el => { S.qFilter = el.dataset.f; renderQuotes(); icons(); },
  qSave: () => qSave(), qAccept, qPrint: async () => { if (S.qDraft && S.qDraft.status !== 'accepted') await qSave(true); { const q = S.qDraft || S.quotes.find(x => x.id === S.quoteKey) || {}; printDoc('print-q', `AskON ${q.doc && q.doc.mode === 'full' ? qpNum(q) : qNum(q)} ${qName(q) || ''} ${q.title || ''}`); } },
  qAddItem: () => { qRead(); S.qDraft.items.push({d: '', q: 1, p: 0}); renderQuotes(); icons(); const ins = $$('#qDoc [data-k="d"]'); if (ins.length) ins[ins.length - 1].focus(); },
  qDelItem: el => { qRead(); S.qDraft.items.splice(+el.dataset.i, 1); renderQuotes(); icons(); },
  qStatus: async el => { if (!(await qSave(true))) return; if (await run(sb.from('quotes').update({status: el.dataset.s, updated_at: new Date().toISOString()}).eq('id', S.quoteKey))) { S.qDraft = null; toast('تم الحفظ', 'ok'); await refresh(); } },
  qDelete: () => confirmBox('حذف العرض', 'سيُحذف عرض السعر نهائياً.', async () => { if (await run(sb.from('quotes').delete().eq('id', S.quoteKey))) { S.quoteKey = null; S.qDraft = null; toast('تم الحذف'); await refresh(); } }, 'حذف'),
  payRemind: async el => { const p = projById(el.dataset.id); if (!p || !p.payDue) return; const row = {title: tr('مطالبة دفعة — {p}', {p: p.name}), unit: defaultUnit(), priority: 'high', status: 'backlog', due_date: p.payDue, description: p.payNote || '', assignee_id: S.me, project: p.name, project_id: p.id, sop_checklist: [false, false, false, false]}; if (S.v3t) row.assignee_ids = [S.me]; if (S.v6) row.remind_before = 0; if (await run(sb.from('tasks').insert(row))) { toast(tr('سأذكّرك {d}', {d: fmtDate(p.payDue)}), 'ok'); await refresh(); } },
  cmpClose: () => closeComposer(), cmpSave, cmpDel: () => cmpDelete(), cmpChip: el => cmpChip(el.dataset.k), cmpMore: () => { cmpReadMore(); C.more = !C.more; C.pop = ''; cmpRenderAll(); },
  cmpCalNav: el => { const val = C.pop === 'range' ? C.v.from : C.pop === 'deadline' ? C.v.deadline : C.v.due; C.calM = ymAdd(C.calM || ymOf(val), +el.dataset.n); cmpRenderAll(); },
  cmpRange: el => { const d = el.dataset.d; if (!C.rangeStep) { C.v.from = d; C.v.to = d; C.rangeStep = 1; } else { if (d < C.v.from) { C.v.to = C.v.from; C.v.from = d; } else C.v.to = d; C.rangeStep = 0; C.pop = ''; } C.dirty = true; cmpRenderAll(); },
  cmpDate: el => { C.calM = ''; cmpReadMore(); const d = el.dataset.d; if (C.pop === 'deadline') C.v.deadline = d; else { C.v.due = d; C.src.due = 'manual'; if (!d) { C.v.time = ''; C.src.time = 'manual'; } } C.dirty = true; C.pop = ''; cmpRenderAll(); byId('cmpInput').focus(); },
  cmpPerson: el => { const id = el.dataset.id, v = C.v; if (cmpPeople().includes(id)) { v.people = (v.people || []).filter(x => x !== id); v.textPeople = (v.textPeople || []).filter(x => x !== id); } else v.people = [...(v.people || []), id]; C.dirty = true; cmpRenderAll(); },
  cmpLead: el => { C.v.lead = C.v.lead === el.dataset.id ? '' : el.dataset.id; C.dirty = true; C.pop = ''; cmpRenderAll(); },
  cmpOwner: el => { C.v.owner = C.v.owner === el.dataset.id ? '' : el.dataset.id; C.dirty = true; C.pop = ''; cmpRenderAll(); },
  cmpTeam: el => { cmpReadMore(); const id = el.dataset.id, v = C.v; v.team = v.team.some(t => t.id === id) ? v.team.filter(t => t.id !== id) : [...v.team, {id, role: ''}]; C.dirty = true; cmpRenderAll(); },
  cmpDProject: el => { C.v.projectId = el.dataset.id; C.dirty = true; C.pop = ''; cmpRenderAll(); byId('cmpInput').focus(); },
  cmpProject: el => { C.v.project = el.dataset.n; C.dirty = true; C.pop = ''; cmpRenderAll(); },
  cmpRemind: el => { C.v.remind = el.dataset.v; C.src.remind = 'manual'; C.dirty = true; C.pop = ''; cmpRenderAll(); },
  cmpTag: el => { const n = el.dataset.n, v = C.v; if (v.tags.includes(n)) { v.manualTags = v.manualTags.filter(x => x !== n); v.tags = v.tags.filter(x => x !== n); const inp = byId('cmpInput'); inp.value = inp.value.replace(new RegExp('#' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?=\\s|$)', 'g'), '').replace(/\s+/g, ' '); } else { v.manualTags.push(n); v.tags.push(n); } C.dirty = true; cmpRenderAll(); },
  cmpClient: el => { C.v.client = el.dataset.id; C.v.newClient = ''; C.dirty = true; C.pop = ''; cmpRenderAll(); },
  cmpPStatus: el => { C.v.status = el.dataset.s; C.dirty = true; C.pop = ''; cmpRenderAll(); },
  cmpColor: el => { C.v.color = el.dataset.c; C.dirty = true; C.pop = ''; cmpRenderAll(); },
  cmpSticker: el => { C.v.sticker = el.dataset.s; C.dirty = true; C.pop = ''; cmpRenderAll(); },
  cmpClear: el => { const k = el.dataset.k; if (k === 'newclient') { C.v.client = ''; C.v.newClient = ''; } else C.v[k] = ''; C.dirty = true; C.pop = ''; cmpRenderAll(); },
  newProject: () => openComposer('project'), editProject: el => openComposer('project', {id: el.dataset.id}),
  newTaskInProject: () => { const p = curProject(); openComposer('task', {projectName: p ? p.name : ''}); },
  sendComment, delComment: el => delComment(el.dataset.id), pickMention: el => pickMention(el.dataset.id),
  togglePw: el => { const i = byId('loginPassword'), show = i.type === 'password'; i.type = show ? 'text' : 'password'; el.innerHTML = `<i data-lucide="${show ? 'eye-off' : 'eye'}"></i>`; icons(); }
};
Object.assign(A, INV_A);
document.addEventListener('click', e => {
  if (!e.target.closest('#notifWrap')) byId('notifWrap').classList.remove('open');
  if (!e.target.closest('#meWrap')) byId('meWrap').classList.remove('open');
  if (!e.target.closest('.search') && !e.target.closest('#searchPop')) byId('searchPop').hidden = true;
  const el = e.target.closest('[data-action]'); if (!el) return;
  const stop = e.target.closest('[data-stop]'); if (stop && el.contains(stop) && el !== stop) return;
  const fn = A[el.dataset.action]; if (fn) { fn(el, e); }
});
document.addEventListener('change', e => {
  if (e.target.dataset && e.target.dataset.ivh && S.invDraft) { invRead(); const h = S.invDraft.doc.hide = S.invDraft.doc.hide || [], k = e.target.dataset.ivh, ix = h.indexOf(k); if (e.target.checked && ix >= 0) h.splice(ix, 1); else if (!e.target.checked && ix < 0) h.push(k); const y = window.scrollY; renderInvoices(); icons(); window.scrollTo(0, y); return; }
  if (e.target.closest && e.target.closest('#ivBox') && S.invDraft && (e.target.dataset.ivs || (e.target.dataset.iv && e.target.type === 'number'))) { invRead(); const f = document.activeElement, sel = f && f.dataset && (f.dataset.iv ? `[data-iv="${f.dataset.iv}"]` : f.dataset.ivs ? `[data-ivs="${f.dataset.ivs}"]` : ''), y = window.scrollY; renderInvoices(); icons(); window.scrollTo(0, y); if (sel) { const n = $('#ivBox ' + sel); if (n) n.focus({preventScroll: true}); } return; }
  if (e.target.id === 'ivpCur') { const a = byId('ivpAmt'), keep = a ? a.value : ''; S.invPayCur = e.target.value; const y = window.scrollY; renderInvoices(); icons(); window.scrollTo(0, y); const b = byId('ivpAmt'); if (b && S.invPayCur !== (S.invs.find(x => x.id === S.invKey) || {}).currency) b.value = ''; else if (b) b.value = keep; return; }
  if (e.target.closest && e.target.closest('#ctBox') && e.target.dataset.cd && S.ctDraft && (e.target.type === 'number' || e.target.type === 'checkbox' || e.target.tagName === 'SELECT' || e.target.type === 'date')) { ctRead(); const y = window.scrollY; renderContracts(); icons(); window.scrollTo(0, y); return; }
  if (e.target.closest && e.target.closest('.ctt') && e.target.type === 'checkbox') { cttRead(); renderContracts(); icons(); return; }
  if (e.target.dataset && e.target.dataset.sf) { const el = e.target; if (el.dataset.sf.endsWith('.prio')) { el.dataset.v = el.value === 'اختيارية' ? 'nice' : 'must'; } shFieldX(el); return; }
  if (e.target.dataset && e.target.dataset.go) { goField(e.target); return; }
  if (e.target.dataset && e.target.dataset.qmode && S.qDraft) { A.qMode({dataset: {m: e.target.value}}); return; }
  if (e.target.dataset && e.target.dataset.qsec && S.qDraft) { qRead(); const h = S.qDraft.doc.hide = S.qDraft.doc.hide || [], k = e.target.dataset.qsec, ix = h.indexOf(k); if (e.target.checked && ix >= 0) h.splice(ix, 1); else if (!e.target.checked && ix < 0) h.push(k); const y = window.scrollY; renderQuotes(); icons(); window.scrollTo(0, y); return; }
  if (e.target.closest && e.target.closest('#qDoc, .q-set') && S.qDraft && (e.target.type === 'number' || e.target.type === 'checkbox' || e.target.tagName === 'SELECT' || e.target.type === 'date')) { qRead(); const y = window.scrollY; renderQuotes(); icons(); window.scrollTo(0, y); return; }
  if (e.target.dataset && e.target.dataset.brand) { (async () => { const k = e.target.dataset.brand, f = e.target.files && e.target.files[0]; if (!f || !isAdmin() || !['sign', 'stamp'].includes(k)) return;
    if (f.type !== 'image/png') { toast('يجب أن تكون الصورة بصيغة PNG', 'err'); return; } if (f.size > 280000) { toast('حجم الصورة كبير، يجب أن يكون أقل من 280KB', 'err'); return; }
    const data = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(String(fr.result)); fr.readAsDataURL(f); });
    if (!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(data)) { toast('الصورة غير صالحة', 'err'); return; }
    if (await run(sb.from('brand_assets').upsert({key: k, data, updated_at: new Date().toISOString()}))) { S.brand = Object.assign({}, S.brand, {[k]: data}); toast('تم الحفظ', 'ok'); renderQuotes(); icons(); } })(); return; }
  const el = e.target.closest('[data-change]'); if (!el) return;
  const k = el.dataset.change;
  if (k === 'lkActive') { lkUpdate(el.dataset.id, {active: el.checked}, el.checked ? 'الرابط فعّال' : 'تم إيقاف الرابط'); return; }
  if (k === 'lkDl') { const m = el.value; lkUpdate(el.dataset.id, {allow_download: m === 'always', download_after_approve: m === 'after'}); return; }
  if (k === 'lkExp') { lkUpdate(el.dataset.id, {expires_at: el.value ? el.value + 'T23:59:59' : null}); return; }
  if (k === 'lkPass') { (async () => { const {error} = await sb.rpc('review_set_pass', {p_link: el.dataset.id, p_pass: el.value}); if (error) toast(error.message, 'err'); else { const l = S.rLinks.find(x => x.id === el.dataset.id); if (l) l.hasPass = !!el.value; toast(el.value ? 'تم تعيين كلمة المرور' : 'أُزيلت كلمة المرور'); el.value = ''; rvShowLinks(); } })(); return; }
  if (k === 'dlvClient' || k === 'dlvOwner') { S[k] = el.value; renderDeliveries(); icons(); return; }
  if (k === 'agPerson') { if (el.value) { S.agWho = el.value; renderAgenda(); icons(); } return; }
  if (k === 'rawLoc') { (async () => { if (await run(sb.from('review_assets').update({raw_location: el.value.trim().slice(0, 300) || null}).eq('id', el.dataset.id))) { const a = S.rAssets.find(x => x.id === el.dataset.id); if (a) a.rawLoc = el.value.trim(); toast('تم الحفظ', 'ok'); } })(); return; }
  if (k === 'payDue' || k === 'payNote') { (async () => { const col = k === 'payDue' ? 'pay_due' : 'pay_note', val = k === 'payDue' ? (el.value || null) : (el.value.trim().slice(0, 300) || null); if (await run(sb.from('projects').update({[col]: val}).eq('id', el.dataset.id))) { const p = projById(el.dataset.id); if (p) { if (k === 'payDue') p.payDue = el.value; else p.payNote = el.value.trim(); } toast('تم الحفظ', 'ok'); if (k === 'payDue') { renderProjects(); icons(); } } })(); return; }
  if (k === 'cmpFrom') { C.v.from = el.value; if (C.v.to < el.value) C.v.to = el.value; C.dirty = true; byId('cmpChips').innerHTML = cmpChips(); icons(); return; }
  if (k === 'cmpTo') { C.v.to = el.value; C.dirty = true; byId('cmpChips').innerHTML = cmpChips(); icons(); return; }
  if (k === 'cmpDateIn') { if (C.pop === 'deadline') C.v.deadline = el.value; else { C.v.due = el.value; C.src.due = 'manual'; } C.dirty = true; cmpRenderAll(); return; }
  if (k === 'cmpTimeIn') { C.v.time = el.value; C.src.time = 'manual'; if (el.value && !C.v.due) { C.v.due = TODAY; C.src.due = 'manual'; } if (el.value && C.src.remind !== 'manual' && !C.id) C.v.remind = '30'; C.dirty = true; byId('cmpChips').innerHTML = cmpChips(); icons(); return; }
  if (k === 'cmpFiles') { cmpFiles(el.files); el.value = ''; return; }
  if (k === 'pClientSel') { byId('pNewClientWrap').hidden = el.value !== '__new'; if (el.value === '__new') setTimeout(() => byId('pNewClient').focus(), 50); return; }
  if (k === 'moveStatus') moveStatus(el.dataset.id, el.value);
  else if (k === 'files') { addFiles(el.files); el.value = ''; }
});
let searchT = 0;
document.addEventListener('input', e => { if (e.target.classList && e.target.classList.contains('qp-ta')) { e.target.style.height = 'auto'; e.target.style.height = e.target.scrollHeight + 'px'; } if (e.target.id === 'cmpInput') { C.dirty = true; cmpParse(); byId('cmpChips').innerHTML = cmpChips(); byId('cmpPreview').innerHTML = C.kind === 'task' && !C.id ? cmpPreviewText() : ''; icons(); return; } });
document.addEventListener('input', e => { if (e.target.dataset && e.target.dataset.input === 'search') { clearTimeout(searchT); searchT = setTimeout(renderSearch, 120); } else if (e.target.id === 'archQ') { S.archQ = e.target.value; clearTimeout(searchT); searchT = setTimeout(() => { renderProjects(); icons(); const q = byId('archQ'); if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); } }, 200); } else if (e.target.id === 'qSearch') { S.qSearch = e.target.value; clearTimeout(searchT); searchT = setTimeout(() => { renderQuotes(); icons(); const q = byId('qSearch'); if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); } }, 200); } else if (e.target.id === 'cliQ') { S.cliQ = e.target.value; clearTimeout(searchT); searchT = setTimeout(() => { renderProjects(); icons(); const q = byId('cliQ'); if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); } }, 150); } });
byId('drawer').addEventListener('input', () => { D.dirty = true; });
document.addEventListener('submit', e => {
  const f = e.target; if (!(f instanceof HTMLFormElement)) return;
  if (f.matches('[data-ms-form]')) { e.preventDefault(); msAdd(); } else if (f.matches('[data-shot-form]')) { e.preventDefault(); const sh = S.shoots.find(x => x.id === S.shootKey), t = byId('shotIn').value.trim().slice(0, 200); if (sh && t) { const nid = Math.random().toString(36).slice(2, 9); S.shotOpen = nid; saveShots(sh, [...sh.shots, {id: nid, text: t, st: '', prio: 'must', size: '', angle: 'مستوى العين', move: '', speed: 'عادي'}]).then(() => { const c = document.querySelector(`[data-shot="${nid}"]`); if (c) c.scrollIntoView({block: 'center'}); }); } } else if (f.matches('[data-cmp-text]')) { e.preventDefault(); cmpSetText(f.dataset.cmpText, byId('cmpTxt').value); }
});
setInterval(() => { if (document.hidden || S.view !== 'studio') return; $$('[data-cd]').forEach(el => { const t = S.tasks.find(x => x.id === el.dataset.cd); if (t) el.innerHTML = countdown(t); }); }, 1000);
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
    else if (!byId('moreSheet').hidden) closeMore();
    else if (C.open) { if (C.pop) { C.pop = ''; cmpRenderAll(); byId('cmpInput').focus(); } else closeComposer(); }
    else if ($('.modal.open')) closeModal($('.modal.open').id);
    else if (drawerOpen()) closeDrawer();
    else { byId('notifWrap').classList.remove('open'); byId('meWrap').classList.remove('open'); byId('searchPop').hidden = true; }
    return;
  }
  if (e.key === 'Enter' && e.target.id === 'cmpInput' && !e.isComposing) { e.preventDefault(); cmpSave(); return; }
  if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && C.open) { e.preventDefault(); cmpSave(); return; }
  if (e.key === 'Tab') {
    const layer = $('.modal.open .modal-card') || (C.open ? byId('cmpCard') : null) || (drawerOpen() ? byId('drawer') : null);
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
  if (!typing && !e.ctrlKey && !e.metaKey && !e.altKey && drawerOpen() && D.mode === 'view' && D.id && !$('.modal.open') && !C.open && ['e','E','ث'].includes(e.key)) { e.preventDefault(); startEdit(); return; }
  if (typing || !S.me || e.ctrlKey || e.metaKey || e.altKey || $('.modal.open') || drawerOpen() || C.open) return;
  if (e.key === 'n' || e.key === 'N' || e.key === 'ن') { e.preventDefault(); openComposer(S.view === 'ideas' ? 'idea' : 'task', S.view === 'projects' && curProject() ? {projectName: curProject().name} : {}); }
  else if (e.key === '/') { e.preventDefault(); byId('taskSearchInput').focus(); }
});

/* شريط REC: توقيت حي */
setInterval(() => {
  if (document.hidden) return; const d = new Date();
  const s = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}:${pad(Math.floor(d.getMilliseconds() / 41.7))}`;
  $$('[data-tc]').forEach(x => { x.textContent = s; });
}, 83);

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
  document.documentElement.dataset.theme = saved === 'light' ? 'light' : 'dark';
  LANG = store.get('askon_lang') === 'en' ? 'en' : 'ar'; applyLangStatic(); themeIcon(); populateUnitSelects();
  byId('loginForm').addEventListener('submit', doLogin); byId('mfaForm').addEventListener('submit', doMfa);
  setView('studio'); icons();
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
  } catch (e) { showLogin('تعذّر الاتصال بالخادم'); }
}
// bridge for the finance module (finance.js): login token and shared UI helpers only
window.AskonOS = {
  token: async () => { try { const {data} = await sb.auth.getSession(); return data && data.session ? data.session.access_token : ''; } catch (e) { return ''; } },
  toast: (m, t) => toast(m, t), icons: () => icons(), esc: s => esc(s), lang: () => LANG, setView: v => setView(v)
};
init();
})();
