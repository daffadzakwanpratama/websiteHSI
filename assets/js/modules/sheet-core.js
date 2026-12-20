/**
 * Gesid Halal Indonesia - Shared Google Sheets CSV Core Helper
 * Provides RFC-4180 CSV parsing, Google Drive image resolution,
 * anti-spam/anti-XSS sanitization, and stale-while-revalidate caching.
 */

(function () {
  const FALLBACK_IMAGE = 'assets/images/lph/lph-dpd-ri.webp';
  const BLOCKED_SPAM_PATTERN =
    /\b(slot\s*gacor|maxwin|judol|judi\s*online|togel\s*online|sbobet|pragmatic\s*play|rtp\s*live|situs\s*gacor|bandar\s*togel|zeus\s*slot|mahjong\s*ways)\b/i;

  function escapeHTML(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function hasSpam(text) {
    return BLOCKED_SPAM_PATTERN.test(String(text || ''));
  }

  const ICON_LABEL_MAP = {
    lokasi: 'fa-location-dot',
    tempat: 'fa-location-dot',
    kantor: 'fa-landmark',
    gedung: 'fa-landmark',
    konsultasi: 'fa-comments',
    rapat: 'fa-handshake',
    koordinasi: 'fa-handshake',
    pelatihan: 'fa-chalkboard-user',
    edukasi: 'fa-chalkboard-user',
    sertifikat: 'fa-certificate',
    penghargaan: 'fa-award',
    resmi: 'fa-award',
    pabrik: 'fa-industry',
    produksi: 'fa-industry',
    laboratorium: 'fa-flask-vial',
    lab: 'fa-flask-vial',
    'uji lab': 'fa-flask-vial',
    gudang: 'fa-boxes-packing',
    logistik: 'fa-boxes-packing',
    dokumen: 'fa-scale-balanced',
    aturan: 'fa-scale-balanced',
    centang: 'fa-circle-check',
    standar: 'fa-circle-check'
  };

  function isSafeIconClass(icon) {
    const clean = String(icon || '').trim();
    if (!clean) return 'fa-circle-check';
    const mapped = ICON_LABEL_MAP[clean.toLowerCase()];
    if (mapped) return mapped;
    return /^fa-[a-z0-9-]+$/i.test(clean) ? clean : 'fa-circle-check';
  }

  function isSafeImagePath(url) {
    if (!url || typeof url !== 'string') return false;
    if (/^assets\/images\/[a-zA-Z0-9/_.-]+\.(webp|jpg|jpeg|png|svg)$/i.test(url) && !url.includes('..')) {
      return true;
    }
    try {
      const parsed = new URL(url);
      return parsed.protocol === 'https:';
    } catch (_) {
      return false;
    }
  }

  function resolveImageUrl(rawUrl, defaultFallback, width) {
    const fallbackFinal = defaultFallback || FALLBACK_IMAGE;
    const url = String(rawUrl || '').trim();
    const targetWidth = parseInt(width, 10) > 0 ? parseInt(width, 10) : 800;
    if (!url) {
      return { primary: '', fallback: fallbackFinal, directUrl: '', fullPrimary: '', isEmpty: true };
    }

    let driveId = null;
    const fileMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]{10,80})/i);
    if (fileMatch) {
      driveId = fileMatch[1];
    } else if (/drive\.google\.com/i.test(url)) {
      const idMatch = url.match(/[?&]id=([a-zA-Z0-9_-]{10,80})/i);
      if (idMatch) driveId = idMatch[1];
    }

    if (driveId) {
      return {
        primary: `https://lh3.googleusercontent.com/d/${driveId}=w${targetWidth}`,
        fallback: `https://drive.google.com/thumbnail?id=${driveId}&sz=w${targetWidth}`,
        directUrl: `https://drive.google.com/uc?export=view&id=${driveId}`,
        fullPrimary: `https://lh3.googleusercontent.com/d/${driveId}=w1200`,
        isEmpty: false
      };
    }

    if (!isSafeImagePath(url)) {
      return {
        primary: fallbackFinal,
        fallback: fallbackFinal,
        directUrl: fallbackFinal,
        fullPrimary: fallbackFinal,
        isEmpty: false
      };
    }

    return {
      primary: url,
      fallback: fallbackFinal,
      directUrl: fallbackFinal,
      fullPrimary: url,
      isEmpty: false
    };
  }

  function injectSkeletonStyles() {
    if (typeof document === 'undefined' || document.getElementById('gesid-img-skeleton-css')) return;
    const style = document.createElement('style');
    style.id = 'gesid-img-skeleton-css';
    style.textContent = [
      '@keyframes gesidImgShimmer {',
      '  0% { background-position: -200% 0; }',
      '  100% { background-position: 200% 0; }',
      '}',
      '@keyframes gesidImgSpin {',
      '  0% { transform: translate(-50%, -50%) rotate(0deg); }',
      '  100% { transform: translate(-50%, -50%) rotate(360deg); }',
      '}',
      '.gesid-img-skeleton {',
      '  position: relative;',
      '  background: linear-gradient(90deg, #e2e8f0 25%, #f8fafc 50%, #e2e8f0 75%);',
      '  background-size: 200% 100%;',
      '  animation: gesidImgShimmer 1.3s ease-in-out infinite;',
      '}',
      '.gesid-img-skeleton::after {',
      '  content: "";',
      '  position: absolute;',
      '  top: 50%;',
      '  left: 50%;',
      '  width: 26px;',
      '  height: 26px;',
      '  border-radius: 9999px;',
      '  border: 2.5px solid rgba(200, 144, 32, 0.25);',
      '  border-top-color: #c89020;',
      '  animation: gesidImgSpin 0.75s linear infinite;',
      '  pointer-events: none;',
      '  z-index: 1;',
      '}',
      '.gesid-img-fade {',
      '  opacity: 0;',
      '  transition: opacity 0.28s ease;',
      '}',
      '.gesid-img-fade.is-loaded {',
      '  opacity: 1;',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  }

  injectSkeletonStyles();

  function handleImageLoad(img) {
    if (!img) return;
    img.classList.add('is-loaded');
    if (img.parentElement) {
      img.parentElement.classList.remove('gesid-img-skeleton');
    }
  }

  function handleImageError(img, fallbackUrl, directUrl) {
    if (!img) return;
    const step = parseInt(img.dataset.errStep || '0', 10);

    if (step === 0 && fallbackUrl && img.src !== fallbackUrl) {
      img.dataset.errStep = '1';
      img.src = fallbackUrl;
      return;
    }
    if (step <= 1 && directUrl && img.src !== directUrl) {
      img.dataset.errStep = '2';
      img.src = directUrl;
      return;
    }
    if (step <= 2 && fallbackUrl) {
      img.dataset.errStep = '3';
      const retryBase = fallbackUrl;
      const sep = retryBase.includes('?') ? '&' : '?';
      setTimeout(function () {
        if (img.isConnected && !img.classList.contains('is-loaded')) {
          img.src = retryBase + sep + '_retry=' + Date.now();
        }
      }, 2200);
      return;
    }

    // All retries failed: stop shimmer and leave a clean neutral frame (no unrelated photo swap)
    if (img.parentElement) {
      img.parentElement.classList.remove('gesid-img-skeleton');
    }
    img.style.opacity = '0';
  }

  function buildImageOnError(fallbackUrl, directUrl) {
    const safeFb = escapeHTML(fallbackUrl || '');
    const safeDirect = escapeHTML(directUrl || '');
    return `window.GesidSheetCore && window.GesidSheetCore.handleImageError(this,'${safeFb}','${safeDirect}')`;
  }

  function buildImageOnLoad() {
    return `window.GesidSheetCore && window.GesidSheetCore.handleImageLoad(this)`;
  }

  function parseCSV(text) {
    const rows = [];
    let row = [];
    let cell = '';
    let inQuotes = false;

    const cleanText = String(text || '').replace(/^\uFEFF/, '');

    for (let i = 0; i < cleanText.length; i++) {
      const ch = cleanText[i];
      const next = cleanText[i + 1];

      if (inQuotes) {
        if (ch === '"' && next === '"') {
          cell += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          cell += ch;
        }
      } else {
        if (ch === '"') {
          inQuotes = true;
        } else if (ch === ',') {
          row.push(cell);
          cell = '';
        } else if (ch === '\r' && next === '\n') {
          row.push(cell);
          rows.push(row);
          row = [];
          cell = '';
          i++;
        } else if (ch === '\n' || ch === '\r') {
          row.push(cell);
          rows.push(row);
          row = [];
          cell = '';
        } else {
          cell += ch;
        }
      }
    }

    if (cell.length > 0 || row.length > 0) {
      row.push(cell);
      rows.push(row);
    }

    return rows.filter(r => r.some(c => String(c).trim() !== ''));
  }

  function rowsToObjects(rows) {
    if (!rows || rows.length < 2) return [];
    const headers = rows[0].map(h => String(h).trim().toLowerCase());
    const list = [];
    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];
      const obj = {};
      headers.forEach((key, idx) => {
        if (key) obj[key] = row[idx] !== undefined ? String(row[idx]).trim() : '';
      });
      list.push(obj);
    }
    return list;
  }

  function getCache(key) {
    try {
      const raw = sessionStorage.getItem(key);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && Array.isArray(parsed.data) ? parsed.data : null;
    } catch (_) {
      return null;
    }
  }

  function setCache(key, data) {
    try {
      sessionStorage.setItem(key, JSON.stringify({ timestamp: Date.now(), data }));
    } catch (_) {
      // Ignore storage quota errors
    }
  }

  function fetchSheetObjects(url, cacheKey, onData, onError) {
    const cached = getCache(cacheKey);
    const cachedSerialized = cached && cached.length > 0 ? JSON.stringify(cached) : '';
    if (cached && cached.length > 0) {
      onData(cached);
    }

    const sep = url.includes('?') ? '&' : '?';
    const freshUrl = `${url}${sep}_t=${Date.now()}`;

    fetch(freshUrl, { cache: 'no-store' })
      .then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.text();
      })
      .then(csvText => {
        const objects = rowsToObjects(parseCSV(csvText));
        if (objects.length > 0) {
          setCache(cacheKey, objects);
          if (JSON.stringify(objects) !== cachedSerialized) {
            onData(objects);
          }
        } else if (!cached || cached.length === 0) {
          onData([]);
        }
      })
      .catch(err => {
        console.warn(`[SheetCore] Menggunakan data lokal untuk ${cacheKey}:`, err.message);
        if ((!cached || cached.length === 0) && typeof onError === 'function') {
          onError(err);
        }
      });
  }

  window.GesidSheetCore = {
    FALLBACK_IMAGE,
    escapeHTML,
    hasSpam,
    isSafeIconClass,
    resolveImageUrl,
    handleImageLoad,
    handleImageError,
    buildImageOnLoad,
    buildImageOnError,
    parseCSV,
    rowsToObjects,
    fetchSheetObjects
  };
})();
