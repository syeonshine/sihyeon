/*
 * 사주 만세력 계산 엔진 (한국 기준)
 * - 절기 "시각"만 lunar-javascript(6tail, MIT)에서 가져오고, 나머지는 직접 계산.
 *   라이브러리 절기 시각은 베이징 시간(UTC+8) → UTC로 바꿔서 비교. (02 파일 6번)
 * - 모든 비교는 "절대 시각(UTC ms)"으로 해서 표준시 변경기·썸머타임이 섞여도 안 틀리게.
 * - 규칙 출처는 ../02-만세력-계산법.md, ../03-해석-이론.md 참고.
 */
(function (global) {
  'use strict';

  var STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  var STEMS_KO = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'];
  var BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var BRANCHES_KO = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
  var ANIMALS = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'];
  var ELEMENTS = ['목', '화', '토', '금', '수'];
  // 천간 오행: 甲乙목 丙丁화 戊己토 庚辛금 壬癸수 / 음양: 짝수 인덱스 = 양 (01 파일 4번)
  var STEM_EL = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4];
  // 지지 오행 (01 파일 5번): 子수 丑토 寅목 卯목 辰토 巳화 午화 未토 申금 酉금 戌토 亥수
  var BRANCH_EL = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];

  // 지장간 — 월률분야 (03 파일 3-A). [천간 인덱스, 일수], 마지막이 정기(본기)
  var HIDDEN = [
    [[8, 10], [9, 20]],            // 子 壬 癸
    [[9, 9], [7, 3], [5, 18]],     // 丑 癸 辛 己
    [[4, 7], [2, 7], [0, 16]],     // 寅 戊 丙 甲
    [[0, 10], [1, 20]],            // 卯 甲 乙
    [[1, 9], [9, 3], [4, 18]],     // 辰 乙 癸 戊
    [[4, 7], [6, 7], [2, 16]],     // 巳 戊 庚 丙
    [[2, 10], [5, 10], [3, 10]],   // 午 丙 己 丁 (丙9·丁11로 쓰는 곳도 있음)
    [[3, 9], [1, 3], [5, 18]],     // 未 丁 乙 己
    [[4, 7], [8, 7], [6, 16]],     // 申 戊 壬 庚
    [[6, 10], [7, 20]],            // 酉 庚 辛
    [[7, 9], [3, 3], [4, 18]],     // 戌 辛 丁 戊
    [[4, 7], [0, 7], [8, 16]]      // 亥 戊 甲 壬
  ];

  // 12운성 (03 파일 2번): 천간별 장생 지지, 양간 순행·음간 역행
  var UNSEONG = ['장생', '목욕', '관대', '건록', '제왕', '쇠', '병', '사', '묘', '절', '태', '양'];
  var JANGSAENG = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3]; // 甲亥 乙午 丙寅 丁酉 戊寅 己酉 庚巳 辛子 壬申 癸卯

  // 12절 → 시작하는 월지 (02 파일 2번). 라이브러리 표 이름(간체·대문자 둘 다)
  var JIE = {
    '小寒': 1, 'XIAO_HAN': 1, '立春': 2, 'LI_CHUN': 2, '惊蛰': 3, 'JING_ZHE': 3,
    '清明': 4, '立夏': 5, '芒种': 6, '小暑': 7, '立秋': 8, '白露': 9, '寒露': 10,
    '立冬': 11, '大雪': 0, 'DA_XUE': 0
  };
  var JIE_KO = ['대설', '소한', '입춘', '경칩', '청명', '입하', '망종', '소서', '입추', '백로', '한로', '입동'];

  // 출생 도시 경도 (동경, 도). 시청 위치 기준 대략값 [일반 지식]
  var CITIES = {
    '서울': 126.978, '인천': 126.705, '수원': 127.029, '춘천': 127.730, '강릉': 128.876,
    '청주': 127.489, '대전': 127.385, '전주': 127.148, '광주': 126.851, '목포': 126.392,
    '대구': 128.601, '포항': 129.343, '울산': 129.311, '부산': 129.075, '창원': 128.681,
    '제주': 126.531
  };

  // 썸머타임: [시작 벽시계, 끝 벽시계(썸머타임 시계 기준)] (02 파일 4-4, timeanddate)
  var DST = [
    ['1948-06-01 00:00', '1948-09-13 00:00'], ['1949-04-03 00:00', '1949-09-11 00:00'],
    ['1950-04-01 00:00', '1950-09-10 00:00'], ['1951-05-06 00:00', '1951-09-09 00:00'],
    ['1955-05-05 00:00', '1955-09-09 00:00'], ['1956-05-20 00:00', '1956-09-30 00:00'],
    ['1957-05-05 00:00', '1957-09-22 00:00'], ['1958-05-04 00:00', '1958-09-21 00:00'],
    ['1959-05-03 00:00', '1959-09-20 00:00'], ['1960-05-01 00:00', '1960-09-18 00:00'],
    ['1987-05-10 02:00', '1987-10-11 03:00'], ['1988-05-08 02:00', '1988-10-09 03:00']
  ];

  var MIN = 60000, DAY = 86400000;

  function wall(y, m, d, h, mi) { return Date.UTC(y, m - 1, d, h || 0, mi || 0); }
  function parseWall(s) {
    var p = s.split(/[- :]/).map(Number);
    return wall(p[0], p[1], p[2], p[3], p[4]);
  }
  var DST_MS = DST.map(function (p) { return [parseWall(p[0]), parseWall(p[1])]; });
  var STD830_START = wall(1954, 3, 21, 0, 0), STD830_END = wall(1961, 8, 10, 0, 0);
  var MIN_SUPPORTED = wall(1912, 1, 1, 0, 0);

  function mod(a, n) { return ((a % n) + n) % n; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /** 벽시계 시각의 한국 표준시 오프셋(분)과 썸머타임 여부 (02 파일 4-3·4-4) */
  function koreaOffset(wallMs) {
    var std = (wallMs >= STD830_START && wallMs < STD830_END) ? 510 : 540;
    var dst = DST_MS.some(function (p) { return wallMs >= p[0] && wallMs < p[1]; });
    return { std: std, dst: dst, total: std + (dst ? 60 : 0) };
  }

  /** UTC ms → 그 시점 한국 표준시 벽시계 문자열 */
  function fmtKorea(utcMs) {
    var guess = utcMs + 540 * MIN;
    var off = koreaOffset(guess);
    var d = new Date(utcMs + off.std * MIN);
    var s = d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()) + ' ' +
      pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes());
    return s + (off.std === 510 ? ' (당시 표준시 UTC+8:30)' : '');
  }

  // ---- 절기 (lunar-javascript) ----
  var jieCache = {};
  function jieListForYear(y) {
    if (jieCache[y]) return jieCache[y];
    var Solar = global.Solar;
    if (!Solar) throw new Error('lunar-javascript(Solar)가 로드되지 않았어');
    var table = Solar.fromYmd(y, 6, 1).getLunar().getJieQiTable();
    var out = [];
    Object.keys(table).forEach(function (name) {
      if (!(name in JIE)) return;
      var s = table[name];
      // 베이징 시간(UTC+8) → UTC
      var utc = Date.UTC(s.getYear(), s.getMonth() - 1, s.getDay(), s.getHour(), s.getMinute(), s.getSecond()) - 480 * MIN;
      out.push({ branch: JIE[name], utc: utc });
    });
    jieCache[y] = out;
    return out;
  }
  function jieAround(utcMs) {
    var y = new Date(utcMs).getUTCFullYear();
    var all = [], seen = {};
    [y - 1, y, y + 1].forEach(function (yy) {
      jieListForYear(yy).forEach(function (j) {
        var k = j.branch + '@' + Math.round(j.utc / DAY);
        if (!seen[k]) { seen[k] = 1; all.push(j); }
      });
    });
    all.sort(function (a, b) { return a.utc - b.utc; });
    for (var i = 0; i < all.length - 1; i++) {
      if (all[i].utc <= utcMs && utcMs < all[i + 1].utc) return { prev: all[i], next: all[i + 1] };
    }
    throw new Error('절기 범위를 찾지 못했어');
  }
  function lichunUtc(y) {
    var list = jieListForYear(y);
    for (var i = 0; i < list.length; i++) {
      if (list[i].branch === 2 && new Date(list[i].utc).getUTCFullYear() === y) return list[i].utc;
    }
    throw new Error(y + '년 입춘을 찾지 못했어');
  }

  // ---- 간지 도우미 ----
  function ganzhi(idx60) {
    var s = mod(idx60, 10), b = mod(idx60, 12);
    return { idx: mod(idx60, 60), stem: s, branch: b, han: STEMS[s] + BRANCHES[b], ko: STEMS_KO[s] + BRANCHES_KO[b] };
  }
  function fromStemBranch(s, b) {
    for (var i = 0; i < 60; i++) if (i % 10 === s && i % 12 === b) return ganzhi(i);
    throw new Error('없는 간지 조합');
  }
  /** 일간 기준 십성 (03 파일 1번) */
  function sipseong(dayStem, otherStem) {
    var me = STEM_EL[dayStem], ot = STEM_EL[otherStem];
    var same = (dayStem % 2) === (otherStem % 2);
    var rel = mod(ot - me, 5); // 0 같음, 1 내가 생함, 2 내가 극함, 3 나를 극함, 4 나를 생함
    var names = [['비견', '겁재'], ['식신', '상관'], ['편재', '정재'], ['편관', '정관'], ['편인', '정인']];
    return names[rel][same ? 0 : 1];
  }
  function unseong(stem, branch) {
    var js = JANGSAENG[stem];
    return UNSEONG[stem % 2 === 0 ? mod(branch - js, 12) : mod(js - branch, 12)];
  }

  /**
   * 메인 계산
   * @param {object} o { year, month, day, hour, minute, timeUnknown, gender:'M'|'F',
   *                     city:'서울', longitudeCorrection:true, jasi:'next'|'same' }
   *   jasi: 'next' = 23시(보정 후) 이후를 다음 날 일주로 (통자시·정자시)
   *         'same' = 자정 전까지는 오늘 일주 (야자시) — 시주는 둘 다 다음 날 기준
   */
  function calculate(o) {
    var notes = [], warnings = [];
    var timeUnknown = !!o.timeUnknown;
    var h = timeUnknown ? 12 : o.hour, mi = timeUnknown ? 0 : (o.minute || 0);
    var wallMs = wall(o.year, o.month, o.day, h, mi);
    var chk = new Date(wallMs);
    if (chk.getUTCMonth() + 1 !== o.month || chk.getUTCDate() !== o.day) throw new Error('없는 날짜야');
    if (wallMs < MIN_SUPPORTED) throw new Error('1912년 이후 출생만 지원해 (그 전은 표준시 자료 확인 전)');
    if (o.year > 2100) throw new Error('2100년까지만 지원해');

    // ① 썸머타임·표준시 → 절대 시각
    var off = koreaOffset(wallMs);
    if (o.dstCorrection === false && off.dst) { off.dst = false; off.total = off.std; warnings.push('썸머타임 보정을 껐어 (비교용)'); }
    var utc = wallMs - off.total * MIN;
    if (!timeUnknown && off.dst) notes.push('썸머타임 기간이라 1시간 뺐어 (시계 ' + pad(h) + ':' + pad(mi) + ' → 표준시 ' + fmtKorea(utc).slice(11, 16) + ')');
    if (off.std === 510) notes.push('1954.3.21~1961.8.9는 한국 표준시가 UTC+8:30이었어 → 경도 보정이 거의 없음');

    // ② 년주 — 입춘 절입 시각
    var sajuYear = utc >= lichunUtc(o.year) ? o.year : o.year - 1;
    var yearGz = ganzhi(sajuYear - 4);
    // ③ 월주 — 12절 절입 시각 + 월건(오호둔)
    var jie = jieAround(utc);
    var mb = jie.prev.branch;
    var monthOrder = mod(mb - 2, 12); // 寅=0
    var monthGz = fromStemBranch(mod(yearGz.stem * 2 + 2 + monthOrder, 10), mb);

    // 절입일 근처 경고 (시각 모름이면 특히 중요)
    var near = [jie.prev.utc, jie.next.utc].filter(function (t) { return Math.abs(t - utc) < DAY; });
    if (near.length) {
      var msg = '절입 시각(' + near.map(fmtKorea).join(', ') + ')과 하루 안쪽이야';
      warnings.push(timeUnknown ? msg + ' → 출생 시각을 모르면 년·월주가 틀릴 수 있어' : msg + ' → 출생 시각이 정확한지 꼭 확인');
    }

    // ④ 일주·시주 기준 시각: 경도 보정(지방 평균시) 또는 표준시
    var lon = CITIES[o.city || '서울'] || CITIES['서울'];
    var useLon = o.longitudeCorrection !== false;
    var localMs = useLon ? utc + Math.round(lon * 4 * MIN) : utc + off.std * MIN;
    if (!timeUnknown && useLon) {
      var diff = Math.round(off.std - lon * 4);
      notes.push((o.city || '서울') + ' 경도(' + lon + '°) 보정: 표준시보다 ' + diff + '분 늦게 봄');
    }
    var ld = new Date(localMs);
    var lh = ld.getUTCHours(), lmi = ld.getUTCMinutes();
    var dayBase = Math.floor(Date.UTC(ld.getUTCFullYear(), ld.getUTCMonth(), ld.getUTCDate()) / DAY) + 2440588; // JDN
    if (timeUnknown) dayBase = Math.floor(Date.UTC(o.year, o.month - 1, o.day) / DAY) + 2440588;
    var lateJa = !timeUnknown && lh === 23;
    var dayJdn = dayBase + (lateJa && o.jasi !== 'same' ? 1 : 0);
    var dayGz = ganzhi(dayJdn - 11); // (JDN−11) mod 60, 0 = 甲子 (02 파일 3번)
    if (lateJa) notes.push(o.jasi === 'same'
      ? '밤 자시(23시 이후) 출생 → 야자시 방식: 일주는 그날, 시주는 다음 날 기준'
      : '밤 자시(23시 이후) 출생 → 통자시 방식: 일주를 다음 날로 봄');

    var hourGz = null;
    if (!timeUnknown) {
      var hb = Math.floor(mod(lh + 1, 24) / 2); // 23~01 子
      var stemDay = lateJa ? mod(dayGz.stem + (o.jasi === 'same' ? 1 : 0), 10) : dayGz.stem;
      hourGz = fromStemBranch(mod(stemDay * 2 + hb, 10), hb);
    }

    // ⑤ 대운 — 양남음녀 순행, 3일 = 1년 (02 파일 5번)
    var yang = yearGz.stem % 2 === 0;
    var forward = (yang && o.gender === 'M') || (!yang && o.gender === 'F');
    var spanDays = (forward ? jie.next.utc - utc : utc - jie.prev.utc) / DAY;
    var exact = spanDays / 3;
    var startAge = Math.max(1, Math.round(exact));
    var daewoon = [];
    for (var i = 1; i <= 10; i++) {
      var g = ganzhi(monthGz.idx + (forward ? i : -i));
      daewoon.push({ age: startAge + (i - 1) * 10, gz: g });
    }

    // ⑥ 해석용 표 (십성·지장간·12운성·오행)
    var pillars = { hour: hourGz, day: dayGz, month: monthGz, year: yearGz };
    var ds = dayGz.stem;
    var detail = {};
    var elCount = [0, 0, 0, 0, 0];
    Object.keys(pillars).forEach(function (k) {
      var p = pillars[k];
      if (!p) { detail[k] = null; return; }
      var hid = HIDDEN[p.branch];
      var main = hid[hid.length - 1][0];
      elCount[STEM_EL[p.stem]]++;
      elCount[BRANCH_EL[p.branch]]++;
      detail[k] = {
        stemSip: k === 'day' ? '일간(나)' : sipseong(ds, p.stem),
        branchSip: sipseong(ds, main),
        hidden: hid.map(function (x) { return { stem: STEMS[x[0]], ko: STEMS_KO[x[0]], days: x[1], sip: sipseong(ds, x[0]) }; }),
        unseong: unseong(ds, p.branch),
        stemEl: ELEMENTS[STEM_EL[p.stem]], branchEl: ELEMENTS[BRANCH_EL[p.branch]],
        stemYang: p.stem % 2 === 0
      };
    });

    return {
      birthUtc: utc, timeUnknown: timeUnknown,
      pillars: pillars, detail: detail,
      elements: ELEMENTS.map(function (n, i) { return { name: n, count: elCount[i] }; }),
      animal: ANIMALS[yearGz.branch],
      jie: {
        prev: { name: JIE_KO[jie.prev.branch], time: fmtKorea(jie.prev.utc) },
        next: { name: JIE_KO[jie.next.branch], time: fmtKorea(jie.next.utc) }
      },
      daewoon: { forward: forward, startAge: startAge, exact: exact, list: daewoon },
      localTime: timeUnknown ? null : (ld.getUTCFullYear() + '-' + pad(ld.getUTCMonth() + 1) + '-' + pad(ld.getUTCDate()) + ' ' + pad(lh) + ':' + pad(lmi)),
      notes: notes, warnings: warnings
    };
  }

  global.SajuEngine = {
    calculate: calculate, sipseong: sipseong, unseong: unseong, ganzhi: ganzhi,
    koreaOffset: koreaOffset, wall: wall, jieAround: jieAround, fmtKorea: fmtKorea,
    STEMS: STEMS, STEMS_KO: STEMS_KO, BRANCHES: BRANCHES, BRANCHES_KO: BRANCHES_KO,
    ELEMENTS: ELEMENTS, STEM_EL: STEM_EL, BRANCH_EL: BRANCH_EL, HIDDEN: HIDDEN, CITIES: CITIES
  };
})(typeof window !== 'undefined' ? window : this);
