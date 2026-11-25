/*
 * 한국 음력 ↔ 양력 변환 (한국천문연구원 방식 재현)
 * - 합삭(초하루)·중기 "순간"은 lunar-javascript의 寿星 천문 함수(ShouXingUtil)로 계산하고,
 *   날짜를 가를 때만 한국 시간(동경 135°, UTC+9) 기준으로 자름.
 *   → 중국 음력(UTC+8)과 날짜가 갈리는 해(1997·2028 설 등)를 한국 기준으로 맞춤. (02 파일 7번)
 * - 규칙: 합삭 있는 날 = 초하루 / 동지 든 달 = 11월 / 동지~동지 사이 13달이면 중기 없는 첫 달이 윤달
 */
(function (global) {
  'use strict';
  var DAY = 86400000;
  var TZ = 9 / 24; // 한국 표준시 (일 단위)

  function S() {
    if (!global.ShouXingUtil) throw new Error('lunar-javascript가 로드되지 않았어');
    return global.ShouXingUtil;
  }
  function frac(x) { return x - Math.floor(x); }

  // 합삭 순간(한국 시각, J2000 기준 일수). n번째 합삭 = 2000-01-06 근처가 0
  function shuoLocal(n) {
    var s = S(), w = n * 2 * Math.PI;
    var t = s.msaLonT2(w) * 36525;
    t = t - s.dtT(t) + TZ;
    var v = frac(t + 0.5) * 86400;
    if (v < 1800 || v > 86400 - 1800) t = s.msaLonT(w) * 36525 - s.dtT(t) + TZ; // 자정 근처는 정밀 계산
    return t;
  }
  // 절기 순간(한국 시각). k=0 → 1999년 춘분 기준 15°씩 (짝수 k = 중기)
  function qiLocal(k) {
    var s = S(), w = k * Math.PI / 12;
    var t = s.saLonT2(w) * 36525;
    t = t - s.dtT(t) + TZ;
    var v = frac(t + 0.5) * 86400;
    if (v < 1200 || v > 86400 - 1200) t = s.saLonT(w) * 36525 - s.dtT(t) + TZ;
    return t;
  }
  function toJdn(t) { return Math.floor(t + 0.5) + 2451545; }
  var shuoCache = {}, qiCache = {};
  function shuoDay(n) { return n in shuoCache ? shuoCache[n] : (shuoCache[n] = toJdn(shuoLocal(n))); }
  function qiDay(k) { return k in qiCache ? qiCache[k] : (qiCache[k] = toJdn(qiLocal(k))); }

  function jdnToYmd(j) { var d = new Date((j - 2440588) * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() }; }
  function ymdToJdn(y, m, d) { return Math.floor(Date.UTC(y, m - 1, d) / DAY) + 2440588; }

  // 동지(270°) 날짜: 1999년 춘분 기준 k = 24*(Y-1999)+18
  function dongjiDay(y) { return qiDay(24 * (y - 1999) + 18); }
  // 날짜 j 이전(포함) 마지막 합삭 번호
  function shuoOnOrBefore(j) {
    var n = Math.floor((j - 2451551) / 29.530588) + 1;
    while (shuoDay(n) > j) n--;
    while (shuoDay(n + 1) <= j) n++;
    return n;
  }
  // [a, b) 안에 중기가 있는지
  function hasZhongqi(a, b) {
    var k = Math.floor(((a - 2451259) / 365.2422) * 24) - 2;
    if (k % 2) k--;
    for (; ; k += 2) {
      var d = qiDay(k);
      if (d >= b) return false;
      if (d >= a) return true;
    }
  }

  // 동지(Y-1) 든 11월 ~ 동지(Y) 든 11월 직전까지 달 목록
  var suiCache = {};
  function sui(y) {
    if (suiCache[y]) return suiCache[y];
    var n1 = shuoOnOrBefore(dongjiDay(y - 1)), n2 = shuoOnOrBefore(dongjiDay(y));
    var leapPossible = (n2 - n1) === 13, leapDone = false, num = 11, out = [];
    for (var n = n1; n < n2; n++) {
      var a = shuoDay(n), b = shuoDay(n + 1), leap = false;
      if (n > n1 && leapPossible && !leapDone && !hasZhongqi(a, b)) { leap = true; leapDone = true; }
      else if (n > n1) num = num === 12 ? 1 : num + 1;
      out.push({ start: a, end: b, month: num, leap: leap });
    }
    suiCache[y] = out;
    return out;
  }
  // 음력 y년의 달 목록 (1월 ~ 12월, 윤달 포함)
  var yearCache = {};
  function lunarYear(y) {
    if (yearCache[y]) return yearCache[y];
    var a = sui(y), b = sui(y + 1), out = [], started = false;
    a.forEach(function (m) { if (m.month === 1 && !m.leap) started = true; if (started) out.push(m); });
    for (var i = 0; i < b.length; i++) {
      if (b[i].month === 1 && !b[i].leap) break;
      out.push(b[i]);
    }
    out.forEach(function (m) { m.year = y; m.days = m.end - m.start; });
    yearCache[y] = out;
    return out;
  }

  /** 음력 → 양력 */
  function lunarToSolar(y, m, d, leap) {
    var months = lunarYear(y);
    var mo = months.filter(function (x) { return x.month === m && x.leap === !!leap; })[0];
    if (!mo) throw new Error(leap ? '음력 ' + y + '년에는 윤' + m + '월이 없어' : '없는 음력 달이야');
    if (d < 1 || d > mo.days) throw new Error('음력 ' + y + '년 ' + (leap ? '윤' : '') + m + '월은 ' + mo.days + '일까지야');
    return jdnToYmd(mo.start + d - 1);
  }
  /** 양력 → 음력 */
  function solarToLunar(y, m, d) {
    var j = ymdToJdn(y, m, d);
    var cands = lunarYear(y).concat(lunarYear(y - 1));
    for (var i = 0; i < cands.length; i++) {
      var mo = cands[i];
      if (j >= mo.start && j < mo.end) return { year: mo.year, month: mo.month, day: j - mo.start + 1, leap: mo.leap, monthDays: mo.days };
    }
    throw new Error('음력 변환 실패');
  }
  function leapMonthOf(y) {
    var l = lunarYear(y).filter(function (x) { return x.leap; })[0];
    return l ? l.month : 0;
  }

  global.KoreanLunar = { lunarToSolar: lunarToSolar, solarToLunar: solarToLunar, leapMonthOf: leapMonthOf, lunarYear: lunarYear };
})(typeof window !== 'undefined' ? window : this);
