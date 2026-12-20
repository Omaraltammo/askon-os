/* AskON — صفحة توقيع العقد للزبون: بتقرا العقد من contract_view وبتوقّع عبر contract_sign (بدون حساب). */
(function () {
  'use strict';
  var C = window.ASKON_CONFIG || {}, box = document.getElementById('sg'), AC = window.AskonContract;
  var esc = AC.esc, logo = (document.querySelector('.sg-logo svg') || {}).outerHTML || '';
  var tok = (location.hash || '').replace(/^#/, '').trim(), data = null;
  function gone(msg) { box.innerHTML = '<div class="sg-empty"><b>' + esc(msg || 'الرابط مو متاح') + '</b><span>يمكن انوقف أو انلغى العقد. تواصلوا مع آسكون.</span></div>'; }
  function rpc(fn, body) { return fetch(C.SUPABASE_URL + '/rest/v1/rpc/' + fn, {method: 'POST', headers: {'content-type': 'application/json', apikey: C.SUPABASE_ANON_KEY, authorization: 'Bearer ' + C.SUPABASE_ANON_KEY}, body: JSON.stringify(body)}).then(function (r) { return r.json(); }); }
  var no = function (d) { return 'SC-' + String(d.created_at || '').slice(0, 4) + '-' + String(d.seq || 0).padStart(3, '0'); };
  if (!/^[a-f0-9]{36}$/.test(tok) || !C.SUPABASE_URL || !C.SUPABASE_ANON_KEY) { gone(); return; }
  function load() {
    rpc('contract_view', {p_token: tok}).then(function (d) {
      if (!d || d.error) { gone(); return; } data = d; var signed = !!(d.client_sig && d.client_sig.img);
      document.title = 'AskON — ' + no(d);
      var paper = AC.render(d.doc || {}, {mode: signed ? 'final' : (d.askon_sig && d.askon_sig.sign ? 'askon' : 'screen'), no: no(d), logo: logo, askon: d.askon_sig || {}, client: d.client_sig, hash: d.hash});
      box.innerHTML = '<div class="sg-bar"><div><b>' + esc(no(d)) + '</b><span>' + esc(signed ? 'وقّعتو العقد ✓ — نسخة نهائية' : 'اقرؤوا العقد للآخر، وبعدين وقّعوا تحت') + '</span></div><button type="button" class="sg-btn ghost" id="sgPrint">' + (signed ? 'احفظ PDF / اطبع' : 'اطبع للمراجعة') + '</button></div>' +
        '<div class="sg-paper">' + paper + '</div>' + (signed ? '<div class="sg-done"><b>شكراً لكن ✓</b><span>انحفظ توقيعكن، ووصل إشعار لآسكون. فيكن تحفظوا نسخة PDF من الزر فوق.</span></div>' : signPanel(d));
      document.getElementById('sgPrint').onclick = function () { var t = document.title; document.title = 'AskON ' + no(d) + (signed ? ' — نسخة نهائية موقّعة' : ''); window.print(); setTimeout(function () { document.title = t; }, 1500); };
      if (!signed) bindPad();
    }).catch(function () { gone('في مشكلة بالاتصال، جرّبوا كمان شوي'); });
  }
  function needPort(d) { var doc = d.doc || {}; return doc.portfolio === 'client' && (doc.clauses || []).some(function (c) { return c.k === 'portfolio' && c.on !== false; }); }
  function signPanel(d) {
    var p2 = (d.doc && d.doc.p2) || {};
    return '<section class="sg-panel" id="sgPanel"><h2>التوقيع</h2><p>بالتوقيع هون بتأكدوا إنكن قريتو العقد وموافقين على كل بنوده وملاحقه.</p>' +
      '<div class="sg-g"><label><span>الاسم الكامل للمفوض بالتوقيع</span><input id="sgName" maxlength="120" value="' + esc(p2.rep || '') + '" autocomplete="name"></label><label><span>الصفة</span><input id="sgTitle" maxlength="120" value="' + esc(p2.title || '') + '"></label></div>' +
      '<div class="sg-padw"><span>ارسموا توقيعكن هون (بالإصبع أو الماوس)</span><canvas id="sgPad" width="900" height="260" aria-label="مربع التوقيع"></canvas><button type="button" class="sg-btn ghost sm" id="sgClear">امسح</button></div>' +
      (needPort(d) ? '<div class="sg-port"><span>حق عرض الأعمال (البند الخاص بالعرض بالعقد): اختاروا وحدة</span><label><input type="radio" name="sgPort" value="yes"><span><b>أوافق</b> إنو آسكون تعرض الشغل بمعرض أعمالها وصفحاتها</span></label><label><input type="radio" name="sgPort" value="no"><span><b>لا أوافق</b> على عرض الشغل</span></label></div>' : '') +
      '<label class="sg-ok"><input type="checkbox" id="sgAgree"><span>قريت العقد كامل، وبوافق على كل بنوده، وبعتبر هالتوقيع الإلكتروني ملزم متل توقيعي الخطي.</span></label>' +
      '<div class="sg-err" id="sgErr" hidden></div><button type="button" class="sg-btn" id="sgGo">وقّع العقد</button></section>';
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
      if (name.length < 2) return fail('اكتبوا الاسم الكامل');
      if (!drawn) return fail('ارسموا التوقيع بالمربع');
      var pr = document.querySelector('input[name=sgPort]:checked'); if (needPort(data) && !pr) return fail('اختاروا إذا موافقين على عرض الشغل أو لا');
      if (!document.getElementById('sgAgree').checked) return fail('لازم توافقوا على بنود العقد');
      var img = cv.toDataURL('image/png'); if (img.length > 240000) { var t = document.createElement('canvas'); t.width = 600; t.height = 173; t.getContext('2d').drawImage(cv, 0, 0, 600, 173); img = t.toDataURL('image/png'); }
      this.disabled = true; this.textContent = 'عم نحفظ…'; var btn = this;
      rpc('contract_sign', {p_token: tok, p_name: name, p_title: title, p_img: img, p_ua: navigator.userAgent.slice(0, 300), p_portfolio: pr ? pr.value : null}).then(function (r) {
        if (r && r.ok) { window.scrollTo({top: 0}); load(); return; }
        btn.disabled = false; btn.textContent = 'وقّع العقد'; fail(r && r.error === 'gone' ? 'العقد ما عاد متاح للتوقيع' : 'ما زبط، جرّبوا كمان مرة');
      }).catch(function () { btn.disabled = false; btn.textContent = 'وقّع العقد'; fail('في مشكلة بالاتصال'); });
    };
  }
  load();
})();
