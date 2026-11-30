/* Arvion Technologies company site interactions. No dependencies. */
(() => {
  "use strict";

  /* Screenshot mode: ?shot=1 renders the final state without waiting for animation. */
  const SHOT = new URLSearchParams(location.search).has("shot");
  if (SHOT) {
    document.documentElement.classList.add("shot-mode");
    const qs = new URLSearchParams(location.search);
    if (qs.has("flat")) {
      document.documentElement.classList.add("flat");
      const st = document.createElement("style");
      st.textContent = ".flat .hero{min-height:auto!important;padding-top:calc(var(--nav-h) + 70px)} .flat .video-band{min-height:520px!important}";
      document.head.appendChild(st);
    }
    const sy = Number(qs.get("scroll") || 0);
    if (sy) {
      const go = () => window.scrollTo(0, sy);
      go(); document.addEventListener("DOMContentLoaded", go); window.addEventListener("load", go); setTimeout(go, 50);
    }
    window.addEventListener("DOMContentLoaded", () => {
      document.querySelectorAll(".reveal").forEach((el) => el.classList.add("in"));
      document.querySelectorAll(".num[data-count]").forEach((el) => { el.textContent = el.dataset.count; });
    });
  }

  /* ---------- scroll progress ---------- */
  const progress = document.querySelector(".scroll-progress");
  const setProgress = () => {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    progress.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
  };

  /* ---------- nav state + active link ---------- */
  const nav = document.querySelector(".nav");
  const navLinks = Array.from(document.querySelectorAll(".nav-links a"));
  const sections = Array.from(document.querySelectorAll("section[id]"));
  const hashLinks = navLinks.filter((a) => (a.getAttribute("href") || "").startsWith("#"));
  const setNav = () => {
    nav.classList.toggle("solid", window.scrollY > 20);
    if (!hashLinks.length) return;
    let current = "";
    const mid = window.innerHeight * 0.4;
    for (const s of sections) {
      const r = s.getBoundingClientRect();
      if (r.top <= mid && r.bottom > mid) { current = s.id; break; }
    }
    hashLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + current));
  };

  /* ---------- reveal on scroll ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("in"));
  }

  /* ---------- count-up stats ---------- */
  const countEls = document.querySelectorAll(".num[data-count]");
  const runCount = (el) => {
    const target = Number(el.dataset.count || "0");
    const dur = 1500, t0 = performance.now();
    const tick = (now) => {
      const k = Math.min(1, (now - t0) / dur);
      el.textContent = Math.round((1 - Math.pow(1 - k, 3)) * target);
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if (SHOT) {
    countEls.forEach((el) => { el.textContent = el.dataset.count; });
  } else if ("IntersectionObserver" in window) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { runCount(e.target); cio.unobserve(e.target); } });
    }, { threshold: 0.6 });
    countEls.forEach((el) => cio.observe(el));
  } else {
    countEls.forEach(runCount);
  }

  /* ---------- custom cursor ---------- */
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const dot = document.querySelector(".cursor-dot");
    const ring = document.querySelector(".cursor-ring");
    let rx = -100, ry = -100, tx = -100, ty = -100;
    document.addEventListener("mousemove", (e) => { tx = e.clientX; ty = e.clientY; dot.style.left = tx + "px"; dot.style.top = ty + "px"; });
    (function loop() { rx += (tx - rx) * 0.16; ry += (ty - ry) * 0.16; ring.style.left = rx + "px"; ring.style.top = ry + "px"; requestAnimationFrame(loop); })();
    document.querySelectorAll("a, button, summary, .service, .sample-card").forEach((el) => {
      el.addEventListener("mouseenter", () => ring.classList.add("grow"));
      el.addEventListener("mouseleave", () => ring.classList.remove("grow"));
    });
  }

  /* ---------- sample card hover preview (a short muted video, built on first hover) ---------- */
  document.querySelectorAll(".sample-card[data-loop]").forEach((card) => {
    const media = card.querySelector(".sample-media");
    if (!media) return;
    const src = card.dataset.loop;
    let video = null;
    const show = () => {
      if (!video) {
        video = document.createElement("video");
        video.className = "sample-video";
        video.src = src;
        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.setAttribute("aria-hidden", "true");
        video.preload = "none";
        media.appendChild(video);
      }
      const p = video.play();
      if (p && p.catch) p.catch(() => {});
      media.classList.add("is-playing");
    };
    const hide = () => { if (video) video.pause(); media.classList.remove("is-playing"); };
    card.addEventListener("mouseenter", show);
    card.addEventListener("mouseleave", hide);
    card.addEventListener("focus", show);
    card.addEventListener("blur", hide);
  });

  /* ---------- FAQ: close siblings on open ---------- */
  const faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach((item) => {
    item.addEventListener("toggle", () => {
      if (item.open) faqItems.forEach((o) => { if (o !== item) o.open = false; });
    });
  });

  /* ---------- hero gold-dust particles (video + particles = the two ideas) ---------- */
  const canvas = document.querySelector(".hero-particles");
  if (canvas && window.matchMedia("(prefers-reduced-motion: no-preference)").matches) {
    const ctx = canvas.getContext("2d");
    let W = 0, H = 0, raf = 0;
    const DPR = Math.min(2, window.devicePixelRatio || 1);
    let px = 0, py = 0, tx = 0, ty = 0;
    const COLORS = ["#f5c26b", "#ffe1a8", "#ffffff", "#d9a24a", "#9fc0ff"];
    let parts = [];

    const build = () => {
      const n = Math.min(140, Math.floor((W * H) / 16000));
      parts = Array.from({ length: n }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        r: Math.random() * 1.7 + 0.4,
        vx: (Math.random() - 0.5) * 0.16,
        vy: (Math.random() - 0.5) * 0.16 - 0.05,
        tw: Math.random() * Math.PI * 2,
        c: COLORS[(Math.random() * COLORS.length) | 0],
      }));
    };
    const resize = () => {
      const rect = canvas.parentElement.getBoundingClientRect();
      W = canvas.width = Math.floor(rect.width * DPR);
      H = canvas.height = Math.floor(rect.height * DPR);
      build();
    };
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      px += (tx - px) * 0.04;
      py += (ty - py) * 0.04;
      for (const p of parts) {
        p.x += p.vx; p.y += p.vy; p.tw += 0.02;
        if (p.x < -10) p.x = W + 10; if (p.x > W + 10) p.x = -10;
        if (p.y < -10) p.y = H + 10; if (p.y > H + 10) p.y = -10;
        const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(p.tw));
        const ox = px * (p.r * 6), oy = py * (p.r * 6);
        ctx.beginPath();
        ctx.arc(p.x + ox, p.y + oy, p.r * DPR, 0, Math.PI * 2);
        ctx.fillStyle = p.c;
        ctx.globalAlpha = a;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };
    resize();
    draw();
    window.addEventListener("resize", resize, { passive: true });
    canvas.closest(".hero").addEventListener("mousemove", (e) => {
      const r = canvas.getBoundingClientRect();
      tx = (e.clientX - r.left - r.width / 2) / r.width;
      ty = (e.clientY - r.top - r.height / 2) / r.height;
    });
    window.addEventListener("scroll", () => {
      const hero = canvas.closest(".hero");
      const r = hero.getBoundingClientRect();
      canvas.style.opacity = Math.max(0, 1 - Math.abs(r.top) / (r.height * 0.7));
    }, { passive: true });
  }

  /* ---------- contact form: compose an email, no backend ---------- */
  const form = document.querySelector("#contact-form");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = (id) => (document.getElementById(id)?.value || "").trim();
      const name = val("cf-name"), email = val("cf-email"), company = val("cf-company");
      const budget = val("cf-budget"), message = val("cf-message");
      const subject = "Project enquiry" + (company ? ": " + company : "") + (name ? " (" + name + ")" : "");
      const body = [
        "Name: " + name,
        "Email: " + email,
        company ? "Company: " + company : "",
        "Budget: " + budget,
        "",
        message,
        "",
        "Sent from arvion-site",
      ].filter(Boolean).join("\n");
      window.location.href = "mailto:info@arviontech.net?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    });
  }

  /* ---------- theme toggle (dark / light) ---------- */
  const themeBtn = document.querySelector(".theme-toggle");
  const rootEl = document.documentElement;
  const themeQS = new URLSearchParams(location.search).get("theme");
  if (themeQS === "light" || themeQS === "dark") rootEl.dataset.theme = themeQS;
  if (themeBtn) {
    const syncTheme = () => {
      const light = rootEl.dataset.theme === "light";
      themeBtn.setAttribute("aria-pressed", String(light));
      themeBtn.setAttribute("aria-label", light ? "Switch to dark theme" : "Switch to light theme");
    };
    syncTheme();
    themeBtn.addEventListener("click", () => {
      const next = rootEl.dataset.theme === "light" ? "dark" : "light";
      rootEl.dataset.theme = next;
      try { localStorage.setItem("arvion-theme", next); } catch (e) { /* private mode */ }
      syncTheme();
    });
  }

  /* ---------- 3D tilt on cards and photos ---------- */
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (finePointer && !reduceMotion) {
    document.querySelectorAll("[data-tilt]").forEach((el) => {
      let raf = 0;
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        if (raf) cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          el.style.transform = `perspective(900px) rotateY(${(px * 7).toFixed(2)}deg) rotateX(${(-py * 7).toFixed(2)}deg) translateY(-3px)`;
        });
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });
  }

  /* ---------- parallax on photo bands ---------- */
  const parallaxEls = Array.from(document.querySelectorAll("[data-parallax]"));
  if (parallaxEls.length && !reduceMotion) {
    let ticking = false;
    const updateParallax = () => {
      const vh = window.innerHeight;
      parallaxEls.forEach((el) => {
        const img = el.querySelector("img");
        if (!img) return;
        const r = el.getBoundingClientRect();
        if (r.bottom < -80 || r.top > vh + 80) return;
        const progress = (r.top + r.height / 2 - vh / 2) / vh;
        img.style.transform = `translate3d(0, ${(progress * 18).toFixed(1)}px, 0) scale(1.07)`;
      });
      ticking = false;
    };
    const onScrollParallax = () => { if (!ticking) { ticking = true; requestAnimationFrame(updateParallax); } };
    window.addEventListener("scroll", onScrollParallax, { passive: true });
    window.addEventListener("resize", onScrollParallax, { passive: true });
    updateParallax();
  }

  /* ---------- section videos: load and play only when visible ---------- */
  /* ---------- hero video: paint the poster first, fetch the film when the machine is idle ---------- */
  const heroVideo = document.querySelector("video[data-hero-video]");
  if (heroVideo) {
    const small = window.matchMedia("(max-width: 720px)").matches;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = !!(navigator.connection && navigator.connection.saveData);
    if (!small && !calm && !saveData) {
      const start = () => {
        heroVideo.load();
        const p = heroVideo.play();
        if (p && p.catch) p.catch(() => {});
      };
      if ("requestIdleCallback" in window) window.requestIdleCallback(start, { timeout: 2500 });
      else window.setTimeout(start, 800);
    }
  }

  const lazyVideos = Array.from(document.querySelectorAll("video[data-autoplay]"));
  if (lazyVideos.length && "IntersectionObserver" in window) {
    const vio = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const v = entry.target;
        if (entry.isIntersecting) { const p = v.play(); if (p && p.catch) p.catch(() => {}); }
        else v.pause();
      });
    }, { threshold: 0.15 });
    lazyVideos.forEach((v) => vio.observe(v));
  } else {
    lazyVideos.forEach((v) => { const p = v.play(); if (p && p.catch) p.catch(() => {}); });
  }

  /* ---------- 3D ring gallery (drag / auto-rotate) ---------- */
  const ring = document.getElementById("ring");
  const ringStatic = new URLSearchParams(location.search).has("ringstatic");
  if (ring && !reduceMotion && !ringStatic && window.matchMedia("(min-width: 821px)").matches) {
    let rot = 0, dragging = false, lastX = 0, rafId = 0, visible = true;
    const applyRing = () => { ring.style.transform = `rotateY(${rot.toFixed(2)}deg)`; };
    const spin = () => {
      if (!dragging && visible) { rot += 0.06; applyRing(); }
      rafId = requestAnimationFrame(spin);
    };
    ring.addEventListener("pointerdown", (e) => { dragging = true; lastX = e.clientX; ring.setPointerCapture(e.pointerId); });
    ring.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      rot += (e.clientX - lastX) * 0.32;
      lastX = e.clientX;
      applyRing();
    });
    ["pointerup", "pointercancel", "pointerleave"].forEach((t) => ring.addEventListener(t, () => { dragging = false; }));
    ring.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { rot += 30; applyRing(); e.preventDefault(); }
      if (e.key === "ArrowLeft") { rot -= 30; applyRing(); e.preventDefault(); }
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => { visible = entries[0].isIntersecting; }, { threshold: 0 }).observe(ring);
    }
    spin();
  }

  /* ---------- marquee: duplicate for a seamless loop ---------- */
  const track = document.querySelector(".marquee-track");
  if (track) track.innerHTML += track.innerHTML;

  /* ---------- moving project carousel ---------- */
  const moverImg = document.getElementById("mover-img");
  if (moverImg) {
    const SLIDES = [
      { img: "assets/img/pulse.webp", url: "app.arvion.dev / dashboard", cap: "<b>Pulse, analytics.</b> Funnels, retention cohorts and live events, built from one ordered event log." },
      { img: "assets/img/notewise.webp", url: "notewise.app / editor", cap: "<b>Notewise, documents.</b> A block tree you can nest and undo, with a clean Markdown round-trip." },
      { img: "assets/img/storefront.webp", url: "store.arvion.dev / checkout", cap: "<b>Bazaar Store, commerce.</b> Cart pricing, stock reservation and an order state machine." },
      { img: "assets/img/bazaar.webp", url: "hamrosajhabazaar.com", cap: "<b>Hamro Sajha Bazaar, marketplace.</b> Verified sellers, escrow and buyer protection across Nepal." },
    ];
    const steps = Array.from(document.querySelectorAll(".mstep"));
    const url = document.getElementById("mover-url");
    const cap = document.getElementById("mover-caption");
    const bar = document.getElementById("mover-progress");
    let idx = 0, timer = 0;
    const restartBar = () => {
      bar.style.transition = "none"; bar.style.width = "0%";
      void bar.offsetWidth;
      bar.style.transition = "width 5s linear"; bar.style.width = "100%";
    };
    const show = (i) => {
      idx = (i + SLIDES.length) % SLIDES.length;
      const s = SLIDES[idx];
      moverImg.style.opacity = "0";
      setTimeout(() => { moverImg.src = s.img; moverImg.alt = s.cap.replace(/<[^>]+>/g, ""); moverImg.style.opacity = "1"; }, 160);
      url.textContent = s.url;
      cap.innerHTML = s.cap;
      steps.forEach((el, n) => el.classList.toggle("active", n === idx));
      restartBar();
    };
    const start = () => { clearInterval(timer); timer = setInterval(() => show(idx + 1), 5000); };
    steps.forEach((el, n) => el.addEventListener("click", () => { show(n); start(); }));
    show(0); start();
    document.querySelector(".mover")?.addEventListener("mouseenter", () => clearInterval(timer));
    document.querySelector(".mover")?.addEventListener("mouseleave", start);
  }

  /* ---------- mobile menu ---------- */
  const toggle = document.querySelector(".nav-toggle");
  const mobileMenu = document.getElementById("mobile-menu");
  if (toggle && mobileMenu) {
    const close = () => { mobileMenu.hidden = true; toggle.setAttribute("aria-expanded", "false"); };
    toggle.addEventListener("click", () => {
      const open = mobileMenu.hidden;
      mobileMenu.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
    });
    mobileMenu.querySelectorAll("a").forEach((a) => a.addEventListener("click", close));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !mobileMenu.hidden) { close(); toggle.focus(); }
    });
    if (new URLSearchParams(location.search).has("menu")) { mobileMenu.hidden = false; toggle.setAttribute("aria-expanded", "true"); }
    window.addEventListener("resize", () => { if (window.innerWidth > 880) close(); }, { passive: true });
  }

  window.addEventListener("scroll", () => { setProgress(); setNav(); }, { passive: true });
  window.addEventListener("load", () => { setProgress(); setNav(); });
  setProgress();
  setNav();
})();
