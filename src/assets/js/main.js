/* The Marshall House — site behavior. No dependencies. */
(() => {
  "use strict";
  const d = document, root = d.documentElement, MH = window.MH || {};
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const idle = (fn, t = 2500) => ("requestIdleCallback" in window ? requestIdleCallback(fn, { timeout: t }) : setTimeout(fn, 1200));
  const loadScript = (src, attrs = {}) => new Promise((res, rej) => {
    const s = d.createElement("script"); s.src = src; s.async = true;
    Object.entries(attrs).forEach(([k, v]) => s.setAttribute(k, v));
    s.onload = res; s.onerror = rej; d.head.appendChild(s);
  });
  const loadCss = (href) => { const l = d.createElement("link"); l.rel = "stylesheet"; l.href = href; d.head.appendChild(l); };

  /* Images: fade in from the blurred placeholder once decoded. */
  const markLoaded = (img) => img.classList.add("is-loaded");
  $$(".pic img").forEach((img) => {
    if (img.complete && img.naturalWidth) markLoaded(img);
    else img.addEventListener("load", () => markLoaded(img), { once: true });
  });

  /* Header: tuck away on scroll down, return on scroll up. */
  const header = $("#site-header");
  let lastY = scrollY, ticking = false, headerLocked = false;
  // Used by in-page jumps (FAQ tabs): fix the header's state for the length of the jump.
  const lockHeader = (hidden) => {
    headerLocked = hidden !== null;
    if (headerLocked) { header.classList.toggle("is-hidden", hidden); root.classList.toggle("header-hidden", hidden); }
    lastY = scrollY;
  };
  const onScroll = () => {
    const y = scrollY;
    header.classList.toggle("is-scrolled", y > 8);
    if (headerLocked) { lastY = y; ticking = false; return; }
    if (!root.classList.contains("menu-open")) header.classList.toggle("is-hidden", y > 320 && y > lastY + 4);
    if (y < lastY - 4 || y < 320) header.classList.remove("is-hidden");
    root.classList.toggle("header-hidden", header.classList.contains("is-hidden"));
    lastY = y; ticking = false;
  };
  addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });

  /* Renovation notice pushes the header down while it is on screen. */
  const bar = $("#notice-bar");
  if (bar) {
    const set = () => root.style.setProperty("--notice-h", Math.max(0, bar.offsetHeight - scrollY) + "px");
    set(); addEventListener("scroll", set, { passive: true }); addEventListener("resize", set);
  }

  /* Menu overlay */
  const toggle = $(".menu-toggle"), menu = $("#menu");
  const setMenu = (open) => {
    root.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", open);
    menu.setAttribute("aria-hidden", !open);
    toggle.querySelector(".label").textContent = open ? "Close" : "Menu";
    if (open) { header.classList.remove("is-hidden"); setTimeout(() => $("a", menu)?.focus(), 250); }
  };
  toggle?.addEventListener("click", () => setMenu(!root.classList.contains("menu-open")));
  d.addEventListener("keydown", (e) => { if (e.key === "Escape" && root.classList.contains("menu-open")) { setMenu(false); toggle.focus(); } });
  menu?.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });

  /* Reveal on scroll */
  if (!reduced && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    $$("[data-reveal]").forEach((el) => io.observe(el));
  } else $$("[data-reveal]").forEach((el) => el.classList.add("is-in"));

  /* Hero slideshow: gentle crossfade, pauses when off screen or tab hidden. */
  const hero = $(".hero__stage");
  if (hero) {
    const slides = $$(".hero__slide", hero), dots = $$(".hero__dots button", hero);
    let i = 0, timer = null, visible = true;
    const show = (n) => {
      slides[i].classList.remove("is-active"); dots[i]?.setAttribute("aria-current", "false");
      i = (n + slides.length) % slides.length;
      const img = $("img", slides[i]);
      if (img && img.loading === "lazy") img.loading = "eager";
      slides[i].classList.add("is-active"); dots[i]?.setAttribute("aria-current", "true");
    };
    const play = () => { clearInterval(timer); if (!reduced && visible && !d.hidden && slides.length > 1) timer = setInterval(() => show(i + 1), 6500); };
    dots.forEach((b, n) => b.addEventListener("click", () => { show(n); play(); }));
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; play(); }).observe(hero);
    d.addEventListener("visibilitychange", play);
    // Warm the next slides after the first paint
    idle(() => slides.slice(1).forEach((s) => { const im = $("img", s); if (im) im.loading = "eager"; }));
    play();
  }

  /* Carousels (rooms) */
  $$(".carousel").forEach((c) => {
    const track = $(".carousel__track", c), items = $$(".carousel__item", c);
    const prev = $("[data-prev]", c), next = $("[data-next]", c), count = $(".carousel__count", c);
    const step = () => items[0].getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 0);
    const current = () => Math.round(track.scrollLeft / step());
    const warm = (n) => [n, n + 1, n + 2].forEach((k) => { const im = items[k] && $("img", items[k]); if (im) im.loading = "eager"; });
    const update = () => {
      const n = current();
      if (c.dataset.seen) warm(n);
      if (prev) prev.disabled = n <= 0;
      if (next) next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
      if (count) count.textContent = `${String(n + 1).padStart(2, "0")} / ${String(items.length).padStart(2, "0")}`;
    };
    prev?.addEventListener("click", () => track.scrollBy({ left: -step(), behavior: reduced ? "auto" : "smooth" }));
    next?.addEventListener("click", () => track.scrollBy({ left: step(), behavior: reduced ? "auto" : "smooth" }));
    track.addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
    track.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") next?.click(); if (e.key === "ArrowLeft") prev?.click(); });
    update();
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { c.dataset.seen = 1; update(); o.disconnect(); } }, { rootMargin: "300px 0px" }).observe(c);
  });

  /* Photo ribbon: load the looping copies before they scroll into view */
  const ribbon = $(".ribbon");
  if (ribbon && "IntersectionObserver" in window) {
    const rio = new IntersectionObserver(([e]) => { if (e.isIntersecting) { rio.disconnect(); $$("img", ribbon).forEach((im) => (im.loading = "eager")); } }, { rootMargin: "400px 0px" });
    rio.observe(ribbon);
  }

  /* Nightly entertainment: the coming week and the full month, from the calendar data */
  const ld = $("#lineup-data");
  if (ld) {
    const data = JSON.parse(ld.textContent);
    const f = (d, o) => new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...o }).format(d);
    const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    const todayKey = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(new Date());
    const base = new Date(todayKey + "T00:00:00Z");
    const covered = (key) => data.months.some((m) => key.startsWith(m.key));
    const acts = (key, d) => data.days[key] || (!covered(key) && data.recurring[f(d, { weekday: "long" })] ? [data.recurring[f(d, { weekday: "long" })]] : []);
    const actHtml = (a) => `<span class="act-name">${esc(a.name)}</span><span class="who">${esc(a.act)}${a.note ? " · " + esc(a.note) : ""}</span>`;
    const week = $("[data-lineup]");
    if (week) {
      week.innerHTML = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(base.getTime() + i * 864e5), key = d.toISOString().slice(0, 10), list = acts(key, d);
        return `<li class="${i === 0 ? "is-today" : ""}"><span class="day">${i === 0 ? "Tonight" : f(d, { weekday: "short" })}<small>${f(d, { month: "short", day: "numeric" })}</small></span><span class="what">${list.length ? list.map(actHtml).join("") : '<span class="who tba">To be announced</span>'}</span></li>`;
      }).join("");
    }
    const ml = $("[data-month-list]");
    if (ml && data.months.length) {
      const m = data.months.find((x) => todayKey.startsWith(x.key)) || data.months[data.months.length - 1];
      $("[data-month-label]").textContent = `The full ${m.label.split(" ")[0]} lineup`;
      const [y, mo] = m.key.split("-").map(Number), last = new Date(Date.UTC(y, mo, 0)).getUTCDate();
      let html = "";
      for (let n = 1; n <= last; n++) {
        const d = new Date(Date.UTC(y, mo - 1, n)), key = d.toISOString().slice(0, 10), list = acts(key, d);
        if (!list.length) continue;
        html += `<li class="${key < todayKey ? "past" : key === todayKey ? "is-today" : ""}"><span class="md">${f(d, { weekday: "short" })} ${n}</span><span>${list.map((a) => `<b>${esc(a.name)}</b> <i>${esc(a.act)}</i>`).join("<br>")}</span></li>`;
      }
      ml.innerHTML = html;
    }
  }

  /* Explore: filters + lazily loaded Mapbox map */
  const explore = $("[data-explore]");
  if (explore) {
    const list = $(".dest-list", explore), cards = $$(".dest", list), mapEl = $(".map", explore);
    let map = null, markers = [], activeCard = null;
    const filter = (cat) => {
      cards.forEach((c) => (c.hidden = !!cat && c.dataset.cat !== cat));
      $$(".filters button", explore).forEach((b) => b.setAttribute("aria-pressed", b.dataset.cat === cat));
      if (map) fitVisible();
    };
    $$(".filters button", explore).forEach((b) => b.addEventListener("click", () => filter(b.dataset.cat)));

    // Shuffle the "neighbors" list on the homepage, as the current site does.
    if (explore.hasAttribute("data-shuffle")) {
      const shuffled = cards.slice().sort(() => Math.random() - 0.5);
      shuffled.forEach((c) => list.appendChild(c));
    }

    const visibleCards = () => cards.filter((c) => !c.hidden);
    const fitVisible = () => {
      const b = new mapboxgl.LngLatBounds(MH.hotel, MH.hotel);
      visibleCards().forEach((c) => b.extend([+c.dataset.lng, +c.dataset.lat]));
      map.fitBounds(b, { padding: 60, duration: reduced ? 0 : 700, maxZoom: 16 });
      markers.forEach(({ el, card }) => (el.style.display = card.hidden ? "none" : ""));
    };
    const route = async (lng, lat) => {
      try {
        const r = await fetch(`https://api.mapbox.com/directions/v5/mapbox/walking/${MH.hotel.join(",")};${lng},${lat}?geometries=geojson&access_token=${MH.mapbox}`);
        const j = await r.json();
        const coords = j.routes?.[0]?.geometry?.coordinates;
        if (coords && map.getSource("route")) map.getSource("route").setData({ type: "Feature", geometry: { type: "LineString", coordinates: coords } });
      } catch (e) { /* the pins still work without a route */ }
    };
    const activate = (card, fromMap) => {
      activeCard?.classList.remove("is-active");
      markers.forEach((m) => m.el.classList.toggle("is-active", m.card === card));
      activeCard = card; card.classList.add("is-active");
      if (fromMap) card.scrollIntoView({ block: "nearest", behavior: reduced ? "auto" : "smooth" });
      if (!map) return;
      const lng = +card.dataset.lng, lat = +card.dataset.lat;
      map.fitBounds(new mapboxgl.LngLatBounds(MH.hotel, MH.hotel).extend([lng, lat]), { padding: 90, duration: reduced ? 0 : 800, maxZoom: 17 });
      route(lng, lat);
    };
    cards.forEach((c) => {
      c.addEventListener("click", () => activate(c));
      c.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); activate(c); } });
    });

    const initMap = async () => {
      loadCss("https://api.mapbox.com/mapbox-gl-js/v3.9.4/mapbox-gl.css");
      await loadScript("https://api.mapbox.com/mapbox-gl-js/v3.9.4/mapbox-gl.js");
      mapboxgl.accessToken = MH.mapbox;
      $(".map__placeholder", mapEl)?.remove();
      map = new mapboxgl.Map({ container: mapEl, style: "mapbox://styles/mapbox/light-v10?optimize=true", center: MH.hotel, zoom: 14.6, cooperativeGestures: true, attributionControl: false });
      map.addControl(new mapboxgl.AttributionControl({ compact: true }), "bottom-left");
      map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), "top-right");
      map.on("load", () => {
        map.addSource("route", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
        map.addLayer({ id: "route", type: "line", source: "route", layout: { "line-join": "round", "line-cap": "round" }, paint: { "line-color": "#292568", "line-width": 4, "line-opacity": .85, "line-dasharray": [1, 1.6] } });
        const home = d.createElement("img"); home.src = "/assets/svg/map-pin.svg"; home.alt = "The Marshall House"; home.className = "map-home"; home.style.width = "40px";
        new mapboxgl.Marker({ element: home, anchor: "bottom" }).setLngLat(MH.hotel).addTo(map);
        cards.forEach((card) => {
          const el = d.createElement("button");
          el.className = "map-dot"; el.type = "button"; el.setAttribute("aria-label", card.dataset.name);
          el.addEventListener("click", (e) => { e.stopPropagation(); activate(card, true); });
          const mk = new mapboxgl.Marker({ element: el }).setLngLat([+card.dataset.lng, +card.dataset.lat])
            .setPopup(new mapboxgl.Popup({ offset: 12, closeButton: false }).setHTML(`<div class="map-popup">${card.dataset.name}</div>`)).addTo(map);
          el.addEventListener("mouseenter", () => mk.togglePopup()); el.addEventListener("mouseleave", () => mk.getPopup().remove());
          markers.push({ el, card });
        });
        fitVisible();
      });
    };
    if (!MH.mapbox) { /* no token configured: list still works, map stays a placeholder */ }
    else if ("IntersectionObserver" in window) {
      const mio = new IntersectionObserver(([e]) => { if (e.isIntersecting) { mio.disconnect(); initMap().catch(() => {}); } }, { rootMargin: "600px 0px" });
      mio.observe(mapEl);
    } else initMap();
  }

  /* Rooms page loading screen. Olive empties <main> before its rooms are drawn,
     so keep a copy of the loader in place until the room cards actually appear. */
  const tpl = $("#booking-loader-tpl");
  if (tpl) {
    const keep = tpl.content.firstElementChild.cloneNode(true); keep.classList.add("is-floating");
    const t0 = Date.now();
    const tick = () => {
      const root = d.getElementById("olive-root"), inMain = $("#brx-content .booking-loader");
      if (root && root.offsetHeight > 240) { keep.remove(); return; }
      if (!inMain && !keep.isConnected) { if (root) root.before(keep); else d.getElementById("brx-content")?.after(keep); }
      if (Date.now() - t0 > 12000) {
        [inMain, keep].forEach((l) => { if (l && l.isConnected) { $(".booking-loader__text", l).hidden = true; $(".booking-loader__fail", l).hidden = false; l.classList.add("is-stalled"); } });
        return;
      }
      setTimeout(tick, 120);
    };
    tick();
  }

  /* Consent + third-party tags (loaded after the page is interactive) */
  const consent = $("#consent");
  let choice = null; try { choice = localStorage.getItem("mh-consent"); } catch (e) {}
  const applyConsent = (v) => {
    try { localStorage.setItem("mh-consent", v); } catch (e) {}
    const g = v === "granted" ? "granted" : "denied";
    window.gtag && gtag("consent", "update", { ad_storage: g, ad_user_data: g, ad_personalization: g, analytics_storage: g });
    consent.hidden = true;
  };
  $$("[data-consent]").forEach((b) => b.addEventListener("click", () => applyConsent(b.dataset.consent)));
  $$("[data-consent-open]").forEach((b) => b.addEventListener("click", () => { consent.hidden = false; $("button", consent)?.focus(); }));
  // A browser "Global Privacy Control" signal counts as a standing opt-out: no banner, tags stay denied.
  const gpc = navigator.globalPrivacyControl === true;
  if (gpc && !choice) choice = "denied"; // not stored, so an explicit "Accept" later still counts
  if (!choice && consent) setTimeout(() => (consent.hidden = false), 1200);

  const tags = () => {
    let forceGtm = false;
    try { if (new URLSearchParams(location.search).get("gtm") === "1") sessionStorage.setItem("mh-gtm", "1"); forceGtm = sessionStorage.getItem("mh-gtm") === "1"; } catch (e) {}
    const onProd = (MH.prodHosts || []).includes(location.hostname);
    if (MH.gtm && (onProd || forceGtm)) { (window.dataLayer = window.dataLayer || []).push({ "gtm.start": Date.now(), event: "gtm.js" }); loadScript(`https://www.googletagmanager.com/gtm.js?id=${MH.gtm}`).catch(() => {}); }
    if (MH.klaviyo) loadScript(`https://static.klaviyo.com/onsite/js/${MH.klaviyo}/klaviyo.js?company_id=${MH.klaviyo}`).catch(() => {});
  };
  if (d.readyState === "complete") idle(tags); else addEventListener("load", () => idle(tags), { once: true });

  /* Tripleseat event inquiry form: load when it comes near */
  const ts = $("[data-tripleseat]");
  if (ts) {
    const go = () => { const s = d.createElement("script"); s.src = ts.dataset.tripleseat; ts.parentNode.insertBefore(s, ts); };
    const tio = new IntersectionObserver(([e]) => { if (e.isIntersecting) { tio.disconnect(); go(); } }, { rootMargin: "800px 0px" });
    tio.observe(ts);
  }


  /* Offers past their end date (pages built before it) */
  $$("[data-ends]").forEach((el) => { if (Date.now() >= Date.parse(el.dataset.ends)) el.remove(); });

  /* FAQ tabs: jump to a category with its heading just under the pinned tabs, and
     highlight the category in view. While a jump is under way the highlight holds
     still, and the tab row only ever scrolls sideways (never the page). */
  const faqNav = $(".faq-nav");
  if (faqNav) {
    const faqLinks = $$("a", faqNav);
    const byId = new Map(faqLinks.map((a) => [a.getAttribute("href").slice(1), a]));
    let jumping = false, jumpTimer;
    const gap = 20;
    const setCurrent = (a) => {
      faqLinks.forEach((l) => l.classList.toggle("is-current", l === a));
      // Sideways only, and instantly: a second smooth scroll would interrupt the page's own.
      if (a && faqNav.scrollWidth > faqNav.clientWidth) faqNav.scrollLeft = a.offsetLeft - (faqNav.clientWidth - a.offsetWidth) / 2;
    };
    const jumpTo = (id, smooth) => {
      const group = d.getElementById(id);
      if (!group) return;
      const heading = $("h2", group) || group;
      const y = heading.getBoundingClientRect().top + scrollY;
      const headerH = header.offsetHeight;
      // Going down tucks the header away (the tabs then sit at the very top); going up brings it back.
      const hide = y > scrollY && y - faqNav.offsetHeight - gap > 320;
      lockHeader(hide);
      const top = Math.max(0, y - faqNav.offsetHeight - (hide ? 0 : headerH) - gap);
      jumping = true; clearTimeout(jumpTimer);
      const done = () => {
        if (!jumping) return;
        jumping = false; removeEventListener("scrollend", done); clearTimeout(jumpTimer);
        // Settle exactly: photos loading above can shift the page during the scroll.
        const off = heading.getBoundingClientRect().top - (faqNav.getBoundingClientRect().bottom + gap);
        if (Math.abs(off) > 2) scrollTo({ top: scrollY + off, behavior: "instant" });
        requestAnimationFrame(() => requestAnimationFrame(() => lockHeader(null)));
      };
      addEventListener("scrollend", done);
      jumpTimer = setTimeout(done, 4000);
      // Move the tab row first: scrolling any other box after this would cancel the page's smooth scroll.
      setCurrent(byId.get(id));
      const instant = !smooth || matchMedia("(prefers-reduced-motion: reduce)").matches;
      scrollTo({ top, behavior: instant ? "instant" : "smooth" });
      if (instant || Math.abs(top - scrollY) < 2) setTimeout(done, 400);
    };
    faqLinks.forEach((a) => a.addEventListener("click", (e) => {
      e.preventDefault();
      const id = a.getAttribute("href").slice(1);
      history.replaceState(null, "", "#" + id);
      jumpTo(id, true);
    }));
    if (location.hash && byId.has(location.hash.slice(1))) addEventListener("load", () => jumpTo(location.hash.slice(1), false), { once: true });
    if ("IntersectionObserver" in window) {
      const fio = new IntersectionObserver((entries) => {
        if (jumping) return;
        entries.forEach((e) => { if (e.isIntersecting) setCurrent(byId.get(e.target.id)); });
      }, { rootMargin: "-30% 0px -65% 0px" });
      $$(".faq-group").forEach((g) => fio.observe(g));
    }
  }

  /* Links to other websites open in a new tab (covers links added after the page loads) */
  d.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a || a.target || !/^https?:/.test(a.href)) return;
    const host = new URL(a.href).hostname;
    if (host === location.hostname || /(^|\.)marshallhouse\.com$/.test(host)) return;
    a.target = "_blank"; a.rel = ((a.rel || "") + " noopener").trim();
  }, true);
})();
