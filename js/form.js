/* Enquiry forms. data-endpoint holds the public address of the form service (Formspree, 16.12.2026).
   Empty: the request goes through the visitor's own e-mail program (a mailto: letter to info@smpgrade.com) and nothing
   is sent to any other service. Set: the form is sent without leaving the page; if the service does not confirm
   delivery, the same letter is offered, so an enquiry is not lost. */
(function () {
  var T = {
    en: { work: "Please use your company e-mail address, not a personal one (gmail, yahoo, outlook and similar).", bad: "Please fill in the marked fields: ", mail: "Your e-mail program should open with the request ready — please press Send. If nothing opens, write to info@smpgrade.com and include the same details.", code: "HS code: 4, 6 or 10 digits", sending: "Sending…", copy: "Copy the message", copied: "Copied. Paste it into your e-mail and send to info@smpgrade.com.", letter: "Your message, ready to copy", sent: "Thank you. Your request has been sent. We reply within 2 working days, in English or Russian. If you do not hear from us by then, write to info@smpgrade.com.", fail: "We could not confirm that the form was sent. Your details are still here. Please send them by e-mail to info@smpgrade.com:", open: "Open in my e-mail program" },
    ru: { work: "Укажите почту вашей компании, а не личную (gmail, mail.ru, yandex и подобные).", bad: "Заполните отмеченные поля: ", mail: "Должна открыться ваша почтовая программа с готовым письмом — нажмите «Отправить». Если ничего не открылось, напишите на info@smpgrade.com и укажите те же данные.", code: "код: 4, 6 или 10 цифр", sending: "Отправляем…", copy: "Скопировать письмо", copied: "Скопировано. Вставьте в письмо и отправьте на info@smpgrade.com.", letter: "Ваше письмо, готовое к копированию", sent: "Спасибо, заявка отправлена. Ответим за 2 рабочих дня, на русском или английском. Если не ответим за это время, напишите на info@smpgrade.com.", fail: "Не удалось подтвердить отправку. Ваши данные остались в форме. Отправьте их письмом на info@smpgrade.com:", open: "Открыть в почтовой программе" }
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
    var t = T[f.dataset.lang] || T.en, msg = f.querySelector(".f-msg"), busy = false;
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
      e.preventDefault();
      if (busy) { return; }
      var m = compose();
      if (!f.dataset.endpoint) {
        window.location.href = m.href;
        say(t.mail, "ok");
        letter(m.text);
        return;
      }
      /* A filled trap field may also be a browser's autofill: do not send, but offer the letter instead of a false "sent". */
      var trap = f.querySelector(".hp input");
      if ((trap && trap.value) || !window.fetch || !window.Promise) { failed(m); return; }
      send(m);
    });
    /* The letter is the same for the mail program, for copying by hand and for the fallback. */
    function compose() {
      var v = function (n) { var el = f.elements[n]; return el ? (el.value || "").trim() : ""; };
      var ru = f.dataset.lang === "ru", rev = ["19 December 2026", "19.12.2026"];
      var consent = ru ? "Согласие: да, редакция " + rev[1] : "Consent: yes, version " + rev[0];
      var policy = ru ? "Политика конфиденциальности: https://smpgrade.com/privacy/#ru" : "Privacy notice: https://smpgrade.com/privacy/";
      var needs = [].slice.call(f.querySelectorAll('input[name="need"]:checked')).map(function (c) { return ru ? c.parentNode.textContent.trim() : c.value; }).join(", ");
      var subj = v("subject") || (ru ? "Запрос — smpgrade.com" : "Request — smpgrade.com"), lines;
      if (f.dataset.kind === "dl") {
        lines = [(ru ? "Рабочая почта: " : "Work e-mail: ") + v("email"), (ru ? "Фамилия и имя: " : "Full name: ") + v("name"), (ru ? "Компания: " : "Company: ") + v("company"), consent, "", (ru ? "Страница: " : "Page: ") + v("page"), policy];
      } else {
        var L = ru ? ["Почта: ", "Компания: ", "Страна: ", "Продукция: ", "Код ТН ВЭД: ", "Что нужно: ", "Сообщение: ", "Страница: "]
                   : ["E-mail: ", "Company: ", "Country: ", "Product: ", "Product code: ", "Services of interest: ", "Message: ", "Page: "];
        lines = [(ru ? "Фамилия и имя: " : "Full name: ") + v("name"), L[0] + v("email"), L[1] + v("company"), L[2] + v("country"), L[3] + v("product"),
                 (v("hs_code") ? L[4] + v("hs_code") : null), L[5] + needs, L[6] + v("message"), consent, "", L[7] + v("page"), policy].filter(function (x) { return x !== null; });
      }
      return {
        href: "mailto:info@smpgrade.com?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(lines.join("\r\n")),
        text: [ru ? "Кому: info@smpgrade.com" : "To: info@smpgrade.com", (ru ? "Тема: " : "Subject: ") + subj, ""].concat(lines).join("\n"),
        data: { email: v("email"), subject: subj, message: lines.join("\n") }
      };
    }
    function failed(m) {
      say(t.fail, "err");
      letter(m.text);
      var a = document.createElement("a");
      a.className = "small"; a.href = m.href; a.textContent = t.open; a.style.marginLeft = "12px";
      msg.appendChild(a);
    }
    function send(m) {
      var btn = f.querySelector('button[type="submit"]'), stop = window.AbortController ? new AbortController() : null;
      var timer, over = new Promise(function (_, no) { timer = setTimeout(function () { no(new Error("timeout")); if (stop) { stop.abort(); } }, 20000); });
      busy = true; btn.disabled = true; say(t.sending, "");
      var ask = { method: "POST", credentials: "omit", headers: { "Accept": "application/json", "Content-Type": "application/json" }, body: JSON.stringify(m.data) };
      if (stop) { ask.signal = stop.signal; }
      Promise.race([fetch(f.dataset.endpoint, ask).then(function (r) {
        return r.json().then(function (j) { if (!r.ok || !j || j.ok !== true) { throw new Error("not confirmed"); } });
      }), over]).then(function () { f.reset(); say(t.sent, "ok"); }, function () { failed(m); })
        .then(function () { clearTimeout(timer); busy = false; btn.disabled = false; msg.scrollIntoView({ block: "nearest" }); });
    }
  });
})();
