/* AskON — بوابة الزبون: رابط واحد لكل عميل. بيقرا بس من دالة client_portal (بدون حساب). */
(function () {
  'use strict';
  var C = window.ASKON_CONFIG || {}, box = document.getElementById('pt');
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); };
  var fmt = function (d) { try { return new Date(d + 'T00:00:00').toLocaleDateString('ar-SY-u-nu-latn', {day: 'numeric', month: 'long'}); } catch (e) { return d; } };
  var PS = {active: ['شغّال', 'blue'], delivered: ['انسلّم', 'gold'], done: ['خلص', 'pos']};
  var AS = {internal: ['عم نشتغل عليه', ''], changes: ['عم نعدّل', ''], ready: ['عم نشتغل عليه', ''], client: ['جاهز لمراجعتكن', 'fu'], approved: ['وافقتو عليه ✓', 'pos']};
  var CS = {ready: ['جاهز لمراجعتكن', 'fu'], approved: ['موافق', 'pos'], published: ['انتشر', 'pos']};
  var PL = {instagram: 'انستغرام', facebook: 'فيسبوك', tiktok: 'تيك توك', youtube: 'يوتيوب', linkedin: 'لينكدإن', x: 'إكس', other: ''};
  var KD = {reel: 'ريل', post: 'بوست', story: 'ستوري', carousel: 'كاروسيل', video: 'فيديو'};
  var review = (C.REVIEW_API || 'https://review.askonltd.com').replace(/\/$/, '');
  function gone(msg) { box.innerHTML = '<div class="pt-empty"><b>' + esc(msg || 'الرابط مو متاح') + '</b><span>يمكن انوقف أو انتهى. تواصلوا مع آسكون لرابط جديد.</span></div>'; }
  var tok = (location.hash || '').replace(/^#/, '').trim();
  if (!/^[a-f0-9]{36}$/.test(tok) || !C.SUPABASE_URL || !C.SUPABASE_ANON_KEY) { gone(); return; }
  fetch(C.SUPABASE_URL + '/rest/v1/rpc/client_portal', {method: 'POST', headers: {'content-type': 'application/json', apikey: C.SUPABASE_ANON_KEY, authorization: 'Bearer ' + C.SUPABASE_ANON_KEY}, body: JSON.stringify({p_token: tok})})
    .then(function (r) { return r.json(); }).then(function (d) {
      if (!d || d.error) { gone(); return; }
      document.title = 'AskON — ' + d.client;
      var act = (d.projects || []).filter(function (p) { return p.status !== 'done'; }), done = (d.projects || []).filter(function (p) { return p.status === 'done'; });
      var waiting = 0; (d.projects || []).forEach(function (p) { (p.deliveries || []).forEach(function (a) { if (a.status === 'client' && a.link) waiting++; }); });
      (d.content || []).forEach(function (c) { if (c.status === 'ready' && c.link) waiting++; });
      function dl(a) { var st = AS[a.status] || AS.internal, can = a.link && (a.status === 'client' || a.status === 'approved');
        return '<div class="pt-dl"><span class="pt-play ' + (a.version ? '' : 'none') + '">▶</span><span class="pt-dm"><b>' + esc(a.title) + '</b><small>' + esc([a.version ? 'نسخة ' + a.version : '', a.due ? 'موعدو ' + fmt(a.due) : ''].filter(Boolean).join(' · ')) + '</small></span><span class="pt-pill ' + st[1] + '">' + esc(st[0]) + '</span>' +
          (can ? '<a class="pt-btn" href="' + review + '/r/' + esc(a.link) + '" target="_blank" rel="noopener">' + (a.status === 'approved' ? 'شوف' : 'شوف وراجع') + '</a>' : '') + '</div>'; }
      function proj(p) { var st = PS[p.status] || PS.active, ds = p.deliveries || [];
        return '<section class="pt-card"><div class="pt-ph"><h2>' + esc(p.name) + '</h2><span class="pt-pill ' + st[1] + '">' + esc(st[0]) + '</span>' + (p.deadline && p.status === 'active' ? '<small>التسليم ' + esc(fmt(p.deadline)) + '</small>' : '') + '</div>' +
          (ds.length ? ds.map(dl).join('') : '<p class="pt-mute">لسا ما في تسليمات جاهزة للمشاهدة.</p>') + '</section>'; }
      var content = (d.content || []);
      box.innerHTML = '<section class="pt-hero"><span class="pt-hi">أهلاً بكن</span><h1>' + esc(d.client) + '</h1><p>' + (waiting ? 'في ' + waiting + ' شغلات جاهزة لمراجعتكن.' : 'هون بتلاقوا كل شغلكن مع آسكون، وكل ما يجهز شي جديد بيطلع هون.') + '</p></section>' +
        (act.length ? '<h3 class="pt-sh">الشغل الحالي</h3>' + act.map(proj).join('') : '') +
        (content.length ? '<h3 class="pt-sh">المحتوى القريب</h3><section class="pt-card">' + content.map(function (c) { var st = CS[c.status] || CS.ready; return '<div class="pt-dl"><span class="pt-day"><b>' + esc(String(+c.date.slice(8, 10))) + '</b><small>' + esc(fmt(c.date).replace(/^\d+\s*/, '')) + '</small></span><span class="pt-dm"><b>' + esc(c.title) + '</b><small>' + esc([KD[c.kind], PL[c.platform]].filter(Boolean).join(' · ')) + '</small></span><span class="pt-pill ' + st[1] + '">' + esc(st[0]) + '</span>' + (c.link ? '<a class="pt-btn" href="' + review + '/r/' + esc(c.link) + '" target="_blank" rel="noopener">شوف وراجع</a>' : '') + '</div>'; }).join('') + '</section>' : '') +
        (done.length ? '<h3 class="pt-sh">شغل خلص</h3>' + done.map(proj).join('') : '') +
        (!act.length && !done.length && !content.length ? '<div class="pt-empty"><b>لسا ما في شي هون</b><span>أول ما يجهز شغلكن بيطلع بهالصفحة.</span></div>' : '');
    }).catch(function () { gone('في مشكلة بالاتصال، جرّبوا كمان شوي'); });
})();
