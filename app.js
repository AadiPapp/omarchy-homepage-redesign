(function () {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const egg = document.getElementById("ascii-egg");
  const triggers = document.querySelectorAll("[data-egg], #egg-trigger");

  function setEgg(open) {
    if (!egg) return;
    egg.hidden = !open;
    triggers.forEach(function (btn) {
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    if (open) egg.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
  }

  triggers.forEach(function (btn) {
    btn.addEventListener("click", function () {
      setEgg(egg.hidden);
    });
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") setEgg(false);
  });

  document.querySelectorAll(".video").forEach(function (wrap) {
    const id = wrap.getAttribute("data-video");
    const btn = wrap.querySelector(".video-facade");
    if (!id || !btn) return;
    btn.addEventListener("click", function () {
      const iframe = document.createElement("iframe");
      iframe.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&rel=0";
      iframe.title = btn.getAttribute("aria-label") || "Omarchy video";
      iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      iframe.allowFullscreen = true;
      wrap.replaceChildren(iframe);
    });
  });

  const canvas = document.getElementById("starfield");
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext("2d");
  let stars = [];
  let raf = 0;
  let w = 0;
  let h = 0;

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = rect.width;
    h = rect.height;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.floor((w * h) / 9000);
    stars = [];
    for (let i = 0; i < n; i++) {
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.2 + 0.2,
        a: Math.random() * 0.6 + 0.15,
        s: Math.random() * 0.25 + 0.05,
        hue: Math.random() < 0.18 ? 170 : Math.random() < 0.5 ? 250 : 220
      });
    }
    if (reduce) draw(0);
  }

  function draw(t) {
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < stars.length; i++) {
      const st = stars[i];
      const tw = reduce ? st.a : st.a * (0.55 + 0.45 * Math.sin(t * 0.001 * st.s + i));
      ctx.beginPath();
      ctx.fillStyle = "hsla(" + st.hue + ", 80%, 78%, " + tw + ")";
      ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function loop(t) {
    draw(t);
    raf = requestAnimationFrame(loop);
  }

  resize();
  window.addEventListener("resize", resize);
  if (!reduce) raf = requestAnimationFrame(loop);

  window.addEventListener("pagehide", function () {
    if (raf) cancelAnimationFrame(raf);
  });
})();
