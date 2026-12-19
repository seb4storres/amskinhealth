/* Movimiento: una sola pieza protagonista (el ojo que se dibuja en el hero)
   y detalles sutiles en el resto. Se apaga con prefers-reduced-motion. */
(() => {
  "use strict";
  if (!window.gsap || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const { gsap } = window;
  gsap.registerPlugin(ScrollTrigger, SplitText);

  /* ---------- Hero ---------- */
  const lid = document.querySelector(".eye .lid");
  const crease = document.querySelector(".eye .crease");
  const lashes = gsap.utils.toArray(".eye .lash");
  [lid, crease, ...lashes].forEach(p => {
    const len = p.getTotalLength();
    p.style.strokeDasharray = len;
    p.style.strokeDashoffset = len;
  });

  const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
  document.fonts.ready.then(() => {
    const split = new SplitText("#hero-title", { type: "lines", linesClass: "line" });
    split.lines.forEach(l => { const w = document.createElement("span"); w.style.cssText = "display:block;overflow:hidden;padding-bottom:.18em;margin-bottom:-.18em"; l.parentNode.insertBefore(w, l); w.append(l); });
    tl.from(".arch", { clipPath: "inset(100% 0 0 0 round 999px 999px 18px 18px)", duration: 1.3, ease: "power4.inOut" }, 0)
      .from(split.lines, { yPercent: 110, duration: 1.1, stagger: .09 }, .25)
      .from([".hero-meta", ".hero-lead", ".hero-actions"], { opacity: 0, y: 14, duration: .9, stagger: .1 }, .6)
      .to(lid, { strokeDashoffset: 0, duration: 1.1, ease: "power2.inOut" }, .7)
      .to(crease, { strokeDashoffset: 0, duration: 1.2, ease: "power2.inOut" }, .9)
      .from(".eye .brow", { opacity: 0, duration: 1.2 }, 1)
      .to(lashes, { strokeDashoffset: 0, duration: .55, stagger: { each: .045, from: "center" }, ease: "power2.out" }, 1.3)
      .from(".hero-facts > div", { opacity: 0, y: 10, duration: .8, stagger: .08 }, 1.2);
  });

  // Al bajar, el ojo sube un poco más lento que el arco (profundidad suave)
  gsap.to(".eye", { yPercent: -10, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  gsap.to(".arch", { yPercent: 6, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

  /* ---------- Foto de enfoque: se descubre con el scroll ---------- */
  gsap.fromTo("[data-reveal-arch]",
    { clipPath: "inset(35% 0 0 0 round 999px 999px 14px 14px)" },
    { clipPath: "inset(0% 0 0 0 round 999px 999px 14px 14px)", ease: "none",
      scrollTrigger: { trigger: ".enfoque", start: "top 85%", end: "center 55%", scrub: true } });

  /* ---------- Listas de precios: la línea de cada fila se traza ---------- */
  gsap.utils.toArray(".price-list").forEach(list => {
    const rows = list.querySelectorAll(".price-row");
    gsap.set(rows, { "--line": 0 });
    ScrollTrigger.batch(rows, {
      start: "top 88%",
      once: true,
      onEnter: batch => gsap.to(batch, { "--line": 1, duration: 1, ease: "power2.inOut", stagger: .08 })
    });
  });

  /* ---------- Pasos de la cita: la línea avanza con el scroll ---------- */
  const stepsLine = document.querySelector(".steps-line span");
  if (stepsLine && getComputedStyle(stepsLine.parentNode).display !== "none") {
    gsap.fromTo(stepsLine, { "--p": 0 }, { "--p": 1, ease: "none",
      scrollTrigger: { trigger: "#steps", start: "top 80%", end: "bottom 60%", scrub: true } });
  }
})();
