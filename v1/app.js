(function () {
  var E = window.JKEngine;
  var $ = function (id) { return document.getElementById(id); };
  var last = null;
  var speaking = false;

  function toast(msg) {
    var t = $('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }

  function setTab(name) {
    var check = name === 'check';
    $('tabCheck').setAttribute('aria-selected', String(check));
    $('tabDone').setAttribute('aria-selected', String(!check));
    $('viewCheck').hidden = !check;
    $('viewDone').hidden = check;
    window.scrollTo(0, 0);
  }

  function renderEcho(res) {
    var box = $('echo');
    box.textContent = '';
    var rs = res.ranges.slice().sort(function (a, b) { return a.s - b.s || b.e - a.e; });
    var merged = [];
    rs.forEach(function (r) {
      var p = merged[merged.length - 1];
      if (p && r.s < p.e) { if (r.e > p.e && r.type === p.type) p.e = r.e; return; }
      merged.push({ s: r.s, e: r.e, type: r.type });
    });
    var pos = 0;
    merged.forEach(function (r) {
      if (r.s > pos) box.appendChild(document.createTextNode(res.text.slice(pos, r.s)));
      var m = document.createElement('mark');
      m.className = r.type;
      m.textContent = res.text.slice(r.s, r.e);
      box.appendChild(m);
      pos = r.e;
    });
    if (pos < res.text.length) box.appendChild(document.createTextNode(res.text.slice(pos)));
    $('echoBox').hidden = merged.length === 0;
  }

  function fillList(id, items) {
    var ol = $(id);
    ol.textContent = '';
    items.forEach(function (t) {
      var li = document.createElement('li');
      var sp = document.createElement('span');
      sp.textContent = t;
      li.appendChild(sp);
      ol.appendChild(li);
    });
  }

  function analyze() {
    var text = $('msg').value;
    var res = E.analyze(text);
    if (!res) { toast('문자를 먼저 붙여 넣어 주세요.'); $('msg').focus(); return null; }
    last = res;
    stopSpeak();
    $('verdict').className = 'verdict ' + res.level;
    $('vLabel').textContent = res.label;
    $('vSummary').textContent = res.summary;
    $('vInst').textContent = res.inst;
    renderEcho(res);
    $('reasonBox').hidden = res.reasons.length === 0;
    fillList('reasons', res.reasons);
    $('verify').textContent = res.verify;
    fillList('actions', res.actions);
    $('btnTel').hidden = !res.tel;
    $('inputBox').hidden = true;
    $('result').hidden = false;
    window.scrollTo(0, 0);
    return res;
  }

  function again() {
    stopSpeak();
    $('result').hidden = true;
    $('inputBox').hidden = false;
    $('msg').value = '';
    window.scrollTo(0, 0);
  }

  function familyText() {
    if (!last) return '';
    var body = E.defang(last.text);
    if (body.length > 300) body = body.slice(0, 300) + '...';
    return '[잠깐] 이 문자 눌러도 되는지 같이 봐 주세요.\n\n받은 문자:\n' + body + '\n\n판독 결과: ' + last.label + ' ' + last.summary + '\n' + last.inst + '\n(주소는 눌리지 않게 가려서 보냈어요.)';
  }

  function share() {
    if (!last) return;
    var text = familyText();
    if (navigator.share) {
      navigator.share({ text: text }).catch(function () {});
      return;
    }
    var done = function () { toast('가족에게 보낼 글을 복사했어요.'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () { toast('복사하지 못했어요.'); });
    else {
      var ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { toast('복사하지 못했어요.'); }
      document.body.removeChild(ta);
    }
  }

  function stopSpeak() {
    speaking = false;
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    var b = $('btnSpeak');
    if (b) b.classList.remove('on');
  }

  function speak() {
    if (!last) return;
    if (!window.speechSynthesis) { toast('이 기기는 소리 읽기를 지원하지 않아요.'); return; }
    if (speaking) { stopSpeak(); return; }
    var parts = [last.label, last.summary, last.inst, '확인하는 방법.', last.verify];
    var u = new SpeechSynthesisUtterance(parts.join(' '));
    u.lang = 'ko-KR';
    u.rate = 0.9;
    u.onend = stopSpeak;
    speaking = true;
    $('btnSpeak').classList.add('on');
    window.speechSynthesis.speak(u);
  }

  function chooseDone(i) {
    var d = E.DONE[i];
    var btns = $('choices').children;
    for (var k = 0; k < btns.length; k++) btns[k].setAttribute('aria-pressed', String(k === i));
    fillList('doneList', d.steps);
    var a = $('doneTel');
    a.href = 'tel:' + d.tel;
    a.textContent = d.telLabel;
    $('doneSteps').hidden = false;
  }

  function init() {
    var ul = $('samples');
    E.SAMPLES.forEach(function (s, i) {
      var li = document.createElement('li');
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'btn'; b.textContent = s.title; b.dataset.sample = s.id;
      b.addEventListener('click', function () { $('msg').value = s.text; analyze(); });
      li.appendChild(b); ul.appendChild(li);
    });
    var ch = $('choices');
    E.DONE.forEach(function (d, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'btn'; b.textContent = d.title; b.dataset.done = d.id;
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () { chooseDone(i); });
      ch.appendChild(b);
    });
    $('btnGo').addEventListener('click', analyze);
    $('btnClear').addEventListener('click', function () { $('msg').value = ''; $('msg').focus(); });
    $('btnPaste').addEventListener('click', function () {
      if (navigator.clipboard && navigator.clipboard.readText) {
        navigator.clipboard.readText().then(function (t) { if (t) { $('msg').value = t; } else toast('복사한 글이 없어요.'); }, function () { toast('붙여넣기가 막혀 있어요. 입력칸을 길게 눌러 붙여 넣어 주세요.'); $('msg').focus(); });
      } else { $('msg').focus(); toast('입력칸을 길게 눌러 붙여 넣어 주세요.'); }
    });
    $('btnAgain').addEventListener('click', again);
    $('btnShare').addEventListener('click', share);
    $('btnSpeak').addEventListener('click', speak);
    $('tabCheck').addEventListener('click', function () { setTab('check'); });
    $('tabDone').addEventListener('click', function () { setTab('done'); });
    $('btnSize').addEventListener('click', function () {
      var on = document.documentElement.classList.toggle('big');
      this.setAttribute('aria-pressed', String(on));
      this.textContent = on ? '글씨 작게' : '글씨 크게';
    });
    if (history.scrollRestoration) history.scrollRestoration = 'manual';
  }

  window.JK = { analyze: analyze, again: again, share: share, speak: speak, setTab: setTab, chooseDone: chooseDone, toast: toast };
  init();
})();
