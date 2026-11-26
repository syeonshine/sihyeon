/*
 * 화면 추가 카드 (2026-11-26 사용자 요청: 결과 이미지 카드 · 사주 일기 · 12신살 · 일주론 60)
 * index.html의 sec()·esc()·todayStr()·lastR를 씀 (index의 스크립트보다 먼저 읽혀도 함수 안에서만 부르니 괜찮음)
 * - 이미지 카드: 브라우저 canvas로 그림(서버로 안 보냄). 1080×1350(인스타 세로 4:5)
 * - 사주 일기: 이 브라우저 localStorage에만 저장. 그날 일진 십성(today.js)을 붙여 "내 기록 통계"를 보여 줌 — 재미용 [관점]
 */
(function (root) {
  'use strict';
  var EL_COLOR = { '목': '#2f7d4f', '화': '#c8402f', '토': '#b8860b', '금': '#7d838c', '수': '#2c3e66' };
  var EL_BG = { '목': '#e4f2e9', '화': '#fbe5e1', '토': '#f8efd6', '금': '#eef0f3', '수': '#e2e7f2' };
  var MOODS = ['😣', '🙁', '😐', '🙂', '😄'];
  var GROUPS = ['비겁', '식상', '재성', '관성', '인성'];

  // ── 일주론 60
  function iljuCard(r) {
    var E = SajuEngine, me = r.pillars.day, opts = '';
    for (var i = 0; i < 60; i++) { var g = E.ganzhi(i); opts += '<option value="' + i + '"' + (i === me.idx ? ' selected' : '') + '>' + (i + 1) + '. ' + g.ko + '(' + g.han + ')' + (i === me.idx ? ' — 내 일주' : '') + '</option>'; }
    var x = SajuIlju.ilju(me.stem, me.branch);
    var h = Haedam.say('ilju', { ilju: me.ko, nick: x.nick })
      + '<div class="row" style="margin:0 0 10px"><label>다른 일주도 보기 <select id="iljuSel">' + opts + '</select></label></div>'
      + '<div id="iljuBody"></div>'
      + '<p class="hint">일주론은 책·학파마다 풀이가 달라요. 그래서 한 책의 문장을 옮기지 않고, 출처를 확인한 재료(일간 성향, 일지 십성 03 §1, 12운성 03 §2, 백호·괴강·공망 03 §5, 자리 뜻 03 §7)를 조합해 썼어요. 12운성 단계 설명은 단계 이름(사람의 한살이)에 빗댄 참고 문장이에요 [관점].</p>';
    return sec('sec-ilju', '나의 일주 <span class="hint">(일주론 60)</span>', h, 'read', { easy: 'ilju', fold: me.ko + '(' + me.han + ') 일주 · ' + x.nick + ' · 60일주 중 ' + x.no + '번째' });
  }
  function renderIlju(idx, mine) {
    var E = SajuEngine, g = E.ganzhi(idx), x = SajuIlju.ilju(g.stem, g.branch);
    var h = '<div class="ilju-head"><span class="big el-' + x.el + '">' + g.han + '</span><div><b>' + g.ko + ' 일주 · ' + x.nick + '</b><small>60일주 중 ' + x.no + '번째 · 위 ' + x.el + ' / 아래 ' + x.bel + ' · 일지 속 글자(지장간) ' + x.hidden + '</small></div></div>';
    h += x.lines.map(function (l) { return '<p>' + l + '</p>'; }).join('');
    x.special.forEach(function (s) { h += '<p><b>' + s.name + '</b> — ' + s.mean + '</p>'; });
    h += '<p class="hint">이 일주의 공망(비어 있는 글자): ' + x.gongmang + (mine ? '' : ' · 내 일주가 아닌 걸 보고 있어요. 가족·친구 일주를 찾아볼 때 써 보세요.') + '</p>';
    document.getElementById('iljuBody').innerHTML = h;
  }

  // ── 12신살
  function sin12Card(r) {
    var S = SajuIlju, s = S.sinsal12(r), M = S.SIN12_MEAN;
    var h = Haedam.say('sin12', { names: s.names });
    h += '<div class="t12"><table><thead><tr><th>자리</th><th>글자</th><th>일지 기준<br><small>(' + s.dayGroup + ')</small></th><th>년지 기준<br><small>(' + s.yearGroup + ')</small></th></tr></thead><tbody>'
      + s.rows.map(function (x) { return '<tr><td>' + x.pos + '</td><td><b>' + x.han + '</b> ' + x.ko + '</td><td>' + x.byDay + '</td><td>' + x.byYear + '</td></tr>'; }).join('')
      + '</tbody></table></div>';
    h += '<p class="hint">' + (s.sameGroup ? '일지와 년지가 같은 묶음(' + s.dayGroup + ')이라 두 기준 결과가 같아요.' : '일지는 ' + s.dayGroup + ', 년지는 ' + s.yearGroup + ' 묶음이라 기준마다 이름이 달라요. 요즘은 일지 기준을 더 많이 봐요.') + '</p>';
    h += s.names.map(function (n) { return '<p><b>' + n + '</b> <i class="tag' + (M[n].tag === '조심' ? '' : ' ok') + '">' + M[n].tag + '</i><br>' + M[n].easy + '</p>'; }).join('');
    h += '<details class="sub"><summary>12신살 전체 표 보기</summary><div class="t12"><table><thead><tr><th>기준 묶음</th>' + S.SIN12.map(function (n) { return '<th>' + n + '</th>'; }).join('') + '</tr></thead><tbody>'
      + [2, 8, 5, 11].map(function (b, gi) { return '<tr><td>' + S.GROUP_NAME[gi] + '</td>' + S.SIN12.map(function (n) { for (var t = 0; t < 12; t++) if (S.sin12(b, t) === n) return '<td>' + SajuEngine.BRANCHES[t] + '</td>'; }).join('') + '</tr>'; }).join('')
      + '</tbody></table></div></details>';
    h += '<p class="hint">표·순서 출처: 정해 만세력 강의 문서(doc.8-codes.com) · 다음 카페 "십이신살 표" 스크랩 — 두 표 48칸이 모두 같고, 도화(년살)·역마·화개 칸은 나무위키 사주팔자/신살과도 같아요. 기준은 "년지 또는 일지"라서 둘 다 보여 드려요. 뜻은 두 출처의 키워드를 쉬운 말로 옮겼어요 [관점]. "살"이 붙어도 겁낼 일은 아니에요. 옛날 생활(농사·전쟁) 기준 이름이 많아요.</p>';
    return sec('sec-sin12', '12신살 <span class="hint">(삼합 기준 열두 자리)</span>', h, 'read', { easy: 'sin12', fold: '일지 기준: ' + s.rows.map(function (x) { return x.pos.slice(0, 1) + ' ' + x.byDay; }).join(' · ') });
  }

  // ── 결과 이미지 카드
  function shareCard() {
    var h = Haedam.say('share')
      + '<div class="row" style="margin:0 0 10px"><label><input type="checkbox" id="imgName" checked> 이름 넣기</label><label><input type="checkbox" id="imgDark"> 어두운 배경</label></div>'
      + '<button type="button" id="imgBtn">이미지 만들기</button> <a id="imgDl" class="btnlink" hidden download="saju-card.png">PNG 저장</a>'
      + '<div id="imgOut" style="margin-top:12px"></div>'
      + '<p class="hint">이미지는 이 브라우저 안에서만 그려요(어디에도 올라가지 않아요). 생년월일·시각은 넣지 않지만, 여덟 글자로 태어난 날을 짐작할 수 있으니 믿는 곳에만 올려 주세요. 휴대폰에서 저장 버튼이 안 되면 그림을 길게 눌러 저장하세요.</p>';
    return sec('sec-share', '결과 이미지 카드 <span class="hint">(SNS 공유용)</span>', h, 'read', { easy: 'share', fold: '여덟 글자·오행 분포를 한 장 그림으로' });
  }
  function drawCard(r, who, opt) {
    var E = SajuEngine, F = SajuFlow, sum = F.summary(r);
    var W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var c = cv.getContext('2d');
    var dark = opt.dark, BG = dark ? '#1c1a17' : '#f7f3ec', CARD = dark ? '#26231f' : '#fffdf9', FG = dark ? '#efe8dd' : '#2b2620', MUTED = dark ? '#a59c8f' : '#7a7166', GOLD = dark ? '#e0b45e' : '#a8782a', LINE = dark ? '#3a352f' : '#e4dccf';
    var SERIF = '"Noto Serif KR","Nanum Myeongjo","Batang","AppleMyungjo",serif', SANS = 'system-ui,"Malgun Gothic","Apple SD Gothic Neo",sans-serif';
    c.fillStyle = BG; c.fillRect(0, 0, W, H);
    c.fillStyle = CARD; rr(c, 50, 50, W - 100, H - 100, 36); c.fill();
    c.strokeStyle = GOLD; c.lineWidth = 3; rr(c, 70, 70, W - 140, H - 140, 26); c.stroke();
    c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    c.fillStyle = GOLD; c.font = '700 30px ' + SANS; c.fillText('사 주 리 포 트', W / 2, 150);
    c.fillStyle = FG; c.font = '700 66px ' + SERIF; c.fillText(opt.name ? who + '의 사주' : '나의 사주', W / 2, 240);
    var d = r.pillars.day;
    c.font = '500 38px ' + SERIF; c.fillText(d.ko + '(' + d.han + ')일주 · ' + sum.name, W / 2, 305);
    // 여덟 글자
    var order = [['hour', '시주'], ['day', '일주'], ['month', '월주'], ['year', '년주']], cw = 200, gap = 30, left = (W - (cw * 4 + gap * 3)) / 2;
    order.forEach(function (o, i) {
      var x = left + i * (cw + gap), p = r.pillars[o[0]], dt = r.detail[o[0]];
      c.fillStyle = MUTED; c.font = '600 28px ' + SANS; c.fillText(o[1], x + cw / 2, 370);
      [[p ? p.han[0] : '?', dt ? dt.stemEl : null, 390], [p ? p.han[1] : '?', dt ? dt.branchEl : null, 580]].forEach(function (g, k) {
        var el = g[1];
        c.fillStyle = el ? (dark ? shade(EL_COLOR[el]) : EL_BG[el]) : (dark ? '#2e2b27' : '#efe9df');
        rr(c, x, g[2], cw, 170, 20); c.fill();
        if (o[0] === 'day' && k === 0) { c.strokeStyle = '#c8402f'; c.lineWidth = 6; rr(c, x, g[2], cw, 170, 20); c.stroke(); }
        c.fillStyle = el ? (dark ? '#fff6e6' : EL_COLOR[el]) : MUTED; c.font = '700 110px ' + SERIF; c.fillText(g[0], x + cw / 2, g[2] + 128);
      });
    });
    // 오행 분포
    var max = Math.max.apply(null, r.elements.map(function (e) { return e.count; })) || 1, y0 = 815;
    c.textAlign = 'left'; c.fillStyle = FG; c.font = '700 32px ' + SANS; c.fillText('오행 분포', 140, y0 - 20);
    r.elements.forEach(function (e, i) {
      var y = y0 + i * 58;
      c.fillStyle = FG; c.font = '700 30px ' + SANS; c.fillText(e.name, 140, y + 34);
      c.fillStyle = LINE; rr(c, 200, y + 10, 640, 30, 15); c.fill();
      if (e.count) { c.fillStyle = EL_COLOR[e.name]; rr(c, 200, y + 10, Math.max(30, 640 * e.count / max), 30, 15); c.fill(); }
      c.fillStyle = MUTED; c.font = '600 30px ' + SANS; c.fillText(e.count + '개', 870, y + 36);
    });
    // 한 줄 요약
    c.textAlign = 'center'; c.fillStyle = FG; c.font = '600 34px ' + SERIF;
    c.fillText(SajuInterpret.ILGAN[d.stem].img + ' 같은 ' + E.STEMS_KO[d.stem] + E.ELEMENTS[E.STEM_EL[d.stem]] + ' 일간 · ' + r.animal + '띠', W / 2, 1160);
    c.fillStyle = MUTED; c.font = '500 28px ' + SANS;
    c.fillText(sum.dw ? '지금 ' + sum.dw.gz.ko + '(' + sum.dw.gz.han + ') 대운 · ' + sum.dw.sip + ' 기운의 10년' : '첫 대운이 시작되기 전이에요', W / 2, 1210);
    c.fillStyle = GOLD; c.font = '600 24px ' + SANS; c.fillText('해담 선생 사주 리포트 · 절기 시각과 경도까지 따져 계산', W / 2, 1262);
    return cv;
  }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function shade(hex) { var n = parseInt(hex.slice(1), 16), f = .45; return 'rgb(' + Math.round((n >> 16) * f) + ',' + Math.round((n >> 8 & 255) * f) + ',' + Math.round((n & 255) * f) + ')'; }
  function makeImage(r, who) {
    var cv = drawCard(r, who, { name: document.getElementById('imgName').checked && who !== '당신', dark: document.getElementById('imgDark').checked });
    var url = cv.toDataURL('image/png');
    document.getElementById('imgOut').innerHTML = '<img src="' + url + '" alt="사주 결과 이미지 카드" style="width:100%;max-width:420px;border-radius:12px;border:1px solid var(--line)">';
    var a = document.getElementById('imgDl'); a.href = url; a.hidden = false;
    return cv;
  }

  // ── 사주 일기
  function dKey(r) { return 'saju-diary-' + ['year', 'month', 'day', 'hour'].map(function (k) { return r.pillars[k] ? r.pillars[k].han : '-'; }).join(''); }
  function loadDiary(r) { try { var v = JSON.parse(localStorage.getItem(dKey(r)) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function saveDiary(r, list) { try { localStorage.setItem(dKey(r), JSON.stringify(list)); return true; } catch (e) { return false; } }
  function dayInfo(r, ds) { var v = ds.split('-').map(Number); return SajuToday.analyze(r, { y: v[0], m: v[1], d: v[2] }).day; }
  function diaryCard(r) {
    var n = loadDiary(r).length;
    var h = Haedam.say('diary')
      + '<div class="diary-f"><div class="row" style="margin:0 0 8px"><label>날짜 <input type="date" id="dDate" value="' + todayStr() + '"></label> <span class="hint" id="dGz"></span></div>'
      + '<div class="moods" role="radiogroup" aria-label="오늘 기분">' + MOODS.map(function (m, i) { return '<button type="button" role="radio" aria-checked="' + (i === 2) + '" data-m="' + (i + 1) + '" aria-label="기분 ' + (i + 1) + '점">' + m + '</button>'; }).join('') + '</div>'
      + '<textarea id="dText" maxlength="300" rows="3" placeholder="오늘 있었던 일, 기분을 한두 줄로 적어 보세요"></textarea>'
      + '<button type="button" id="dSave">기록하기</button> <span class="hint" id="dMsg"></span></div>'
      + '<div id="dStats"></div><div id="dList"></div>'
      + '<p class="hint">일기는 이 브라우저에만 저장돼요(다른 기기·다른 사람은 못 봐요, 브라우저 기록을 지우면 사라져요). 통계는 재미로 보는 내 기록 정리예요. 사주가 기분을 정한다는 뜻이 아니에요 [관점].</p>';
    return sec('sec-diary', '사주 일기 <span class="hint">(그날 일진 × 내 하루)</span>', h, 'read', { easy: 'diary', fold: n ? '기록 ' + n + '개 · 오늘 일진과 내 하루 비교' : '오늘 일진 옆에 내 하루를 적어 보기' });
  }
  function renderDiary(r) {
    var list = loadDiary(r).sort(function (a, b) { return a.d < b.d ? 1 : -1; });
    var box = document.getElementById('dList'), st = document.getElementById('dStats');
    if (!list.length) { box.innerHTML = '<p class="hint">아직 기록이 없어요. 첫 기록을 남겨 보세요.</p>'; st.innerHTML = ''; return; }
    var agg = {};
    var rows = list.map(function (x, i) {
      var t = dayInfo(r, x.d); agg[t.group] = agg[t.group] || { n: 0, s: 0 }; agg[t.group].n++; agg[t.group].s += x.m;
      return '<li><div><b>' + x.d.replace(/-/g, '.') + '</b> <span class="hint">' + t.gz.ko + '일 · ' + t.sip + '</span> <span class="mo">' + MOODS[x.m - 1] + '</span></div>'
        + (x.t ? '<p>' + esc(x.t) + '</p>' : '') + '<button type="button" class="ghost sm" data-del="' + esc(x.d) + '">지우기</button></li>';
    });
    box.innerHTML = '<ul class="dlist">' + rows.join('') + '</ul><button type="button" class="ghost sm" id="dExport">기록 내보내기(.txt)</button>';
    if (list.length >= 3) {
      var I = SajuInterpret;
      st.innerHTML = '<div class="keys"><p><b>내 기록으로 본 날마다의 기분</b> <span class="hint">(기록 ' + list.length + '개)</span></p>'
        + GROUPS.filter(function (g) { return agg[g]; }).map(function (g) { var a = agg[g].s / agg[g].n; return '<div class="bar"><span>' + I.GROUP[g].easy + ' 날</span><span><i style="width:' + (a / 5 * 100) + '%;background:var(--gold)"></i></span><span>' + a.toFixed(1) + ' · ' + agg[g].n + '일</span></div>'; }).join('')
        + '<p class="hint">그날 글자가 나에게 어떤 힘(십성 묶음)인지로 나눈 평균 기분(1~5)이에요. 기록이 많을수록 볼 만해져요.</p></div>';
    } else st.innerHTML = '<p class="hint">3개 이상 기록하면 "어떤 날 기분이 좋았는지" 통계가 나와요.</p>';
    box.querySelectorAll('[data-del]').forEach(function (b) { b.addEventListener('click', function () { saveDiary(r, loadDiary(r).filter(function (x) { return x.d !== b.dataset.del; })); renderDiary(r); }); });
    document.getElementById('dExport').addEventListener('click', function () {
      var txt = loadDiary(r).sort(function (a, b) { return a.d < b.d ? -1 : 1; }).map(function (x) { var t = dayInfo(r, x.d); return x.d + '\t' + t.gz.ko + '일(' + t.sip + ')\t기분 ' + x.m + '\t' + (x.t || '').replace(/\s+/g, ' '); }).join('\n');
      var a = document.createElement('a'); a.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent('날짜\t일진\t기분\t기록\n' + txt); a.download = 'saju-diary.txt'; document.body.appendChild(a); a.click(); a.remove();
    });
  }
  function diaryGz(r) {
    var ds = document.getElementById('dDate').value, el = document.getElementById('dGz');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(ds)) { el.textContent = ''; return; }
    try { var t = dayInfo(r, ds); el.textContent = t.gz.ko + '(' + t.gz.han + ')일 · 나에게 ' + t.sip + ' 날'; } catch (e) { el.textContent = ''; }
    var old = loadDiary(r).filter(function (x) { return x.d === ds; })[0];
    document.getElementById('dText').value = old ? old.t : '';
    setMood(old ? old.m : 3);
  }
  function setMood(m) { document.querySelectorAll('.moods button').forEach(function (b) { b.setAttribute('aria-checked', String(+b.dataset.m === m)); }); }

  function wireExtras(r, who) {
    var me = r.pillars.day;
    renderIlju(me.idx, true);
    document.getElementById('iljuSel').addEventListener('change', function () { renderIlju(+this.value, +this.value === me.idx); });
    document.getElementById('imgBtn').addEventListener('click', function () { makeImage(r, who); });
    diaryGz(r); renderDiary(r);
    document.getElementById('dDate').addEventListener('change', function () { diaryGz(r); });
    document.querySelectorAll('.moods button').forEach(function (b) { b.addEventListener('click', function () { setMood(+b.dataset.m); }); });
    document.getElementById('dSave').addEventListener('click', function () {
      var ds = document.getElementById('dDate').value, msg = document.getElementById('dMsg');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(ds) || +ds.slice(0, 4) < 1912 || +ds.slice(0, 4) > 2099) { msg.textContent = '1912~2099년 날짜를 골라 주세요.'; return; }
      var m = +((document.querySelector('.moods [aria-checked=true]') || {}).dataset || {}).m || 3;
      var t = document.getElementById('dText').value.trim().slice(0, 300);
      var list = loadDiary(r).filter(function (x) { return x.d !== ds; }); list.push({ d: ds, m: m, t: t });
      msg.textContent = saveDiary(r, list) ? '기록했어요.' : '이 브라우저에서는 저장이 막혀 있어요(사생활 보호 모드 등).';
      renderDiary(r);
    });
  }

  root.SajuExtras = { iljuCard: iljuCard, sin12Card: sin12Card, shareCard: shareCard, diaryCard: diaryCard, wireExtras: wireExtras, drawCard: drawCard, renderIlju: renderIlju, loadDiary: loadDiary, MOODS: MOODS };
})(typeof window !== 'undefined' ? window : this);
