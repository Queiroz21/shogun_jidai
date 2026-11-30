(() => {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  canvas.className = "ceu-estrelado-canvas";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);

  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const colors = ["218,232,255", "183,206,255", "243,212,246", "255,230,203"];
  const stars = [];
  let width, height, frame, lastPaint = -Infinity;

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const scale = Math.min(devicePixelRatio, 2);
    canvas.width = width * scale;
    canvas.height = height * scale;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);

    const count = Math.min(360, Math.round(width * height / 4600));
    stars.length = 0;
    for (let i = 0; i < count; i++) {
      const x = Math.random();
      const band = .87 - x * .65;
      const spread = (Math.random() + Math.random() - 1) * .53;
      const near = Math.random() < .11;
      stars.push({
        x,
        y: i % 3 === 0 ? Math.random() : band + spread,
        radius: near ? 1 + Math.random() * .65 : .35 + Math.random() * .55,
        opacity: .24 + Math.random() * .48,
        phase: Math.random() * Math.PI * 2,
        speed: near ? 2.4 : .8,
        color: colors[i % colors.length],
        near
      });
    }
    paint(motion.matches ? 0 : lastPaint > 0 ? lastPaint / 1000 : 0);
  }

  function paint(seconds) {
    if (!width || !height) return;
    ctx.clearRect(0, 0, width, height);
    for (const star of stars) {
      const x = (star.x * width + seconds * star.speed) % width;
      const y = star.y * height;
      const opacity = star.opacity * (.8 + Math.sin(seconds * .85 + star.phase) * .2);

      if (star.near) {
        ctx.beginPath();
        ctx.fillStyle = `rgba(${star.color}, ${opacity * .18})`;
        ctx.arc(x, y, star.radius * 2.7, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.beginPath();
      ctx.fillStyle = `rgba(${star.color}, ${opacity})`;
      ctx.arc(x, y, star.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    const progress = (seconds % 19 - 6) / 1.45;
    if (progress < 0 || progress >= 1) return;

    const travelX = Math.min(width * .58, 720);
    const travelY = height * .31;
    const x = width * .86 - progress * travelX;
    const y = height * .15 + progress * travelY;
    const tailX = x + travelX * .16;
    const tailY = y - travelY * .16;
    const trail = ctx.createLinearGradient(x, y, tailX, tailY);
    trail.addColorStop(0, `rgba(226,237,255,${Math.sin(progress * Math.PI) * .8})`);
    trail.addColorStop(1, "rgba(173,198,255,0)");
    ctx.strokeStyle = trail;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(tailX, tailY);
    ctx.stroke();
  }

  function animate(now) {
    if (now - lastPaint >= 32) {
      lastPaint = now;
      paint(now / 1000);
    }
    frame = requestAnimationFrame(animate);
  }

  function syncMotion() {
    cancelAnimationFrame(frame);
    if (motion.matches) paint(0);
    else if (!document.hidden) frame = requestAnimationFrame(animate);
  }

  resize();
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", syncMotion);
  motion.addEventListener("change", syncMotion);
  syncMotion();
})();
