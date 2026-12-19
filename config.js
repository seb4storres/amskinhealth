/* Datos del negocio: se editan aquí, sin tocar el resto del código. */
window.AM_CONFIG = {
  // Número de WhatsApp del negocio con indicativo 57, sin espacios ni "+".
  // REEMPLAZAR por el número real antes de publicar.
  whatsapp: "573000000000",

  instagram: "https://www.instagram.com/amskinhealth_",
  // REEMPLAZAR por el perfil real de TikTok.
  tiktok: "https://www.tiktok.com/@amskinhealth_",

  // Bloques de 2 horas que se ofrecen de lunes a sábado (hora de Colombia).
  bloques: [
    { inicio: "08:00", fin: "10:00" },
    { inicio: "10:00", fin: "12:00" },
    { inicio: "14:00", fin: "16:00" },
    { inicio: "16:00", fin: "18:00" }
  ],

  // Días de la semana sin atención (0 = domingo, 6 = sábado).
  diasCerrados: [0],

  // Cuántos días hacia adelante se puede agendar.
  diasAdelante: 60,

  // Horas mínimas de anticipación para pedir un bloque del mismo día.
  anticipacionHoras: 2,

  // Días completos cerrados (festivos, vacaciones). Formato AAAA-MM-DD.
  fechasCerradas: [
    "2026-12-25", "2027-01-01", "2027-01-11", "2027-03-22",
    "2027-03-25", "2027-03-26", "2027-05-01", "2027-05-10",
    "2027-05-31", "2027-06-07", "2027-07-05",
    "2027-07-20", "2027-08-07", "2027-08-16", "2027-10-18",
    "2027-11-01", "2027-11-15", "2027-12-08", "2027-12-25"
  ],

  // Bloques ya ocupados: fecha -> horas de inicio ocupadas.
  // Ejemplo: "2027-01-15": ["08:00", "14:00"]
  ocupados: {}
};
