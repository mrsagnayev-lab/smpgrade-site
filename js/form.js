/* Tasks 17 and 30: dossier request and journal subscription forms. Without FORM_ENDPOINT (no third-party form
   processor, 06.12.2026) the request is sent by the visitor's own e-mail program: a mailto: letter to info@smpgrade.com
   is prepared from the form fields; nothing is sent to any other service. */
(function () {
  var T = {
    en: { work: "Please use your company e-mail address, not a personal one (gmail, yahoo, outlook and similar).", bad: "Please fill in the marked fields: ", mail: "Your e-mail program should open with the request ready — please press Send. If nothing opens, write to info@smpgrade.com and include the same details.", code: "HS code: 4, 6 or 10 digits", sending: "Sending…" },
    ru: { work: "Укажите почту вашей компании, а не личную (gmail, mail.ru, yandex и подобные).", bad: "Заполните отмеченные поля: ", mail: "Должна открыться ваша почтовая программа с готовым письмом — нажмите «Отправить». Если ничего не открылось, напишите на info@smpgrade.com и укажите те же данные.", code: "код: 4, 6 или 10 цифр", sending: "Отправляем…" }
  };
  var FREE = /^(gmail|googlemail|yahoo|ymail|rocketmail|outlook|hotmail|live|msn|mail|bk|inbox|list|internet|yandex|ya|icloud|me|mac|aol|proton|protonmail|pm|gmx|qq|163|126|rambler|zoho|tutanota|fastmail|yopmail)\.[a-z.]+$/i;
  function freeMail(v) { var d = (v.split("@")[1] || "").trim(); return FREE.test(d); }
  function digits(v) { return (v || "").replace(/[^0-9]/g, ""); }
  function label(f, el) {
    var l = el.id && f.querySelector('label[for="' + el.id + '"]');
    return l ? l.textContent.replace("*", "").trim() : el.name;
  }
  document.querySelectorAll("form.lead-form").forEach(function (f) {
    var t = T[f.dataset.lang] || T.en, msg = f.querySelector(".f-msg");
    function say(text, cls) { msg.textContent = text; msg.className = "f-msg " + (cls || ""); msg.hidden = false; }
    f.addEventListener("submit", function (e) {
      var bad = [];
      f.querySelectorAll("[required]").forEach(function (el) {
        var ok = el.value.trim() !== "" && el.checkValidity();
        if (el.name === "hs_code") {
          ok = [4, 6, 10].indexOf(digits(el.value).length) >= 0;
          if (!ok) { bad.push(t.code); }
        } else if (!ok) { bad.push(label(f, el)); }
        el.setAttribute("aria-invalid", ok ? "false" : "true");
      });
      if (bad.length) { e.preventDefault(); say(t.bad + bad.join(", "), "err"); return; }
      if (f.dataset.kind === "dl") {
        var em = f.elements.email;
        if (freeMail(em.value)) { e.preventDefault(); em.setAttribute("aria-invalid", "true"); say(t.work, "err"); return; }
      }
      if (!f.dataset.endpoint) {
        e.preventDefault();
        var v = function (n) { var el = f.elements[n]; return el ? (el.value || "").trim() : ""; };
        var needs = [].slice.call(f.querySelectorAll('input[name="need"]:checked')).map(function (c) { return c.value; }).join(", ");
        if (f.dataset.kind === "dl") {
          var dl = ["Work e-mail: " + v("email"), "Name: " + v("name"), "Company: " + v("company"), "", "Page: " + v("page"), "Privacy notice: https://smpgrade.com/privacy/"];
          window.location.href = "mailto:info@smpgrade.com?subject=" + encodeURIComponent(v("subject")) + "&body=" + encodeURIComponent(dl.join("\r\n"));
          say(t.mail, "ok");
          return;
        }
        var lines = ["E-mail: " + v("email"), "Company: " + v("company"), "Country: " + v("country"), "Product: " + v("product"),
                     (v("hs_code") ? "Product code: " + v("hs_code") : null), "Services of interest: " + needs, "Message: " + v("message"), "", "Page: " + v("page"), "Privacy notice: https://smpgrade.com/privacy/"].filter(function (x) { return x !== null; });
        var subj = v("subject") || "Request — smpgrade.com";
        window.location.href = "mailto:info@smpgrade.com?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(lines.join("\r\n"));
        say(t.mail, "ok");
        return;
      }
      say(t.sending, "");
    });
  });
})();
