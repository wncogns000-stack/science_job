/* 움직임 연구소 · 화면
   해시로 화면을 바꾼다: #home #bones #muscles #friends #together #quiz #guide
   도장과 퀴즈 점수는 이 기기 브라우저(localStorage)에만 저장한다. */
(function () {
  'use strict';
  var L = window.LAB, KEY = 'umjigim-lab-v1';

  /* ---------- 저장 ---------- */
  function fresh() { return { v: 1, seen: {}, quiz: { best: null, last: null } }; }
  var st = (function () { try { var s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.v === 1) return s; } catch (e) { /* 저장이 막혀도 동작 */ } return fresh(); })();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* 무시 */ } }
  function mark(id) { if (!st.seen[id]) { st.seen[id] = true; save(); } }

  /* ---------- 작은 도구 ---------- */
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function f1(n) { return Math.round(n * 10) / 10; }
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 팔 그림 ---------- */
  var E = { x: 150, y: 220 }, FORE = 150, MIN = 8, MAX = 125;
  var O1 = { x: 161, y: 58 }, O2 = { x: 137, y: 60 };
  function add(p, v, k) { return { x: p.x + v.x * k, y: p.y + v.y * k }; }
  function dist(a, b) { return Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y)); }
  function unit(a, b) { var l = dist(a, b); return { x: (b.x - a.x) / l, y: (b.y - a.y) / l }; }
  function geo(phi) {
    var r = phi * Math.PI / 180, d = { x: Math.sin(r), y: Math.cos(r) }, n = { x: Math.cos(r), y: -Math.sin(r) };
    var B = add(add(E, d, 26), n, 7), P = add(add(E, d, -14), n, -9);
    return { d: d, n: n, B: B, P: P, W: add(E, d, FORE), bi: dist(O1, B), tri: dist(O2, P) };
  }
  var G0 = geo(MIN), G1 = geo(MAX);
  function pct(v, a, b) { return Math.round((v - Math.min(a, b)) / Math.abs(a - b) * 100); }

  function P(p) { return f1(p.x) + ' ' + f1(p.y); }
  /* 방추 모양 근육 + 양 끝 힘줄. side: 1이면 진행 방향의 오른쪽으로 볼록 */
  function muscle(cls, a, b, w, side, t1, t2) {
    var u = unit(a, b), m = side > 0 ? { x: u.y, y: -u.x } : { x: -u.y, y: u.x };
    var A1 = add(a, u, t1), A2 = add(b, u, -t2), mid = { x: (A1.x + A2.x) / 2, y: (A1.y + A2.y) / 2 };
    var c1 = add(mid, m, 2 * w), c2 = add(mid, m, -0.7 * w);
    return '<g class="part ' + cls + '">' +
      '<path class="mus" d="M' + P(A1) + ' Q' + P(c1) + ' ' + P(A2) + ' Q' + P(c2) + ' ' + P(A1) + 'Z"/>' +
      '<path class="mline" d="M' + P(add(A1, u, 8)) + ' Q' + P(add(mid, m, 0.9 * w)) + ' ' + P(add(A2, u, -8)) + '"/>' +
      '</g><g class="part tendon"><path class="ten" d="M' + P(a) + ' L' + P(A1) + ' M' + P(A2) + ' L' + P(b) + '"/></g>';
  }
  function bone(a, b, w) {
    return '<path class="bn-o" d="M' + P(a) + ' L' + P(b) + '" stroke-width="' + (w + 5) + '"/>' +
      '<path class="bn-i" d="M' + P(a) + ' L' + P(b) + '" stroke-width="' + w + '"/>';
  }
  function knob(p, r) { return '<circle class="bn" cx="' + f1(p.x) + '" cy="' + f1(p.y) + '" r="' + r + '"/>'; }

  function armSVG(phi, o) {
    o = o || {};
    var g = geo(phi), d = g.d, n = g.n, W = g.W;
    var wBi = 10 * Math.pow(G0.bi / g.bi, 2.8), wTri = 18 * Math.pow(G0.tri / g.tri, 2.8);
    var mid = add(E, d, FORE / 2), lab = add(mid, n, -44), ang = Math.atan2(d.y, d.x) * 180 / Math.PI;
    var s = '<svg viewBox="0 0 400 ' + (o.h || 400) + '" role="img" aria-label="' + esc(o.alt || '팔 모형: 위팔뼈, 아래팔뼈, 안쪽 근육, 바깥쪽 근육') + '"' + (o.dim ? ' class="dim"' : '') + '>';
    s += '<path class="skin" d="M150 30 L' + P(E) + ' L' + P(add(W, d, 10)) + '"/>';
    s += '<path class="blade" d="M118 26 Q150 14 176 30 L162 92 Q140 100 122 84 Z"/>';
    s += '<g class="part hum">' + bone({ x: 150, y: 48 }, { x: 150, y: 210 }, 15) + knob({ x: 150, y: 44 }, 15) + knob({ x: 150, y: 212 }, 12) + '</g>';
    s += '<g class="part fore">' + bone(add(add(E, d, 8), n, 6), add(W, n, 5), 10) + bone(add(add(E, d, 4), n, -6), add(W, n, -4), 11) +
      knob(add(E, d, 8), 9) + knob(g.P, 7) +
      '<ellipse class="hand" cx="' + f1(W.x + d.x * 20) + '" cy="' + f1(W.y + d.y * 20) + '" rx="24" ry="15" transform="rotate(' + f1(ang) + ' ' + f1(W.x + d.x * 20) + ' ' + f1(W.y + d.y * 20) + ')"/></g>';
    s += '<g class="part lig"><path class="lg" d="M150 194 L' + P(E) + ' L' + P(add(E, d, 26)) + '"/></g>';
    s += '<g class="part joint"><circle class="ring" cx="' + E.x + '" cy="' + E.y + '" r="25"/></g>';
    s += muscle('tri', O2, g.P, wTri, -1, 12, 26);
    s += muscle('bi', O1, g.B, wBi, 1, 14, 20);
    if (o.labels !== false) {
      s += '<text x="20" y="98">위팔뼈</text><path class="lead" d="M70 93 L143 104"/>';
      s += '<text x="20" y="170">바깥쪽 근육</text><path class="lead" d="M112 165 L' + f1(O2.x + (g.P.x - O2.x) / 2 - wTri * 0.9) + ' ' + f1(O2.y + (g.P.y - O2.y) / 2) + '"/>';
      s += '<text x="380" y="66" text-anchor="end">안쪽 근육</text><path class="lead" d="M318 72 L' + f1(O1.x + (g.B.x - O1.x) / 2 + wBi * 0.9) + ' ' + f1(O1.y + (g.B.y - O1.y) / 2) + '"/>';
      s += '<text x="' + f1(lab.x) + '" y="' + f1(lab.y + 5) + '" text-anchor="middle">아래팔뼈</text>';
    }
    return s + '</svg>';
  }

  /* ---------- 뼈대 그림 ---------- */
  function skeletonSVG() {
    var s = '<svg viewBox="0 0 240 600" role="group" aria-label="사람 뼈대 그림. 뼈를 누르면 설명이 나와요">';
    function grp(id, name, inner) { return '<g class="pick" data-bone="' + id + '" tabindex="0" role="button" aria-label="' + name + '">' + inner + '</g>'; }
    var spine = '';
    for (var y = 104; y < 318; y += 12.5) spine += '<rect class="bn" x="111" y="' + y + '" width="18" height="10" rx="4"/>';
    var ribs = '<rect class="bn" x="114" y="118" width="12" height="74" rx="5"/>';
    for (var i = 0; i < 7; i++) {
      var ry = 124 + i * 13, sp = 40 + i * 3 - (i > 4 ? (i - 4) * 9 : 0);
      ribs += '<path class="bn rib" d="M114 ' + ry + ' C' + (114 - sp) + ' ' + (ry - 10) + ' ' + (110 - sp - 8) + ' ' + (ry + 22) + ' ' + (114 - sp * 0.55) + ' ' + (ry + 30) + '"/>';
      ribs += '<path class="bn rib" d="M126 ' + ry + ' C' + (126 + sp) + ' ' + (ry - 10) + ' ' + (130 + sp + 8) + ' ' + (ry + 22) + ' ' + (126 + sp * 0.55) + ' ' + (ry + 30) + '"/>';
    }
    function limb(x1, y1, x2, y2, w) { return '<path class="bn-o" d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + '" stroke-width="' + (w + 4) + '"/><path class="bn-i" d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + '" stroke-width="' + w + '"/>'; }
    var arms = '', legs = '';
    [-1, 1].forEach(function (k) {
      var sx = 120 + k * 58;
      arms += limb(sx, 122, 120 + k * 66, 232, 11) + '<circle class="bn" cx="' + sx + '" cy="120" r="9"/><circle class="bn" cx="' + (120 + k * 66) + '" cy="234" r="7"/>' +
        limb(120 + k * 64, 240, 120 + k * 70, 330, 7) + limb(120 + k * 72, 240, 120 + k * 80, 328, 7) +
        '<path class="bn" d="M' + (120 + k * 68) + ' 334 l' + (k * 14) + ' 0 l' + (k * 6) + ' 34 l' + (k * -22) + ' 4 Z"/>';
      legs += limb(120 + k * 22, 352, 120 + k * 26, 462, 14) + '<circle class="bn" cx="' + (120 + k * 22) + '" cy="350" r="10"/>' +
        '<ellipse class="bn" cx="' + (120 + k * 26) + '" cy="468" rx="12" ry="9"/>' +
        limb(120 + k * 22, 478, 120 + k * 22, 566, 11) + limb(120 + k * 34, 480, 120 + k * 33, 562, 6) +
        '<path class="bn" d="M' + (120 + k * 14) + ' 570 l' + (k * 26) + ' 0 l' + (k * 14) + ' 16 l' + (k * -40) + ' 2 Z"/>';
    });
    s += '<path class="bn" d="M120 116 L64 118 M120 116 L176 118" stroke-width="7" fill="none"/>';
    s += grp('spine', '척추뼈', spine) + grp('ribs', '갈비뼈', ribs) + grp('arm', '팔뼈', arms) + grp('leg', '다리뼈', legs);
    s += grp('pelvis', '골반뼈', '<path class="bn" d="M80 300 Q120 284 160 300 Q166 334 136 352 L120 346 L104 352 Q74 334 80 300 Z"/><circle class="hole" cx="102" cy="330" r="7"/><circle class="hole" cx="138" cy="330" r="7"/>');
    s += grp('skull', '머리뼈', '<path class="bn" d="M120 14 C152 14 160 40 158 60 C157 74 150 80 146 90 L142 104 L98 104 L94 90 C90 80 83 74 82 60 C80 40 88 14 120 14 Z"/><ellipse class="hole" cx="106" cy="62" rx="10" ry="9"/><ellipse class="hole" cx="134" cy="62" rx="10" ry="9"/><path class="hole" d="M116 80 L120 72 L124 80 Z"/><path class="teeth" d="M104 94 L136 94"/>');
    return s + '</svg>';
  }
  /* ---------- 화면들 ---------- */
  var V = $('#view'), raf = 0, cleanup = null;
  function stopAnim() { if (raf) cancelAnimationFrame(raf); raf = 0; }
  function seal(id) { return st.seen[id] ? '<span class="seal">다녀옴</span>' : ''; }

  function home() {
    var tiles = [
      ['bones', '1', '뼈 연구실', '뼈를 눌러 생김새와 하는 일 보기', ''],
      ['muscles', '2', '근육 연구실', '팔 모형을 굽혔다 펴며 근육 관찰', ''],
      ['friends', '+', '힘줄·인대·관절', '헷갈리는 세 가지 짧게 구별', ' small'],
      ['together', '+', '한 동작으로', '팔 굽히기 하나로 다섯 가지 잇기', ' small'],
      ['quiz', '?', '확인 퀴즈', st.quiz.best == null ? '10문제, 문제마다 바로 해설' : '이 기기 최고 점수 ' + st.quiz.best + '/10', ' wide']
    ];
    V.innerHTML = '<section class="band"><div class="wrap hero"><div>' +
      '<h1>움직임 연구소</h1><p class="qbig">팔을 굽힐 때 내 몸속에서는 무슨 일이 일어날까?</p>' +
      '<p class="lead">뼈는 몸을 받치고, 근육은 뼈를 당겨 움직여요. 두 연구실에서 직접 확인하고, 헷갈리기 쉬운 힘줄·인대·관절도 짧게 정리해 봐요.</p>' +
      '<nav class="tiles" aria-label="연구실">' + tiles.map(function (t) {
        return '<a class="tile' + t[4] + '" href="#' + t[0] + '"><i aria-hidden="true">' + t[1] + '</i><b>' + t[2] + '</b><span>' + esc(t[3]) + '</span>' + seal(t[0]) + '</a>';
      }).join('') + '</nav></div>' +
      '<figure class="figbox" style="margin:0"><div id="homefig"></div><figcaption class="cap">빨간 근육이 줄어들면 힘줄이 아래팔뼈를 당겨 팔이 굽혀져요.</figcaption></figure></div></section>';
    var box = $('#homefig'), t0 = 0;
    function frame(t) { if (!t0) t0 = t; var k = (1 - Math.cos((t - t0) / 1400)) / 2; box.innerHTML = armSVG(MIN + (MAX - 15 - MIN) * k); raf = requestAnimationFrame(frame); }
    if (reduce) box.innerHTML = armSVG(95); else raf = requestAnimationFrame(frame);
  }

  function bones() {
    mark('bones');
    V.innerHTML = '<section class="band"><div class="wrap"><h1>뼈 연구실</h1><p class="muted">뼈대 그림이나 아래 단추에서 뼈를 골라 보세요.</p>' +
      '<div class="lab"><div class="figcol"><div class="figbox">' + skeletonSVG() + '</div>' +
      '<div class="chips" role="group" aria-label="뼈 고르기">' + L.bones.map(function (b) { return '<button class="chip" type="button" data-bone="' + b.id + '" aria-pressed="false">' + b.name + '</button>'; }).join('') + '</div></div>' +
      '<div><div class="card tint" id="bonecard" aria-live="polite"></div>' +
      '<div class="card"><h3>뼈가 하는 일</h3><ul class="jobs">' + L.boneJobs.map(function (j) { return '<li><b>' + j[0] + '</b>' + j[1] + '</li>'; }).join('') + '</ul></div>' +
      '<div class="card"><h3>알아 두면 좋은 점</h3><ul class="facts">' + L.boneFacts.map(function (f) { return '<li>' + f + '</li>'; }).join('') + '</ul></div></div></div></div></section>';
    function pick(id) {
      var b = L.bones.filter(function (x) { return x.id === id; })[0];
      $$('[data-bone]').forEach(function (el) { var on = el.getAttribute('data-bone') === id; el.classList.toggle('on', on); if (el.tagName === 'BUTTON') el.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      $('#bonecard').innerHTML = '<h2>' + b.name + '</h2><dl class="kv"><dt>생김새</dt><dd>' + b.shape + '</dd><dt>하는 일</dt><dd>' + b.job + '</dd></dl>' +
        '<p class="try"><b>내 몸으로 확인</b> ' + b.touch + '</p>';
    }
    $$('[data-bone]').forEach(function (el) {
      el.addEventListener('click', function () { pick(el.getAttribute('data-bone')); });
      if (el.tagName !== 'BUTTON') el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(el.getAttribute('data-bone')); } });
    });
    pick('ribs');
  }

  function meterHTML(nm, id, cls) { return '<div class="meter' + cls + '"><span class="nm">' + nm + '</span><span class="tr"><span class="br" id="' + id + 'b"></span></span><span class="st" id="' + id + 's"></span></div>'; }
  function muscles() {
    mark('muscles');
    var phi = 60, show3 = false;
    V.innerHTML = '<section class="band"><div class="wrap"><h1>근육 연구실</h1><p class="muted">막대를 밀거나 단추를 눌러 팔을 굽혔다 펴 보세요. 두 근육의 길이를 비교해 봐요.</p>' +
      '<div class="lab"><div class="figcol"><div class="figbox"><div id="armfig"></div></div>' +
      '<div class="ctrl"><label for="bend"><span>팔 굽히기</span><span id="deg" class="muted"></span></label>' +
      '<input id="bend" type="range" min="' + MIN + '" max="' + MAX + '" step="1" value="' + phi + '"></div>' +
      '<div class="row"><button class="btn" type="button" id="straight">쭉 펴기</button><button class="btn main" type="button" id="curl">굽히기</button>' +
      '<button class="chip" type="button" id="three" aria-pressed="false">힘줄·인대·관절도 보기</button></div></div>' +
      '<div><div class="card tint"><h3>지금 근육의 길이</h3><div class="meters">' + meterHTML('안쪽 근육', 'mi', '') + meterHTML('바깥쪽 근육', 'mo', ' out') + '</div>' +
      '<p id="say" aria-live="polite"></p></div>' +
      '<div class="card"><h3>근육이 뼈를 움직이는 방법</h3><p>뼈는 스스로 움직이지 못해요. 뼈에 붙어 있는 근육의 길이가 줄어들면서 뼈를 <b>당겨</b> 움직여요.</p>' +
      '<dl class="kv"><dt>굽힐 때</dt><dd>안쪽 근육이 줄어들고, 바깥쪽 근육이 늘어나요. 아래팔뼈가 올라와요.</dd><dt>펼 때</dt><dd>바깥쪽 근육이 줄어들고, 안쪽 근육이 늘어나요. 아래팔뼈가 내려가요.</dd></dl></div>' +
      '<div class="card"><h3>왜 근육은 짝을 지을까?</h3><p>근육은 당기기만 하고 밀지는 못해요. 그래서 굽히는 근육과 펴는 근육이 서로 반대쪽에서 짝을 지어 일해요.</p></div>' +
      '<p class="try"><b>내 몸으로 확인</b> 한 손을 위팔 안쪽에 대고 팔을 천천히 굽혀 보세요. 근육이 볼록하고 단단해져요. 팔을 펼 때 위팔 바깥쪽도 만져 보세요.</p></div></div></div></section>';
    var fig = $('#armfig'), sl = $('#bend');
    function draw() {
      var g = geo(phi), bi = pct(g.bi, G1.bi, G0.bi), tri = pct(g.tri, G0.tri, G1.tri);
      fig.innerHTML = armSVG(phi, { alt: '팔 모형, 팔꿈치 각도 ' + Math.round(180 - phi) + '도' });
      fig.firstChild.classList.toggle('plain', !show3);
      $('#mib').style.width = (40 + bi * 0.6) + '%'; $('#mob').style.width = (40 + tri * 0.6) + '%';
      $('#mis').textContent = phi > 66 ? '줄어듦' : phi < 40 ? '늘어남' : '중간';
      $('#mos').textContent = phi > 66 ? '늘어남' : phi < 40 ? '줄어듦' : '중간';
      $('#deg').textContent = '팔꿈치 각도 ' + Math.round(180 - phi) + '°';
      $('#say').textContent = phi > 66 ? '팔이 굽혀졌어요. 안쪽 근육은 짧고 굵어졌고, 바깥쪽 근육은 길게 늘어났어요.' : phi < 40 ? '팔이 펴졌어요. 바깥쪽 근육이 줄어들어 아래팔뼈를 당겨 내렸어요.' : '조금 더 굽히거나 펴 보세요.';
    }
    function to(target) {
      stopAnim();
      if (reduce) { phi = target; sl.value = phi; draw(); return; }
      var from = phi, t0 = 0;
      raf = requestAnimationFrame(function step(t) { if (!t0) t0 = t; var k = Math.min(1, (t - t0) / 700); phi = from + (target - from) * (1 - Math.pow(1 - k, 3)); sl.value = Math.round(phi); draw(); raf = k < 1 ? requestAnimationFrame(step) : 0; });
    }
    sl.addEventListener('input', function () { stopAnim(); phi = +sl.value; draw(); });
    $('#straight').addEventListener('click', function () { to(MIN); });
    $('#curl').addEventListener('click', function () { to(MAX); });
    $('#three').addEventListener('click', function () { show3 = !show3; this.setAttribute('aria-pressed', show3 ? 'true' : 'false'); draw(); });
    draw();
  }

  function friends() {
    mark('friends');
    var focus = '';
    V.innerHTML = '<section class="band"><div class="wrap"><h1>힘줄·인대·관절</h1>' +
      '<p class="muted">6학년에서 꼭 배우는 것은 뼈와 근육이에요. 그런데 이 세 가지가 자주 헷갈려서, 딱 한 줄씩만 정리했어요.</p>' +
      '<div class="trio">' + L.friends.map(function (f) {
        var mus = function (w) { return '<span' + (w === '근육' ? ' class="mus"' : '') + '>' + w + '</span>'; };
        return '<div class="card friend f-' + f.id + '"><h3>' + f.name + '</h3><p class="link">' + mus(f.link[0]) + '<i aria-hidden="true">' + (f.id === 'joint' ? '·' : '↔') + '</i>' + mus(f.link[1]) + ' ' + f.linkWord + '</p>' +
          '<p>' + f.one + '</p><p class="where">예: ' + f.where + '</p><p class="where">기억 팁: ' + f.tip + '</p>' +
          '<button class="chip" type="button" data-show="' + f.id + '" aria-pressed="false">그림에서 보기</button></div>';
      }).join('') + '</div>' +
      '<div class="lab" style="margin-top:12px"><div class="figcol"><div class="figbox"><div id="ffig"></div><p class="cap" id="fcap">단추를 누르면 그림에서 그 부분만 또렷하게 보여요.</p></div></div>' +
      '<div class="card tint"><h3>무엇일까요?</h3><div class="sort">' + [['근육 끝을 뼈에 붙여 주는 질긴 끈', 'tendon'], ['뼈와 뼈를 묶어 주는 질긴 띠', 'lig'], ['뼈와 뼈가 만나 구부러지는 곳', 'joint']].map(function (q, i) {
        return '<div class="it"><span>' + q[0] + '</span><div class="row" data-ans="' + q[1] + '">' + L.friends.map(function (f) { return '<button class="chip" type="button" data-pick="' + f.id + '">' + f.name + '</button>'; }).join('') + '</div><span class="where" id="fb' + i + '" aria-live="polite"></span></div>';
      }).join('') + '</div></div></div></div></section>';
    var names = { joint: '관절: 팔꿈치에서 뼈와 뼈가 만나는 곳(보라 점선)', tendon: '힘줄: 근육 양 끝에서 뼈에 붙은 금색 끈', lig: '인대: 위팔뼈와 아래팔뼈를 묶는 파란 띠' };
    function draw() {
      $('#ffig').innerHTML = armSVG(95, { h: 300, dim: !!focus, alt: '팔 모형에서 힘줄, 인대, 관절 보기' });
      if (focus) $$('#ffig .' + focus).forEach(function (el) { el.classList.add('on'); });
      $('#fcap').textContent = focus ? names[focus] : '금색은 힘줄, 파란색은 인대, 보라 점선은 관절이에요.';
      $$('[data-show]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-show') === focus ? 'true' : 'false'); });
    }
    $$('[data-show]').forEach(function (b) { b.addEventListener('click', function () { var id = b.getAttribute('data-show'); focus = focus === id ? '' : id; draw(); }); });
    $$('.sort .it').forEach(function (it, i) {
      var row = $('.row', it), ans = row.getAttribute('data-ans');
      $$('button', row).forEach(function (b) {
        b.addEventListener('click', function () {
          var ok = b.getAttribute('data-pick') === ans;
          $$('button', row).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
          $('#fb' + i).textContent = ok ? '맞아요!' : '다시 생각해 봐요. 무엇과 무엇을 잇는지 떠올려 보세요.';
        });
      });
    });
    draw();
  }

  function together() {
    mark('together');
    var i = 0, phis = [70, 90, 100, 112, 125];
    V.innerHTML = '<section class="band"><div class="wrap"><h1>한 동작으로 모두 보기</h1><p class="muted">팔을 굽히는 짧은 순간에 다섯 가지가 차례로 함께 일해요.</p>' +
      '<div class="lab"><div class="figcol"><div class="figbox"><div id="tfig"></div></div>' +
      '<div class="row" style="margin-top:10px"><button class="btn" type="button" id="prev">이전</button><button class="btn main" type="button" id="next">다음</button></div></div>' +
      '<ol class="steps">' + L.steps.map(function (s, k) { return '<li><button type="button" data-step="' + k + '"><span class="no">' + (k + 1) + '</span><span><b>' + s.title + '</b><span class="tx">' + s.text + '</span></span></button></li>'; }).join('') + '</ol></div></div></section>';
    function draw() {
      var s = L.steps[i];
      $('#tfig').innerHTML = armSVG(phis[i], { h: 315, dim: true, alt: (i + 1) + '단계: ' + s.title });
      $$('#tfig .' + s.part).forEach(function (el) { el.classList.add('on'); });
      $$('[data-step]').forEach(function (b, k) { if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      $('#prev').disabled = i === 0; $('#next').disabled = i === L.steps.length - 1;
    }
    $$('[data-step]').forEach(function (b) { b.addEventListener('click', function () { i = +b.getAttribute('data-step'); draw(); }); });
    $('#prev').addEventListener('click', function () { if (i > 0) { i--; draw(); } });
    $('#next').addEventListener('click', function () { if (i < L.steps.length - 1) { i++; draw(); } });
    draw();
  }

  function quiz() {
    var Q = L.quiz, i = 0, res = [];
    function show() {
      if (i >= Q.length) return done();
      var q = Q[i];
      V.innerHTML = '<section class="band"><div class="wrap quiz"><div class="qhead"><h1>확인 퀴즈</h1><span class="muted">' + (i + 1) + ' / ' + Q.length + '</span></div>' +
        '<div class="dots" aria-hidden="true">' + Q.map(function (x, k) { return '<i class="' + (k < res.length ? (res[k] ? 'ok' : 'no') : k === i ? 'now' : '') + '"></i>'; }).join('') + '</div>' +
        '<p class="qtext">' + q.q + '</p><div class="opts">' + q.a.map(function (a, k) { return '<button class="opt" type="button" data-k="' + k + '">' + a + '</button>'; }).join('') + '</div>' +
        '<div id="qfb" aria-live="polite"></div></div></section>';
      $$('.opt').forEach(function (b) {
        b.addEventListener('click', function () {
          var k = +b.getAttribute('data-k'), ok = k === q.c;
          res.push(ok);
          $$('.opt').forEach(function (x) { x.disabled = true; if (+x.getAttribute('data-k') === q.c) x.classList.add('right'); });
          if (!ok) b.classList.add('wrong');
          $('#qfb').innerHTML = '<div class="fb"><b>' + (ok ? '맞아요!' : '아쉬워요.') + '</b><p>' + q.why + '</p><button class="btn main" type="button" id="qn">' + (i + 1 < Q.length ? '다음 문제' : '결과 보기') + '</button></div>';
          $('#qn').addEventListener('click', function () { i++; show(); });
          $('#qn').focus();
        });
      });
    }
    function done() {
      var n = res.filter(Boolean).length;
      st.quiz.last = n; st.quiz.best = Math.max(n, st.quiz.best || 0); mark('quiz'); save();
      var miss = Q.filter(function (q, k) { return !res[k]; });
      V.innerHTML = '<section class="band"><div class="wrap quiz"><h1>퀴즈 결과</h1><p class="score">' + n + ' / ' + Q.length + '</p>' +
        '<p>' + (n === Q.length ? '모두 맞혔어요! 움직임 연구원으로 인정해요.' : n >= 7 ? '거의 다 왔어요. 틀린 문제만 다시 볼까요?' : '연구실을 한 번 더 둘러보고 다시 도전해 봐요.') + '</p>' +
        (miss.length ? '<div class="card tint"><h3>다시 볼 문제</h3><ul class="facts">' + miss.map(function (q) { return '<li><b>' + q.q + '</b> → ' + q.a[q.c] + '. ' + q.why + '</li>'; }).join('') + '</ul></div>' : '') +
        '<div class="row"><button class="btn main" type="button" id="again">다시 풀기</button><a class="btn" style="display:inline-flex;align-items:center;text-decoration:none" href="#home">처음으로</a></div>' +
        '<p class="muted" style="margin-top:12px">이 기기 최고 점수: ' + st.quiz.best + ' / ' + Q.length + '</p></div></section>';
      $('#again').addEventListener('click', function () { i = 0; res = []; show(); });
    }
    show();
  }

  function guide() {
    V.innerHTML = '<section class="band guide"><div class="wrap"><h1>선생님 안내</h1>' +
      '<p>초등 6학년 과학의 뼈와 근육 내용을 학생이 각자 기기에서 탐구하도록 만든 페이지예요. 로그인과 서버가 필요 없어요.</p>' +
      '<div class="scroll"><table><thead><tr><th>화면</th><th>학생이 하는 일</th><th>핵심 개념</th></tr></thead><tbody>' +
      '<tr><td>뼈 연구실</td><td>뼈대 그림에서 머리뼈·척추뼈·갈비뼈·팔뼈·골반뼈·다리뼈를 눌러 보고 몸에서 만져 보기</td><td>뼈의 생김새와 하는 일(모양, 받치기, 보호, 움직이기)</td></tr>' +
      '<tr><td>근육 연구실</td><td>팔 모형을 굽혔다 펴며 안쪽·바깥쪽 근육의 길이 비교</td><td>근육이 줄어들며 뼈를 당긴다, 근육은 짝을 지어 일한다</td></tr>' +
      '<tr><td>힘줄·인대·관절</td><td>한 줄 정의 읽고 그림에서 찾기, 3문항 구별하기</td><td>보충: 힘줄은 근육↔뼈, 인대는 뼈↔뼈, 관절은 뼈와 뼈가 만나는 곳</td></tr>' +
      '<tr><td>한 동작으로</td><td>팔 굽히기를 5단계로 따라가기</td><td>다섯 가지가 함께 일하는 순서</td></tr>' +
      '<tr><td>확인 퀴즈</td><td>10문제, 문제마다 바로 해설</td><td>흔한 오개념: 뼈가 스스로 움직인다, 근육이 민다</td></tr>' +
      '</tbody></table></div>' +
      '<h2 style="margin-top:24px">알아 두실 점</h2><ul class="facts">' +
      '<li>힘줄·인대·관절은 교육과정의 필수 내용이 아니라 헷갈림을 줄이려는 보충이에요. 한 화면에 짧게만 넣었어요.</li>' +
      '<li>"안쪽 근육, 바깥쪽 근육"은 위팔 앞쪽(굽히는 근육)과 뒤쪽(펴는 근육)을 쉬운 말로 부른 거예요.</li>' +
      '<li>그림은 원리를 보여 주려고 단순하게 그린 모형이라 실제 크기와 모양과는 달라요.</li>' +
      '<li>도장과 퀴즈 점수는 학생 기기의 브라우저에만 저장되고, 어디로도 보내지 않아요. 이름을 입력하는 곳도 없어요.</li></ul></div></section>';
  }

  /* ---------- 길 찾기 ---------- */
  var VIEWS = { home: home, bones: bones, muscles: muscles, friends: friends, together: together, quiz: quiz, guide: guide };
  var first = true;
  function route() {
    stopAnim();
    var id = (location.hash || '#home').slice(1);
    if (!VIEWS[id]) id = 'home';
    $$('.nav a').forEach(function (a) { if (a.getAttribute('href') === '#' + id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    VIEWS[id]();
    if (!first) { window.scrollTo(0, 0); V.focus({ preventScroll: true }); }
    first = false;
  }
  window.addEventListener('hashchange', route);
  route();
})();
