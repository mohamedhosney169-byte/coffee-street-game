/* كافيه الشارع — اليوم: ساعة، وقت قفل، عداد اللي مشيوا، العربية والبيت ويوم جديد */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var S = window.CS.state;

  var OPEN = 8 * 60;      /* 8:00 صباحاً */
  var CLOSE = 22 * 60;    /* 10:00 بالليل */
  var SPEED = 3;          /* 3 دقايق لعب لكل ثانية حقيقية */

  if (typeof S.day !== 'number') S.day = 1;
  if (typeof S.dayMin !== 'number') S.dayMin = OPEN;
  if (typeof S.walkouts !== 'number') S.walkouts = 0;
  if (typeof S.dayServed !== 'number') S.dayServed = 0;
  if (typeof S.dayEarned !== 'number') S.dayEarned = 0;
  var closed = false, driving = false, driveT = null, carX = 50, driveLeft = 0;

  /* ---------- شريط الساعة ---------- */
  var bar = document.createElement('div');
  bar.className = 'daybar';
  bar.innerHTML = '<span id="clock">🕗 8:00 ص</span>' +
    '<span class="wb">🚪 مشيوا: <b id="wOut">0</b></span>' +
    '<span class="wb">📅 يوم <b id="dNum">1</b></span>';
  var hud = $('.hud');
  if (hud && hud.parentNode) hud.parentNode.insertBefore(bar, hud.nextSibling);

  function hhmm(m) {
    var h = Math.floor(m / 60), mi = Math.floor(m % 60);
    var ap = h < 12 ? 'ص' : 'م';
    var h12 = h % 12; if (h12 === 0) h12 = 12;
    return h12 + ':' + (mi < 10 ? '0' : '') + mi + ' ' + ap;
  }
  function paintBar() {
    var c = $('#clock'); if (c) c.textContent = '🕗 ' + hhmm(S.dayMin);
    var w = $('#wOut'); if (w) w.textContent = S.walkouts;
    var d = $('#dNum'); if (d) d.textContent = S.day;
    var left = CLOSE - S.dayMin;
    if (c) c.classList.toggle('soon', left <= 90);
  }

  /* ---------- نهاية اليوم ---------- */
  function endDay() {
    if (closed) return;
    closed = true;
    S.spawnMs = S.spawnMs || 3600;
    window.__spawnSave = S.spawnMs;
    S.spawnMs = 1e9;
    S.customers.length = 0;
    if (window.CS.paintQueue) CS.paintQueue();
    CS.beep(520, 0.2, 'sine');
    var clean = S.dayServed > 0 && S.walkouts === 0;
    var bonus = clean ? 120 : Math.min(60, S.dayServed * 5);
    S.coins += bonus; S.points += clean ? 80 : 25;
    CS.paintHud(); CS.save();
    var sheet = $('#daySheet');
    $('#dayBody').innerHTML =
      '<div class="rowline"><span>زبائن اتخدموا</span><b>' + S.dayServed + '</b></div>' +
      '<div class="rowline"><span>مشيوا من غير ما يشربوا</span><b class="' + (S.walkouts ? 'bad' : 'ok') + '">' + S.walkouts + '</b></div>' +
      '<div class="rowline"><span>دخل اليوم</span><b>' + S.dayEarned + ' 🪙</b></div>' +
      '<div class="rowline big"><span>مكافأة اليوم</span><b>+' + bonus + ' 🪙' + (clean ? ' و+80 🏅' : '') + '</b></div>' +
      '<p class="hint">' + (clean ? 'يوم نضيف من غير أي زبون يمشي 👏' : 'لو خلّيت مفيش زبون يمشي، المكافأة بتزيد.') + '</p>';
    sheet.hidden = false;
  }

  function newDay() {
    S.day += 1;
    S.dayMin = OPEN;
    S.dayServed = 0;
    S.dayEarned = 0;
    S.spawnMs = window.__spawnSave || 3600;
    S.customers.length = 0;
    if (window.CS.paintQueue) CS.paintQueue();
    closed = false;
    paintBar();
    CS.save();
    CS.toast('☀️ يوم ' + S.day + ' بدأ — الكافيه فتح');
    CS.beep(880, 0.18, 'sine');
  }

  /* ---------- العربية (سواقة للبيت) ---------- */
  function openCar() {
    $('#daySheet').hidden = true;
    $('#carOverlay').hidden = false;
    driving = true; driveLeft = 9; carX = 50;
    var car = $('#car');
    car.style.left = carX + '%';
    $('#carTime').textContent = driveLeft;
    $('#carHome').hidden = true;
    $('#carCoins').textContent = 0;
    if (driveT) clearInterval(driveT);
    driveT = setInterval(function () {
      driveLeft -= 1;
      $('#carTime').textContent = Math.max(0, driveLeft);
      if (driveLeft <= 0) { stopDrive(); }
    }, 1000);
  }
  function stopDrive() {
    driving = false;
    if (driveT) { clearInterval(driveT); driveT = null; }
    $('#carHome').hidden = false;
  }
  function moveCar(dir) {
    if (!driving) return;
    carX = Math.max(6, Math.min(86, carX + dir * 7));
    $('#car').style.left = carX + '%';
    CS.beep(dir > 0 ? 420 : 380, 0.05, 'square');
  }

  if ($('#leftBtn')) $('#leftBtn').addEventListener('click', function () { moveCar(-1); });
  if ($('#rightBtn')) $('#rightBtn').addEventListener('click', function () { moveCar(1); });
  if ($('#carExit')) $('#carExit').addEventListener('click', function () { stopDrive(); $('#carOverlay').hidden = true; });
  if ($('#carHome')) $('#carHome').addEventListener('click', function () {
    $('#carOverlay').hidden = true;
    newDay();
  });
  if ($('#driveBtn')) $('#driveBtn').addEventListener('click', openCar);

  /* ---------- المؤقّت ---------- */
  setInterval(function () {
    if (closed) return;
    S.dayMin += SPEED;
    if (S.dayMin >= CLOSE) { S.dayMin = CLOSE; paintBar(); endDay(); return; }
    paintBar();
  }, 1000);

  /* عدّادات اليوم */
  var origHook = window.CSOn || {};
  window.CSOn = origHook;
  var serveHook = origHook.serve;
  origHook.serve = function (d) {
    S.dayServed += 1;
    S.dayEarned += d.total;
    if (serveHook) serveHook(d);
    paintBar();
  };
  var walkHook = origHook.walkout;
  origHook.walkout = function (d) {
    S.walkouts += 1;
    S.dayServed = S.dayServed;
    if (walkHook) walkHook(d);
    paintBar();
    CS.save();
  };

  paintBar();
})();
