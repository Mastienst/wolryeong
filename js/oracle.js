/* 육효 괘 계산. 브라우저와 node 양쪽에서 동작합니다. */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.ORACLE = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  // 아래 효가 비트 0. 0 곤, 1 진, 2 감, 3 태, 4 간, 5 이, 6 손, 7 건.
  // 행은 위 괘, 열은 아래 괘. 값은 주역 서괘 순서.
  var KING_WEN = [
    [2, 24, 7, 19, 15, 36, 46, 11],
    [16, 51, 40, 54, 62, 55, 32, 34],
    [8, 3, 29, 60, 39, 63, 48, 5],
    [45, 17, 47, 58, 31, 49, 28, 43],
    [23, 27, 4, 41, 52, 22, 18, 26],
    [35, 21, 64, 38, 56, 30, 50, 14],
    [20, 42, 59, 61, 53, 37, 57, 9],
    [12, 25, 6, 10, 33, 13, 44, 1]
  ];

  var HEXAGRAMS = [
    null,
    ["건위천", "乾爲天"],
    ["곤위지", "坤爲地"],
    ["수뢰둔", "水雷屯"],
    ["산수몽", "山水蒙"],
    ["수천수", "水天需"],
    ["천수송", "天水訟"],
    ["지수사", "地水師"],
    ["수지비", "水地比"],
    ["풍천소축", "風天小畜"],
    ["천택리", "天澤履"],
    ["지천태", "地天泰"],
    ["천지비", "天地否"],
    ["천화동인", "天火同人"],
    ["화천대유", "火天大有"],
    ["지산겸", "地山謙"],
    ["뇌지예", "雷地豫"],
    ["택뢰수", "澤雷隨"],
    ["산풍고", "山風蠱"],
    ["지택림", "地澤臨"],
    ["풍지관", "風地觀"],
    ["화뢰서합", "火雷噬嗑"],
    ["산화비", "山火賁"],
    ["산지박", "山地剝"],
    ["지뢰복", "地雷復"],
    ["천뢰무망", "天雷无妄"],
    ["산천대축", "山天大畜"],
    ["산뢰이", "山雷頤"],
    ["택풍대과", "澤風大過"],
    ["감위수", "坎爲水"],
    ["이위화", "離爲火"],
    ["택산함", "澤山咸"],
    ["뇌풍항", "雷風恒"],
    ["천산둔", "天山遯"],
    ["뇌천대장", "雷天大壯"],
    ["화지진", "火地晉"],
    ["지화명이", "地火明夷"],
    ["풍화가인", "風火家人"],
    ["화택규", "火澤睽"],
    ["수산건", "水山蹇"],
    ["뇌수해", "雷水解"],
    ["산택손", "山澤損"],
    ["풍뢰익", "風雷益"],
    ["택천쾌", "澤天夬"],
    ["천풍구", "天風姤"],
    ["택지취", "澤地萃"],
    ["지풍승", "地風升"],
    ["택수곤", "澤水困"],
    ["수풍정", "水風井"],
    ["택화혁", "澤火革"],
    ["화풍정", "火風鼎"],
    ["진위뢰", "震爲雷"],
    ["간위산", "艮爲山"],
    ["풍산점", "風山漸"],
    ["뇌택귀매", "雷澤歸妹"],
    ["뇌화풍", "雷火豐"],
    ["화산려", "火山旅"],
    ["손위풍", "巽爲風"],
    ["태위택", "兌爲澤"],
    ["풍수환", "風水渙"],
    ["수택절", "水澤節"],
    ["풍택중부", "風澤中孚"],
    ["뇌산소과", "雷山小過"],
    ["수화기제", "水火既濟"],
    ["화수미제", "火水未濟"]
  ];

  function randomBit() {
    if (globalThis.crypto && crypto.getRandomValues) {
      return crypto.getRandomValues(new Uint8Array(1))[0] & 1;
    }
    return Math.random() < 0.5 ? 1 : 0;
  }

  // 동전 세 닢. 앞면 3 = 노양, 2 = 소양, 1 = 소음, 0 = 노음.
  function castLine() {
    var heads = randomBit() + randomBit() + randomBit();
    if (heads === 3) return { yin: false, moving: true };
    if (heads === 2) return { yin: false, moving: false };
    if (heads === 1) return { yin: true, moving: false };
    return { yin: true, moving: true };
  }

  function trigram(three) {
    var value = 0;
    for (var i = 0; i < 3; i++) {
      if (!three[i].yin) value |= 1 << i;
    }
    return value;
  }

  function hexagramOf(lines) {
    var lower = trigram(lines.slice(0, 3));
    var upper = trigram(lines.slice(3, 6));
    var number = KING_WEN[upper][lower];
    var pair = HEXAGRAMS[number];
    return { number: number, name: pair[0], hanja: pair[1] };
  }

  function verdict(lines) {
    var yang = 0;
    var moving = 0;
    for (var i = 0; i < lines.length; i++) {
      if (!lines[i].yin) yang += 1;
      if (lines[i].moving) moving += 1;
    }
    return yang * 2 + (moving % 2 === 0 ? 1 : 0) >= 7 ? "돼" : "지금은 안 돼";
  }

  function fromBottom(lines) {
    return lines
      .map(function (line) {
        return (line.yin ? "음" : "양") + (line.moving ? "(변)" : "");
      })
      .join(", ");
  }

  function describe(lines) {
    var hex = hexagramOf(lines);
    hex.verdict = verdict(lines);
    hex.fromBottom = fromBottom(lines);
    return hex;
  }

  return {
    KING_WEN: KING_WEN,
    HEXAGRAMS: HEXAGRAMS,
    castLine: castLine,
    hexagramOf: hexagramOf,
    verdict: verdict,
    describe: describe
  };
});
