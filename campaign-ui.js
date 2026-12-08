/* =====================================================================
   THE ELITE VAULT  |  THE TRAVEL CAMPAIGN UPGRADE  (page behavior)
   Runs on campaign-upgrade.html and on the featured section of
   index.html. Content comes from campaign.js; open spots come from
   site-config.js. No secrets live in this file.
   ===================================================================== */
(function () {
  "use strict";

  var C = window.CAMPAIGN_CONFIG;
  if (!C) return;
  var SITE = window.SITE_CONFIG || {};
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function $(s, r) { return (r || document).querySelector(s); }
  function $all(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function money(n) { return "$" + Math.round(n).toLocaleString("en-US"); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ---------- the numbers ---------- */
  var TOTAL = C.deliverables.reduce(function (a, d) { return a + d.value; }, 0);
  var spotCfg = SITE.campaignUpgrade || {};
  var SPOTS_TOTAL = parseInt(spotCfg.spotsTotal, 10) || 5;
  var SPOTS_OPEN = clamp(parseInt(spotCfg.spotsAvailable, 10), 0, SPOTS_TOTAL);
  if (isNaN(SPOTS_OPEN)) SPOTS_OPEN = SPOTS_TOTAL;
  var CLOSED = SPOTS_OPEN === 0;
  window.CAMPAIGN_STATE = { total: TOTAL, spotsOpen: SPOTS_OPEN, spotsTotal: SPOTS_TOTAL, closed: CLOSED };

  $all("[data-total]").forEach(function (n) { n.textContent = money(TOTAL); });

  function spotsText() {
    return CLOSED ? "All Five Spots Are Reserved" : SPOTS_OPEN + " of " + SPOTS_TOTAL + " Spots Available";
  }
  $all("[data-spots-text]").forEach(function (n) { n.textContent = spotsText(); if (CLOSED) n.classList.add("is-closed"); });
  $all("[data-spots-short]").forEach(function (n) { n.textContent = CLOSED ? "Offer closed" : SPOTS_OPEN + " of " + SPOTS_TOTAL + " spots"; });
  $all(".cu-spots-chip__dots").forEach(function (d) {
    for (var i = 0; i < SPOTS_TOTAL; i++) {
      var dot = document.createElement("i");
      if (i >= SPOTS_OPEN) dot.className = "is-taken";
      d.appendChild(dot);
    }
  });

  // When all five spots are reserved, every offer button points to the regular inquiry.
  if (CLOSED) {
    document.documentElement.classList.add("is-closed");
    $all("[data-apply]").forEach(function (a) {
      a.href = "inquiry.html";
      if (a.classList.contains("btn")) a.innerHTML = 'Start a Production Inquiry <span aria-hidden="true" class="arrow">&rarr;</span>';
      else a.textContent = "Start a Production Inquiry";
    });
    var fin = $("#final-cta .cu-final__note");
    if (fin) fin.textContent = "The introductory round is full. Thank you to the five advisors who joined it. You can still start a regular production inquiry anytime.";
  }

  /* ---------- reveal on scroll ---------- */
  function observe(nodes, cb, opts) {
    if (!nodes.length) return;
    if (!("IntersectionObserver" in window) || reduceMotion) { nodes.forEach(function (n) { cb(n); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { cb(e.target); io.unobserve(e.target); } });
    }, opts || { rootMargin: "0px 0px -12% 0px", threshold: 0.12 });
    nodes.forEach(function (n) { io.observe(n); });
  }
  $all(".cu-checks").forEach(function (ul) { $all("li", ul).forEach(function (li, i) { li.style.setProperty("--i", i); }); });

  /* ---------- silent preview videos: play only while visible ---------- */
  function wirePreview(v) {
    if (!v) return;
    if (reduceMotion) { v.removeAttribute("autoplay"); v.pause(); return; }
    if (!("IntersectionObserver" in window)) { v.play().catch(function () {}); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (v.dataset.hold === "1") return;
        if (e.isIntersecting) v.play().catch(function () {}); else v.pause();
      });
    }, { threshold: 0.25 });
    io.observe(v);
  }

  /* ---------- full commercial with sound, in place, stays 9:16 ---------- */
  function wireYouTube(btn) {
    btn.addEventListener("click", function () {
      var phone = btn.closest(".cu-phone");
      if (!phone || phone.classList.contains("is-playing") || $("iframe", phone)) return;   // only ever one player
      var id = btn.getAttribute("data-yt");
      var f = document.createElement("iframe");
      f.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&playsinline=1&rel=0&modestbranding=1";
      f.title = C.barbados.title;
      f.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      f.referrerPolicy = "strict-origin-when-cross-origin";
      f.allowFullscreen = true;
      // Stop the silent preview completely before the commercial (with sound) starts.
      var v = $("video", phone);
      if (v) { v.dataset.hold = "1"; v.pause(); v.removeAttribute("src"); $all("source", v).forEach(function (s) { s.remove(); }); v.load(); v.remove(); }
      phone.appendChild(f);
      phone.classList.add("is-playing");
      phone.dispatchEvent(new CustomEvent("cu:playing", { bubbles: true }));
      f.focus();
    });
  }
  $all(".cu-phone__play").forEach(wireYouTube);

  /* =================================================================
     LANDING PAGE
     ================================================================= */
  var isLanding = document.body.classList.contains("cu-page");

  if (isLanding) {
    var nav = $(".nav");
    var bar = $("#cu-bar");
    var hero = $(".cu-hero");
    var finalCta = $("#final-cta");
    var onScroll = function () {
      nav.classList.toggle("is-solid", window.scrollY > 40);
      if (bar) {
        var past = hero ? hero.getBoundingClientRect().bottom < 0 : window.scrollY > 600;
        var atEnd = finalCta ? finalCta.getBoundingClientRect().top < window.innerHeight * 0.8 : false;
        // Step aside while the commercial or another CTA button is on screen.
        var inView = $all("#roll-phone, #reveal .btn, .cu-avail__cta .btn").some(function (el) {
          var r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < window.innerHeight;
        });
        var on = past && !atEnd && !inView;
        bar.classList.toggle("is-on", on);
        bar.setAttribute("aria-hidden", on ? "false" : "true");
        var b = $("a", bar); if (b) b.tabIndex = on ? 0 : -1;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    var yr = $("#year"); if (yr) yr.textContent = new Date().getFullYear();
    requestAnimationFrame(function () { document.body.classList.remove("is-loading"); });
    setTimeout(function () { document.body.classList.remove("is-loading"); }, 300);

    observe($all(".reveal"), function (n) { n.classList.add("is-in"); });
    observe($all(".cu-checks"), function (n) { n.classList.add("is-in"); });

    $all("video[data-preview]").forEach(function (v) {
      if (v.closest("#roll-phone")) return;   // the showcase starts its video when the photos land
      wirePreview(v);
    });

    /* ----- value stack ----- */
    var shown = {};
    var ledger = $("#ledger-lines");
    C.deliverables.forEach(function (d) {
      if (ledger) {
        var li = document.createElement("li");
        li.setAttribute("data-led", d.id);
        li.innerHTML = "<span>" + esc(d.name.replace(/^The /, "")) + "</span><b>" + money(d.value) + "</b>";
        ledger.appendChild(li);
      }
      var item = $('.cu-item[data-item="' + d.id + '"]');
      if (!item) return;
      $("[data-value]", item).textContent = money(d.value) + " Value";
      $("[data-name]", item).textContent = d.name;
      $("[data-line]", item).textContent = d.line;
      $("[data-detail]", item).textContent = d.detail;
    });
    var maxShown = -1;
    function countTo(el, from, to, ms) {
      if (!el) return;
      if (reduceMotion) { el.textContent = money(to); return; }
      var t0 = null;
      function tick(t) {
        if (!t0) t0 = t;
        var k = clamp((t - t0) / ms, 0, 1);
        var e = 1 - Math.pow(1 - k, 3);
        el.textContent = money(from + (to - from) * e);
        if (k < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }
    observe($all(".cu-item"), function (item) {
      item.classList.add("is-in");
      var id = item.getAttribute("data-item");
      if (shown[id]) return;
      shown[id] = true;
      // The ledger lights up in order, even if the visitor lands mid-page.
      var idx = -1;
      C.deliverables.forEach(function (x, k) { if (x.id === id) idx = k; });
      if (idx <= maxShown) return;
      maxShown = idx;
      C.deliverables.forEach(function (x, k) {
        if (k > idx) return;
        var led = ledger && $('[data-led="' + x.id + '"]', ledger);
        if (led) led.classList.add("is-on");
      });
    }, { rootMargin: "0px 0px -30% 0px", threshold: 0.1 });

    observe($all("#reveal"), function (r) {
      r.classList.add("is-in");
      var n = $("#reveal-total");
      if (n && !reduceMotion) { n.textContent = "$0"; setTimeout(function () { countTo(n, 0, TOTAL, 1400); }, 150); }
    }, { threshold: 0.25 });

    /* ----- seats ----- */
    var seats = $("#seats");
    if (seats) {
      var seatPhotos = ["barbados-02", "barbados-05", "barbados-08", "barbados-10", "barbados-12"];
      for (var s = 0; s < SPOTS_TOTAL; s++) {
        var taken = s >= SPOTS_OPEN;
        var li = document.createElement("li");
        li.className = "cu-seat" + (taken ? " is-taken" : "");
        li.style.setProperty("--i", s);
        li.innerHTML = '<img src="assets/campaign/photos/' + seatPhotos[s % seatPhotos.length] + '.webp" alt="" loading="lazy">' +
          "<b>0" + (s + 1) + "</b><span>" + (taken ? "Reserved" : "Open") + "</span>";
        seats.appendChild(li);
      }
      observe([seats], function (n) { n.classList.add("is-in"); });
    }

    /* ----- AI motion demo ----- */
    var md = $("#motion-demo");
    var mp = $("[data-motion-price]");
    if (mp && C.aiMotion) mp.textContent = C.aiMotion.price;
    if (md && C.aiMotion) {
      if (C.aiMotion.clip) {
        md.innerHTML =
          '<div class="cu-mo" style="--cut:50%">' +
          '<img src="' + esc(C.aiMotion.photo) + '" alt="Original Barbados photograph">' +
          '<video class="cu-mo__after" src="' + esc(C.aiMotion.clip) + '" muted loop playsinline preload="metadata" aria-label="The same photograph as an AI-generated five-second motion scene"></video>' +
          '<span class="cu-mo__tag cu-mo__tag--l">Original photo</span><span class="cu-mo__tag cu-mo__tag--r">AI motion upgrade</span>' +
          '<span class="cu-mo__line" aria-hidden="true"></span>' +
          '<input type="range" min="0" max="100" value="50" aria-label="Compare the original photograph with the AI motion scene">' +
          "</div>" +
          '<p class="cu-mo__cap">Drag to compare. Example of the optional AI Motion Upgrade, made from the original photograph.</p>';
        var box = $(".cu-mo", md), range = $("input", md);
        range.addEventListener("input", function () { box.style.setProperty("--cut", range.value + "%"); });
        wirePreview($("video", md));   // plays only while on screen; never under reduced motion
      } else {
        // No matching motion clip yet: show only the real photograph. Never a stand-in animation.
        md.innerHTML =
          '<div class="cu-mo"><img src="' + esc(C.aiMotion.photo) + '" alt="Original Barbados photograph" loading="lazy">' +
          '<span class="cu-mo__tag cu-mo__tag--l">Original photograph</span></div>' +
          '<p class="cu-mo__cap">One of my original Barbados photographs. With the upgrade, a still like this becomes a moving cinematic scene.</p>';
      }
    }

    /* ----- approved portrait for the introduction ----- */
    var pf = $("#why-portrait");
    if (pf && C.portrait && C.portrait.src) {
      pf.innerHTML = '<img src="' + esc(C.portrait.src) + '" alt="' + esc(C.portrait.alt) + '" loading="lazy">';
      pf.hidden = false;
      $(".cu-why").classList.add("has-portrait");
    }

    /* ----- four stages ----- */
    observe($all("#stages"), function (n) { n.classList.add("is-in"); });

    /* ----- camera roll to commercial ----- */
    var grid = $("#roll-photos");
    var phone = $("#roll-phone");
    var rollVideo = phone && $("video", phone);
    if (grid && phone) {
      var tiles = C.barbados.photos.map(function (name, i) {
        var t = document.createElement("div");
        t.className = "cu-roll__tile";
        t.innerHTML = '<img src="assets/campaign/photos/' + name + '.webp" alt="Original Barbados travel photograph ' + (i + 1) + '" loading="lazy">';
        grid.appendChild(t);
        return t;
      });
      var section = $("#camera-roll");
      var rowEl = $(".cu-roll__grid", section);
      var offsets = [];
      function measure() {
        var pr = phone.getBoundingClientRect();
        var px = pr.left + pr.width / 2, py = pr.top + pr.height / 2;
        offsets = tiles.map(function (t) {
          var r = t.getBoundingClientRect();
          return { x: px - (r.left + r.width / 2), y: py - (r.top + r.height / 2) };
        });
      }
      var landed = false, playing = false;
      function setLanded(on) {
        if (playing || on === landed || !rollVideo) return;
        landed = on;
        if (rollVideo.dataset.hold === "1") return;
        if (on) rollVideo.play().catch(function () {});
        else { rollVideo.pause(); try { rollVideo.currentTime = 0; } catch (e) {} }
      }
      if (reduceMotion) {
        // Static: photos stay in the camera roll; the commercial waits for a tap.
        setLanded(false);
      } else {
        var ticking = false;
        var update = function () {
          ticking = false;
          var r = section.getBoundingClientRect();
          var row = rowEl.getBoundingClientRect();
          var vh = window.innerHeight;
          // 0 as the photos and phone come into view; 1 once that row reaches the top of the screen.
          var p = clamp((vh * 0.78 - row.top) / (vh * 0.78 + row.height * 0.15), 0, 1);
          var n = tiles.length;
          tiles.forEach(function (t, i) {
            // Once the full commercial is playing, every photo stays home in the camera roll.
            var start = 0.18 + (i / n) * 0.5;
            var k = playing ? 0 : clamp((p - start) / 0.22, 0, 1);
            var e = k * k * (3 - 2 * k);
            var o = offsets[i] || { x: 0, y: 0 };
            var img = t.firstChild;
            img.style.transform = "translate(" + (o.x * e).toFixed(1) + "px," + (o.y * e).toFixed(1) + "px) scale(" + (1 - 0.55 * e).toFixed(3) + ")";
            // Fully visible for most of the flight, then dissolves into the frame: gone (not faint) on arrival.
            img.style.opacity = (e < 0.55 ? 1 : clamp((1 - e) / 0.45, 0, 1)).toFixed(3);
            img.style.visibility = k >= 1 ? "hidden" : "";
            t.style.zIndex = k > 0 && k < 1 ? 5 : "";
          });
          setLanded(p > 0.86);
          // Once the visitor is past the showcase, keep the video quiet.
          if (r.bottom < 0 && rollVideo && !rollVideo.paused) rollVideo.pause();
        };
        var req = function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
        phone.addEventListener("cu:playing", function () { playing = true; landed = false; update(); });
        measure();
        window.addEventListener("scroll", req, { passive: true });
        window.addEventListener("resize", function () {
          tiles.forEach(function (t) { t.firstChild.style.transform = "none"; });
          measure(); update();
        });
        window.addEventListener("load", function () { measure(); update(); });
        update();
      }
      grid.style.position = "relative";
      // Each tile keeps a dim copy of its photo, so the camera roll never looks empty.
      tiles.forEach(function (t, i) {
        t.style.overflow = "visible";
        t.style.background = "url('assets/campaign/photos/" + C.barbados.photos[i] + ".webp') center / cover";
        t.style.boxShadow = "inset 0 0 0 999px rgba(10,10,10,0.72)";
      });
    }
  }

  /* =================================================================
     FEATURED SECTION ON THE PORTFOLIO
     ================================================================= */
  var cuf = $("#campaign-upgrade");
  if (cuf) {
    var list = $(".cuf__list", cuf);
    if (list) C.deliverables.forEach(function (d, i) {
      var li = document.createElement("li");
      li.style.setProperty("--i", i);
      li.innerHTML = '<span class="cuf__tick" aria-hidden="true"></span><span class="cuf__item">' + esc(d.name) +
        "<small>" + esc(d.short) + '</small></span><span class="cuf__val">' + money(d.value) + " Value</span>";
      list.appendChild(li);
    });
    if (CLOSED) cuf.classList.add("is-closed");
    observe([cuf], function (n) { n.classList.add("is-in"); }, { threshold: 0.18 });
    $all("video[data-preview]", cuf).forEach(wirePreview);
  }
})();
