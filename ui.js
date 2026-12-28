/* كافيه الشارع — شاشة البداية + الإعدادات */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var S = window.CS.state;

  /* ملف الستايل بتاع الشاشات الجديدة */
  var l = document.createElement('link');
  l.rel = 'stylesheet'; l.href = 'ui.css';
  document.head.appendChild(l);

  /* ---------- شخصيات البداية (مرسومة) ---------- */
  function boySVG() {
    return '<svg viewBox="0 0 120 190" width="100%" height="100%">' +
      '<ellipse cx="60" cy="182" rx="34" ry="7" fill="#00000022"/>' +
      '<rect x="30" y="96" width="60" height="72" rx="20" fill="#3b5d4f"/>' +
      '<rect x="52" y="98" width="16" height="60" rx="6" fill="#f3e3c3" opacity=".85"/>' +
      '<rect x="14" y="102" width="18" height="52" rx="9" fill="#e8b98c"/>' +
      '<rect x="88" y="102" width="18" height="52" rx="9" fill="#e8b98c"/>' +
      '<rect x="38" y="160" width="18" height="24" rx="7" fill="#2b3f37"/>' +
      '<rect x="64" y="160" width="18" height="24" rx="7" fill="#2b3f37"/>' +
      '<circle cx="60" cy="58" r="30" fill="#f0c49a"/>' +
      '<path d="M30 54c0-20 14-30 30-30s30 10 30 30c0 0-13-11-30-11S30 54 30 54z" fill="#3a2a1e"/>' +
      '<circle cx="49" cy="58" r="3.4" fill="#241608"/><circle cx="71" cy="58" r="3.4" fill="#241608"/>' +
      '<path d="M52 70q8 6 16 0" stroke="#241608" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '</svg>';
  }
  function girlSVG() {
    return '<svg viewBox="0 0 120 190" width="100%" height="100%">' +
      '<ellipse cx="60" cy="182" rx="34" ry="7" fill="#00000022"/>' +
      '<path d="M36 172l4-46h40l4 46z" fill="#b3565b"/>' +
      '<path d="M44 168h32l-2-34H46z" fill="#c96a70" opacity=".6"/>' +
      '<rect x="46" y="96" width="28" height="40" rx="12" fill="#b3565b"/>' +
      '<rect x="16" y="102" width="16" height="50" rx="8" fill="#f2cba6"/>' +
      '<rect x="88" y="102" width="16" height="50" rx="8" fill="#f2cba6"/>' +
      '<rect x="40" y="170" width="14" height="14" rx="6" fill="#7a3b40"/>' +
      '<rect x="66" y="170" width="14" height="14" rx="6" fill="#7a3b40"/>' +
      '<circle cx="60" cy="58" r="30" fill="#f6d7b6"/>' +
      '<path d="M28 66c-4-26 12-42 32-42s36 16 32 42c-4-14-8-20-14-20-8 0-10 6-18 6s-12-6-18-6c-6 0-10 6-14 20z" fill="#4a2c18"/>' +
      '<path d="M30 62c-2 26 4 44 10 52-2-18 0-32 2-40z" fill="#4a2c18"/>' +
      '<path d="M90 62c2 26-4 44-10 52 2-18 0-32-2-40z" fill="#4a2c18"/>' +
      '<circle cx="49" cy="58" r="3.4" fill="#241608"/><circle cx="71" cy="58" r="3.4" fill="#241608"/>' +
      '<path d="M52 70q8 6 16 0" stroke="#241608" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<circle cx="38" cy="72" r="4" fill="#f0a13c" opacity=".55"/><circle cx="82" cy="72" r="4" fill="#f0a13c" opacity=".55"/>' +
      '</svg>';
  }

  /* ---------- شاشة البداية ---------- */
  function showStart() {
    var w = document.createElement('div');
    w.className = 'startScreen';
    w.innerHTML =
      '<div class="startCard">' +
      '<h1>كافيه الشارع</h1>' +
      '<p class="ssub">اختار شخصيتك واكتب اسمك، وابدأ من الصفر.</p>' +
      '<div class="chars">' +
      '<button class="charCard" data-char="boy"><div class="charArt">' + boySVG() + '</div><b>ولد</b></button>' +
      '<button class="charCard" data-char="girl"><div class="charArt">' + girlSVG() + '</div><b>بنت</b></button>' +
      '</div>' +
      '<label class="field"><span>اسمك</span><input id="nameInput" maxlength="14" placeholder="اكتب اسمك" autocomplete="off"></label>' +
      '<button class="btn primary startGo" id="startGo" disabled>ابدأ اللعب</button>' +
      '<p class="snote">مفيش تحميل ومفيش تسجيل — كل حاجة بتتحفظ على جهازك.</p>' +
      '</div>';
    document.body.appendChild(w);
    var chosen = null;
    Array.prototype.forEach.call(w.querySelectorAll('.charCard'), function (c) {
      c.addEventListener('click', function () {
        chosen = c.getAttribute('data-char');
        Array.prototype.forEach.call(w.querySelectorAll('.charCard'), function (x) { x.classList.remove('on'); });
        c.classList.add('on');
        check();
      });
    });
    var nameIn = $('#nameInput');
    function check() { $('#startGo').disabled = !(chosen && nameIn.value.trim().length > 0); }
    nameIn.addEventListener('input', check);
    $('#startGo').addEventListener('click', function () {
      S.player = { name: nameIn.value.trim().slice(0, 14), char: chosen };
      CS.save();
      paintName();
      w.classList.add('out');
      setTimeout(function () { w.remove(); }, 320);
      CS.beep(880, 0.16, 'sine');
      if (window.CSMusicStart) CSMusicStart();
    });
    setTimeout(function () { nameIn.focus(); }, 300);
  }

  function paintName() {
    var el = $('#pName');
    if (!el) return;
    el.textContent = (S.player && S.player.name) ? S.player.name : '';
  }

  /* ---------- الإعدادات ---------- */
  var DEFAULTS = { music: 60, sfx: 80, mute: false };
  if (!S.vol) S.vol = JSON.parse(JSON.stringify(DEFAULTS));
  if (typeof S.lang !== 'string') S.lang = 'ar';

  var LANG = {
    ar: { settings: 'الإعدادات', music: 'الموسيقى', sfx: 'المؤثرات', mute: 'كتم الكل', lang: 'اللغة', reset: 'ابدأ من الأول', close: 'قفل', confirm: 'متأكد؟ ده هيمسح كل تقدمك', yes: 'أيوة امسح', no: 'لأ' },
    en: { settings: 'Settings', music: 'Music', sfx: 'Effects', mute: 'Mute all', lang: 'Language', reset: 'Start over', close: 'Close', confirm: 'Sure? This erases all progress', yes: 'Yes, erase', no: 'No' }
  };
  function t(k) { return (LANG[S.lang] || LANG.ar)[k]; }

  function applyAudio() {
    if (window.CSAudio) {
      window.CSAudio.setMusic(S.vol.mute ? 0 : S.vol.music / 100);
      window.CSAudio.setSfx(S.vol.mute ? 0 : S.vol.sfx / 100);
    }
    S.sound = !S.vol.mute;
    var sb = $('#soundBtn');
    if (sb) sb.textContent = S.sound ? '🔊' : '🔇';
  }

  function openSettings() {
    var m = $('#settingsModal');
    if (!m) {
      m = document.createElement('div');
      m.className = 'modal'; m.id = 'settingsModal'; m.hidden = true;
      m.innerHTML = '<div class="sheet"><h2>⚙️ <span id="setTitle"></span></h2>' +
        '<div class="setRow"><label id="lblMusic"></label><input type="range" id="vMusic" min="0" max="100"></div>' +
        '<div class="setRow"><label id="lblSfx"></label><input type="range" id="vSfx" min="0" max="100"></div>' +
        '<div class="setRow"><label id="lblMute"></label><button class="tog" id="tMute">🔊</button></div>' +
        '<div class="setRow"><label id="lblLang"></label><div class="segs"><button data-lang="ar">عربي</button><button data-lang="en">English</button></div></div>' +
        '<button class="btn danger" id="resetBtn"></button>' +
        '<button class="btn ghost" id="setClose"></button></div>';
      document.body.appendChild(m);
      m.addEventListener('click', function (e) { if (e.target === m) m.hidden = true; });
      $('#setClose').addEventListener('click', function () { m.hidden = true; });
      $('#vMusic').addEventListener('input', function () { S.vol.music = +this.value; applyAudio(); CS.save(); });
      $('#vSfx').addEventListener('input', function () { S.vol.sfx = +this.value; applyAudio(); CS.save(); CS.beep(700, 0.07); });
      $('#tMute').addEventListener('click', function () { S.vol.mute = !S.vol.mute; applyAudio(); CS.save(); paintSettings(); });
      Array.prototype.forEach.call(m.querySelectorAll('[data-lang]'), function (b) {
        b.addEventListener('click', function () { S.lang = b.getAttribute('data-lang'); CS.save(); paintSettings(); });
      });
      $('#resetBtn').addEventListener('click', function () {
        if (this.getAttribute('data-confirm') === '1') {
          try { localStorage.removeItem('coffee-street-v1'); } catch (e) {}
          location.reload();
        } else {
          this.setAttribute('data-confirm', '1');
          this.textContent = t('confirm') + ' — ' + t('yes');
        }
      });
    }
    m.hidden = false;
    paintSettings();
  }

  function paintSettings() {
    $('#setTitle').textContent = t('settings');
    $('#lblMusic').textContent = t('music');
    $('#lblSfx').textContent = t('sfx');
    $('#lblMute').textContent = t('mute');
    $('#lblLang').textContent = t('lang');
    $('#vMusic').value = S.vol.music;
    $('#vSfx').value = S.vol.sfx;
    $('#tMute').textContent = S.vol.mute ? '🔇' : '🔊';
    $('#resetBtn').textContent = t('reset');
    $('#resetBtn').removeAttribute('data-confirm');
    $('#setClose').textContent = t('close');
    Array.prototype.forEach.call(document.querySelectorAll('[data-lang]'), function (b) {
      b.classList.toggle('on', b.getAttribute('data-lang') === S.lang);
    });
  }

  /* ---------- الهيدر ---------- */
  function addHudBits() {
    var bar = document.querySelector('.daybar');
    if (bar && !$('#pName')) {
      var s = document.createElement('span');
      s.className = 'who';
      s.innerHTML = '👤 <b id="pName"></b>';
      bar.appendChild(s);
    }
    if (!document.querySelector('#gearBtn')) {
      var g = document.createElement('button');
      g.id = 'gearBtn'; g.className = 'hud-btn'; g.setAttribute('aria-label', 'الإعدادات');
      g.textContent = '⚙️';
      var sb = $('#soundBtn');
      if (sb && sb.parentNode) sb.parentNode.insertBefore(g, sb.nextSibling);
      g.addEventListener('click', openSettings);
    }
    paintName();
  }

  /* زر الصوت بقى يفتح الإعدادات بدل ما يقفل الصوت لوحده */
  var sb = $('#soundBtn');
  if (sb) {
    var clone = sb.cloneNode(true);
    sb.parentNode.replaceChild(clone, sb);
    clone.addEventListener('click', openSettings);
  }

  function boot() {
    addHudBits();
    applyAudio();
    if (!S.player || !S.player.name) showStart();
  }
  if (document.readyState === 'complete') setTimeout(boot, 250);
  else window.addEventListener('load', function () { setTimeout(boot, 250); });

  window.CSOpenSettings = openSettings;
})();
