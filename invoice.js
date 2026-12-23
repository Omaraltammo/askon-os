/* AskON — الفاتورة وإيصال القبض وكشف الحساب: أوراق A4 رسمية. مشترك بين النظام وصفحة الفاتورة للعميل. */
(function () {
  'use strict';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); };
  var CO = {name: 'شركة أسكون للاستشارات', en: 'Askon for Consultancies', brand: 'AskON Creative Agency', reg: '22434', addr: 'دمشق، العدوي، المجمع التجاري', email: 'info@askonltd.com', web: 'askonltd.com'};
  var KIND = {standard: ['فاتورة', 'Invoice'], deposit: ['فاتورة دفعة مقدمة', 'Advance Payment Invoice'], milestone: ['فاتورة دفعة مرحلية', 'Milestone Invoice'], final: ['الفاتورة الختامية', 'Final Invoice'], change: ['فاتورة أمر تعديل إضافي', 'Change Order Invoice']};
  var METHOD = {cash: 'نقداً', bank: 'تحويل بنكي', shamcash: 'شام كاش'};
  var CUR = {USD: 'دولار أمريكي', SYP: 'ليرة سورية', EUR: 'يورو'};
  function num(n, d) { return new Intl.NumberFormat('en-US', {maximumFractionDigits: d == null ? 2 : d}).format(+n || 0); }
  function money(n, cur) { n = +n || 0; var s = num(n, cur === 'SYP' ? 0 : 2); return cur === 'USD' ? '$' + s : cur === 'EUR' ? '€' + s : s + ' ل.س'; }
  function subOf(d) { return (d.items || []).reduce(function (t, x) { return t + (+x.q || 0) * (+x.p || 0); }, 0); }
  function totalOf(d) { return Math.round(Math.max(0, subOf(d) - (+d.discount || 0)) * 100) / 100; }
  function fullDate(iso) { if (!iso) return ''; try { return new Date(String(iso).slice(0, 10) + 'T00:00:00').toLocaleDateString('ar-SY-u-nu-latn', {day: 'numeric', month: 'long', year: 'numeric'}); } catch (e) { return iso; } }
  function sypOf(v, rate) { return num(Math.round((+v || 0) * rate), 0) + ' ل.س'; }

  /* المبلغ كتابةً (تفقيط) */
  var ONES = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة', 'عشرة', 'أحد عشر', 'اثنا عشر', 'ثلاثة عشر', 'أربعة عشر', 'خمسة عشر', 'ستة عشر', 'سبعة عشر', 'ثمانية عشر', 'تسعة عشر'];
  var TENS = ['', '', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'];
  var HUND = ['', 'مئة', 'مئتان', 'ثلاثمئة', 'أربعمئة', 'خمسمئة', 'ستمئة', 'سبعمئة', 'ثمانمئة', 'تسعمئة'];
  function w999(n) { var h = Math.floor(n / 100), r = n % 100, p = []; if (h) p.push(HUND[h]); if (r) { if (r < 20) p.push(ONES[r]); else { var o = r % 10; p.push(o ? ONES[o] + ' و' + TENS[Math.floor(r / 10)] : TENS[Math.floor(r / 10)]); } } return p.join(' و'); }
  function scale(n, one, two, few, many) { if (!n) return ''; if (n === 1) return one; if (n === 2) return two; if (n <= 10) return w999(n) + ' ' + few; return w999(n).replace(/مئتان$/, 'مئتا') + ' ' + many; }
  function words(v) {
    v = Math.floor(Math.abs(+v || 0)); if (!v) return 'صفر';
    var b = Math.floor(v / 1e9), m = Math.floor(v / 1e6) % 1000, t = Math.floor(v / 1000) % 1000, r = v % 1000, p = [];
    if (b) p.push(scale(b, 'مليار', 'ملياران', 'مليارات', 'مليار'));
    if (m) p.push(scale(m, 'مليون', 'مليونان', 'ملايين', 'مليون'));
    if (t) p.push(scale(t, 'ألف', 'ألفان', 'آلاف', 'ألف'));
    if (r) p.push(w999(r));
    return p.join(' و');
  }
  function inWords(v, cur) {
    v = Math.round((+v || 0) * 100) / 100; var i = Math.floor(v), c = Math.round((v - i) * 100);
    return 'فقط ' + words(i).replace(/(مئتان|ألفان|مليونان|ملياران)$/, function (m) { return m.slice(0, -1); }) + ' ' + (CUR[cur] || cur) + (c && cur !== 'SYP' ? ' و' + c + ' سنتاً' : '') + ' لا غير';
  }

  function head(o, title, en, no) {
    return '<header class="iv-head">' + (o.logo || '<b>ASKON</b>') + '<div class="iv-co"><b>' + esc(CO.name) + '</b><span class="ltr">' + esc(CO.en) + ' · ' + esc(CO.brand) + '</span><span>' + esc(CO.addr) + ' · السجل التجاري ' + esc((o.p1 && o.p1.reg) || CO.reg) + '</span></div></header>' +
      '<div class="iv-title"><div><h1>' + esc(title) + '</h1><span class="iv-en ltr">' + esc(en) + '</span></div><div class="iv-no"><span>الرقم</span><b class="ltr">' + esc(no || 'مسودة') + '</b></div></div>';
  }
  function foot(no) { return '<footer class="iv-foot"><span>' + esc(CO.name) + ' — ' + esc(CO.brand) + ' · دمشق</span><span class="ltr">' + esc(CO.web) + ' · ' + esc(CO.email) + (no ? ' · ' + esc(no) : '') + '</span></footer>'; }
  function ink(A, show) { return '<div class="iv-ink">' + (show && A && A.stamp ? '<img class="iv-stamp" src="' + A.stamp + '" alt="ختم الشركة">' : '') + (show && A && A.sign ? '<img class="iv-signimg" src="' + A.sign + '" alt="التوقيع">' : '') + '</div>'; }

  // inv: {no, kind, issue, due, doc, status, paid}  o: {edit, mode:'screen'|'hand'|'askon', logo, askon, p1, ack}
  function render(inv, o) {
    o = o || {}; var E = !!o.edit, d = inv.doc || {}, cur = d.cur || 'USD', rate = +d.rate || 0, dual = cur === 'USD' && rate > 0, to = d.to || {};
    var K = KIND[inv.kind] || KIND.standard, sub = subOf(d), tot = totalOf(d), paid = +inv.paid || 0, bal = Math.max(0, Math.round((tot - paid) * 100) / 100);
    var fIn = function (path, val, ph, cls) { return E ? '<input class="iv-in ' + (cls || '') + '" data-iv="' + path + '" value="' + esc(val) + '" placeholder="' + esc(ph || '') + '">' : (val ? esc(val) : '<span class="iv-blank"></span>'); };
    var showA = o.mode === 'askon', H = function (k) { return (d.hide || []).indexOf(k) >= 0; };
    var h = '<article class="iv" data-mode="' + esc(o.mode || 'screen') + '">';
    if (inv.status === 'void') h += '<div class="iv-mark void">ملغاة</div>'; else if (!E && tot > 0 && paid >= tot - 0.005) h += '<div class="iv-mark paid">مدفوعة</div>';
    h += head(o, K[0], K[1], inv.no);
    h += '<dl class="iv-meta"><div><dt>تاريخ الإصدار</dt><dd>' + esc(fullDate(inv.issue) || (E ? 'عند الإصدار' : '—')) + '</dd></div><div><dt>تاريخ الاستحقاق</dt><dd>' + esc(fullDate(inv.due) || 'عند الاستلام') + '</dd></div><div><dt>العملة</dt><dd>' + esc(CUR[cur] || cur) + '</dd></div>' + (dual && !H('eq') ? '<div><dt>سعر الصرف</dt><dd class="ltr">1 USD = ' + esc(num(rate, 0)) + ' SYP</dd></div>' : '') + '</dl>';
    h += '<div class="iv-parties"><div class="iv-to"><span class="iv-pl">فاتورة إلى السادة</span><b>' + fIn('to.name', to.name, 'اسم العميل / الجهة') + '</b>' +
      '<dl><div><dt>جهة الاتصال</dt><dd>' + fIn('to.contact', to.contact, 'الاسم أو الهاتف') + '</dd></div><div><dt>العنوان</dt><dd>' + fIn('to.addr', to.addr, 'العنوان (اختياري)') + '</dd></div></dl></div>' +
      '<div class="iv-to"><span class="iv-pl">بخصوص</span><b>' + fIn('project', d.project, 'اسم المشروع') + '</b>' + (H('refs') ? '' : '<dl><div><dt>مرجع العقد</dt><dd class="ltr">' + fIn('ref', d.ref, 'SC-…') + '</dd></div>' + (d.po || E ? '<div><dt>مرجع العميل</dt><dd>' + fIn('po', d.po, 'رقم أمر الشراء إن وُجد') + '</dd></div>' : '') + '</dl>') + '</div></div>';
    h += '<table class="iv-tbl"><thead><tr><th class="i">#</th><th>البيان</th><th class="n">الكمية</th><th class="n">سعر الوحدة</th><th class="n">المجموع</th>' + (E ? '<th class="x"></th>' : '') + '</tr></thead><tbody>';
    (d.items || []).forEach(function (x, i) {
      h += '<tr><td class="i ltr">' + String(i + 1).padStart(2, '0') + '</td><td>' + (E ? '<input class="iv-in" data-iv="items.' + i + '.d" value="' + esc(x.d) + '" placeholder="وصف الخدمة أو الدفعة">' : esc(x.d)) + '</td>' +
        '<td class="n ltr">' + (E ? '<input class="iv-in n" type="number" min="0" step="any" data-iv="items.' + i + '.q" value="' + esc(x.q) + '">' : esc(num(x.q))) + '</td>' +
        '<td class="n ltr">' + (E ? '<input class="iv-in n" type="number" min="0" step="any" data-iv="items.' + i + '.p" value="' + esc(x.p) + '">' : esc(money(x.p, cur))) + '</td>' +
        '<td class="n ltr">' + esc(money((+x.q || 0) * (+x.p || 0), cur)) + '</td>' + (E ? '<td class="x"><button type="button" class="iv-x" data-action="ivItemDel" data-i="' + i + '" aria-label="حذف البند">×</button></td>' : '') + '</tr>';
    });
    h += '</tbody></table>' + (E ? '<button type="button" class="iv-add" data-action="ivItemAdd">+ بند جديد</button>' : '');
    h += '<div class="iv-bottom"><div class="iv-words">' + (tot > 0 && !H('words') ? '<span>المبلغ المستحق كتابةً</span><b>' + esc(inWords(tot, cur)) + '</b>' : '') +
      (H('pm') ? '' : '<span class="iv-pm-l">طرق الدفع المعتمدة</span><div class="iv-pm">' + ['cash', 'bank', 'shamcash'].map(function (k) { return '<i>' + esc(METHOD[k]) + '</i>'; }).join('') + '</div>') +
      (d.payNote ? '<p class="iv-pnote">' + esc(d.payNote) + '</p>' : '') + '</div>';
    h += '<dl class="iv-sum"><div><dt>المجموع</dt><dd class="ltr">' + esc(money(sub, cur)) + '</dd></div>' + (+d.discount ? '<div><dt>الخصم</dt><dd class="ltr">− ' + esc(money(d.discount, cur)) + '</dd></div>' : '') +
      '<div class="tot"><dt>الإجمالي المستحق</dt><dd class="ltr">' + esc(money(tot, cur)) + '</dd></div>' + (dual && !H('eq') ? '<div class="eq"><dt>ما يعادل</dt><dd class="ltr">' + esc(sypOf(tot, rate)) + '</dd></div>' : '') +
      (paid > 0 ? '<div><dt>المدفوع</dt><dd class="ltr">' + esc(money(paid, cur)) + '</dd></div><div class="bal"><dt>الرصيد المتبقي</dt><dd class="ltr">' + esc(money(bal, cur)) + '</dd></div>' : '') + '</dl></div>';
    if ((d.notes || E) && !H('notes')) h += '<section class="iv-notes"><span class="iv-pl">ملاحظات وشروط</span>' + (E ? '<textarea class="iv-ta" data-iv="notes" rows="2" placeholder="مثال: تُسدد هذه الفاتورة وفق الملحق المالي للعقد.">' + esc(d.notes || '') + '</textarea>' : '<p>' + esc(d.notes).replace(/\n/g, '<br>') + '</p>') + '</section>';
    var ack = o.ack;
    h += '<section class="iv-signs' + (H('recv') ? ' one' : '') + '"><div class="iv-sig"><span class="iv-pl">عن ' + esc(CO.name) + '</span>' + ink(o.askon, showA) + '<span class="iv-sl">التوقيع والختم</span></div>' + (H('recv') ? '' :
      '<div class="iv-sig"><span class="iv-pl">استلام العميل</span><dl><div><dt>الاسم</dt><dd>' + (ack ? esc(ack.name) : '<span class="iv-blank"></span>') + '</dd></div><div><dt>التاريخ</dt><dd>' + (ack ? esc(fullDate(String(ack.at).slice(0, 10))) + ' <small>(تأكيد إلكتروني)</small>' : '<span class="iv-blank"></span>') + '</dd></div></dl><div class="iv-ink sm"></div><span class="iv-sl">توقيع المستلم</span></div>') + '</section>';
    h += foot(inv.no) + '</article>';
    return h;
  }

  // p: {no, date, amount, cur, amountInv, method, ref, note}  inv: {no, doc, total, paidAfter}  o: {logo, askon, mode}
  function receipt(p, inv, o) {
    o = o || {}; var d = inv.doc || {}, to = d.to || {}, icur = d.cur || 'USD', bal = Math.max(0, Math.round(((+inv.total || 0) - (+inv.paidAfter || 0)) * 100) / 100);
    var h = '<article class="iv iv-rc">' + head(o, 'إيصال قبض', 'Payment Receipt', p.no);
    h += '<dl class="iv-meta"><div><dt>التاريخ</dt><dd>' + esc(fullDate(p.date)) + '</dd></div><div><dt>طريقة الدفع</dt><dd>' + esc(METHOD[p.method] || p.method) + '</dd></div><div><dt>عن الفاتورة</dt><dd class="ltr">' + esc(inv.no || '—') + '</dd></div>' + (p.ref ? '<div><dt>رقم المرجع</dt><dd class="ltr">' + esc(p.ref) + '</dd></div>' : '') + '</dl>';
    h += '<div class="iv-rc-body"><p>استلمنا من السادة: <b>' + esc(to.name || '—') + '</b></p><p class="iv-rc-amt">مبلغاً وقدره <b class="ltr">' + esc(money(p.amount, p.cur)) + '</b></p><p class="iv-rc-w">' + esc(inWords(p.amount, p.cur)) + '</p>' +
      '<p>وذلك ' + esc(d.project ? 'عن مشروع «' + d.project + '»' : 'عن الفاتورة المذكورة') + (p.cur !== icur ? ' — بما يعادل ' + esc(money(p.amountInv, icur)) : '') + '.</p>' + (p.note ? '<p class="iv-pnote">' + esc(p.note) + '</p>' : '') + '</div>';
    h += '<dl class="iv-sum rc"><div><dt>قيمة الفاتورة</dt><dd class="ltr">' + esc(money(inv.total, icur)) + '</dd></div><div><dt>إجمالي المدفوع حتى تاريخه</dt><dd class="ltr">' + esc(money(inv.paidAfter, icur)) + '</dd></div><div class="tot"><dt>الرصيد المتبقي</dt><dd class="ltr">' + esc(money(bal, icur)) + '</dd></div></dl>';
    h += '<section class="iv-signs"><div class="iv-sig"><span class="iv-pl">المستلم عن ' + esc(CO.name) + '</span>' + ink(o.askon, o.mode === 'askon') + '<span class="iv-sl">التوقيع والختم</span></div><div class="iv-sig"><span class="iv-pl">الدافع</span><div class="iv-ink sm"></div><span class="iv-sl">التوقيع</span></div></section>';
    return h + foot(p.no) + '</article>';
  }

  // st: {name, rows:[{date, text, debit, credit, cur}], cur}  — الرصيد يُحسب داخلياً
  function statement(st, o) {
    o = o || {}; var cur = st.cur || 'USD', bal = 0, dr = 0, cr = 0;
    var h = '<article class="iv iv-st">' + head(o, 'كشف حساب عميل', 'Statement of Account', o.today ? fullDate(o.today) : '');
    h += '<div class="iv-parties one"><div class="iv-to"><span class="iv-pl">العميل</span><b>' + esc(st.name) + '</b><dl><div><dt>العملة</dt><dd>' + esc(CUR[cur] || cur) + '</dd></div><div><dt>تاريخ الكشف</dt><dd>' + esc(fullDate(o.today)) + '</dd></div></dl></div></div>';
    h += '<table class="iv-tbl"><thead><tr><th style="width:110px">التاريخ</th><th>البيان</th><th class="n">مدين</th><th class="n">دائن</th><th class="n">الرصيد</th></tr></thead><tbody>';
    (st.rows || []).forEach(function (r) { dr += +r.debit || 0; cr += +r.credit || 0; bal = Math.round((bal + (+r.debit || 0) - (+r.credit || 0)) * 100) / 100;
      h += '<tr><td>' + esc(fullDate(r.date)) + '</td><td>' + esc(r.text) + '</td><td class="n ltr">' + (r.debit ? esc(money(r.debit, cur)) : '—') + '</td><td class="n ltr">' + (r.credit ? esc(money(r.credit, cur)) : '—') + '</td><td class="n ltr">' + esc(money(bal, cur)) + '</td></tr>'; });
    h += '</tbody></table><dl class="iv-sum"><div><dt>إجمالي الفواتير</dt><dd class="ltr">' + esc(money(dr, cur)) + '</dd></div><div><dt>إجمالي المدفوع</dt><dd class="ltr">' + esc(money(cr, cur)) + '</dd></div><div class="tot"><dt>الرصيد المستحق</dt><dd class="ltr">' + esc(money(bal, cur)) + '</dd></div></dl>';
    h += '<p class="iv-fine">يُرجى مراجعة هذا الكشف وإبلاغنا بأي ملاحظات خلال سبعة أيام من تاريخه، وإلا اعتُبر صحيحاً.</p>';
    h += '<section class="iv-signs one"><div class="iv-sig"><span class="iv-pl">عن ' + esc(CO.name) + '</span>' + ink(o.askon, o.mode === 'askon') + '<span class="iv-sl">التوقيع والختم</span></div></section>';
    return h + foot('') + '</article>';
  }

  window.AskonInvoice = {CO: CO, KIND: KIND, METHOD: METHOD, CUR: CUR, money: money, num: num, subOf: subOf, totalOf: totalOf, inWords: inWords, render: render, receipt: receipt, statement: statement, esc: esc, fullDate: fullDate};
})();
