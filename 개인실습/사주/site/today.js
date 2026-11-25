/*
 * 오늘의 일진 + 올해(세운)·이달(월운) — 내 사주와 비교
 * 근거 (나무위키 사주팔자, 2026-11-25 원문 확인):
 *  - "일간은 운의 길흉을 판단하는 기준" (§4 일주) → 그날 천간을 내 일간 기준 십성으로 봄
 *  - "대운과 세운에서 없는 육친이 오면 그 시기에는 얻을 수 있다" (§5.5 육친) → 내 사주에 없는 묶음이 오면 따로 알려 줌
 *  - 파 설명 "일진에서 만나면 진행 중이던 일이 … 차질" (§5.4.2.4) → 그날 지지와 내 지지의 합·충·형·파 등을 봄
 *  - 세운 = 그해 년주 (§4.6)
 * 날짜 기준: 한국 표준시 달력 날짜(일진), 입춘·절입 시각(세운·월운). 경도 보정은 하지 않음(달력의 날 자체를 보는 것이라서).
 * 문장은 03 §1 십성 키워드로 우리가 쓴 것 [관점]
 */
(function (root) {
  'use strict';
  var E = root.SajuEngine, R = root.SajuRelations;

  var DAY_GROUP = {
    '비겁': '내 주관과 추진력이 커지는 날이에요. 혼자 밀고 가기보다 같이하는 사람과 몫을 나누면 더 잘 풀려요.',
    '식상': '말·글·만들기로 드러내기 좋은 날이에요. 미뤄 둔 아이디어를 꺼내 보세요.',
    '재성': '현실 감각이 살아나는 날이에요. 돈 정리, 일의 결과 챙기기에 좋아요.',
    '관성': '맡은 일과 약속, 규칙이 중요해지는 날이에요. 기본을 지키면 인정받기 쉬워요.',
    '인성': '배우고 도움받기 좋은 날이에요. 읽고, 묻고, 정리하는 시간을 가져 보세요.'
  };
  // 십성 10개별 하루 문장 (03 §1 키워드로 우리가 쓴 것 [관점]) — 묶음 문장보다 구체적으로
  var DAY10 = {
    '비견': '동료·자신감이 커지는 날이에요. 혼자 미뤄 둔 일을 밀어붙이거나, 같이 하는 사람과 역할을 나눠 보기 좋아요.',
    '겁재': '승부욕이 올라오는 날이에요. 경쟁이 붙는 일엔 힘이 나요. 다만 말다툼으로 번지지 않게 한 박자 쉬어 가세요.',
    '식신': '표현·여유의 날이에요. 맛있는 걸 먹거나 취미·만들기처럼 즐기면서 하는 일이 잘 풀려요.',
    '상관': '재치·말솜씨가 살아나는 날이에요. 발표·글·아이디어 회의에 좋아요. 규칙이나 윗사람 앞에서는 말의 온도를 한 번 챙기세요.',
    '편재': '사업 감각이 살아나는 날이에요. 새 기회·부업·거래를 살펴보기 좋고, 큰돈은 하루 더 생각하고 정하세요.',
    '정재': '성실·검소의 날이에요. 가계부 정리, 고정 지출 점검, 맡은 일 마무리처럼 차곡차곡 쌓는 일에 좋아요.',
    '편관': '규율·압박이 느껴지는 날이에요. 갑자기 일이 몰려도 버티는 힘이 있으니, 우선순위부터 정해 두세요.',
    '정관': '질서·명예의 날이에요. 약속·서류·공식적인 일을 처리하기 좋고, 기본을 지키면 인정받기 쉬워요.',
    '편인': '직관이 날카로운 날이에요. 새로운 분야를 찾아보거나 혼자 생각을 정리하기 좋아요.',
    '정인': '배움·보살핌의 날이에요. 책·강의·자격증 공부, 도움 요청하기처럼 채워 넣는 일에 좋아요.'
  };
  var GROUP_OF = { '비견': '비겁', '겁재': '비겁', '식신': '식상', '상관': '식상', '편재': '재성', '정재': '재성', '편관': '관성', '정관': '관성', '편인': '인성', '정인': '인성' };
  var SIP_KW = { '비견': '동료·자신감', '겁재': '경쟁·승부욕', '식신': '표현·여유', '상관': '재치·말솜씨', '편재': '활동적인 돈·사업 감각', '정재': '안정 수입·성실', '편관': '압박·규율', '정관': '질서·명예', '편인': '직관·남다른 생각', '정인': '배움·보살핌' };
  var POS = [['year', '년지'], ['month', '월지'], ['day', '일지'], ['hour', '시지']];

  // 내 사주에 이미 있는 십성 묶음 (천간 3개 + 지지 본기 4개)
  function myGroups(r) {
    var g = {};
    ['year', 'month', 'day', 'hour'].forEach(function (k) {
      var d = r.detail[k]; if (!d) return;
      if (k !== 'day') g[GROUP_OF[d.stemSip]] = 1;
      g[GROUP_OF[d.branchSip]] = 1;
    });
    return g;
  }

  // 간지 하나(gz)를 내 사주와 비교
  function compare(r, gz) {
    var ds = r.pillars.day.stem;
    var sip = E.sipseong(ds, gz.stem);
    var bSip = E.sipseong(ds, E.HIDDEN[gz.branch][E.HIDDEN[gz.branch].length - 1][0]); // 지지 본기(월률분야 마지막 칸)
    var rel = [];
    var st = R.stemPair(ds, gz.stem).map(function (x) { return { with: '일간 ' + E.STEMS[ds], chars: gz.han[0] + E.STEMS[ds], type: x.type, extra: x.extra }; });
    rel = rel.concat(st);
    var seen = {};
    POS.forEach(function (p) {
      var mine = r.pillars[p[0]]; if (!mine) return;
      R.branchPair(gz.branch, mine.branch).forEach(function (x) {
        var k = x.type + mine.branch;
        if (seen[k]) { seen[k].with += '·' + p[1]; return; }
        seen[k] = { with: p[1], chars: gz.han[1] + mine.han[1], type: x.type, extra: x.extra };
        rel.push(seen[k]);
      });
    });
    var g = GROUP_OF[sip];
    return { gz: gz, sip: sip, bSip: bSip, group: g, isNew: !myGroups(r)[g], rel: rel };
  }

  // ymd: {y,m,d} (한국 달력 날짜), nowMs: 세운·월운 기준 순간
  function analyze(r, ymd, nowMs) {
    var dayR = E.calculate({ year: ymd.y, month: ymd.m, day: ymd.d, hour: 12, minute: 0, gender: 'M', longitudeCorrection: false });
    var k = new Date((nowMs || Date.now()) + 9 * 3600000); // 지금 한국 시각
    var nowR = E.calculate({ year: k.getUTCFullYear(), month: k.getUTCMonth() + 1, day: k.getUTCDate(), hour: k.getUTCHours(), minute: k.getUTCMinutes(), gender: 'M', longitudeCorrection: false });
    var day = compare(r, dayR.pillars.day);
    return {
      day: day,
      dayText: DAY10[day.sip],
      dayEl: E.ELEMENTS[E.STEM_EL[day.gz.stem]],
      kw: SIP_KW[day.sip],
      year: compare(r, nowR.pillars.year),
      month: compare(r, nowR.pillars.month)
    };
  }

  root.SajuToday = { analyze: analyze, compare: compare, DAY_GROUP: DAY_GROUP, DAY10: DAY10, SIP_KW: SIP_KW };
})(typeof window !== 'undefined' ? window : this);
