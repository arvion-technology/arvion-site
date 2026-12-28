/* Arvion Technologies company site interactions. No dependencies. */
(() => {
  "use strict";

  /* Screenshot mode: ?shot=1 renders the final state. */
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

  /* Interaction capabilities, read once. Everything moving checks these. */
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Reveal a data-pending header control so enabling it never shifts the nav. */
  const revealButton = (btn) => {
    if (!btn) return;
    btn.hidden = false;
    btn.removeAttribute("data-pending");
    btn.removeAttribute("aria-hidden");
    btn.removeAttribute("tabindex");
  };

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
  if (SHOT || reduceMotion) {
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

  /* ---------- sample card previews: hover/focus + Preview button ---------- */
  document.querySelectorAll(".sample-card[data-loop]").forEach((card) => {
    const media = card.querySelector(".sample-media");
    if (!media) return;
    const src = card.dataset.loop;
    const nameEl = card.querySelector("h3");
    const name = nameEl ? nameEl.textContent.trim() : "sample";
    const btn = card.querySelector(".sample-preview");
    const label = btn ? btn.querySelector(".sp-label") : null;
    const glyph = btn ? btn.querySelector(".sp-glyph") : null;
    const samples = card.closest(".samples");
    let video = null;
    let explicit = false;
    const build = () => {
      video = document.createElement("video");
      video.className = "sample-video";
      video.src = src;
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.setAttribute("aria-hidden", "true");
      video.preload = "none";
      media.appendChild(video);
    };
    const sync = () => {
      if (!btn) return;
      btn.setAttribute("aria-pressed", String(explicit));
      if (label) label.textContent = explicit ? "Pause" : "Preview";
      if (glyph) glyph.textContent = explicit ? "❚❚" : "▶";
      btn.setAttribute("aria-label", (explicit ? "Pause the " : "Preview the ") + name + (explicit ? " preview" : " demo"));
    };
    const show = () => {
      if (!video) build();
      const p = video.play();
      if (p && p.catch) p.catch(() => {});
      media.classList.add("is-playing");
    };
    const hide = () => {
      if (video) video.pause();
      media.classList.remove("is-playing");
      if (explicit) { explicit = false; sync(); }
    };
    card.dataset.enhanced = "1";
    if (samples) samples.classList.add("is-live");
    if (btn) {
      sync();
      btn.addEventListener("click", () => {
        explicit = !explicit;
        sync();
        if (explicit) show(); else hide();
      });
    }
    if (finePointer && !reduceMotion) {
      card.addEventListener("mouseenter", show);
      card.addEventListener("mouseleave", () => { if (!explicit) hide(); });
      card.addEventListener("focusin", show);
      card.addEventListener("focusout", (e) => { if (!card.contains(e.relatedTarget) && !explicit) hide(); });
    }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        if (!entries[0].isIntersecting) hide();
      }, { threshold: 0 }).observe(card);
    }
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

  /* ---------- FAQ: close siblings on open (not for print) ---------- */
  let printDetails = false;
  const faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach((item) => {
    item.addEventListener("toggle", () => {
      if (item.open && !printDetails) faqItems.forEach((o) => { if (o !== item) o.open = false; });
    });
  });

  /* ---------- hero gold-dust particles ---------- */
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

  /* ---------- contact form: compose email, no backend ---------- */
  const form = document.querySelector("#contact-form");
  if (form) {
    // role="status" announces the result; .form-status:empty hides it; edits clear it.
    const contactStatus = document.getElementById("contact-status");
    if (contactStatus) form.addEventListener("input", () => { contactStatus.textContent = ""; });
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
      if (contactStatus) contactStatus.textContent = "Opening your email app with this brief. If nothing opens, write to info@arviontech.net.";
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

  /* ---------- print: open every <details> so FAQ answers print ---------- */
  const openForPrint = () => {
    printDetails = true;
    document.querySelectorAll("details").forEach((d) => { if (!d.open) d.open = true; });
    // toggle events are queued; keep the guard through them, then restore accordion behaviour
    setTimeout(() => { printDetails = false; }, 350);
  };
  window.addEventListener("beforeprint", openForPrint);
  window.addEventListener("afterprint", () => { printDetails = false; });
  try {
    const printMQ = window.matchMedia("print");
    const onPrint = (e) => { if (e.matches) openForPrint(); else printDetails = false; };
    if (printMQ.addEventListener) printMQ.addEventListener("change", onPrint);
    else if (printMQ.addListener) printMQ.addListener(onPrint);
    if (printMQ.matches) openForPrint();
  } catch (e) { /* older browsers */ }

  /* ---------- section videos: load and play only when visible ---------- */
  /* ---------- hero video: poster first, film when idle ---------- */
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
  const saveData = !!(navigator.connection && navigator.connection.saveData);
  if (lazyVideos.length && !reduceMotion && !saveData) {
    if ("IntersectionObserver" in window) {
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
  }

  /* ---------- 3D ring gallery (drag / arrows / auto-rotate + pause) ---------- */
  const ring = document.getElementById("ring");
  const ringStatic = new URLSearchParams(location.search).has("ringstatic");
  const ringSection = ring ? ring.closest(".ring-section") : null;
  if (ring && !reduceMotion && !ringStatic && window.matchMedia("(min-width: 821px)").matches) {
    const toggle = ringSection ? ringSection.querySelector("[data-ring-toggle]") : null;
    let rot = 0, dragging = false, lastX = 0, rafId = 0, visible = true, hovering = false, paused = false;
    ring.tabIndex = 0;
    ring.setAttribute("role", "group");
    ring.setAttribute("aria-label", "Interactive ring of six product screenshots. Use the left and right arrow keys, or drag, to rotate.");
    if (ringSection) ringSection.classList.add("ring-live");
    if (toggle) toggle.hidden = false;
    const applyRing = () => { ring.style.transform = `rotateY(${rot.toFixed(2)}deg)`; };
    const spin = () => {
      if (!dragging && visible && !hovering && !paused) { rot += 0.06; applyRing(); }
      rafId = requestAnimationFrame(spin);
    };
    const syncRing = () => {
      if (ringSection) ringSection.classList.toggle("ring-paused", paused);
      if (!toggle) return;
      toggle.textContent = paused ? "Play rotation" : "Pause rotation";
      toggle.title = paused ? "Let the ring rotate again" : "Stop the ring from rotating";
    };
    if (toggle) toggle.addEventListener("click", () => { paused = !paused; syncRing(); });
    ring.addEventListener("dragstart", (e) => e.preventDefault());
    ring.addEventListener("pointerenter", () => { hovering = true; });
    ring.addEventListener("pointerleave", () => { hovering = false; });
    ring.addEventListener("focusin", () => { hovering = true; });
    ring.addEventListener("focusout", (e) => { if (!ring.contains(e.relatedTarget)) hovering = false; });
    ring.addEventListener("pointerdown", (e) => { e.preventDefault(); dragging = true; lastX = e.clientX; ring.setPointerCapture(e.pointerId); });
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
    syncRing();
    spin();
  }

  /* ---------- marquee: duplicate track for a seamless loop (AT-hidden clones) ---------- */
  const track = document.querySelector(".marquee-track");
  if (track) {
    Array.from(track.children).forEach((el) => {
      const clone = el.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      track.appendChild(clone);
    });
  }

  /* ---------- moving project carousel: autoplay, Pause, keys, reduced motion ---------- */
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
    const mover = moverImg.closest(".mover") || moverImg;
    const toggle = mover.querySelector("[data-mover-toggle]");
    let idx = 0, timer = 0, userPaused = reduceMotion, hovering = false, focusWithin = false, visible = true;
    const canRun = () => !userPaused && !hovering && !focusWithin && visible;
    const freezeBar = () => {
      if (!bar) return;
      const full = bar.parentElement ? bar.parentElement.getBoundingClientRect().width : 0;
      const w = bar.getBoundingClientRect().width;
      bar.style.transition = "none";
      bar.style.width = (full > 0 ? (w / full) * 100 : 0) + "%";
    };
    const zeroBar = () => { if (!bar) return; bar.style.transition = "none"; bar.style.width = "0%"; };
    const startBar = () => {
      if (!bar) return;
      bar.style.transition = "none"; bar.style.width = "0%";
      void bar.offsetWidth;
      bar.style.transition = "width 5s linear"; bar.style.width = "100%";
    };
    const stop = () => { clearInterval(timer); timer = 0; };
    const syncToggle = () => {
      if (!toggle) return;
      toggle.hidden = false;
      const lbl = toggle.querySelector(".mt-label");
      const gly = toggle.querySelector(".mt-glyph");
      if (lbl) lbl.textContent = userPaused ? "Play demo" : "Pause demo";
      if (gly) gly.textContent = userPaused ? "▶" : "❚❚";
      toggle.title = userPaused ? "Let the demo advance automatically" : "Stop the demo at this step";
    };
    const show = (i) => {
      idx = (i + SLIDES.length) % SLIDES.length;
      const s = SLIDES[idx];
      moverImg.style.opacity = "0";
      setTimeout(() => { moverImg.src = s.img; moverImg.alt = s.cap.replace(/<[^>]+>/g, ""); moverImg.style.opacity = "1"; }, 160);
      url.textContent = s.url;
      cap.innerHTML = s.cap;
      steps.forEach((el, n) => {
        el.classList.toggle("active", n === idx);
        if (n === idx) el.setAttribute("aria-current", "step"); else el.removeAttribute("aria-current");
      });
    };
    const start = () => {
      stop();
      if (!canRun()) { freezeBar(); return; }
      startBar();
      timer = setInterval(() => show(idx + 1), 5000);
    };
    steps.forEach((el, n) => el.addEventListener("click", () => {
      show(n);
      if (canRun()) start(); else { stop(); zeroBar(); }
    }));
    if (toggle) {
      toggle.addEventListener("click", () => {
        userPaused = !userPaused;
        if (!userPaused) { hovering = false; focusWithin = false; }
        syncToggle();
        if (userPaused) { stop(); freezeBar(); } else { start(); }
      });
    }
    mover.addEventListener("mouseenter", () => { if (finePointer) { hovering = true; stop(); freezeBar(); } });
    mover.addEventListener("mouseleave", () => { if (finePointer) { hovering = false; start(); } });
    mover.addEventListener("focusin", (e) => {
      if (e.target && e.target.matches && e.target.matches(":focus-visible")) { focusWithin = true; stop(); freezeBar(); }
    });
    mover.addEventListener("focusout", (e) => {
      if (!mover.contains(e.relatedTarget)) { focusWithin = false; start(); }
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
        if (visible) start(); else stop();
      }, { threshold: 0.15 }).observe(mover);
    }
    show(0);
    syncToggle();
    if (userPaused) zeroBar(); else start();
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
    // Close when keyboard focus leaves the menu/toggle, or when the pointer clicks outside it.
    const closeIfFocusLeft = (e) => {
      if (mobileMenu.hidden) return;
      const to = e.relatedTarget;
      if (!to || mobileMenu.contains(to) || toggle.contains(to)) return;
      close();
    };
    mobileMenu.addEventListener("focusout", closeIfFocusLeft);
    toggle.addEventListener("focusout", closeIfFocusLeft);
    document.addEventListener("click", (e) => {
      if (mobileMenu.hidden || mobileMenu.contains(e.target) || toggle.contains(e.target)) return;
      close();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !mobileMenu.hidden) { close(); toggle.focus(); }
    });
    if (new URLSearchParams(location.search).has("menu")) { mobileMenu.hidden = false; toggle.setAttribute("aria-expanded", "true"); }
    window.addEventListener("resize", () => { if (window.innerWidth > 1239) close(); }, { passive: true });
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

  /* ---------- v6: build wall — seamless loop + Pause/Play ---------- */
  const projMarquee = document.querySelector(".proj-marquee");
  const wallToggle = document.querySelector("[data-wall-toggle]");
  if (projMarquee && !reduceMotion) {
    projMarquee.classList.add("is-running");
    const wallSection = projMarquee.closest(".build-wall");
    if (wallSection) wallSection.classList.add("is-live");
    projMarquee.querySelectorAll("[data-proj-track]").forEach((track, i) => {
      Array.from(track.children).forEach((tile) => {
        const clone = tile.cloneNode(true);
        clone.setAttribute("aria-hidden", "true");
        track.appendChild(clone);
      });
      track.dataset.run = String(i + 1);
    });
    if (wallToggle) {
      wallToggle.hidden = false;
      const syncWall = () => {
        const paused = projMarquee.classList.contains("is-paused");
        wallToggle.textContent = paused ? "Play wall" : "Pause wall";
        wallToggle.title = paused ? "Let the wall scroll again" : "Stop the wall from scrolling";
      };
      wallToggle.addEventListener("click", () => { projMarquee.classList.toggle("is-paused"); syncWall(); });
      syncWall();
    }
  }

  /* ---------- ticker and technology strip: local pause controls ---------- */
  const tickerEl = document.querySelector(".ticker");
  const tickerToggle = document.querySelector("[data-ticker-toggle]");
  if (tickerEl && tickerToggle && !reduceMotion) {
    tickerToggle.hidden = false;
    const syncTicker = () => {
      const paused = tickerEl.classList.contains("is-paused");
      tickerToggle.textContent = paused ? "Play ticker" : "Pause ticker";
      tickerToggle.title = paused ? "Let the ticker scroll again" : "Stop the ticker from scrolling";
    };
    tickerToggle.addEventListener("click", () => { tickerEl.classList.toggle("is-paused"); syncTicker(); });
    syncTicker();
  }
  const techWrap = document.querySelector(".marquee-wrap");
  const techToggle = document.querySelector("[data-tech-toggle]");
  if (techWrap && techToggle && !reduceMotion) {
    techToggle.hidden = false;
    const syncTech = () => {
      const paused = techWrap.classList.contains("is-paused");
      techToggle.textContent = paused ? "Play tech strip" : "Pause tech strip";
      techToggle.title = paused ? "Let the technology strip scroll again" : "Stop the technology strip from scrolling";
    };
    techToggle.addEventListener("click", () => { techWrap.classList.toggle("is-paused"); syncTech(); });
    syncTech();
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

  /* ---------- v5: right-side section rail ---------- */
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

  /* ---------- v4: page-transition veil ---------- */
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

  /* ---------- v4: service index row highlight ---------- */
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

  /* ---------- v3: 3D type — extrude headline, tilt with pointer ---------- */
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

  /* ---------- v7: stable FAQ/people ids ---------- */
  const slugId = (text) => (text || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 64).replace(/-+$/g, "");
  document.querySelectorAll("details.faq-item").forEach((item) => {
    const q = item.querySelector("summary");
    if (q && !item.id) item.id = "faq-" + slugId(q.textContent || "");
  });
  document.querySelectorAll("article.person").forEach((card) => {
    const name = card.querySelector("h3");
    if (name && !card.id) card.id = "person-" + slugId(name.textContent || "");
  });
  const revealHashTarget = () => {
    const raw = (location.hash || "").slice(1);
    if (!raw || !/^(faq|person|quick-answer)-/.test(raw)) return;
    let el = null;
    try { el = document.getElementById(decodeURIComponent(raw)); } catch (err) { el = document.getElementById(raw); }
    if (!el) return;
    // Opening one answer closes the previously open one (and the page may start with another
    // answer open), so wait for that initial toggle before opening ours, then keep re-opening and
    // re-aligning while late fonts or images move the page — until the visitor takes over.
    let cancelled = false;
    let ro = null;
    const stop = () => { cancelled = true; if (ro) ro.disconnect(); };
    const settle = () => {
      if (cancelled || !el.isConnected) return;
      if (el.tagName === "DETAILS" && !el.open) el.open = true;
      const want = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
      const top = el.getBoundingClientRect().top;
      if (Math.abs(top - want) > 4) {
        window.scrollTo({ top: Math.max(0, window.scrollY + top - want), behavior: "instant" });
      }
    };
    window.addEventListener("wheel", stop, { passive: true, once: true });
    window.addEventListener("touchstart", stop, { passive: true, once: true });
    window.addEventListener("keydown", stop, { once: true });
    window.addEventListener("pointerdown", stop, { once: true });
    window.setTimeout(settle, 30);
    if ("ResizeObserver" in window) {
      ro = new ResizeObserver(settle);
      ro.observe(document.body);
    }
    let nudges = 0;
    const nudge = () => { settle(); if (++nudges < 16) window.setTimeout(nudge, 120); };
    window.setTimeout(nudge, 120);
    window.addEventListener("load", () => { if (!cancelled) settle(); }, { once: true });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => { if (!cancelled) settle(); }).catch(() => {});
    }
    window.setTimeout(stop, 5000);
  };
  window.addEventListener("hashchange", revealHashTarget);
  revealHashTarget();

  /* ---------- v7: search palette (build-search-index.py) ---------- */
  const searchOpeners = Array.from(document.querySelectorAll("[data-search-open]"));
  if (searchOpeners.length) {
    const isMac = /Mac|iPhone|iPad|iPod/.test((navigator.platform || "") + " " + (navigator.userAgent || ""));
    const STOP = new Set(["the", "a", "an", "of", "to", "in", "on", "for", "and", "or", "is", "are", "was", "be", "do", "does", "did", "how", "what", "who", "why", "when", "where", "which", "can", "could", "should", "we", "you", "your", "our", "my", "i", "me", "it", "its", "with", "at", "by", "from", "as", "vs", "about", "that", "this", "have", "has", "much", "many", "there"]);
    const PRIORITY = { Home: 0, Page: 2, Service: 1, Guide: 2, "Case study": 3, Answer: 2, Person: 5, Project: 4, Labs: 5 };
    const SUGGESTIONS = ["How much does software cost?", "Who owns the code?", "What services does Arvion provide?", "Is Nepal good for outsourcing?", "How long does a project take?", "How do you stop AI making things up?"];
    const QUICK = [
      ["services.html", "All services"],
      ["work.html", "Work and case studies"],
      ["guides.html", "Guides for buyers"],
      ["faq.html", "Questions and answers"],
      ["press-kit.html", "Press kit"],
      ["contact.html", "Contact"],
    ];

    const modal = document.createElement("div");
    modal.className = "search-modal";
    modal.id = "site-search";
    modal.hidden = true;
    modal.innerHTML =
      '<div class="search-backdrop" data-search-close></div>' +
      '<div class="search-panel" role="dialog" aria-modal="true" aria-label="Search Arvion Technologies">' +
        '<div class="search-top">' +
          '<span class="search-icon" aria-hidden="true"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="6.4"/><path d="m15.8 15.8 4.7 4.7"/></svg></span>' +
          '<input class="search-input" id="search-input" type="search" name="q" placeholder="Search services, answers, guides, projects…" autocomplete="off" autocapitalize="off" spellcheck="false" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-haspopup="listbox" aria-controls="search-results" aria-label="Search this site" />' +
          '<button class="search-esc" type="button" data-search-close aria-label="Close search: Esc">Esc</button>' +
        '</div>' +
        '<div class="search-body">' +
          '<div class="search-results" id="search-results"></div>' +
          '<div class="search-status" role="status" aria-live="polite" id="search-status"></div>' +
          '<div class="search-status" role="status" aria-live="polite" id="search-active"></div>' +
        '</div>' +
        '<div class="search-foot">' +
          '<span><kbd>↑</kbd><kbd>↓</kbd> to move</span>' +
          '<span><kbd>↵</kbd> to open</span>' +
          '<span><kbd>esc</kbd> to close</span>' +
          '<span class="search-note">Indexed locally · zero trackers</span>' +
        '</div>' +
      '</div>';
    document.body.appendChild(modal);

    const input = modal.querySelector("#search-input");
    const resultsEl = modal.querySelector("#search-results");
    const statusEl = modal.querySelector("#search-status");
    const activeEl = modal.querySelector("#search-active");
    const noteEl = modal.querySelector(".search-note");
    let indexDoc = null;
    let indexPromise = null;
    let indexFailed = false;
    let isOpen = false;
    let lastFocus = null;
    let active = -1;

    const setExpanded = (open) => {
      input.setAttribute("aria-expanded", String(open));
      if (!open) {
        input.removeAttribute("aria-activedescendant");
        if (activeEl) activeEl.textContent = "";
      }
    };
    const clearActive = () => {
      active = -1;
      input.removeAttribute("aria-activedescendant");
      if (activeEl) activeEl.textContent = "";
    };

    const norm = (s) => (s || "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
    const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const termVariants = (term) => {
      const out = [term];
      if (term.length > 3 && term.endsWith("ies")) out.push(term.slice(0, -3) + "y");
      if (term.length > 3 && term.endsWith("s") && !term.endsWith("ss")) out.push(term.slice(0, -1));
      return out;
    };

    const loadIndex = () => {
      if (!indexPromise) {
        indexPromise = fetch("search-index.json")
          .then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
          .then((doc) => { indexDoc = doc; return doc; })
          .catch((err) => { indexFailed = true; throw err; });
      }
      return indexPromise;
    };

    const termsOf = (query) => {
      const raw = norm(query).split(/[^a-z0-9]+/).filter(Boolean);
      const kept = raw.filter((w) => w.length > 1 && !STOP.has(w));
      const picked = kept.length ? kept : raw;
      return Array.from(new Set(picked)).sort((a, b) => b.length - a.length).slice(0, 8);
    };

    const score = (item, terms, qnorm) => {
      const t = norm(item.t);
      const s = norm(item.s);
      const k = norm(item.k);
      const c = norm(item.c);
      let total = 0;
      let matched = 0;
      for (const term of terms) {
        let best = 0;
        for (const v of termVariants(term)) {
          const re = new RegExp("(^|[^a-z0-9])" + escRe(v));
          let sc = 0;
          if (t === v) sc = 150;
          else if (t.startsWith(v)) sc = 100;
          else if (re.test(t)) sc = 76;
          else if (t.includes(v)) sc = 48;
          if (re.test(k)) sc = Math.max(sc, 42);
          if (re.test(s)) sc = Math.max(sc, 24);
          if (re.test(c)) sc = Math.max(sc, 12);
          best = Math.max(best, sc);
        }
        if (!best) continue;
        matched++;
        total += best;
      }
      if (matched === terms.length && t === terms.join(" ")) total += 90;
      total -= Math.min(t.length, 90) * 0.12;
      // A three-word-plus query that appears whole in the question beats a looser token match.
      if (qnorm && qnorm.split(" ").length >= 3 && qnorm.length >= 8 && t.includes(qnorm)) total += 80;
      total += (10 - (PRIORITY[item.c] ?? 5)) * 0.5;
      return { matched, score: total };
    };

    const highlight = (text, terms) => {
      const frag = document.createDocumentFragment();
      if (!text) return frag;
      if (!terms.length) { frag.appendChild(document.createTextNode(text)); return frag; }
      const alts = [];
      terms.forEach((t) => termVariants(t).forEach((v) => { if (!alts.includes(v)) alts.push(v); }));
      const re = new RegExp("(^|[^A-Za-z0-9])(" + alts.map(escRe).join("|") + ")", "ig");
      let last = 0;
      let m;
      while ((m = re.exec(text))) {
        const start = m.index + m[1].length;
        if (start > last) frag.appendChild(document.createTextNode(text.slice(last, start)));
        const mark = document.createElement("mark");
        mark.textContent = text.slice(start, start + m[2].length);
        frag.appendChild(mark);
        last = start + m[2].length;
        if (re.lastIndex === m.index) re.lastIndex++;
      }
      if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
      return frag;
    };

    const chipRow = (labels) => {
      const wrap = document.createElement("div");
      wrap.className = "search-chips";
      labels.forEach((label) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "search-chip";
        b.textContent = label;
        b.addEventListener("click", () => { input.value = label; input.focus(); run(); });
        wrap.appendChild(b);
      });
      return wrap;
    };

    const setActive = (i, announce) => {
      const nodes = resultsEl.querySelectorAll(".search-item");
      if (!nodes.length) { clearActive(); return; }
      active = Math.max(0, Math.min(nodes.length - 1, i));
      nodes.forEach((node, idx) => {
        node.classList.toggle("is-active", idx === active);
        node.setAttribute("aria-selected", String(idx === active));
      });
      const el = nodes[active];
      if (el && el.id) input.setAttribute("aria-activedescendant", el.id);
      if (activeEl && announce !== false) {
        activeEl.textContent = "Result " + (active + 1) + " of " + nodes.length + ": " + (el.dataset.announce || el.textContent || "").trim();
      }
      if (el && el.scrollIntoView) el.scrollIntoView({ block: "nearest" });
    };

    const renderIdle = () => {
      resultsEl.textContent = "";
      setExpanded(false);
      resultsEl.removeAttribute("role");
      resultsEl.removeAttribute("aria-label");
      clearActive();
      const wrap = document.createElement("div");
      wrap.className = "search-idle";
      const l1 = document.createElement("p"); l1.className = "search-label"; l1.textContent = "Try a search"; wrap.appendChild(l1);
      wrap.appendChild(chipRow(SUGGESTIONS));
      const l2 = document.createElement("p"); l2.className = "search-label"; l2.textContent = "Jump to"; wrap.appendChild(l2);
      const quick = document.createElement("div"); quick.className = "search-quick";
      QUICK.forEach(([href, label]) => {
        const a = document.createElement("a"); a.href = href;
        const arrow = document.createElement("span"); arrow.setAttribute("aria-hidden", "true"); arrow.textContent = "→";
        const b = document.createElement("b"); b.textContent = label;
        a.append(arrow, b);
        a.addEventListener("click", () => closeSearch(false));
        quick.appendChild(a);
      });
      wrap.appendChild(quick);
      resultsEl.appendChild(wrap);
      noteEl.textContent = indexDoc ? indexDoc.items.length + " entries · zero trackers" : "Indexed locally · zero trackers";
      statusEl.textContent = "Type to search pages, services, answers, projects and people.";
    };

    const renderEmpty = (query) => {
      resultsEl.textContent = "";
      setExpanded(false);
      resultsEl.removeAttribute("role");
      resultsEl.removeAttribute("aria-label");
      clearActive();
      const wrap = document.createElement("div");
      wrap.className = "search-empty";
      const p1 = document.createElement("p");
      const b = document.createElement("b"); b.textContent = "No matches for “" + query + "”.";
      p1.appendChild(b); wrap.appendChild(p1);
      const p2 = document.createElement("p"); p2.textContent = "Try a shorter word, or one of these:"; wrap.appendChild(p2);
      wrap.appendChild(chipRow(SUGGESTIONS));
      const p3 = document.createElement("p"); p3.className = "search-empty-mail";
      p3.appendChild(document.createTextNode("Or email "));
      const mail = document.createElement("a"); mail.href = "mailto:info@arviontech.net"; mail.textContent = "info@arviontech.net";
      p3.appendChild(mail);
      p3.appendChild(document.createTextNode(" — we reply within one business day."));
      wrap.appendChild(p3);
      resultsEl.appendChild(wrap);
      statusEl.textContent = "No results for " + query;
    };

    const renderError = () => {
      resultsEl.textContent = "";
      setExpanded(false);
      resultsEl.removeAttribute("role");
      resultsEl.removeAttribute("aria-label");
      clearActive();
      const wrap = document.createElement("div");
      wrap.className = "search-empty";
      const p1 = document.createElement("p");
      const b = document.createElement("b"); b.textContent = "Search is unavailable right now.";
      p1.appendChild(b); wrap.appendChild(p1);
      const p2 = document.createElement("p");
      const links = [["services.html", "Services"], ["guides.html", "Guides"], ["faq.html", "Questions and answers"], ["contact.html", "Contact"]];
      p2.appendChild(document.createTextNode("You can still browse "));
      links.forEach(([href, label], i) => {
        if (i) p2.appendChild(document.createTextNode(i === links.length - 1 ? " or " : ", "));
        const a = document.createElement("a"); a.href = href; a.textContent = label; p2.appendChild(a);
      });
      p2.appendChild(document.createTextNode("."));
      wrap.appendChild(p2);
      resultsEl.appendChild(wrap);
      statusEl.textContent = "Search unavailable";
    };

    const renderResults = (list, query, terms, close) => {
      resultsEl.textContent = "";
      if (!list.length) { renderEmpty(query); return; }
      resultsEl.setAttribute("role", "listbox");
      resultsEl.setAttribute("aria-label", "Search results");
      const answerFirst = !close && list[0] && list[0].c === "Answer" && list[0].a;
      list.forEach((item, idx) => {
        const isAnswer = answerFirst && idx === 0;
        const a = document.createElement("a");
        a.className = "search-item" + (isAnswer ? " is-answer" : "");
        a.href = item.u;
        a.id = "search-opt-" + idx;
        a.tabIndex = -1;
        a.setAttribute("role", "option");
        a.setAttribute("aria-selected", "false");
        a.dataset.announce = (item.c || "Result") + ": " + item.t + (item.x ? " (opens in a new tab)" : "");
        if (item.x) { a.target = "_blank"; a.rel = "noopener"; }
        const kind = document.createElement("span"); kind.className = "search-kind"; kind.textContent = item.c;
        const text = document.createElement("span"); text.className = "search-text";
        if (isAnswer) {
          const best = document.createElement("span"); best.className = "search-best"; best.textContent = "Direct answer";
          text.appendChild(best);
        }
        const title = document.createElement("span"); title.className = "search-title"; title.appendChild(highlight(item.t, terms));
        const snip = document.createElement("span"); snip.className = "search-snippet";
        snip.appendChild(highlight((isAnswer ? item.a : item.s) || "", terms));
        text.append(title, snip);
        if (isAnswer) {
          const src = document.createElement("span"); src.className = "search-source";
          src.appendChild(document.createTextNode("Arvion Technologies · "));
          const b = document.createElement("b"); b.textContent = (item.src || "FAQ") + " · read the full answer →";
          src.appendChild(b);
          text.appendChild(src);
        }
        const go = document.createElement("span"); go.className = "search-go"; go.setAttribute("aria-hidden", "true"); go.textContent = item.x ? "↗" : "↵";
        a.append(kind, text, go);
        a.addEventListener("click", () => closeSearch(false));
        resultsEl.appendChild(a);
      });
      statusEl.textContent = close
        ? list.length + (list.length === 1 ? " close match" : " close matches") + " for " + query
        : (answerFirst ? "Direct answer + " : "") + list.length + (list.length === 1 ? " result" : " results") + " for " + query;
      setExpanded(true);
      setActive(0, false);
    };

    function run() {
      const query = (input.value || "").trim();
      if (!query) { renderIdle(); return; }
      if (indexFailed) { renderError(); return; }
      if (!indexDoc) {
        resultsEl.textContent = "";
        setExpanded(false);
        resultsEl.removeAttribute("role");
        resultsEl.removeAttribute("aria-label");
        clearActive();
        const load = document.createElement("div"); load.className = "search-loading"; load.textContent = "Loading the index…";
        resultsEl.appendChild(load);
        statusEl.textContent = "Loading search index";
        loadIndex()
          .then(() => { if (isOpen && (input.value || "").trim() === query) run(); })
          .catch(() => { if (isOpen) renderError(); });
        return;
      }
      const terms = termsOf(query);
      const qnorm = norm(query);
      const question = /^(how|what|who|why|when|where|which|can|could|do|does|did|is|are|should|will|would)\b/i.test(query);
      const exact = [];
      const partial = [];
      indexDoc.items.forEach((item) => {
        const sc = score(item, terms, qnorm);
        if (!sc.matched) return;
        if (sc.matched === terms.length) exact.push({ item, score: sc.score + (question && item.c === "Answer" ? 60 : 0) });
        partial.push({ item, matched: sc.matched, score: sc.score });
      });
      if (exact.length) {
        exact.sort((a, b) => b.score - a.score || a.item.t.length - b.item.t.length);
        renderResults(exact.slice(0, 14).map((h) => h.item), query, terms, false);
        return;
      }
      // No entry contains every word: show the closest matches rather than an empty state.
      const minMatch = terms.length <= 2 ? 1 : Math.min(terms.length, 3);
      const close = partial.filter((h) => h.matched >= minMatch);
      close.sort((a, b) => b.matched - a.matched || b.score - a.score || a.item.t.length - b.item.t.length);
      renderResults(close.slice(0, 14).map((h) => h.item), query, terms, true);
    }

    function openSearch() {
      if (isOpen) return;
      if (mobileMenu && !mobileMenu.hidden) { mobileMenu.hidden = true; if (toggle) toggle.setAttribute("aria-expanded", "false"); }
      isOpen = true;
      lastFocus = document.activeElement;
      modal.hidden = false;
      document.documentElement.classList.add("search-open");
      if (reduceMotion) modal.classList.add("open");
      else requestAnimationFrame(() => modal.classList.add("open"));
      input.focus({ preventScroll: true });
      if (input.value) input.select();
      run();
    }

    function closeSearch(restoreFocus) {
      if (!isOpen) return;
      isOpen = false;
      setExpanded(false);
      resultsEl.removeAttribute("role");
      resultsEl.removeAttribute("aria-label");
      clearActive();
      modal.classList.remove("open");
      document.documentElement.classList.remove("search-open");
      const done = () => { if (!isOpen) modal.hidden = true; };
      if (reduceMotion) done(); else window.setTimeout(done, 210);
      if (restoreFocus !== false && lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }

    searchOpeners.forEach((btn) => {
      revealButton(btn);
      btn.setAttribute("aria-keyshortcuts", "Control+K Meta+K");
      const hint = btn.querySelector("[data-search-kbd]");
      const shortcut = isMac ? "⌘K" : "Ctrl K";
      if (hint) hint.textContent = shortcut;
      btn.setAttribute("aria-label", "Search this site: " + shortcut);
      btn.addEventListener("click", () => { if (isOpen) closeSearch(); else openSearch(); });
      const warm = () => { loadIndex().catch(() => {}); };
      btn.addEventListener("pointerenter", warm, { once: true });
      btn.addEventListener("focus", warm, { once: true });
    });
    modal.querySelectorAll("[data-search-close]").forEach((el) => {
      el.addEventListener("click", () => closeSearch());
    });
    input.addEventListener("input", run);
    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") { e.preventDefault(); setActive(active + 1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); setActive(active - 1); }
      else if (e.key === "Enter") {
        const node = resultsEl.querySelectorAll(".search-item")[active];
        if (node) { e.preventDefault(); node.click(); }
      }
    });
    modal.addEventListener("keydown", (e) => {
      if (e.key !== "Tab") return;
      const focusables = Array.from(modal.querySelectorAll('button, a[href]:not([tabindex="-1"]), input')).filter((el) => el.offsetParent !== null);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    document.addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && (e.key === "k" || e.key === "K")) {
        e.preventDefault();
        if (isOpen) closeSearch(); else openSearch();
        return;
      }
      if (e.key === "Escape" && isOpen) { e.preventDefault(); closeSearch(); }
    });
  }

  /* ---------- v8: optional ambient sound (WebAudio, no audio files) ---------- */
  const soundButtons = Array.from(document.querySelectorAll("[data-sound-toggle]"));
  if (soundButtons.length && (window.AudioContext || window.webkitAudioContext)) {
    const SOUND_TARGET = 0.2;
    const SOUND_KEY = "arvion-sound";
    let audio = null;
    let playing = false;
    let pending = false;

    // Build the ambient graph on any BaseAudioContext (live, or offline for tests).
    const buildAmbient = (ctx) => {
      const master = ctx.createGain();
      master.gain.value = 0;
      const breathe = ctx.createGain();
      breathe.gain.value = 0.86;
      master.connect(breathe);
      breathe.connect(ctx.destination);

      // Generated impulse response: a soft, dark room.
      const conv = ctx.createConvolver();
      const len = Math.max(1, Math.floor(ctx.sampleRate * 3.4));
      const imp = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let c = 0; c < 2; c++) {
        const d = imp.getChannelData(c);
        for (let i = 0; i < len; i++) {
          d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6) * (1 - Math.exp(-i / 260));
        }
      }
      conv.buffer = imp;
      const wet = ctx.createGain();
      wet.gain.value = 0.55;
      conv.connect(wet);
      wet.connect(master);
      const dry = ctx.createGain();
      dry.gain.value = 0.65;
      dry.connect(master);

      const lfo = (rate, depth, param, base) => {
        const osc = ctx.createOscillator();
        osc.frequency.value = rate;
        const g = ctx.createGain();
        g.gain.value = depth;
        osc.connect(g);
        g.connect(param);
        param.value = base;
        osc.start();
      };

      // Dsus2 bed: D2, A2, D3, E3, A3, D4 — open, warm, unresolved.
      const voices = [
        [73.42, 0.17, -0.28, "sine"],
        [110.0, 0.12, 0.3, "triangle"],
        [146.83, 0.085, -0.12, "triangle"],
        [164.81, 0.055, 0.2, "sine"],
        [220.0, 0.045, -0.34, "sine"],
        [293.66, 0.02, 0.36, "sine"],
      ];
      voices.forEach(([f, g, pan, type], idx) => {
        const filt = ctx.createBiquadFilter();
        filt.type = "lowpass";
        filt.frequency.value = 380 + idx * 95;
        filt.Q.value = 0.55;
        const gain = ctx.createGain();
        gain.gain.value = g;
        filt.connect(gain);
        if (ctx.createStereoPanner) {
          const panner = ctx.createStereoPanner();
          panner.pan.value = pan;
          gain.connect(panner);
          panner.connect(dry);
          panner.connect(conv);
        } else {
          gain.connect(dry);
          gain.connect(conv);
        }
        const a = ctx.createOscillator();
        a.type = type;
        a.frequency.value = f;
        a.detune.value = -(4 + idx);
        const b = ctx.createOscillator();
        b.type = "sine";
        b.frequency.value = f;
        b.detune.value = 5 + idx * 2;
        a.connect(filt);
        b.connect(filt);
        a.start();
        b.start();
        lfo(0.028 + idx * 0.009, 0.32, gain.gain, g);
        lfo(0.041 + idx * 0.006, 55 + idx * 16, filt.frequency, filt.frequency.value);
      });

      // Air: quiet brown noise through a low pass, so the pad has texture.
      const nlen = Math.max(1, Math.floor(ctx.sampleRate * 3));
      const nbuf = ctx.createBuffer(1, nlen, ctx.sampleRate);
      const nd = nbuf.getChannelData(0);
      let brown = 0;
      for (let i = 0; i < nlen; i++) {
        const w = Math.random() * 2 - 1;
        brown = (brown + 0.02 * w) / 1.02;
        nd[i] = Math.max(-1, Math.min(1, brown * 3.4));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = nbuf;
      noise.loop = true;
      const nf = ctx.createBiquadFilter();
      nf.type = "lowpass";
      nf.frequency.value = 620;
      nf.Q.value = 0.5;
      const ng = ctx.createGain();
      ng.gain.value = 0.05;
      noise.connect(nf);
      nf.connect(ng);
      ng.connect(dry);
      ng.connect(conv);
      noise.start();

      // Slow breathing on the whole bed.
      lfo(0.05, 0.11, breathe.gain, 0.86);

      return { ctx, master, breathe };
    };

    const setUi = (on) => {
      soundButtons.forEach((btn) => {
        btn.classList.toggle("is-on", on);
        btn.setAttribute("aria-pressed", String(on));
        btn.setAttribute("aria-label", "Ambient sound: " + (on ? "on" : "off"));
        btn.setAttribute("title", on ? "Turn ambient sound off" : "Turn ambient sound on");
        const state = btn.querySelector(".sound-state");
        if (state) state.textContent = on ? "on" : "off";
      });
    };

    const startAmbient = () => {
      pending = false;
      if (!audio) {
        const AC = window.AudioContext || window.webkitAudioContext;
        audio = buildAmbient(new AC());
      }
      const ctx = audio.ctx;
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      const now = ctx.currentTime;
      const g = audio.master.gain;
      if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(now);
      else { g.cancelScheduledValues(now); g.setValueAtTime(Math.max(0.0001, g.value), now); }
      g.linearRampToValueAtTime(SOUND_TARGET, now + 1.4);
      playing = true;
      setUi(true);
      try { localStorage.setItem(SOUND_KEY, "on"); } catch (e) { /* private mode */ }
    };

    const stopAmbient = () => {
      pending = false;
      playing = false;
      setUi(false);
      try { localStorage.setItem(SOUND_KEY, "off"); } catch (e) { /* private mode */ }
      if (!audio) return;
      const ctx = audio.ctx;
      const now = ctx.currentTime;
      const g = audio.master.gain;
      if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(now);
      else { g.cancelScheduledValues(now); g.setValueAtTime(Math.max(0.0001, g.value), now); }
      g.linearRampToValueAtTime(0, now + 0.7);
      window.setTimeout(() => {
        if (!playing && audio && audio.ctx.state === "running") audio.ctx.suspend().catch(() => {});
      }, 900);
    };

    soundButtons.forEach((btn) => {
      revealButton(btn);
      btn.addEventListener("click", () => { if (playing || pending) stopAmbient(); else startAmbient(); });
    });
    setUi(false);

    let savedSound = null;
    try { savedSound = localStorage.getItem(SOUND_KEY); } catch (e) { /* private mode */ }
    if (savedSound === "on") {
      // Browsers only allow audio after a gesture: show the preference and fade in on the first one.
      setUi(true);
      pending = true;
      const wake = () => { if (pending) startAmbient(); };
      window.addEventListener("pointerdown", wake, { once: true, passive: true });
      window.addEventListener("keydown", wake, { once: true });
    }

    document.addEventListener("visibilitychange", () => {
      if (!audio) return;
      if (document.hidden) audio.ctx.suspend().catch(() => {});
      else if (playing) audio.ctx.resume().catch(() => {});
    });

    // Test hook: ?sounddebug=1 exposes the graph builder so it can be rendered offline.
    if (/[?&]sounddebug/.test(location.search)) {
      window.__ambient = {
        build: (ctx) => buildAmbient(ctx),
        state: () => ({ playing, pending, ctx: audio && audio.ctx, master: audio && audio.master }),
      };
    }
  }

  /* ---------- v14: live clocks on the contact page ---------- */
  const clockBand = document.querySelector("[data-clocks]");
  if (clockBand && typeof Intl !== "undefined" && Intl.DateTimeFormat) {
    const clockNodes = Array.from(clockBand.querySelectorAll("[data-clock]"));
    const KTM_ZONE = "Asia/Kathmandu";
    const KTM_OFFSET = 345;        // UTC+5:45, all year: Nepal has no daylight saving
    const KTM_START = 9 * 60 + 30; // 09:30 Kathmandu
    const KTM_END = 18 * 60 + 30;  // 18:30 Kathmandu
    const DAY_START = 9 * 60;      // the standard local 09:00–18:00 day used for the overlap line
    const DAY_END = 18 * 60;
    const statusTitle = clockBand.querySelector("[data-clock-status]");
    const statusSub = clockBand.querySelector("[data-clock-status-sub]");
    const overlapEl = clockBand.querySelector("[data-clock-overlap]");
    const slotListEl = clockBand.querySelector("[data-slots]");
    const slotCopyEl = clockBand.querySelector("[data-slot-copy]");
    const slotConfirmEl = clockBand.querySelector("[data-slot-confirm]");
    const slotExtraEl = clockBand.querySelector("[data-slot-extra]");
    const DEFAULT_SLOT_COPY = slotCopyEl ? slotCopyEl.textContent : "";
    const briefMessage = document.getElementById("cf-message");
    let slotSignature = "";
    let selectedSlotKey = null;
    let selectedSlot = null;
    let insertedSlotLine = null;
    const setClockText = (el, text) => { if (el && el.textContent !== text) el.textContent = text; };
    const fmtOffset = (mins) => {
      const abs = Math.abs(mins);
      const h = Math.floor(abs / 60);
      const m = abs % 60;
      if (!mins) return "UTC+0";
      return "UTC" + (mins < 0 ? "−" : "+") + h + (m ? ":" + String(m).padStart(2, "0") : "");
    };
    const fmtDuration = (mins) => {
      const h = Math.floor(mins / 60);
      const m = mins % 60;
      if (h && m) return h + " h " + String(m).padStart(2, "0") + " m";
      if (h) return h + " h";
      return m + " m";
    };
    const hhmm = (mins) => {
      const v = ((mins % 1440) + 1440) % 1440;
      return String(Math.floor(v / 60)).padStart(2, "0") + ":" + String(v % 60).padStart(2, "0");
    };
    const clockZoneOk = (tz) => {
      try { new Intl.DateTimeFormat("en-GB", { timeZone: tz }).format(new Date()); return true; }
      catch (e) { return false; }
    };
    const localZone = (() => {
      try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) { return ""; }
    })();

    const clocks = clockNodes.map((el) => {
      const isLocal = el.dataset.clock === "local";
      const tz = isLocal ? (localZone && clockZoneOk(localZone) ? localZone : null) : (clockZoneOk(el.dataset.clock) ? el.dataset.clock : null);
      if (!isLocal && !tz) return null;
      return {
        el, isLocal, tz,
        timeEl: el.querySelector("[data-clock-time]"),
        zoneEl: el.querySelector("[data-clock-zone]"),
        relationEl: el.querySelector("[data-clock-relation]"),
      };
    }).filter(Boolean);

    if (clocks.length && clocks.some((c) => !c.isLocal && c.tz === KTM_ZONE)) {
      // Optional hero clock on /time-in-kathmandu (outside the clock band).
      const heroClockEl = document.querySelector("[data-time-hero]");
      const heroTimeEl = document.querySelector("[data-hero-time]");
      const heroDateEl = document.querySelector("[data-hero-date]");
      const heroStateEl = document.querySelector("[data-hero-state]");
      const heroYouEl = document.querySelector("[data-hero-you]");
      const heroRelationEl = document.querySelector("[data-hero-relation]");
      const partsOf = (now, tz) => {
        const opts = { hourCycle: "h23", hour: "2-digit", minute: "2-digit", weekday: "short", day: "numeric", month: "short" };
        if (tz) opts.timeZone = tz;
        const out = {};
        new Intl.DateTimeFormat("en-GB", opts).formatToParts(now).forEach((p) => { out[p.type] = p.value; });
        return out;
      };
      // Offset in minutes, derived from the zone's own wall clock so it follows DST
      // and does not depend on the newer timeZoneName: "shortOffset" option.
      const offsetOf = (now, tz) => {
        if (!tz) return -now.getTimezoneOffset();
        const p = {};
        new Intl.DateTimeFormat("en-GB", {
          timeZone: tz, hourCycle: "h23",
          year: "numeric", month: "2-digit", day: "2-digit",
          hour: "2-digit", minute: "2-digit", second: "2-digit",
        }).formatToParts(now).forEach((part) => { p[part.type] = part.value; });
        const wallAsUtc = Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day), Number(p.hour), Number(p.minute), Number(p.second));
        const instant = Math.floor(now.getTime() / 1000) * 1000;
        return Math.round((wallAsUtc - instant) / 60000);
      };
      // Kathmandu's 09:30–18:30 day only means something to the visitor once it is
      // drawn against their own 09:00–18:00 local day and their current UTC offset.
      const overlapInfo = (diff) => {
        if (diff === 0) return { total: 510, text: "You keep Kathmandu time — our 09:30–18:30 day is your day." };
        const start = ((KTM_START - diff) % 1440 + 1440) % 1440;
        const end = ((KTM_END - diff) % 1440 + 1440) % 1440;
        const segs = start < end ? [[start, end]] : [[start, 1440], [0, end]];
        const hits = [];
        let total = 0;
        segs.forEach(([a, b]) => {
          const lo = Math.max(a, DAY_START);
          const hi = Math.min(b, DAY_END);
          if (hi > lo) { hits.push([lo, hi]); total += hi - lo; }
        });
        if (!total) {
          return { total: 0, text: "A standard 09:00–18:00 day in your zone does not overlap our 09:30–18:30 — we agree a window at the edge, and a regional lead covers calls." };
        }
        const spans = hits.map(([a, b]) => hhmm(a) + "–" + hhmm(b)).join(" and ");
        return { total, text: "Your 09:00–18:00 day overlaps ours " + spans + " your time (" + fmtDuration(total) + ")." };
      };

      // ---- call-window planner: the next weekday 30-minute windows inside both days ----
      const visitorWallOf = (date) => {
        const d = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
        return { h: d.getUTCHours(), m: d.getUTCMinutes(), s: d.getUTCSeconds(), dow: d.getUTCDay(), y: d.getUTCFullYear(), mo: d.getUTCMonth(), d: d.getUTCDate() };
      };
      const ktmWallOf = (date) => {
        const d = new Date(date.getTime() + KTM_OFFSET * 60000);
        return { h: d.getUTCHours(), m: d.getUTCMinutes(), dow: d.getUTCDay() };
      };
      const localDateKey = (w) => w.y + "-" + w.mo + "-" + w.d;

      const buildSlots = (now) => {
        // Work from the start of the current minute so slot instants land exactly on
        // :00/:30 (stable keys across minute ticks, not "11:00:00.238Z").
        const base = Math.floor(now.getTime() / 60000) * 60000;
        const nowW = visitorWallOf(new Date(base));
        const nowKey = localDateKey(nowW);
        const tomorrowKey = localDateKey(visitorWallOf(new Date(base + 86400000)));
        const localMinutes = nowW.h * 60 + nowW.m;
        const firstAbs = Math.ceil((localMinutes + 120) / 30) * 30; // 2-hour lead, on the visitor's :00/:30
        let t = base + (firstAbs - localMinutes) * 60000;
        const out = [];
        for (let i = 0; i < 14 * 48 && out.length < 3; i++) {
          const inst = new Date(t);
          const lw = visitorWallOf(inst);
          const kw = ktmWallOf(inst);
          const lm = lw.h * 60 + lw.m;
          const km = kw.h * 60 + kw.m;
          const weekday = lw.dow >= 1 && lw.dow <= 5 && kw.dow >= 1 && kw.dow <= 5;
          if (weekday && lm >= DAY_START && lm + 30 <= DAY_END && km >= KTM_START && km + 30 <= KTM_END) {
            const key = lw.y + "-" + lw.mo + "-" + lw.d;
            const dateLabel = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" }).format(inst);
            const dayLabel = key === nowKey ? "Today · " + dateLabel : (key === tomorrowKey ? "Tomorrow · " + dateLabel : dateLabel);
            const localSpan = hhmm(lm) + "–" + hhmm(lm + 30);
            const ktmSpan = hhmm(km) + "–" + hhmm(km + 30);
            out.push({
              iso: inst.toISOString(), start: inst.getTime(), dayLabel, localSpan, ktmSpan,
              meta: "your time · " + ktmSpan + " Kathmandu",
              line: "Suggested call window: " + dayLabel + ", " + localSpan + " your time (" + ktmSpan + " Kathmandu).",
            });
          }
          t += 30 * 60000;
        }
        return out;
      };

      const makeSlotButton = (key, day, time, meta, line) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "slot";
        btn.dataset.slotKey = key;
        btn.dataset.slotLine = line;
        btn.setAttribute("aria-pressed", "false");
        // No aria-label: the visible day, time and both zones are the accessible name
        // (a custom label here trips axe's label-content-name-mismatch rule).
        const plus = document.createElement("span"); plus.className = "slot-plus"; plus.setAttribute("aria-hidden", "true");
        const dayEl = document.createElement("span"); dayEl.className = "slot-day"; dayEl.textContent = day;
        const timeEl = document.createElement("strong"); timeEl.className = "slot-time"; timeEl.textContent = time;
        const metaEl = document.createElement("span"); metaEl.className = "slot-meta"; metaEl.textContent = meta;
        btn.append(plus, " ", dayEl, " ", timeEl, " ", metaEl);
        return btn;
      };

      const syncSlotButtons = () => {
        if (!slotListEl) return;
        Array.from(slotListEl.querySelectorAll(".slot")).forEach((btn) => {
          btn.setAttribute("aria-pressed", String(btn.dataset.slotKey === selectedSlotKey));
        });
      };

      const renderSlots = (now, overlapTotal, visitorOffset) => {
        if (!slotListEl) return;
        let slots = buildSlots(now);
        // A slot already chosen stays visible (and toggleable) until it starts, even
        // when the rolling 2-hour lead would otherwise drop it on the next minute tick.
        if (selectedSlot && selectedSlotKey !== "request" && selectedSlot.start > now.getTime() && !slots.some((s) => s.iso === selectedSlot.iso)) {
          slots = [selectedSlot].concat(slots.slice(0, 2));
        }
        if (slotCopyEl) {
          let copy = DEFAULT_SLOT_COPY;
          if (!slots.length) {
            copy = overlapTotal > 0
              ? "Only " + fmtDuration(overlapTotal) + " of the two standard days overlaps — too short for a 30-minute call. Ask for a window at the edge of your day; we confirm the exact time by email."
              : "The two standard days do not overlap in your zone. Ask for a window at the edge of your day — a regional lead covers calls and we confirm the exact time by email.";
          }
          setClockText(slotCopyEl, copy);
        }
        const sig = slots.length ? slots.map((s) => s.iso).join(",") : "request:" + fmtOffset(visitorOffset || 0);
        if (sig !== slotSignature) {
          slotSignature = sig;
          slotListEl.textContent = "";
          if (slots.length) {
            slots.forEach((s) => {
              const btn = makeSlotButton(s.iso, s.dayLabel, s.localSpan, s.meta, s.line);
              btn.dataset.slotStart = String(s.start || 0);
              btn.dataset.slotKtm = s.ktmSpan || "";
              slotListEl.appendChild(btn);
            });
          } else {
            const city = localZone && localZone.indexOf("/") !== -1 ? localZone.split("/").pop().replace(/_/g, " ") : "";
            const offLabel = fmtOffset(visitorOffset || 0);
            const request = "Call window request: " + (city ? "our zone is " + city + " (" + offLabel + "); " : "") + "please propose a 30-minute window at the edge of your day.";
            slotListEl.appendChild(makeSlotButton("request", "Your zone", "Ask for a window", "We confirm the exact time by email", request));
          }
        }
        syncSlotButtons();
      };

      const chooseSlot = (btn) => {
        const key = btn.dataset.slotKey;
        const line = btn.dataset.slotLine || "";
        const removing = key === selectedSlotKey;
        const dayEl = btn.querySelector(".slot-day");
        const timeEl = btn.querySelector(".slot-time");
        const metaEl = btn.querySelector(".slot-meta");
        if (briefMessage) {
          let rest = briefMessage.value;
          if (insertedSlotLine && rest.indexOf(insertedSlotLine) !== -1) rest = rest.replace(insertedSlotLine, "");
          rest = rest.replace(/^\n+/, "").replace(/\n+$/, "");
          // Selecting prepends the window and opens a blank line so typing continues
          // as a separate paragraph; only the exact line we inserted is ever removed.
          briefMessage.value = removing || !line ? rest : line + "\n\n" + rest;
        }
        insertedSlotLine = removing || !line ? null : line;
        selectedSlotKey = removing ? null : key;
        selectedSlot = removing || !line || key === "request" ? null : {
          iso: key,
          start: Number(btn.dataset.slotStart || 0),
          dayLabel: dayEl ? dayEl.textContent : "",
          localSpan: timeEl ? timeEl.textContent : "",
          ktmSpan: btn.dataset.slotKtm || "",
          meta: metaEl ? metaEl.textContent : "",
          line,
        };
        syncSlotButtons();
        if (slotConfirmEl) {
          const label = key === "request"
            ? "ask for an edge window"
            : (dayEl ? dayEl.textContent : "") + ", " + (timeEl ? timeEl.textContent : "") + " your time";
          slotConfirmEl.textContent = removing ? "Removed from your brief." : "Added to your brief: " + label + ".";
        }
        renderSlotExtra();
        if (!removing && briefMessage) {
          try { briefMessage.focus({ preventScroll: true }); } catch (e) { briefMessage.focus(); }
          try { briefMessage.setSelectionRange(briefMessage.value.length, briefMessage.value.length); } catch (e) { /* noop */ }
          if (briefMessage.scrollIntoView) briefMessage.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
        }
      };

      // ---- calendar hold: RFC 5545 text built in the browser (no server, no network) ----
      const icsEncoder = typeof TextEncoder !== "undefined" ? new TextEncoder() : null;
      const icsOctets = (ch) => (icsEncoder ? icsEncoder.encode(ch).length : ch.length);
      const icsPad = (n) => String(n).padStart(2, "0");
      const icsDate = (ms) => {
        const d = new Date(ms);
        return d.getUTCFullYear() + icsPad(d.getUTCMonth() + 1) + icsPad(d.getUTCDate()) + "T" +
          icsPad(d.getUTCHours()) + icsPad(d.getUTCMinutes()) + icsPad(d.getUTCSeconds()) + "Z";
      };
      const icsEscape = (value) => String(value)
        .replace(/\\/g, "\\\\")
        .replace(/;/g, "\\;")
        .replace(/,/g, "\\,")
        .replace(/\r?\n/g, "\\n");
      // Fold to at most 75 octets per physical line (continuation lines start with one space).
      const icsFold = (line) => {
        const out = [];
        let current = "";
        let bytes = 0;
        for (const ch of line) {
          const n = icsOctets(ch);
          if (current && bytes + n > 75) {
            out.push(current);
            current = " " + ch;
            bytes = 1 + n;
          } else {
            current += ch;
            bytes += n;
          }
        }
        out.push(current);
        return out.join("\r\n");
      };
      const buildIcs = (slot, now) => {
        const startMs = slot.start;
        const localDate = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" }).format(new Date(startMs));
        const descLines = [
          "Requested 30-minute call window: " + localDate + ", " + slot.localSpan + " your time (" + slot.ktmSpan + " Kathmandu).",
          localZone ? "Your time zone: " + localZone + "." : "",
          "This is a request, not a confirmed booking. Arvion replies within one business day to confirm the exact time.",
          "Reference: https://arviontech.net/contact#time-zones",
        ].filter(Boolean);
        const lines = [
          "BEGIN:VCALENDAR",
          "VERSION:2.0",
          "PRODID:-//Arvion Technologies//Call request//EN",
          "CALSCALE:GREGORIAN",
          "METHOD:PUBLISH",
          "BEGIN:VEVENT",
          "UID:arvion-call-request-" + icsDate(startMs) + "@arviontech.net",
          "DTSTAMP:" + icsDate(now.getTime()),
          "DTSTART:" + icsDate(startMs),
          "DTEND:" + icsDate(startMs + 30 * 60000),
          "SUMMARY:" + icsEscape("Call request — Arvion Technologies (to be confirmed)"),
          "DESCRIPTION:" + icsEscape(descLines.join("\n")),
          "LOCATION:" + icsEscape("Details confirmed by email"),
          "STATUS:TENTATIVE",
          "TRANSP:TRANSPARENT",
          "SEQUENCE:0",
          "URL:https://arviontech.net/contact#time-zones",
          "END:VEVENT",
          "END:VCALENDAR",
        ];
        return lines.map(icsFold).join("\r\n") + "\r\n";
      };
      const renderSlotExtra = () => {
        if (!slotExtraEl) return;
        if (!selectedSlot || selectedSlotKey === "request" || !selectedSlot.start) {
          slotExtraEl.textContent = "";
          return;
        }
        if (slotExtraEl.querySelector("[data-slot-ics]")) return;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "slot-ics";
        btn.dataset.slotIcs = "";
        btn.textContent = "Add to calendar (.ics)";
        const note = document.createElement("span");
        note.className = "slot-ics-note";
        note.textContent = "Request only — we confirm the exact time by email.";
        slotExtraEl.append(btn, " ", note);
      };
      const downloadSlotIcs = () => {
        if (!selectedSlot || selectedSlotKey === "request" || !selectedSlot.start) return;
        const now = new Date();
        const ics = buildIcs(selectedSlot, now);
        const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const d = new Date(selectedSlot.start);
        const name = "arvion-call-request-" + d.getFullYear() + "-" + icsPad(d.getMonth() + 1) + "-" + icsPad(d.getDate()) + "-" + icsPad(d.getHours()) + icsPad(d.getMinutes()) + ".ics";
        const a = document.createElement("a");
        a.href = url;
        a.download = name;
        a.rel = "noopener";
        a.style.display = "none";
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 4000);
        if (slotConfirmEl) slotConfirmEl.textContent = "Calendar hold downloaded — tentative, not a booking. We confirm the exact time by email.";
      };
      if (slotExtraEl) {
        slotExtraEl.addEventListener("click", (e) => {
          const btn = e.target && e.target.closest ? e.target.closest("[data-slot-ics]") : null;
          if (btn) downloadSlotIcs();
        });
      }

      if (slotListEl) {
        slotListEl.addEventListener("click", (e) => {
          const btn = e.target && e.target.closest ? e.target.closest(".slot") : null;
          if (btn) chooseSlot(btn);
        });
      }

      const updateClocks = () => {
        const now = new Date();
        let ktmMins = null;
        let ktmWeekday = "";
        let ktmTime = "";
        let ktmKnown = false;
        let visitorOffset = null;
        let visitorOverlap = 0;
        let visitorTime = "";
        let visitorRelation = "";
        clocks.forEach((c) => {
          const p = partsOf(now, c.tz);
          const time = p.hour + ":" + p.minute;
          const offset = c.tz ? offsetOf(now, c.tz) : -now.getTimezoneOffset();
          setClockText(c.timeEl, time);
          if (c.timeEl) c.timeEl.dateTime = now.toISOString();
          setClockText(c.zoneEl, fmtOffset(offset));
          const mins = Number(p.hour) * 60 + Number(p.minute) + now.getSeconds() / 60;
          c.el.style.setProperty("--now", ((mins / 1440) * 100).toFixed(2) + "%");
          if (c.isLocal) {
            visitorOffset = offset;
            visitorTime = time;
            const diff = KTM_OFFSET - offset;
            visitorRelation = diff === 0
              ? "Same clock as Kathmandu"
              : "Kathmandu is " + fmtDuration(Math.abs(diff)) + (diff > 0 ? " ahead of you" : " behind you");
            if (c.relationEl) setClockText(c.relationEl, visitorRelation);
            const info = overlapInfo(diff);
            visitorOverlap = info.total;
            if (overlapEl) setClockText(overlapEl, info.text);
          }
          if (c.tz === KTM_ZONE) {
            ktmKnown = true;
            ktmMins = Number(p.hour) * 60 + Number(p.minute);
            ktmWeekday = new Intl.DateTimeFormat("en-GB", { timeZone: c.tz, weekday: "long" }).format(now);
            ktmTime = time;
          }
        });
        if (visitorOffset !== null) renderSlots(now, visitorOverlap, visitorOffset);
        if (ktmKnown) {
          const inside = ktmMins >= KTM_START && ktmMins < KTM_END;
          if (heroClockEl) {
            if (heroTimeEl) {
              heroTimeEl.textContent = ktmTime;
              try { heroTimeEl.dateTime = now.toISOString(); } catch (e) { /* noop */ }
            }
            if (heroDateEl) {
              setClockText(heroDateEl, new Intl.DateTimeFormat("en-GB", {
                timeZone: KTM_ZONE, weekday: "long", day: "numeric", month: "long", year: "numeric",
              }).format(now));
            }
            if (heroStateEl) setClockText(heroStateEl, inside ? "Inside the 09:30–18:30 standard day" : "Outside the 09:30–18:30 standard day");
            heroClockEl.dataset.state = inside ? "open" : "closed";
            heroClockEl.style.setProperty("--now", ((ktmMins + now.getSeconds() / 60) / 1440 * 100).toFixed(2) + "%");
          }
          if (heroYouEl && visitorTime) {
            heroYouEl.textContent = visitorTime;
            try { heroYouEl.dateTime = now.toISOString(); } catch (e) { /* noop */ }
          }
          if (heroRelationEl && visitorRelation) setClockText(heroRelationEl, visitorRelation);
          if (statusTitle) {
            clockBand.dataset.state = inside ? "open" : "closed";
            setClockText(statusTitle, inside ? "Inside the 09:30–18:30 Kathmandu window" : "Outside the 09:30–18:30 Kathmandu window");
            setClockText(statusSub, inside
              ? "It is " + ktmWeekday + " " + ktmTime + " in Kathmandu. Written replies go out within one business day."
              : "It is " + ktmWeekday + " " + ktmTime + " in Kathmandu. Send the brief anyway — written replies go out within one business day.");
          }
        }
      };

      let clockTimer = null;
      const startClocks = () => {
        if (clockTimer) { clearTimeout(clockTimer); clearInterval(clockTimer); clockTimer = null; }
        if (document.hidden) return;
        updateClocks();
        const wait = 60000 - (Date.now() % 60000) + 80;
        clockTimer = setTimeout(() => { updateClocks(); clockTimer = setInterval(updateClocks, 60000); }, wait);
      };
      document.addEventListener("visibilitychange", startClocks);
      startClocks();
    }
  }

  window.addEventListener("scroll", () => { setProgress(); setNav(); }, { passive: true });
  window.addEventListener("load", () => { setProgress(); setNav(); });
  setProgress();
  setNav();
})();

/* ---------- Project brief builder (brief guide) ---------- */
(() => {
  "use strict";
  const builder = document.getElementById("brief-builder");
  if (!builder) return;
  builder.hidden = false;

  const $ = (id) => document.getElementById(id);
  const fields = {
    project: $("brief-project"), problem: $("brief-problem"), users: $("brief-users"),
    outcome: $("brief-outcome"), must: $("brief-must"), notnow: $("brief-notnow"),
    systems: $("brief-systems"), budget: $("brief-budget"), dates: $("brief-dates"),
    success: $("brief-success"),
  };
  const output = $("brief-output"), status = $("brief-status"), copyBtn = $("brief-copy");
  const email = $("brief-email"), template = $("brief-template"), templateCopy = $("brief-template-copy");
  const templateStatus = $("brief-template-status");
  if (!output || !status || !copyBtn || !email || !Object.values(fields).every(Boolean)) return;

  const PLACEHOLDER = output.textContent;
  const MAILTO = "mailto:info@arviontech.net?subject=Software%20project%20brief";
  const PARTS = [
    ["problem", "The problem"], ["users", "Who uses it"], ["outcome", "The outcome"],
    ["must", "Must-haves for phase one"], ["notnow", "Not in phase one"],
    ["systems", "Systems and data"], ["budget", "Budget model"],
    ["dates", "Deadline and decision"], ["success", "How you will judge it"],
  ];
  let example = {};
  try { example = JSON.parse(builder.dataset.example || "{}"); } catch (e) { example = {}; }
  let started = false;

  const setStatus = (msg, ok) => {
    status.textContent = msg;
    status.classList.toggle("is-ok", Boolean(ok));
  };
  const partCount = () => PARTS.reduce((n, [key]) => n + (fields[key].value.trim() ? 1 : 0), 0);
  const autoGrow = (el) => {
    if (!el || el.tagName !== "TEXTAREA") return;
    if (!el.value.trim()) { el.style.height = ""; return; }
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 240) + "px";
  };

  const build = (quiet) => {
    if (!partCount() && !fields.project.value.trim()) {
      output.textContent = PLACEHOLDER;
      delete output.dataset.built;
      copyBtn.disabled = true;
      email.href = MAILTO;
      if (!quiet) {
        setStatus("Add a few details, or load the example, and press Build my brief.", false);
        fields.project.focus();
      }
      return false;
    }
    const dateStr = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
    const lines = ["SOFTWARE PROJECT BRIEF", "Project: " + (fields.project.value.trim() || "Untitled project"), "Date: " + dateStr, ""];
    PARTS.forEach(([key, label], i) => {
      lines.push((i + 1) + ". " + label.toUpperCase());
      lines.push(fields[key].value.trim() || "Not answered yet.");
      lines.push("");
    });
    lines.push("Prepared with the brief builder at https://arviontech.net/how-to-write-a-software-project-brief");
    const text = lines.join("\n");
    output.textContent = text;
    output.dataset.built = "1";
    copyBtn.disabled = false;
    const subject = "Project brief: " + (fields.project.value.trim() || "software project").slice(0, 90);
    email.href = MAILTO.replace("Software%20project%20brief", encodeURIComponent(subject)) + "&body=" + encodeURIComponent(text);
    if (!quiet) setStatus("Brief built from your answers. Review it, copy it, or open it in your email app.", true);
    return true;
  };

  const copyText = async (text) => {
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch (e) { /* older browsers */ }
    if (!ok) {
      try {
        const ta = document.createElement("textarea");
        ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select(); ok = document.execCommand("copy"); ta.remove();
      } catch (e) { /* give up silently */ }
    }
    return ok;
  };

  const flash = (btn, label) => {
    if (!btn.dataset.label) btn.dataset.label = btn.textContent;
    btn.textContent = label;
    clearTimeout(btn._flash);
    btn._flash = setTimeout(() => {
      btn.textContent = btn.dataset.label;
      if (btn === copyBtn) btn.disabled = output.dataset.built !== "1";
      btn.classList.remove("copied");
    }, 2200);
  };

  const buildBtn = $("brief-build"), exampleBtn = $("brief-example"), clearBtn = $("brief-clear");
  if (buildBtn) buildBtn.addEventListener("click", () => { started = true; build(false); });
  if (exampleBtn) exampleBtn.addEventListener("click", () => {
    Object.keys(fields).forEach((key) => { fields[key].value = example[key] || ""; });
    Object.values(fields).forEach(autoGrow);
    started = true;
    build(true);
    setStatus("Example loaded — edit any field and the brief updates as you type.", true);
  });
  if (clearBtn) clearBtn.addEventListener("click", () => {
    Object.keys(fields).forEach((key) => { fields[key].value = ""; });
    Object.values(fields).forEach(autoGrow);
    started = false;
    build(true);
    setStatus("Cleared. Nothing is stored or sent.", false);
    fields.project.focus();
  });
  Object.values(fields).forEach((el) => {
    el.addEventListener("input", () => {
      autoGrow(el);
      if (!started) {
        const n = partCount();
        setStatus(n ? n + " of 9 parts answered. Press Build my brief when ready." : "", false);
        return;
      }
      build(true);
      setStatus("Updated as you type. Copy or email when ready.", true);
    });
  });
  copyBtn.addEventListener("click", async () => {
    if (copyBtn.disabled) return;
    const ok = await copyText(output.textContent || "");
    copyBtn.classList.toggle("copied", ok);
    flash(copyBtn, ok ? "Copied" : "Select and copy");
    setStatus(ok ? "Brief copied to the clipboard." : "Could not reach the clipboard — select the brief and copy it.", ok);
  });
  email.addEventListener("click", (ev) => {
    if (output.dataset.built !== "1") {
      started = true;
      if (!build(false)) {
        ev.preventDefault();
        setStatus("Add a few details or load the example first — then email the brief.", false);
      }
    }
  });
  if (templateCopy && template) {
    templateCopy.addEventListener("click", async () => {
      const ok = await copyText(template.textContent || "");
      templateCopy.classList.toggle("copied", ok);
      flash(templateCopy, ok ? "Copied" : "Select and copy");
      if (templateStatus) templateStatus.textContent = ok ? "Template copied to the clipboard." : "Could not reach the clipboard — select the template and copy it.";
    });
  }
})();
