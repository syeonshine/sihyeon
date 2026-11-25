/*
 * 운의 흐름 — 일주 별명, 세운(10년), 신년운세(한 해 + 12달 월운), 일진 달력
 * 2026-11-25 무료 사주 사이트 비교(포스텔러 만세력·척척사주, 04 파일 참고)에서 우리에게 없던 기능을 채움.
 * 근거:
 *  - 일주 별명 = 일간 오행의 오방색 + 일지의 띠 (01 §3 오방색, 01 §5 띠). 포스텔러가 "황금 말"처럼 쓰는 방식을 우리 출처 색으로 [관점]
 *  - 세운 = 그해 년주 (나무위키 사주팔자 §4.6), 해는 입춘에 바뀜(02 §1)
 *  - 월운 = 그달 월주, 달은 절(節) 시각에 바뀜(02 §2) → 각 달 15일 정오 월주를 엔진으로 계산(절입은 매달 4~8일이라 15일은 항상 그달 안)
 *  - 운에서 없는 육친이 오면 얻는다 (나무위키 §5.5) → 내 사주에 없는 십성 묶음 표시
 *  - 12운성 = 일간 기준 표 (03 §2)
 * 한 해 문장(YEAR10)은 03 §1 십성 키워드로 우리가 쓴 것 [관점]. "무슨 일이 생긴다" 같은 예언은 쓰지 않음.
 */
(function (root) {
  'use strict';
  var E = root.SajuEngine, T = root.SajuToday, R = root.SajuRelations;

  var COLOR = ['푸른', '붉은', '노란', '하얀', '검은']; // 목화토금수 오방색 (01 §3)
  var ANIMAL = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지']; // 01 §5
  var JIE = ['입춘', '경칩', '청명', '입하', '망종', '소서', '입추', '백로', '한로', '입동', '대설', '소한']; // 寅월~丑월 시작 절기 (01 §5)

  function iljuName(r) {
    var p = r.pillars.day;
    return COLOR[E.STEM_EL[p.stem]] + ' ' + ANIMAL[p.branch];
  }

  var YEAR10 = {
    '비견': '나와 같은 기운이 들어오는 해예요. 독립·내 일에 힘이 실리고, 함께할 동료를 만나기 쉬워요. 혼자 다 짊어지지 않게 역할을 나누세요.',
    '겁재': '경쟁·승부욕이 커지는 해예요. 도전하고 겨루는 일에 추진력이 붙어요. 큰 결정은 혼자 밀어붙이기보다 확인을 한 번 더 거치세요.',
    '식신': '표현력·재능이 피어나는 해예요. 만들고 보여 주는 일, 취미가 일이 되는 흐름을 만들기 좋아요. 여유를 즐기되 꾸준함을 챙기세요.',
    '상관': '재치·말솜씨와 틀 깨기의 해예요. 새 방식·새 분야에 도전하기 좋아요. 규칙·윗사람과 부딪치지 않게 말의 온도를 챙기세요.',
    '편재': '활동적인 재물·사업 감각이 살아나는 해예요. 새 기회와 넓은 활동 무대를 만나기 쉬워요. 크게 움직이는 만큼 계획표를 같이 세우세요.',
    '정재': '안정 수입·성실의 해예요. 꾸준히 모으고 관리하는 일에 결과가 보이기 쉬워요. 작은 습관(저축·기록)이 1년 뒤 큰 차이를 만들어요.',
    '편관': '압박·규율이 커지는 해예요. 책임이 늘고 시험대에 서는 일이 생기기 쉬워요. 버티는 힘이 커지는 해이니 몸과 쉼을 먼저 챙기세요.',
    '정관': '질서·명예의 해예요. 안정된 자리·인정과 인연이 닿기 쉬워요. 기본과 약속을 지키는 만큼 신뢰가 쌓여요.',
    '편인': '직관·남다른 지식의 해예요. 새 분야 공부, 혼자 깊이 파는 일에 좋아요. 생각이 많아질 땐 기록으로 정리해 보세요.',
    '정인': '배움·보살핌·지원의 해예요. 공부·자격과 인연이 좋고, 도와주는 사람을 만나기 쉬워요. 받은 도움을 실행으로 이어 보세요.'
  };

  function yearGz(y) { return E.ganzhi(y - 4); } // 사주 해(입춘 기준)의 년주

  // 한 간지를 내 사주와 비교 + 12운성
  function look(r, gz) {
    var c = T.compare(r, gz);
    c.un = E.unseong(r.pillars.day.stem, gz.branch);
    return c;
  }

  // 세운: from년부터 n년
  function seun(r, from, n) {
    var out = [];
    for (var i = 0; i < n; i++) { var y = from + i; var c = look(r, yearGz(y)); c.year = y; out.push(c); }
    return out;
  }

  // 대운 각 칸에 십성·12운성
  function daewoon(r, nowMs) {
    var YEAR = 365.2422 * 86400000, now = nowMs || Date.now();
    return r.daewoon.list.map(function (d, i) {
      var c = look(r, d.gz);
      c.age = d.age;
      c.fromYear = new Date(r.birthUtc + (r.daewoon.exact + 10 * i) * YEAR).getUTCFullYear();
      var start = r.birthUtc + (r.daewoon.exact + 10 * i) * YEAR;
      c.current = start <= now && now < start + 10 * YEAR;
      return c;
    });
  }

  // 월운: y년(입춘~다음 해 소한 무렵) 12달
  function wolun(r, y) {
    var out = [];
    for (var k = 0; k < 12; k++) {
      var m = 2 + k, yy = y; if (m > 12) { m -= 12; yy = y + 1; }
      var gz = E.calculate({ year: yy, month: m, day: 15, hour: 12, minute: 0, gender: 'M', longitudeCorrection: false }).pillars.month;
      var c = look(r, gz);
      c.label = (m) + '월';
      c.jie = JIE[k];
      c.solarYear = yy; c.solarMonth = m;
      out.push(c);
    }
    return out;
  }

  // 신년운세: 한 해 + 12달
  function yearReport(r, y) {
    var c = look(r, yearGz(y));
    c.year = y;
    c.text = YEAR10[c.sip];
    c.months = wolun(r, y);
    return c;
  }

  // 일진 달력: 양력 y년 m월
  function calendar(r, y, m) {
    var last = new Date(Date.UTC(y, m, 0)).getUTCDate();
    var first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
    var days = [];
    for (var d = 1; d <= last; d++) {
      var gz = E.calculate({ year: y, month: m, day: d, hour: 12, minute: 0, gender: 'M', longitudeCorrection: false }).pillars.day;
      var c = look(r, gz);
      c.d = d;
      // 달력 칸에 표시할 짝: 내 일간과 천간합·충, 내 일지와 육합·충·원진
      c.marks = c.rel.filter(function (x) {
        return (x.with.indexOf('일간') === 0 && (x.type === '천간합' || x.type === '천간충')) ||
               (x.with.split('·').indexOf('일지') >= 0 && ['육합', '충', '원진'].indexOf(x.type) >= 0);
      }).map(function (x) { return x.type; });
      days.push(c);
    }
    return { y: y, m: m, firstDow: first, days: days };
  }

  // 지금 대운·세운 요약 (리포트 표지용)
  function summary(r, nowMs) {
    var dw = daewoon(r, nowMs).filter(function (x) { return x.current; })[0] || null;
    return { name: iljuName(r), dw: dw };
  }

  root.SajuFlow = { iljuName: iljuName, yearGz: yearGz, look: look, seun: seun, daewoon: daewoon, wolun: wolun,
    yearReport: yearReport, calendar: calendar, summary: summary, YEAR10: YEAR10, JIE: JIE };
})(typeof window !== 'undefined' ? window : this);
