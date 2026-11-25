/*
 * 궁합 — 두 사람 사주를 겹쳐 보기 (점수·좋다/나쁘다 판정 없음)
 * 근거:
 *  - 일간 = 나 (나무위키 사주팔자 §4) → 두 일간의 오행 생극(01 파일 상생·상극)과 서로에게 어떤 십성인지(03 §1)
 *  - 일지 = 배우자 자리 (나무위키 §5.3 궁성론, 03 §7) → 두 일지의 합·충·형·파·해·원진·귀문(03 §4)
 *  - "귀문과 원진은 … 궁합에서는 요긴하게 쓰이기 때문에 서술한다" (나무위키 §5.4.2.6) → 다른 자리 지지끼리도 원진·귀문·합·충을 셈
 *  - 오행 보완(한 사람에게 없는 오행을 상대가 가짐)은 우리 사이트 기준 [관점]
 *  - 점수를 안 매기는 이유: 나무위키 §7.1 "궁합이 나쁘다는 말을 들은 사람이 다툼을 '역시 궁합 탓'으로 체념하며 관계를 포기할 확률이 높아진다"
 * 문장은 위 키워드로 우리가 쓴 것 [관점]
 */
(function (root) {
  'use strict';
  var E = root.SajuEngine, R = root.SajuRelations;
  var POS = [['year', '년지'], ['month', '월지'], ['day', '일지'], ['hour', '시지']];

  // 두 일간의 오행 관계 (0목 1화 2토 3금 4수, 생 = +1, 극 = +2)
  function elRelation(a, b) {
    if (a === b) return { kind: 'same', text: '같은 오행이에요. 생각하고 움직이는 방식이 비슷해서 서로를 이해하기 쉬운 사이예요. 대신 둘 다 같은 쪽으로 치우치기 쉬우니, 다른 의견을 일부러 들어 보는 게 좋아요.' };
    if ((a + 1) % 5 === b) return { kind: 'iGive', text: '내 기운이 상대를 살려 주는 흐름(상생)이에요. 내가 챙기고 북돋아 주는 역할을 하기 쉬워요. 한쪽만 계속 주면 지치니까, 받는 연습도 같이 해요.' };
    if ((b + 1) % 5 === a) return { kind: 'iGet', text: '상대 기운이 나를 살려 주는 흐름(상생)이에요. 상대 곁에서 힘을 얻기 쉬워요. 받은 만큼 고마움을 말로 전하면 흐름이 오래가요.' };
    if ((a + 2) % 5 === b) return { kind: 'iCtrl', text: '내 기운이 상대를 다잡는 흐름(상극)이에요. 적당하면 상대에게 현실적인 균형이 되지만, 지나치면 잔소리처럼 느껴질 수 있어요.' };
    return { kind: 'theyCtrl', text: '상대 기운이 나를 다잡는 흐름(상극)이에요. 적당하면 나를 단단하게 잡아 주지만, 부담이 쌓이면 솔직하게 말하는 게 좋아요.' };
  }

  function compare(me, you) {
    var a = me.pillars.day, b = you.pillars.day;
    var ae = E.STEM_EL[a.stem], be = E.STEM_EL[b.stem];
    var out = {};
    out.ilgan = {
      me: a.han[0], you: b.han[0], meEl: E.ELEMENTS[ae], youEl: E.ELEMENTS[be],
      rel: elRelation(ae, be),
      youToMe: E.sipseong(a.stem, b.stem), // 상대 일간이 나에게 무슨 십성인지
      meToYou: E.sipseong(b.stem, a.stem),
      pair: R.stemPair(a.stem, b.stem)
    };
    out.ilji = { me: a.han[1], you: b.han[1], pair: R.branchPair(a.branch, b.branch) };
    // 다른 자리 지지끼리 (일지↔일지는 위에서 따로 봄)
    var cross = [];
    POS.forEach(function (p) {
      var x = me.pillars[p[0]]; if (!x) return;
      POS.forEach(function (q) {
        var y = you.pillars[q[0]]; if (!y) return;
        if (p[0] === 'day' && q[0] === 'day') return;
        R.branchPair(x.branch, y.branch).forEach(function (t) {
          if (['육합', '반합', '충', '원진', '귀문'].indexOf(t.type) >= 0) cross.push({ type: t.type, chars: x.han[1] + y.han[1], where: '나 ' + p[1] + ' · 상대 ' + q[1] });
        });
      });
    });
    out.cross = cross;
    // 오행 보완: 한쪽에 0개인 오행을 상대가 2개 이상 가짐
    var fill = { meGets: [], youGet: [] };
    me.elements.forEach(function (e, i) {
      var y = you.elements[i].count;
      if (e.count === 0 && y >= 2) fill.meGets.push(e.name);
      if (y === 0 && e.count >= 2) fill.youGet.push(e.name);
    });
    out.fill = fill;
    return out;
  }

  root.SajuGunghap = { compare: compare, elRelation: elRelation };
})(typeof window !== 'undefined' ? window : this);
