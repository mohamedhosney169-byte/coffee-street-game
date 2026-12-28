/* كافيه الشارع — الدفعة 1: صوت وموسيقى + نقط ومهام يومية + مراحل المدينة */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var S = window.CS.state;

  /* ================= الصوت (Web Audio، من غير أي ملفات) ================= */
  var AC = null, master = null, musicBus = null, sfxBus = null, musicTimer = null, step = 0, nextT = 0, started = false;
  var wantMusic = 0.6, wantSfx = 0.8;

  function ac() {
    if (!AC) {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      AC = new C();
      master = AC.createGain();
      master.gain.value = 0.9;
      master.connect(AC.destination);
      musicBus = AC.createGain(); musicBus.gain.value = wantMusic; musicBus.connect(master);
      sfxBus = AC.createGain(); sfxBus.gain.value = wantSfx; sfxBus.connect(master);
    }
    if (AC.state === 'suspended') AC.resume();
    return AC;
  }
  function tone(freq, dur, type, vol, when, glide, bus) {
    if (!S.sound) return;
    var c = ac(); if (!c) return;
    var t0 = when || c.currentTime;
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t0);
    if (glide) o.frequency.exponentialRampToValueAtTime(glide, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.18, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(bus || sfxBus || master);
    o.start(t0); o.stop(t0 + dur + 0.02);
  }
  function noise(dur, vol) {
    if (!S.sound) return;
    var c = ac(); if (!c) return;
    var n = c.createBufferSource();
    var b = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    var d = b.getChannelData(0);
    for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    n.buffer = b;
    var g = c.createGain(); g.gain.value = vol || 0.06;
    n.connect(g); g.connect(sfxBus || master); n.start();
  }

  var SFX = {
    tap: function () { tone(430, 0.07, 'square', 0.10); },
    coin: function () { tone(980, 0.08, 'sine', 0.16); tone(1460, 0.10, 'sine', 0.12, AC ? AC.currentTime + 0.07 : 0); },
    serve: function () { tone(660, 0.09, 'triangle', 0.16); tone(880, 0.09, 'triangle', 0.14, AC ? AC.currentTime + 0.08 : 0); tone(1180, 0.14, 'triangle', 0.12, AC ? AC.currentTime + 0.16 : 0); },
    wrong: function () { tone(190, 0.16, 'sawtooth', 0.12, 0, 120); },
    level: function () { [523, 659, 784, 1046].forEach(function (f, i) { tone(f, 0.16, 'sine', 0.16, AC ? AC.currentTime + i * 0.1 : 0); }); },
    walkout: function () { tone(300, 0.22, 'sine', 0.10, 0, 150); },
    buy: function () { tone(700, 0.08, 'triangle', 0.15); tone(1050, 0.12, 'triangle', 0.12, AC ? AC.currentTime + 0.07 : 0); }
  };

  /* موسيقى خلفية: 4 كوردات بتتكرر + تكه خفيف */
  var CHORDS = [
    [220.0, 261.6, 329.6],   /* Am */
    [174.6, 220.0, 261.6],   /* F  */
    [261.6, 329.6, 392.0],   /* C  */
    [196.0, 246.9, 293.7]    /* G  */
  ];
  function schedule() {
    var c = ac(); if (!c || !S.sound) return;
    var now = c.currentTime;
    if (nextT < now) nextT = now + 0.05;
    while (nextT < now + 1.2) {
      var bar = Math.floor(step / 4) % CHORDS.length;
      var beat = step % 4;
      var ch = CHORDS[bar];
      if (beat === 0) {
        tone(ch[0] / 2, 1.6, 'sine', 0.10, nextT, null, musicBus);   /* باص */
        ch.forEach(function (f) { tone(f, 1.4, 'triangle', 0.028, nextT, null, musicBus); });
      }
      if (beat === 2) { tone(ch[1], 0.5, 'sine', 0.03, nextT, null, musicBus); }
      if (beat % 2 === 1) noise(0.05, 0.025);                       /* تكه */
      nextT += 0.55;
      step++;
    }
  }
  function startMusic() {
    if (musicTimer || !S.sound) return;
    ac(); nextT = 0; step = 0;
    schedule();
    musicTimer = setInterval(schedule, 600);
  }
  function stopMusic() {
    if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
  }

  /* أول لمسة في الصفحة تفتح الصوت (شرط الموبايل) */
  function unlock() {
    if (started) return;
    started = true;
    ac();
    if (S.sound) startMusic();
    document.removeEventListener('touchstart', unlock);
    document.removeEventListener('click', unlock);
  }
  document.addEventListener('touchstart', unlock, { passive: true });
  document.addEventListener('click', unlock);

  $('#soundBtn').addEventListener('click', function () {
    S.sound = !S.sound;
    $('#soundBtn').textContent = S.sound ? '🔊' : '🔇';
    if (S.sound) { startMusic(); SFX.tap(); } else { stopMusic(); }
    CS.save();
    CS.toast(S.sound ? 'الصوت شغال' : 'الصوت مقفول');
  });

  /* تحكم في الصوت من شاشة الإعدادات */
  window.CSAudio = {
    setMusic: function (v) { wantMusic = v; if (musicBus) musicBus.gain.value = v; },
    setSfx: function (v) { wantSfx = v; if (sfxBus) sfxBus.gain.value = v; },
    play: function (name) { if (SFX[name]) SFX[name](); }
  };
  window.CSMusicStart = function () { if (S.sound) startMusic(); };

  /* ================= النقط والمهام اليومية ================= */
  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }
  var MISSIONS = [
    { id: 'm1', ic: '☕', t: 'اخدم 10 زباين', goal: 10, key: 'served', coins: 120, points: 50 },
    { id: 'm2', ic: '🪙', t: 'اكسب 120 عملة', goal: 120, key: 'earned', coins: 100, points: 40 },
    { id: 'm3', ic: '😊', t: 'اخدم 5 ورا بعض من غير ما حد يمشي', goal: 5, key: 'clean', coins: 150, points: 60 }
  ];
  function freshMissions() {
    return { date: today(), served: 0, earned: 0, clean: 0, claimed: {} };
  }
  if (!S.missions || S.missions.date !== today()) { S.missions = freshMissions(); }

  function missionProgress(m) { return Math.min(m.goal, S.missions[m.key] || 0); }
  function checkMissions() {
    var any = false;
    MISSIONS.forEach(function (m) {
      if (S.missions.claimed[m.id]) return;
      if ((S.missions[m.key] || 0) >= m.goal) {
        S.missions.claimed[m.id] = true;
        S.coins += m.coins; S.points += m.points;
        any = true;
        SFX.coin();
        CS.toast('🎯 مهمة خلصت: ' + m.t + ' +' + m.coins + ' 🪙 +' + m.points + ' 🏅');
      }
    });
    if (any) { CS.paintHud(); CS.save(); paintMissions(); }
    else paintMissions();
  }

  function paintMissions() {
    var box = $('#missionList');
    if (!box) return;
    box.innerHTML = MISSIONS.map(function (m) {
      var p = missionProgress(m), done = S.missions.claimed[m.id];
      var pct = Math.round((p / m.goal) * 100);
      return '<div class="up"><div class="ic">' + m.ic + '</div><div class="tx">' +
        '<div class="t">' + m.t + (done ? ' ✅' : '') + '</div>' +
        '<div class="d">' + p + ' / ' + m.goal + ' — مكافأة ' + m.coins + ' 🪙 و' + m.points + ' 🏅</div>' +
        '<div class="pbar" style="margin-top:5px"><i style="width:' + pct + '%"></i></div>' +
        '</div></div>';
    }).join('');
    var claimable = MISSIONS.some(function (m) { return !S.missions.claimed[m.id] && missionProgress(m) >= m.goal; });
    var badge = $('#missionBadge');
    if (badge) badge.hidden = !claimable;
  }

  /* ================= المراحل ================= */
  var STAGES = [
    { id: 1, name: 'شارع الكافيه', need: 1, patience: 1.0, price: 1.0, note: 'البداية — زباين هادية', sky1: '#2b3a5c', sky2: '#4a5570', gnd1: '#8b6a52', gnd2: '#6d5340' },
    { id: 2, name: 'كورنيش النيل', need: 3, patience: 0.9, price: 1.3, note: 'زباين مستعجلين وفلوس أحسن', sky1: '#123a4d', sky2: '#2a8f96', gnd1: '#c2a878', gnd2: '#94794f' },
    { id: 3, name: 'وسط البلد', need: 5, patience: 0.8, price: 1.6, note: 'نيون وزحمة — صبر أقل', sky1: '#2a1636', sky2: '#7a2f7a', gnd1: '#6f5670', gnd2: '#43304a' },
    { id: 4, name: 'المدينة الجديدة', need: 7, patience: 0.68, price: 2.0, note: 'أصعب مرحلة وأعلى فلوس', sky1: '#0f2b1e', sky2: '#2a7a55', gnd1: '#7f8f6a', gnd2: '#46543a' }
  ];
  function stageOf(id) {
    for (var i = 0; i < STAGES.length; i++) if (STAGES[i].id === id) return STAGES[i];
    return STAGES[0];
  }
  function applyStage(id, quiet) {
    var st = stageOf(id);
    S.stage = st.id;
    window.CS_STAGE = st;
    var el = $('#street');
    el.style.setProperty('--sky1', st.sky1);
    el.style.setProperty('--sky2', st.sky2);
    el.style.setProperty('--gnd1', st.gnd1);
    el.style.setProperty('--gnd2', st.gnd2);
    var lbl = $('#stageName');
    if (lbl) lbl.textContent = st.name;
    if (!quiet) { SFX.buy(); CS.toast('اتنقلت لـ ' + st.name); }
    CS.save();
    paintStages();
  }
  function paintStages() {
    var box = $('#stageList');
    if (!box) return;
    box.innerHTML = STAGES.map(function (st) {
      var locked = S.level < st.need;
      var cur = S.stage === st.id;
      return '<div class="up"><div class="ic">' + (locked ? '🔒' : cur ? '📍' : '🏙️') + '</div><div class="tx">' +
        '<div class="t">' + st.name + (cur ? ' — انت هنا' : '') + '</div>' +
        '<div class="d">' + (locked ? 'يفتح عند مستوى ' + st.need : st.note + ' — فلوس ×' + st.price) + '</div></div>' +
        '<button data-stage="' + st.id + '"' + (locked || cur ? ' disabled' : '') + '>' + (locked ? 'مقفول' : cur ? 'شغال' : 'ادخل') + '</button></div>';
    }).join('');
    Array.prototype.forEach.call(box.querySelectorAll('button[data-stage]'), function (b) {
      b.addEventListener('click', function () { applyStage(+b.getAttribute('data-stage')); });
    });
  }

  /* ================= ربط ================= */
  window.CSOn = {
    serve: function (d) {
      SFX.serve(); setTimeout(SFX.coin, 120);
      S.missions.served += 1;
      S.missions.earned += d.total;
      S.missions.clean += 1;
      CS.save();
      checkMissions();
    },
    walkout: function () { SFX.walkout(); S.missions.clean = 0; CS.save(); paintMissions(); },
    level: function () { SFX.level(); checkMissions(); }
  };

  /* أزرار الصفحة */
  $('#missionBtn').addEventListener('click', function () { paintMissions(); $('#missionModal').hidden = false; SFX.tap(); });
  $('#closeMission').addEventListener('click', function () { $('#missionModal').hidden = true; });
  $('#stageBtn').addEventListener('click', function () { paintStages(); $('#stageModal').hidden = false; SFX.tap(); });
  $('#closeStage').addEventListener('click', function () { $('#stageModal').hidden = true; });
  $('#shareBtn').addEventListener('click', function () {
    var txt = 'أنا في ' + stageOf(S.stage).name + ' بمستوى ' + S.level + ' و' + S.coins + ' 🪙 في «كافيه الشارع» ☕\nالعب معايا: ' + location.href;
    if (navigator.share) navigator.share({ title: 'كافيه الشارع', text: txt, url: location.href }).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { CS.toast('اتنسخ اللينك'); }, function () { CS.toast('خد اللينك من فوق'); });
  });

  CS.paint = function () { paintMissions(); };
  applyStage(S.stage || 1, true);
  paintMissions();
  if (S.sound) { setTimeout(function () { startMusic(); }, 400); }

  /* تحميل شاشة البداية والإعدادات (ملف مستقل) */
  (function () {
    var s = document.createElement('script');
    s.src = 'ui.js';
    document.body.appendChild(s);
  })();
})();