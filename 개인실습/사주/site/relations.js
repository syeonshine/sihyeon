/*
 * 합·충·형·파·해·원진·귀문 + 신살 (규칙 기반)
 * 표 출처: ../03-해석-이론.md §4(나무위키 사주팔자 §5.4 원문 대조), §5(나무위키 사주팔자/신살)
 * 쉬운 뜻: 나무위키 §5.4 본문을 줄여 쓰고, 사이트 말투로 부드럽게 바꿈 [관점]
 * 일부러 뺀 것: 홍염(기준이 책마다 다름), 12신살 중 도화·역마·화개 외 9개(이름 순서 원문 대조 전), 우합(거의 안 씀)
 */
(function (root) {
  'use strict';
  var E = root.SajuEngine;
  var POS = [['year', '년'], ['month', '월'], ['day', '일'], ['hour', '시']];
  var EL = ['목', '화', '토', '금', '수'];

  // ── 천간 (0甲 1乙 2丙 3丁 4戊 5己 6庚 7辛 8壬 9癸)
  var STEM_HAP = { '0,5': '토', '1,6': '금', '2,7': '수', '3,8': '목', '4,9': '화' };
  var STEM_CHUNG = { '0,6': 1, '1,7': 1, '2,8': 1, '3,9': 1 };

  // ── 지지 (0子 1丑 2寅 3卯 4辰 5巳 6午 7未 8申 9酉 10戌 11亥) — 작은 번호를 앞에
  function key(a, b) { return a < b ? a + ',' + b : b + ',' + a; }
  function table(pairs, val) { var t = {}; pairs.forEach(function (p) { t[key(p[0], p[1])] = val === undefined ? 1 : (typeof val === 'function' ? val(p) : val); }); return t; }
  var YUKHAP = { '0,1': '토', '2,11': '목', '3,10': '화', '4,9': '금', '5,8': '수', '6,7': '' }; // 오미합은 변하는 오행이 잘 안 됨(나무위키)
  var CHUNG = table([[0, 6], [3, 9], [2, 8], [5, 11], [4, 10], [1, 7]]);
  var HAE = table([[0, 7], [1, 6], [2, 5], [3, 4], [8, 11], [9, 10]]);
  var PA = table([[0, 9], [3, 6], [2, 11], [5, 8], [4, 1], [10, 7]]);
  var HYEONG = table([[2, 5], [5, 8], [2, 8], [1, 10], [10, 7], [7, 1], [0, 3]]); // 인사신·축술미 삼형 + 자묘 상형
  var JAHYEONG = { 4: 1, 6: 1, 9: 1, 11: 1 }; // 진진·오오·유유·해해
  var WONJIN = table([[0, 7], [1, 6], [2, 9], [3, 8], [4, 11], [5, 10]]);
  var GWIMUN = table([[0, 9], [1, 6], [2, 7], [3, 8], [4, 11], [5, 10]]);
  var SAMHAP = [{ b: [8, 0, 4], el: '수' }, { b: [2, 6, 10], el: '화' }, { b: [5, 9, 1], el: '금' }, { b: [11, 3, 7], el: '목' }];
  var BANGHAP = [{ b: [2, 3, 4], el: '목' }, { b: [5, 6, 7], el: '화' }, { b: [8, 9, 10], el: '금' }, { b: [11, 0, 1], el: '수' }];

  // 쉬운 뜻 (나무위키 §5.4 요약 + 사이트 말투) [관점]
  var MEAN = {
    '천간합': '서로 끌어당겨 손을 잡는 사이예요. 협력·인연의 기운으로 봐요.',
    '천간충': '서로 밀어내는 사이예요. 생각이 부딪치는 만큼 변화를 만드는 힘이 돼요.',
    '삼합': '세 글자가 한 팀이 되어 한 오행을 크게 키워요. 고서에서 가장 중요하게 보는 작용이에요.',
    '반합': '삼합의 가운데 글자와 한 글자가 만나 반쯤 팀을 이룬 거예요.',
    '방합': '같은 계절 글자 셋이 모여 그 계절 기운이 아주 강해져요.',
    '육합': '두 글자가 짝처럼 끌리는 사이예요. 화합·인연의 기운이에요.',
    '충': '정반대 자리의 글자가 부딪쳐요. 전통에선 조심할 일로 보지만, 요즘은 이동·변화·새 출발의 에너지로도 읽어요.',
    '형': '한 기운이 너무 강해져 균형을 잃기 쉬운 짝이에요. 전통에선 사고·다툼을 조심하라고 하지만, 규칙과 날카로움을 다루는 일(법·의료·안전)로 쓰면 힘이 된다고도 봐요.',
    '자형': '같은 글자가 겹쳐 스스로를 몰아붙이기 쉬워요. 말과 약속을 한 번 더 챙기면 좋아요.',
    '파': '서로 깨뜨리는 짝이에요. 힘은 충보다 약해서, 진행 중인 일에 작은 차질 정도로 봐요.',
    '해': '사이를 방해하는 짝이에요. 서로 불편해도 인연이 쉽게 끊기지 않는 관계로 풀어요.',
    '원진': '이유 없이 서운함이 쌓이기 쉬운 짝이에요. 사람 관계에서 오해를 풀어 두면 좋아요.',
    '귀문': '마음이 예민하고 직관이 날카로운 짝이에요. 때로는 남다른 매력이나 재능으로 나타나요.'
  };

  function relations(r) {
    var have = POS.filter(function (p) { return r.pillars[p[0]]; });
    var out = [];
    function add(type, a, b, chars, extra) { out.push({ type: type, where: a + '·' + b, chars: chars, extra: extra || '', mean: MEAN[type] }); }
    for (var i = 0; i < have.length; i++) for (var j = i + 1; j < have.length; j++) {
      var A = r.pillars[have[i][0]], B = r.pillars[have[j][0]], an = have[i][1], bn = have[j][1];
      var sk = key(A.stem, B.stem), bk = key(A.branch, B.branch);
      var sc = A.han[0] + B.han[0], bc = A.han[1] + B.han[1];
      if (STEM_HAP[sk]) add('천간합', an + '간', bn + '간', sc, '→ ' + STEM_HAP[sk]);
      if (STEM_CHUNG[sk]) add('천간충', an + '간', bn + '간', sc);
      if (bk in YUKHAP) add('육합', an + '지', bn + '지', bc, YUKHAP[bk] ? '→ ' + YUKHAP[bk] : '');
      if (CHUNG[bk]) add('충', an + '지', bn + '지', bc);
      if (HYEONG[bk]) add('형', an + '지', bn + '지', bc);
      if (A.branch === B.branch && JAHYEONG[A.branch]) add('자형', an + '지', bn + '지', bc);
      if (PA[bk]) add('파', an + '지', bn + '지', bc);
      if (HAE[bk]) add('해', an + '지', bn + '지', bc);
      if (WONJIN[bk]) add('원진', an + '지', bn + '지', bc);
      if (GWIMUN[bk]) add('귀문', an + '지', bn + '지', bc);
    }
    // 삼합·반합·방합 (지지 전체에서)
    var br = have.map(function (p) { return { b: r.pillars[p[0]].branch, n: p[1] + '지', c: r.pillars[p[0]].han[1] }; });
    function find(b) { return br.filter(function (x) { return x.b === b; }); }
    SAMHAP.forEach(function (g) {
      var f = g.b.map(find);
      if (f[0].length && f[1].length && f[2].length) {
        out.push({ type: '삼합', where: [f[0][0].n, f[1][0].n, f[2][0].n].join('·'), chars: f[0][0].c + f[1][0].c + f[2][0].c, extra: '→ ' + g.el, mean: MEAN['삼합'] });
      } else if (f[1].length && (f[0].length || f[2].length)) {
        var o = f[0].length ? f[0][0] : f[2][0];
        out.push({ type: '반합', where: f[1][0].n + '·' + o.n, chars: f[1][0].c + o.c, extra: '→ ' + g.el, mean: MEAN['반합'] });
      }
    });
    BANGHAP.forEach(function (g) {
      var f = g.b.map(find);
      if (f[0].length && f[1].length && f[2].length) out.push({ type: '방합', where: [f[0][0].n, f[1][0].n, f[2][0].n].join('·'), chars: f[0][0].c + f[1][0].c + f[2][0].c, extra: '→ ' + g.el, mean: MEAN['방합'] });
    });
    return out;
  }

  // ── 신살 (나무위키 사주팔자/신살 표)
  var CHEONEUL = [[1, 7], [0, 8], [11, 9], [11, 9], [1, 7], [0, 8], [1, 7], [6, 2], [5, 3], [5, 3]]; // 일간별 천을귀인 지지
  var MUNCHANG = [5, 6, 8, 9, 8, 9, 11, 0, 2, 3];
  var YANGIN = { 0: 3, 2: 6, 4: 6, 6: 9, 8: 0 }; // 양간만
  // 삼합 그룹(지지 → 그룹 번호): 0 인오술, 1 신자진, 2 사유축, 3 해묘미
  var GROUP = { 2: 0, 6: 0, 10: 0, 8: 1, 0: 1, 4: 1, 5: 2, 9: 2, 1: 2, 11: 3, 3: 3, 7: 3 };
  var DOHWA = [3, 9, 6, 0], YEOKMA = [8, 2, 11, 5], HWAGAE = [10, 4, 1, 7];
  var BAEKHO = ['甲辰', '乙未', '丙戌', '丁丑', '戊辰', '壬戌', '癸丑'];
  var GOEGANG = ['戊戌', '庚辰', '庚戌', '壬辰'];

  var SINSAL_MEAN = {
    '천을귀인': '어려울 때 도와주는 사람이 나타나는 기운이에요. 가장 좋은 길신으로 꼽혀요.',
    '문창귀인': '배우고 쓰는 힘, 공부·시험과 인연이 좋은 기운이에요.',
    '양인': '쉽게 꺾이지 않는 의지와 생존력이에요. 고집이 세게 나올 땐 한 박자 쉬어 가면 좋아요.',
    '도화': '사람을 끄는 매력과 인기의 기운이에요.',
    '역마': '이동·여행·해외·변화와 인연이 깊은 기운이에요.',
    '화개': '예술·학문·종교처럼 깊이 파고드는 기운이에요. 혼자만의 시간이 힘이 돼요.',
    '백호': '강한 집중력과 전문성의 기운이에요. 전통에선 다치는 일을 조심하라고 해요.',
    '괴강': '총명하고 카리스마가 강한 기운이에요. 극과 극으로 흐르지 않게 균형을 챙기면 좋아요.',
    '공망': '그 자리 기운이 비어 힘이 약해진다고 봐요. 좋은 일도 나쁜 일도 덜 세게 와요.',
    '현침': '예민하고 날카로운 감각이에요. 의료·IT·글처럼 섬세한 일과 잘 맞는다고 봐요.'
  };

  function sinsal(r) {
    var P = r.pillars, ds = P.day.stem, out = [];
    var have = POS.filter(function (p) { return P[p[0]]; });
    function add(name, where) { out.push({ name: name, where: where, mean: SINSAL_MEAN[name] }); }
    function branchesMatching(test, skip) {
      return have.filter(function (p) { return p[0] !== skip && test(P[p[0]].branch); }).map(function (p) { return p[1] + '지 ' + P[p[0]].han[1]; });
    }
    var w;
    w = branchesMatching(function (b) { return CHEONEUL[ds].indexOf(b) >= 0; }); if (w.length) add('천을귀인', w);
    w = branchesMatching(function (b) { return b === MUNCHANG[ds]; }); if (w.length) add('문창귀인', w);
    if (ds in YANGIN) { w = branchesMatching(function (b) { return b === YANGIN[ds]; }); if (w.length) add('양인', w); }
    // 도화·역마·화개: 일지·연지 삼합 기준, 기준 자리 자신은 빼고 봄
    [['도화', DOHWA], ['역마', YEOKMA], ['화개', HWAGAE]].forEach(function (s) {
      var hit = [], seen = [];
      [['day', '일지'], ['year', '년지']].forEach(function (base) {
        var target = s[1][GROUP[P[base[0]].branch]];
        branchesMatching(function (b) { return b === target; }, base[0]).forEach(function (x) {
          if (seen.indexOf(x) < 0) { seen.push(x); hit.push(x + ' (' + base[1] + ' 기준)'); }
        });
      });
      if (hit.length) add(s[0], hit);
    });
    if (BAEKHO.indexOf(P.day.han) >= 0) add('백호', ['일주 ' + P.day.han]);
    if (GOEGANG.indexOf(P.day.han) >= 0) add('괴강', ['일주 ' + P.day.han]);
    // 공망: 일주가 속한 순(旬)에서 빠진 두 지지
    var start = P.day.idx - P.day.idx % 10, empty = [(start + 10) % 12, (start + 11) % 12];
    w = branchesMatching(function (b) { return empty.indexOf(b) >= 0; }, 'day');
    var gong = { branches: empty.map(function (b) { return E.BRANCHES[b]; }).join(''), hits: w };
    if (w.length) add('공망', w);
    // 현침: 천간 甲·辛 + 지지 卯·午·未·申 이 3개 이상
    var n = 0;
    have.forEach(function (p) { if ([0, 7].indexOf(P[p[0]].stem) >= 0) n++; if ([3, 6, 7, 8].indexOf(P[p[0]].branch) >= 0) n++; });
    if (n >= 3) add('현침', ['글자 ' + n + '개']);
    return { list: out, gongmang: gong };
  }

  // 두 글자 짝 하나만 볼 때 (오늘의 일진·세운 등). 결과: [{type, extra}]
  function stemPair(a, b) {
    var k = key(a, b), o = [];
    if (STEM_HAP[k]) o.push({ type: '천간합', extra: '→ ' + STEM_HAP[k] });
    if (STEM_CHUNG[k]) o.push({ type: '천간충', extra: '' });
    return o;
  }
  function branchPair(a, b) {
    var k = key(a, b), o = [];
    if (k in YUKHAP) o.push({ type: '육합', extra: YUKHAP[k] ? '→ ' + YUKHAP[k] : '' });
    SAMHAP.forEach(function (g) { // 반합: 가운데 글자 + 하나
      if ((a === g.b[1] || b === g.b[1]) && a !== b && g.b.indexOf(a) >= 0 && g.b.indexOf(b) >= 0) o.push({ type: '반합', extra: '→ ' + g.el });
    });
    if (CHUNG[k]) o.push({ type: '충', extra: '' });
    if (HYEONG[k]) o.push({ type: '형', extra: '' });
    if (a === b && JAHYEONG[a]) o.push({ type: '자형', extra: '' });
    if (PA[k]) o.push({ type: '파', extra: '' });
    if (HAE[k]) o.push({ type: '해', extra: '' });
    if (WONJIN[k]) o.push({ type: '원진', extra: '' });
    if (GWIMUN[k]) o.push({ type: '귀문', extra: '' });
    return o;
  }

  root.SajuRelations = { relations: relations, sinsal: sinsal, stemPair: stemPair, branchPair: branchPair, MEAN: MEAN, SINSAL_MEAN: SINSAL_MEAN };
})(typeof window !== 'undefined' ? window : this);
