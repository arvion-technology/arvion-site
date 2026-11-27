/* Arvion Technologies marketing site interactions. No dependencies. */
(() => {
  "use strict";

  /* ---------- scroll progress ---------- */
  const progress = document.querySelector(".scroll-progress");
  const onScrollProgress = () => {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    const p = max > 0 ? (h.scrollTop / max) * 100 : 0;
    progress.style.width = p + "%";
  };

  /* ---------- nav state + active link ---------- */
  const nav = document.querySelector(".nav");
  const navLinks = Array.from(document.querySelectorAll(".nav-links a"));
  const sections = Array.from(document.querySelectorAll("section[id]"));
  const onNav = () => {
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
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("in"));
  }

  /* ---------- count-up stats ---------- */
  const countEls = document.querySelectorAll(".num[data-count]");
  const runCount = (el) => {
    const target = Number(el.dataset.count || "0");
    const dur = 1400;
    const t0 = performance.now();
    const tick = (now) => {
      const k = Math.min(1, (now - t0) / dur);
      const eased = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(eased * target);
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
    document.addEventListener("mousemove", (e) => {
      tx = e.clientX; ty = e.clientY;
      dot.style.left = tx + "px"; dot.style.top = ty + "px";
    });
    (function loop() {
      rx += (tx - rx) * 0.16; ry += (ty - ry) * 0.16;
      ring.style.left = rx + "px"; ring.style.top = ry + "px";
      requestAnimationFrame(loop);
    })();
    document.querySelectorAll("a, button, .work-card").forEach((el) => {
      el.addEventListener("mouseenter", () => ring.classList.add("grow"));
      el.addEventListener("mouseleave", () => ring.classList.remove("grow"));
    });
  }

  /* ---------- marquee: duplicate the track for a seamless loop ---------- */
  const track = document.querySelector(".marquee-track");
  if (track) {
    track.innerHTML += track.innerHTML;
  }

  /* ---------- work card GIF hover (preload on first hover) ---------- */
  document.querySelectorAll(".work-card[data-gif]").forEach((card) => {
    const img = card.querySelector(".work-media img");
    const still = img.src;
    const gif = card.dataset.gif;
    let loaded = false;
    const preload = new Image();
    preload.src = gif;
    preload.onload = () => { loaded = true; };
    card.addEventListener("mouseenter", () => {
      if (loaded) { img.src = gif; img.classList.add("playing"); }
    });
    card.addEventListener("mouseleave", () => {
      img.src = still; img.classList.remove("playing");
    });
  });

  window.addEventListener("scroll", () => { onScrollProgress(); onNav(); }, { passive: true });
  window.addEventListener("load", () => { onScrollProgress(); onNav(); });
  onScrollProgress();
  onNav();
})();
