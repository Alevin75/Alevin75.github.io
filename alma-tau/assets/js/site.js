/* ALMA-TAU demo site — interactions & booking engine (demo, no backend) */
(function () {
  'use strict';
  var lang = (document.documentElement.lang || 'ru').slice(0, 2) === 'en' ? 'en' : 'ru';
  var NB = '\u00a0';
  var T = {
    ru: {
      nights: ['ночь', 'ночи', 'ночей'],
      wk: 'пн-чт', we: 'пт-вс',
      wk_s: 'будни', we_s: 'выходные',
      chosen: 'Выбрано', pick: 'Выбрать',
      guests: 'гостя', guests1: 'гость',
      perNight: 'пн-чт / пт-вс',
      stock: 'В наличии',
      choose: 'Выберите даты, чтобы посчитать стоимость',
      needDates: 'Укажите дату заезда и выезда',
      needRoom: 'Выберите категорию',
      dateOrder: 'Дата выезда должна быть позже заезда',
      req: 'Заполните поле',
      phoneErr: 'Укажите телефон',
      summaryRoom: 'Проживание',
      svc: 'Услуги',
      services: 'Дополнительные услуги',
      dDates: 'Заезд — выезд', dGuests: 'Гости', dRoom: 'Категория', dStay: 'Проживание',
      dSvc: 'Доп. услуги', dTotal: 'Итого', dGuest: 'Гость',
      lang: 'ru'
    },
    en: {
      nights: ['night', 'nights', 'nights'],
      wk: 'mon-thu', we: 'fri-sun',
      wk_s: 'weekdays', we_s: 'weekend',
      chosen: 'Selected', pick: 'Select',
      guests: 'guests', guests1: 'guest',
      perNight: 'mon-thu / fri-sun',
      stock: 'Available',
      choose: 'Pick dates to calculate the price',
      needDates: 'Please choose check-in and check-out dates',
      needRoom: 'Please select a room type',
      dateOrder: 'Check-out must be after check-in',
      req: 'Required field',
      phoneErr: 'Enter a phone number',
      summaryRoom: 'Stay',
      svc: 'Services',
      services: 'Extra services',
      dDates: 'Check-in — check-out', dGuests: 'Guests', dRoom: 'Room type', dStay: 'Stay',
      dSvc: 'Extra services', dTotal: 'Total', dGuest: 'Guest',
      lang: 'en'
    }
  }[lang];

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseISO(s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function addDays(d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
  function fmtDate(d) { return pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + d.getFullYear(); }
  function nightsWord(n) {
    if (lang === 'en') return n === 1 ? T.nights[0] : T.nights[1];
    var n10 = n % 10, n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return T.nights[0];
    if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return T.nights[1];
    return T.nights[2];
  }
  function money(n) {
    return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, NB) + NB + 'KZT';
  }
  function guestsWord(n) { return lang === 'en' ? (n === 1 ? T.guests1 : T.guests) : T.guests; }

  /* ---------- шапка ---------- */
  var head = $('#head');
  function onScroll() {
    if (!head) return;
    if (window.scrollY > 40) head.classList.add('is-stuck');
    else head.classList.remove('is-stuck');
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- мобильное меню ---------- */
  var mb = $('#menuBtn');
  if (mb) {
    mb.addEventListener('click', function () { document.body.classList.toggle('mnav-open'); });
    $$('#mnav a').forEach(function (a) {
      a.addEventListener('click', function () { document.body.classList.remove('mnav-open'); });
    });
  }

  /* ---------- появление при скролле ---------- */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    $$('.rv').forEach(function (el) { io.observe(el); });
  } else {
    $$('.rv').forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- галереи ---------- */
  $$('[data-gal]').forEach(function (gal) {
    var track = $('.gal-track', gal);
    var cnt = $('.gal-count', gal);
    var prev = $('.gal-btn.prev', gal);
    var next = $('.gal-btn.next', gal);
    var n = $$('img', track).length;
    function idx() { return Math.round(track.scrollLeft / Math.max(1, track.clientWidth)); }
    function upd() { if (cnt) cnt.textContent = (idx() + 1) + ' / ' + n; }
    function go(dir) {
      var w = track.clientWidth;
      var i = idx() + dir;
      if (i < 0) i = n - 1;
      if (i >= n) i = 0;
      track.scrollTo({ left: i * w, behavior: 'smooth' });
    }
    if (prev) prev.addEventListener('click', function () { go(-1); });
    if (next) next.addEventListener('click', function () { go(1); });
    track.addEventListener('scroll', function () {
      window.clearTimeout(track._t);
      track._t = window.setTimeout(upd, 60);
    });
    if (n < 2) { if (prev) prev.style.display = 'none'; if (next) next.style.display = 'none'; if (cnt) cnt.style.display = 'none'; }
  });

  /* ---------- лайтбокс ---------- */
  var lb = document.createElement('div');
  lb.className = 'lb';
  lb.innerHTML = '<button class="lb-close" type="button" aria-label="close">✕</button>' +
    '<button class="lb-prev" type="button" aria-label="prev">‹</button>' +
    '<img alt="">' +
    '<button class="lb-next" type="button" aria-label="next">›</button>' +
    '<div class="lb-cap"></div>';
  document.body.appendChild(lb);
  var lbImg = $('img', lb), lbCap = $('.lb-cap', lb), lbList = [], lbI = 0;
  function lbShow() {
    var im = lbList[lbI];
    if (!im) return;
    lbImg.src = im.src;
    lbImg.alt = im.alt || '';
    lbCap.textContent = (im.alt || '') + ' · ' + (lbI + 1) + ' / ' + lbList.length;
  }
  function lbOpen(list, i) {
    lbList = list; lbI = i; lb.classList.add('on');
    document.body.style.overflow = 'hidden';
    lbShow();
  }
  function lbClose() { lb.classList.remove('on'); document.body.style.overflow = ''; }
  document.addEventListener('click', function (ev) {
    var im = ev.target.closest ? ev.target.closest('img[data-lb]') : null;
    if (im) {
      var key = im.getAttribute('data-lb');
      var list = $$('img[data-lb="' + key + '"]');
      lbOpen(list, list.indexOf(im));
      return;
    }
    if (ev.target.closest && ev.target.closest('[data-gal] .gal-btn')) return;
  });
  $('.lb-close', lb).addEventListener('click', lbClose);
  $('.lb-prev', lb).addEventListener('click', function () { lbI = (lbI - 1 + lbList.length) % lbList.length; lbShow(); });
  $('.lb-next', lb).addEventListener('click', function () { lbI = (lbI + 1) % lbList.length; lbShow(); });
  lb.addEventListener('click', function (ev) { if (ev.target === lb) lbClose(); });
  document.addEventListener('keydown', function (ev) {
    if (!lb.classList.contains('on')) return;
    if (ev.key === 'Escape') lbClose();
    if (ev.key === 'ArrowLeft') { lbI = (lbI - 1 + lbList.length) % lbList.length; lbShow(); }
    if (ev.key === 'ArrowRight') { lbI = (lbI + 1) % lbList.length; lbShow(); }
  });

  /* ---------- даты: минимум — сегодня ---------- */
  var todayISO = iso(new Date());
  $$('input[type=date]').forEach(function (inp) { inp.min = todayISO; });

  /* ---------- демо-панель «Ресепшен» ---------- */
  var admWrap = $('#admWrap');
  if (admWrap) {
    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function dd(s) { var p = String(s).split('-'); return p[2] + '.' + p[1] + '.' + p[0]; }
    function read() {
      try { return JSON.parse(localStorage.getItem('alma_demo_requests') || '[]'); } catch (e) { return []; }
    }
    function renderAdm() {
      var list = read();
      if (!list.length) {
        admWrap.innerHTML = '<div class="adm-empty">Заявок пока нет. Оформите заявку в <a href="booking.html" style="text-decoration:underline">модуле брони</a> — она появится здесь.</div>';
        return;
      }
      var rows = list.slice().reverse().map(function (r, idx) {
        var svc = (r.services || []).map(function (x) { return esc(x.name) + (x.qty > 1 ? ' ×' + x.qty : ''); }).join(', ');
        return '<tr>' +
          '<td class="num">' + esc(r.num) + '<br><small style="color:#8a867f">' + esc(r.created) + '</small></td>' +
          '<td>' + esc(r.name) + '<br>' + esc(r.phone) + (r.email ? '<br><small>' + esc(r.email) + '</small>' : '') + '</td>' +
          '<td>' + esc(r.room) + '</td>' +
          '<td>' + dd(r['in']) + ' — ' + dd(r.out) + '<br><small>' + r.nights + ' ' + nightsWord(r.nights) + '</small></td>' +
          '<td>' + r.guests + '</td>' +
          '<td>' + (svc || '—') + '</td>' +
          '<td class="sum">' + money(r.total) + '</td>' +
          '<td><span class="pill">новая</span></td>' +
          '<td><button class="btn btn-outline btn-sm" data-del="' + (list.length - 1 - idx) + '">✕</button></td>' +
          '</tr>';
      }).join('');
      admWrap.innerHTML = '<table class="adm-t"><tr><td>№ заявки</td><td>Гость</td><td>Категория</td><td>Заезд — выезд</td><td>Гости</td><td>Доп. услуги</td><td>Сумма</td><td>Статус</td><td></td></tr>' + rows + '</table>';
      $$('[data-del]', admWrap).forEach(function (b) {
        b.addEventListener('click', function () {
          var list2 = read();
          list2.splice(+b.getAttribute('data-del'), 1);
          localStorage.setItem('alma_demo_requests', JSON.stringify(list2));
          renderAdm();
        });
      });
    }
    renderAdm();
    var clr = $('#admClear');
    if (clr) clr.addEventListener('click', function () {
      if (window.confirm('Удалить все демо-заявки из этого браузера?')) {
        localStorage.removeItem('alma_demo_requests');
        renderAdm();
      }
    });
    window.addEventListener('storage', renderAdm);
  }

  /* ---------- модуль бронирования ---------- */
  var calcList = $('#calcList');
  if (!calcList || !window.ALMA) return;
  var ROOMS = window.ALMA.rooms, SERVICES = window.ALMA.services;

  var bIn = $('#bIn'), bOut = $('#bOut'), bG = $('#bGuests');
  var svcList = $('#svcList'), sumDates = $('#sumDates'), sumLines = $('#sumLines'), sumTotal = $('#sumTotal');
  var btnSubmit = $('#btnSubmit'), done = $('#done'), sum = $('#sum'), datesNote = $('#datesNote');
  var state = { roomId: null, services: {}, done: false };

  /* --- разбор параметров --- */
  var q = new URLSearchParams(window.location.search);
  var qIn = q.get('in'), qOut = q.get('out'), qG = q.get('g'), qCat = q.get('cat');
  if (qIn) bIn.value = qIn;
  if (qOut) bOut.value = qOut;
  if (qG && bG) bG.value = qG;
  if (qCat) state.roomId = qCat;

  /* --- подсказка минимальной даты выезда --- */
  bIn.addEventListener('change', function () {
    if (bIn.value) {
      var d = parseISO(bIn.value);
      bOut.min = iso(addDays(d, 1));
      if (!bOut.value || parseISO(bOut.value) <= d) bOut.value = iso(addDays(d, 1));
    }
    recalc();
  });
  bOut.addEventListener('change', recalc);
  if (bG) bG.addEventListener('change', recalc);

  function nightsInfo() {
    if (!bIn.value || !bOut.value) return null;
    var a = parseISO(bIn.value), b = parseISO(bOut.value);
    if (b <= a) return { error: T.dateOrder };
    var wk = 0, we = 0, n = 0;
    for (var d = new Date(a.getTime()); d < b; d = addDays(d, 1)) {
      var w = d.getDay();
      if (w === 5 || w === 6 || w === 0) we++; else wk++;
      n++;
    }
    return { a: a, b: b, wk: wk, we: we, n: n };
  }

  function roomById(id) {
    for (var i = 0; i < ROOMS.length; i++) if (String(ROOMS[i].id) === String(id)) return ROOMS[i];
    return null;
  }

  /* --- блокировка дат в прошлом --- */
  function sanitizeDates() {
    if (bIn.value && bIn.value < todayISO) bIn.value = '';
    if (bOut.value && bOut.value <= (bIn.value || todayISO)) bOut.value = '';
  }

  function renderCalc() {
    sanitizeDates();
    var ni = nightsInfo();
    calcList.innerHTML = '';
    if (datesNote) {
      if (!bIn.value || !bOut.value) datesNote.textContent = T.choose;
      else if (ni && ni.error) datesNote.textContent = ni.error;
      else if (ni) datesNote.textContent = fmtDate(ni.a) + ' → ' + fmtDate(ni.b) + ' · ' + ni.n + ' ' + nightsWord(ni.n) + ' · ' + (bG ? bG.value : 2) + ' ' + guestsWord(+bG.value || 2);
    }
    ROOMS.forEach(function (r) {
      var row = document.createElement('div');
      row.className = 'crow';
      var name = r[lang] || r.ru;
      var stock = r[lang + '_stock'] || r.ru_stock;
      var total = ni && !ni.error ? ni.wk * r.wk + ni.we * r.we : null;
      var calc = '';
      if (total !== null) {
        calc = ni.n + ' ' + nightsWord(ni.n) + ': ' +
          (ni.wk ? ni.wk + ' × ' + money(r.wk) + ' (' + T.wk + ')' : '') +
          (ni.wk && ni.we ? ' + ' : '') +
          (ni.we ? ni.we + ' × ' + money(r.we) + ' (' + T.we + ')' : '');
      }
      row.innerHTML =
        '<div class="crow-l"><h4>' + name + '</h4>' +
        '<div class="p">' + money(r.wk) + ' / ' + money(r.we) + ' · ' + T.perNight + ' · ' + stock + '</div>' +
        (calc ? '<div class="calc">' + calc + '</div>' : '') +
        '</div>' +
        '<div class="crow-r">' +
        '<div class="crow-total"><b>' + (total !== null ? money(total) : '—') + '</b><span>' + (ni && !ni.error ? ni.n + ' ' + nightsWord(ni.n) : '') + '</span></div>' +
        '<label class="pick"><input type="radio" name="room" value="' + r.id + '"' + (String(state.roomId) === String(r.id) ? ' checked' : '') + '>' +
        '<span>' + (String(state.roomId) === String(r.id) ? T.chosen : T.pick) + '</span></label>' +
        '</div>';
      calcList.appendChild(row);
    });
    $$('input[name=room]', calcList).forEach(function (inp) {
      inp.addEventListener('change', function () {
        state.roomId = inp.value;
        $$('.pick span', calcList).forEach(function (s) { s.textContent = T.pick; });
        inp.nextElementSibling.textContent = T.chosen;
        updateSummary();
      });
    });
  }

  function renderServices() {
    svcList.innerHTML = '';
    SERVICES.forEach(function (s) {
      var row = document.createElement('label');
      row.className = 'srow off';
      row.setAttribute('data-id', s.id);
      var nm = s[lang] || s.ru;
      row.innerHTML =
        '<input class="chk" type="checkbox">' +
        '<span class="n">' + nm.name + '<small>' + nm.unit + '</small></span>' +
        '<span class="pr">' + money(s.price) + '</span>' +
        (s.qty ? '<span class="qty"><input type="number" min="1" max="12" value="1" disabled></span>' : '<span class="qty"></span>');
      svcList.appendChild(row);
      var chk = $('.chk', row), qty = $('.qty input', row);
      chk.addEventListener('change', function () {
        row.classList.toggle('off', !chk.checked);
        if (qty) { qty.disabled = !chk.checked; if (chk.checked) state.services[s.id] = +qty.value || 1; else delete state.services[s.id]; }
        else if (chk.checked) state.services[s.id] = 1;
        else delete state.services[s.id];
        updateSummary();
      });
      if (qty) qty.addEventListener('input', function () {
        if (chk.checked) { state.services[s.id] = Math.max(1, +qty.value || 1); updateSummary(); }
      });
    });
  }

  function serviceTotal() {
    var tot = 0, rows = [];
    SERVICES.forEach(function (s) {
      if (!state.services[s.id]) return;
      var k = state.services[s.id], nm = s[lang] || s.ru;
      tot += s.price * k;
      rows.push({ name: nm.name, qty: k, unit: nm.unit, sum: s.price * k });
    });
    return { total: tot, rows: rows };
  }

  function updateSummary() {
    if (state.done) return;
    var ni = nightsInfo();
    var r = roomById(state.roomId);
    var st = serviceTotal();
    var lines = [];
    var roomTotal = 0;
    if (ni && !ni.error) {
      sumDates.textContent = fmtDate(ni.a) + ' → ' + fmtDate(ni.b) + ' · ' + ni.n + ' ' + nightsWord(ni.n) + ' · ' + (bG ? bG.value : 2) + ' ' + guestsWord(+bG.value || 2);
    } else {
      sumDates.textContent = ni && ni.error ? ni.error : T.choose;
    }
    if (r && ni && !ni.error) {
      roomTotal = ni.wk * r.wk + ni.we * r.we;
      lines.push('<li><span>' + (r[lang] || r.ru) + ' · ' + ni.n + ' ' + nightsWord(ni.n) + '</span><span>' + money(roomTotal) + '</span></li>');
    } else if (r) {
      lines.push('<li><span>' + (r[lang] || r.ru) + '</span><span>' + money(r.wk) + ' / ' + T.perNight + '</span></li>');
    }
    st.rows.forEach(function (x) {
      lines.push('<li><span>' + x.name + (x.qty > 1 ? ' × ' + x.qty : '') + '</span><span>' + money(x.sum) + '</span></li>');
    });
    sumLines.innerHTML = lines.join('');
    var total = roomTotal + st.total;
    sumTotal.textContent = (ni && !ni.error) ? money(total) : '0' + NB + 'KZT';
    btnSubmit.disabled = false;
  }

  function recalc() { renderCalc(); updateSummary(); }

  /* --- отправка --- */
  function markErr(id, on, msg) {
    var f = $(id);
    if (!f) return;
    f.classList.toggle('err', !!on);
    if (msg) { var m = $('.msg', f); if (m) m.textContent = msg; }
  }
  function validate() {
    var ok = true;
    var name = $('#fName').value.trim();
    var phone = $('#fPhone').value.replace(/[^\d]/g, '');
    if (name.length < 2) { markErr('#fld-name', true, T.req); ok = false; } else markErr('#fld-name', false);
    if (phone.length < 7) { markErr('#fld-phone', true, T.phoneErr); ok = false; } else markErr('#fld-phone', false);
    return ok;
  }

  btnSubmit.addEventListener('click', function () {
    var ni = nightsInfo();
    var r = roomById(state.roomId);
    if (!bIn.value || !bOut.value) { datesNote.textContent = T.needDates; document.getElementById('step1').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    if (ni && ni.error) { datesNote.textContent = T.dateOrder; document.getElementById('step1').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    if (!r) { sumDates.textContent = T.needRoom; document.getElementById('step2').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    if (!validate()) { document.getElementById('step4').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }

    var st = serviceTotal();
    var roomTotal = ni.wk * r.wk + ni.we * r.we;
    var now = new Date();
    var list = [];
    try { list = JSON.parse(localStorage.getItem('alma_demo_requests') || '[]'); } catch (e) { list = []; }
    var num = 'AT-' + pad(now.getDate()) + pad(now.getMonth() + 1) + '-' + pad(list.length + 1) + (list.length >= 99 ? '' : '');
    var rec = {
      num: num,
      created: fmtDate(now) + ' ' + pad(now.getHours()) + ':' + pad(now.getMinutes()),
      name: $('#fName').value.trim(),
      phone: $('#fPhone').value.trim(),
      email: $('#fEmail').value.trim(),
      note: $('#fNote').value.trim(),
      room: r.ru,
      roomEn: r.en,
      'in': bIn.value, out: bOut.value, nights: ni.n, guests: +bG.value || 2,
      wk: ni.wk, we: ni.we,
      roomTotal: roomTotal,
      services: st.rows,
      total: roomTotal + st.total,
      status: 'new'
    };
    list.push(rec);
    try { localStorage.setItem('alma_demo_requests', JSON.stringify(list)); } catch (e) { }
    state.done = true;

    $('#doneNum').textContent = '№ ' + num;
    var rateParts = [];
    if (ni.wk) rateParts.push(ni.wk + ' × ' + money(r.wk) + ' ' + T.wk);
    if (ni.we) rateParts.push(ni.we + ' × ' + money(r.we) + ' ' + T.we);
    var dl = [
      [T.dDates, fmtDate(ni.a) + ' — ' + fmtDate(ni.b) + ' (' + ni.n + ' ' + nightsWord(ni.n) + ')'],
      [T.dGuests, String(rec.guests)],
      [T.dRoom, r[lang] || r.ru],
      [T.dStay, money(roomTotal) + ' (' + rateParts.join(' + ') + ')']
    ];
    if (st.rows.length) dl.push([T.dSvc, st.rows.map(function (x) { return x.name + (x.qty > 1 ? ' × ' + x.qty : ''); }).join(', ')]);
    dl.push([T.dTotal, money(rec.total)]);
    dl.push([T.dGuest, rec.name + ' · ' + rec.phone + (rec.email ? ' · ' + rec.email : '')]);
    $('#doneList').innerHTML = dl.map(function (p) { return '<dt>' + p[0] + '</dt><dd>' + p[1] + '</dd>'; }).join('');

    $$('.step', document).forEach(function (s) { s.style.display = 'none'; });
    done.classList.add('on');
    sum.style.display = 'none';
    done.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  var btnNew = $('#btnNew');
  if (btnNew) btnNew.addEventListener('click', function () {
    state.done = false; state.roomId = null; state.services = {};
    bIn.value = ''; bOut.value = '';
    $('#fName').value = ''; $('#fPhone').value = ''; $('#fEmail').value = ''; $('#fNote').value = '';
    $$('.step', document).forEach(function (s) { s.style.display = ''; });
    done.classList.remove('on');
    sum.style.display = '';
    recalc();
    document.getElementById('step1').scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  renderServices();
  recalc();

  /* ---------- демо-панель «Ресепшен» ---------- */
  var admWrap = $('#admWrap');
  if (admWrap) {
    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function dd(s) { var p = String(s).split('-'); return p[2] + '.' + p[1] + '.' + p[0]; }
    function read() {
      try { return JSON.parse(localStorage.getItem('alma_demo_requests') || '[]'); } catch (e) { return []; }
    }
    function renderAdm() {
      var list = read();
      if (!list.length) {
        admWrap.innerHTML = '<div class="adm-empty">Заявок пока нет. Оформите заявку в <a href="booking.html" style="text-decoration:underline">модуле брони</a> — она появится здесь.</div>';
        return;
      }
      var rows = list.slice().reverse().map(function (r, idx) {
        var svc = (r.services || []).map(function (x) { return esc(x.name) + (x.qty > 1 ? ' ×' + x.qty : ''); }).join(', ');
        return '<tr>' +
          '<td class="num">' + esc(r.num) + '<br><small style="color:#8a867f">' + esc(r.created) + '</small></td>' +
          '<td>' + esc(r.name) + '<br>' + esc(r.phone) + (r.email ? '<br><small>' + esc(r.email) + '</small>' : '') + '</td>' +
          '<td>' + esc(r.room) + '</td>' +
          '<td>' + dd(r['in']) + ' — ' + dd(r.out) + '<br><small>' + r.nights + ' ' + nightsWord(r.nights) + '</small></td>' +
          '<td>' + r.guests + '</td>' +
          '<td>' + (svc || '—') + '</td>' +
          '<td class="sum">' + money(r.total) + '</td>' +
          '<td><span class="pill">новая</span></td>' +
          '<td><button class="btn btn-outline btn-sm" data-del="' + (list.length - 1 - idx) + '">✕</button></td>' +
          '</tr>';
      }).join('');
      admWrap.innerHTML = '<table class="adm-t"><tr><td>№ заявки</td><td>Гость</td><td>Категория</td><td>Заезд — выезд</td><td>Гости</td><td>Доп. услуги</td><td>Сумма</td><td>Статус</td><td></td></tr>' + rows + '</table>';
      $$('[data-del]', admWrap).forEach(function (b) {
        b.addEventListener('click', function () {
          var list2 = read();
          list2.splice(+b.getAttribute('data-del'), 1);
          localStorage.setItem('alma_demo_requests', JSON.stringify(list2));
          renderAdm();
        });
      });
    }
    renderAdm();
    var clr = $('#admClear');
    if (clr) clr.addEventListener('click', function () {
      if (window.confirm('Удалить все демо-заявки из этого браузера?')) {
        localStorage.removeItem('alma_demo_requests');
        renderAdm();
      }
    });
    window.addEventListener('storage', renderAdm);
  }
})();
