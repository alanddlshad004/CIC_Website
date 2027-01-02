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
      if (e.pointerType !== "mouse" || e.button !== 0 || slider.closest(".stack-mode")) return;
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

  /* ---------- Stat rings around the counters ---------- */
  document.querySelectorAll(".counter-item").forEach(function (item) {
    var counter = item.querySelector(".counter");
    if (!counter) return;
    var svg = document.createElementNS(SVGNS, "svg");
    svg.setAttribute("class", "stat-ring");
    svg.setAttribute("viewBox", "0 0 84 84");
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = '<circle class="ring-track" cx="42" cy="42" r="36"/><circle class="ring-fill" cx="42" cy="42" r="36" pathLength="100"/>';
    item.insertBefore(svg, item.firstChild);
    var mo = new MutationObserver(function () { item.classList.add("counting"); mo.disconnect(); });
    mo.observe(counter, { childList: true, characterData: true, subtree: true });
  });

  if (reduceMotion) return;

  var docEl = document.documentElement;
  var desktop = window.matchMedia("(min-width: 900px)");

  /* ---------- Heartbeat page curtain (builder lives in the inline <head> script) ---------- */
  var CK = "cic-curtain";
  try { sessionStorage.removeItem(CK); } catch (e) {}
  var removeCurtains = function () {
    document.querySelectorAll(".cic-curtain").forEach(function (c) { c.remove(); });
    docEl.classList.remove("cc-revealing");
  };
  var liftCurtain = function (c) {
    c.classList.remove("is-arrive", "is-go");
    c.classList.add("is-leave");
    docEl.classList.add("cc-revealing");
    setTimeout(function () { c.remove(); }, 920);
    setTimeout(function () { docEl.classList.remove("cc-revealing"); }, 1350);
  };
  var arriving = window.__cicArrive;
  if (arriving && arriving.parentNode) setTimeout(function () { liftCurtain(arriving); }, 160);
  window.addEventListener("pageshow", function (e) { if (e.persisted) removeCurtains(); });

  // Name the destination: its menu entry if it has one, otherwise the link's own short text.
  var curtainLabel = function (a, url) {
    var src = Array.prototype.filter.call(document.querySelectorAll(".nav a[href]"), function (n) {
      return new URL(n.href, location.href).pathname === url.pathname;
    })[0];
    if (!src && a.classList.contains("btn")) return "";
    var t = ((src || a).textContent || "").replace(/\s+/g, " ").trim();
    if (t.length > 32) return "";
    return /^[A-Z ]{4,}$/.test(t) ? t.charAt(0) + t.slice(1).toLowerCase() : t;
  };

  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (typeof window.cicCurtain !== "function") return;
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a || a.target && a.target !== "_self" || a.hasAttribute("download")) return;
    var raw = a.getAttribute("href");
    if (!raw || raw.charAt(0) === "#") return;
    var url;
    try { url = new URL(a.href, location.href); } catch (err) { return; }
    if (url.origin !== location.origin || !/^https?:$/.test(url.protocol)) return;
    if (url.pathname === location.pathname && url.search === location.search) return;   // same page / in-page anchor
    if (/\.(pdf|jpe?g|png|webp|zip)$/i.test(url.pathname)) return;
    e.preventDefault();
    var label = curtainLabel(a, url);
    try { sessionStorage.setItem(CK, label); } catch (err) {}
    removeCurtains();
    window.cicCurtain(label, "go");
    setTimeout(function () { location.href = url.href; }, 880);
    setTimeout(removeCurtains, 4500);   // safety net if navigation is cancelled
  });

  /* ---------- Stacking action cards (desktop) ---------- */
  var actions = document.getElementById("our-actions");
  if (actions && slider) {
    var cards = Array.prototype.slice.call(slider.querySelectorAll(".slide"));
    cards.forEach(function (c, i) { c.style.setProperty("--i", i); });
    var stackTick = false;
    var stackUpdate = function () {
      stackTick = false;
      if (!actions.classList.contains("stack-mode")) return;
      cards.forEach(function (c, i) {
        var next = cards[i + 1];
        var p = 0;
        if (next) {
          var r = c.getBoundingClientRect(), n = next.getBoundingClientRect();
          p = Math.min(Math.max((r.bottom - n.top) / r.height, 0), 1);
        }
        c.style.setProperty("--sc", (1 - p * 0.06).toFixed(4));
        c.style.setProperty("--br", (1 - p * 0.18).toFixed(4));
      });
    };
    var setStack = function () {
      actions.classList.toggle("stack-mode", desktop.matches);
      slider.scrollLeft = 0;
      stackUpdate();
    };
    window.addEventListener("scroll", function () { if (!stackTick) { stackTick = true; requestAnimationFrame(stackUpdate); } }, { passive: true });
    if (desktop.addEventListener) desktop.addEventListener("change", setStack);
    setStack();
  }

  /* ---------- Zoom-through gallery (desktop) ---------- */
  var facility = document.querySelector(".facility");
  var fgrid = facility && facility.querySelector(".facility-grid");
  if (fgrid && desktop.matches && fgrid.querySelector(".t-a")) {
    var stage = document.createElement("div");
    stage.className = "zoom-stage";
    while (fgrid.firstChild) stage.appendChild(fgrid.firstChild);
    fgrid.appendChild(stage);
    var tileA = stage.querySelector(".t-a");
    var others = [".t-b", ".t-c", ".t-d"].map(function (c) { return stage.querySelector(c); }).filter(Boolean);
    stage.querySelectorAll(".tile").forEach(function (t) {
      t.removeAttribute("data-reveal"); t.classList.remove("is-in"); t.style.removeProperty("--d");
    });
    facility.classList.add("zoom-mode");
    var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
    var clamp01 = function (v) { return Math.min(Math.max(v, 0), 1); };
    var zoomTick = false;
    var zoomUpdate = function () {
      zoomTick = false;
      var r = fgrid.getBoundingClientRect();
      var total = fgrid.offsetHeight - window.innerHeight;
      var p = total > 0 ? clamp01(-r.top / total) : 1;
      tileA.style.setProperty("--a", ease(clamp01(p / 0.5)).toFixed(4));
      others.forEach(function (t, i) {
        t.style.setProperty("--k", ease(clamp01((p - 0.5 - i * 0.1) / 0.25)).toFixed(4));
      });
    };
    window.addEventListener("scroll", function () { if (!zoomTick) { zoomTick = true; requestAnimationFrame(zoomUpdate); } }, { passive: true });
    window.addEventListener("resize", zoomUpdate);
    zoomUpdate();
  }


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
      var onSlider = slider && slider.contains(t) && !slider.closest(".stack-mode") && !t.closest("a, button, .action-ctrl");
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
