(function () {
  var $ = function (id) { return document.getElementById(id); };
  var E = window.JKEngine;
  var params = new URLSearchParams(location.search);
  if (params.get('clean') === '1') document.body.classList.add('clean');

  var frame = $('app'), stage = $('stage');
  var paused = false, speed = 1, subsOn = true, voiceOn = false, runId = 0;
  var CANCEL = {};
  var TOTAL = 13;

  /* 화면 크기에 맞춰 무대를 줄이거나 늘린다. 가로 화면은 가로형, 세로 화면은 세로형. */
  function fit() {
    var vp = $('viewport');
    var w = vp.clientWidth, h = vp.clientHeight;
    var port = w < h * 0.9;
    stage.className = port ? 'port' : 'land';
    var W = port ? 720 : 1280, H = port ? 1280 : 720;
    var s = Math.min(w / W, h / H);
    stage.style.transform = 'scale(' + s + ')';
    stage.style.left = Math.max(0, (w - W * s) / 2) + 'px';
    stage.style.top = Math.max(0, (h - H * s) / 2) + 'px';
  }
  window.addEventListener('resize', fit);
  fit();

  function sleep(ms) {
    var id = runId;
    return new Promise(function (res, rej) {
      var left = ms / speed;
      (function tick() {
        if (id !== runId) return rej(CANCEL);
        if (!paused) left -= 40;
        if (left <= 0) res(); else setTimeout(tick, 40);
      })();
    });
  }

  var D = function () { return frame.contentDocument; };
  var Q = function (sel) { return D().querySelector(sel); };
  var JK = function () { return frame.contentWindow.JK; };

  function say(text) {
    var el = $('sub');
    el.textContent = text || '';
    if (voiceOn && text && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'ko-KR'; u.rate = 1.05;
      window.speechSynthesis.speak(u);
    }
  }
  function hold(text, extra) { say(text); return sleep(Math.max(2200, (text || '').length * 105) + (extra || 0)); }
  function head(text, n) {
    var h = $('head');
    h.classList.add('out');
    return sleep(250).then(function () { h.textContent = text; h.classList.remove('out'); $('progFill').style.width = Math.round((n / TOTAL) * 100) + '%'; });
  }

  function rectOf(el) {
    var r = el.getBoundingClientRect();
    return { x: r.left, y: r.top, w: r.width, h: r.height };
  }
  function spot(el, label) {
    var r = rectOf(el), pad = 6, sp = $('spot'), b = $('bubble');
    var vh = frame.clientHeight;
    sp.style.left = (r.x - pad) + 'px'; sp.style.top = (r.y - pad) + 'px';
    sp.style.width = (r.w + pad * 2) + 'px'; sp.style.height = (r.h + pad * 2) + 'px';
    sp.style.opacity = 1;
    if (label) {
      b.textContent = label;
      b.style.opacity = 1;
      var below = r.y + r.h + pad + 16;
      var bh = 64;
      var top = below + bh < vh ? below : Math.max(8, r.y - pad - 16 - bh);
      b.style.top = top + 'px';
    } else b.style.opacity = 0;
  }
  function unspot() { $('spot').style.opacity = 0; $('bubble').style.opacity = 0; }
  function cursorTo(el, dx, dy) {
    var r = rectOf(el), c = $('cursor');
    var x = r.x + r.w * 0.55 + (dx || 0), y = r.y + r.h * 0.55 + (dy || 0);
    c.style.opacity = 1;
    c.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    var rp = $('ripple'); rp.dataset.x = x; rp.dataset.y = y;
    return sleep(900);
  }
  function ripple() {
    var rp = $('ripple');
    rp.style.left = rp.dataset.x + 'px'; rp.style.top = rp.dataset.y + 'px';
    rp.classList.remove('go'); void rp.offsetWidth; rp.classList.add('go');
  }
  function bring(el) {
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    return sleep(900);
  }
  function top() { frame.contentWindow.scrollTo({ top: 0, behavior: 'smooth' }); return sleep(700); }
  function tap(el) {
    return cursorTo(el).then(function () {
      ripple();
      return sleep(260).then(function () { el.click(); return sleep(350); });
    });
  }
  function typeInto(el, text) {
    var id = runId, i = 0;
    return new Promise(function (res, rej) {
      (function step() {
        if (id !== runId) return rej(CANCEL);
        if (paused) return setTimeout(step, 80);
        i += 2;
        el.value = text.slice(0, i);
        if (i >= text.length) { el.value = text; return res(); }
        setTimeout(step, 55 / speed);
      })();
    });
  }
  var sample = function (id) { return E.SAMPLES.filter(function (s) { return s.id === id; })[0]; };

  async function play() {
    var id = ++runId;
    $('progFill').style.width = '0%';
    unspot(); say('');
    $('cursor').style.opacity = 0;
    var W = frame.contentWindow;
    W.JK.again(); W.JK.setTab('check'); W.document.documentElement.classList.remove('big');
    W.scrollTo(0, 0);
    try {
      await head('누르기 전에, 잠깐', 0);
      await hold('받은 문자가 수상할 때, 누르기 전에 잠깐에 먼저 물어보세요.', 600);

      await head('1 문자를 붙여 넣어요', 1);
      var msg = Q('#msg');
      spot(msg, '받은 문자를 붙여 넣어요');
      say('택배 문자가 왔어요. 링크를 누르기 전에 문자를 붙여 넣어요.');
      await cursorTo(msg, 0, -20); ripple(); msg.focus();
      await typeInto(msg, sample('parcel').text);
      await sleep(700);

      await head('2 확인하기를 눌러요', 2);
      var go = Q('#btnGo');
      spot(go, '여기를 눌러요');
      say('확인하기를 누르면 바로 알려 줘요.');
      await sleep(900);
      await tap(go);
      unspot();
      await sleep(500);

      await head('3 결과가 한눈에 나와요', 3);
      var vd = Q('#verdict');
      spot(vd, '등급과 한 줄 결과');
      await hold('위험해요. 택배를 사칭한 문자로 보여요.');

      await head('4 수상한 부분에 색을 칠해요', 4);
      unspot();
      var echo = Q('#echo');
      await bring(echo);
      spot(echo, '빨강은 주소, 노랑은 재촉하는 말');
      await hold('주소와 재촉하는 말에 색을 칠해서 보여 줘요.');

      await head('5 이유를 쉬운 말로 알려 줘요', 5);
      unspot();
      var rs = Q('#reasons');
      await bring(rs);
      spot(rs, '왜 위험한지 쉬운 말로');
      await hold('왜 위험한지 어려운 말 없이 적어 줘요.', 1500);

      await head('6 진짜인지 확인하는 방법', 6);
      unspot();
      var vf = Q('#verify');
      await bring(vf);
      spot(vf, '직접 열어 볼 곳');
      await hold('문자 속 링크 대신 직접 열어 볼 곳을 알려 줘요.');

      await head('7 가족에게 보내요', 7);
      unspot();
      var sh = Q('#btnShare');
      await bring(sh);
      spot(sh, '링크는 가려서 보내요');
      say('혼자 판단하기 어려우면 가족에게 보내요. 주소는 눌리지 않게 가려서 보내요.');
      await sleep(1200);
      await cursorTo(sh); ripple(); await sleep(300);
      JK().toast('가족에게 보낼 글을 복사했어요.');
      await sleep(3200);

      await head('8 소리와 큰 글씨도 있어요', 8);
      unspot();
      var sp = Q('#btnSpeak');
      spot(sp, '읽어 주는 소리');
      say('눈이 불편하면 소리로 들을 수 있어요.');
      await cursorTo(sp);
      await sleep(2200);
      unspot();
      await top();
      var sz = Q('#btnSize');
      spot(sz, '글씨 크기 바꾸기');
      say('글씨를 크게 키울 수도 있어요.');
      await tap(sz);
      await sleep(1800);
      await tap(sz);
      unspot();
      await sleep(400);

      await head('9 진짜 안내는 겁주지 않아요', 9);
      JK().again();
      await top();
      var real = Q('button[data-sample="real-parcel"]');
      await bring(real);
      spot(real, '공식 주소의 택배 문자');
      say('공식 주소로 온 쿠팡 안내 문자를 넣어 봐요.');
      await sleep(1000);
      await tap(real);
      unspot();
      await top();
      spot(Q('#verdict'), '위험 신호가 없어요');
      await hold('위험 신호가 없어요. 무조건 겁주지 않아요.');

      await head('10 링크가 없어도 알아봐요', 10);
      unspot();
      JK().again();
      await top();
      var fam = Q('button[data-sample="family"]');
      await bring(fam);
      spot(fam, '가족을 사칭한 문자');
      say('가족을 사칭해 상품권을 요구하는 문자예요.');
      await sleep(1000);
      await tap(fam);
      unspot();
      await top();
      spot(Q('#verdict'), '링크가 없어도 위험');
      await hold('링크가 없어도 위험하다고 알려 줘요.');

      await head('11 이미 눌렀다면', 11);
      unspot();
      JK().again();
      await top();
      var tab = Q('#tabDone');
      spot(tab, '이미 눌렀다면 여기');
      say('이미 눌렀다면 이 탭을 열어요.');
      await sleep(900);
      await tap(tab);
      await sleep(400);
      var ch = Q('button[data-done="opened"]');
      spot(ch, '어디까지 했는지 골라요');
      say('어디까지 했는지 고르면 할 일을 알려 줘요.');
      await sleep(900);
      await tap(ch);
      unspot();
      var dl = Q('#doneList');
      await bring(dl);
      spot(dl, '순서대로 따라 해요');
      await hold('순서대로 따라 하면 돼요.', 1200);
      unspot();
      var tel = Q('#doneTel');
      await bring(tel);
      spot(tel, '눌러서 바로 전화');
      await hold('전화 버튼으로 118에 바로 걸 수 있어요.');
      unspot(); $('cursor').style.opacity = 0;

      await head('누르기 전에, 잠깐.', 13);
      await hold('누르기 전에, 잠깐.', 1200);
      if (id === runId) play();
    } catch (e) {
      if (e !== CANCEL) console.error(e);
    }
  }

  function restart() { runId++; paused = false; $('cPlay').textContent = '일시정지'; setTimeout(play, 60); }

  $('cPlay').addEventListener('click', function () {
    paused = !paused; this.textContent = paused ? '이어서 보기' : '일시정지';
    if (window.speechSynthesis) { paused ? speechSynthesis.pause() : speechSynthesis.resume(); }
  });
  $('cRestart').addEventListener('click', restart);
  $('cSub').addEventListener('click', function () {
    subsOn = !subsOn; $('sub').classList.toggle('off', !subsOn);
    this.setAttribute('aria-pressed', String(subsOn)); this.textContent = subsOn ? '자막 끄기' : '자막 켜기';
  });
  $('cVoice').addEventListener('click', function () {
    voiceOn = !voiceOn; this.setAttribute('aria-pressed', String(voiceOn)); this.textContent = voiceOn ? '소리 끄기' : '소리 켜기';
    if (!voiceOn && window.speechSynthesis) speechSynthesis.cancel();
  });
  $('cSpeed').addEventListener('click', function () {
    speed = speed === 1 ? 1.5 : speed === 1.5 ? 2 : 1;
    this.textContent = '속도 ' + (speed === 1.5 ? '1.5' : speed) + '배';
  });
  document.addEventListener('keydown', function (e) {
    if (e.code === 'Space') { e.preventDefault(); $('cPlay').click(); }
  });
  $('viewport').addEventListener('click', function () { $('cPlay').click(); });

  window.JKDemo = { restart: restart };
  if (frame.contentDocument && frame.contentDocument.readyState === 'complete' && frame.contentWindow.JK) setTimeout(play, 400);
  else frame.addEventListener('load', function () { setTimeout(play, 400); });
})();
