/*
 * 풀이 문장 (규칙 기반, AI 없이 표 + 문장 조합)
 * - 키워드 근거: 십성 키워드·묶음 = 03 파일 1번 / 궁성론 = 03 파일 7번 / 오행 성질·색·방위 = 01 파일 3번
 *   천간 이미지(물상) = 01 파일 4번 (고전은 물상론을 비판하기도 함 → 화면에 "이미지 비유"라고 표시)
 * - 문장 자체는 위 키워드로 우리가 쓴 것 [관점]. 겁주는 말 금지, 장점 먼저 (04 파일 2·3번).
 */
(function (global) {
  'use strict';
  var E = global.SajuEngine;

  // 일간 10개 — 이미지(물상) + 오행 성질 + 장점 + 조언
  var ILGAN = [
    { img: '큰 나무', el: '목', strong: '곧게 위로 뻗는 힘이 있어요. 새로 시작하고 키워 가는 일에 강하고, 앞에서 방향을 잡아 주는 사람으로 보이기 쉬워요.', tip: '한번 정한 방향을 잘 안 굽히는 편이라, 바람이 셀 때는 가지를 조금 휘게 두는 여유가 도움이 돼요.' },
    { img: '풀·덩굴', el: '목', strong: '부드럽게 퍼져 나가는 생명력이 있어요. 어떤 환경에도 길을 찾아 자라고, 사람과 사람 사이를 잘 이어요.', tip: '남에게 맞추다 보면 내 뿌리가 얕아질 수 있어요. 나만의 기준 하나는 꼭 지켜 두세요.' },
    { img: '태양', el: '화', strong: '밝게 퍼지는 기운이에요. 숨김없이 드러내고, 있는 곳의 분위기를 환하게 만드는 힘이 있어요.', tip: '모두를 비추려다 쉽게 지칠 수 있어요. 에너지를 쓸 곳과 아낄 곳을 나눠 보세요.' },
    { img: '촛불', el: '화', strong: '가까운 곳을 오래 비추는 따뜻함이에요. 섬세하고, 한 가지에 깊이 몰입하는 집중력이 좋아요.', tip: '혼자 끝까지 태우려 하기보다, 힘들 땐 주변에 불씨를 나눠 달라고 말해도 괜찮아요.' },
    { img: '큰 산', el: '토', strong: '묵직하게 중심을 잡는 기운이에요. 쉽게 흔들리지 않아서 주변이 믿고 기대는 사람이 되기 쉬워요.', tip: '안정이 장점이지만 변화가 필요한 순간엔 한 박자 빨리 움직여 보는 것도 좋아요.' },
    { img: '논밭', el: '토', strong: '무언가를 길러 내는 흙이에요. 실속 있고, 사람과 일을 차분히 돌보며 결과를 키워 내요.', tip: '다른 사람을 키우느라 내 몫을 놓치기 쉬워요. 나를 위한 수확도 챙기세요.' },
    { img: '바위·쇠', el: '금', strong: '단단하게 맺고 끊는 기운이에요. 원칙이 분명하고, 결단이 필요할 때 밀고 나가는 힘이 있어요.', tip: '옳은 말도 온도가 중요해요. 결론을 말하기 전에 한 번 감싸 주면 더 잘 전해져요.' },
    { img: '보석', el: '금', strong: '잘 다듬어진 섬세함이에요. 완성도를 중요하게 여기고, 나만의 빛과 품격을 지키는 힘이 있어요.', tip: '완벽하게 다듬을 때까지 기다리기보다, 80%일 때 한 번 보여 주는 연습이 도움이 돼요.' },
    { img: '바다·큰 물', el: '수', strong: '넓게 품고 흘러가는 기운이에요. 생각의 스케일이 크고, 상황 흐름을 읽는 지혜가 있어요.', tip: '물은 방향이 없으면 퍼지기만 해요. 큰 그림에 작은 목표 하나를 붙여 보세요.' },
    { img: '비·이슬', el: '수', strong: '조용히 스며드는 기운이에요. 관찰력과 공감 능력이 좋아서 남이 놓친 것을 먼저 알아채요.', tip: '생각이 많아 시작이 늦어질 수 있어요. 고민이 길어지면 아주 작은 행동부터 해 보세요.' }
  ];

  // 오행: 성질(01 파일) → 쉬운 말, 색·방위(01 파일 오방색)
  var OHAENG = {
    '목': { nature: '시작하고 자라는 힘', color: '초록·파랑', dir: '동쪽', act: '새로운 걸 배우거나 아침 산책처럼 "시작"하는 일' },
    '화': { nature: '드러내고 표현하는 힘', color: '빨강', dir: '남쪽', act: '사람 만나기, 말하고 보여 주는 일' },
    '토': { nature: '중심을 잡고 정리하는 힘', color: '노랑', dir: '가운데(집·내 자리)', act: '정리 정돈, 규칙적인 루틴' },
    '금': { nature: '맺고 끊고 마무리하는 힘', color: '하양', dir: '서쪽', act: '미뤄 둔 일 끝내기, 버릴 것 버리기' },
    '수': { nature: '모으고 쉬며 생각하는 힘', color: '검정·남색', dir: '북쪽', act: '충분한 휴식, 혼자 생각하고 공부하는 시간' }
  };

  // 십성 키워드 (03 파일 1번) + 묶음 쉬운 말
  var SIP = {
    '비견': '동료·자신감·독립', '겁재': '경쟁·승부욕', '식신': '표현력·여유·재능', '상관': '재치·말솜씨·틀 깨기',
    '편재': '활동적인 돈·사업 감각', '정재': '안정 수입·성실·검소', '편관': '압박·규율·카리스마', '정관': '질서·안정된 직장·명예',
    '편인': '직관·남다른 지식', '정인': '배움·보살핌·지원'
  };
  var GROUP = {
    '비겁': { members: ['비견', '겁재'], easy: '나·동료', many: '자기 주관이 뚜렷하고 혼자서도 해내는 힘이 커요. 함께할 때는 역할을 먼저 나누면 부딪힘이 줄어요.', none: '혼자 밀어붙이기보다 함께하는 사람의 힘을 빌릴 때 더 잘 풀려요.' },
    '식상': { members: ['식신', '상관'], easy: '표현·재능', many: '말·글·손재주로 드러내는 힘이 커요. 만든 것을 꾸준히 보여 줄 창구가 있으면 좋아요.', none: '생각을 밖으로 꺼내는 연습(기록, 짧은 글)이 숨은 재능을 깨워 줘요.' },
    '재성': { members: ['편재', '정재'], easy: '돈·현실 감각', many: '현실 감각과 결과를 챙기는 힘이 좋아요. 숫자로 목표를 세우면 동기가 잘 붙어요.', none: '돈 관리는 감보다 규칙으로 — 자동이체·가계부 같은 장치가 도움이 돼요.' },
    '관성': { members: ['편관', '정관'], easy: '일·책임·규칙', many: '책임감이 강하고 조직 안에서 인정받는 힘이 있어요. 스스로에게 너무 엄격하지 않게 쉬는 시간도 일정에 넣어 주세요.', none: '틀에 묶이지 않는 자유로움이 장점이에요. 대신 마감은 스스로 정해 두면 좋아요.' },
    '인성': { members: ['편인', '정인'], easy: '공부·도움', many: '배우고 이해하는 힘, 도움을 잘 받는 복이 있어요. 배운 걸 직접 써 보는 실행이 짝이 되면 더 좋아요.', none: '배움은 혼자보다 좋은 선생님·자료 하나를 정해서 따라갈 때 빨라요.' }
  };
  // 십성 10개 한 줄 풀이 (03 §1 키워드로 우리가 쓴 문장 [관점])
  var SIP10 = {
    '비견': '나와 같은 편에 서는 동료·자신감·독립의 기운이에요. 남에게 기대기보다 내 힘으로 서려는 마음이 커요.',
    '겁재': '경쟁·승부욕의 기운이에요. 지기 싫어하는 마음이 나를 앞으로 밀어 주는 엔진이 돼요.',
    '식신': '표현력·여유·재능, 그리고 먹을 복의 기운이에요. 즐기면서 꾸준히 만들어 내는 힘이에요.',
    '상관': '재치·말솜씨·틀 깨기의 기운이에요. 기존 방식에 "왜?"를 묻고 새 방법을 찾아내는 힘이에요.',
    '편재': '활동적인 재물·사업 감각의 기운이에요. 기회를 보고 크게 움직이는 힘이에요.',
    '정재': '안정 수입·성실·검소의 기운이에요. 작은 것부터 차곡차곡 쌓아 가는 힘이에요.',
    '편관': '압박·규율·카리스마의 기운이에요. 어려운 상황을 버티고 밀어붙이는 힘이에요.',
    '정관': '질서·법·안정된 직장·명예의 기운이에요. 규칙 안에서 신뢰를 얻는 힘이에요.',
    '편인': '직관·남다른 지식의 기운이에요. 남들이 안 보는 걸 보고 혼자 깊이 파고드는 힘이에요.',
    '정인': '배움·보살핌·지원의 기운이에요. 배우고 이해하는 힘, 도움을 잘 받는 복이에요.'
  };

  // 궁성론 (03 §7 표, 나무위키 §5.3) — 자리 이름 → 쉬운 뜻
  var GUNG = {
    '년간': '고향·뿌리', '년지': '집안·가문', '월간': '사회 속 위치', '월지': '가족·자란 환경',
    '일간': '나 자신', '일지': '배우자·가장 가까운 사람', '시간': '미래·진로', '시지': '자녀'
  };
  // "월지·일지" / "월지 子" / "일간 戊" / "년지 卯 (일지 기준)" → 자리 뒤에 (뜻) 붙이기
  function gungLabel(where) {
    return String(where).split('·').map(function (w) {
      var m = w.match(/^(..)( [^ (]+)?(.*)$/);
      if (!m || !GUNG[m[1]]) return w;
      return m[1] + (m[2] || '') + '(' + GUNG[m[1]] + ')' + m[3];
    }).join('·');
  }
  function gungOnly(where) {
    return String(where).split('·').map(function (w) { return GUNG[w.slice(0, 2)] || w; });
  }
  // 짝 종류별 서술 (relations.js MEAN 요약) [관점] — "A 자리와 B 자리는 ~"
  var VERB = {
    '천간합': '서로 손을 잡는 사이예요', '천간충': '생각이 서로 부딪치기 쉬워요',
    '육합': '서로 끌리는 사이예요', '반합': '한 팀처럼 힘을 모아요', '삼합': '한 팀이 되어 큰 힘을 내요', '방합': '같은 계절 기운으로 뭉쳐요',
    '충': '서로 부딪치며 변화·이동이 생기기 쉬워요', '형': '서로 긴장하기 쉬운 사이예요', '자형': '스스로를 몰아붙이기 쉬워요',
    '파': '서로 작은 차질을 주기 쉬운 사이예요', '해': '서로 불편해도 쉽게 끊기지 않는 사이예요',
    '원진': '이유 없이 서운함이 쌓이기 쉬운 사이예요', '귀문': '서로 예민하게 반응하기 쉬운 사이예요'
  };
  function pairSentence(type, where) {
    var g = gungOnly(where);
    if (!VERB[type]) return '';
    if (g.length === 1) return g[0] + ' 자리 안에서 ' + VERB[type] + '.';
    if (g.length === 2 && g[0] === g[1]) return '같은 ' + g[0] + ' 자리끼리 ' + VERB[type] + '.';
    if (g.length === 2) return g[0] + ' 자리와 ' + g[1] + ' 자리는 ' + VERB[type] + '.';
    return g.join(', ') + ' 자리는 ' + VERB[type] + '.';
  }
  // 운(그날·그해) 글자가 내 자리와 만날 때: with = "월지·시지" / "일간 戊"
  function luckSentence(type, withWhere) {
    return VERB[type] ? '그날 글자는 내 ' + gungLabel(withWhere) + ' 자리와 ' + VERB[type] + '.' : '';
  }

  function groupOf(sip) {
    for (var g in GROUP) if (GROUP[g].members.indexOf(sip) >= 0) return g;
    return null;
  }

  var DAY = 86400000, YEAR = 365.2422 * DAY;

  function interpret(r, nowMs) {
    var out = [];
    var ds = r.pillars.day.stem;
    var il = ILGAN[ds];

    // 1. 일간
    out.push({
      key: 'ilgan',
      title: '나는 ' + il.img + ' 같은 사람 (' + E.STEMS_KO[ds] + E.ELEMENTS[E.STEM_EL[ds]] + ', ' + E.STEMS[ds] + ')',
      body: [il.strong, '👉 ' + il.tip],
      hint: '태어난 날의 천간(일간)이 "나"예요. 나무·태양 같은 표현은 쉽게 이해하려는 이미지 비유예요.'
    });

    // 2. 오행 균형
    var els = r.elements.slice().sort(function (a, b) { return b.count - a.count; });
    var total = r.elements.reduce(function (s, e) { return s + e.count; }, 0);
    var many = els.filter(function (e) { return e.count >= 3; });
    var none = r.elements.filter(function (e) { return e.count === 0; });
    var ob = [];
    if (many.length) ob.push('가장 많은 기운은 <b>' + many.map(function (e) { return e.name + '(' + e.count + ')'; }).join(', ') + '</b> — ' + many.map(function (e) { return OHAENG[e.name].nature; }).join(', ') + '이 내 기본 무기예요.');
    else if (els[0].count === 2 && !none.length) ob.push('다섯 기운이 모두 있어요. 한쪽으로 크게 치우치지 않은 균형감이 장점이에요.');
    else ob.push('어느 한 기운이 크게 튀지 않아요. 여러 힘을 골고루 꺼내 쓰는 편이에요.');
    var myEl = E.ELEMENTS[E.STEM_EL[ds]], myCnt = r.elements.filter(function (e) { return e.name === myEl; })[0].count;
    ob.push('나(일간 ' + E.STEMS[ds] + ')와 같은 <b>' + myEl + '</b> 기운은 나를 포함해 ' + myCnt + '개예요. ' +
      (myCnt >= 3 ? '내 편이 많아서 주관이 뚜렷하고 버티는 힘이 좋아요.' : myCnt === 1 ? '나 말고는 같은 기운이 없어서, 주변 기운에 맞춰 움직이는 유연함이 있어요.' : '내 편이 적당히 있어요.'));
    if (none.length) {
      ob.push('없는 기운: <b>' + none.map(function (e) { return e.name; }).join(', ') + '</b> — 비어 있다고 나쁜 건 아니고, 채우면 더 편해지는 부분이라고 봐요.');
      none.forEach(function (e) {
        var o = OHAENG[e.name];
        ob.push('• ' + e.name + ' 채우기: ' + o.act + ' / 색 ' + o.color + ' / 방향 ' + o.dir);
      });
    }
    out.push({ key: 'ohaeng', title: '오행 균형', body: ob, hint: '글자 ' + total + '개 기준 단순 개수예요. 색·방향은 전통 오방색을 생활 팁으로 쓴 거예요.' });

    // 3. 십성 묶음
    var cnt = { '비겁': 0, '식상': 0, '재성': 0, '관성': 0, '인성': 0 };
    ['year', 'month', 'day', 'hour'].forEach(function (k) {
      var d = r.detail[k];
      if (!d) return;
      if (k !== 'day') cnt[groupOf(d.stemSip)]++;
      cnt[groupOf(d.branchSip)]++;
    });
    var gs = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; });
    var sb = [];
    var top = gs.filter(function (g) { return cnt[g] === cnt[gs[0]] && cnt[g] >= 2; });
    top.forEach(function (g) { sb.push('<b>' + g + '(' + GROUP[g].easy + ') ' + cnt[g] + '개</b> — ' + GROUP[g].many); });
    gs.filter(function (g) { return cnt[g] === 0; }).forEach(function (g) { sb.push('<b>' + g + '(' + GROUP[g].easy + ') 없음</b> — ' + GROUP[g].none); });
    // 십성 10개 단위로도: 가장 많은 십성 + 어느 자리에 있는지
    var one = {}, at = {};
    ['year', 'month', 'day', 'hour'].forEach(function (k) {
      var d = r.detail[k]; if (!d) return;
      var nm = { year: '년', month: '월', day: '일', hour: '시' }[k];
      if (k !== 'day') { one[d.stemSip] = (one[d.stemSip] || 0) + 1; (at[d.stemSip] = at[d.stemSip] || []).push(nm + '간'); }
      one[d.branchSip] = (one[d.branchSip] || 0) + 1; (at[d.branchSip] = at[d.branchSip] || []).push(nm + '지');
    });
    var ones = Object.keys(one).sort(function (a, b) { return one[b] - one[a]; });
    var topOne = ones.filter(function (s) { return one[s] === one[ones[0]]; });
    topOne.forEach(function (s) {
      sb.push('<b>가장 자주 보이는 십성: ' + s + ' ' + one[s] + '개</b> <span class="hint">(' + gungLabel(at[s].join('·')) + ')</span><br>' + SIP10[s]);
    });
    sb.push('분포: ' + gs.map(function (g) { return g + ' ' + cnt[g]; }).join(' · ') + ' <span class="hint">/ ' + ones.map(function (s) { return s + ' ' + one[s]; }).join(' · ') + '</span>');
    out.push({ key: 'sipseong', ctx: { topSip: topOne[0], topSipN: one[topOne[0]] }, title: '내 안의 다섯 가지 힘 (십성)', body: sb, hint: '일간과 나머지 글자의 관계예요. 지지는 지장간 본기 기준으로 셌어요.' });

    // 4. 자리별 (궁성론): 월지 = 사회·환경, 일지 = 가까운 관계
    var m = r.detail.month, d = r.detail.day;
    var gb = [
      '<b>사회·환경 자리(월지 ' + r.pillars.month.han[1] + ')</b>는 ' + m.branchSip + '(' + SIP[m.branchSip] + ') 기운이에요. 사주에서 가장 힘이 센 자리라서, 밖에서 보이는 내 모습·일하는 방식에 이 기운이 잘 드러나요.',
      '<b>가장 가까운 자리(일지 ' + r.pillars.day.han[1] + ')</b>는 ' + d.branchSip + '(' + SIP[d.branchSip] + ') 기운이에요. 편한 사람 앞이나 집에서의 내 모습, 가까운 관계에서 바라는 것과 닿아 있어요.'
    ];
    // 나머지 자리 전부 (궁성론 표 그대로)
    var rest = [];
    [['year', '년'], ['month', '월'], ['day', '일'], ['hour', '시']].forEach(function (p) {
      var dd = r.detail[p[0]], pp = r.pillars[p[0]]; if (!dd) return;
      if (p[0] !== 'day') rest.push('<b>' + p[1] + '간 ' + pp.han[0] + '</b> · ' + GUNG[p[1] + '간'] + ' 자리 → ' + dd.stemSip + '(' + SIP[dd.stemSip] + ')');
      if (p[0] !== 'month' && p[0] !== 'day') rest.push('<b>' + p[1] + '지 ' + pp.han[1] + '</b> · ' + GUNG[p[1] + '지'] + ' 자리 → ' + dd.branchSip + '(' + SIP[dd.branchSip] + ')');
    });
    gb.push('<span class="hint">다른 자리도 한눈에:</span><br>' + rest.join('<br>'));
    if (!r.pillars.hour) gb.push('<span class="hint">태어난 시각을 모르면 시간(미래·진로)·시지(자녀) 자리는 비워 둬요.</span>');
    out.push({
      key: 'gung',
      title: '자리로 보는 나',
      body: gb,
      hint: '궁성론(나무위키 사주팔자 §5.3): 년주 = 고향·가문, 월주 = 사회·가족 환경, 일주 = 나 자신과 배우자, 시주 = 미래·자녀 자리. 화살표 뒤는 그 자리 글자의 십성이에요.'
    });

    // 5. 지금 대운
    var now = nowMs || Date.now();
    var dw = r.daewoon, cur = null, curIdx = -1, yrIn = 0;
    dw.list.forEach(function (x, i) {
      var start = r.birthUtc + (dw.exact + 10 * i) * YEAR;
      if (start <= now) { cur = x; curIdx = i; }
    });
    var db = [];
    if (!cur) {
      var firstAt = new Date(r.birthUtc + dw.exact * YEAR);
      db.push('아직 첫 대운이 시작되기 전이에요 (' + firstAt.getUTCFullYear() + '년 무렵 시작).');
    } else {
      var ss = E.sipseong(ds, cur.gz.stem);
      var bs = E.sipseong(ds, E.HIDDEN[cur.gz.branch][E.HIDDEN[cur.gz.branch].length - 1][0]);
      var from = new Date(r.birthUtc + (dw.exact + 10 * curIdx) * YEAR).getUTCFullYear();
      db.push('지금은 <b>' + cur.gz.ko + '(' + cur.gz.han + ') 대운</b>이에요 (' + from + '년 무렵 ~ ' + (from + 10) + '년 무렵).');
      db.push('겉으로는 ' + ss + '(' + SIP[ss] + '), 속으로는 ' + bs + '(' + SIP[bs] + ')의 흐름이에요. 이 10년은 <b>' + GROUP[groupOf(ss)].easy + '</b> 쪽 주제가 자주 떠오르기 쉬운 시기로 봐요.');
      db.push('👉 ' + ss + ': ' + SIP10[ss]);
      yrIn = Math.floor((now - (r.birthUtc + (dw.exact + 10 * curIdx) * YEAR)) / YEAR) + 1;
      db.push('지금은 이 대운의 <b>' + yrIn + '년째</b>예요' + (yrIn >= 9 ? ' — 곧 다음 흐름으로 넘어가는 문턱이에요.' : yrIn <= 2 ? ' — 새 흐름이 막 시작된 때예요.' : '.'));
      var nx = dw.list[curIdx + 1];
      if (nx) {
        var ns = E.sipseong(ds, nx.gz.stem);
        db.push('다음은 <b>' + nx.gz.ko + '(' + nx.gz.han + ') 대운</b> (' + (from + 10) + '년 무렵부터) — ' + ns + '(' + SIP[ns] + ') 흐름으로 바뀌어요.');
      }
    }
    out.push({ key: 'daewoon', ctx: cur ? { dw: cur.gz.ko, yrIn: yrIn } : {}, title: '지금 10년의 흐름 (대운)', body: db, hint: '대운은 "좋은 운"이 아니라 10년마다 바뀌는 흐름이라는 뜻이에요. 시작 시점은 대운수로 계산한 대략값이에요.' });

    return out;
  }

  global.SajuInterpret = { interpret: interpret, ILGAN: ILGAN, GROUP: GROUP, SIP: SIP, SIP10: SIP10, GUNG: GUNG, VERB: VERB, OHAENG: OHAENG,
    gungLabel: gungLabel, pairSentence: pairSentence, luckSentence: luckSentence };
})(typeof window !== 'undefined' ? window : this);
