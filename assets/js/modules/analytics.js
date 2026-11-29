/**
 * Gesid Halal Indonesia — Google Analytics 4 (GA4) Module
 * Measurement ID: G-S4TEG0BNX8
 * Tracks page views and key outbound engagement events (WhatsApp, BPJPH, Email).
 */
(function () {
  'use strict';

  var GA_MEASUREMENT_ID = 'G-S4TEG0BNX8';

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () {
    window.dataLayer.push(arguments);
  };

  // Load gtag.js asynchronously
  if (!document.querySelector('script[src*="googletagmanager.com/gtag/js"]')) {
    var gtagScript = document.createElement('script');
    gtagScript.async = true;
    gtagScript.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_MEASUREMENT_ID;
    document.head.appendChild(gtagScript);
  }

  window.gtag('js', new Date());
  window.gtag('config', GA_MEASUREMENT_ID, {
    anonymize_ip: true
  });

  // Track important conversion & engagement clicks
  document.addEventListener('click', function (e) {
    var link = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!link) return;

    var href = link.getAttribute('href') || '';
    var pagePath = window.location.pathname || '/';
    var label = (link.textContent || link.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 80);

    if (/wa\.me|api\.whatsapp\.com/i.test(href)) {
      window.gtag('event', 'click_whatsapp', {
        event_category: 'engagement',
        event_label: label || 'WhatsApp',
        page_path: pagePath
      });
    } else if (/bpjph\.halal\.go\.id/i.test(href)) {
      window.gtag('event', 'click_kalkulator_bpjph', {
        event_category: 'engagement',
        event_label: label || 'Kalkulator Tarif BPJPH',
        page_path: pagePath
      });
    } else if (/^mailto:/i.test(href)) {
      window.gtag('event', 'click_email', {
        event_category: 'engagement',
        event_label: href.replace(/^mailto:/i, ''),
        page_path: pagePath
      });
    }
  });
})();
