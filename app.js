/* Arvion Technologies company site interactions. No dependencies. */
(() => {
  "use strict";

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
  const setNav = () => {
    nav.classList.toggle("solid", window.scrollY > 20);
    let current = "";
    const mid = window.innerHeight * 0.4;
    for (const s of sections) {
      const r = s.getBoundingClientRect();
      if (r.top <= mid && r.bottom > mid) { current = s.id; break; }
    }
    navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + current));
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
  if ("IntersectionObserver" in window) {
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

  /* ---------- sample card GIF hover ---------- */
  document.querySelectorAll(".sample-card[data-gif]").forEach((card) => {
    const img = card.querySelector(".sample-media img");
    const still = img.src;
    const gif = card.dataset.gif;
    let loaded = false;
    const preload = new Image();
    preload.src = gif;
    preload.onload = () => { loaded = true; };
    card.addEventListener("mouseenter", () => { if (loaded) img.src = gif; });
    card.addEventListener("mouseleave", () => { img.src = still; });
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

  window.addEventListener("scroll", () => { setProgress(); setNav(); }, { passive: true });
  window.addEventListener("load", () => { setProgress(); setNav(); });
  setProgress();
  setNav();
})();
