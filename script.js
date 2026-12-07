/* =====================================================================
   THE ELITE VAULT  |  SITE BEHAVIOR
   You should not need to edit this file. Videos live in videos.js and
   business details live in site-config.js.
   ===================================================================== */
(function () {
  "use strict";

  var CONFIG = window.SITE_CONFIG || {};
  var CATEGORIES = window.VIDEO_CATEGORIES || [];
  var LIBRARY = window.VIDEO_LIBRARY || [];
  var PREVIEW = CONFIG.previewMode !== false;
  var PLACEHOLDER = "PASTE_YOUTUBE_URL_HERE";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var SERVICES = {
    commercial: { label: "Custom Travel Commercial", cta: "I Want a Commercial Like This" },
    series: { label: "Original Branded Series", cta: "I Want My Own Series" },
    storytelling: { label: "Creative Brand Storytelling", cta: "Let's Tell Your Story" },
    unsure: { label: "Not sure yet", cta: "Let's Create Something" }
  };

  /* ---------------- helpers ---------------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }

  /* ---------------- YouTube link handling ----------------
     Accepts watch, Shorts, youtu.be, embed, live and mobile links. */
  function youTubeId(url) {
    if (!url || typeof url !== "string") return null;
    url = url.trim();
    if (!url || url.indexOf(PLACEHOLDER) !== -1) return null;
    if (/^[\w-]{11}$/.test(url)) return url;
    var m =
      url.match(/(?:youtube(?:-nocookie)?\.com\/(?:shorts|embed|live|v)\/)([\w-]{11})/i) ||
      url.match(/youtu\.be\/([\w-]{11})/i) ||
      url.match(/[?&]v=([\w-]{11})/i);
    return m ? m[1] : null;
  }
  function embedUrl(id) {
    return "https://www.youtube-nocookie.com/embed/" + id +
      "?autoplay=1&playsinline=1&rel=0&modestbranding=1";
  }
  function watchUrl(video) {
    return video.isShort === false
      ? "https://www.youtube.com/watch?v=" + video.ytId
      : "https://www.youtube.com/shorts/" + video.ytId;
  }
  function ratio(r) {
    var p = String(r || "9:16").split(":");
    var w = parseFloat(p[0]) || 9, h = parseFloat(p[1]) || 16;
    return { w: w, h: h, css: w + " / " + h, vertical: h > w };
  }

  /* ---------------- prepare data ---------------- */
  var videos = LIBRARY.map(function (v) {
    var copy = {};
    for (var k in v) copy[k] = v[k];
    copy.ytId = youTubeId(v.youtubeUrl);
    copy.ready = !!copy.ytId;
    copy.isShort = ratio(v.aspectRatio).vertical;
    return copy;
  });
  // In live mode, hide any video that has no link yet.
  if (!PREVIEW) videos = videos.filter(function (v) { return v.ready; });

  function categoryById(id) {
    for (var i = 0; i < CATEGORIES.length; i++) if (CATEGORIES[i].id === id) return CATEGORIES[i];
    return null;
  }
  function videosIn(catId) {
    return videos
      .filter(function (v) { return v.category === catId; })
      .sort(function (a, b) { return (a.order || 99) - (b.order || 99); });
  }
  function featuredOf(list) {
    for (var i = 0; i < list.length; i++) if (list[i].featured) return list[i];
    return list[0] || null;
  }

  /* ---------------- covers ----------------
     Uses (1) your custom cover image, else (2) YouTube's vertical
     thumbnail, else (3) YouTube's standard thumbnail, else (4) an
     elegant title card. Never shows a broken player. */
  function thumbCandidates(v) {
    var list = [];
    if (v.coverImage) list.push(v.coverImage);
    if (v.ytId) {
      if (ratio(v.aspectRatio).vertical) list.push("https://i.ytimg.com/vi/" + v.ytId + "/oardefault.jpg");
      list.push("https://i.ytimg.com/vi/" + v.ytId + "/maxresdefault.jpg");
      list.push("https://i.ytimg.com/vi/" + v.ytId + "/hqdefault.jpg");
    }
    return list;
  }

  function loadCover(img, list, onDone) {
    var i = 0;
    function next() {
      if (i >= list.length) { onDone(false); return; }
      img.src = list[i++];
    }
    img.addEventListener("load", function () {
      // YouTube serves a tiny grey placeholder when a size is missing.
      if (img.naturalWidth && img.naturalWidth <= 120) { next(); return; }
      onDone(true, img.currentSrc || img.src);
    });
    img.addEventListener("error", next);
    next();
  }

  function seriesKicker(v) {
    var cat = categoryById(v.category);
    if (!cat) return "";
    if (cat.layout === "series" && v.episode) return cat.name + " · Ep " + pad(v.episode);
    return cat.name;
  }

  function buildCover(v, opts) {
    opts = opts || {};
    var r = ratio(v.aspectRatio);
    var btn = el(opts.decorative ? "span" : "button", "cover" + (opts.size ? " cover--" + opts.size : ""));
    btn.style.setProperty("--tone", v.tone || "#1c1a17");
    btn.style.setProperty("--ar", r.css);
    if (!opts.decorative) {
      btn.type = "button";
      btn.setAttribute("data-play", v.id);
      btn.setAttribute("aria-label", (v.ready ? "Play " : "Preview ") + v.title);
    }

    var media = el("span", "cover__media");
    var fallback = el("span", "cover__fallback",
      '<span class="cover__fb-kicker">' + esc(seriesKicker(v)) + "</span>" +
      '<span class="cover__fb-title">' + esc(v.title) + "</span>" +
      '<span class="cover__fb-mark">The Elite Vault</span>');
    media.appendChild(fallback);

    var sources = thumbCandidates(v);
    if (sources.length) {
      var img = el("img", "cover__img");
      img.alt = "";
      img.loading = opts.eager ? "eager" : "lazy";
      img.decoding = "async";
      if (v.coverPosition) img.style.objectPosition = v.coverPosition;
      media.appendChild(img);
      loadCover(img, sources, function (ok, src) {
        if (ok) {
          btn.classList.add("has-art");
          if (opts.onArt) opts.onArt(src);
        } else {
          img.remove();
        }
      });
    }
    btn.appendChild(media);

    btn.appendChild(el("span", "cover__play",
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>'));

    if (PREVIEW && !v.ready) btn.appendChild(el("span", "cover__pending", "Link pending"));
    if (PREVIEW && v.titleConfirmed === false) btn.appendChild(el("span", "cover__pending cover__pending--title", "Working title"));
    return btn;
  }

  /* ---------------- HERO ---------------- */
  function renderHero() {
    var mount = $("#hero-feature");
    var aside = $("#hero-aside");
    var ambient = $("#hero-ambient");
    if (!mount) return;

    var reel = CONFIG.showreel || {};
    var reelId = youTubeId(reel.youtubeUrl);
    var heroVideo;
    if (reelId) {
      heroVideo = {
        id: "__showreel", title: reel.title || "Showreel", description: reel.description || "",
        category: "__showreel", ytId: reelId, ready: true, aspectRatio: reel.aspectRatio || "16:9",
        tone: "#1c1a17", isShort: ratio(reel.aspectRatio || "16:9").vertical
      };
      videos.push(heroVideo);
    } else {
      heroVideo = featuredOf(videosIn("commercial")) || videos[0];
    }
    if (!heroVideo) return;

    var r = ratio(heroVideo.aspectRatio);
    mount.classList.toggle("hero__screen--wide", !r.vertical);
    mount.appendChild(buildCover(heroVideo, {
      size: "hero", eager: true,
      onArt: function (src) {
        ambient.style.backgroundImage = "url('" + src + "')";
        ambient.classList.add("is-art");
      }
    }));
    ambient.style.setProperty("--tone", heroVideo.tone || "#123a40");

    var cap = el("div", "now-showing",
      '<span class="now-showing__label">' + (reelId ? "Signature Showreel" : "Featured Production") + "</span>" +
      '<span class="now-showing__title">' + esc(heroVideo.title) + "</span>");
    mount.appendChild(cap);

    // A glimpse of the original series beside the featured production.
    var seriesCat = CATEGORIES.filter(function (c) { return c.layout === "series"; })[0];
    var ep = seriesCat ? featuredOf(videosIn(seriesCat.id)) : null;
    if (ep && aside) {
      var link = el("a", "hero__glimpse");
      link.href = "#series";
      link.setAttribute("aria-label", "Jump to the original series " + seriesCat.name);
      var mini = buildCover(ep, { size: "mini", eager: true, decorative: true });
      mini.setAttribute("aria-hidden", "true");
      link.appendChild(mini);
      link.appendChild(el("span", "hero__glimpse-label",
        '<span>Now streaming</span><strong>' + esc(seriesCat.name) + "</strong>"));
      aside.appendChild(link);
    }
  }

  /* ---------------- COMMERCIALS ---------------- */
  function renderCommercials() {
    var list = videosIn("commercial");
    var feat = featuredOf(list);
    var mount = $("#commercial-feature");
    var note = $("#commercial-note");
    if (!feat || !mount) return;
    mount.appendChild(buildCover(feat, { size: "feature" }));
    note.innerHTML =
      '<p class="production-note__label">Featured production</p>' +
      '<p class="production-note__title">' + esc(feat.title) + "</p>" +
      '<p class="production-note__desc">' + esc(feat.description) + "</p>" +
      '<button type="button" class="text-play" data-play="' + esc(feat.id) + '">' +
      '<span class="text-play__icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg></span>Watch the commercial</button>';

    // Future commercials appear in a row underneath automatically.
    var others = list.filter(function (v) { return v !== feat; });
    var more = $("#commercial-more");
    if (others.length && more) {
      more.hidden = false;
      more.appendChild(el("p", "more-row__label", "More commercials"));
      var rail = el("div", "rail rail--compact");
      others.forEach(function (v) { rail.appendChild(episodeCard(v, false)); });
      more.appendChild(rail);
    }
  }

  /* ---------------- SERIES ---------------- */
  function episodeCard(v, showNumber) {
    var item = el("div", "ep");
    item.appendChild(buildCover(v, { size: "ep" }));
    item.appendChild(el("p", "ep__meta",
      (showNumber && v.episode ? '<span class="ep__num">Episode ' + pad(v.episode) + "</span>" : "") +
      '<span class="ep__title">' + esc(v.title) + "</span>"));
    return item;
  }

  function renderSeries() {
    var mount = $("#series-mount");
    if (!mount) return;
    CATEGORIES.filter(function (c) { return c.layout === "series"; }).forEach(function (cat, idx) {
      var eps = videosIn(cat.id);
      if (!eps.length) return;
      var feat = featuredOf(eps);

      var block = el("div", "series" + (idx ? " series--next" : ""));
      var words = cat.name.split(" ");
      var titleHtml = words.length > 1
        ? '<span class="series__name-a">' + esc(words[0]) + "</span><em>" + esc(words.slice(1).join(" ")) + "</em>"
        : esc(cat.name);

      var top = el("div", "wrap series__top");
      var info = el("div", "series__info reveal");
      info.innerHTML =
        '<p class="series__original">' + esc(cat.seriesLabel || "An Original Series") + "</p>" +
        '<h3 class="series__name">' + titleHtml + "</h3>" +
        '<p class="series__desc">' + esc(cat.seriesDescription || "") + "</p>" +
        '<p class="series__facts"><span>' + eps.length + " Episodes</span><span>Animated</span><span>Vertical Series</span></p>" +
        '<div class="series__featured">' +
          '<p class="series__featured-label">Start here · Episode ' + pad(feat.episode || 1) + "</p>" +
          '<p class="series__featured-title">' + esc(feat.title) + "</p>" +
          '<p class="series__featured-desc">' + esc(feat.description) + "</p>" +
          '<button type="button" class="btn btn--ivory" data-play="' + esc(feat.id) + '">' +
            '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg> Play Episode ' + (feat.episode || 1) +
          "</button>" +
        "</div>";
      var screen = el("div", "series__screen reveal");
      screen.appendChild(buildCover(feat, { size: "feature" }));
      top.appendChild(info);
      top.appendChild(screen);
      block.appendChild(top);

      // Episode collection
      var railWrap = el("div", "rail-wrap reveal");
      var head = el("div", "wrap rail-head");
      var railId = "rail-" + cat.id;
      head.innerHTML =
        '<p class="rail-head__title">All Episodes <span>' + eps.length + "</span></p>" +
        '<p class="rail-head__hint" aria-hidden="true">Swipe for more <span class="arrow">&rarr;</span></p>' +
        '<div class="rail-head__arrows">' +
          '<button type="button" class="rail-arrow" data-dir="-1" aria-controls="' + railId + '" aria-label="Previous episodes">&larr;</button>' +
          '<button type="button" class="rail-arrow" data-dir="1" aria-controls="' + railId + '" aria-label="More episodes">&rarr;</button>' +
        "</div>";
      railWrap.appendChild(head);

      var rail = el("div", "rail");
      rail.id = railId;
      rail.setAttribute("role", "list");
      rail.setAttribute("aria-label", cat.name + " episodes");
      eps.forEach(function (v) {
        var card = episodeCard(v, true);
        card.setAttribute("role", "listitem");
        rail.appendChild(card);
      });
      railWrap.appendChild(rail);

      var progress = el("div", "wrap rail-progress", '<span class="rail-progress__bar"></span>');
      railWrap.appendChild(progress);
      block.appendChild(railWrap);
      mount.appendChild(block);
      wireRail(rail, head, progress);
    });
  }

  function wireRail(rail, head, progress) {
    var bar = $(".rail-progress__bar", progress);
    function update() {
      var max = rail.scrollWidth - rail.clientWidth;
      var visible = rail.clientWidth / rail.scrollWidth;
      var pos = max > 0 ? rail.scrollLeft / max : 0;
      bar.style.width = Math.max(visible * 100, 12) + "%";
      bar.style.transform = "translateX(" + (pos * (100 / Math.max(visible, 0.12) - 100)) + "%)";
      var arrows = $all(".rail-arrow", head);
      arrows[0].disabled = rail.scrollLeft <= 4;
      arrows[1].disabled = rail.scrollLeft >= max - 4;
      head.classList.toggle("is-scrollable", max > 4);
      progress.classList.toggle("is-scrollable", max > 4);
    }
    $all(".rail-arrow", head).forEach(function (b) {
      b.addEventListener("click", function () {
        var dir = parseInt(b.getAttribute("data-dir"), 10);
        rail.scrollBy({ left: dir * rail.clientWidth * 0.8, behavior: reduceMotion ? "auto" : "smooth" });
      });
    });
    rail.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  /* ---------------- STORYTELLING ---------------- */
  function renderStorytelling() {
    var mount = $("#storytelling-mount");
    if (!mount) return;
    CATEGORIES.filter(function (c) { return c.layout === "gallery"; }).forEach(function (cat) {
      videosIn(cat.id).forEach(function (v, i) {
        var row = el("article", "story reveal" + (i % 2 ? " story--alt" : ""));
        row.appendChild(buildCover(v, { size: "story" }));
        var txt = el("div", "story__text");
        txt.innerHTML =
          '<p class="story__kicker">' + esc(cat.name) + "</p>" +
          '<h3 class="story__title">' + esc(v.title) + "</h3>" +
          '<p class="story__desc">' + esc(v.description) + "</p>" +
          '<button type="button" class="text-play" data-play="' + esc(v.id) + '">' +
          '<span class="text-play__icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg></span>Watch</button>';
        row.appendChild(txt);
        mount.appendChild(row);
      });
    });
  }

  /* ---------------- ABOUT ---------------- */
  function renderAbout() {
    var box = $("#about-visual");
    if (!box) return;
    if (CONFIG.portraitImage) {
      box.classList.add("about__visual--photo");
      box.innerHTML = '<img src="' + esc(CONFIG.portraitImage) + '" alt="' + esc(CONFIG.portraitAlt || CONFIG.creatorName) + '" loading="lazy">';
    } else {
      var parts = String(CONFIG.creatorName || "Sabrina Nichols Johnson").split(" ");
      box.classList.add("about__visual--type");
      box.innerHTML =
        '<div class="namecard" aria-hidden="true">' +
          parts.map(function (p, i) { return '<span class="namecard__line namecard__line--' + i + '">' + esc(p) + "</span>"; }).join("") +
        "</div>" +
        '<dl class="roles">' +
          "<div><dt>Founder &amp; Creative Director</dt><dd>The Elite Vault Creative Productions</dd></div>" +
          "<div><dt>Owner</dt><dd>Elite Tripps</dd></div>" +
        "</dl>";
    }
  }

  /* ---------------- FOOTER ---------------- */
  function renderFooter() {
    var year = $("#year");
    if (year) year.textContent = new Date().getFullYear();

    var social = CONFIG.social || {};
    var names = { facebook: "Facebook", instagram: "Instagram", youtube: "YouTube", tiktok: "TikTok", linkedin: "LinkedIn" };
    var ul = $("#footer-social");
    Object.keys(names).forEach(function (k) {
      if (!social[k]) return;
      var li = el("li");
      li.innerHTML = '<a href="' + esc(social[k]) + '" target="_blank" rel="noopener">' + names[k] + "</a>";
      ul.appendChild(li);
    });
    if (!ul.children.length) ul.remove();

    var c = CONFIG.contact || {};
    var bits = [];
    if (c.email) bits.push('<a href="mailto:' + esc(c.email) + '">' + esc(c.email) + "</a>");
    if (c.phone) bits.push('<a href="tel:' + esc(c.phone.replace(/[^\d+]/g, "")) + '">' + esc(c.phone) + "</a>");
    if (c.eliteTrippsUrl) bits.push('<a href="' + esc(c.eliteTrippsUrl) + '" target="_blank" rel="noopener">Elite Tripps</a>');
    var contact = $("#footer-contact");
    if (bits.length) contact.innerHTML = bits.join('<span aria-hidden="true"> · </span>');
    else contact.remove();
  }

  /* ---------------- INQUIRY ----------------
     Every CTA leads to the inquiry section and remembers the service
     the visitor picked. The final button goes to CONFIG.inquiryUrl. */
  var selectedService = "";

  function inquiryHref(service) {
    var url = (CONFIG.inquiryUrl || "").trim();
    if (!url) return "";
    var label = service && SERVICES[service] && service !== "unsure" ? SERVICES[service].label : "";
    if (/^mailto:/i.test(url)) {
      var subject = "Project inquiry" + (label ? ": " + label : "");
      return url + (url.indexOf("?") > -1 ? "&" : "?") + "subject=" + encodeURIComponent(subject);
    }
    if (label && CONFIG.inquiryServiceParam) {
      return url + (url.indexOf("?") > -1 ? "&" : "?") +
        encodeURIComponent(CONFIG.inquiryServiceParam) + "=" + encodeURIComponent(label);
    }
    return url;
  }

  function setService(service) {
    selectedService = service || "";
    $all('.chooser input[name="service"]').forEach(function (r) { r.checked = r.value === selectedService; });
    updateInquiryButton();
  }

  function updateInquiryButton() {
    var go = $("#inquiry-go");
    var href = inquiryHref(selectedService);
    if (href) {
      go.href = href;
      if (CONFIG.inquiryOpensInNewTab && !/^mailto:/i.test(href)) { go.target = "_blank"; go.rel = "noopener"; }
    }
  }

  function initInquiry() {
    var configured = !!(CONFIG.inquiryUrl || "").trim();
    var go = $("#inquiry-go");
    var notice = $("#inquiry-notice");

    // Live mode with no inquiry link: never publish buttons that go nowhere.
    if (!configured && !PREVIEW) {
      $all("[data-inquiry]").forEach(function (a) { a.remove(); });
      var box = $("#inquiry-box");
      if (box) box.remove();
      return;
    }

    $all("[data-inquiry]").forEach(function (a) {
      a.addEventListener("click", function () {
        var s = a.getAttribute("data-inquiry");
        if (s) setService(s);
        closeMenu();
      });
    });

    $all('.chooser input[name="service"]').forEach(function (r) {
      r.addEventListener("change", function () { setService(r.value); });
    });

    if (!configured) {
      go.addEventListener("click", function (e) {
        e.preventDefault();
        var label = selectedService && SERVICES[selectedService] ? SERVICES[selectedService].label : "None selected";
        notice.hidden = false;
        notice.innerHTML =
          '<p class="setup-notice__title">Development preview: inquiry destination awaiting configuration</p>' +
          "<p>Selected service: <strong>" + esc(label) + "</strong>. Once a booking or inquiry link is added as <code>inquiryUrl</code> in <code>site-config.js</code>, this button will open it with the service already filled in.</p>";
      });
    }
    updateInquiryButton();
  }

  /* ---------------- PLAYER ----------------
     Loads YouTube only when a visitor presses play. Closing the player
     removes the video, which stops playback. One video at a time. */
  var player = $("#player");
  var frame = $("#player-frame");
  var lastFocus = null;
  var currentList = [];
  var currentIndex = 0;

  function playlistFor(v) {
    if (v.category === "__showreel") return [v];
    return videosIn(v.category);
  }

  function openPlayer(id, trigger) {
    var v = videos.filter(function (x) { return x.id === id; })[0];
    if (!v) return;
    lastFocus = trigger || document.activeElement;
    currentList = playlistFor(v);
    currentIndex = Math.max(0, currentList.indexOf(v));
    player.hidden = false;
    document.documentElement.classList.add("player-open");
    void player.offsetWidth; // register the start state so the fade runs
    player.classList.add("is-open");
    showInPlayer(currentList[currentIndex]);
    $(".player__close", player).focus();
  }

  function showInPlayer(v) {
    var r = ratio(v.aspectRatio);
    frame.innerHTML = "";
    frame.style.setProperty("--ar", r.css);
    frame.style.setProperty("--arw", r.w);
    frame.style.setProperty("--arh", r.h);
    frame.style.setProperty("--tone", v.tone || "#1c1a17");
    player.classList.toggle("player--wide", !r.vertical);

    if (v.ready) {
      var iframe = document.createElement("iframe");
      iframe.src = embedUrl(v.ytId);
      iframe.title = v.title;
      iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = "strict-origin-when-cross-origin";
      frame.appendChild(iframe);
    } else {
      frame.appendChild(el("div", "player__pending",
        '<p class="player__pending-title">' + esc(v.title) + "</p>" +
        "<p>This production's YouTube link hasn't been added yet.</p>" +
        (PREVIEW ? '<p class="player__pending-hint">Preview note: paste its link into <code>videos.js</code> and it will play here.</p>' : "")));
    }

    var cat = categoryById(v.category);
    $("#player-kicker").textContent = v.category === "__showreel" ? "Signature Showreel" : seriesKicker(v);
    $("#player-title").textContent = v.title;
    $("#player-desc").textContent = v.description || "";

    var yt = $("#player-yt");
    if (v.ready) { yt.hidden = false; yt.href = watchUrl(v); } else { yt.hidden = true; }

    var nav = $("#player-nav");
    if (currentList.length > 1) {
      nav.hidden = false;
      $("#player-count").textContent = (currentIndex + 1) + " of " + currentList.length;
      $("#player-prev").disabled = currentIndex === 0;
      $("#player-next").disabled = currentIndex === currentList.length - 1;
    } else {
      nav.hidden = true;
    }

    var service = cat && cat.service ? cat.service : "";
    var cta = $("#player-cta");
    if (cta) {
      cta.textContent = service && SERVICES[service] ? SERVICES[service].cta : "Let's Create Yours";
      cta.setAttribute("data-service", service);
    }
  }

  function closePlayer() {
    if (player.hidden) return;
    player.classList.remove("is-open");
    frame.innerHTML = ""; // stops playback immediately
    document.documentElement.classList.remove("player-open");
    setTimeout(function () { player.hidden = true; }, reduceMotion ? 0 : 250);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  function step(dir) {
    var n = currentIndex + dir;
    if (n < 0 || n >= currentList.length) return;
    currentIndex = n;
    showInPlayer(currentList[n]);
  }

  function initPlayer() {
    document.addEventListener("click", function (e) {
      var t = e.target.closest("[data-play]");
      if (t) { e.preventDefault(); openPlayer(t.getAttribute("data-play"), t); return; }
      if (e.target.closest("[data-player-close]")) closePlayer();
    });
    $("#player-prev").addEventListener("click", function () { step(-1); });
    $("#player-next").addEventListener("click", function () { step(1); });

    var cta = $("#player-cta");
    if (cta) {
      if (!PREVIEW && !(CONFIG.inquiryUrl || "").trim()) { cta.remove(); }
      else cta.addEventListener("click", function () {
        var s = cta.getAttribute("data-service");
        closePlayer();
        if (s) setService(s);
      });
    }

    document.addEventListener("keydown", function (e) {
      if (player.hidden) return;
      if (e.key === "Escape") { e.preventDefault(); closePlayer(); }
      else if (e.key === "ArrowRight" && e.target.tagName !== "IFRAME") step(1);
      else if (e.key === "ArrowLeft" && e.target.tagName !== "IFRAME") step(-1);
      else if (e.key === "Tab") trapFocus(e);
    });
  }

  function trapFocus(e) {
    var f = $all('button:not([disabled]), a[href]:not([hidden]), iframe', player)
      .filter(function (n) { return n.offsetParent !== null; });
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  /* ---------------- NAV ---------------- */
  var toggle = $(".nav__toggle");
  var menu = $("#mobile-menu");
  function closeMenu() {
    if (!menu || menu.hidden) return;
    menu.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    document.documentElement.classList.remove("menu-open");
  }
  function initNav() {
    toggle.addEventListener("click", function () {
      var open = menu.hidden;
      menu.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
      document.documentElement.classList.toggle("menu-open", open);
    });
    $all("a", menu).forEach(function (a) { a.addEventListener("click", closeMenu); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });

    var nav = $(".nav");
    function onScroll() { nav.classList.toggle("is-solid", window.scrollY > 40); }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------------- REVEALS ---------------- */
  function initReveal() {
    var items = $all(".reveal");
    if (reduceMotion || !("IntersectionObserver" in window)) {
      items.forEach(function (n) { n.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach(function (n) { io.observe(n); });
  }

  /* ---------------- PREVIEW BADGE ---------------- */
  function previewBadge() {
    if (!PREVIEW) return;
    var pending = LIBRARY.filter(function (v) { return !youTubeId(v.youtubeUrl); }).length;
    var missing = [];
    if (pending) missing.push(pending + " video link" + (pending > 1 ? "s" : ""));
    if (!(CONFIG.inquiryUrl || "").trim()) missing.push("inquiry link");
    if (!missing.length) return;
    var b = el("div", "preview-badge", "<strong>Preview</strong> Awaiting " + missing.join(" + "));
    b.setAttribute("role", "note");
    document.body.appendChild(b);
  }

  /* ---------------- boot ---------------- */
  renderHero();
  renderCommercials();
  renderSeries();
  renderStorytelling();
  renderAbout();
  renderFooter();
  initInquiry();
  initPlayer();
  initNav();
  initReveal();
  previewBadge();
  requestAnimationFrame(function () { document.body.classList.remove("is-loading"); });
})();
