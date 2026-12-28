/* كافيه الشارع — منطق اللعبة (JS خالص، من غير أي مكتبات) */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };

  var DRINKS = [
    { id: 'qahwa', name: 'قهوة', emoji: '☕', price: 10 },
    { id: 'shai', name: 'شاي', emoji: '🍵', price: 7 },
    { id: 'capp', name: 'كابتشينو', emoji: '🥤', price: 16 },
    { id: 'asir', name: 'عصير', emoji: '🧃', price: 12 },
    { id: 'crois', name: 'كرواسون', emoji: '🥐', price: 14 }
  ];
  var NAMES = ['أحمد', 'سلمى', 'محمود', 'نورا', 'ياسين', 'هالة', 'عمر', 'مريم', 'كريم', 'دنيا', 'طارق', 'سارة', 'حسن', 'ملك'];
  var FACES = ['🧑', '👩', '👨', '🧕', '👨‍🦱', '👩‍🦰', '👴', '🧔', '👧', '🧑‍🎓', '👨‍💼', '👩‍🏫'];
  var WALKERS = ['🚶', '🚶‍♀️', '🧍', '🧍‍♂️', '🚶‍♂️', '🧍‍♀️', '🐈', '🚲'];
  var SAVE = 'coffee-street-v1';

  var state = {
    coins: 0, level: 1, served: 0, best: 0, points: 0, stage: 1,
    cap: 2, brewMs: 1500, tipMul: 1, spawnMs: 3600,
    customers: [], cup: null, brewing: null,
    nextSpawn: 1400, sound: true, buildings: 6, up: {}
  };

  var UPGRADES = [
    { id: 'machine', ic: '⚙️', t: 'ماكينة أحسن', d: 'التحضير أسرع 25%', max: 3, cost: function (l) { return 60 + l * 55; }, apply: function () { state.brewMs = Math.max(450, state.brewMs * 0.75); } },
    { id: 'seats', ic: '🪑', t: 'كرسي زيادة', d: 'زبون زيادة في نفس الوقت', max: 3, cost: function (l) { return 80 + l * 70; }, apply: function () { state.cap += 1; } },
    { id: 'decor', ic: '🪴', t: 'ديكور وورد', d: 'بقشيش أعلى 50%', max: 3, cost: function (l) { return 70 + l * 60; }, apply: function () { state.tipMul += 0.5; } },
    { id: 'street', ic: '🏙️', t: 'شارع أكبر', d: 'زباين تيجي أسرع + عمارة جديدة', max: 3, cost: function (l) { return 130 + l * 110; }, apply: function () { state.spawnMs = Math.max(1500, state.spawnMs * 0.78); addBuilding(); } }
  ];

  /* ---------- تخزين ---------- */
  function save() {
    try {
      localStorage.setItem(SAVE, JSON.stringify({
        coins: state.coins, level: state.level, served: state.served, best: state.best,
        points: state.points, stage: state.stage,
        cap: state.cap, brewMs: state.brewMs, tipMul: state.tipMul, spawnMs: state.spawnMs,
        up: state.up, buildings: state.buildings, sound: state.sound,
        player: state.player || null, vol: state.vol || null, lang: state.lang || 'ar',
        day: state.day, dayMin: state.dayMin, walkouts: state.walkouts,
        dayServed: state.dayServed, dayEarned: state.dayEarned, missions: state.missions || null
      }));
    } catch (e) {}
  }
  function load() {
    try {
      var d = JSON.parse(localStorage.getItem(SAVE) || 'null');
      if (d && typeof d.coins === 'number') {
        state.coins = d.coins; state.level = d.level || 1; state.served = d.served || 0;
        state.best = d.best || 0; state.cap = d.cap || 2; state.brewMs = d.brewMs || 1500;
        state.points = d.points || 0; state.stage = d.stage || 1;
        state.tipMul = d.tipMul || 1; state.spawnMs = d.spawnMs || 3600;
        state.up = d.up || {}; state.buildings = d.buildings || 6;
        state.sound = d.sound !== false;
        if (d.player) state.player = d.player;
        if (d.vol) state.vol = d.vol;
        if (typeof d.lang === 'string') state.lang = d.lang;
        if (typeof d.day === 'number') state.day = d.day;
        if (typeof d.dayMin === 'number') state.dayMin = d.dayMin;
        if (typeof d.walkouts === 'number') state.walkouts = d.walkouts;
        if (typeof d.dayServed === 'number') state.dayServed = d.dayServed;
        if (typeof d.dayEarned === 'number') state.dayEarned = d.dayEarned;
        if (d.missions) state.missions = d.missions;
      }
    } catch (e) {}
  }

  /* ---------- صوت بسيط ---------- */
  var AC = null;
  function beep(freq, dur, type) {
    if (!state.sound) return;
    try {
      if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
      var o = AC.createOscillator(), g = AC.createGain();
      o.type = type || 'sine'; o.frequency.value = freq;
      g.gain.value = 0.05; o.connect(g); g.connect(AC.destination);
      o.start(); g.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + (dur || 0.12));
      o.stop(AC.currentTime + (dur || 0.12));
    } catch (e) {}
  }

  /* ---------- الشارع ---------- */
  function addBuilding() {
    state.buildings = Math.min(14, state.buildings + 1);
    paintBuildings();
  }
  function paintBuildings() {
    var box = $('#buildings');
    if (box.children.length >= state.buildings) return;
    while (box.children.length < state.buildings) {
      var h = 30 + Math.round(Math.random() * 40);
      var d = document.createElement('div');
      d.className = 'bld';
      d.style.height = h + 'px';
      d.style.background = ['#3a2d22', '#43332a', '#2f2620', '#4a3a2c'][Math.floor(Math.random() * 4)];
      d.innerHTML = '<i></i>';
      box.appendChild(d);
    }
  }
  function paintStreet() {
    var st = $('#street');
    if (!st.querySelector('.lamp')) {
      var l1 = document.createElement('div'); l1.className = 'lamp'; l1.style.right = '14%'; st.appendChild(l1);
      var l2 = document.createElement('div'); l2.className = 'lamp'; l2.style.right = '84%'; st.appendChild(l2);
    }
    var want = Math.min(4, state.cap);
    var have = st.querySelectorAll('.table').length;
    if (have !== want) {
      Array.prototype.forEach.call(st.querySelectorAll('.table'), function (n) { n.remove(); });
      for (var i = 0; i < want; i++) {
        var tb = document.createElement('div');
        tb.className = 'table';
        tb.textContent = '🪑';
        tb.style.left = (16 + i * 17) + '%';
        st.appendChild(tb);
      }
    }
    if (!st.querySelector('.car')) {
      var c = document.createElement('div');
      c.className = 'car'; c.textContent = '🚗';
      c.style.left = '-24px'; c.style.setProperty('--far', '420px');
      c.style.animationDuration = '14s';
      st.appendChild(c);
    }
  }

  function paintWalkers() {
    var box = $('#walkers');
    box.innerHTML = '';
    for (var i = 0; i < 6; i++) {
      var w = document.createElement('div');
      w.className = 'walker';
      w.textContent = WALKERS[i % WALKERS.length];
      w.style.right = (8 + Math.random() * 60) + '%';
      w.style.setProperty('--dist', '-' + (120 + Math.random() * 260) + 'px');
      w.style.animationDuration = (9 + Math.random() * 9).toFixed(1) + 's';
      w.style.animationDelay = '-' + (Math.random() * 9).toFixed(1) + 's';
      w.style.opacity = 0.9;
      box.appendChild(w);
    }
  }

  /* ---------- HUD ---------- */
  function paintHud() {
    $('#coins').textContent = state.coins;
    if ($('#points')) $('#points').textContent = state.points;
    $('#level').textContent = state.level;
    if ($('#served')) $('#served').textContent = state.served;
    $('#soundBtn').textContent = state.sound ? '🔊' : '🔇';
    var need = state.level * 6, prev = (state.level - 1) * 6;
    var pct = Math.max(0, Math.min(100, ((state.served - prev) / 6) * 100));
    if ($('#toNext')) {
      $('#toNext').textContent = Math.max(0, need - state.served);
      $('#progFill').style.width = pct + '%';
      $('#lv').textContent = state.level;
      $('#seatTxt').textContent = state.cap + ' كرسي';
      paintStreet();
      $('#machIcon').textContent = (state.up.machine || 0) > 0 ? '⚙️' : '🔧';
    }
    var affordable = UPGRADES.some(function (u) { return (state.up[u.id] || 0) < u.max && state.coins >= u.cost(state.up[u.id] || 0); });
    $('#upgradeBadge').hidden = !affordable;
    if (window.CS) CS.paint();
  }

  /* ---------- البار ---------- */
  function paintDrinks() {
    var box = $('#drinks');
    box.innerHTML = '';
    DRINKS.forEach(function (d) {
      var b = document.createElement('button');
      b.className = 'drink';
      b.setAttribute('data-id', d.id);
      b.innerHTML = '<span class="e">' + d.emoji + '</span><span>' + d.name + '</span><span class="k">' + d.price + ' 🪙</span>';
      b.addEventListener('click', function () { pick(d.id); });
      box.appendChild(b);
    });
  }
  function paintBrew() {
    var fill = $('#brewFill'), txt = $('#brewText');
    Array.prototype.forEach.call(document.querySelectorAll('.drink'), function (b) {
      b.classList.toggle('on', !!state.cup && b.getAttribute('data-id') === state.cup);
    });
    if (state.brewing) {
      var p = Math.min(1, (Date.now() - state.brewing.t0) / state.brewing.dur);
      fill.style.width = (p * 100) + '%';
      txt.textContent = 'بحضّر ' + nameOf(state.brewing.id) + '… ' + Math.round(p * 100) + '%';
    } else if (state.cup) {
      fill.style.width = '100%';
      txt.textContent = 'الكوباية جاهزة — دوس على الزبون اللي طالب ' + nameOf(state.cup);
    } else {
      fill.style.width = '0%';
      txt.textContent = 'اختار مشروب من تحت';
    }
  }
  function nameOf(id) {
    for (var i = 0; i < DRINKS.length; i++) if (DRINKS[i].id === id) return DRINKS[i].name;
    return '';
  }
  function drinkOf(id) {
    for (var i = 0; i < DRINKS.length; i++) if (DRINKS[i].id === id) return DRINKS[i];
    return DRINKS[0];
  }

  /* ---------- الزباين ---------- */
  function spawn() {
    if (state.customers.length >= state.cap) return;
    var d = DRINKS[Math.floor(Math.random() * DRINKS.length)];
    var pmul = window.CS_STAGE ? window.CS_STAGE.patience : 1;
    var patience = Math.max(8000, (21000 - state.level * 700) * pmul);
    state.customers.push({
      id: 'c' + Date.now() + Math.random().toString(16).slice(2, 6),
      name: NAMES[Math.floor(Math.random() * NAMES.length)],
      face: FACES[Math.floor(Math.random() * FACES.length)],
      drink: d.id, patience: patience, max: patience
    });
    beep(520, 0.08, 'triangle');
    paintQueue();
  }
  function paintQueue() {
    var q = $('#queue');
    if (!state.customers.length) {
      q.innerHTML = '<div class="empty">الشارع هادي…<br>استنى زبون يوصل ☕</div>';
      return;
    }
    var html = state.customers.map(function (c) {
      var ready = state.cup === c.drink;
      var d = drinkOf(c.drink);
      return '<div class="cust' + (ready ? ' ready' : '') + (c.patience / c.max < 0.35 ? ' low' : '') + '" data-id="' + c.id + '">' +
        '<div class="face">' + c.face + '</div>' +
        '<div class="name">' + c.name + '</div>' +
        '<div class="order">' + d.emoji + ' ' + d.name + '</div>' +
        '<div class="pat"><i style="width:' + Math.max(0, (c.patience / c.max) * 100) + '%"></i></div>' +
        '</div>';
    }).join('');
    q.innerHTML = html;
    Array.prototype.forEach.call(q.querySelectorAll('.cust'), function (el) {
      el.addEventListener('click', function () { serve(el.getAttribute('data-id'), el); });
    });
  }
  function paintPatience() {
    var q = $('#queue');
    state.customers.forEach(function (c) {
      var el = q.querySelector('.cust[data-id="' + c.id + '"]');
      if (!el) return;
      var bar = el.querySelector('.pat i');
      if (bar) bar.style.width = Math.max(0, (c.patience / c.max) * 100) + '%';
      el.classList.toggle('low', c.patience / c.max < 0.35);
    });
  }

  /* ---------- تحضير وتقديم ---------- */
  function pick(id) {
    if (state.brewing) { toast('استنى… الكوباية اللي قبلها لسه'); return; }
    if (state.cup) { toast('عندك كوباية جاهزة — قدّمها الأول'); return; }
    state.brewing = { id: id, t0: Date.now(), dur: state.brewMs };
    beep(380, 0.07, 'square');
    paintBrew();
  }
  function finishBrew() {
    state.cup = state.brewing.id;
    state.brewing = null;
    beep(760, 0.1, 'sine');
    paintBrew(); paintQueue();
  }
  function serve(cid, el) {
    var i = -1;
    for (var k = 0; k < state.customers.length; k++) if (state.customers[k].id === cid) i = k;
    if (i < 0) return;
    var c = state.customers[i];
    if (!state.cup) { toast('حضّر ' + nameOf(c.drink) + ' الأول من تحت'); return; }
    if (state.cup !== c.drink) {
      c.patience = Math.max(1200, c.patience - 4500);
      if (el) { el.classList.add('shake'); setTimeout(function () { el.classList.remove('shake'); }, 320); }
      toast('ده ' + nameOf(state.cup) + ' مش ' + nameOf(c.drink));
      beep(180, 0.12, 'sawtooth');
      return;
    }
    var d = drinkOf(c.drink);
    var smul = window.CS_STAGE ? window.CS_STAGE.price : 1;
    var base = Math.round(d.price * smul);
    var fast = c.patience / c.max > 0.6;
    var tip = fast ? Math.round(base * 0.4 * state.tipMul) : 0;
    var total = base + tip;
    state.coins += total;
    state.served += 1;
    state.points += 10 + (tip ? 5 : 0);
    state.cup = null;
    state.customers.splice(i, 1);
    beep(880, 0.1, 'sine');
    toast('+' + total + ' 🪙' + (tip ? ' (بقشيش ' + tip + ')' : ''));
    if (window.CS) CS.hook('serve', { total: total, tip: tip, drink: c.drink });
    levelCheck();
    paintHud(); paintBrew(); paintQueue(); save();
  }
  function levelCheck() {
    var need = state.level * 6;
    if (state.served >= need) {
      state.level += 1;
      var bonus = 20 * state.level;
      state.coins += bonus;
      addBuilding();
      if (state.level === 2) { state.cap += 1; }
      toast('🎉 المستوى ' + state.level + '! الشارع كبر +' + bonus + ' 🪙');
      if (window.CS) CS.hook('level', { level: state.level });
      beep(1040, 0.18, 'sine');
    }
  }
  function leave(c) {
    state.customers = state.customers.filter(function (x) { return x.id !== c.id; });
    if (window.CS) CS.hook('walkout', {});
    toast(c.name + ' مشي من غير ما يشرب 😕');
    beep(220, 0.15, 'sawtooth');
    paintQueue();
  }

  /* ---------- توست ---------- */
  var toastT = null;
  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg; t.hidden = false;
    clearTimeout(toastT);
    toastT = setTimeout(function () { t.hidden = true; }, 2200);
  }

  /* ---------- تطويرات ---------- */
  function paintUpgrades() {
    var box = $('#upgradeList');
    box.innerHTML = UPGRADES.map(function (u) {
      var lvl = state.up[u.id] || 0;
      var cost = u.cost(lvl);
      var maxed = lvl >= u.max;
      var can = !maxed && state.coins >= cost;
      return '<div class="up"><div class="ic">' + u.ic + '</div><div class="tx">' +
        '<div class="t">' + u.t + ' <span style="color:#c3a891;font-weight:400">(' + lvl + '/' + u.max + ')</span></div>' +
        '<div class="d">' + u.d + '</div></div>' +
        '<button data-up="' + u.id + '"' + (can ? '' : ' disabled') + '>' + (maxed ? 'خلص' : cost + ' 🪙') + '</button></div>';
    }).join('');
    Array.prototype.forEach.call(box.querySelectorAll('button[data-up]'), function (b) {
      b.addEventListener('click', function () { buy(b.getAttribute('data-up')); });
    });
  }
  function buy(id) {
    var u = null;
    UPGRADES.forEach(function (x) { if (x.id === id) u = x; });
    if (!u) return;
    var lvl = state.up[u.id] || 0;
    if (lvl >= u.max) return;
    var cost = u.cost(lvl);
    if (state.coins < cost) { toast('محتاج ' + (cost - state.coins) + ' 🪙 كمان'); return; }
    state.coins -= cost;
    state.up[u.id] = lvl + 1;
    u.apply();
    beep(660, 0.12, 'sine');
    toast('تم! ' + u.t);
    paintHud(); paintUpgrades(); paintBrew(); save();
  }

  /* ---------- مشاركة ---------- */
  function share() {
    var txt = 'أنا بجمع ' + state.coins + ' 🪙 ومستوى ' + state.level + ' في «كافيه الشارع» ☕\nجرّب تكسبني: ' + location.href;
    if (navigator.share) {
      navigator.share({ title: 'كافيه الشارع', text: txt, url: location.href }).catch(function () {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(txt).then(function () { toast('اتنسخ اللينك — ابعته لأصحابك'); },
        function () { toast('مش عارف أنسخ… خد اللينك من فوق'); });
    } else { toast('خد اللينك من شريط العنوان'); }
  }

  /* ---------- الحلقة ---------- */
  var lastPatience = 0;
  function tick() {
    var now = Date.now();
    if (state.brewing && now - state.brewing.t0 >= state.brewing.dur) finishBrew();
    if (state.brewing) paintBrew();

    if (now - lastPatience > 200) {
      lastPatience = now;
      var gone = [];
      state.customers.forEach(function (c) {
        c.patience -= 200;
        if (c.patience <= 0) gone.push(c);
      });
      if (gone.length) gone.forEach(leave); else paintPatience();
    }

    state.nextSpawn -= 100;
    if (state.nextSpawn <= 0) {
      spawn();
      state.nextSpawn = state.spawnMs * (0.75 + Math.random() * 0.5);
    }
  }

  /* ---------- تشغيل ---------- */
  load();
  paintBuildings();
  paintStreet();
  paintWalkers();
  paintDrinks();
  paintHud();
  paintBrew();
  paintQueue();
  paintUpgrades();

  $('#soundBtn').addEventListener('click', function () {
    state.sound = !state.sound; paintHud(); save();
    if (state.sound) beep(600, 0.08);
  });
  $('#upgradeBtn').addEventListener('click', function () {
    paintUpgrades(); $('#modal').hidden = false;
  });
  $('#closeModal').addEventListener('click', function () { $('#modal').hidden = true; });
  $('#modal').addEventListener('click', function (e) { if (e.target.id === 'modal') $('#modal').hidden = true; });

  window.CS = {
    state: state, DRINKS: DRINKS, UPGRADES: UPGRADES, toast: toast, save: save, beep: beep,
    paintHud: paintHud, paintQueue: paintQueue, paintBrew: paintBrew, paintStreet: paintStreet,
    drinkOf: drinkOf, nameOf: nameOf,
    makeCup: function (id) { state.cup = id; paintBrew(); paintQueue(); },
    serveFirst: function () { if (state.customers[0]) serve(state.customers[0].id, null); },
    cust: function () { return state.customers[0] || null; },
    addCoins: function (v) { state.coins += v; paintHud(); save(); },
    addPoints: function (v) { state.points += v; paintHud(); save(); },
    hook: function (name, data) {
      try { if (window.CSOn && CSOn[name]) CSOn[name](data); } catch (e) {}
    }
  };

  setInterval(tick, 100);
  setTimeout(function () { spawn(); }, 600);
  setTimeout(function () { spawn(); }, 2600);
  setTimeout(function () { toast('دوس على المشروب اللي الزبون طلبه ☕'); }, 900);
})();
