/*
 * 해담 선생 — 사이트 안내 캐릭터 (2026-11-25 사용자가 이름·말투 고름: "해담 선생", 다정한 선생님)
 * - 30년차 사주 선생님 컨셉, 존댓말("~해요, ~답니다"). 타로 사이트 "월하 선생(달)"과 짝이 되는 "해" 이미지.
 * - 말버릇: "해가 뜨는 시각까지 따져야 정확한 사주랍니다" (절입 시각까지 따지는 이 사이트의 계산 방식에서 따옴)
 * - 규칙: 겁주는 말 금지·장점 먼저(04 파일), 사실 설명은 카드 본문과 출처에 맡기고 말풍선은 분위기만 [관점]
 */
(function (root) {
  'use strict';
  var NAME = '해담 선생';
  var CATCH = '해가 뜨는 시각까지 따져야 정확한 사주랍니다.';

  // 받침 있으면 "이", 없으면 "가"
  function iga(w) { var x = w.charCodeAt(w.length - 1) - 0xAC00; return w + (x >= 0 && x < 11172 && x % 28 ? '이' : '가'); }

  function lines(key, c) {
    c = c || {};
    switch (key) {
      case 'intro': return '안녕하세요, 해담이에요. 30년 동안 사주를 봐 온 선생님이랍니다. 태어난 날을 알려 주시면 여덟 글자를 차근차근 펼쳐 드릴게요.';
      case 'chart': return (c.ilju ? c.ilju + '일에 태어나셨네요. ' : '') + (c.timeUnknown
        ? '태어난 시각을 모르셔도 괜찮아요. 여섯 글자로도 충분히 이야기 나눌 수 있답니다. 빨간 테두리가 바로 당신이에요.'
        : '여덟 글자를 펼쳐 봤어요. 빨간 테두리가 바로 당신이에요. 하나씩 같이 읽어 볼까요?');
      case 'ilgan': return c.img + ' 같은 분이시네요. 제가 제일 먼저 보는 글자가 바로 이거예요.';
      case 'ohaeng': return (c.top && c.topN >= 3 ? c.top + ' 기운이 ' + c.topN + '개나 있네요. 이게 당신의 가장 큰 재료예요. ' : '') + (c.hasNone
        ? (c.none && c.none.length ? c.none.join('·') + ' 기운이 비어 있다고 걱정 마세요. ' : '비어 있는 기운이 있다고 걱정 마세요. ') + '채워 갈 자리가 있다는 뜻이랍니다.'
        : '다섯 기운이 다 들어 있네요. 어느 쪽으로도 쓸 수 있는 재료를 가진 셈이에요.');
      case 'sipseong': return (c.topSip ? c.topSip + ' 기운이 ' + c.topSipN + '개로 제일 자주 보여요. ' : '') + '다섯 가지 힘은 누구에게나 있어요. 많고 적음이 있을 뿐, 좋고 나쁨은 없답니다.';
      case 'gung': return (c.monthSip ? '밖에서는 ' + c.monthSip + ', 가까운 사람 앞에서는 ' + c.dayBSip + ' 기운이 먼저 나와요. ' : '') + '글자는 앉은 자리에 따라 뜻이 달라져요. 집에서의 나와 밖에서의 나가 다른 것처럼요.';
      case 'daewoon': return (c.dw ? '지금은 ' + c.dw + ' 대운 ' + c.yrIn + '년째예요. ' : '') + '10년마다 계절이 바뀌듯 흐름도 바뀌어요. 지금 계절에 맞는 옷을 입으면 된답니다.';
      case 'relations': return c.none
        ? '글자들이 서로 다투지 않고 조용하네요. 차분하게 제 몫을 하는 사주예요.'
        : (c.types ? c.types.join('·') + ' 짝이 보이네요. ' : '') + '글자끼리도 사람처럼 끌리고 부딪친답니다. 부딪침도 잘 쓰면 움직이는 힘이 돼요.';
      case 'sinsal': return (c.names && c.names.length ? iga(c.names.join('·')) + ' 보여요. ' : c.names ? '대표 신살은 안 보이네요. ' : '') + '신살은 음식의 양념 같은 거예요. 있으면 맛이 살고, 없어도 충분히 맛있답니다.';
      case 'life': return '사람의 한평생도 계절처럼 10년마다 바뀐답니다. ' + (c.dw ? '지금은 ' + c.dw + ' 대운이라는 계절을 지나고 계세요. ' : '') + '어느 계절이 더 좋고 나쁜 게 아니라, 계절마다 어울리는 옷이 다를 뿐이에요.';
      case 'year': return '한 해는 입춘에 시작해요. 달력의 1월 1일이 아니랍니다. 한 해의 큰 결과 열두 달의 작은 결을 같이 볼게요.';
      case 'today': return '고른 날의 글자와 당신의 글자가 어떻게 만나는지 볼까요? 하루 운은 가볍게, 산책하듯 봐 주세요.';
      case 'gunghap': return '두 사람의 해가 어떻게 만나는지 볼게요. 점수는 매기지 않아요. 맞춰 가는 건 결국 두 분이니까요.';
      case 'ilju': return (c.ilju ? c.ilju + ' 일주, ' + c.nick + (iga(c.nick).slice(-1) === '이' ? '이시네요. ' : '시네요. ') : '') + '같은 나무라도 어떤 땅에 뿌리를 내렸는지에 따라 자라는 모습이 달라요. 발밑의 글자까지 같이 볼게요.';
      case 'sin12': return (c.names && c.names.length ? iga(c.names.slice(0, 4).join('·')) + ' 보여요. ' : '') + '이름이 무섭게 들려도 겁먹지 마세요. 옛날 생활에서 붙인 이름이라, 오늘날엔 성향과 생활 리듬으로 읽으면 된답니다.';
      case 'share': return '오늘 본 사주를 한 장에 담아 드릴게요. 친구에게 보여 주고 "너는 무슨 일주야?" 하고 물어보는 것도 재미있답니다.';
      case 'diary': return '하루를 마치고 한두 줄만 적어 보세요. 그날 글자와 내 하루를 나란히 두면, 나만의 리듬이 보이기 시작한답니다.';
      case 'calc': return CATCH + ' 제가 어떻게 셌는지 다 보여 드릴게요.';
    }
    return '';
  }

  // 말풍선 HTML
  function say(key, c) {
    var t = lines(key, c);
    return t ? '<div class="say"><div class="av" aria-hidden="true">해</div><div class="bub"><span class="nm">' + NAME + '</span>' + t + '</div></div>' : '';
  }

  root.Haedam = { NAME: NAME, CATCH: CATCH, lines: lines, say: say };
})(typeof window !== 'undefined' ? window : this);
