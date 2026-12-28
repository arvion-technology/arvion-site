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
    document.querySelectorAll("[data-cursor]").forEach((el) => {
      el.addEventListener("mouseenter", () => {
        ring.dataset.label = el.dataset.cursor || "";
        ring.classList.add("labeled");
      });
      el.addEventListener("mouseleave", () => {
        ring.classList.remove("labeled");
        ring.removeAttribute("data-label");
      });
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

  /* ---------- v4: showcase cards preview the live app on hover ---------- */
  document.querySelectorAll(".show-card[data-loop]").forEach((card) => {
    const src = card.dataset.loop;
    let video = null;
    const show = () => {
      if (!video) {
        video = document.createElement("video");
        video.className = "show-video";
        video.src = src;
        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.setAttribute("aria-hidden", "true");
        video.preload = "none";
        card.insertBefore(video, card.querySelector(".show-shade"));
      }
      const p = video.play();
      if (p && p.catch) p.catch(() => {});
      card.classList.add("is-playing");
    };
    const hide = () => { if (video) video.pause(); card.classList.remove("is-playing"); };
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

  /* ---------- v3: rotating 3D type dial in the closing band ---------- */
  document.querySelectorAll(".cta-band .cta-inner").forEach((inner) => {
    if (inner.querySelector(".dial")) return;
    const text = "ARVION · DESIGN · BUILD · OPERATE · KATHMANDU · AUSTRALIA · ";
    const dial = document.createElement("div");
    dial.className = "dial";
    dial.setAttribute("aria-hidden", "true");
    const ring = document.createElement("div");
    ring.className = "dial-ring";
    const step = 360 / text.length;
    [...text].forEach((ch, i) => {
      const sp = document.createElement("span");
      sp.style.setProperty("--a", (i * step).toFixed(2));
      sp.textContent = ch === " " ? "" : ch;
      ring.appendChild(sp);
    });
    const dot = document.createElement("i");
    ring.appendChild(dot);
    dial.appendChild(ring);
    inner.insertBefore(dial, inner.firstChild);
  });

  /* ---------- v3: footer wordmark rises into place ---------- */
  const footerMark = document.querySelector(".footer-mark");
  if (footerMark) {
    if (SHOT || reduceMotion || !("IntersectionObserver" in window)) footerMark.classList.add("in");
    else {
      const fio = new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) { footerMark.classList.add("in"); fio.unobserve(footerMark); } });
      }, { threshold: 0.25 });
      fio.observe(footerMark);
    }
  }

  /* ---------- GEO: copy-citation buttons (clipboard, no network) ---------- */
  document.querySelectorAll(".cite-copy").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = btn.dataset.copy || "";
      let ok = false;
      try { await navigator.clipboard.writeText(text); ok = true; } catch (e) { /* older browsers */ }
      if (!ok) {
        try {
          const ta = document.createElement("textarea");
          ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
          document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove();
          ok = true;
        } catch (e) { /* give up silently */ }
      }
      const label = btn.textContent;
      btn.textContent = ok ? "Copied" : "Select and copy";
      btn.classList.add("copied");
      setTimeout(() => { btn.textContent = label; btn.classList.remove("copied"); }, 2200);
    });
  });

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

  /* ---------- v3: intro curtain (first visit, home only) ---------- */
  const introEl = document.getElementById("intro");
  if (introEl) {
    let seen = false;
    try { seen = sessionStorage.getItem("arvion-intro") === "1"; } catch (e) { /* private mode */ }
    if (SHOT || reduceMotion || seen) {
      rootEl.classList.remove("intro-on");
      introEl.remove();
    } else {
      rootEl.classList.add("intro-on");
      const countEl = document.getElementById("intro-count");
      const t0 = performance.now(), DUR = 1500;
      const tickIntro = (now) => {
        const k = Math.min(1, (now - t0) / DUR);
        if (countEl) countEl.textContent = String(Math.round(k * 100)).padStart(2, "0");
        if (k < 1) requestAnimationFrame(tickIntro);
      };
      requestAnimationFrame(tickIntro);
      const finish = () => {
        if (introEl.classList.contains("is-done")) return;
        introEl.classList.add("is-done");
        rootEl.classList.remove("intro-on");
        try { sessionStorage.setItem("arvion-intro", "1"); } catch (e) { /* private mode */ }
        setTimeout(() => introEl.remove(), 900);
      };
      const introTimer = setTimeout(finish, 1800);
      introEl.addEventListener("click", () => { clearTimeout(introTimer); finish(); });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" || e.key === "Enter" || e.key === " ") { clearTimeout(introTimer); finish(); }
      }, { once: true });
    }
  }

  /* ---------- v3: ticker needs two copies for a seamless loop ---------- */
  const tickerTrack = document.getElementById("ticker-track");
  if (tickerTrack) tickerTrack.innerHTML += tickerTrack.innerHTML;

  /* ---------- v6: build wall — duplicate each row once so the loop is seamless ---------- */
  const projMarquee = document.querySelector(".proj-marquee");
  if (projMarquee && !reduceMotion) {
    projMarquee.classList.add("is-running");
    projMarquee.querySelectorAll("[data-proj-track]").forEach((track, i) => {
      Array.from(track.children).forEach((tile) => {
        const clone = tile.cloneNode(true);
        clone.setAttribute("aria-hidden", "true");
        track.appendChild(clone);
      });
      track.dataset.run = String(i + 1);
    });
  }

  /* ---------- v3: number every section eyebrow (01, 02, ...) ---------- */
  document.querySelectorAll(".section-head .eyebrow").forEach((el, i) => {
    if (el.querySelector(".eyebrow-n")) return;
    const n = document.createElement("span");
    n.className = "eyebrow-n";
    n.setAttribute("aria-hidden", "true");
    n.textContent = String(i + 1).padStart(2, "0");
    el.insertBefore(n, el.firstChild);
  });

  /* ---------- v3: dropdown menus announce their state ---------- */
  document.querySelectorAll(".nav-item").forEach((item) => {
    const link = item.querySelector(".nav-link");
    if (!link) return;
    const set = (v) => link.setAttribute("aria-expanded", String(v));
    item.addEventListener("mouseenter", () => set(true));
    item.addEventListener("mouseleave", () => { set(false); item.classList.remove("open"); });
    item.addEventListener("focusin", () => set(true));
    item.addEventListener("focusout", (e) => { if (!item.contains(e.relatedTarget)) set(false); });
  });

  /* ---------- v3: magnetic buttons (fine pointers only) ---------- */
  if (finePointer && !reduceMotion) {
    document.querySelectorAll(".btn").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width - 0.5) * 6;
        const y = ((e.clientY - r.top) / r.height - 0.5) * 4;
        btn.style.transform = `translate(${x.toFixed(2)}px, ${(y - 1).toFixed(2)}px)`;
      });
      btn.addEventListener("pointerleave", () => { btn.style.transform = ""; });
    });
  }

  /* ---------- v5: right-side section rail (built from the section heads) ---------- */
  const railHeads = Array.from(document.querySelectorAll(".section-head"));
  if (railHeads.length >= 3 && window.matchMedia("(min-width: 1200px)").matches) {
    const rail = document.createElement("nav");
    rail.className = "section-rail";
    rail.setAttribute("aria-label", "On this page");
    const railItems = [];
    const seenRail = new Set();
    railHeads.forEach((head, i) => {
      const titleEl = head.querySelector("h2");
      const eyebrowEl = head.querySelector(".eyebrow");
      let label = "";
      if (eyebrowEl) label = (eyebrowEl.textContent || "").replace(/\s*\d{2}\s*·?\s*/, "").replace(/\s+/g, " ").trim();
      if (!label && titleEl) label = titleEl.textContent.replace(/\s+/g, " ").trim();
      if (!titleEl || !label) return;
      if (seenRail.has(label)) label = titleEl.textContent.replace(/\s+/g, " ").trim().slice(0, 44);
      seenRail.add(label);
      const section = head.closest("section") || head;
      if (!section.id) section.id = "section-" + (i + 1);
      const a = document.createElement("a");
      a.className = "rail-item";
      a.href = "#" + section.id;
      const dot = document.createElement("span");
      dot.className = "rail-dot"; dot.setAttribute("aria-hidden", "true");
      const lab = document.createElement("span");
      lab.className = "rail-label"; lab.textContent = label;
      a.appendChild(dot); a.appendChild(lab);
      rail.appendChild(a);
      railItems.push({ a, section });
    });
    if (railItems.length >= 3) {
      document.body.appendChild(rail);
      const setRail = (id) => railItems.forEach(({ a, section }) => a.classList.toggle("active", section.id === id));
      const rio = new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) setRail(e.target.id); });
      }, { rootMargin: "-28% 0px -62% 0px", threshold: 0 });
      railItems.forEach(({ section }) => rio.observe(section));
      setRail(railItems[0].section.id);
    }
  }

  /* ---------- v4: branded page-transition veil between internal pages ---------- */
  if (!SHOT && !reduceMotion) {
    const veil = document.createElement("div");
    veil.className = "page-veil";
    veil.setAttribute("aria-hidden", "true");
    veil.innerHTML = "<span>Arvion Technologies</span>";
    document.body.appendChild(veil);
    let leaving = false;
    try {
      if (sessionStorage.getItem("arvion-arrive") === "1") {
        sessionStorage.removeItem("arvion-arrive");
        veil.classList.add("on");
        requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => veil.classList.remove("on"), 90)));
      }
    } catch (e) { /* private mode */ }
    document.addEventListener("click", (e) => {
      if (leaving || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
      if (!a) return;
      if (a.target === "_blank" || a.hasAttribute("download")) return;
      const raw = a.getAttribute("href") || "";
      if (!raw || raw.startsWith("#") || /^(mailto:|tel:|javascript:)/i.test(raw)) return;
      let url;
      try { url = new URL(a.href, location.href); } catch (e2) { return; }
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname && url.hash) return; // in-page anchor
      const last = url.pathname.split("/").pop() || "";
      if (last && !/\.html?$/i.test(last)) return; // pdf, json, txt and other files
      e.preventDefault();
      leaving = true;
      try { sessionStorage.setItem("arvion-arrive", "1"); } catch (e3) { /* private mode */ }
      veil.classList.add("on");
      setTimeout(() => { window.location.href = url.href; }, 230);
    });
    window.addEventListener("pageshow", () => { leaving = false; veil.classList.remove("on"); });
  }

  /* ---------- v4: manifesto word reveal ---------- */
  document.querySelectorAll("[data-words]").forEach((el) => {
    if (!("IntersectionObserver" in window) || reduceMotion || SHOT) { el.classList.add("in"); return; }
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    const nodes = [];
    while (walker.nextNode()) {
      const n = walker.currentNode;
      if (!n.nodeValue || !n.nodeValue.trim()) continue;
      const parent = n.parentElement;
      if (parent && parent.closest("em")) continue; // the italic accent stays one unit
      nodes.push(n);
    }
    let idx = 0;
    const split = (node) => {
      const frag = document.createDocumentFragment();
      node.nodeValue.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (!part.trim()) { frag.appendChild(document.createTextNode(part)); return; }
        const s = document.createElement("span");
        s.className = "w";
        s.style.setProperty("--i", String(idx++));
        s.textContent = part;
        frag.appendChild(s);
      });
      node.parentNode.replaceChild(frag, node);
    };
    nodes.forEach((n) => { try { split(n); } catch (e) { /* keep plain text */ } });
    el.querySelectorAll("em").forEach((em) => { em.classList.add("w"); em.style.setProperty("--i", String(idx++)); });
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { el.classList.add("in"); io.unobserve(el); } });
    }, { threshold: 0.18, rootMargin: "0px 0px -8% 0px" });
    io.observe(el);
  });

  /* ---------- v4: spotlight on the work cards ---------- */
  if (finePointer && !reduceMotion) {
    document.querySelectorAll(".show-card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100).toFixed(1) + "%");
        card.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100).toFixed(1) + "%");
      });
    });
  }

  /* ---------- v4: service index — the row for the panel in view stays lit ---------- */
  const svcRows = Array.from(document.querySelectorAll(".svc-row"));
  const svcPanels = Array.from(document.querySelectorAll(".svc-panel"));
  if (svcRows.length && svcPanels.length && "IntersectionObserver" in window) {
    const svcList = document.querySelector(".svc-list");
    const setSvc = (key) => {
      if (!key) return;
      svcRows.forEach((r) => r.classList.toggle("active", r.dataset.svc === key));
      svcPanels.forEach((p) => p.classList.toggle("is-active", p.dataset.svc === key));
      if (svcList && svcList.scrollWidth > svcList.clientWidth + 4) {
        const row = svcRows.find((r) => r.dataset.svc === key);
        if (row) svcList.scrollTo({ left: Math.max(0, row.offsetLeft - 24), behavior: "smooth" });
      }
    };
    const sio = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setSvc(e.target.dataset.svc); });
    }, { rootMargin: "-40% 0px -46% 0px", threshold: 0 });
    svcPanels.forEach((p) => sio.observe(p));
    setSvc(svcPanels[0].dataset.svc);
  }

  /* ---------- v3: 3D type — extrude the hero headline, tilt it with the pointer ---------- */
  const type3d = document.querySelector("[data-type3d]");
  if (type3d) {
    const front = type3d.querySelector(".t3d-front");
    const stage = type3d.querySelector(".t3d-stage");
    const tilt = type3d.querySelector(".t3d-tilt");
    const heroBox = type3d.closest(".hero") || type3d;
    if (front && stage && tilt) {
      const w = window.innerWidth;
      // Mobile gets a text-shadow extrusion (cheap); desktop gets real depth layers.
      const depth = w < 700 ? 0 : w < 1100 ? 8 : 14;
      if (depth) {
        const frag = document.createDocumentFragment();
        for (let i = 1; i <= depth; i++) {
          const layer = document.createElement("div");
          layer.className = "t3d-layer";
          layer.setAttribute("aria-hidden", "true");
          layer.style.setProperty("--i", String(i));
          layer.style.color = `hsl(31 ${52 + i}% ${Math.max(6, 31 - i * 1.5).toFixed(1)}%)`;
          layer.innerHTML = front.innerHTML;
          frag.appendChild(layer);
        }
        stage.appendChild(frag);
      }

      if (finePointer && !reduceMotion && depth) {
        let targetY = 0, targetX = 0, curY = 0, curX = 0, rafId = 0, active = false;
        const render = () => {
          rafId = 0;
          curY += (targetY - curY) * 0.12;
          curX += (targetX - curX) * 0.12;
          tilt.style.transform = `rotateX(${curX.toFixed(2)}deg) rotateY(${curY.toFixed(2)}deg)`;
          const settled = !active && Math.abs(targetY - curY) < 0.05 && Math.abs(targetX - curX) < 0.05;
          if (!settled) rafId = requestAnimationFrame(render);
        };
        const loop = () => { if (!rafId) rafId = requestAnimationFrame(render); };
        heroBox.addEventListener("pointermove", (e) => {
          const r = heroBox.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5;
          const py = (e.clientY - r.top) / r.height - 0.5;
          targetY = px * 18;
          targetX = -py * 11;
          active = true;
          loop();
        });
        heroBox.addEventListener("pointerleave", () => { active = false; targetY = 0; targetX = 0; loop(); });
      }
    }
  }

  /* ---------- v3: hero drifts as you scroll away ---------- */
  const heroEl = document.querySelector(".hero");
  if (heroEl && !reduceMotion && !SHOT) {
    const heroInner = heroEl.querySelector(".hero-inner");
    let heroTick = false;
    const drift = () => {
      heroTick = false;
      if (!heroInner) return;
      const y = Math.min(window.scrollY, window.innerHeight);
      const k = y / window.innerHeight;
      heroInner.style.transform = `translate3d(0, ${(k * 46).toFixed(1)}px, 0)`;
      heroInner.style.opacity = String(Math.max(0, 1 - k * 1.1));
    };
    window.addEventListener("scroll", () => { if (!heroTick) { heroTick = true; requestAnimationFrame(drift); } }, { passive: true });
  }

  window.addEventListener("scroll", () => { setProgress(); setNav(); }, { passive: true });
  window.addEventListener("load", () => { setProgress(); setNav(); });
  setProgress();
  setNav();
})();
