/* Static hosting: forms open the visitor's email app with a pre-filled message. */
(function () {
  var TO = "info@ci-c.org";
  var val = function (form, sel) { var el = form.querySelector(sel); return el ? el.value.trim() : ""; };
  var lang = function () { return document.documentElement.lang; };
  var note = function () {
    var l = lang();
    return l === "ar" ? "سيتم فتح تطبيق البريد الإلكتروني لإرسال طلبك."
         : l === "ckb" ? "ئەپی ئیمەیڵ دەکرێتەوە بۆ ناردنی داواکارییەکەت."
         : "Your email app will open so you can send your request.";
  };
  var open = function (subject, lines) {
    var body = lines.filter(Boolean).join("\n");
    if (window.showToast) window.showToast(note(), "success");
    setTimeout(function () {
      window.location.href = "mailto:" + TO + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    }, 400);
  };

  // Appointment form (validated by book.js, which calls this)
  window.cicSendByEmail = function (form) {
    open("Appointment request - " + val(form, "#name"), [
      "Name: " + val(form, "#name"),
      "Email: " + val(form, "#email"),
      "Phone: " + val(form, "#phone"),
      "Preferred date: " + val(form, "#date"),
      "Preferred time: " + val(form, "#time"),
      val(form, "#message") ? "\n" + val(form, "#message") : ""
    ]);
    var btn = form.querySelector("button[type=submit]");
    setTimeout(function () { if (btn) { btn.disabled = false; btn.textContent = btn.dataset.label || btn.textContent; } }, 1500);
  };
  var apptBtn = document.getElementById("appointment11");
  if (apptBtn) apptBtn.dataset.label = apptBtn.textContent;
  var date = document.getElementById("date");
  if (date) { var d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); date.min = d.toISOString().slice(0, 10); }

  // Contact form
  var contact = document.querySelector("form.contact_form");
  if (contact) contact.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!contact.reportValidity()) return;
    open("Website message - " + val(contact, "#fullName"), [
      "Name: " + val(contact, "#fullName"),
      "Email: " + val(contact, "#emailAddress"),
      "Phone: " + val(contact, "#phoneNumber"),
      "\n" + val(contact, "#messageBox")
    ]);
  });
})();
