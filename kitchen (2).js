/* كافيه الشارع — المطبخ: باريستا مرسوم، محطات حقيقية، وخطوات لكل مشروب */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var S = window.CS.state;

  /* ترتيب الخطوات لكل مشروب */
  var RECIPES = {
    qahwa: ['cup', 'grind', 'brew'],
    shai: ['cup', 'brew'],
    capp: ['cup', 'grind', 'brew', 'steam'],
    asir: ['cup', 'grind'],
    crois: ['grind', 'brew']
  };
  var ST_NAME = { cup: 'كوباية', grind: 'طحن', brew: 'ماكينة', steam: 'مبخرة لبن' };

  /* ---------- الشخصيات المرسومة (SVG، من غير صور) ---------- */
  function baristaSVG() {
    return '<svg viewBox="0 0 60 92" width="100%" height="100%" aria-hidden="true">' +
      '<ellipse cx="30" cy="88" rx="17" ry="4" fill="#00000033"/>' +
      '<rect x="15" y="42" width="30" height="34" rx="11" fill="#3b5d4f"/>' +
      '<rect x="24" y="44" width="12" height="26" rx="4" fill="#f3e3c3" opacity=".9"/>' +
      '<rect x="18" y="41" width="24" height="7" rx="3.5" fill="#2b3f37"/>' +
      '<rect x="6" y="46" width="9" height="22" rx="4.5" fill="#e8b98c"/>' +
      '<rect x="45" y="46" width="9" height="22" rx="4.5" fill="#e8b98c"/>' +
      '<circle cx="30" cy="27" r="14" fill="#f0c49a"/>' +
      '<path d="M16 24a14 14 0 0 1 28 0v-4a14 14 0 0 0-28 0z" fill="#3a2a1e"/>' +
      '<path d="M15 22c0-9 7-14 15-14s15 5 15 14c0 0-6-5-15-5s-15 5-15 5z" fill="#3a2a1e"/>' +
      '<circle cx="25" cy="27" r="1.7" fill="#241608"/><circle cx="35" cy="27" r="1.7" fill="#241608"/>' +
      '<path d="M26 33q4 3 8 0" stroke="#241608" stroke-width="1.5" fill="none" stroke-linecap="round"/>' +
      '</svg>';
  }
  var SKIN = ['#f0c49a', '#d9a273', '#b87b4b', '#8d5a35', '#f6d7b6'];
  var HAIR = ['#2b1a10', '#4a2c18', '#6b3f1d', '#1c1c1c', '#8a5a2b'];
  var SHIRT = ['#5b7fb3', '#b3565b', '#5aa87a', '#a06bb3', '#c98a3c'];
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function customerSVG() {
    var skin = pick(SKIN), hair = pick(HAIR), shirt = pick(SHIRT);
    return '<svg viewBox="0 0 60 92" width="100%" height="100%" aria-hidden="true">' +
      '<ellipse cx="30" cy="88" rx="16" ry="4" fill="#00000033"/>' +
      '<rect x="16" y="44" width="28" height="32" rx="10" fill="' + shirt + '"/>' +
      '<rect x="7" y="48" width="9" height="20" rx="4.5" fill="' + skin + '"/>' +
      '<rect x="44" y="48" width="9" height="20" rx="4.5" fill="' + skin + '"/>' +
      '<circle cx="30" cy="28" r="14" fill="' + skin + '"/>' +
      '<path d="M15 22c0-9 7-14 15-14s15 5 15 14c0 0-6-5-15-5s-15 5-15 5z" fill="' + hair + '"/>' +
      '<circle cx="25" cy="28" r="1.7" fill="#241608"/><circle cx="35" cy="28" r="1.7" fill="#241608"/>' +
      '<path d="M26 34q4 3 8 0" stroke="#241608" stroke-width="1.5" fill="none" stroke-linecap="round"/>' +
      '</svg>';
  }

  /* ---------- حالة المطبخ ---------- */
  var k = { idx: 0, custId: null, busy: false, avatarFor: null, walking: false };
  function paintMenu() {
    var m = document.querySelector('.k-menu');
    if (!m) return;
    m.innerHTML = '<b>☕ المشروبات</b>' + CS.DRINKS.map(function (d) {
      return '<span class="mrow"><em>' + d.emoji + '</em>' + d.name + '<i>' + d.price + '</i></span>';
    }).join('');
  }

  var barista = $('#kBarista');
  if (barista) barista.innerHTML = baristaSVG();

  function recipeOf(drink) { return RECIPES[drink] || ['cup', 'brew']; }
  function cur() { return window.CS.cust(); }

  function paintCustomer() {
    var c = cur();
    var av = $('#kAvatar'), bub = $('#kBubble'), pat = $('#kPat'), cust = $('#kCust');
    if (!c) {
      av.innerHTML = ''; bub.textContent = 'مستني زبون…'; pat.style.width = '0%';
      cust.classList.remove('here'); return;
    }
    cust.classList.add('here');
    if (k.custId !== c.id) {
      k.custId = c.id; k.idx = 0;
      av.innerHTML = customerSVG();
      bub.textContent = CS.drinkOf(c.drink).emoji + ' ' + CS.nameOf(c.drink);
      paintSteps();
    }
    pat.style.width = Math.max(0, (c.patience / c.max) * 100) + '%';
    pat.style.background = c.patience / c.max < 0.35 ? '#ff6b6b' : '#57d68b';
  }

  function paintRecipeStrip() {
    var el = document.getElementById('kRecipe');
    if (!el) return;
    var c = cur();
    if (!c) { el.innerHTML = '<b>مستني زبون…</b>'; return; }
    var rec = recipeOf(c.drink);
    var chips = rec.map(function (st, i) {
      var cls = i < k.idx ? 'ok' : i === k.idx ? 'now' : '';
      return '<span class="chip ' + cls + '">' + (i < k.idx ? '✓ ' : '') + ST_NAME[st] + '</span>';
    }).join('<span class="arw">←</span>');
    el.innerHTML = '<b>خطوات ' + CS.nameOf(c.drink) + ' (' + k.idx + '/' + rec.length + ')</b><div class="chips">' + chips + '</div>';
  }

  function paintSteps() {
    paintRecipeStrip();
    var c = cur();
    var rec = c ? recipeOf(c.drink) : [];
    Array.prototype.forEach.call(document.querySelectorAll('.station'), function (b) {
      var st = b.getAttribute('data-st');
      var i = rec.indexOf(st);
      b.classList.toggle('done', i > -1 && i < k.idx);
      b.classList.toggle('next', i === k.idx && !CS.state.cup);
    });
    var serve = $('#kServe');
    if (serve) serve.classList.toggle('on', !!CS.state.cup);
    var hint = $('#kHint');
    if (hint) {
      hint.textContent = CS.state.cup
        ? 'الكوباية جاهزة — دوس «قدّم للزبون»'
        : rec.length ? 'الخطوة الجاية: ' + (ST_NAME[rec[k.idx]] || '') + ' (' + k.idx + '/' + rec.length + ')' : 'استنى زبون';
    }
  }

  function walkTo(pct) {
    if (!barista) return;
    k.walking = true;
    barista.style.left = pct + '%';
    barista.classList.add('walking');
    setTimeout(function () { barista.classList.remove('walking'); k.walking = false; }, 380);
  }

  function doStep(st) {
    var c = cur();
    if (!c) { CS.toast('مفيش زبون في الكاونتر'); return; }
    if (CS.state.cup) { CS.toast('الكوباية جاهزة — قدّمها'); return; }
    if (k.busy) return;
    var rec = recipeOf(c.drink);
    var btn = document.querySelector('.station[data-st="' + st + '"]');
    var room = $('#kRoom'), x = 40;
    if (btn && room) {
      var rb = room.getBoundingClientRect(), bb = btn.getBoundingClientRect();
      x = ((bb.left - rb.left) / rb.width) * 100;
      x = Math.max(2, Math.min(62, x));
    }
    walkTo(x);
    k.busy = true;
    if (btn) btn.classList.add('working');
    setTimeout(function () {
      if (btn) btn.classList.remove('working');
      k.busy = false;
      if (rec[k.idx] === st) {
        k.idx++;
        CS.beep(700 + k.idx * 90, 0.09, 'triangle');
        if (k.idx >= rec.length) {
          CS.makeCup(c.drink);
          CS.toast('تمام! الكوباية جاهزة');
          CS.beep(980, 0.12, 'sine');
        }
      } else {
        c.patience = Math.max(1500, c.patience - 3500);
        CS.beep(190, 0.14, 'sawtooth');
        CS.toast('غلط — الخطوة كانت ' + (ST_NAME[rec[k.idx]] || ''));
        if (btn) { btn.classList.add('bad'); setTimeout(function () { btn.classList.remove('bad'); }, 400); }
      }
      paintSteps();
    }, 620);
  }

  /* ---------- تبديل المشهد ---------- */
  var inKitchen = false;
  function setScene(kitchen) {
    inKitchen = kitchen;
    var street = $('#street'), queue = $('#queue'), bar = $('.bar'), counter = $('.counter'), kit = $('#kitchen');
    var sceneBtn = $('#sceneBtn');
    if (kitchen) {
      [street, queue, bar, counter].forEach(function (el) { if (el) el.hidden = true; });
      kit.hidden = false;
      kit.classList.remove('out'); kit.classList.add('in');
      sceneBtn.innerHTML = '<span>🏙️</span>الشارع';
      paintCustomer(); paintSteps();
    } else {
      kit.hidden = true;
      [street, queue, bar, counter].forEach(function (el) { if (el) el.hidden = false; });
      sceneBtn.innerHTML = '<span>🍳</span>المطبخ';
      if (window.CS.paintQueue) CS.paintQueue();
    }
    CS.beep(kitchen ? 620 : 480, 0.1, 'sine');
  }

  if ($('#sceneBtn')) $('#sceneBtn').addEventListener('click', function () { setScene(!inKitchen); });
  Array.prototype.forEach.call(document.querySelectorAll('.station'), function (b) {
    b.addEventListener('click', function () { doStep(b.getAttribute('data-st')); });
  });
  if ($('#kServe')) $('#kServe').addEventListener('click', function () {
    if (!CS.state.cup) { CS.toast('حضّر المشروب الأول'); return; }
    CS.serveFirst();
    k.idx = 0; k.custId = null;
    setTimeout(function () { paintCustomer(); paintSteps(); }, 60);
  });

  /* زر الخطوات */
  var info = document.createElement('button');
  info.id = 'recipeBtn'; info.className = 'kinfo'; info.textContent = 'الخطوات ؟';
  if ($('#kitchen')) $('#kitchen').appendChild(info);
  info.addEventListener('click', function () {
    var box = $('#recipeList');
    box.innerHTML = CS.DRINKS.map(function (d) {
      var rec = recipeOf(d.id).map(function (s) { return ST_NAME[s]; }).join(' ← ');
      return '<div class="up"><div class="ic">' + d.emoji + '</div><div class="tx"><div class="t">' + d.name +
        '</div><div class="d">' + rec + '</div></div></div>';
    }).join('');
    $('#recipeModal').hidden = false;
  });
  if ($('#closeRecipe')) $('#closeRecipe').addEventListener('click', function () { $('#recipeModal').hidden = true; });

  paintMenu();
  setInterval(function () { if (inKitchen) { paintCustomer(); paintSteps(); } }, 300);
})();
