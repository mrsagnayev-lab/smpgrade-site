/* Tasks 17 and 30: dossier request and journal subscription forms. Without FORM_ENDPOINT (no third-party form
   processor, 06.12.2026) the request is sent by the visitor's own e-mail program: a mailto: letter to info@smpgrade.com
   is prepared from the form fields; nothing is sent to any other service. */
(function () {
  var T = {
    en: { work: "Please use your company e-mail address, not a personal one (gmail, yahoo, outlook and similar).", bad: "Please fill in the marked fields: ", mail: "Your e-mail program should open with the request ready — please press Send. If nothing opens, write to info@smpgrade.com and include the same details.", code: "HS code: 4, 6 or 10 digits", sending: "Sending…", copy: "Copy the message", copied: "Copied. Paste it into your e-mail and send to info@smpgrade.com.", letter: "Your message, ready to copy" },
    ru: { work: "Укажите почту вашей компании, а не личную (gmail, mail.ru, yandex и подобные).", bad: "Заполните отмеченные поля: ", mail: "Должна открыться ваша почтовая программа с готовым письмом — нажмите «Отправить». Если ничего не открылось, напишите на info@smpgrade.com и укажите те же данные.", code: "код: 4, 6 или 10 цифр", sending: "Отправляем…", copy: "Скопировать письмо", copied: "Скопировано. Вставьте в письмо и отправьте на info@smpgrade.com.", letter: "Ваше письмо, готовое к копированию" }
  };
  var FREE = /^(gmail|googlemail|yahoo|ymail|rocketmail|outlook|hotmail|live|msn|mail|bk|inbox|list|internet|yandex|ya|icloud|me|mac|aol|proton|protonmail|pm|gmx|qq|163|126|rambler|zoho|tutanota|fastmail|yopmail)\.[a-z.]+$/i;
  function freeMail(v) { var d = (v.split("@")[1] || "").trim(); return FREE.test(d); }
  function digits(v) { return (v || "").replace(/[^0-9]/g, ""); }
  function label(f, el) {
    var l = el.id && f.querySelector('label[for="' + el.id + '"]');
    return l ? l.textContent.replace("*", "").trim() : el.name;
  }
  /* "Request a Market Check" on a product page: tick that service in the form on the same page */
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[data-need]");
    var box = a && document.querySelector('.lead-form input[name="need"][value="' + a.dataset.need + '"]');
    if (box) { box.checked = true; }
  });
  document.querySelectorAll("form.lead-form").forEach(function (f) {
    var t = T[f.dataset.lang] || T.en, msg = f.querySelector(".f-msg");
    function say(text, cls) { msg.textContent = text; msg.className = "f-msg " + (cls || ""); msg.hidden = false; }
    /* No mail program (webmail users): show the same letter so it can be copied by hand. Nothing is sent anywhere. */
    function letter(text) {
      var area = document.createElement("textarea"), btn = document.createElement("button");
      area.readOnly = true; area.rows = 8; area.value = text; area.setAttribute("aria-label", t.letter);
      btn.type = "button"; btn.className = "btn btn-gold"; btn.textContent = t.copy;
      btn.addEventListener("click", function () {
        var done = function () { btn.textContent = t.copied; };
        area.select();
        if (navigator.clipboard) { navigator.clipboard.writeText(area.value).then(done, function () {}); }
        else if (document.execCommand("copy")) { done(); }
      });
      msg.appendChild(area); msg.appendChild(btn);
    }
    f.addEventListener("submit", function (e) {
      var bad = [];
      f.querySelectorAll("[required]").forEach(function (el) {
        var ok = el.value.trim() !== "" && el.checkValidity();
        if (el.name === "hs_code") {
          ok = [4, 6, 10].indexOf(digits(el.value).length) >= 0;
          if (!ok) { bad.push(t.code); }
        } else if (!ok) { bad.push(el.name === "consent" ? (f.dataset.lang === "ru" ? "согласие на обработку данных" : "consent to data processing") : label(f, el)); }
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
        var ru = f.dataset.lang === "ru";
        var needs = [].slice.call(f.querySelectorAll('input[name="need"]:checked')).map(function (c) { return ru ? c.parentNode.textContent.trim() : c.value; }).join(", ");
        if (f.dataset.kind === "dl") {
          var dl = ru ? ["Рабочая почта: " + v("email"), "Фамилия и имя: " + v("name"), "Компания: " + v("company"), "Согласие: да, редакция 15.12.2026", "", "Страница: " + v("page"), "Политика конфиденциальности: https://smpgrade.com/privacy/#ru"]
                      : ["Work e-mail: " + v("email"), "Full name: " + v("name"), "Company: " + v("company"), "Consent: yes, version 15 December 2026", "", "Page: " + v("page"), "Privacy notice: https://smpgrade.com/privacy/"];
          window.location.href = "mailto:info@smpgrade.com?subject=" + encodeURIComponent(v("subject")) + "&body=" + encodeURIComponent(dl.join("\r\n"));
          say(t.mail, "ok");
          letter([ru ? "Кому: info@smpgrade.com" : "To: info@smpgrade.com", (ru ? "Тема: " : "Subject: ") + v("subject"), ""].concat(dl).join("\n"));
          return;
        }
        var L = ru ? ["Почта: ", "Компания: ", "Страна: ", "Продукция: ", "Код ТН ВЭД: ", "Что нужно: ", "Сообщение: ", "Страница: ", "Политика конфиденциальности: https://smpgrade.com/privacy/#ru"]
                   : ["E-mail: ", "Company: ", "Country: ", "Product: ", "Product code: ", "Services of interest: ", "Message: ", "Page: ", "Privacy notice: https://smpgrade.com/privacy/"];
        var lines = [(ru ? "Фамилия и имя: " : "Full name: ") + v("name"), L[0] + v("email"), L[1] + v("company"), L[2] + v("country"), L[3] + v("product"),
                     (v("hs_code") ? L[4] + v("hs_code") : null), L[5] + needs, L[6] + v("message"), ru ? "Согласие: да, редакция 15.12.2026" : "Consent: yes, version 15 December 2026", "", L[7] + v("page"), L[8]].filter(function (x) { return x !== null; });
        var subj = v("subject") || (ru ? "Запрос — smpgrade.com" : "Request — smpgrade.com");
        window.location.href = "mailto:info@smpgrade.com?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(lines.join("\r\n"));
        say(t.mail, "ok");
        letter([ru ? "Кому: info@smpgrade.com" : "To: info@smpgrade.com", (ru ? "Тема: " : "Subject: ") + subj, ""].concat(lines).join("\n"));
        return;
      }
      say(t.sending, "");
    });
  });
})();
