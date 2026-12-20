/* AskON — صفحة توقيع العقد للزبون: بتقرا العقد من contract_view وبتوقّع عبر contract_sign (بدون حساب). */
(function () {
  'use strict';
  var C = window.ASKON_CONFIG || {}, box = document.getElementById('sg'), AC = window.AskonContract;
  var esc = AC.esc, logo = (document.querySelector('.sg-logo svg') || {}).outerHTML || '';
  var tok = (location.hash || '').replace(/^#/, '').trim(), data = null;
  function gone(msg) { box.innerHTML = '<div class="sg-empty"><b>' + esc(msg || 'الرابط غير متاح') + '</b><span>قد يكون الرابط أُوقف أو أُلغي العقد. تواصلوا مع آسكون.</span></div>'; }
  function rpc(fn, body) { return fetch(C.SUPABASE_URL + '/rest/v1/rpc/' + fn, {method: 'POST', headers: {'content-type': 'application/json', apikey: C.SUPABASE_ANON_KEY, authorization: 'Bearer ' + C.SUPABASE_ANON_KEY}, body: JSON.stringify(body)}).then(function (r) { return r.json(); }); }
  var no = function (d) { return 'SC-' + String(d.created_at || '').slice(0, 4) + '-' + String(d.seq || 0).padStart(3, '0'); };
  if (!/^[a-f0-9]{36}$/.test(tok) || !C.SUPABASE_URL || !C.SUPABASE_ANON_KEY) { gone(); return; }
  function load() {
    rpc('contract_view', {p_token: tok}).then(function (d) {
      if (!d || d.error) { gone(); return; } data = d; var signed = !!(d.client_sig && d.client_sig.img);
      document.title = 'AskON — ' + no(d);
      var paper = AC.render(d.doc || {}, {mode: signed ? 'final' : (d.askon_sig && d.askon_sig.sign ? 'askon' : 'screen'), no: no(d), logo: logo, askon: d.askon_sig || {}, client: d.client_sig, hash: d.hash});
      box.innerHTML = '<div class="sg-bar"><div><b>' + esc(no(d)) + '</b><span>' + esc(signed ? 'تم توقيع العقد ✓ — نسخة نهائية' : 'يرجى قراءة العقد كاملاً، ثم التوقيع في الأسفل') + '</span></div><button type="button" class="sg-btn ghost" id="sgPrint">' + (signed ? 'حفظ PDF / طباعة' : 'طباعة للمراجعة') + '</button></div>' +
        '<div class="sg-paper">' + paper + '</div>' + (signed ? '<div class="sg-done"><b>شكراً لكم ✓</b><span>تم حفظ توقيعكم وإشعار آسكون. يمكنكم حفظ نسخة PDF من الزر في الأعلى.</span></div>' : signPanel(d));
      document.getElementById('sgPrint').onclick = function () { var t = document.title; document.title = 'AskON ' + no(d) + (signed ? ' — نسخة نهائية موقّعة' : ''); window.print(); setTimeout(function () { document.title = t; }, 1500); };
      if (!signed) bindPad();
    }).catch(function () { gone('توجد مشكلة في الاتصال، يرجى المحاولة لاحقاً'); });
  }
  function needPort(d) { var doc = d.doc || {}; return doc.portfolio === 'client' && (doc.clauses || []).some(function (c) { return c.k === 'portfolio' && c.on !== false; }); }
  function signPanel(d) {
    var p2 = (d.doc && d.doc.p2) || {};
    return '<section class="sg-panel" id="sgPanel"><h2>التوقيع</h2><p>بالتوقيع هنا تؤكدون اطلاعكم على العقد وموافقتكم على جميع بنوده وملاحقه.</p>' +
      '<div class="sg-g"><label><span>الاسم الكامل للمفوض بالتوقيع</span><input id="sgName" maxlength="120" value="' + esc(p2.rep || '') + '" autocomplete="name"></label><label><span>الصفة</span><input id="sgTitle" maxlength="120" value="' + esc(p2.title || '') + '"></label></div>' +
      '<div class="sg-padw"><span>ارسموا توقيعكم هنا (بالإصبع أو الفأرة)</span><canvas id="sgPad" width="900" height="260" aria-label="مربع التوقيع"></canvas><button type="button" class="sg-btn ghost sm" id="sgClear">مسح</button></div>' +
      (needPort(d) ? '<div class="sg-port"><span>حق عرض الأعمال (البند الخاص في العقد): يرجى اختيار أحد الخيارين</span><label><input type="radio" name="sgPort" value="yes"><span><b>أوافق</b> أن تعرض آسكون العمل في معرض أعمالها ومنصاتها</span></label><label><input type="radio" name="sgPort" value="no"><span><b>لا أوافق</b> على عرض العمل</span></label></div>' : '') +
      '<label class="sg-ok"><input type="checkbox" id="sgAgree"><span>اطّلعت على العقد كاملاً، وأوافق على جميع بنوده، وأعدّ هذا التوقيع الإلكتروني ملزماً كتوقيعي الخطي.</span></label>' +
      '<div class="sg-err" id="sgErr" hidden></div><button type="button" class="sg-btn" id="sgGo">توقيع العقد</button></section>';
  }
  function bindPad() {
    var cv = document.getElementById('sgPad'), cx = cv.getContext('2d'), drawn = false, down = false, last = null;
    cx.lineWidth = 3.2; cx.lineCap = 'round'; cx.lineJoin = 'round'; cx.strokeStyle = '#1d3fbf';
    function pt(e) { var r = cv.getBoundingClientRect(); return {x: (e.clientX - r.left) * cv.width / r.width, y: (e.clientY - r.top) * cv.height / r.height}; }
    cv.addEventListener('pointerdown', function (e) { down = true; last = pt(e); cv.setPointerCapture(e.pointerId); e.preventDefault(); });
    cv.addEventListener('pointermove', function (e) { if (!down) return; var p = pt(e); cx.beginPath(); cx.moveTo(last.x, last.y); cx.lineTo(p.x, p.y); cx.stroke(); last = p; drawn = true; e.preventDefault(); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (k) { cv.addEventListener(k, function () { down = false; }); });
    document.getElementById('sgClear').onclick = function () { cx.clearRect(0, 0, cv.width, cv.height); drawn = false; };
    document.getElementById('sgGo').onclick = function () {
      var err = document.getElementById('sgErr'), name = document.getElementById('sgName').value.trim(), title = document.getElementById('sgTitle').value.trim();
      var fail = function (m) { err.textContent = m; err.hidden = false; };
      if (name.length < 2) return fail('يرجى كتابة الاسم الكامل');
      if (!drawn) return fail('يرجى رسم التوقيع في المربع');
      var pr = document.querySelector('input[name=sgPort]:checked'); if (needPort(data) && !pr) return fail('يرجى تحديد الموافقة على عرض العمل أو عدمها');
      if (!document.getElementById('sgAgree').checked) return fail('يجب الموافقة على بنود العقد');
      var img = cv.toDataURL('image/png'); if (img.length > 240000) { var t = document.createElement('canvas'); t.width = 600; t.height = 173; t.getContext('2d').drawImage(cv, 0, 0, 600, 173); img = t.toDataURL('image/png'); }
      this.disabled = true; this.textContent = 'جارٍ الحفظ…'; var btn = this;
      rpc('contract_sign', {p_token: tok, p_name: name, p_title: title, p_img: img, p_ua: navigator.userAgent.slice(0, 300), p_portfolio: pr ? pr.value : null}).then(function (r) {
        if (r && r.ok) { window.scrollTo({top: 0}); load(); return; }
        btn.disabled = false; btn.textContent = 'توقيع العقد'; fail(r && r.error === 'gone' ? 'العقد لم يعد متاحاً للتوقيع' : 'لم تتم العملية، يرجى المحاولة مجدداً');
      }).catch(function () { btn.disabled = false; btn.textContent = 'توقيع العقد'; fail('توجد مشكلة في الاتصال'); });
    };
  }
  load();
})();
