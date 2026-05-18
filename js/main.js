/**
 * Main JavaScript - Lógica principal de la invitación digital XV
 * Inicializa countdown, carrusel, audio, animaciones y contenido dinámico
 */

import {
  padNumber,
  copyToClipboard,
  lazyLoadImages,
  smoothScrollTo,
  formatDateSpanish,
  formatCurrency,
  isTouchDevice,
  showToast,
  debounce,
  prefersReducedMotion
} from './utils.js';

/**
 * ============================================
 * ESTADO GLOBAL
 * ============================================
 */
const state = {
  audioPlaying: false,
  audioInitialized: false,
  currentSlide: 0,
  totalSlides: 0,
  countdownInterval: null,
  heroVisible: true
};

/**
 * ============================================
 * INICIALIZACIÓN PRINCIPAL
 * ============================================
 */
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  populateContent();
  initCountdown();
  initCarousel();
  initAudio();
  initScrollAnimations();
  initCopyActions();
  initParallax();

  console.log('Invitación digital XV - Inicializada');
});

/**
 * ============================================
 * TEMA / COLOR PALETTE
 * ============================================
 */
function initTheme() {
  const theme = config.apariencia?.paleta || 'classic-gold';
  document.body.className = `theme-${theme}`;
}

/**
 * ============================================
 * CONTENIDO DINÁMICO DESDE CONFIG
 * ============================================
 */
function populateContent() {
  // Hero section
  updateTextContent('.hero__title', config.festejante?.nombre);
  updateTextContent('.hero__date', config.evento?.fechaFormateada);

  // Mensaje section
  updateTextContent('.message__text', config.mensaje?.principal);
  updateTextContent('.message__subtext', config.mensaje?.secundario);

  // Cuando section
  updateTextContent('.when__date', config.evento?.fechaFormateada);
  updateTextContent('.when__time', config.evento?.horaFormateada || `${config.evento?.hora} hs`);

  // Donde section
  updateTextContent('.where__salon', config.direccion?.salon);
  updateTextContent('.where__address', config.direccion?.texto);

  const mapsLink = document.querySelector('.where__btn');
  if (mapsLink && config.direccion?.googleMapsUrl) {
    mapsLink.href = config.direccion.googleMapsUrl;
  }

  // Dress code
  updateTextContent('.dresscode__text', config.dressCode?.principal);
  updateTextContent('.dresscode__desc', config.dressCode?.descripcion);

  // Itinerario
  populateItinerary();

  // Mesa de regalos
  updateTextContent('.gifts__store', config.mesaRegalos?.tienda);
  const giftsLink = document.querySelector('.gifts__btn');
  if (giftsLink && config.mesaRegalos?.url) {
    giftsLink.href = config.mesaRegalos.url;
  }

  // Hashtag
  updateTextContent('.hashtag__tag', config.redes?.hashtag);

  // Playlist
  const playlistBtn = document.querySelector('.playlist__btn');
  if (playlistBtn && config.redes?.playlistUrl) {
    playlistBtn.href = config.redes.playlistUrl;
  }

  // Info/Pricing
  populatePricing();

  // RSVP
  updateTextContent('.rsvp__text', config.confirmacion?.mostrarFechaLimite
    ? `Por favor, confirma tu asistencia antes del ${formatDateSpanish(config.confirmacion.fechaLimite)}`
    : 'Por favor, confirma tu asistencia');

  const rsvpLink = document.querySelector('.rsvp__btn');
  if (rsvpLink && config.confirmacion?.linkFormulario) {
    rsvpLink.href = config.confirmacion.linkFormulario;
  }

  // Footer
  updateTextContent('.footer__text', `${config.festejante?.nombre} - ${config.evento?.fechaFormateada}`);

  // Audio
  const audioPlayer = document.getElementById('audio-player');
  if (audioPlayer && config.multimedia?.cancion) {
    audioPlayer.src = config.multimedia.cancion;
  }

  // Open Graph
  updateMetaContent('og:title', `Mis 15 Años - ${config.festejante?.nombre}`);
  updateMetaContent('og:description', '¡Te invito a celebrar mi gran noche!');
}

/**
 * Actualiza el contenido de texto de un elemento
 */
function updateTextContent(selector, value) {
  const element = document.querySelector(selector);
  if (element && value) {
    element.textContent = value;
  }
}

/**
 * Actualiza meta tags de Open Graph
 */
function updateMetaContent(property, content) {
  const meta = document.querySelector(`meta[property="${property}"]`);
  if (meta) {
    meta.setAttribute('content', content);
  }
}

/**
 * Popula el itinerario dinámicamente
 */
function populateItinerary() {
  const timeline = document.querySelector('.itinerary__timeline');
  if (!timeline || !config.itinerario) return;

  const items = config.itinerario.map((item, index) => `
    <div class="itinerary__item">
      <span class="itinerary__time">${item.hora}</span>
      <div class="itinerary__dot"></div>
      <div class="itinerary__details">
        <p class="itinerary__activity">${item.actividad}</p>
        ${item.ubicacion ? `<p class="itinerary__location">${item.ubicacion}</p>` : ''}
      </div>
    </div>
  `).join('');

  timeline.innerHTML = items;
}

/**
 * Popula la tabla de precios dinámicamente
 */
function populatePricing() {
  if (!config.precios?.incluir) {
    const infoSection = document.querySelector('.info');
    if (infoSection) {
      infoSection.style.display = 'none';
    }
    return;
  }

  const adultoCell = document.querySelector('[data-price="adulto"]');
  const ninoCell = document.querySelector('[data-price="nino"]');

  if (adultoCell && config.precios.adulto) {
    adultoCell.textContent = formatCurrency(config.precios.adulto);
  }

  if (ninoCell && config.precios.nino) {
    ninoCell.textContent = formatCurrency(config.precios.nino);
  }
}

/**
 * ============================================
 * COUNTDOWN TIMER
 * ============================================
 */
function initCountdown() {
  const eventDate = config.evento?.fecha;
  if (!eventDate) return;

  const daysEl = document.getElementById('days');
  const hoursEl = document.getElementById('hours');
  const minutesEl = document.getElementById('minutes');
  const secondsEl = document.getElementById('seconds');

  if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

  // Función para actualizar el countdown
  function updateCountdown() {
    const now = new Date().getTime();
    const eventTime = new Date(eventDate).getTime();
    const distance = eventTime - now;

    if (distance < 0) {
      // El evento ya pasó
      clearInterval(state.countdownInterval);
      daysEl.textContent = '00';
      hoursEl.textContent = '00';
      minutesEl.textContent = '00';
      secondsEl.textContent = '00';

      // Mostrar mensaje de evento comenzado
      const timerContainer = document.querySelector('.countdown__timer');
      if (timerContainer) {
        timerContainer.innerHTML = '<p class="countdown__message">¡La fiesta comenzó!</p>';
      }
      return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    daysEl.textContent = padNumber(days);
    hoursEl.textContent = padNumber(hours);
    minutesEl.textContent = padNumber(minutes);
    secondsEl.textContent = padNumber(seconds);
  }

  // Actualizar inmediatamente y luego cada segundo
  updateCountdown();
  state.countdownInterval = setInterval(updateCountdown, 1000);
}

/**
 * ============================================
 * CAROUSEL / GALERÍA
 * ============================================
 */
function initCarousel() {
  const track = document.getElementById('gallery-track');
  if (!track) return;

  const slides = track.querySelectorAll('.gallery__slide');
  state.totalSlides = slides.length;

  if (state.totalSlides === 0) return;

  // Botones de navegación
  const prevBtn = document.querySelector('.gallery__arrow--prev');
  const nextBtn = document.querySelector('.gallery__arrow--next');

  if (prevBtn) {
    prevBtn.addEventListener('click', () => navigateSlide(-1));
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => navigateSlide(1));
  }

  // Dots navigation
  const dots = document.querySelectorAll('.gallery__dot');
  dots.forEach((dot, index) => {
    dot.addEventListener('click', () => goToSlide(index));
  });

  // Touch/swipe support
  initTouchSwipe(track);

  // Keyboard navigation
  track.setAttribute('tabindex', '0');
  track.addEventListener('keydown', handleCarouselKeyboard);
}

function navigateSlide(direction) {
  state.currentSlide += direction;

  // Wrapping
  if (state.currentSlide < 0) {
    state.currentSlide = state.totalSlides - 1;
  } else if (state.currentSlide >= state.totalSlides) {
    state.currentSlide = 0;
  }

  updateCarousel();
}

function goToSlide(index) {
  state.currentSlide = index;
  updateCarousel();
}

function updateCarousel() {
  const track = document.getElementById('gallery-track');
  if (!track) return;

  // Mover el track
  const translateX = -state.currentSlide * 100;
  track.style.transform = `translateX(${translateX}%)`;

  // Actualizar dots
  const dots = document.querySelectorAll('.gallery__dot');
  dots.forEach((dot, index) => {
    if (index === state.currentSlide) {
      dot.classList.add('gallery__dot--active');
      dot.setAttribute('aria-selected', 'true');
    } else {
      dot.classList.remove('gallery__dot--active');
      dot.setAttribute('aria-selected', 'false');
    }
  });
}

function initTouchSwipe(track) {
  let touchStartX = 0;
  let touchEndX = 0;
  const minSwipeDistance = 50;

  track.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  track.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipe();
  }, { passive: true });

  function handleSwipe() {
    const swipeDistance = touchEndX - touchStartX;

    if (Math.abs(swipeDistance) > minSwipeDistance) {
      if (swipeDistance > 0) {
        // Swipe right - previous slide
        navigateSlide(-1);
      } else {
        // Swipe left - next slide
        navigateSlide(1);
      }
    }
  }
}

function handleCarouselKeyboard(e) {
  if (e.key === 'ArrowLeft') {
    navigateSlide(-1);
    e.preventDefault();
  } else if (e.key === 'ArrowRight') {
    navigateSlide(1);
    e.preventDefault();
  }
}

/**
 * ============================================
 * AUDIO PLAYER (iOS compatible)
 * ============================================
 */
function initAudio() {
  const audioPlayer = document.getElementById('audio-player');
  if (!audioPlayer) return;

  const openWithMusicBtn = document.getElementById('open-with-music');
  const openWithoutMusicBtn = document.getElementById('open-without-music');
  const headerMusicToggle = document.querySelector('.header__music-toggle');
  const musicStatus = document.querySelector('.music-status');

  // Botón "Con música" - reproduce audio al hacer click
  if (openWithMusicBtn) {
    openWithMusicBtn.addEventListener('click', async () => {
      await playAudio(audioPlayer);
      showMusicControls(headerMusicToggle, musicStatus);
      scrollToContent();
    });
  }

  // Botón "Sin música" - solo hace scroll
  if (openWithoutMusicBtn) {
    openWithoutMusicBtn.addEventListener('click', () => {
      showMusicControls(headerMusicToggle, musicStatus);
      scrollToContent();
    });
  }

  // Toggle en header
  if (headerMusicToggle) {
    headerMusicToggle.addEventListener('click', () => {
      toggleAudio(audioPlayer, musicStatus);
    });
  }
}

async function playAudio(audio) {
  try {
    await audio.play();
    state.audioPlaying = true;
    state.audioInitialized = true;
  } catch (error) {
    console.log('Audio no reproducido - requiere interacción del usuario');
    state.audioInitialized = true;
  }
}

function toggleAudio(audio, statusElement) {
  if (!state.audioInitialized) return;

  if (state.audioPlaying) {
    audio.pause();
    state.audioPlaying = false;
    if (statusElement) {
      statusElement.textContent = '♪ Música';
    }
  } else {
    playAudio(audio);
    if (statusElement) {
      statusElement.textContent = '⏸ Pausar';
    }
  }

  updateMusicButtonIcon();
}

function updateMusicButtonIcon() {
  const headerMusicToggle = document.querySelector('.header__music-toggle');
  if (!headerMusicToggle) return;

  const icon = headerMusicToggle.querySelector('svg');

  if (state.audioPlaying) {
    icon.innerHTML = `
      <rect x="6" y="4" width="4" height="16"/>
      <rect x="14" y="4" width="4" height="16"/>
    `;
  } else {
    icon.innerHTML = `
      <path d="M9 18V5l12-2v13"/>
      <circle cx="6" cy="18" r="3"/>
      <circle cx="18" cy="16" r="3"/>
    `;
  }
}

function showMusicControls(toggle, statusElement) {
  if (toggle) {
    toggle.style.display = 'flex';
  }
  if (statusElement) {
    statusElement.textContent = state.audioPlaying ? '⏸ Pausar' : '♪ Música';
  }
}

function scrollToContent() {
  const countdown = document.getElementById('countdown');
  if (countdown) {
    smoothScrollTo(countdown, 80);
  }
}

/**
 * ============================================
 * SCROLL ANIMATIONS (Intersection Observer)
 * ============================================
 */
function initScrollAnimations() {
  if (prefersReducedMotion()) return;

  const observerOptions = {
    root: null,
    rootMargin: '0px 0px -50px 0px',
    threshold: 0.1
  };

  const animationObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animate-visible');

        // Desconectar después de mostrar (animación única)
        animationObserver.unobserve(entry.target);
      }
    });
  }, observerOptions);

  // Seleccionar secciones para animación
  const sections = document.querySelectorAll(
    '.countdown, .message, .when, .where, .dresscode, .itinerary, .gifts, .hashtag, .playlist, .gallery, .info, .rsvp'
  );

  sections.forEach(section => {
    section.classList.add('animate-fade-in');
    animationObserver.observe(section);
  });
}

/**
 * ============================================
 * PARALLAX EFFECT (Hero)
 * ============================================
 */
function initParallax() {
  if (prefersReducedMotion()) return;

  const hero = document.querySelector('.hero');
  if (!hero) return;

  // Parallax suave con requestAnimationFrame
  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        const scrolled = window.pageYOffset;
        const heroHeight = hero.offsetHeight;

        // Solo aplicar parallax mientras el hero esté visible
        if (scrolled < heroHeight) {
          const parallaxValue = scrolled * 0.4;
          hero.style.backgroundPositionY = `${parallaxValue}px`;
        }

        // Mostrar/ocultar header based en scroll
        const header = document.querySelector('.header');
        if (header) {
          if (scrolled > 100) {
            header.classList.add('header--hidden');
          } else {
            header.classList.remove('header--hidden');
          }
        }

        ticking = false;
      });
      ticking = true;
    }
  });
}

/**
 * ============================================
 * COPY ACTIONS (CBU, Alias, Hashtag)
 * ============================================
 */
function initCopyActions() {
  // Copy hashtag
  const hashtagTag = document.querySelector('.hashtag__tag');
  if (hashtagTag) {
    hashtagTag.style.cursor = 'pointer';
    hashtagTag.setAttribute('title', 'Clic para copiar');
    hashtagTag.addEventListener('click', async () => {
      const text = hashtagTag.textContent;
      const success = await copyToClipboard(text);
      if (success) {
        showToast('¡Hashtag copiado al portapapeles!');
      }
    });
  }

  // Copy CBU/Alias (si está configurado)
  setupBankCopyButtons();
}

function setupBankCopyButtons() {
  // Si hay datos bancarios en config, crear botones de copia
  if (config.mesaRegalos?.CBU || config.mesaRegalos?.alias) {
    const giftsContent = document.querySelector('.gifts__content');
    if (!giftsContent) return;

    const bankInfo = document.createElement('div');
    bankInfo.className = 'gifts__bank';

    let bankHTML = '<div class="bank-details">';

    if (config.mesaRegalos?.alias) {
      bankHTML += `
        <p class="bank-item">
          <span class="bank-label">Alias:</span>
          <span class="bank-value" data-copy="${config.mesaRegalos.alias}">${config.mesaRegalos.alias}</span>
          <button class="copy-btn" data-copy-target="${config.mesaRegalos.alias}" aria-label="Copiar alias">
            📋
          </button>
        </p>
      `;
    }

    if (config.mesaRegalos?.CBU) {
      bankHTML += `
        <p class="bank-item">
          <span class="bank-label">CBU:</span>
          <span class="bank-value" data-copy="${config.mesaRegalos.CBU}">${config.mesaRegalos.CBU}</span>
          <button class="copy-btn" data-copy-target="${config.mesaRegalos.CBU}" aria-label="Copiar CBU">
            📋
          </button>
        </p>
      `;
    }

    bankHTML += '</div>';
    bankInfo.innerHTML = bankHTML;
    giftsContent.appendChild(bankInfo);

    // Agregar event listeners a los botones de copia
    document.querySelectorAll('.copy-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const textToCopy = btn.dataset.copyTarget;
        const success = await copyToClipboard(textToCopy);
        if (success) {
          showToast('¡Copiado al portapapeles!');
        }
      });
    });
  }
}

/**
 * ============================================
 * UTILITY: Verificar si el hero está visible
 * ============================================
 */
function isHeroVisible() {
  const hero = document.querySelector('.hero');
  if (!hero) return false;

  const rect = hero.getBoundingClientRect();
  return rect.bottom > 0;
}

/**
 * ============================================
 * Inicializar lazy loading de imágenes
 * ============================================
 */
lazyLoadImages();