(function () {
  "use strict";

  var form = document.getElementById("reading-form");
  if (!form || !globalThis.ORACLE) return;

  var result = document.getElementById("reading-result");
  var submitBtn = document.getElementById("draw-button");
  var KEY = "wolryeong-reading-v1";
  var pending = false;

  function reducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function readForm() {
    var selected = form.querySelector('input[name="question"]:checked');
    var gender = form.querySelector('input[name="gender"]:checked');
    return {
      question: selected ? selected.value : "",
      nickname: form.nickname.value.trim().slice(0, 12),
      gender: gender ? gender.value : ""
    };
  }

  function cleanLines(lines) {
    if (!Array.isArray(lines) || lines.length !== 6) return null;
    return lines.map(function (line) {
      return { yin: !!(line && line.yin), moving: !!(line && line.moving) };
    });
  }

  function lineRow(line) {
    var row = document.createElement("div");
    row.className = "yao " + (line.yin ? "is-yin" : "is-yang");
    if (line.moving) row.classList.add("is-moving");
    var bar = document.createElement("span");
    bar.className = "yao-bar";
    var mark = document.createElement("span");
    mark.className = "yao-mark";
    mark.setAttribute("aria-hidden", "true");
    mark.textContent = line.moving ? (line.yin ? "×" : "○") : "";
    row.appendChild(bar);
    row.appendChild(mark);
    return row;
  }

  function render(payload, options) {
    var lines = cleanLines(payload.lines);
    if (!lines) return;
    var info = ORACLE.describe(lines);
    result.replaceChildren();
    result.hidden = false;

    var slip = document.createElement("article");
    slip.className = "slip result-slip";

    var kicker = document.createElement("p");
    kicker.className = "ribbon";
    kicker.textContent = "무료 한마디";

    var who = document.createElement("p");
    who.className = "result-who";
    var bits = [];
    if (payload.nickname) bits.push(payload.nickname + " 님");
    if (payload.gender) bits.push(payload.gender);
    who.textContent = bits.join(" · ");
    who.hidden = bits.length === 0;

    var question = document.createElement("p");
    question.className = "result-q";
    question.textContent = payload.question;

    var stack = document.createElement("div");
    stack.className = "yao-stack";
    stack.setAttribute("role", "img");
    stack.setAttribute("aria-label", "아래부터 " + info.fromBottom + ". " + info.name);

    for (var i = lines.length - 1; i >= 0; i--) stack.appendChild(lineRow(lines[i]));

    var name = document.createElement("p");
    name.className = "hex-name";
    name.appendChild(document.createTextNode(info.name));
    var hanja = document.createElement("span");
    hanja.className = "hanja";
    hanja.textContent = info.hanja;
    name.appendChild(hanja);

    var verdict = document.createElement("p");
    verdict.className = "verdict" + (info.verdict === "돼" ? "" : " is-wait");
    verdict.tabIndex = -1;
    verdict.textContent = info.verdict;

    var note = document.createElement("p");
    note.className = "result-foot";
    note.textContent =
      "이 한 줄은 무료입니다. 이유, 날짜, 보낼 문장은 유료 풀이에 있습니다. 오락과 참고를 위한 답이며, 상대의 마음을 단정하지 않습니다.";

    var actions = document.createElement("div");
    actions.className = "result-actions";

    var again = document.createElement("button");
    again.type = "button";
    again.className = "btn btn-ghost";
    again.id = "redraw";
    again.textContent = "같은 질문으로 다시 뽑기";
    again.addEventListener("click", beginCast);

    var clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "text-btn";
    clearBtn.textContent = "이 브라우저에서 점괘 지우기";
    clearBtn.addEventListener("click", clearReading);

    var upsell = document.createElement("p");
    upsell.className = "result-foot";
    upsell.appendChild(document.createTextNode("더 보려면 "));
    var linkThree = document.createElement("a");
    linkThree.href = "#product-three";
    linkThree.textContent = "결론 세 줄 2,900원";
    var linkFull = document.createElement("a");
    linkFull.href = "#product-full";
    linkFull.textContent = "자세한 풀이 7,800원";
    upsell.appendChild(linkThree);
    upsell.appendChild(document.createTextNode(" · "));
    upsell.appendChild(linkFull);
    upsell.appendChild(document.createTextNode(" 입니다. 결제 버튼은 준비 중이며, 지금은 금액이 청구되지 않습니다."));

    actions.appendChild(again);
    actions.appendChild(clearBtn);
    slip.append(kicker, who, question, stack, name, verdict, note, upsell, actions);
    result.appendChild(slip);

    if (options && options.scroll) {
      result.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "start" });
      verdict.focus({ preventScroll: true });
    }
  }

  function remember(payload) {
    try {
      sessionStorage.setItem(KEY, JSON.stringify(payload));
    } catch (err) {
      /* 저장이 막힌 브라우저에서도 화면 결과는 보여 줍니다. */
    }
  }

  function beginCast() {
    if (pending) return;
    var input = readForm();
    if (!input.question) {
      form.reportValidity();
      return;
    }
    pending = true;
    submitBtn.disabled = true;
    var original = submitBtn.textContent;
    submitBtn.textContent = "방울을 울리는 중";
    var delay = reducedMotion() ? 0 : 680;
    window.setTimeout(function () {
      try {
        var lines = [0, 1, 2, 3, 4, 5].map(function () {
          return ORACLE.castLine();
        });
        var payload = {
          question: input.question,
          nickname: input.nickname,
          gender: input.gender,
          lines: lines
        };
        remember(payload);
        render(payload, { scroll: true });
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = original;
        pending = false;
      }
    }, delay);
  }

  function clearReading() {
    try {
      sessionStorage.removeItem(KEY);
    } catch (err) {}
    result.replaceChildren();
    result.hidden = true;
  }

  function restore() {
    var raw = null;
    try {
      raw = sessionStorage.getItem(KEY);
    } catch (err) {
      return;
    }
    if (!raw) return;
    var data;
    try {
      data = JSON.parse(raw);
    } catch (err) {
      return;
    }
    if (!data || !cleanLines(data.lines)) return;
    var radio = Array.prototype.find.call(
      form.querySelectorAll('input[name="question"]'),
      function (item) {
        return item.value === data.question;
      }
    );
    if (!radio) return;
    radio.checked = true;
    if (typeof data.nickname === "string") form.nickname.value = data.nickname.slice(0, 12);
    var genderValue = typeof data.gender === "string" ? data.gender : "";
    var gender = form.querySelector(
      'input[name="gender"][value="' + CSS.escape(genderValue) + '"]'
    );
    if (gender) gender.checked = true;
    render(data, { scroll: false });
  }

  var questionRadios = form.querySelectorAll('input[name="question"]');
  questionRadios.forEach(function (radio) {
    radio.addEventListener("invalid", function () {
      var picked = form.querySelector('input[name="question"]:checked');
      radio.setCustomValidity(picked ? "" : "질문을 하나 골라 주세요.");
    });
    radio.addEventListener("change", function () {
      questionRadios.forEach(function (item) {
        item.setCustomValidity("");
      });
    });
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!form.reportValidity()) return;
    beginCast();
  });

  restore();
})();
