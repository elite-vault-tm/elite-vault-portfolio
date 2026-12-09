/* =====================================================================
   THE ELITE VAULT  |  INQUIRY PAGE BEHAVIOR
   Sends inquiries to the Formspree form set in site-config.js
   (inquiryFormEndpoint). No secrets live in this file.
   ===================================================================== */
(function () {
  "use strict";

  var CONFIG = window.SITE_CONFIG || {};
  var LIBRARY = window.VIDEO_LIBRARY || [];
  var ENDPOINT = (CONFIG.inquiryFormEndpoint || "").trim();
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var DRAFT_KEY = "ev-inquiry-draft";
  var SENT_KEY = "ev-inquiry-sent";
  var loadedAt = Date.now();

  /* ---------------- which form: regular inquiry or campaign application ---------------- */
  var CAMPAIGN = window.CAMPAIGN_CONFIG || null;
  var spotCfg = CONFIG.campaignUpgrade || {};
  var SPOTS_TOTAL = parseInt(spotCfg.spotsTotal, 10) || 5;
  var SPOTS_OPEN = Math.max(0, Math.min(SPOTS_TOTAL, isNaN(parseInt(spotCfg.spotsAvailable, 10)) ? SPOTS_TOTAL : parseInt(spotCfg.spotsAvailable, 10)));
  var wantsUpgrade = new URLSearchParams(location.search).get("offer") === "upgrade";
  var UPGRADE = !!(wantsUpgrade && CAMPAIGN && SPOTS_OPEN > 0);
  var OFFER_FULL = !!(wantsUpgrade && CAMPAIGN && SPOTS_OPEN === 0);

  function $(s, r) { return (r || document).querySelector(s); }
  function $all(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* ---------------- production artwork ---------------- */
  function ytId(url) {
    if (!url) return null;
    var m = String(url).match(/(?:shorts\/|embed\/|youtu\.be\/|[?&]v=)([\w-]{11})/);
    return m ? m[1] : null;
  }
  function art(v) {
    if (v.coverImage) return v.coverImage;
    var id = ytId(v.youtubeUrl);
    return id ? "https://i.ytimg.com/vi/" + id + "/oardefault.jpg" : "";
  }
  var byId = {};
  LIBRARY.forEach(function (v) { byId[v.id] = v; });
  var withArt = LIBRARY.filter(function (v) { return art(v); });

  function frame(v, cls) {
    var d = document.createElement("div");
    d.className = cls;
    d.style.setProperty("--tone", v.tone || "#1c1a17");
    var src = art(v);
    if (src) d.style.backgroundImage = "url('" + src + "')";
    return d;
  }

  // Hero: four slowly drifting columns of the real productions.
  function buildReel() {
    var cols = $all(".reel__col");
    if (!cols.length || !withArt.length) return;
    cols.forEach(function (col, ci) {
      var list = [];
      for (var i = 0; i < 4; i++) list.push(withArt[(ci * 2 + i) % withArt.length]);
      list.concat(list).forEach(function (v) { col.appendChild(frame(v, "reel__frame")); });
    });
  }

  // Production type cards use matching production artwork.
  function paintTypes() {
    $all(".type[data-cover]").forEach(function (card) {
      var v = byId[card.getAttribute("data-cover")];
      if (!v) return;
      var a = $(".type__art", card);
      a.style.setProperty("--tone", v.tone || "#1c1a17");
      var src = art(v);
      if (src) a.style.backgroundImage = "url('" + src + "')";
    });
  }

  /* ---------------- form helpers ---------------- */
  var form = $("#inquiry-form");
  var alertBox = $("#form-alert");
  var submitBtn = $("#submit-btn");
  var platformBoxes = $all("#platforms input");
  var dateInput = $("#f-date"), dateFlex = $("#f-date-flex");
  var budgetInput = $("#f-budget"), budgetUnsure = $("#f-budget-unsure");

  function newInquiryId() {
    var d = new Date();
    var stamp = d.getFullYear() + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0");
    var rand = Math.random().toString(36).slice(2, 6).toUpperCase();
    return "EV-" + stamp + "-" + rand;
  }

  // Today's date as the earliest completion date.
  (function () {
    var t = new Date();
    dateInput.min = t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0");
  })();

  dateFlex.addEventListener("change", function () {
    dateInput.disabled = dateFlex.checked;
    if (dateFlex.checked) dateInput.value = "";
    clearError("f-date");
    saveDraft();
  });
  budgetUnsure.addEventListener("change", function () {
    budgetInput.disabled = budgetUnsure.checked;
    if (budgetUnsure.checked) budgetInput.value = "";
    clearError("f-budget");
    saveDraft();
  });

  // Exclusive "Not sure yet" pill for platforms.
  platformBoxes.forEach(function (b) {
    b.addEventListener("change", function () {
      if (b.checked && b.value === "Not sure yet") platformBoxes.forEach(function (o) { if (o !== b) o.checked = false; });
      else if (b.checked) platformBoxes.forEach(function (o) { if (o.value === "Not sure yet") o.checked = false; });
      setError("platform", "");
      saveDraft();
    });
  });

  /* ---------------- introductory packages (from packages.js) ---------------- */
  var PK = window.PACKAGES_CONFIG || null;
  var pkgOptions = [];   // { id, name, price }
  function pkgPriceLabel(p) {
    if (!p.price) return "Custom quote";
    return (p.startingAt ? "Starting at " : "") + p.price;
  }
  function buildPackages() {
    var wrap = $("#pkgs");
    // Permanent packages are hidden for now (packages.js showOnSite: false).
    if (!PK || !wrap || PK.showOnSite === false) { var blk = $("#pkg-block"); if (blk) blk.hidden = true; return; }
    PK.packages.forEach(function (p) { pkgOptions.push({ id: p.id, tier: p.tier, name: p.name, price: pkgPriceLabel(p), rec: !!p.recommended, commercial: true }); });
    if (PK.custom) pkgOptions.push({ id: "custom", tier: "Beyond the Packages", name: PK.custom.name, price: PK.custom.priceLabel, commercial: false });
    if (PK.individual) pkgOptions.push({ id: "individual", tier: "Individually", name: "Individual Services", price: "From $99", commercial: false,
      note: PK.individual.items.map(function (it) { return it.name + " " + it.price; }).join(" \u00b7 ") });
    pkgOptions.push({ id: "unsure", tier: "Not sure yet", name: "Help Me Choose", price: "Let's talk", commercial: false, value: "Not sure yet" });
    pkgOptions.forEach(function (o) {
      var lab = document.createElement("label");
      lab.className = "pkgopt";
      lab.innerHTML = '<input type="radio" name="pkg" value="' + o.id + '">' +
        '<span class="pkgopt__box">' +
        '<span class="pkgopt__tier">' + o.tier + (o.rec ? ' <span class="pkgopt__rec">' + (PK.recommendedLabel || "Recommended") + "</span>" : "") + "</span>" +
        '<span class="pkgopt__name">' + o.name + "</span>" +
        '<span class="pkgopt__price">' + o.price + "</span></span>";
      wrap.appendChild(lab);
    });
    $all('input[name="pkg"]').forEach(function (r) {
      r.addEventListener("change", function () { onPackage(r.value, true); saveDraft(); });
    });
  }
  function pkgById(id) { return pkgOptions.filter(function (o) { return o.id === id; })[0]; }
  function onPackage(id, fromUser) {
    var o = pkgById(id);
    var note = $("#pkg-note");
    if (!o) { if (note) note.textContent = ""; return; }
    // The three packages are travel commercials.
    if (o.commercial) {
      var c = $('.type input[data-service="commercial"]');
      if (c && !c.checked) { c.checked = true; $("#type-err").textContent = ""; }
    }
    if (note) note.textContent = o.commercial ? (PK.sharedNote || "") : (o.id === "custom" ? PK.custom.copy : (o.note || ""));
    updateChapters();
  }
  // Choosing a series or storytelling production moves a package choice to Custom Production.
  $all('input[name="Production type"]').forEach(function (r) {
    r.addEventListener("change", function () {
      var sel = $('input[name="pkg"]:checked');
      if (!sel) return;
      var o = pkgById(sel.value);
      if (o && o.commercial && r.value !== "Custom Travel Commercial" && r.value !== "Help Me Decide") {
        var cu = $('input[name="pkg"][value="custom"]');
        if (cu) { cu.checked = true; onPackage("custom"); }
      }
    });
  });

  // Preselect from the portfolio button (?service=... or ?package=...)
  function preselect() {
    var q = new URLSearchParams(location.search);
    var svc = q.get("service");
    if (svc) {
      var r = $('.type input[data-service="' + svc + '"]');
      if (r) r.checked = true;
    }
    var pk = q.get("package");
    if (pk) {
      var pr = $('input[name="pkg"][value="' + pk.replace(/[^a-z]/gi, "") + '"]');
      if (pr) { pr.checked = true; onPackage(pr.value); }
    }
  }

  /* ---------------- validation ---------------- */
  function setError(key, msg) {
    var err = document.getElementById(key + "-err");
    if (err) err.textContent = msg || "";
    var input = document.getElementById(key);
    if (input) {
      var f = input.closest(".field");
      if (f) f.classList.toggle("is-invalid", !!msg);
      if (msg) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid");
      input.setAttribute("aria-describedby", key + "-err");
    }
  }
  function clearError(key) { setError(key, ""); }

  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function validate() {
    var problems = [];
    function need(id, msg) {
      var el = document.getElementById(id);
      if (!el.value.trim()) { setError(id, msg); problems.push(el); } else clearError(id);
    }
    need("f-name", "Please share your name.");
    need("f-business", "Please share your agency or business name.");
    var email = $("#f-email");
    if (!email.value.trim()) { setError("f-email", "Please share your email so I can reply."); problems.push(email); }
    else if (!EMAIL.test(email.value.trim())) { setError("f-email", "That email doesn't look quite right."); problems.push(email); }
    else clearError("f-email");

    if (UPGRADE) return validateUpgrade(problems);

    if (!$('input[name="Production type"]:checked')) {
      $("#type-err").textContent = "Choose what you'd like to create, or pick Help Me Decide.";
      problems.push($('input[name="Production type"]'));
    } else $("#type-err").textContent = "";

    need("f-details", "Tell me a little about what you're promoting.");
    need("f-audience", "Who do you want this video to reach?");
    if (!platformBoxes.some(function (b) { return b.checked; })) {
      setError("platform", "Choose at least one place, or Not sure yet.");
      problems.push(platformBoxes[0]);
    }
    // Website, completion date and budget are optional.
    clearError("f-site"); clearError("f-date"); clearError("f-budget");
    return problems;
  }

  var LINK = /^(https?:\/\/)?[^\s.]+\.[^\s]{2,}$/i;
  var readyBoxes = $all("#ready-list input");
  function validateUpgrade(problems) {
    function need(id, msg, test) {
      var el = document.getElementById(id);
      var v = el.value.trim();
      if (!v) { setError(id, msg); problems.push(el); }
      else if (test && !test.test(v)) { setError(id, "That link doesn't look quite right. Please paste the full address."); problems.push(el); }
      else clearError(id);
    }
    need("f-destination", "Which destination is this campaign promoting?");
    need("f-departure", "Please add the departure date.");
    need("f-flyer", "Please share a link to your current flyer.", LINK);
    // A separate trip landing page is optional; check it only if one was given.
    var land = document.getElementById("f-landing");
    if (land.value.trim() && !LINK.test(land.value.trim())) { setError("f-landing", "That link doesn't look quite right. Please paste the full address, or leave it blank."); problems.push(land); }
    else clearError("f-landing");
    need("f-booking", "Please share your booking link.", LINK);
    var allReady = readyBoxes.every(function (b) { return b.checked; });
    $("#ready-list").classList.toggle("is-invalid", !allReady);
    if (!allReady) { $("#ready-err").textContent = "All five need to be in place for this offer. If something isn't ready yet, a regular production inquiry is the better fit."; problems.push(readyBoxes.filter(function (b) { return !b.checked; })[0]); }
    else $("#ready-err").textContent = "";
    if (!$("#f-terms").checked) { $("#f-terms-err").textContent = "Please review and agree to the production terms."; problems.push($("#f-terms")); }
    else $("#f-terms-err").textContent = "";
    if (!$("#f-portfolio").checked) { $("#f-portfolio-err").textContent = "Portfolio permission is required for this introductory offer."; problems.push($("#f-portfolio")); }
    else $("#f-portfolio-err").textContent = "";
    clearError("f-site");
    return problems;
  }
  $all('[data-mode="upgrade"] input[type="checkbox"], [data-mode="upgrade"] input[type="radio"]').forEach(function (b) {
    b.addEventListener("change", function () {
      if (readyBoxes.every(function (x) { return x.checked; })) { $("#ready-list").classList.remove("is-invalid"); $("#ready-err").textContent = ""; }
      if (b.id === "f-terms" && b.checked) $("#f-terms-err").textContent = "";
      if (b.id === "f-portfolio" && b.checked) $("#f-portfolio-err").textContent = "";
      saveDraft();
    });
  });

  $all(".field__input").forEach(function (i) {
    i.addEventListener("input", function () { if (i.closest(".field").classList.contains("is-invalid")) clearError(i.id); saveDraft(); });
  });
  $all('input[name="Production type"]').forEach(function (r) {
    r.addEventListener("change", function () { $("#type-err").textContent = ""; saveDraft(); updateChapters(); });
  });

  /* ---------------- draft (survives a refresh in this tab) ---------------- */
  function collect() {
    var data = {};
    $all(".field__input").forEach(function (i) { data[i.id] = i.value; });
    var t = $('input[name="Production type"]:checked');
    data.type = t ? t.value : "";
    var pk = $('input[name="pkg"]:checked');
    data.pkg = pk ? pk.value : "";
    data.platforms = platformBoxes.filter(function (b) { return b.checked; }).map(function (b) { return b.value; });
    data.dateFlex = dateFlex.checked;
    data.budgetUnsure = budgetUnsure.checked;
    data.inquiryId = $("#f-inquiry-id").value;
    data.boxes = $all('[data-mode="upgrade"] input[type="checkbox"]').filter(function (b) { return b.checked; }).map(function (b) { return b.id; });
    return data;
  }
  function saveDraft() {
    try { sessionStorage.setItem(DRAFT_KEY, JSON.stringify(collect())); } catch (e) {}
    updateChapters();
  }
  function restoreDraft() {
    var d;
    try { d = JSON.parse(sessionStorage.getItem(DRAFT_KEY) || "null"); } catch (e) {}
    $("#f-inquiry-id").value = (d && d.inquiryId) || newInquiryId();
    if (!d) return;
    Object.keys(d).forEach(function (k) { var el = document.getElementById(k); if (el && "value" in el && typeof d[k] === "string") el.value = d[k]; });
    if (d.type) { var r = $('input[name="Production type"][value="' + d.type + '"]'); if (r) r.checked = true; }
    if (d.pkg) { var pr = $('input[name="pkg"][value="' + d.pkg + '"]'); if (pr) { pr.checked = true; onPackage(d.pkg); } }
    platformBoxes.forEach(function (b) { b.checked = (d.platforms || []).indexOf(b.value) > -1; });
    dateFlex.checked = !!d.dateFlex; dateInput.disabled = dateFlex.checked;
    budgetUnsure.checked = !!d.budgetUnsure; budgetInput.disabled = budgetUnsure.checked;
    (d.boxes || []).forEach(function (id) { var b = document.getElementById(id); if (b) b.checked = true; });
  }

  /* ---------------- chapter progress ---------------- */
  var chapters, navItems;
  function chapterDone(ch) {
    var n = ch.getAttribute("data-ch");
    if (UPGRADE) {
      if (n === "1") return ["f-name", "f-business", "f-email"].every(function (id) { return document.getElementById(id).value.trim(); });
      if (n === "2") return ["f-destination", "f-departure", "f-flyer", "f-booking"].every(function (id) { return document.getElementById(id).value.trim(); });
      if (n === "3") return readyBoxes.every(function (b) { return b.checked; });
      if (n === "4") return $("#f-terms").checked && $("#f-portfolio").checked;
      return false;
    }
    if (n === "1") return ["f-name", "f-business", "f-email"].every(function (id) { return document.getElementById(id).value.trim(); });
    if (n === "2") return !!$('input[name="Production type"]:checked');
    if (n === "3") return $("#f-details").value.trim() && $("#f-audience").value.trim() && platformBoxes.some(function (b) { return b.checked; });
    // Chapter 4 is optional: it counts once the earlier chapters are complete.
    if (n === "4") return ["1", "2", "3"].every(function (k) { return chapterDone($('.chapter[data-ch="' + k + '"]')); });
    return false;
  }
  function updateChapters() {
    var done = 0;
    chapters.forEach(function (ch, i) {
      var ok = chapterDone(ch);
      if (ok) done++;
      if (navItems[i]) navItems[i].classList.toggle("is-done", !!ok);
    });
    var meter = $("#chapter-meter");
    if (meter) meter.style.height = Math.round((done / 4) * 100) + "%";
  }
  function watchChapters() {
    if (!("IntersectionObserver" in window) || reduceMotion) { chapters.forEach(function (c) { c.classList.add("is-in"); }); return; }
    var reveal = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); reveal.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.05 });
    chapters.forEach(function (c) { reveal.observe(c); });
    var active = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var n = e.target.getAttribute("data-ch");
        navItems.forEach(function (li) { li.classList.toggle("is-active", li.getAttribute("data-ch") === n); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    chapters.forEach(function (c) { active.observe(c); });
  }

  /* ---------------- duplicate guard ---------------- */
  function fingerprint(d) {
    return [d["f-email"], d["f-business"], UPGRADE ? "upgrade" : d.type, UPGRADE ? d["f-flyer"] : d["f-details"]].join("|").toLowerCase().replace(/\s+/g, " ").trim();
  }
  function recentlySent(fp) {
    try {
      var s = JSON.parse(localStorage.getItem(SENT_KEY) || "null");
      return s && s.fp === fp && Date.now() - s.at < 24 * 3600 * 1000 ? s : null;
    } catch (e) { return null; }
  }
  function markSent(fp, id) {
    try { localStorage.setItem(SENT_KEY, JSON.stringify({ fp: fp, at: Date.now(), id: id })); } catch (e) {}
  }

  /* ---------------- submit ---------------- */
  var sending = false;

  function showAlert(html) {
    alertBox.innerHTML = html;
    alertBox.hidden = false;
    alertBox.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
  }

  function setSending(on) {
    sending = on;
    submitBtn.classList.toggle("is-sending", on);
    submitBtn.setAttribute("aria-busy", on ? "true" : "false");
    $(".submit__text", submitBtn).textContent = on ? (UPGRADE ? "Sending Your Application..." : "Sending Your Story...") : (UPGRADE ? "Submit My Application" : "Submit My Project Inquiry");
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (sending) return;
    alertBox.hidden = true;

    var problems = validate();
    if (problems.length) {
      showAlert("<strong>A few details are still needed.</strong>Please check the highlighted fields below.");
      setTimeout(function () { problems[0].focus({ preventScroll: false }); }, 350);
      return;
    }

    // Combine the friendly inputs into the values that get recorded.
    $("#f-platforms").value = platformBoxes.filter(function (b) { return b.checked; }).map(function (b) { return b.value; }).join(", ");
    var dParts = dateInput.value.split("-");
    $("#f-date-out").value = dateFlex.checked ? "Flexible" : (dParts.length === 3 ? (+dParts[1]) + "/" + (+dParts[2]) + "/" + dParts[0] : "");
    $("#f-budget-out").value = budgetUnsure.checked ? "Not sure yet" : budgetInput.value.trim();
    // Package and the price shown to the visitor at the moment they sent it.
    var pkSel = $('input[name="pkg"]:checked');
    var pkO = pkSel ? pkgById(pkSel.value) : null;
    $("#f-package").value = pkO ? (pkO.value || pkO.name) : "Not sure yet";
    $("#f-package-price").value = pkO && pkO.id !== "unsure" ? pkO.price : "";

    if (UPGRADE) {
      var dp = $("#f-departure").value.split("-");
      $("#f-departure-out").value = dp.length === 3 ? (+dp[1]) + "/" + (+dp[2]) + "/" + dp[0] : "";
      $("#f-ready-out").value = "Confirmed";
      $("#f-terms-out").value = "Agreed";
      $("#f-portfolio-out").value = "Granted";
      $("#u-package").value = CAMPAIGN.packageName;
      $("#u-package-price").value = CAMPAIGN.priceLabel;
      updateTotal();
    }

    var draft = collect();
    var fp = fingerprint(draft);
    var id = $("#f-inquiry-id").value;
    var prior = recentlySent(fp);
    if (prior) { celebrate(draft, prior.id, "duplicate"); return; }

    // Spam trap filled in, or a bot that "filled" the form instantly.
    if (form.elements._gotcha.value || Date.now() - loadedAt < 2500) { celebrate(draft, id, "quiet"); return; }

    if (!ENDPOINT) { celebrate(draft, id, "preview"); return; }

    var data = new FormData(form);
    data.set("_subject", UPGRADE
      ? "New Travel Campaign Upgrade Application | " + $("#f-total-out").value + ($("#f-narration").checked ? " with narration" : "") + " | " + draft["f-destination"] + " | " + draft["f-business"]
      : "New Elite Vault Project Inquiry | " + draft.type + " | " + draft["f-business"]);
    data.set("_replyto", draft["f-email"].trim());
    // Airtable "Submission date" column (date only, visitor's local date).
    var now = new Date();
    data.set("Submission date", now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0"));

    setSending(true);
    var controller = "AbortController" in window ? new AbortController() : null;
    var timer = setTimeout(function () { if (controller) controller.abort(); }, 20000);

    fetch(ENDPOINT, { method: "POST", body: data, headers: { Accept: "application/json" }, signal: controller ? controller.signal : undefined })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (body) { return { ok: res.ok, body: body }; });
      })
      .then(function (r) {
        clearTimeout(timer);
        setSending(false);
        if (r.ok) {
          markSent(fp, id);
          celebrate(draft, id, "sent");
        } else {
          var detail = r.body && r.body.errors && r.body.errors.length
            ? r.body.errors.map(function (x) { return x.message; }).join(" ")
            : "";
          failed(detail);
        }
      })
      .catch(function () { clearTimeout(timer); setSending(false); failed(""); });
  });

  function failed(detail) {
    var contact = (CONFIG.contact && CONFIG.contact.email) ? ' You can also email <a href="mailto:' + CONFIG.contact.email + '">' + CONFIG.contact.email + "</a>." : "";
    showAlert("<strong>Your inquiry didn't go through.</strong>" +
      (detail ? detail + " " : "Something interrupted the connection. ") +
      "Your answers are still here, so please try again in a moment." + contact);
  }

  /* ---------------- confirmation ---------------- */
  function celebrate(d, id, mode) {
    var done = $("#done");
    var frames = $("#done-frames");
    if (!frames.children.length && withArt.length) {
      var picks = withArt.slice(0, 5);
      var rot = [-8, -4, 0, 4, 8], yy = ["30px", "-10px", "-30px", "-10px", "30px"];
      picks.forEach(function (v, i) {
        var f = frame(v, "done__frame");
        f.style.setProperty("--i", i);
        f.style.setProperty("--r", rot[i] + "deg");
        f.style.setProperty("--y", yy[i]);
        frames.appendChild(f);
      });
    }
    var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
    if (UPGRADE) {
      $(".done__content .eyebrow").textContent = "Application Received";
      $("#done-title").innerHTML = '<span class="line"><span class="line__in" style="--d:1">Your Campaign</span></span>' +
        '<span class="line"><span class="line__in line__in--gold" style="--d:2"><em>Is in Good Hands.</em></span></span>';
      $(".done__copy").innerHTML = "Thank you for applying. Your application has been received, and <strong>no payment has been collected</strong>. I'll personally review your campaign and respond within two business days. Your spot is secured only after your application is approved and payment is received.";
      $("#done-summary").innerHTML =
        "<dt>Reference</dt><dd>" + esc(id) + "</dd>" +
        "<dt>Offer</dt><dd>" + esc(CAMPAIGN.name) + "</dd>" +
        "<dt>Campaign total</dt><dd>" + esc($("#f-total-out").value + ($("#f-narration").checked ? " (with narration)" : "")) + "</dd>" +
        "<dt>Destination</dt><dd>" + esc(d["f-destination"]) + "</dd>" +
        "<dt>Business</dt><dd>" + esc(d["f-business"]) + "</dd>";
      var sec = $(".done .cta-row .btn--line");
      if (sec) { sec.href = "campaign-upgrade.html"; sec.textContent = "Back to the Campaign Upgrade"; }
    } else
    $("#done-summary").innerHTML =
      "<dt>Reference</dt><dd>" + esc(id) + "</dd>" +
      "<dt>Production</dt><dd>" + esc(d.type) + "</dd>" +
      ($("#f-package").value && $("#f-package").value !== "Not sure yet" ? "<dt>Package</dt><dd>" + esc($("#f-package").value) + "</dd>" : "") +
      "<dt>Business</dt><dd>" + esc(d["f-business"]) + "</dd>";

    var note = $("#done-preview");
    if (mode === "preview") {
      note.hidden = false;
      note.innerHTML = "<strong>Development preview:</strong> nothing was sent. Once the Elite Vault Formspree form is connected in <code>site-config.js</code>, this button delivers the inquiry.";
    } else if (mode === "duplicate") {
      note.hidden = false;
      note.textContent = "This inquiry was already received, so it wasn't sent twice.";
    } else note.hidden = true;

    try { sessionStorage.removeItem(DRAFT_KEY); } catch (e) {}
    done.hidden = false;
    document.documentElement.classList.add("player-open");
    void done.offsetWidth;
    done.classList.add("is-open");
    setTimeout(function () { $("#done-title").focus(); }, 60);
  }

  /* ---------------- nav + boot ---------------- */
  var nav = $(".nav");
  function onScroll() { nav.classList.toggle("is-solid", window.scrollY > 40); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var y = $("#year"); if (y) y.textContent = new Date().getFullYear();
  if (!ENDPOINT && CONFIG.previewMode !== false) {
    var pn = $("#preview-notice");
    pn.hidden = false;
    pn.innerHTML = "<strong>Development preview:</strong> the Elite Vault Formspree form isn't connected yet, so submitting shows the confirmation without sending anything.";
  }

  function applyMode() {
    $all("[data-mode]").forEach(function (fs) {
      var on = fs.getAttribute("data-mode") === (UPGRADE ? "upgrade" : "standard");
      fs.hidden = !on;
      fs.disabled = !on;   // disabled chapters are never sent
    });
    $all("[data-upgrade]").forEach(function (n) { n.hidden = !UPGRADE; });
    $all("[data-standard]").forEach(function (n) { n.hidden = UPGRADE; });
    if (UPGRADE) {
      document.body.classList.add("is-upgrade");
      document.title = "Apply: The Travel Campaign Upgrade | The Elite Vault Creative Productions";
      $(".inq-hero").setAttribute("aria-labelledby", "inq-title");
      var sl = $("[data-spots-line]"); if (sl) sl.textContent = SPOTS_OPEN + " of " + SPOTS_TOTAL + " spots available";
      var names = ["You & Your Business", "Your Trip Campaign", "Campaign Ready Check", "Your Campaign & Terms", "Final Details"];
      $all("#chapter-list .chapters__name").forEach(function (n, i) { if (names[i]) n.textContent = names[i]; });
      $(".submit__text", submitBtn).textContent = "Submit My Application";
      var sn = $(".submit__note"); if (sn) sn.textContent = "No payment required to apply. Spots are secured once I approve your campaign and payment is received.";
      var back = $(".inq-back"); if (back) { back.href = "campaign-upgrade.html"; back.innerHTML = '<span aria-hidden="true">&larr;</span> Back to the Campaign Upgrade'; }
      var dmin = new Date();
      $("#f-departure").min = dmin.getFullYear() + "-" + String(dmin.getMonth() + 1).padStart(2, "0") + "-" + String(dmin.getDate()).padStart(2, "0");
    }
    if (OFFER_FULL) {
      var mn = $("#mode-note");
      mn.hidden = false;
      mn.textContent = "The Travel Campaign Upgrade introductory round is full. You're welcome to send a regular production inquiry below.";
    }
    chapters = $all(".chapter").filter(function (c) { return !c.hidden; });
    navItems = $all("#chapter-list li");
  }

  /* ---------------- optional narration upgrade: one form, one total ---------------- */
  function updateTotal() {
    var box = $("#f-narration");
    if (!box) return;
    var n = CAMPAIGN && CAMPAIGN.narration ? CAMPAIGN.narration : { total: "$149" };
    var base = (CAMPAIGN && CAMPAIGN.price) || "$99";
    var total = box.checked ? n.total : base;
    $("#addon-total").textContent = total;
    $("#f-total-out").value = total;
    $("#f-narration-out").value = box.checked ? "Added (+$50)" : "Not added";
    $("#addon").classList.toggle("is-on", box.checked);
  }
  var narrBox = $("#f-narration");
  if (narrBox) narrBox.addEventListener("change", updateTotal);

  applyMode();
  buildReel();
  paintTypes();
  buildPackages();
  restoreDraft();
  updateTotal();
  preselect();
  watchChapters();
  updateChapters();
  requestAnimationFrame(function () { document.body.classList.remove("is-loading"); });
  setTimeout(function () { document.body.classList.remove("is-loading"); }, 300);
})();
