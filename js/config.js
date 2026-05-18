/**
 * Configuración de la invitación digital XV años
 * Todos los campos editables están aquí para fácil personalización
 */

const config = {
  // ============================================
  // DATOS PRINCIPALES
  // ============================================
  festejante: {
    nombre: "Nombre de la festejante",
    fotoHero: "img/hero.jpg", // Imagen principal (recomendado 800x1200px)
    fotoGaleria: [
      "img/galeria-1.jpg",
      "img/galeria-2.jpg",
      "img/galeria-3.jpg",
      "img/galeria-4.jpg"
    ]
  },

  // ============================================
  // FECHA Y HORA
  // ============================================
  evento: {
    fecha: "2026-06-15T20:00:00", // Formato ISO
    fechaFormateada: "Domingo 15 de Junio de 2026",
    hora: "20:00",
    horaFormateada: "20:00 hs",
    duracion: "6 horas" // opcional
  },

  // ============================================
  // UBICACIÓN
  // ============================================
  direccion: {
    texto: "Av. Ejemplo 1234, Buenos Aires",
    salon: "Salón de Eventos Ejemplo",
    googleMapsUrl: "https://maps.google.com/?q=Av.+Ejemplo+1234+Buenos+Aires"
  },

  // ============================================
  // MENSAJE DE INVITACIÓN
  // ============================================
  mensaje: {
    principal: "Quiero que seas parte de una noche unforgettable",
    secundario: "Será un honor celebrar contigo esta noche mágica"
  },

  // ============================================
  // DRESS CODE
  // ============================================
  dressCode: {
    principal: "Formal",
    descripcion: "Traje de gala - No jeans ni sandals"
  },

  // ============================================
  // INFORMACIÓN DE PRECIOS (Opcional)
  // ============================================
  precios: {
    adulto: 15000, // sin símbolo
    nino: 5000,
    menorEdadGratis: 5, // años hasta los cuales no pagan
    incluir: true // true para mostrar sección, false para omitir
  },

  // ============================================
  // MESA DE REGALOS
  // ============================================
  mesaRegalos: {
    // Opción 1: Tienda online
    tienda: "Falabella",
    url: "https://falabella.com.ar",

    // Opción 2: Datos bancarios (descomentar si no hay tienda)
    /*
    banco: "Banco Nación",
    CBU: "1234567890123456789012",
    alias: "misfotos.xv",
    titular: "Nombre del titular"
    */
  },

  // ============================================
  // ITINERARIO
  // ============================================
  itinerario: [
    { hora: "20:00", actividad: "Recepción", ubicacion: "Entrada principal" },
    { hora: "21:00", actividad: "Cena", ubicacion: "Salón principal" },
    { hora: "22:30", actividad: "Pastel", ubicacion: "Salón principal" },
    { hora: "23:00", actividad: "Baile", ubicacion: "Salón principal" }
  ],

  // ============================================
  // REDES SOCIALES
  // ============================================
  redes: {
    hashtag: "#XVNombre",
    playlistUrl: "https://open.spotify.com/playlist/...", // o link a Google Forms
    instagram: "https://instagram.com/username"
  },

  // ============================================
  // FORMULARIO DE CONFIRMACIÓN
  // ============================================
  confirmacion: {
    linkFormulario: "https://forms.google.com/...",
    fechaLimite: "2026-06-01",
    mostrarFechaLimite: true
  },

  // ============================================
  // MULTIMEDIA
  // ============================================
  multimedia: {
    cancion: "audio/invitacion.mp3", // archivo de música
    imagenShare: "img/share.jpg" // imagen para WhatsApp (1200x630px)
  },

  // ============================================
  // APARIENCIA
  // ============================================
  apariencia: {
    // Paletas: classic-gold, modern-minimal, romantic-blush, navy-night
    paleta: "navy-night",
  }
};

// Exportar para uso en otros archivos
if (typeof module !== 'undefined' && module.exports) {
  module.exports = config;
}