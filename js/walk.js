/* WIZMINAR: Wiz walking home through the rain at the end of the page.
   Upper body is assets/wiz-cutout.png; the coat and legs are drawn here.
   Figure units = pixels of the 400px cutout. */
(() => {
  const canvas = document.querySelector('.walk__scene');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const wiz = new Image();
  wiz.src = 'assets/wiz-cutout.png';

  const TAU = Math.PI * 2, THIGH = 158, SHIN = 156, HIP = { x: 166, y: 424 };
  const FIG = 660;                       // hat to sole

  /* street: a seamless Gemini-drawn strip that slides past */
  const street = new Image();
  street.src = 'assets/street.webp';

  let w = 0, h = 0, dpr = 1, u = 1, ground = 0, rain = [];
  function layout() {
    const b = canvas.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    w = b.width; h = b.height;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ground = h * .955;                   // the front kerb of the street art
    u = h * .6 / FIG;
    rain = Array.from({ length: Math.round(Math.min(260, w * h / 3200)) }, () => ({ x: Math.random() * w * 1.1, y: Math.random() * h, l: 14 + Math.random() * 26, v: 480 + Math.random() * 280, a: .12 + Math.random() * .3 }));
  }

  /* ---------- walk cycle ---------- */
  // p = 0 heel strike, PI toe-off, PI..TAU swing
  function leg(p) {
    p = ((p % TAU) + TAU) % TAU;
    const thigh = .33 * Math.cos(p) + .05;
    const bump = (c, s) => Math.exp(-(((p - c) / s) ** 2));
    const knee = .07 + .18 * bump(.8, .5) + 1.02 * bump(4.25, .85);
    let foot;                              // sole angle: + is toe down
    if (p < .5) foot = -.3 * (1 - p / .5);
    else if (p < 2) foot = 0;
    else if (p < 3.6) foot = .85 * Math.sin((p - 2) / 1.6 * Math.PI / 2) ** 2;
    else foot = .85 - 1.15 * (1 - Math.cos((p - 3.6) / (TAU - 3.6) * Math.PI)) / 2;
    const kx = Math.sin(thigh) * THIGH, ky = Math.cos(thigh) * THIGH;
    const s = thigh - knee, ax = kx + Math.sin(s) * SHIN, ay = ky + Math.cos(s) * SHIN;
    const c = Math.cos(foot), n = Math.sin(foot);
    const at = (x, y) => [ax + x * c - y * n, ay + x * n + y * c];
    return { thigh, s, kx, ky, ax, ay, foot, heel: at(-20, 30), toe: at(58, 30) };
  }

  const poly = (pts, fill) => { ctx.beginPath(); pts.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y)); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); };
  const at = (x, y, fn) => { ctx.save(); ctx.translate(x, y); fn(); ctx.restore(); };

  function drawLeg(l, cloth, fold) {
    at(l.ax, l.ay, () => {                 // boot
      ctx.rotate(l.foot);
      poly([[-19, -22], [17, -22], [24, 2], [50, 12], [60, 22], [60, 30], [-21, 30], [-23, 8]], '#050408');
      poly([[20, 4], [48, 14], [54, 21], [16, 16]], fold);
    });
    ctx.save(); ctx.rotate(-l.thigh);      // thigh
    poly([[-46, -12], [42, -12], [27, THIGH + 4], [-28, THIGH + 4]], cloth);
    poly([[14, 6], [34, 2], [21, THIGH - 8], [9, THIGH - 30]], fold);
    ctx.restore();
    at(l.kx, l.ky, () => {                 // shin, over the knee
      ctx.beginPath(); ctx.arc(0, 0, 28, 0, TAU); ctx.fillStyle = cloth; ctx.fill();
      ctx.rotate(-l.s);
      poly([[-28, -4], [27, -4], [30, SHIN - 2], [-31, SHIN + 6]], cloth);
      poly([[10, 12], [21, 4], [24, SHIN - 12], [12, SHIN - 26]], fold);
    });
  }

  /* long coat over the cutout's torso, to the knees, both hands in pockets */
  const COAT = '#121019', COAT_DARK = '#09080e', COAT_EDGE = '#2b2a3e';
  function coat(a, b) {
    const ka = HIP.x + a.kx, kb = HIP.x + 6 + b.kx;
    const sway = Math.sin(phase * 2) * 7;           // tail swings once per step
    const front = Math.max(ka, kb) + 30, back = Math.min(ka, kb) - 34 - sway;
    const hem = HIP.y + 176;
    // body
    ctx.beginPath();
    ctx.moveTo(88, 258);
    ctx.quadraticCurveTo(110, 244, 150, 246);
    ctx.lineTo(186, 250); ctx.lineTo(206, 264);
    ctx.quadraticCurveTo(216, 340, 222, 420);
    ctx.lineTo(front, hem - 4);
    ctx.quadraticCurveTo((front + back) / 2, hem + 8, back, hem);
    ctx.lineTo(74, 420);
    ctx.quadraticCurveTo(70, 320, 88, 258);
    ctx.closePath(); ctx.fillStyle = COAT; ctx.fill();
    // shadow on the back half, lapel and front opening
    poly([[88, 258], [118, 252], [104, 420], [back + 18, hem], [back, hem], [74, 420], [72, 330]], COAT_DARK);
    poly([[186, 250], [206, 264], [190, 336], [176, 330]], COAT_EDGE);
    poly([[176, 330], [190, 336], [Math.min(front - 16, 214), hem - 2], [Math.min(front - 24, 204), hem]], '#1a1825');
    // popped collar behind the neck
    poly([[142, 252], [160, 230], [186, 236], [192, 258]], COAT_EDGE);
    poly([[148, 252], [163, 236], [181, 240], [184, 256]], COAT);
    // belt
    poly([[72, 404], [222, 404], [223, 420], [73, 420]], COAT_DARK);
    poly([[188, 402], [204, 402], [204, 422], [188, 422]], '#3a3247');
    // sleeve: shoulder to elbow, then forearm forward into the pocket
    poly([[86, 266], [128, 258], [132, 368], [96, 374]], COAT);
    poly([[118, 262], [128, 258], [132, 368], [122, 370]], COAT_EDGE);
    poly([[96, 360], [132, 352], [182, 444], [158, 462]], COAT);
    poly([[124, 354], [132, 352], [182, 444], [174, 450]], COAT_EDGE);
    // pocket flap swallowing the hand
    poly([[150, 448], [194, 440], [198, 456], [154, 466]], COAT_DARK);
    poly([[150, 446], [194, 438], [195, 442], [151, 451]], COAT_EDGE);
  }

  let phase = .9, dist = 0, smoke = [];
  function figure(cx, t, dt) {
    const a = leg(phase), b = leg(phase + Math.PI);
    const low = Math.max(a.heel[1], a.toe[1], b.heel[1], b.toe[1]);   // whichever sole is on the ground
    ctx.save();
    ctx.translate(cx, ground); ctx.scale(u, u); ctx.translate(-HIP.x, -low - HIP.y);
    at(HIP.x + 6, HIP.y, () => drawLeg(b, '#08070c', '#0f0e16'));
    at(HIP.x, HIP.y, () => drawLeg(a, '#0d0c13', '#1c1b29'));
    if (wiz.complete && wiz.naturalWidth) ctx.drawImage(wiz, 0, 0, 400, 400);
    coat(a, b);
    // cigarette
    ctx.fillStyle = `rgba(255,170,90,${.75 + .25 * Math.sin(t * 2.2)})`;
    ctx.beginPath(); ctx.arc(283, 221, 3.6, 0, TAU); ctx.fill();
    ctx.restore();
    if (dt && Math.random() < dt * 9) smoke.push({ x: cx + (283 - HIP.x) * u, y: ground + (221 - low - HIP.y) * u, r: 2 * u, life: 1 });
    return low;
  }

  function drawStreet() {
    if (!street.complete || !street.naturalWidth) { ctx.fillStyle = '#14100c'; ctx.fillRect(0, 0, w, h); return; }
    const tw = street.naturalWidth * h / street.naturalHeight;
    const off = ((dist * .7) % tw + tw) % tw;    // same speed as the planted foot, so it never slides
    for (let x = -off; x < w; x += tw) ctx.drawImage(street, x, 0, tw + 1, h);
  }

  function frame(t, dt) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cx = w * (w < 700 ? .46 : .5);
    if (dt) {                              // the planted foot sets how fast the street moves
      const planted = p => { const l = leg(p); return l.foot > .2 ? l.toe : l.heel; };
      const p1 = phase, p2 = phase + dt * 3.5;
      const q = Math.max(leg(p1).heel[1], leg(p1).toe[1]) >= Math.max(leg(p1 + Math.PI).heel[1], leg(p1 + Math.PI).toe[1]) ? 0 : Math.PI;
      const step = planted(p1 + q)[0] - planted(p2 + q)[0];
      const avg = dt * 3.5 * 4 * .33 * (THIGH + SHIN) / TAU;
      dist += (Math.min(Math.max(step, avg * .6), avg * 1.4)) * u / .7;
      phase = p2 % TAU;
    }
    drawStreet();
    const sh = ctx.createRadialGradient(cx, ground, 0, cx, ground, 90 * u);   // soft contact shadow
    sh.addColorStop(0, 'rgba(8,6,4,.55)'); sh.addColorStop(1, 'rgba(8,6,4,0)');
    ctx.save(); ctx.translate(0, ground); ctx.scale(1, .18); ctx.translate(0, -ground);
    ctx.fillStyle = sh; ctx.fillRect(cx - 90 * u, ground - 90 * u, 180 * u, 180 * u); ctx.restore();
    figure(cx, t, dt);
    ctx.fillStyle = 'rgba(243,236,223,.16)';
    smoke = smoke.filter(s => (s.life -= dt * .7) > 0);
    for (const s of smoke) { s.x -= 60 * u * dt * 2; s.y -= 46 * u * dt * 2; s.r += 14 * u * dt; ctx.globalAlpha = s.life; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TAU); ctx.fill(); }
    ctx.globalAlpha = 1;

    ctx.lineCap = 'round'; ctx.lineWidth = 1.4;
    for (const d of rain) {
      d.y += d.v * dt; d.x -= d.v * .16 * dt;
      if (d.y - d.l > h) { d.y = -10; d.x = Math.random() * w * 1.15; }
      ctx.strokeStyle = `rgba(243,228,206,${d.a})`;
      ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + d.l * .16, d.y - d.l); ctx.stroke();
    }
    const f = ctx.createLinearGradient(0, 0, 0, h * .3);
    f.addColorStop(0, '#14100c'); f.addColorStop(1, 'rgba(20,16,12,0)');
    ctx.fillStyle = f; ctx.fillRect(0, 0, w, h * .3);
  }

  let on = !matchMedia('(prefers-reduced-motion: reduce)').matches, visible = false, raf = 0, last = 0;
  const loop = now => { const dt = Math.min(.05, (now - last) / 1000); last = now; frame(now / 1000, dt); raf = requestAnimationFrame(loop); };
  function sync() {
    const run = on && visible && !document.hidden;
    if (run && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
    if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
  }
  const still = () => { layout(); frame(0, 0); };
  still(); sync();
  wiz.onload = still;
  street.onload = still;
  document.fonts?.load('800 20px "Martian Mono"').then(still, () => {});
  new ResizeObserver(still).observe(canvas);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }).observe(canvas);
  document.addEventListener('visibilitychange', sync);
})();
