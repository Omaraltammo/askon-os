/* AskON — صفحة الفاتورة للعميل: بتقرا الفاتورة من invoice_view وبتأكّد الاستلام عبر invoice_ack (بدون حساب). */
(function () {
  'use strict';
  var C = window.ASKON_CONFIG || {}, box = document.getElementById('sg'), I = window.AskonInvoice;
  var esc = I.esc, logo = (document.querySelector('.sg-logo svg') || {}).outerHTML || '';
  var tok = (location.hash || '').replace(/^#/, '').trim();
  function gone(msg) { box.innerHTML = '<div class="sg-empty"><b>' + esc(msg || 'الرابط غير متاح') + '</b><span>قد يكون الرابط أُوقف أو أُلغيت الفاتورة. يرجى التواصل مع شركة أسكون للاستشارات.</span></div>'; }
  function rpc(fn, body) { return fetch(C.SUPABASE_URL + '/rest/v1/rpc/' + fn, {method: 'POST', headers: {'content-type': 'application/json', apikey: C.SUPABASE_ANON_KEY, authorization: 'Bearer ' + C.SUPABASE_ANON_KEY}, body: JSON.stringify(body)}).then(function (r) { return r.json(); }); }
  var no = function (d) { return 'INV-' + String(d.issue_date || '').slice(0, 4) + '-' + String(d.seq || 0).padStart(3, '0'); };
  if (!/^[a-f0-9]{36}$/.test(tok) || !C.SUPABASE_URL || !C.SUPABASE_ANON_KEY) { gone(); return; }
  function load() {
    rpc('invoice_view', {p_token: tok}).then(function (d) {
      if (!d || d.error) { gone(); return; }
      var doc = d.doc || {}, cur = doc.cur || d.currency || 'USD', tot = +d.total || 0, paid = +d.paid || 0, bal = Math.max(0, Math.round((tot - paid) * 100) / 100), full = tot > 0 && paid >= tot - 0.005;
      document.title = 'AskON — ' + no(d);
      var st = full ? 'مدفوعة بالكامل ✓ — شكراً لكم' : (paid > 0 ? 'الرصيد المتبقي ' + I.money(bal, cur) : 'المبلغ المستحق ' + I.money(tot, cur)) + (!full && d.due_date ? ' · تاريخ الاستحقاق ' + I.fullDate(d.due_date) : '');
      var paper = I.render({no: no(d), kind: d.kind, issue: d.issue_date, due: d.due_date, doc: doc, status: 'issued', paid: paid}, {mode: d.askon_sig && d.askon_sig.sign ? 'askon' : 'screen', logo: logo, askon: d.askon_sig || {}, ack: d.ack});
      var pays = (d.payments || []).map(function (p) { return '<li><b class="ltr">' + esc(I.money(p.amount, p.currency)) + '</b><span>' + esc(I.fullDate(p.paid_on)) + ' · ' + esc(I.METHOD[p.method] || '') + ' · <span class="ltr">RC-' + esc(String(p.paid_on).slice(0, 4)) + '-' + esc(String(p.seq || 0).padStart(3, '0')) + '</span></span></li>'; }).join('');
      box.innerHTML = '<div class="sg-bar"><div><b>' + esc(no(d)) + '</b><span>' + esc(st) + '</span></div><button type="button" class="sg-btn ghost" id="sgPrint">حفظ PDF / طباعة</button></div>' +
        '<div class="sg-paper">' + paper + '</div>' +
        (pays ? '<section class="sg-panel iv-vpays"><h2>الدفعات المستلمة</h2><ul>' + pays + '</ul></section>' : '') +
        (d.ack ? '<div class="sg-done"><b>تم تأكيد الاستلام ✓</b><span>أكّد ' + esc(d.ack.name) + ' استلام الفاتورة بتاريخ ' + esc(I.fullDate(String(d.ack.at).slice(0, 10))) + '.</span></div>' :
          '<section class="sg-panel" id="sgPanel"><h2>تأكيد استلام الفاتورة</h2><p>يرجى كتابة اسمكم لتأكيد استلام هذه الفاتورة. التأكيد لا يعني السداد، ويُسجَّل لدى شركة أسكون للاستشارات.</p>' +
          '<div class="sg-g"><label><span>الاسم الكامل</span><input id="ivName" maxlength="120" autocomplete="name" value="' + esc((doc.to && doc.to.contact) && !/\d{5}/.test(doc.to.contact) ? doc.to.contact : '') + '"></label></div>' +
          '<div class="sg-err" id="sgErr" hidden></div><button type="button" class="sg-btn" id="ivAck" style="margin-top:14px">تأكيد الاستلام</button></section>');
      document.getElementById('sgPrint').onclick = function () { var t = document.title; document.title = 'AskON ' + no(d) + ' — ' + ((doc.to && doc.to.name) || ''); window.print(); setTimeout(function () { document.title = t; }, 1500); };
      var b = document.getElementById('ivAck'); if (b) b.onclick = function () {
        var err = document.getElementById('sgErr'), name = document.getElementById('ivName').value.trim();
        if (name.length < 2) { err.textContent = 'يرجى كتابة الاسم الكامل'; err.hidden = false; return; }
        b.disabled = true; b.textContent = 'جارٍ الحفظ…';
        rpc('invoice_ack', {p_token: tok, p_name: name, p_ua: navigator.userAgent.slice(0, 300)}).then(function (r) {
          if (r && r.ok) { load(); return; } b.disabled = false; b.textContent = 'تأكيد الاستلام'; err.textContent = r && r.error === 'gone' ? 'الفاتورة لم تعد متاحة' : 'لم تتم العملية، يرجى المحاولة مجدداً'; err.hidden = false;
        }).catch(function () { b.disabled = false; b.textContent = 'تأكيد الاستلام'; err.textContent = 'توجد مشكلة في الاتصال'; err.hidden = false; });
      };
    }).catch(function () { gone('توجد مشكلة في الاتصال، يرجى المحاولة لاحقاً'); });
  }
  load();
})();
