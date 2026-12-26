/* CIC — Motion polish layer (pairs with css/motion.css). Pure enhancement:
   if this file fails to load, the site works exactly as before. */
(function () {
  "use strict";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ======================================================================
     Interactive layer v2 (functional parts run even with reduced motion)
     ====================================================================== */
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var SVGNS = "http://www.w3.org/2000/svg";

  /* ---------- Heartbeat (ECG) line on page heads + dark section ---------- */
  var ecgPath = function () {
    var d = "M0 42";
    for (var x = 0; x < 1440; x += 240) {
      d += " l60 0 q10 -12 20 0 l15 0 l6 10 l8 -48 l8 60 l6 -22 l15 0 q15 -16 30 0 l72 0";
    }
    return d;
  };
  document.querySelectorAll(".page-head, .dark.has-curves").forEach(function (host) {
    var svg = document.createElementNS(SVGNS, "svg");
    svg.setAttribute("class", "ecg");
    svg.setAttribute("viewBox", "0 0 1440 70");
    svg.setAttribute("preserveAspectRatio", "none");
    svg.setAttribute("aria-hidden", "true");
    ["ecg-base", "ecg-pulse"].forEach(function (cls) {
      var p = document.createElementNS(SVGNS, "path");
      p.setAttribute("d", ecgPath());
      p.setAttribute("pathLength", "1000");
      p.setAttribute("class", cls);
      svg.appendChild(p);
    });
    host.appendChild(svg);
  });

  /* ---------- Flowing pulses along brand curves ---------- */
  document.querySelectorAll(".brand-curves").forEach(function (svg) {
    svg.querySelectorAll("path.c1, path.c2").forEach(function (p) {
      var f = p.cloneNode(false);
      f.classList.add("flow");
      f.setAttribute("pathLength", "1000");
      svg.appendChild(f);
    });
  });

  /* ---------- "Book appointment" chip on doctor photos ---------- */
  var bookLabel = function () {
    var l = document.documentElement.lang;
    return l === "ar" ? "احجز موعداً" : l === "ckb" ? "چاوپێکەوتن بگرە" : "Book an appointment";
  };
  var chips = [];
  document.querySelectorAll(".doctor-card .card-image").forEach(function (ci) {
    var a = document.createElement("a");
    a.className = "doc-book";
    a.href = "/appointment";
    a.textContent = bookLabel();
    ci.appendChild(a);
    chips.push(a);
  });
  if (chips.length) {
    var relabel = function () { chips.forEach(function (a) { a.textContent = bookLabel(); }); };
    new MutationObserver(relabel).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }

  /* ---------- Button ripple ---------- */
  document.addEventListener("pointerdown", function (e) {
    var btn = e.target.closest && e.target.closest(".btn");
    if (!btn || reduceMotion) return;
    var r = btn.getBoundingClientRect();
    var dot = document.createElement("span");
    dot.className = "ripple";
    dot.style.left = (e.clientX - r.left) + "px";
    dot.style.top = (e.clientY - r.top) + "px";
    btn.appendChild(dot);
    setTimeout(function () { dot.remove(); }, 750);
  });

  /* ---------- Drag-to-scroll for the "Our Actions" slider (mouse) ---------- */
  var slider = document.querySelector(".actions-slider");
  if (slider && fine) {
    var down = false, moved = false, sx = 0, sl = 0;
    slider.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      down = true; moved = false; sx = e.clientX; sl = slider.scrollLeft;
    });
    window.addEventListener("pointermove", function (e) {
      if (!down) return;
      var dx = e.clientX - sx;
      if (!moved && Math.abs(dx) > 6) { moved = true; slider.classList.add("is-dragging"); }
      if (moved) slider.scrollLeft = sl - dx;
    });
    window.addEventListener("pointerup", function () {
      if (!down) return;
      down = false;
      if (moved) {
        // keep the click that ends a drag from toggling a card
        slider.addEventListener("click", function stop(ev) { ev.stopPropagation(); ev.preventDefault(); }, { capture: true, once: true });
        setTimeout(function () { slider.classList.remove("is-dragging"); }, 0);
      }
    });
  }

  if (reduceMotion) return;

  /* ---------- Specialties band speeds up with scrolling ---------- */
  var track = document.querySelector(".mq-track");
  if (track && track.getAnimations) {
    var lastY = window.scrollY, rate = 1;
    var tickMq = function () {
      var anim = track.getAnimations()[0];
      var y = window.scrollY, v = Math.abs(y - lastY); lastY = y;
      var target = 1 + Math.min(v / 6, 6);
      rate += (target - rate) * 0.08;
      if (anim) anim.playbackRate = rate;
      requestAnimationFrame(tickMq);
    };
    requestAnimationFrame(tickMq);
  }

  /* ---------- Doctor photos: 3D tilt ---------- */
  if (fine) {
    document.querySelectorAll(".doctor-card .card-image").forEach(function (ci) {
      ci.addEventListener("pointermove", function (e) {
        var r = ci.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        ci.classList.add("tilting");
        ci.style.setProperty("--ty", (px * 10).toFixed(2) + "deg");
        ci.style.setProperty("--tx", (-py * 10).toFixed(2) + "deg");
      });
      ci.addEventListener("pointerleave", function () {
        ci.classList.remove("tilting");
        ci.style.removeProperty("--tx");
        ci.style.removeProperty("--ty");
      });
    });
  }

  /* ---------- Cursor ring ---------- */
  if (fine) {
    var ring = document.createElement("div");
    ring.className = "cursor-ring";
    ring.setAttribute("aria-hidden", "true");
    document.body.appendChild(ring);
    var mx = -100, my = -100, rx = -100, ry = -100;
    document.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      mx = e.clientX; my = e.clientY;
      ring.classList.add("is-visible");
      var t = e.target;
      var onSlider = slider && slider.contains(t) && !t.closest("a, button, .action-ctrl");
      ring.classList.toggle("is-drag", !!onSlider);
      ring.classList.toggle("is-link", !onSlider && !!t.closest("a, button, [role=button], .dot, input, select, textarea, label"));
      ring.classList.toggle("on-dark", !!t.closest(".dark, .first-section, .footer, #menu-header, .hero-media"));
    });
    document.addEventListener("pointerdown", function () { ring.classList.add("is-down"); });
    document.addEventListener("pointerup", function () { ring.classList.remove("is-down"); });
    document.documentElement.addEventListener("mouseleave", function () { ring.classList.remove("is-visible"); });
    var follow = function () {
      rx += (mx - rx) * 0.2; ry += (my - ry) * 0.2;
      ring.style.transform = "translate(" + rx.toFixed(1) + "px," + ry.toFixed(1) + "px)";
      requestAnimationFrame(follow);
    };
    requestAnimationFrame(follow);
  }

  /* ======================================================================
     Motion layer v1
     ====================================================================== */
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- Hero: scroll cue + pointer light ---------- */
  var hero = document.querySelector(".first-section");
  if (hero) {
    var cue = document.createElement("a");
    cue.className = "scroll-cue";
    cue.href = "#our-actions";
    cue.setAttribute("aria-label", "Scroll down");
    cue.addEventListener("click", function (e) {
      e.preventDefault();
      var next = hero.nextElementSibling;
      if (!next) return;
      if (window.__cicLenis) window.__cicLenis.scrollTo(next);
      else next.scrollIntoView({ behavior: "smooth" });
    });
    hero.appendChild(cue);

    if (finePointer) {
      hero.addEventListener("pointermove", function (e) {
        var r = hero.getBoundingClientRect();
        hero.style.setProperty("--hx", ((e.clientX - r.left) / r.width * 100).toFixed(1) + "%");
        hero.style.setProperty("--hy", ((e.clientY - r.top) / r.height * 100).toFixed(1) + "%");
        hero.style.setProperty("--hl", "1");
      });
      hero.addEventListener("pointerleave", function () { hero.style.setProperty("--hl", "0"); });
    }
  }

  /* ---------- Magnetic buttons ---------- */
  if (finePointer) {
    document.querySelectorAll(".btn").forEach(function (btn) {
      btn.addEventListener("pointermove", function (e) {
        var r = btn.getBoundingClientRect();
        btn.style.setProperty("--mgx", ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + "px");
        btn.style.setProperty("--mgy", ((e.clientY - r.top - r.height / 2) * 0.28).toFixed(1) + "px");
      });
      btn.addEventListener("pointerleave", function () {
        btn.style.removeProperty("--mgx");
        btn.style.removeProperty("--mgy");
      });
    });
  }

  /* ---------- Counters: pop when the count-up finishes ---------- */
  document.querySelectorAll(".counter[data-count]").forEach(function (el) {
    var target = el.getAttribute("data-count");
    var mo = new MutationObserver(function () {
      if (el.textContent.replace(/\D/g, "") === target) {
        el.classList.add("done");
        mo.disconnect();
      }
    });
    mo.observe(el, { childList: true, characterData: true, subtree: true });
  });

  /* ---------- Lazy images fade in instead of popping ---------- */
  document.querySelectorAll('img[loading="lazy"]').forEach(function (img) {
    if (img.complete && img.naturalWidth) return;           // already there
    if (img.closest(".first-item")) return;                  // hero has its own transition
    img.classList.add("cic-fade");
    var done = function () { img.classList.add("loaded"); };
    img.addEventListener("load", done, { once: true });
    img.addEventListener("error", done, { once: true });
  });
})();
