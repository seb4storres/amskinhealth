(() => {
  "use strict";
  const C = window.AM_CONFIG;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------- Enlaces de redes ---------- */
  const waBase = `https://wa.me/${C.whatsapp}`;
  const waSaludo = `${waBase}?text=${encodeURIComponent("Hola, quiero información sobre los tratamientos de AM Skin Health.")}`;
  $$("[data-wa]").forEach(a => { a.href = waSaludo; a.target = "_blank"; a.rel = "noopener"; });
  $$("[data-ig]").forEach(a => { a.href = C.instagram; });
  $$("[data-tt]").forEach(a => { a.href = C.tiktok; });
  $("#year").textContent = new Date().getFullYear();

  /* ---------- Barra de navegación: se esconde al bajar ---------- */
  const nav = $("#nav"), bar = $("#mobile-bar");
  // En celular la barra fija se oculta mientras se ven los botones del hero
  let heroVisible = true;
  const heroActions = $(".hero-actions");
  if (bar && heroActions && "IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => {
      heroVisible = e.isIntersecting;
      if (!$("#agenda").open) bar.classList.toggle("is-hidden", heroVisible);
    }).observe(heroActions);
  }
  let lastY = scrollY;
  addEventListener("scroll", () => {
    const y = scrollY, down = y > lastY && y > 200;
    nav.classList.toggle("is-hidden", down);
    lastY = y;
  }, { passive: true });

  /* ---------- Servicios en el selector (se leen de los tratamientos) ---------- */
  const sel = $("#ag-servicio");
  {
    const vistos = new Set();
    const val = document.createElement("option");
    val.value = "Valoración de piel"; val.textContent = "Valoración de piel · $40.000";
    sel.append(val); vistos.add(val.value);
    $$(".concern-panel").forEach(panel => {
      const group = document.createElement("optgroup");
      group.label = $(`#${panel.getAttribute("aria-labelledby")}`).textContent;
      $$(".tr", panel).forEach(row => {
        const name = $("h4", row).textContent.trim();
        if (vistos.has(name)) return;
        vistos.add(name);
        const o = document.createElement("option");
        o.value = name; o.textContent = `${name} · ${$(".tr-price", row).textContent.trim()}`;
        group.append(o);
      });
      if (group.children.length) sel.append(group);
    });
  }

  /* ---------- Selector por preocupación ---------- */
  const concern = $("#mejorar");
  const tabs = $$(".concern-tab");
  function activar(tab, foco) {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1;
      const panel = $("#" + t.getAttribute("aria-controls"));
      panel.hidden = !on;
      if (on) { panel.classList.remove("is-entering"); void panel.offsetWidth; panel.classList.add("is-entering"); }
    });
    concern.style.setProperty("--cbg", tab.dataset.color);
    concern.dataset.tone = tab.dataset.tone;
    if (foco) tab.focus();
    if (matchMedia("(max-width:640px)").matches) tab.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  }
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => activar(t));
    t.addEventListener("keydown", e => {
      const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      activar(tabs[(i + d + tabs.length) % tabs.length], true);
    });
  });
  if (tabs[0]) activar(tabs[0]);
  $$(".tr-more").forEach(b => b.addEventListener("click", () => {
    const det = $("#" + b.getAttribute("aria-controls"));
    const open = b.getAttribute("aria-expanded") !== "true";
    b.setAttribute("aria-expanded", open);
    b.textContent = open ? "Cerrar" : "Detalle";
    det.hidden = !open;
  }));

  /* ---------- Una sesión de cerca: la secuencia avanza con el scroll ---------- */
  (() => {
    const sec = $("#sesion"), canvas = $("#seq");
    if (!sec || !canvas) return;
    const ctx = canvas.getContext("2d");
    const movil = matchMedia("(max-width:640px)").matches;
    const TOTAL = 109, paso = movil ? 2 : 1;
    const idx = []; for (let i = 1; i <= TOTAL; i += paso) idx.push(i);
    const imgs = new Array(idx.length);
    const cortes = [0, 16, 47, 79]; // cuadro donde empieza cada paso
    const steps = $$(".sesion-steps li", sec);
    const bar = $(".seq-bar span", sec);
    let actual = -1, cargado = false;

    function dibujar(i) {
      const img = imgs[i];
      if (!img || !img.complete || !img.naturalWidth) return false;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      return true;
    }
    function cargar() {
      if (cargado) return; cargado = true;
      idx.forEach((n, i) => {
        const im = new Image();
        im.decoding = "async";
        im.src = `seq/f${String(n).padStart(3, "0")}.webp`;
        im.onload = () => { if (i === 0 || i === actual) { dibujar(i); $(".sesion-media", sec).classList.add("is-ready"); } };
        imgs[i] = im;
      });
    }
    function update() {
      const r = sec.getBoundingClientRect();
      const total = sec.offsetHeight - innerHeight;
      const p = Math.min(1, Math.max(0, -r.top / total));
      bar.style.setProperty("--p", p);
      const i = Math.round(p * (idx.length - 1));
      if (i !== actual) {
        // si el cuadro aún no llega, se queda el último que sí cargó
        if (dibujar(i)) actual = i;
        const frame = idx[i] - 1;
        let s = 0; cortes.forEach((c, k) => { if (frame >= c) s = k; });
        steps.forEach((li, k) => li.classList.toggle("is-on", k === s));
      }
    }
    new IntersectionObserver(([e]) => { if (e.isIntersecting) cargar(); }, { rootMargin: "800px 0px" }).observe(sec);
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    update();
  })();

  /* ---------- Calendario ---------- */
  const MESES = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
  const DIAS = ["domingo","lunes","martes","miércoles","jueves","viernes","sábado"];
  const pad = n => String(n).padStart(2, "0");
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const hm = s => s.split(":").map(Number);
  const hora12 = s => { const [h, m] = hm(s); const h12 = ((h + 11) % 12) + 1; return `${h12}:${pad(m)} ${h < 12 ? "a. m." : "p. m."}`; };

  const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  const limite = new Date(hoy); limite.setDate(limite.getDate() + C.diasAdelante);
  let vista = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
  const estado = { fecha: null, bloque: null };

  function bloquesLibres(fecha) {
    const key = iso(fecha);
    const ocupados = C.ocupados[key] || [];
    const ahora = new Date();
    return C.bloques.map(b => {
      const [h, m] = hm(b.inicio);
      const inicio = new Date(fecha); inicio.setHours(h, m, 0, 0);
      const tarde = inicio - ahora < C.anticipacionHoras * 3600e3;
      return { ...b, libre: !tarde && !ocupados.includes(b.inicio) };
    });
  }
  function diaDisponible(d) {
    if (d < hoy || d > limite) return false;
    if (C.diasCerrados.includes(d.getDay())) return false;
    if (C.fechasCerradas.includes(iso(d))) return false;
    return bloquesLibres(d).some(b => b.libre);
  }

  const grid = $("#cal-grid"), monthEl = $("#cal-month");
  function pintarMes() {
    monthEl.textContent = `${MESES[vista.getMonth()]} ${vista.getFullYear()}`;
    grid.replaceChildren();
    const offset = (vista.getDay() + 6) % 7; // semana empieza en lunes
    for (let i = 0; i < offset; i++) grid.append(document.createElement("span"));
    const dias = new Date(vista.getFullYear(), vista.getMonth() + 1, 0).getDate();
    for (let n = 1; n <= dias; n++) {
      const d = new Date(vista.getFullYear(), vista.getMonth(), n);
      const b = document.createElement("button");
      b.type = "button"; b.className = "cal-day"; b.textContent = n;
      b.dataset.fecha = iso(d);
      b.setAttribute("aria-label", `${DIAS[d.getDay()]} ${n} de ${MESES[d.getMonth()]}`);
      b.setAttribute("aria-pressed", estado.fecha && iso(estado.fecha) === iso(d) ? "true" : "false");
      if (+d === +hoy) b.classList.add("is-today");
      b.disabled = !diaDisponible(d);
      b.addEventListener("click", () => elegirDia(d));
      grid.append(b);
    }
    $("#cal-prev").disabled = vista <= new Date(hoy.getFullYear(), hoy.getMonth(), 1);
    $("#cal-next").disabled = new Date(vista.getFullYear(), vista.getMonth() + 1, 1) > limite;
  }
  $("#cal-prev").addEventListener("click", () => { vista.setMonth(vista.getMonth() - 1); pintarMes(); });
  $("#cal-next").addEventListener("click", () => { vista.setMonth(vista.getMonth() + 1); pintarMes(); });

  const slotsEl = $("#slots"), hint = $("#ag-slots-hint"), datos = $("#ag-datos");
  function elegirDia(d) {
    estado.fecha = d; estado.bloque = null;
    $$(".cal-day", grid).forEach(b => b.setAttribute("aria-pressed", b.dataset.fecha === iso(d) ? "true" : "false"));
    $("#ag-dia-label").textContent = `· ${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`;
    hint.textContent = "";
    slotsEl.replaceChildren();
    bloquesLibres(d).forEach(b => {
      const s = document.createElement("button");
      s.type = "button"; s.className = "slot";
      s.setAttribute("role", "radio"); s.setAttribute("aria-checked", "false");
      const corto = t => { const [h, m] = hm(t); return `${((h + 11) % 12) + 1}:${pad(m)}`; };
      const franja = hm(b.inicio)[0] < 12 ? "Mañana" : "Tarde";
      s.innerHTML = `<b>${corto(b.inicio)} – ${corto(b.fin)}</b><small>${franja} · ${b.libre ? "Disponible" : "Ocupado"}</small>`;
      s.setAttribute("aria-label", `${hora12(b.inicio)} a ${hora12(b.fin)}, ${b.libre ? "disponible" : "ocupado"}`);
      s.disabled = !b.libre;
      s.addEventListener("click", () => elegirBloque(b, s));
      slotsEl.append(s);
    });
    datos.disabled = true;
    resumen();
    if (matchMedia("(max-width:640px)").matches) $("#ag-slots-step").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function elegirBloque(b, el) {
    estado.bloque = b;
    $$(".slot", slotsEl).forEach(s => s.setAttribute("aria-checked", s === el ? "true" : "false"));
    datos.disabled = false;
    resumen();
    $("#ag-nombre").focus({ preventScroll: true });
    if (matchMedia("(max-width:640px)").matches) datos.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function textoCita() {
    const d = estado.fecha, b = estado.bloque;
    return `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}, de ${hora12(b.inicio)} a ${hora12(b.fin)}`;
  }
  function resumen() {
    const r = $("#ag-resumen");
    if (!estado.fecha || !estado.bloque) { r.hidden = true; return; }
    const servicio = sel.value || "Servicio por definir";
    r.hidden = false;
    r.innerHTML = "";
    const s = document.createElement("strong"); s.textContent = servicio;
    r.append(s, document.createElement("br"), document.createTextNode(textoCita()));
  }
  sel.addEventListener("change", resumen);

  /* ---------- Envío: arma el mensaje de WhatsApp ---------- */
  const form = $("#agenda-form"), err = $("#ag-error");
  const tel = $("#ag-tel");
  tel.addEventListener("input", () => { tel.value = tel.value.replace(/[^\d ]/g, ""); });

  form.addEventListener("submit", e => {
    e.preventDefault();
    err.textContent = "";
    const nombre = $("#ag-nombre").value.trim();
    const numero = tel.value.replace(/\D/g, "");
    if (!sel.value) return falla("Elige el servicio que quieres agendar.", sel);
    if (!estado.fecha) return falla("Elige un día en el calendario.", grid);
    if (!estado.bloque) return falla("Elige uno de los horarios disponibles.", slotsEl);
    if (nombre.length < 2) return falla("Escribe tu nombre.", $("#ag-nombre"));
    if (!/^3\d{9}$/.test(numero)) return falla("Escribe un celular colombiano de 10 dígitos, por ejemplo 300 123 4567.", tel);
    if (!$("#ag-ok").checked) return falla("Acepta el uso de tus datos para confirmar la cita.", $("#ag-ok"));

    const msg = [
      `Hola, soy ${nombre}. Quiero agendar una cita en AM Skin Health.`,
      ``,
      `Servicio: ${sel.value}`,
      `Fecha: ${textoCita()}`,
      `Mi WhatsApp: +57 ${numero.replace(/(\d{3})(\d{3})(\d{4})/, "$1 $2 $3")}`,
      ``,
      `Quedo pendiente de la confirmación y la dirección.`
    ].join("\n");
    const url = `${waBase}?text=${encodeURIComponent(msg)}`;

    $("#done-text").textContent = `Pediste ${sel.value} para el ${textoCita()}. Cuando confirme tu cita te escribo al +57 ${numero.replace(/(\d{3})(\d{3})(\d{4})/, "$1 $2 $3")} con la dirección.`;
    $("#done-wa").href = url;
    $("#agenda-body").hidden = true;
    const done = $("#agenda-done"); done.hidden = false; done.focus();
    window.open(url, "_blank", "noopener");
  });
  function falla(texto, el) { err.textContent = texto; el?.focus?.(); return false; }

  /* ---------- Abrir y cerrar la agenda ---------- */
  const dlg = $("#agenda");
  function abrir(e) {
    $("#agenda-body").hidden = false; $("#agenda-done").hidden = true;
    const pedido = e?.currentTarget?.dataset?.servicio;
    if (pedido) { sel.value = pedido; resumen(); }
    pintarMes();
    dlg.showModal();
    document.documentElement.style.overflow = "hidden";
    bar?.classList.add("is-hidden");
  }
  dlg.addEventListener("close", () => { document.documentElement.style.overflow = ""; bar?.classList.toggle("is-hidden", heroVisible); });
  dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
  $$("[data-agendar]").forEach(b => b.addEventListener("click", abrir));
  if (location.hash === "#agendar") abrir();
})();
