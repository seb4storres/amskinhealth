/* Movimiento. La pieza protagonista es la sesión que avanza con el scroll (main.js).
   Aquí solo va la entrada del hero y dos detalles sutiles. Se apaga con prefers-reduced-motion. */
(() => {
  "use strict";
  if (!window.gsap || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const { gsap } = window;
  gsap.registerPlugin(ScrollTrigger, SplitText);
  const movil = matchMedia("(max-width:640px)").matches;

  /* ---------- Hero: la palabra sube letra por letra y la foto se descubre ---------- */
  document.fonts.ready.then(() => {
    const words = gsap.utils.toArray(".hw");
    words.forEach(w => { w.style.overflow = "hidden"; w.style.paddingBottom = ".08em"; });
    const split = new SplitText(words, { type: "chars" });
    gsap.timeline({ defaults: { ease: "power4.out" } })
      .from(".hero-photo", { clipPath: "inset(100% 0% 0% 0% round 999px 999px 16px 16px)", duration: 1.4, ease: "power4.inOut" }, 0)
      .from(".hero-photo img", { scale: 1.25, duration: 1.8, ease: "power3.out" }, 0)
      .from(split.chars, { yPercent: 105, duration: 1.1, stagger: .035 }, .35)
      .from([".hero-corner", ".hero-foot"], { opacity: 0, y: 12, duration: .9, stagger: .08 }, .9);
  });

  // Al bajar, las palabras se separan y la foto se acerca un poco
  if (!movil) {
    const st = { trigger: ".hero", start: "top top", end: "bottom top", scrub: true };
    gsap.to(".hw-1", { xPercent: -14, ease: "none", scrollTrigger: st });
    gsap.to(".hw-2", { xPercent: 10, ease: "none", scrollTrigger: st });
    gsap.to(".hero-photo img", { scale: 1.12, ease: "none", scrollTrigger: st });
  }

  /* ---------- Foto de la cabina: se descubre de abajo hacia arriba ---------- */
  gsap.fromTo(".ana-photo",
    { clipPath: "inset(30% 0% 0% 0% round 16px)" },
    { clipPath: "inset(0% 0% 0% 0% round 16px)", ease: "none",
      scrollTrigger: { trigger: ".ana", start: "top 90%", end: "center 60%", scrub: true } });
})();
