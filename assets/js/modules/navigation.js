/**
 * Navigation Module
 * Handles mobile drawer toggle, backdrop overlays, and auto-detecting the active navigation link.
 */

(function () {
  function initMobileMenu() {
    const btn = document.getElementById('mobileMenuBtn');
    const closeBtn = document.getElementById('closeMobileMenuBtn');
    const drawer = document.getElementById('mobileMenuDrawer');
    const backdrop = document.getElementById('mobileBackdrop');

    if (!btn || !drawer || !backdrop) return;

    function open() {
      drawer.classList.remove('translate-x-full');
      backdrop.classList.remove('hidden', 'opacity-0');
      setTimeout(() => backdrop.classList.add('opacity-100'), 10);
      document.body.style.overflow = 'hidden';
    }

    function close() {
      drawer.classList.add('translate-x-full');
      backdrop.classList.remove('opacity-100');
      setTimeout(() => backdrop.classList.add('hidden', 'opacity-0'), 200);
      document.body.style.overflow = '';
    }

    btn.addEventListener('click', open);
    closeBtn?.addEventListener('click', close);
    backdrop.addEventListener('click', close);
  }

  function normalizePageKey(path) {
    if (!path) return 'index';
    const clean = path.split('#')[0].split('?')[0].replace(/^\/+|\/+$/g, '').split('/').pop() || '';
    const withoutExt = clean.replace(/\.html$/i, '');
    return withoutExt === '' || withoutExt === '.' ? 'index' : withoutExt;
  }

  function initActiveNav() {
    const currentKey = normalizePageKey(window.location.pathname);
    const pageMap = {
      'index': 'index',
      'tentang-kami': 'tentang-kami',
      'profil-visi-misi': 'tentang-kami',
      'struktur-tim': 'tentang-kami',
      'galeri': 'tentang-kami',
      'layanan': 'layanan',
      'detail-layanan': 'layanan', // Detail layanan maps to Layanan in main navbar
      'berita': 'berita',
      'detail-berita': 'berita', // Detail berita maps to Berita in main navbar
      'kontak': 'kontak'
    };
    const activeTarget = pageMap[currentKey] || currentKey;

    // Desktop Nav Links
    document.querySelectorAll('.nav-link').forEach(link => {
      const hrefKey = normalizePageKey(link.getAttribute('href'));
      if (hrefKey === activeTarget) {
        link.classList.add('text-[#c89020]', 'font-semibold');
        link.classList.remove('text-slate-600', 'text-slate-700');
      } else {
        link.classList.remove('text-[#c89020]', 'font-semibold');
        link.classList.remove('text-slate-600');
        link.classList.add('text-slate-700');
      }
    });

    // Desktop Dropdown Sub-items
    document.querySelectorAll('.nav-dropdown-item').forEach(item => {
      const hrefKey = normalizePageKey(item.getAttribute('href'));
      if (hrefKey === currentKey) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });

    // Mobile Nav Links
    document.querySelectorAll('.mobile-nav-link').forEach(link => {
      const hrefKey = normalizePageKey(link.getAttribute('href') || link.getAttribute('data-nav-target'));
      if (hrefKey === activeTarget) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });

    // Mobile Dropdown Sub-items & Auto-expand when on About pages
    let isAboutSubpage = false;
    document.querySelectorAll('.mobile-subnav-link').forEach(item => {
      const hrefKey = normalizePageKey(item.getAttribute('href'));
      if (hrefKey === currentKey) {
        item.classList.add('active');
        isAboutSubpage = true;
      } else {
        item.classList.remove('active');
      }
    });

    if (isAboutSubpage || activeTarget === 'tentang-kami') {
      const content = document.getElementById('mobileDropdownContent');
      const chevron = document.getElementById('mobileDropdownChevron');
      content?.classList.remove('hidden');
      chevron?.classList.add('rotate-180');
    }
  }

  function initMobileDropdown() {
    const btn = document.getElementById('mobileDropdownBtn');
    const content = document.getElementById('mobileDropdownContent');
    const chevron = document.getElementById('mobileDropdownChevron');
    if (!btn || !content) return;

    btn.addEventListener('click', function (e) {
      e.preventDefault();
      const isHidden = content.classList.contains('hidden');
      if (isHidden) {
        content.classList.remove('hidden');
        chevron?.classList.add('rotate-180');
      } else {
        content.classList.add('hidden');
        chevron?.classList.remove('rotate-180');
      }
    });
  }

  function initDesktopDropdown() {
    document.querySelectorAll('.nav-dropdown').forEach(dropdown => {
      let closeTimer = null;

      function openMenu() {
        if (closeTimer) {
          clearTimeout(closeTimer);
          closeTimer = null;
        }
        dropdown.classList.add('is-open');
      }

      function scheduleClose() {
        if (closeTimer) clearTimeout(closeTimer);
        closeTimer = setTimeout(() => {
          dropdown.classList.remove('is-open');
        }, 220);
      }

      dropdown.addEventListener('mouseenter', openMenu);
      dropdown.addEventListener('mouseleave', scheduleClose);
    });
  }

  function initHeaderScroll() {
    const header = document.querySelector('.site-header');
    if (!header) return;

    const heroSection = document.getElementById('heroCarouselSection');
    const hasHeroImage = Boolean(heroSection);
    if (hasHeroImage) {
      header.classList.add('site-header--hero');
    } else {
      document.body.classList.add('has-fixed-header');
    }

    function onScroll() {
      const threshold = heroSection
        ? Math.max(heroSection.offsetHeight - header.offsetHeight, 80)
        : 24;

      if (window.scrollY >= threshold) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    onScroll();
  }

  window.initNavigation = function () {
    initMobileMenu();
    initMobileDropdown();
    initDesktopDropdown();
    initActiveNav();
    initHeaderScroll();
  };
})();
