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
  var spotCfg = SITE.campaignUpgrade || {};
  var SPOTS_TOTAL = parseInt(spotCfg.spotsTotal, 10) || 5;
  var SPOTS_OPEN = clamp(parseInt(spotCfg.spotsAvailable, 10), 0, SPOTS_TOTAL);
  if (isNaN(SPOTS_OPEN)) SPOTS_OPEN = SPOTS_TOTAL;
  var CLOSED = SPOTS_OPEN === 0;
  window.CAMPAIGN_STATE = { spotsOpen: SPOTS_OPEN, spotsTotal: SPOTS_TOTAL, closed: CLOSED };


  function spotsText() {
    return CLOSED ? "All Five Introductory Spots Have Been Claimed." : SPOTS_OPEN + " of " + SPOTS_TOTAL + " Spots Available";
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
    if (fin) fin.textContent = "Thank you to the five advisors who joined the introductory round. For any other project, start a general creative production inquiry anytime.";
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
      // Only one commercial with sound at a time: pause any other one first.
      $all(".cu-phone iframe").forEach(function (other) {
        try { other.contentWindow.postMessage('{"event":"command","func":"pauseVideo","args":""}', "*"); } catch (e) {}
      });
      var f = document.createElement("iframe");
      // The animated subtitles are part of each video, so don't ask YouTube for its own
      // captions on top (viewers can still turn them on with YouTube's CC button).
      f.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&playsinline=1&rel=0&modestbranding=1&cc_load_policy=0&iv_load_policy=3&enablejsapi=1";
      f.title = btn.getAttribute("data-title") || C.barbados.title;
      f.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      f.referrerPolicy = "strict-origin-when-cross-origin";
      f.allowFullscreen = true;
      f.addEventListener("load", function () {
        var post = function (m) { try { f.contentWindow.postMessage(JSON.stringify(m), "*"); } catch (e) {} };
        post({ event: "listening", id: 1, channel: "widget" });
        [700, 1600, 3200].forEach(function (t) {
          setTimeout(function () {
            post({ event: "command", func: "unloadModule", args: ["captions"] });
            post({ event: "command", func: "unloadModule", args: ["cc"] });
          }, t);
        });
      });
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

    $all("video[data-preview]").forEach(function (v) {
      if (v.closest("#roll-phone")) return;   // the showcase starts its video when the photos land
      wirePreview(v);
    });

    /* ----- the deliverables ----- */
    C.deliverables.forEach(function (d) {
      var item = $('.cu-svc[data-item="' + d.id + '"]');
      if (!item) return;
      var g = $("[data-graphics]", item);
      if (g && d.graphics) g.innerHTML = d.graphics.map(function (x) { return "<span>" + esc(x.name) + "</span>"; }).join("");
    });

    // Each deliverable lands with its own gold checkmark as the visitor scrolls.
    observe($all(".cu-svc"), function (n) { n.classList.add("is-in"); }, { rootMargin: "0px 0px -12% 0px", threshold: 0 });

    observe($all("#reveal"), function (r) { r.classList.add("is-in"); }, { threshold: 0.25 });

    /* ----- sample graphics: tap to enlarge ----- */
    var lb = $("#lightbox"), stage = $("#lightbox-stage");
    var gBtns = $all(".cu-g-btn");
    if (lb && stage && typeof lb.showModal === "function") {
      var cur = 0, opener = null;
      var show = function (i) {
        cur = (i + gBtns.length) % gBtns.length;
        stage.innerHTML = "";
        var g = $(".cu-g", gBtns[cur]).cloneNode(true);
        $all("img", g).forEach(function (im) { im.loading = "eager"; });
        stage.appendChild(g);
        lb.setAttribute("aria-label", gBtns[cur].getAttribute("aria-label").replace(/^Enlarge /, ""));
      };
      gBtns.forEach(function (b, i) {
        b.addEventListener("click", function () { opener = b; show(i); lb.showModal(); });
      });
      $all(".cu-lightbox__nav", lb).forEach(function (b) {
        b.addEventListener("click", function () { show(cur + parseInt(b.getAttribute("data-step"), 10)); });
      });
      $(".cu-lightbox__close", lb).addEventListener("click", function () { lb.close(); });
      lb.addEventListener("click", function (e) { if (e.target === lb) lb.close(); });
      lb.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight") show(cur + 1);
        if (e.key === "ArrowLeft") show(cur - 1);
      });
      lb.addEventListener("close", function () { stage.innerHTML = ""; if (opener) opener.focus(); });
    } else {
      gBtns.forEach(function (b) { b.disabled = true; });
    }

    /* ----- seats ----- */
    var seats = $("#seats");
    if (seats) {
      var seatPhotos = ["barbados-02", "barbados-05", "barbados-08", "barbados-10", "barbados-12"];
      for (var s = 0; s < SPOTS_TOTAL; s++) {
        var taken = s >= SPOTS_OPEN;
        var li = document.createElement("li");
        li.className = "cu-seat" + (taken ? " is-taken" : "");
        li.innerHTML = '<img src="assets/campaign/photos/' + seatPhotos[s % seatPhotos.length] + '.webp" alt="" loading="lazy">' +
          "<b>0" + (s + 1) + "</b><span>" + (taken ? "Reserved" : "Open") + "</span>";
        seats.appendChild(li);
      }
    }

    /* ----- approved portrait for the introduction ----- */
    var pf = $("#why-portrait");
    if (pf && C.portrait && C.portrait.src) {
      pf.innerHTML = '<img src="' + esc(C.portrait.src) + '" alt="' + esc(C.portrait.alt) + '" loading="lazy">';
      pf.hidden = false;
      $(".cu-why").classList.add("has-portrait");
    }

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
        "<small>" + esc(d.short) + "</small></span>";
      list.appendChild(li);
    });
    if (CLOSED) cuf.classList.add("is-closed");
    observe([cuf], function (n) { n.classList.add("is-in"); }, { threshold: 0.18 });
    $all("video[data-preview]", cuf).forEach(wirePreview);
  }
})();
