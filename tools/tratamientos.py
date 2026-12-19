"""Genera la sección de tratamientos de index.html a partir de estos datos.
Uso: python3 tools/tratamientos.py  (reemplaza el bloque entre los marcadores)."""
import html, pathlib, re

T = {
 "limpieza": dict(n="Limpieza facial profunda", d="90 min", p="$95.000", pk="$340.000",
   rec="Piel grasa o mixta, poros abiertos, puntos negros o piel que se siente congestionada.",
   inc="Desmaquillado, limpieza, exfoliación, vapor, extracción, alta frecuencia, mascarilla, sérum y protector solar.",
   res="Piel limpia, desinflamada y con los poros más cerrados. Ideal repetir cada 4 a 6 semanas."),
 "acne": dict(n="Control de acné", d="90 min", p="$110.000", pk="$390.000",
   rec="Acné activo leve o moderado, brotes frecuentes y exceso de grasa.",
   inc="Limpieza, extracción cuidadosa, alta frecuencia, activos seborreguladores y calmantes, mascarilla y protector solar.",
   res="Menos inflamación y brotes con el paso de las sesiones. Se acompaña de una rutina sencilla en casa."),
 "peeling-marcas": dict(n="Peeling suave para marcas", d="60 min", p="$130.000", pk="$460.000",
   rec="Marcas rojas u oscuras que dejó el acné y textura irregular.",
   inc="Valoración, preparación de la piel, peeling químico según tu tolerancia, mascarilla calmante y protector solar.",
   res="Marcas más claras y textura más pareja. Requiere protector solar estricto entre sesiones."),
 "peeling": dict(n="Peeling despigmentante", d="60 min", p="$130.000", pk="$460.000",
   rec="Manchas por sol, melasma leve o tono disparejo.",
   inc="Limpieza, peeling con activos despigmentantes, mascarilla calmante y protector solar.",
   res="Tono más uniforme de forma gradual. Se trabaja por protocolo y con valoración previa."),
 "dermapen-manchas": dict(n="Microagujas con despigmentantes", d="90 min", p="$180.000", pk="$640.000",
   rec="Manchas persistentes, marcas de acné y piel opaca.",
   inc="Limpieza, anestésico tópico, microagujas (dermapen) con agujas estériles, activos despigmentantes, mascarilla y protector solar.",
   res="Mejor absorción de los activos, manchas más claras y piel más luminosa."),
 "vitc": dict(n="Facial luminosidad con vitamina C", d="75 min", p="$120.000", pk="$430.000",
   rec="Piel apagada, grisácea o con manchas superficiales.",
   inc="Limpieza, exfoliación, ampolla de vitamina C con aparatología, mascarilla, sérum y protector solar.",
   res="Piel más luminosa y con tono más parejo desde la primera sesión."),
 "rf": dict(n="Antiedad con radiofrecuencia", d="90 min", p="$160.000", pk="$570.000",
   rec="Flacidez leve, líneas de expresión y pérdida de firmeza en rostro y cuello.",
   inc="Limpieza, exfoliación, radiofrecuencia facial, activos reafirmantes, masaje, mascarilla y protector solar.",
   res="Piel más firme y con mejor textura. Los cambios se notan de forma progresiva."),
 "dermapen": dict(n="Microagujas (dermapen)", d="90 min", p="$180.000", pk="$640.000",
   rec="Líneas finas, poros abiertos, cicatrices leves y textura irregular.",
   inc="Limpieza, anestésico tópico, microagujas con agujas estériles, sérum regenerador, mascarilla y protector solar.",
   res="Estimula colágeno: piel más lisa, firme y luminosa con las sesiones."),
 "hidra": dict(n="Hidratación profunda", d="90 min", p="$140.000", pk="$500.000",
   rec="Piel seca, deshidratada, tirante o sensible.",
   inc="Limpieza, hidrodermoabrasión, ácido hialurónico con aparatología, mascarilla, sérum, crema y protector solar.",
   res="Piel jugosa, suave y descansada desde la primera sesión."),
 "masaje": dict(n="Limpieza + masaje relajante", d="2 h", p="$120.000", pk="$430.000",
   rec="Cuando necesitas cuidar tu piel y además descansar.",
   inc="Limpieza facial completa, masaje de rostro, cuello y hombros, mascarilla según tu piel y protector solar.",
   res="Piel limpia y tú relajada. Es el que más regalan para cumpleaños."),
 "lifting": dict(n="Lifting de pestañas con tinte", d="60 min", p="$70.000", pk=None,
   rec="Pestañas rectas o hacia abajo que quieres ver más largas sin extensiones.",
   inc="Limpieza, curvado con moldes de silicona, fijación, tinte y nutrición de la pestaña.",
   res="Pestañas curvas y oscuras por 6 a 8 semanas."),
 "clasicas": dict(n="Extensiones clásicas", d="2 h", p="$110.000", pk=None,
   rec="Primera vez con extensiones o si buscas un efecto natural.",
   inc="Diseño según la forma de tu ojo, una extensión por pestaña, sellado y guía de cuidado.",
   res="Como si usaras pestañina, todos los días. Retoque a las 2 o 3 semanas."),
 "hibridas": dict(n="Extensiones híbridas", d="2 h", p="$125.000", pk=None,
   rec="Quieres más densidad sin perder naturalidad.",
   inc="Diseño, mezcla de clásicas y abanicos ligeros hechos a mano, sellado y guía de cuidado.",
   res="Mirada más llena y con textura."),
 "volumen": dict(n="Extensiones de volumen", d="2 h", p="$140.000", pk=None,
   rec="Pestañas naturales escasas o si te gusta una mirada intensa.",
   inc="Diseño, abanicos ligeros hechos a mano, sellado y guía de cuidado.",
   res="Mirada intensa y pareja, sin peso para tu pestaña."),
 "laminado": dict(n="Laminado de cejas con diseño", d="60 min", p="$65.000", pk=None,
   rec="Cejas despeinadas, con huecos o que quieres ver más pobladas.",
   inc="Diseño con pinza, laminado, fijación, tinte opcional y nutrición.",
   res="Cejas peinadas y definidas por 4 a 6 semanas."),
 "retoque": dict(n="Retoque de extensiones", d="75 min", p="$65.000", pk=None,
   rec="Hasta 3 semanas después de la aplicación y con al menos 50 % del set.",
   inc="Limpieza, retiro de extensiones crecidas y relleno.",
   res="Tu set como el primer día."),
}

C = [
 dict(id="acne", tab="Acné y poros", color="#5C6A4C", tone="dark", img="img/limpieza.webp", alt="Limpieza facial en cabina",
   h="Una piel con acné necesita constancia, no castigo.",
   p="Trabajamos por sesiones: limpiamos, desinflamamos y regulamos la grasa sin resecar. Entre cita y cita te explico qué usar en casa.",
   t=["limpieza","acne","peeling-marcas"]),
 dict(id="manchas", tab="Manchas", color="#8A4E3F", tone="dark", img="img/brocha-2.webp", alt="Aplicación de mascarilla con brocha",
   h="Las manchas se tratan con paciencia y protector solar.",
   p="Primero vemos de dónde vienen: sol, acné o cambios hormonales. Según eso elegimos peeling, microagujas o activos despigmentantes.",
   t=["peeling","dermapen-manchas","vitc"]),
 dict(id="firmeza", tab="Firmeza y líneas", color="#C9B394", tone="light", img="img/manos.webp", alt="Masaje facial con las manos",
   h="Firmeza y líneas finas, sin cambiar tus facciones.",
   p="Estimulamos colágeno con radiofrecuencia y microagujas. Los cambios son graduales y se notan en la textura y en la firmeza.",
   t=["rf","dermapen","hidra"]),
 dict(id="luz", tab="Piel apagada", color="#B4C2AC", tone="light", img="img/mascarilla.webp", alt="Mascarilla facial y masaje",
   h="Para la piel cansada, opaca o tirante.",
   p="Hidratación profunda, masaje y una mascarilla elegida para tu tipo de piel. Sales con la piel descansada, y tú también.",
   t=["hidra","masaje","vitc"]),
 dict(id="mirada", tab="Pestañas y cejas", color="#1E3530", tone="dark", img=None, alt="",
   h="Pestañas que se ven tuyas, solo que mejor.",
   p="Diseño cada set según la forma de tu ojo y el estado de tu pestaña natural, para que el resultado se vea bien y tu pestaña siga sana.",
   t=["lifting","clasicas","hibridas","volumen","laminado","retoque"]),
]

e = html.escape
out = []
out.append('<div class="concern-tabs" role="tablist" aria-label="¿Qué te gustaría mejorar?">')
for i, c in enumerate(C):
    sel = "true" if i == 0 else "false"
    out.append(f'  <button class="concern-tab" role="tab" id="tab-{c["id"]}" aria-controls="panel-{c["id"]}" aria-selected="{sel}" tabindex="{0 if i==0 else -1}" data-color="{c["color"]}" data-tone="{c["tone"]}">{e(c["tab"])}</button>')
out.append('</div>')
for i, c in enumerate(C):
    hidden = "" if i == 0 else " hidden"
    out.append(f'<div class="concern-panel" role="tabpanel" id="panel-{c["id"]}" aria-labelledby="tab-{c["id"]}"{hidden}>')
    out.append('  <div class="cp-intro">')
    if c["img"]:
        out.append(f'    <figure class="cp-photo"><img src="{c["img"]}" alt="{e(c["alt"])}" loading="lazy" decoding="async" width="600" height="750"></figure>')
    else:
        out.append('    <figure class="cp-photo cp-photo-eye" aria-hidden="true"><svg viewBox="0 0 400 360" fill="none"><path class="brow" d="M86 128C140 92 236 84 318 112C326 115 330 121 326 124C246 104 150 108 92 136C84 139 80 132 86 128Z"/><path class="lid" d="M70 200Q200 262 330 200"/><path class="crease" d="M98 176Q200 214 306 172"/><path class="lash" d="M101.2 213.1Q96.5 230.6 83.6 238.8M114.2 217.5Q110.0 237.5 97.0 248.7M127.2 221.3Q124.0 243.9 111.4 258.2M140.2 224.4Q138.6 249.5 126.9 266.8M153.2 227.0Q153.7 254.2 143.5 274.2M166.2 228.9Q157.4 256.4 161.0 280.1M179.2 230.2Q173.2 259.8 179.2 284.1M192.2 230.9Q189.4 261.8 197.9 286.0M205.2 231.0Q205.6 262.3 216.7 285.8M218.2 230.4Q221.8 261.4 235.1 283.4M231.2 229.2Q239.8 264.0 256.9 288.1M244.2 227.4Q255.7 260.1 274.6 281.4M257.2 225.0Q271.0 254.9 291.1 273.2M270.2 222.0Q285.5 248.8 306.3 263.7M283.2 218.3Q299.4 241.9 320.2 253.3M296.2 214.0Q312.7 234.4 332.9 242.5M309.2 209.1Q325.5 226.5 344.7 231.5"/></svg></figure>')
    out.append(f'    <h3 class="cp-title">{e(c["h"])}</h3>')
    out.append(f'    <p class="cp-text">{e(c["p"])}</p>')
    out.append('  </div>')
    out.append('  <ul class="cp-list">')
    for k in c["t"]:
        t = T[k]
        pk = f'<p><strong>Paquete de 4 sesiones:</strong> {t["pk"]}</p>' if t["pk"] else ''
        out.append(f'''    <li class="tr">
      <div class="tr-main"><h4>{e(t["n"])}</h4><span class="tr-time">{t["d"]}</span></div>
      <span class="tr-price">{t["p"]}</span>
      <button class="tr-more" type="button" aria-expanded="false" aria-controls="det-{c["id"]}-{k}">Detalle</button>
      <div class="tr-detail" id="det-{c["id"]}-{k}" hidden>
        <dl>
          <dt>Recomendado para</dt><dd>{e(t["rec"])}</dd>
          <dt>Incluye</dt><dd>{e(t["inc"])}</dd>
          <dt>Resultado</dt><dd>{e(t["res"])}</dd>
        </dl>
        {pk}
        <button class="btn btn-solid btn-sm" type="button" data-agendar data-servicio="{e(t["n"])}">Agendar este tratamiento</button>
      </div>
    </li>''')
    out.append('  </ul>')
    out.append('</div>')

block = "\n".join(out)
p = pathlib.Path(__file__).resolve().parent.parent / "index.html"
s = p.read_text()
s = re.sub(r"(<!-- TRATAMIENTOS:INICIO -->).*?(<!-- TRATAMIENTOS:FIN -->)", lambda m: m.group(1) + "\n" + block + "\n    " + m.group(2), s, flags=re.S)
p.write_text(s)
print("ok", len(block))
