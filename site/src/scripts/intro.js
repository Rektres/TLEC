/**
 * Controlador de la pantalla introductoria en video + transición fluida a la web real.
 * - Primera visita: reproduce automáticamente el video (muted + playsinline).
 * - Visitas posteriores: entra directo al Inicio, manteniendo el botón "Ver video".
 */

import {
  hasSeenIntro,
  markIntroSeen,
  getSavedVideoAudioPreference,
  saveVideoAudioPreference,
} from './cookies.js';

export function initIntro({ onComplete } = {}) {
  const overlay = document.getElementById('intro-overlay');
  const video = document.getElementById('intro-video');
  const btnSkip = document.getElementById('intro-skip');
  const btnAudio = document.getElementById('intro-audio');
  const audioLabel = document.getElementById('intro-audio-label');
  const progressFill = document.getElementById('intro-progress-fill');
  const nav = document.getElementById('site-nav');
  const replayButtons = document.querySelectorAll('[data-replay-intro]');

  if (!overlay || !video) {
    nav?.classList.remove('is-hidden-intro');
    onComplete?.();
    return;
  }

  let isDismissing = false;
  let safetyTimer = null;

  const updateAudioUi = () => {
    const isMuted = video.muted;
    btnAudio?.setAttribute('aria-pressed', String(!isMuted));
    if (audioLabel) {
      audioLabel.textContent = isMuted ? 'Activar sonido' : 'Silenciar';
    }
  };

  const revealSite = ({ immediate = false } = {}) => {
    if (isDismissing && !immediate) return;
    isDismissing = true;

    if (safetyTimer) {
      window.clearTimeout(safetyTimer);
      safetyTimer = null;
    }

    markIntroSeen();

    if (immediate) {
      overlay.style.transition = 'none';
      overlay.classList.add('is-hidden');
      overlay.setAttribute('aria-hidden', 'true');
      video.pause();
      document.body.classList.remove('is-locked');
      nav?.classList.remove('is-hidden-intro');
      window.requestAnimationFrame(() => {
        overlay.style.transition = '';
      });
      onComplete?.();
      return;
    }

    overlay.classList.add('is-hidden');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-locked');
    nav?.classList.remove('is-hidden-intro');

    window.setTimeout(() => {
      video.pause();
      isDismissing = false;
      onComplete?.();
    }, 960);
  };

  const playIntro = ({ userInitiated = false } = {}) => {
    isDismissing = false;
    document.body.classList.add('is-locked');
    nav?.classList.add('is-hidden-intro');

    overlay.classList.remove('is-hidden');
    overlay.setAttribute('aria-hidden', 'false');

    if (progressFill) {
      progressFill.style.width = '0%';
    }

    const savedAudio = getSavedVideoAudioPreference();
    video.currentTime = 0;
    video.muted = userInitiated && savedAudio === 'unmuted' ? false : true;
    updateAudioUi();

    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // En navegadores con ahorro extremo de batería que bloquean autoplay,
        // forzamos muted e intentamos de nuevo; si falla, dejamos el botón visible.
        video.muted = true;
        updateAudioUi();
        video.play().catch(() => {});
      });
    }

    // Resguardo: si el video no puede cargar en absoluto, nunca deja bloqueado al visitante.
    if (safetyTimer) window.clearTimeout(safetyTimer);
    safetyTimer = window.setTimeout(() => {
      if (video.readyState < 2 && video.currentTime === 0) {
        revealSite();
      }
    }, 9000);
  };

  video.addEventListener('timeupdate', () => {
    if (video.duration > 0 && progressFill) {
      const pct = Math.min(100, (video.currentTime / video.duration) * 100);
      progressFill.style.width = `${pct.toFixed(1)}%`;
    }
  });

  video.addEventListener('ended', () => {
    if (progressFill) progressFill.style.width = '100%';
    revealSite();
  });

  video.addEventListener('error', () => {
    revealSite({ immediate: true });
  });

  btnSkip?.addEventListener('click', () => {
    revealSite();
  });

  btnAudio?.addEventListener('click', () => {
    video.muted = !video.muted;
    updateAudioUi();
    saveVideoAudioPreference(!video.muted);
    if (video.paused) {
      video.play().catch(() => {});
    }
  });

  for (const btn of replayButtons) {
    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'auto' });
      playIntro({ userInitiated: true });
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !overlay.classList.contains('is-hidden')) {
      revealSite();
    }
  });

  // Decisión inicial: primera visita muestra el video, visitas siguientes van directo al Inicio
  if (hasSeenIntro()) {
    revealSite({ immediate: true });
  } else {
    playIntro({ userInitiated: false });
  }
}
