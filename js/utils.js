/**
 * Utility Functions - Funciones auxiliares para la invitación digital
 * No tiene dependencias externas
 */

/**
 * Formatea un número con ceros a la izquierda
 * @param {number} num - Número a formatear
 * @param {number} digits - Cantidad de dígitos deseada
 * @returns {string} Número formateado con ceros a la izquierda
 */
export function padNumber(num, digits = 2) {
  return String(num).padStart(digits, '0');
}

/**
 * Copia texto al portapapeles
 * @param {string} text - Texto a copiar
 * @returns {Promise<boolean>} True si tuvo éxito, false si falló
 */
export async function copyToClipboard(text) {
  try {
    // Usar la API moderna si está disponible
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }

    // Fallback para navegadores más antiguos
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();

    const success = document.execCommand('copy');
    document.body.removeChild(textArea);
    return success;
  } catch (err) {
    console.error('Error al copiar al portapapeles:', err);
    return false;
  }
}

/**
 * Configura lazy loading para imágenes usando IntersectionObserver
 * @param {string} selector - Selector de las imágenes a lazy load
 */
export function lazyLoadImages(selector = 'img[loading="lazy"]') {
  // Verificar si IntersectionObserver está disponible
  if (!('IntersectionObserver' in window)) {
    return;
  }

  const imageObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;

        // Si la imagen tiene data-src, usarla como fuente
        if (img.dataset.src) {
          img.src = img.dataset.src;
          delete img.dataset.src;
        }

        // Dejar de observar esta imagen
        observer.unobserve(img);
      }
    });
  }, {
    rootMargin: '50px 0px',
    threshold: 0.01
  });

  // Observar todas las imágenes que coincidan con el selector
  document.querySelectorAll(selector).forEach(img => {
    // Solo observar imágenes que no estén ya cargadas o que tengan data-src
    if (img.dataset.src || !img.complete) {
      imageObserver.observe(img);
    }
  });
}

/**
 * Scroll suave a una sección de la página
 * @param {string|HTMLElement} target - Selector CSS o elemento destino
 * @param {number} offset - Offset adicional en pixels (para headers fixed)
 */
export function smoothScrollTo(target, offset = 0) {
  const element = typeof target === 'string' ? document.querySelector(target) : target;

  if (!element) {
    console.warn('smoothScrollTo: elemento no encontrado:', target);
    return;
  }

  const elementPosition = element.getBoundingClientRect().top;
  const offsetPosition = elementPosition + window.pageYOffset - offset;

  window.scrollTo({
    top: offsetPosition,
    behavior: 'smooth'
  });
}

/**
 * Formatea una fecha ISO a formato legible en español
 * @param {string} isoDate - Fecha en formato ISO (YYYY-MM-DDTHH:mm:ss)
 * @returns {string} Fecha formateada (ej: "Domingo 15 de Junio de 2026")
 */
export function formatDateSpanish(isoDate) {
  const date = new Date(isoDate);

  const dias = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const meses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

  const diaSemana = dias[date.getDate()];
  const dia = date.getDate();
  const mes = meses[date.getMonth()];
  const anio = date.getFullYear();

  return `${diaSemana} ${dia} de ${mes} de ${anio}`;
}

/**
 * Formatea una hora en formato 24h a 12h con AM/PM
 * @param {string} time - Hora en formato HH:mm
 * @returns {string} Hora formateada (ej: "8:00 PM")
 */
export function formatTime12h(time) {
  const [hours, minutes] = time.split(':').map(Number);
  const period = hours >= 12 ? 'PM' : 'AM';
  const hours12 = hours % 12 || 12;

  return `${hours12}:${padNumber(minutes)} ${period}`;
}

/**
 * Formatea un número como moneda en pesos argentinos
 * @param {number} amount - Cantidad a formatear
 * @returns {string} Cantidad formateada (ej: "$15.000")
 */
export function formatCurrency(amount) {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
}

/**
 * Detecta si el dispositivo es táctily
 * @returns {boolean} True si es dispositivo táctily
 */
export function isTouchDevice() {
  return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
}

/**
 * Muestra un mensaje toast temporal
 * @param {string} message - Mensaje a mostrar
 * @param {number} duration - Duración en milisegundos
 */
export function showToast(message, duration = 2000) {
  // Eliminar toast existente si hay
  const existingToast = document.querySelector('.toast-message');
  if (existingToast) {
    existingToast.remove();
  }

  // Crear nuevo toast
  const toast = document.createElement('div');
  toast.className = 'toast-message';
  toast.textContent = message;

  // Estilos inline para el toast
  Object.assign(toast.style, {
    position: 'fixed',
    bottom: '20px',
    left: '50%',
    transform: 'translateX(-50%)',
    backgroundColor: 'var(--color-text-primary, #333)',
    color: 'var(--color-text-inverse, #fff)',
    padding: '12px 24px',
    borderRadius: '8px',
    fontSize: '14px',
    fontFamily: 'var(--font-body, sans-serif)',
    zIndex: '9999',
    opacity: '0',
    transition: 'opacity 0.3s ease'
  });

  document.body.appendChild(toast);

  // Mostrar toast
  requestAnimationFrame(() => {
    toast.style.opacity = '1';
  });

  // Ocultar y eliminar después de la duración
  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, duration);
}

/**
 * Debounce - Limita la frecuencia de ejecución de una función
 * @param {Function} func - Función a debounce
 * @param {number} wait - Ms de espera entre ejecuciones
 * @returns {Function} Función con debounce aplicado
 */
export function debounce(func, wait = 250) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Verifica si el usuario prefiere reduced motion
 * @returns {boolean} True si prefiere motion reducido
 */
export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}