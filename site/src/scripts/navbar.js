/**
 * Navbar dinámico por sección + menú móvil responsivo.
 * Detecta la sección activa detrás de la barra superior y cambia el tema
 * cromático (fondo, texto, borde y colores del logo SVG).
 */

export function initNavbar() {
  const nav = document.getElementById('site-nav');
  const toggleBtn = document.getElementById('nav-toggle');
  const drawer = document.getElementById('mobile-drawer');
  const sections = Array.from(document.querySelectorAll('section[data-nav-theme]'));
  const navLinks = Array.from(document.querySelectorAll('.site-nav__link[data-section]'));
  const drawerLinks = Array.from(document.querySelectorAll('.mobile-drawer__link'));

  if (!nav || sections.length === 0) return;

  let currentTheme = nav.dataset.theme || 'hero';
  let currentSectionId = sections[0].id;

  const applyTheme = (section) => {
    const theme = section.dataset.navTheme || 'hero';
    const id = section.id;

    if (theme !== currentTheme) {
      currentTheme = theme;
      nav.dataset.theme = theme;
      if (drawer) drawer.dataset.theme = theme;
    }

    if (id !== currentSectionId) {
      currentSectionId = id;
      for (const link of navLinks) {
        const isActive = link.dataset.section === id;
        link.classList.toggle('is-active', isActive);
        if (isActive) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      }
    }
  };

  // Evaluación exacta basada en el punto central vertical del navbar
  let ticking = false;
  const detectActiveSection = () => {
    ticking = false;
    const probeY = Math.max(24, nav.offsetHeight * 0.55);

    let matched = sections[0];
    for (const section of sections) {
      const rect = section.getBoundingClientRect();
      if (rect.top <= probeY && rect.bottom > probeY) {
        matched = section;
        break;
      }
      if (rect.top <= probeY) {
        matched = section;
      }
    }

    applyTheme(matched);
  };

  const requestDetect = () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(detectActiveSection);
    }
  };

  // IntersectionObserver como disparador eficiente + scroll fallback para flings rápidos
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(requestDetect, {
      rootMargin: '-10% 0px -75% 0px',
      threshold: [0, 0.25, 0.5, 0.75, 1],
    });
    for (const section of sections) {
      observer.observe(section);
    }
  }

  window.addEventListener('scroll', requestDetect, { passive: true });
  window.addEventListener('resize', requestDetect, { passive: true });
  detectActiveSection();

  // Control del menú móvil
  const setDrawerState = (open) => {
    if (!drawer || !toggleBtn) return;
    drawer.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    toggleBtn.setAttribute('aria-expanded', String(open));
    toggleBtn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    document.body.classList.toggle('is-locked', open);
  };

  toggleBtn?.addEventListener('click', () => {
    const isOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
    setDrawerState(!isOpen);
  });

  for (const link of drawerLinks) {
    link.addEventListener('click', () => setDrawerState(false));
  }

  const drawerReplay = drawer?.querySelector('[data-replay-intro]');
  drawerReplay?.addEventListener('click', () => setDrawerState(false));

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggleBtn?.getAttribute('aria-expanded') === 'true') {
      setDrawerState(false);
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth >= 820 && toggleBtn?.getAttribute('aria-expanded') === 'true') {
      setDrawerState(false);
    }
  });
}
