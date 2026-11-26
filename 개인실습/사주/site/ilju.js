/*
 * 일주론 60 + 12신살 (2026-11-26 사용자 요청: "12신살, 일주론 60개")
 * 근거:
 *  - 12신살 표·순서(겁살→재살→천살→지살→년살→월살→망신→장성→반안→역마→육해→화개), 삼합 기준:
 *    03 §5 표 = 정해 만세력 강의 문서(doc.8-codes.com/docs/lecture/19) = 다음 카페 스크랩 표(m.cafe.daum.net/kang2duk/7BQZ/62)
 *    세 표가 48칸 모두 일치. 도화(년살)·역마·화개 칸은 나무위키 사주팔자/신살 표와도 일치.
 *    기준: 년지 또는 일지(카페 표 제목), 요즘은 일지 기준이 많음(정해 만세력 문서) → 둘 다 보여 줌.
 *    역술원 연락처가 본문에 있는 카페 글(2040/MsI/61005)은 광고로 보고 뺌.
 *  - 12신살 뜻: 위 두 출처의 키워드를 쉬운 말로, 장점·대처 먼저 [관점]
 *  - 일주론: 책·학파마다 풀이가 달라 원문 하나를 옮기지 않음(03 §8).
 *    대신 확인된 재료를 조합 — 일간 성향(interpret ILGAN), 일지 십성(03 §1), 12운성(03 §2), 백호·괴강(03 §5), 공망(03 §5), 궁성론(03 §7)
 *  - 12운성 단계 뜻: 03 §2(목욕·제왕·쇠·절) + 단계 이름이 사람의 한살이 비유라는 점으로 우리가 쓴 문장 [관점]
 */
(function (root) {
  'use strict';
  var E = root.SajuEngine, I = root.SajuInterpret;

  var UN12 = {
    '장생': '막 태어난 아기처럼 새로 시작하는 힘이 있는 단계예요. 배우고 자라는 속도가 빨라요.',
    '목욕': '태어나 처음 씻기는 단계예요. 새 환경을 탐색하고 이것저것 해 보고 싶은 마음이 커요.',
    '관대': '어른 옷을 입고 사회에 나서는 단계예요. 의욕과 자존심이 높고 앞으로 나서려 해요.',
    '건록': '내 힘으로 녹봉(월급)을 받는 단계예요. 자립심이 강하고 스스로 일어서는 힘이 좋아요.',
    '제왕': '힘이 가장 꽉 찬 절정 단계예요. 주도권을 쥐고 앞에서 이끄는 힘이 커요.',
    '쇠': '정점을 지나 노련해진 단계예요. 경험에서 나오는 침착함과 판단력이 있어요.',
    '병': '힘을 아끼며 돌아보는 단계예요. 섬세하고 남의 아픔을 잘 알아채요.',
    '사': '움직임을 멈추고 생각이 깊어지는 단계예요. 한 가지를 오래 파고드는 힘이 있어요.',
    '묘': '창고에 거두어 저장하는 단계예요. 모으고 지키고 정리하는 힘이 좋아요.',
    '절': '이전 것이 끊기고 새것을 기다리는 단계예요. 기운은 약하지만 그만큼 변화에 열려 있어요.',
    '태': '새 생명이 생기는 단계예요. 가능성과 상상력이 크고, 아직 모양을 갖춰 가는 중이에요.',
    '양': '엄마 품에서 길러지는 단계예요. 보살핌을 잘 받고, 차분히 준비해서 때를 기다려요.'
  };

  // 12신살 — 순서와 표 (위 출처). 삼합 묶음: 0 인오술, 1 신자진, 2 사유축, 3 해묘미
  var SIN12 = ['겁살', '재살', '천살', '지살', '년살', '월살', '망신', '장성', '반안', '역마', '육해', '화개'];
  var JISAL = [2, 8, 5, 11]; // 각 묶음의 지살(생지): 寅 申 巳 亥
  var SAMHAP = { 2: 0, 6: 0, 10: 0, 8: 1, 0: 1, 4: 1, 5: 2, 9: 2, 1: 2, 11: 3, 3: 3, 7: 3 };
  var GROUP_NAME = ['인오술', '신자진', '사유축', '해묘미'];
  // 지살 = 생지, 거기서 지지 순서대로 년살·월살…화개, 다음 겁살·재살·천살 (표와 같은 규칙)
  function sin12(baseBranch, target) {
    var g = SAMHAP[baseBranch];
    var k = ((target - JISAL[g]) % 12 + 12) % 12; // 0 = 지살
    return SIN12[(k + 3) % 12];
  }
  var SIN12_MEAN = {
    '겁살': { tag: '조심', easy: '전통에선 남에게 빼앗기거나 손해 보기 쉽다고 본 자리예요. 보증·큰돈·새 일을 벌일 때 한 번 더 확인하는 습관으로 쓰면 돼요.' },
    '재살': { tag: '조심', easy: '눈치와 판단이 빨라지는 자리예요. 전통에선 바깥일(계약·다툼)에 얽히기 쉽다고 봐서, 서류는 꼼꼼히 보는 게 좋아요.' },
    '천살': { tag: '조심', easy: '내 힘으로 어쩔 수 없는 일을 만나기 쉽다고 본 자리예요. 여유 자금·대비책을 두고, 베푸는 마음이 덜어 준다고 해요.' },
    '지살': { tag: '움직임', easy: '움직임과 변화의 자리예요. 이사·전근처럼 상황에 따라 자리를 옮기는 일이 생기기 쉬워요.' },
    '년살': { tag: '매력', easy: '도화와 같은 자리예요. 사교성과 인기가 좋아요. 이성 문제로 말이 나지 않게만 챙기면 돼요.' },
    '월살': { tag: '쉼', easy: '기운이 잠시 마르는 자리예요. 새 일을 크게 벌이기보다 하던 일을 다지는 게 잘 맞아요.' },
    '망신': { tag: '조심', easy: '전통에선 실수가 드러나기 쉽다고 본 자리예요. 급한 결정과 과한 자신감만 조심하면 돼요.' },
    '장성': { tag: '힘', easy: '장군처럼 중심을 잡는 자리예요. 전문성과 권위가 생기기 쉬워요. 자만만 경계하면 좋아요.' },
    '반안': { tag: '결실', easy: '말 안장에 올라앉은 모양이에요. 노력 뒤에 안정과 결실, 승진처럼 자리가 올라가는 기운으로 봐요.' },
    '역마': { tag: '움직임', easy: '스스로 움직이는 이동의 자리예요. 여행·출장·해외처럼 활동 범위가 넓어지기 쉬워요.' },
    '육해': { tag: '쉼', easy: '몸과 마음이 지치기 쉽다고 본 자리예요. 무리하지 말고 쉬는 시간을 챙기라는 신호로 읽어요.' },
    '화개': { tag: '깊이', easy: '예술·학문·종교처럼 안으로 깊이 파고드는 자리예요. 혼자만의 시간이 힘이 돼요.' }
  };

  var POS = [['hour', '시지'], ['day', '일지'], ['month', '월지'], ['year', '년지']];
  // 내 사주 12신살: 일지 기준·년지 기준 두 가지 (네 지지 모두 표시)
  function sinsal12(r) {
    var P = r.pillars;
    var bases = [['day', '일지'], ['year', '년지']];
    var rows = POS.filter(function (p) { return P[p[0]]; }).map(function (p) {
      var b = P[p[0]].branch;
      return { pos: p[1], han: P[p[0]].han[1], ko: E.BRANCHES_KO[b], byDay: sin12(P.day.branch, b), byYear: sin12(P.year.branch, b) };
    });
    var names = [];
    rows.forEach(function (x) { [x.byDay, x.byYear].forEach(function (n) { if (names.indexOf(n) < 0) names.push(n); }); });
    names.sort(function (a, b) { return SIN12.indexOf(a) - SIN12.indexOf(b); });
    return {
      rows: rows,
      names: names,
      dayGroup: GROUP_NAME[SAMHAP[P.day.branch]],
      yearGroup: GROUP_NAME[SAMHAP[P.year.branch]],
      sameGroup: SAMHAP[P.day.branch] === SAMHAP[P.year.branch],
      bases: bases
    };
  }

  // 일주 60 — 확인된 재료로 조합한 풀이
  var BAEKHO = ['甲辰', '乙未', '丙戌', '丁丑', '戊辰', '壬戌', '癸丑'];
  var GOEGANG = ['戊戌', '庚辰', '庚戌', '壬辰'];
  var COLOR = ['푸른', '붉은', '노란', '하얀', '검은'];
  var ANIMAL = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'];
  var GROUP_EASY = { '비겁': '나와 같은 편', '식상': '내가 표현하는 힘', '재성': '내가 다루는 현실', '관성': '나를 다잡는 규칙', '인성': '나를 돕는 힘' };
  var SEAT = {
    '비겁': '자기 발밑에 같은 기운이 받쳐 주는 모양이라, 내 생각이 뚜렷하고 혼자서도 버티는 힘이 좋아요. 가까운 사이에선 친구 같은 대등한 관계를 편하게 느껴요.',
    '식상': '발밑에서 표현하는 기운이 올라오는 모양이라, 집이나 가까운 사이에서 말·손재주·챙김으로 마음을 드러내요. 하고 싶은 말이 많은 편이라 표현할 곳이 있으면 좋아요.',
    '재성': '발밑에 현실 감각이 깔린 모양이라, 생활을 꾸리고 실속을 챙기는 힘이 좋아요. 가까운 사이에서도 구체적으로 챙겨 주는 방식으로 마음을 써요.',
    '관성': '발밑에 나를 다잡는 기운이 있는 모양이라, 책임감과 절제가 몸에 배어 있어요. 가까운 사이에서도 약속과 도리를 중요하게 여겨요. 스스로에게 너무 엄격하지 않게 쉬어 가세요.',
    '인성': '발밑에서 나를 돕는 기운이 받쳐 주는 모양이라, 생각이 깊고 배우는 힘이 좋아요. 가까운 사람에게 기대고 기댈 곳이 되어 주는 관계를 편하게 느껴요.'
  };
  function iga(w) { var x = w.charCodeAt(w.length - 1) - 0xAC00; return w + (x >= 0 && x < 11172 && x % 28 ? '이' : '가'); }
  function groupOf(sip) {
    for (var g in I.GROUP) if (I.GROUP[g].members.indexOf(sip) >= 0) return g;
    return '';
  }
  function ilju(stem, branch) {
    var gz = (function () { for (var i = 0; i < 60; i++) if (i % 10 === stem && i % 12 === branch) return E.ganzhi(i); })();
    var hid = E.HIDDEN[branch], main = hid[hid.length - 1][0];
    var sip = E.sipseong(stem, main), g = groupOf(sip), un = E.unseong(stem, branch);
    var start = gz.idx - gz.idx % 10, empty = [(start + 10) % 12, (start + 11) % 12];
    var il = I.ILGAN[stem];
    var special = [];
    if (BAEKHO.indexOf(gz.han) >= 0) special.push({ name: '백호', mean: '이 일주 자체가 백호예요. 강한 집중력과 전문성으로 읽어요(전통에선 다치는 일을 조심하라고 해요).' });
    if (GOEGANG.indexOf(gz.han) >= 0) special.push({ name: '괴강', mean: '이 일주 자체가 괴강이에요. 총명함과 카리스마가 강하다고 봐요. 극단으로 흐르지 않게 균형을 챙기면 좋아요.' });
    return {
      no: gz.idx + 1, gz: gz,
      nick: COLOR[E.STEM_EL[stem]] + ' ' + ANIMAL[branch],
      el: E.ELEMENTS[E.STEM_EL[stem]], bel: E.ELEMENTS[E.BRANCH_EL[branch]],
      img: il.img, sip: sip, group: g, un: un,
      gongmang: empty.map(function (b) { return E.BRANCHES[b]; }).join(''),
      hidden: hid.map(function (x) { return E.STEMS[x[0]]; }).join(''),
      special: special,
      lines: [
        '<b>나(일간 ' + E.STEMS_KO[stem] + E.STEMS[stem] + ')</b> — ' + il.img + ' 같은 사람이에요. ' + il.strong,
        '<b>발밑·배우자 자리(일지 ' + E.BRANCHES_KO[branch] + E.BRANCHES[branch] + ')</b> — ' + sip + '(' + GROUP_EASY[g] + ')' + (iga(sip).slice(-1) === '이' ? '이' : '가') + ' 앉아 있어요. ' + SEAT[g],
        '<b>12운성 ' + un + '</b> — ' + UN12[un],
        '<b>일·공부</b> — ' + il.work,
        '<b>사람 사이</b> — ' + il.rel
      ]
    };
  }

  root.SajuIlju = { ilju: ilju, sinsal12: sinsal12, sin12: sin12, SIN12: SIN12, SIN12_MEAN: SIN12_MEAN, UN12: UN12, GROUP_NAME: GROUP_NAME };
})(typeof window !== 'undefined' ? window : this);
