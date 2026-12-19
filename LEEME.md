# AM Skin Health · Landing

Sitio estático (HTML, CSS y JS sin compilación) para cosmetóloga cosmiatra y lashista en Tunja. Se publica tal cual en Netlify (`netlify.toml` ya incluido).

## Qué editar antes de publicar

Todo está en `config.js`:

- `whatsapp`: número real del negocio con indicativo 57 (hoy es un número de ejemplo).
- `tiktok`: perfil real de TikTok.
- `bloques`, `diasCerrados`, `fechasCerradas` (festivos 2027 ya cargados) y `ocupados` para bloquear horarios ya tomados.

Los tratamientos (precios, duración, detalle y paquetes) están en `tools/tratamientos.py`. Después de editarlos se corre `python3 tools/tratamientos.py` y se regenera la sección en `index.html`. El selector de la agenda se arma solo a partir de esa sección.

## Cómo funciona la agenda

- Solo aparece al tocar "Agendar cita" (es un diálogo, no una sección del scroll).
- Lunes a sábado, bloques de 2 horas: 8–10, 10–12, 2–4 y 4–6.
- La clienta elige servicio, día, bloque, nombre y WhatsApp. Al enviar se abre WhatsApp con el mensaje listo hacia el número del negocio. La dirección no se publica: se envía por WhatsApp al confirmar.
- No guarda datos en ningún servidor. Para bloquear horarios ocupados se usa `ocupados` en `config.js`. Si más adelante se quiere disponibilidad automática, se puede conectar a Google Calendar o a una base de datos.

## Pendientes de material

- Las fotos y la secuencia de la sesión salen de las publicaciones de Instagram de Ana (@amskinhealth_). Conviene reemplazarlas por los originales en alta resolución, sobre todo `img/limpieza.webp`, que viene de un reel en baja calidad.
- Número de WhatsApp, usuario de TikTok y precios definitivos.

## Movimiento

La pieza protagonista es "Una sesión, de cerca": 109 cuadros del reel de Ana (`seq/`, 1,9 MB, se cargan solo al acercarse a la sección) que avanzan con el scroll en un canvas. En celular usa la mitad de los cuadros. `motion.js` (GSAP + ScrollTrigger + SplitText, en `vendor/`) solo anima la entrada del hero y la foto de la cabina. Todo se apaga con `prefers-reduced-motion`.
