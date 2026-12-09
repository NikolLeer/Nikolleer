/* Bewegung für Arbeiten, Über mich und Werdegang.
   Alles ist ohne Skript und bei reduzierter Bewegung vollständig sichtbar;
   die Ausgangszustände setzt erst dieses Skript. */

const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!calm) {
  import("gsap").then(({ gsap, ScrollTrigger }) => {
    gsap.registerPlugin(ScrollTrigger);
    gallery(gsap, ScrollTrigger);
    about(gsap);
    path(gsap, ScrollTrigger);
  }).catch(() => { /* ohne Bewegung bleibt alles sichtbar */ });
}

/* ---------- Arbeiten: Bereich bleibt stehen, Projekte gleiten von rechts herein ----------
   Der Hintergrund nimmt die Farbe des Projekts an, das gerade in der Mitte steht. */
function gallery(gsap, ScrollTrigger) {
  const gal = document.querySelector(".gal");
  if (!gal) return;
  const pin = gal.querySelector(".gal__pin");
  const track = gal.querySelector(".gal__track");
  const cards = Array.from(track.querySelectorAll(".proj"));
  const no = gal.querySelector("[data-gal-no]");
  const bar = gal.querySelector(".gal__bar");
  if (!cards.length) return;

  let current = -1;
  const setActive = (i) => {
    if (i === current) return;
    current = i;
    gal.style.setProperty("--gal-bg", cards[i].getAttribute("data-tint"));
    if (no) no.textContent = String(i + 1).padStart(2, "0");
  };
  const nearestToCenter = () => {
    const mid = window.innerWidth / 2;
    let best = 0, bestD = Infinity;
    cards.forEach((c, i) => {
      const r = c.getBoundingClientRect();
      const d = Math.abs(r.left + r.width / 2 - mid);
      if (d < bestD) { bestD = d; best = i; }
    });
    return best;
  };

  const mm = gsap.matchMedia();

  // Rechner und großes Tablet: waagerechte Spur
  mm.add("(min-width: 861px)", () => {
    gal.classList.add("is-pinned");
    cards.forEach((c) => { c.removeAttribute("data-reveal"); c.classList.add("is-in"); });
    const gutter = () => parseFloat(getComputedStyle(track).paddingLeft) || 0;
    const dist = () => {
      const last = cards[cards.length - 1];
      return Math.max(0, last.offsetLeft + last.offsetWidth + gutter() - window.innerWidth);
    };

    const tween = gsap.to(track, {
      x: () => -dist(),
      ease: "none",
      // läuft bei jedem Bild, auch während die Spur nach dem Scrollen ausrollt
      onUpdate: function () {
        if (bar) bar.style.setProperty("--p", this.progress().toFixed(4));
        setActive(nearestToCenter());
      },
      scrollTrigger: {
        trigger: gal,
        pin: pin,
        start: "top top",
        end: () => "+=" + dist(),
        scrub: 0.7,
        anticipatePin: 1,
        invalidateOnRefresh: true
      }
    });

    // Jedes Projekt gleitet mit leichter Drehung herein, der Text folgt etwas später
    cards.forEach((c, i) => {
      const media = c.querySelector(".proj__media");
      const body = c.querySelector(".proj__body");
      if (i === 0) return;
      gsap.fromTo(media, { x: () => window.innerWidth * 0.22, rotation: 7, scale: 0.82, opacity: 0.25 }, {
        x: 0, rotation: 0, scale: 1, opacity: 1, ease: "power2.out",
        scrollTrigger: { trigger: c, containerAnimation: tween, start: "left 105%", end: "left 40%", scrub: true }
      });
      gsap.fromTo(body, { x: () => window.innerWidth * 0.12, opacity: 0 }, {
        x: 0, opacity: 1, ease: "power2.out",
        scrollTrigger: { trigger: c, containerAnimation: tween, start: "left 95%", end: "left 35%", scrub: true }
      });
    });

    // Das erste Projekt kommt herein, sobald der Bereich erscheint
    gsap.from(cards[0], {
      x: () => window.innerWidth * 0.3, rotation: 4, opacity: 0, duration: 1.4, ease: "expo.out",
      scrollTrigger: { trigger: gal, start: "top 65%", once: true }
    });
    setActive(0);

    // Tastatur: ein Projekt, das per Tab den Fokus bekommt, wird in die Spur gescrollt
    const st = tween.scrollTrigger;
    const onFocus = (e) => {
      const card = e.target.closest(".proj");
      if (!card || !st) return;
      const d = dist();
      const p = d ? Math.min(1, Math.max(0, (card.offsetLeft - gutter()) / d)) : 0;
      window.scrollTo(0, st.start + p * (st.end - st.start));
      track.scrollLeft = 0;
    };
    track.addEventListener("focusin", onFocus);

    return () => {
      track.removeEventListener("focusin", onFocus);
      gal.classList.remove("is-pinned");
      gal.style.removeProperty("--gal-bg");
      current = -1;
    };
  });

  // Handy: Projekte untereinander, die Farbe wechselt mit dem Projekt in der Bildmitte
  mm.add("(max-width: 860px)", () => {
    cards.forEach((c, i) => {
      ScrollTrigger.create({
        trigger: c, start: "top 55%", end: "bottom 55%",
        onToggle: (st) => { if (st.isActive) setActive(i); }
      });
    });
    return () => { gal.style.removeProperty("--gal-bg"); current = -1; };
  });
}

/* ---------- Über mich: Porträt öffnet sich, Polaroid fällt an seinen Platz ---------- */
function about(gsap) {
  const media = document.querySelector(".about__media");
  if (!media) return;
  const photo = media.querySelector(".about__photo");
  const img = photo && photo.querySelector("img");
  const pola = media.querySelector(".about__polaroid");
  if (!photo || !img || !pola) return;

  media.removeAttribute("data-reveal");
  media.classList.add("is-in");

  const tl = gsap.timeline({
    paused: true,
    defaults: { ease: "expo.out" }
  });
  tl.fromTo(photo, { clipPath: "inset(18% 12% 18% 12% round 24px)" }, { clipPath: "inset(0% 0% 0% 0% round 24px)", duration: 1.4 })
    .fromTo(img, { scale: 1.18 }, { scale: 1, duration: 1.6 }, "<")
    .fromTo(pola, { opacity: 0, y: -40, rotation: 14 }, { opacity: 1, y: 0, rotation: 4, duration: 1.1, ease: "back.out(1.4)" }, "-=0.9");

  gsap.set(photo, { clipPath: "inset(18% 12% 18% 12% round 24px)" });
  gsap.set(pola, { opacity: 0 });

  const io = new IntersectionObserver((es) => {
    if (es[0].isIntersecting) { tl.play(); io.disconnect(); }
  }, { rootMargin: "0px 0px -20% 0px" });
  io.observe(media);
}

/* ---------- Werdegang: Linie zeichnet sich, Stationen leuchten auf ---------- */
function path(gsap, ScrollTrigger) {
  const list = document.querySelector(".path");
  if (!list) return;
  const jobs = list.querySelectorAll(".job");
  list.classList.add("is-anim");
  gsap.set(list, { "--p": 0 });

  gsap.to(list, {
    "--p": 1,
    ease: "none",
    scrollTrigger: { trigger: list, start: "top 65%", end: "bottom 65%", scrub: 0.5 }
  });
  jobs.forEach((job) => {
    ScrollTrigger.create({
      trigger: job,
      start: "top+=36 65%",
      onEnter: () => job.classList.add("is-on"),
      onLeaveBack: () => job.classList.remove("is-on")
    });
  });

  // Jeder Lebensabschnitt gleitet von rechts herein: erst die Zeile, dann Zeitraum, Rolle, Firma und Text
  const wide = matchMedia("(min-width: 601px)").matches;
  jobs.forEach((job) => {
    job.removeAttribute("data-reveal");
    const time = job.querySelector(".job__time");
    const parts = job.querySelectorAll(".job__role, .job__org, .job__what");
    const tl = gsap.timeline({ paused: true });
    tl.from(job, { x: () => window.innerWidth * (wide ? 0.14 : 0.2), opacity: 0, duration: 1.1, ease: "expo.out" })
      .from(time, { x: -28, opacity: 0, duration: 0.8, ease: "power3.out" }, 0.15)
      .from(parts, { y: 26, opacity: 0, duration: 0.8, ease: "power3.out", stagger: 0.09 }, 0.2);
    ScrollTrigger.create({ trigger: job, start: "top 88%", once: true, onEnter: () => tl.play() });
  });
}
