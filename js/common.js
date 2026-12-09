(function () {
  "use strict";

  var PRODUCTS = {
    three: { name: "결론 세 줄", price: "2,900원" },
    detail: { name: "자세한 풀이", price: "7,800원" }
  };

  var dialog = document.getElementById("pay-dialog");
  var lastTrigger = null;

  function openPay(trigger) {
    var product = PRODUCTS[trigger.getAttribute("data-pay")];
    if (!product) return;
    if (!dialog || typeof dialog.showModal !== "function") {
      window.alert(
        product.name +
          " " +
          product.price +
          "\n\n결제는 준비 중입니다. 지금은 결제가 진행되지 않고, 금액도 청구되지 않습니다."
      );
      return;
    }
    dialog.querySelector("[data-pay-name]").textContent = product.name;
    dialog.querySelector("[data-pay-price]").textContent = product.price;
    lastTrigger = trigger;
    dialog.showModal();
  }

  document.addEventListener("click", function (event) {
    var trigger = event.target.closest("[data-pay]");
    if (!trigger) return;
    event.preventDefault();
    openPay(trigger);
  });

  if (dialog) {
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", function () {
      if (lastTrigger) lastTrigger.focus();
    });
  }

  var inquiry = document.getElementById("inquiry");
  if (inquiry) {
    inquiry.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!inquiry.reportValidity()) return;
      var data = new FormData(inquiry);
      var topic = data.get("topic") || "문의";
      var subject = "[월령의 밤점] " + topic;
      var body = [
        "이름: " + (String(data.get("name") || "").trim() || "(없음)"),
        "답장 받을 이메일: " + data.get("email"),
        "문의 종류: " + topic,
        "",
        String(data.get("message") || "").trim()
      ].join("\n");
      var status = document.getElementById("inquiry-status");
      if (status) {
        status.textContent =
          "메일 앱을 엽니다. 보내기는 메일 앱에서 마무리해 주세요. 이 페이지는 문의 내용을 저장하지 않습니다.";
      }
      window.location.href =
        "mailto:hyoko@naver.com?subject=" +
        encodeURIComponent(subject) +
        "&body=" +
        encodeURIComponent(body);
    });
  }
})();
