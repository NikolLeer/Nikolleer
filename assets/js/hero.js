/* Kopfbereich in 3D: Tausende Punkte formen den Namen.
   Reagiert auf Maus, Finger, Scrollen und (auf dem Handy) auf Neigung.
   Ohne WebGL, mit reduzierter Bewegung oder bei Fehlern bleibt der normale Schriftzug stehen. */

const root = document.documentElement;
const hero = document.querySelector(".hero");
const stage = hero && hero.querySelector(".hero__stage");
const title = hero && hero.querySelector(".hero__name");

const stillWaiting = () => root.classList.contains("gl-wait");
function giveUp() { root.classList.remove("gl-wait", "gl-on"); }

if (hero && stage && title && stillWaiting()) {
  // Erst nach dem ersten Bild laden, damit die Seite sofort steht
  requestAnimationFrame(() => requestAnimationFrame(() => {
    start().catch(giveUp);
  }));
}

async function start() {
  const cs = getComputedStyle(title);
  const font = `${cs.fontWeight} 100px ${cs.fontFamily}`;
  const [THREE, gsapMod] = await Promise.all([
    import("three"),
    import("gsap"),
    document.fonts ? document.fonts.load(font, "Nikol Leer") : null
  ]);
  if (!stillWaiting()) return;

  const { gsap, ScrollTrigger } = gsapMod;
  gsap.registerPlugin(ScrollTrigger);

  const coarse = matchMedia("(pointer: coarse)").matches;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  // Vorab prüfen, ob WebGL wirklich verfügbar ist
  const probe = document.createElement("canvas");
  const probeGl = probe.getContext("webgl2") || probe.getContext("webgl");
  if (!probeGl) { giveUp(); return; }
  const lose = probeGl.getExtension("WEBGL_lose_context");
  if (lose) lose.loseContext();

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: "high-performance" });
  } catch (e) { giveUp(); return; }
  if (!renderer.getContext()) { giveUp(); return; }

  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.className = "hero__canvas";
  canvas.setAttribute("aria-hidden", "true");
  stage.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 1, 10000);
  const uniforms = {
    uTime: { value: 0 },
    uIntro: { value: 0 },
    uScroll: { value: 0 },
    uSize: { value: 2 },
    uDpr: { value: dpr },
    uCam: { value: 1000 },
    uMouse: { value: new THREE.Vector2(-9999, -9999) },
    uMouseAmt: { value: 0 },
    uRadius: { value: 120 },
    uSpread: { value: 900 }
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    vertexShader: /* glsl */`
      uniform float uTime, uIntro, uScroll, uSize, uDpr, uCam, uMouseAmt, uRadius, uSpread;
      uniform vec2 uMouse;
      attribute vec3 aStart;
      attribute vec4 aRnd;
      attribute vec3 aDir;
      attribute vec3 aColor;
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        // Anflug: jeder Punkt startet etwas versetzt, von links nach rechts
        float t = clamp((uIntro - aRnd.x * 0.55) / 0.45, 0.0, 1.0);
        float e = 1.0 - pow(1.0 - t, 4.0);
        vec3 p = mix(aStart, position, e);

        // leises Atmen
        p.x += sin(uTime * 0.9 * aRnd.w + aRnd.z) * 0.55;
        p.y += cos(uTime * 0.7 * aRnd.w + aRnd.z * 1.3) * 0.55;

        // Maus oder Finger schieben die Punkte sanft zur Seite
        vec2 dm = p.xy - uMouse;
        float dist = length(dm) + 0.0001;
        float f = smoothstep(uRadius, 0.0, dist) * uMouseAmt;
        p.xy += (dm / dist) * f * uRadius * 0.42;
        p.z += f * uRadius * (aRnd.y - 0.7);

        // Beim Scrollen löst sich der Name in den Raum auf
        float s = pow(clamp((uScroll - 0.04) / 0.96, 0.0, 1.0), 1.7);
        p += aDir * s * uSpread * (0.35 + aRnd.w);

        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        float depth = -mv.z;
        gl_PointSize = min(uSize * aRnd.y * uDpr * (uCam / depth), 48.0 * uDpr);

        vColor = aColor * (0.86 + 0.14 * sin(uTime * 1.4 + aRnd.z));
        vAlpha = (0.3 + 0.7 * e)
               * (1.0 - smoothstep(0.5, 1.0, uScroll))
               * smoothstep(uCam * 0.12, uCam * 0.45, depth);
      }`,
    fragmentShader: /* glsl */`
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.12, d) * vAlpha;
        if (a < 0.01) discard;
        gl_FragColor = vec4(vColor, a);
      }`
  });

  const geometry = new THREE.BufferGeometry();
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  scene.add(points);

  const MAX = coarse || innerWidth < 700 ? 18000 : 30000;
  let count = MAX;
  let W = 0, H = 0, textCenter = { x: 0, y: 0 }, lastKey = "";

  /* ---------- Schriftzug abtasten: genau dort, wo der echte Text steht ---------- */
  function sample() {
    const tcs = getComputedStyle(title);
    const size = parseFloat(tcs.fontSize);
    const tFont = `${tcs.fontWeight} ${size}px ${tcs.fontFamily}`;
    const hr = stage.getBoundingClientRect();
    const r = title.getBoundingClientRect();
    const pad = Math.ceil(size * 0.25);
    const scale = size < 140 ? 2 : 1;

    const off = document.createElement("canvas");
    off.width = Math.ceil((r.width + pad * 2) * scale);
    off.height = Math.ceil((r.height + pad * 2) * scale);
    const ctx = off.getContext("2d", { willReadFrequently: true });
    ctx.scale(scale, scale);
    ctx.font = tFont;
    ctx.textBaseline = "alphabetic";
    const ascent = ctx.measureText("N").fontBoundingBoxAscent || size * 0.95;

    // Zeile 1 rot, Zeile 2 grün in die Hilfsfläche schreiben
    const lines = title.querySelectorAll(":scope > span");
    const range = document.createRange();
    const lineBox = [];
    lines.forEach((line, li) => {
      ctx.fillStyle = li === 0 ? "#ff0000" : "#00ff00";
      const lb = line.getBoundingClientRect();
      lineBox.push({ left: lb.left - r.left + pad, width: lb.width });
      const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        for (let i = 0; i < node.length; i++) {
          const ch = node.data[i];
          if (!ch.trim()) continue;
          range.setStart(node, i);
          range.setEnd(node, i + 1);
          const cr = range.getBoundingClientRect();
          ctx.fillText(ch, cr.left - r.left + pad, cr.top - r.top + pad + ascent);
        }
      }
    });

    const img = ctx.getImageData(0, 0, off.width, off.height).data;
    const hits = [];
    for (let y = 0; y < off.height; y++) {
      for (let x = 0; x < off.width; x++) {
        const k = (y * off.width + x) * 4;
        if (img[k + 3] > 140) hits.push(x, y, img[k + 1] > img[k] ? 1 : 0);
      }
    }
    const nHits = hits.length / 3;
    if (!nHits) throw new Error("no glyphs");

    // Mittelpunkt des Schriftzugs relativ zur Bühnenmitte (y nach oben)
    const cx = r.left - hr.left - pad + (r.width + pad * 2) / 2;
    const cy = r.top - hr.top - pad + (r.height + pad * 2) / 2;
    textCenter = { x: cx - hr.width / 2, y: hr.height / 2 - cy };

    const halfW = (r.width + pad * 2) / 2, halfH = (r.height + pad * 2) / 2;
    const filledArea = nHits / (scale * scale);
    count = Math.min(MAX, Math.max(4000, Math.round(filledArea * 1.4)));
    const spacing = Math.sqrt(filledArea / count);
    uniforms.uSize.value = Math.min(3.6, Math.max(1.05, spacing * 1.6));
    uniforms.uRadius.value = size * 0.85;

    const pos = new Float32Array(count * 3);
    const start = new Float32Array(count * 3);
    const rnd = new Float32Array(count * 4);
    const dir = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    // Zeile 1 in Tinte, Zeile 2 im Verlauf Violett, Magenta, Koralle
    const ink = [0x17 / 255, 0x13 / 255, 0x1C / 255];
    const stops = [[0x5B / 255, 0x45 / 255, 0xE0 / 255], [0xD6 / 255, 0x33 / 255, 0x7F / 255], [0xDB / 255, 0x4F / 255, 0x26 / 255]];
    const grad = (t) => {
      const k = t < 0.55 ? 0 : 1;
      const u = k === 0 ? t / 0.55 : (t - 0.55) / 0.45;
      const a = stops[k], b = stops[k + 1];
      return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
    };
    const depth = size * 0.14;
    const reach = Math.max(hr.width, hr.height);

    for (let i = 0; i < count; i++) {
      const h = Math.floor(Math.random() * nHits) * 3;
      const px = (hits[h] + Math.random()) / scale;
      const py = (hits[h + 1] + Math.random()) / scale;
      const x = px - halfW, y = halfH - py;
      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = (Math.random() - 0.5) * depth;

      // Startwolke: weit verteilt im Raum, etwas mehr nach hinten
      const a = Math.random() * Math.PI * 2;
      const rr = reach * (0.35 + Math.random() * 0.6);
      start[i * 3] = Math.cos(a) * rr;
      start[i * 3 + 1] = Math.sin(a) * rr * 0.7;
      start[i * 3 + 2] = -reach * Math.random() * 1.2 + reach * 0.15;

      rnd[i * 4] = Math.min(1, Math.max(0, (x + halfW) / (halfW * 2) * 0.7 + Math.random() * 0.3));
      rnd[i * 4 + 1] = 0.7 + Math.random() * 0.6;
      rnd[i * 4 + 2] = Math.random() * Math.PI * 2;
      rnd[i * 4 + 3] = 0.5 + Math.random();

      let dx = (Math.random() - 0.5) * 1.6, dy = (Math.random() - 0.35) * 0.7, dz = 0.6 + Math.random() * 1.2;
      const dl = Math.hypot(dx, dy, dz);
      dir[i * 3] = dx / dl; dir[i * 3 + 1] = dy / dl; dir[i * 3 + 2] = dz / dl;

      let c;
      if (hits[h + 2] === 1) {
        const lb = lineBox[1] || lineBox[0];
        const t = Math.min(1, Math.max(0, (px - lb.left) / lb.width));
        c = grad(t);
      } else {
        c = ink;
      }
      const b = 0.9 + Math.random() * 0.12;
      col[i * 3] = c[0] * b; col[i * 3 + 1] = c[1] * b; col[i * 3 + 2] = c[2] * b;
    }

    geometry.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geometry.setAttribute("aStart", new THREE.BufferAttribute(start, 3));
    geometry.setAttribute("aRnd", new THREE.BufferAttribute(rnd, 4));
    geometry.setAttribute("aDir", new THREE.BufferAttribute(dir, 3));
    geometry.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
    geometry.setDrawRange(0, count);
    uniforms.uSpread.value = reach * 0.9;
    points.position.set(textCenter.x, textCenter.y, 0);
  }

  function layout() {
    const hr = stage.getBoundingClientRect();
    W = Math.max(1, Math.round(hr.width));
    H = Math.max(1, Math.round(hr.height));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.fov = 30;
    const dist = (H / 2) / Math.tan(THREE.MathUtils.degToRad(15));
    camera.position.set(0, 0, dist);
    camera.near = 1;
    camera.far = dist * 4;
    camera.updateProjectionMatrix();
    uniforms.uCam.value = dist;
    sample();
    lastKey = key();
  }
  const key = () => {
    const r = title.getBoundingClientRect();
    return [Math.round(stage.clientWidth), Math.round(r.width), Math.round(r.height), getComputedStyle(title).fontSize].join("|");
  };

  layout();
  if (!stillWaiting()) { dispose(); return; }

  /* ---------- Eingaben ---------- */
  const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999, amt: 0, tamt: 0 };
  const tilt = { x: 0, y: 0, tx: 0, ty: 0 };

  function toLocal(clientX, clientY) {
    const hr = stage.getBoundingClientRect();
    return {
      x: clientX - hr.left - hr.width / 2 - textCenter.x,
      y: hr.height / 2 - (clientY - hr.top) - textCenter.y,
      nx: ((clientX - hr.left) / hr.width) * 2 - 1,
      ny: ((clientY - hr.top) / hr.height) * 2 - 1
    };
  }
  hero.addEventListener("pointermove", (e) => {
    const p = toLocal(e.clientX, e.clientY);
    if (mouse.tamt === 0) { mouse.x = p.x; mouse.y = p.y; }
    mouse.tx = p.x; mouse.ty = p.y; mouse.tamt = 1;
    if (e.pointerType === "mouse") { tilt.tx = p.nx; tilt.ty = p.ny; }
  }, { passive: true });
  hero.addEventListener("pointerleave", () => { mouse.tamt = 0; tilt.tx = 0; tilt.ty = 0; });
  hero.addEventListener("pointerup", (e) => { if (e.pointerType !== "mouse") mouse.tamt = 0; });
  hero.addEventListener("pointercancel", () => { mouse.tamt = 0; });

  // Neigung auf Handy und Tablet. iOS fragt beim ersten Tippen um Erlaubnis.
  if (coarse && "DeviceOrientationEvent" in window) {
    const onTilt = (e) => {
      if (e.gamma == null) return;
      tilt.tx = Math.max(-1, Math.min(1, e.gamma / 30));
      tilt.ty = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
    };
    if (typeof DeviceOrientationEvent.requestPermission === "function") {
      hero.addEventListener("pointerup", function ask() {
        hero.removeEventListener("pointerup", ask);
        DeviceOrientationEvent.requestPermission()
          .then((s) => { if (s === "granted") addEventListener("deviceorientation", onTilt, { passive: true }); })
          .catch(() => {});
      });
    } else {
      addEventListener("deviceorientation", onTilt, { passive: true });
    }
  }

  /* ---------- Scrollen: Name löst sich auf, Inhalt tritt zurück ---------- */
  const scrollState = { p: 0 };
  ScrollTrigger.create({
    trigger: hero,
    start: "top top",
    end: "60% top",
    scrub: 0.8,
    onUpdate: (st) => { scrollState.p = st.progress; }
  });
  gsap.to(hero.querySelectorAll(".hero__say, .hero__lead, .hero__cta"), {
    y: -60, opacity: 0, ease: "none",
    scrollTrigger: { trigger: hero, start: "top top", end: "65% top", scrub: 0.6 }
  });
  gsap.to(hero.querySelector(".hero__status"), {
    opacity: 0, ease: "none",
    scrollTrigger: { trigger: hero, start: "top top", end: "40% top", scrub: 0.6 }
  });

  /* ---------- Bildschleife: läuft nur, wenn der Kopfbereich sichtbar ist ---------- */
  let running = false, visible = true, raf = 0, last = performance.now(), introStart = -1;
  let frames = 0, slowSum = 0, reduced = false;

  function frame(now) {
    raf = 0;
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    // Bei schwacher Grafik nach einer Sekunde automatisch die Hälfte der Punkte nehmen
    if (!reduced && introStart > 0 && frames < 90) {
      frames++;
      if (frames > 30) slowSum += dt;
      if (frames === 90 && slowSum / 60 > 0.024) {
        reduced = true;
        geometry.setDrawRange(0, Math.floor(count / 2));
        uniforms.uSize.value *= 1.35;
      }
    }

    if (introStart < 0) introStart = now;
    uniforms.uIntro.value = Math.min(1, (now - introStart) / 2600);
    uniforms.uTime.value += dt;

    const k = 1 - Math.exp(-dt * 9);
    mouse.x += (mouse.tx - mouse.x) * k;
    mouse.y += (mouse.ty - mouse.y) * k;
    mouse.amt += (mouse.tamt - mouse.amt) * (1 - Math.exp(-dt * 4));
    uniforms.uMouse.value.set(mouse.x, mouse.y);
    uniforms.uMouseAmt.value = mouse.amt * uniforms.uIntro.value;

    const kt = 1 - Math.exp(-dt * 3);
    tilt.x += (tilt.tx - tilt.x) * kt;
    tilt.y += (tilt.ty - tilt.y) * kt;
    uniforms.uScroll.value = scrollState.p;
    points.rotation.y = tilt.x * 0.16;
    points.rotation.x = tilt.y * 0.09 - scrollState.p * 0.35;

    renderer.render(scene, camera);
    schedule();
  }
  function schedule() { if (running && !raf) raf = requestAnimationFrame(frame); }
  function setRunning() {
    const want = visible && !document.hidden;
    if (want === running) return;
    running = want;
    if (running) { last = performance.now(); schedule(); }
  }

  new IntersectionObserver((es) => { visible = es[0].isIntersecting; setRunning(); }).observe(hero);
  document.addEventListener("visibilitychange", setRunning);

  // Größe ändern: Punkte neu am Schriftzug ausrichten, ohne den Anflug zu wiederholen
  let rt = 0;
  new ResizeObserver(() => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      if (key() === lastKey && Math.abs(stage.clientHeight - H) < 2) return;
      try { layout(); if (reduced) geometry.setDrawRange(0, Math.floor(count / 2)); } catch (e) { dispose(); giveUp(); }
      renderer.render(scene, camera);
    }, 160);
  }).observe(stage);

  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); dispose(); giveUp(); });

  renderer.render(scene, camera);
  root.classList.add("gl-on");
  root.classList.remove("gl-wait");
  running = false;
  setRunning();

  function dispose() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    geometry.dispose();
    material.dispose();
    renderer.dispose();
    canvas.remove();
  }
}
