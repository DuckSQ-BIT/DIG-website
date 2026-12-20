(() => {
  const hero = document.querySelector(".hero");
  const orbit = hero.querySelector(".orbit");
  const brand = hero.querySelector(".brand");
  const motion = hero.querySelector(".motion");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const narrow = matchMedia("(max-width: 615px)");
  const tau = 2 * Math.PI;
  const sources = ["human", "sim", "sim2real"];
  let rings = [];
  let elapsed = 0;
  let paused = reduced.matches;
  let visible = true;
  let animation, lastFrame;

  function frameURL(task, source) {
    const id = String(task % 48 + 1).padStart(2, "0");
    return "assets/frames/" + id + "-" + sources[source] + ".webp";
  }

  // Round the four corners of a circular sector without distorting the photo.
  function sector(radius, height, angle, corner, size) {
    const inner = radius - height / 2;
    const outer = radius + height / 2;
    function point(r, a) {
      const x = size / 2 + r * Math.cos(a) - radius;
      const y = size / 2 + r * Math.sin(a);
      return x.toFixed(3) + " " + y.toFixed(3);
    }
    const path = [
      "M" + point(inner + corner, -angle),
      "L" + point(outer - corner, -angle),
      "Q" + point(outer, -angle) + " " + point(outer, -angle + corner / outer),
      "A" + outer + " " + outer + " 0 0 1 " + point(outer, angle - corner / outer),
      "Q" + point(outer, angle) + " " + point(outer - corner, angle),
      "L" + point(inner + corner, angle),
      "Q" + point(inner, angle) + " " + point(inner, angle - corner / inner),
      "A" + inner + " " + inner + " 0 0 0 " + point(inner, -angle + corner / inner),
      "Q" + point(inner, -angle) + " " + point(inner + corner, -angle),
      "Z"
    ];
    return 'path("' + path.join(" ") + '")';
  }

  function layout() {
    const mobile = narrow.matches;
    const width = hero.clientWidth;
    const height = hero.clientHeight;
    const d = mobile ? brand.offsetHeight : Math.min(height, width * .98, 1280);
    const cx = width / 2;
    const cy = mobile
      ? brand.getBoundingClientRect().top - hero.getBoundingClientRect().top + brand.offsetHeight / 2
      : height / 2;
    hero.style.setProperty("--cy", cy + "px");
    const fragment = document.createDocumentFragment();
    rings = [];

    function addRing(layer, count, distance, thickness, offset, period, start) {
      const radius = distance * d;
      const band = thickness * d;
      const outer = radius + band / 2;
      const size = Math.ceil(Math.max(band * 1.15, 2 * outer * Math.sin(Math.PI / count) + 2));
      const gap = Math.max(2.5, d * (layer < 0 ? .009 : .011));
      const halfAngle = Math.PI / count - gap / (2 * radius);
      const clip = sector(radius, band, halfAngle, d * .01, size);
      const reach = Math.hypot(outer * Math.sin(halfAngle), outer * Math.cos(halfAngle) - radius);
      const cells = [];
      for (let i = 0; i < count; i++) {
        const tile = document.createElement("div");
        tile.className = "tile " + (layer < 0 ? "under" : layer > 0 ? "outer" : "main");
        tile.style.width = tile.style.height = size + "px";
        tile.style.clipPath = clip;
        const photo = document.createElement("div");
        photo.className = "photo";
        photo.style.inset = size / 2 - reach + "px";
        const current = new Image();
        const next = new Image();
        current.alt = next.alt = "";
        next.fetchPriority = "low";
        if (layer === 0) current.fetchPriority = "high";
        photo.append(current, next);
        tile.append(photo);
        fragment.append(tile);
        cells.push({ tile, photo, current, next, group: Math.floor(i / 3), source: i % 3 });
      }
      rings.push({ layer, radius, size, period, start, offset, cells, d, width, height, cx, cy });
    }

    // Each consecutive triplet shows the same task in the three data sources.
    const count = mobile ? 12 : 15;
    const radius = mobile ? .404 : .414;
    addRing(0, count, radius, mobile ? .158 : .134, 0, mobile ? 110 : 158, -Math.PI / 2);
    addRing(-1, mobile ? 9 : 12, mobile ? .246 : .265, .121, 44, -141, -.26);
    addRing(-2, 6, mobile ? .108 : .12, .113, 42, 118, .27);
    const edge = mobile
      ? Math.min(1.53, Math.hypot(cx, height - cy) / d)
      : Math.min(1.35, Math.hypot(cx, cy) / d + .03);
    const step = mobile ? .18 : .161;
    let offset = count / 3;
    for (let i = 1; radius + (i - .5) * step <= edge; i++) {
      const slots = count + i * 6;
      const period = (i % 2 ? -1 : 1) * (161 + 56 * i);
      addRing(i, slots, radius + i * step, mobile ? .154 : .143, offset, period, .107 * i);
      offset += slots / 3;
    }
    orbit.replaceChildren(fragment);
    paint();
  }

  function updatePhoto(cell, offset) {
    const { current, next, group, source } = cell;
    const phase = (elapsed + ((group * 3 + offset) % 7) * 1.8) / 14;
    const turn = Math.floor(phase);
    // A stride of 7 visits all 48 tasks. Stagger the fades between triplets.
    if (cell.turn !== turn) {
      cell.turn = turn;
      const task = offset + group + turn * 7;
      current.src = frameURL(task, source);
      next.src = frameURL(task + 7, source);
    }
    const fade = Math.max(0, (phase - turn - .9) * 10);
    if (cell.fade !== fade) {
      next.style.opacity = fade * fade * (3 - 2 * fade);
      cell.fade = fade;
    }
  }

  function paint() {
    for (const ring of rings) {
      const { layer, radius, size, period, start, cells, d, cx, cy, width, height } = ring;
      // Shift successive circles by 0.85 s along a six-second wave.
      const phase = tau * (elapsed - .85 * layer) / 6;
      const wave = Math.sin(phase);
      const yCenter = cy - d * (layer < 0 ? .008 : .011) * wave;
      const scale = 1 + Math.min(.011, d * .0038 / radius) * Math.cos(phase);
      const r = radius * scale;
      let opacity;
      if (layer === -2) opacity = .047 + .009 * wave;
      if (layer === -1) opacity = .081 + .012 * wave;
      if (layer === 1) opacity = .233 + .029 * wave;
      if (layer > 1) opacity = .119 + .017 * wave;

      for (const [i, cell] of cells.entries()) {
        const angle = start + tau * (i / cells.length + elapsed / period);
        const x = cx + r * Math.cos(angle) - size / 2;
        const y = yCenter + r * Math.sin(angle) - size / 2;
        const off = x + size * 1.24 < 0 || x > width + size * .24 ||
                    y + size * 1.24 < 0 || y > height + size * .24;
        if (cell.tile.hidden !== off) cell.tile.hidden = off;
        if (off) continue;
        if (opacity !== undefined) cell.tile.style.opacity = opacity.toFixed(3);
        cell.tile.style.transform = `translate3d(${x.toFixed(3)}px,${y.toFixed(3)}px,0) rotate(${angle}rad) scale(${scale.toFixed(6)})`;
        cell.photo.style.transform = `rotate(${-angle}rad)`;
        updatePhoto(cell, ring.offset);
      }
    }
  }

  function tick(time) {
    if (lastFrame !== undefined) elapsed += Math.min(.07, (time - lastFrame) / 1000);
    lastFrame = time;
    paint();
    animation = requestAnimationFrame(tick);
  }

  function syncMotion() {
    cancelAnimationFrame(animation);
    lastFrame = undefined;
    if (visible && !paused && !document.hidden) animation = requestAnimationFrame(tick);
    motion.classList.toggle("paused", paused);
    motion.title = paused ? "Play animation" : "Pause animation";
    motion.setAttribute("aria-label", motion.title);
  }

  motion.addEventListener("click", () => { paused = !paused; syncMotion(); });
  reduced.addEventListener("change", () => { paused = reduced.matches; syncMotion(); });
  document.addEventListener("visibilitychange", syncMotion);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncMotion();
  }).observe(hero);
  const resize = new ResizeObserver(layout);
  resize.observe(hero);
  resize.observe(brand);
  motion.hidden = false;
  syncMotion();
})();
