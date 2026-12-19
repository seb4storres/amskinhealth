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

  /* ---------- Servicios en el selector (se leen de las listas de precios) ---------- */
  const sel = $("#ag-servicio");
  $$(".menu").forEach(menu => {
    const group = document.createElement("optgroup");
    group.label = $("h2", menu).textContent;
    $$(".price-row", menu).forEach(row => {
      const name = $("h3", row).textContent.trim();
      const price = $(".pr-price", row).textContent.trim();
      const o = document.createElement("option");
      o.value = name; o.textContent = `${name} · ${price}`;
      o.dataset.price = price;
      group.append(o);
    });
    sel.append(group);
  });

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
  function abrir() {
    $("#agenda-body").hidden = false; $("#agenda-done").hidden = true;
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
