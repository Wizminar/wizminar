/* WIZMINAR: rain over the landing art.
   All coordinates are pixels in the 2000 x 1301 artwork, so the rain stays
   lined up with Wiz however the image is cropped. */
(() => {
  const canvas = document.querySelector('.rain');
  const art = document.querySelector('.rain-art');

  if (!canvas || !art) return;
  const ctx = canvas.getContext('2d');
  const AW = 2000, AH = 1301;
  const rand = (a, b) => a + Math.random() * (b - a);

  // Wiz's outline, and the gap between his face, the bottle and his arm
  const BODY = [482,688,468,606,490,545,540,492,617,440,582,353,628,322,640,298,718,264,802,266,935,372,1040,370,1200,334,1208,342,1015,410,1050,432,1092,462,1110,485,1140,483,1212,437,1240,395,1375,335,1368,292,1390,286,1410,300,1500,278,1520,283,1617,231,1640,262,1668,310,1582,350,1582,375,1625,425,1660,418,1662,440,1790,540,1860,640,1920,710,2000,880,2000,905,1965,940,1840,1010,1520,1225,1535,1301,635,1301,640,1280,672,1240,665,1065,860,940,885,815,925,805,905,740,870,782,838,770,770,770,757,735,800,740,705,690,745,650,745,610,705,575];
  const GAP = [1140,515,1200,505,1265,485,1440,420,1450,445,1500,425,1580,480,1620,580,1660,690,1700,815,1525,890,1480,868,1445,900,1350,832,1170,862,1085,830,1080,770,1035,655,1120,650,1210,630,1145,570];
  // edges the rain lands on: hat crown, brim, bottle, shoulders, raised arm
  const EDGES = [[490,545,617,440],[640,298,718,264],[718,264,802,266],[802,266,935,372],[940,374,1200,334],[1240,395,1375,335],[1520,283,1617,231],[672,1062,860,940],[1090,832,1350,832],[1350,832,1445,900],[1525,890,1690,818],[1662,440,1790,540],[1790,540,1920,710]];
  const DRIPS = [[482,688],[1206,338],[1210,632]];

  let w = 0, h = 0, s = 1, ox = 0, oy = 0, back = [], front = [], splashes = [], drips = [], bubbles = [];
  let outside, bottle;
  const X = x => ox + x * s, Y = y => oy + y * s;
  const trace = (path, pts) => {
    for (let i = 0; i < pts.length; i += 2) path[i ? 'lineTo' : 'moveTo'](X(pts[i]), Y(pts[i + 1]));
    path.closePath();
  };

  const drop = near => ({
    x: rand(-0.1 * w, 1.05 * w), y: rand(-h, h),
    len: near ? rand(34, 62) : rand(18, 40),
    v: near ? rand(760, 960) : rand(420, 600),   /* slower, softer fall */
    a: near ? rand(.2, .38) : rand(.25, .6)
  });

  function layout() {
    const box = canvas.getBoundingClientRect(), a = art.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    w = box.width; h = box.height;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // same maths as object-fit: cover + object-position
    const [px, py] = getComputedStyle(art).objectPosition.split(' ').map(v => parseFloat(v) / 100);
    s = Math.max(a.width / AW, a.height / AH);
    ox = a.left - box.left + (a.width - AW * s) * px;
    oy = a.top - box.top + (a.height - AH * s) * py;
    outside = new Path2D(); outside.rect(0, 0, w, h); trace(outside, BODY); trace(outside, GAP);
    bottle = new Path2D(); trace(bottle, [1225,425,1270,385,1375,340,1440,410,1275,480,1225,475]);
    const n = Math.round(Math.min(620, w * h / 2300));
    back = Array.from({ length: n }, () => drop(false));
    front = Array.from({ length: Math.round(n / 7) }, () => drop(true));
    splashes = []; drips = []; bubbles = [];
  }

  const SLANT = -.14;
  function streaks(list, dt, width) {
    ctx.lineWidth = width;
    for (const d of list) {
      d.y += d.v * dt; d.x += d.v * SLANT * dt;
      if (d.y - d.len > h) { d.y = rand(-120, -10); d.x = rand(0, 1.15 * w); }
      ctx.strokeStyle = `rgba(243,228,206,${d.a})`;
      ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - d.len * SLANT, d.y - d.len); ctx.stroke();
    }
  }

  function frame(t, dt) {
    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = 'round';

    // the street lights dim and recover
    const dim = .2 + .06 * Math.sin(t * 1.3) + .05 * Math.sin(t * 3.7);
    ctx.fillStyle = `rgba(20,16,12,${dim})`; ctx.fillRect(0, 0, w, h);

    // most of the rain falls behind Wiz
    ctx.save(); ctx.clip(outside, 'evenodd');
    streaks(back, dt, 1.4);
    ctx.restore();

    // bubbles running up the bottle as he drinks
    if (Math.sin(t * 1.1) > -.2 && Math.random() < dt * 9) bubbles.push({ p: 0, o: rand(-22, 22), r: rand(3, 7), v: rand(.5, .9) });
    ctx.save(); ctx.clip(bottle);
    ctx.strokeStyle = 'rgba(226,238,190,.75)'; ctx.lineWidth = Math.max(.8, 2 * s);
    bubbles = bubbles.filter(b => (b.p += b.v * dt) < 1);
    for (const b of bubbles) {
      ctx.beginPath(); ctx.arc(X(1225 + 200 * b.p + b.o * .4), Y(450 - 85 * b.p + b.o), b.r * s, 0, 7); ctx.stroke();
    }
    ctx.restore();

    // splashes where drops hit him
    if (Math.random() < dt * 60) {
      const e = EDGES[Math.random() * EDGES.length | 0], k = Math.random();
      const x = X(e[0] + (e[2] - e[0]) * k), y = Y(e[1] + (e[3] - e[1]) * k);
      for (let i = 0; i < 3; i++) splashes.push({ x, y, vx: rand(-45, 45), vy: rand(-95, -35), life: rand(.18, .34) });
    }
    ctx.fillStyle = 'rgba(243,228,206,.85)';
    splashes = splashes.filter(p => (p.life -= dt) > 0);
    for (const p of splashes) { p.vy += 420 * dt; p.x += p.vx * dt; p.y += p.vy * dt; ctx.fillRect(p.x, p.y, 2.2, 2.2); }

    // water running off the hat brim and chin
    if (Math.random() < dt * 4) { const d = DRIPS[Math.random() * DRIPS.length | 0]; drips.push({ x: X(d[0]), y: Y(d[1]), v: 20 }); }
    ctx.strokeStyle = 'rgba(243,228,206,.7)'; ctx.lineWidth = 1.6;
    drips = drips.filter(d => d.y < h);
    for (const d of drips) { d.v += 900 * dt; d.y += d.v * dt; ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x, d.y - Math.min(16, d.v * .03)); ctx.stroke(); }

    streaks(front, dt, 2);
  }

  const on = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visible = true, raf = 0, last = 0;
  const loop = now => {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    frame(now / 1000, dt);
    raf = requestAnimationFrame(loop);
  };
  function sync() {
    const run = on && visible && !document.hidden;
    if (run && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
    if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
    if (!on) ctx.clearRect(0, 0, w, h);

  }

  layout(); sync();
  new ResizeObserver(layout).observe(canvas);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }).observe(canvas);
  document.addEventListener('visibilitychange', sync);

})();
