# AM Skin Health · Landing

Sitio estático (HTML, CSS y JS sin compilación) para cosmetóloga cosmiatra y lashista en Tunja. Se publica tal cual en Netlify (`netlify.toml` ya incluido).

## Qué editar antes de publicar

Todo está en `config.js`:

- `whatsapp`: número real del negocio con indicativo 57 (hoy es un número de ejemplo).
- `tiktok`: perfil real de TikTok.
- `bloques`, `diasCerrados`, `fechasCerradas` (festivos 2027 ya cargados) y `ocupados` para bloquear horarios ya tomados.

Los precios y descripciones están en `index.html`, en las listas de "Faciales y cosmiatría" y "Pestañas y cejas". El selector de la agenda se arma solo a partir de esas listas.

## Cómo funciona la agenda

- Solo aparece al tocar "Agendar cita" (es un diálogo, no una sección del scroll).
- Lunes a sábado, bloques de 2 horas: 8–10, 10–12, 2–4 y 4–6.
- La clienta elige servicio, día, bloque, nombre y WhatsApp. Al enviar se abre WhatsApp con el mensaje listo hacia el número del negocio. La dirección no se publica: se envía por WhatsApp al confirmar.
- No guarda datos en ningún servidor. Para bloquear horarios ocupados se usa `ocupados` en `config.js`. Si más adelante se quiere disponibilidad automática, se puede conectar a Google Calendar o a una base de datos.

## Pendientes de material

- Foto real de la profesional en cabina (sección "Primero entiendo tu piel").
- Número de WhatsApp, usuario de TikTok y precios definitivos.

## Movimiento

`motion.js` usa GSAP + ScrollTrigger + SplitText (en `vendor/`). La pieza protagonista es el ojo que se dibuja en el hero; el resto es sutil. Todo se apaga con `prefers-reduced-motion`.
