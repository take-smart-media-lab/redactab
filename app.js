/**
 * MaskClean Landing Page & Legal Pages Interactive Controller
 * - Bilingual JA / EN switch (persisted in localStorage + supports ?lang=en / ?lang=ja)
 * - Interactive live Before/After Demo (Original / Blur / Redact / Fake Data + Click-to-blur rows)
 */
(function () {
  'use strict';

  function detectInitialLang() {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('lang');
    if (q === 'en' || q === 'ja') return q;
    try {
      const saved = localStorage.getItem('maskclean_site_lang');
      if (saved === 'en' || saved === 'ja') return saved;
    } catch (_e) {}
    return navigator.language && navigator.language.toLowerCase().startsWith('ja') ? 'ja' : 'en';
  }

  let currentLang = detectInitialLang();
  let currentDemoMode = 'fake'; // Show the flagship differentiator immediately

  function applyLang(lang) {
    currentLang = lang;
    document.documentElement.lang = lang;
    try {
      localStorage.setItem('maskclean_site_lang', lang);
    } catch (_e) {}

    document.querySelectorAll('[data-ja][data-en]').forEach((el) => {
      const val = el.getAttribute(lang === 'en' ? 'data-en' : 'data-ja');
      if (val !== null) el.textContent = val;
    });

    const toggleBtn = document.getElementById('langSwitchBtn');
    if (toggleBtn) {
      toggleBtn.textContent = lang === 'ja' ? 'English' : '日本語';
    }

    // Also update live demo fake/original text according to language + mode
    renderDemoMode(currentDemoMode);
  }

  function renderDemoMode(mode) {
    currentDemoMode = mode;
    const shell = document.getElementById('liveDemoShell');
    if (!shell) return;

    shell.classList.remove('demo-mode-original', 'demo-mode-blur', 'demo-mode-redact', 'demo-mode-fake');
    shell.classList.add(`demo-mode-${mode}`);

    document.querySelectorAll('.mode-tab').forEach((btn) => {
      const active = btn.getAttribute('data-demo-mode') === mode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    const isEn = currentLang === 'en';
    shell.querySelectorAll('.mask-token').forEach((token) => {
      const orig = isEn && token.dataset.origEn ? token.dataset.origEn : token.dataset.orig;
      const fake = isEn && token.dataset.fakeEn ? token.dataset.fakeEn : token.dataset.fake;
      token.textContent = mode === 'fake' ? fake : orig;
    });
  }

  function init() {
    const toggleBtn = document.getElementById('langSwitchBtn');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        applyLang(currentLang === 'ja' ? 'en' : 'ja');
      });
    }

    document.querySelectorAll('.mode-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        renderDemoMode(btn.getAttribute('data-demo-mode'));
      });
    });

    // Click any row or KPI card inside the live demo to toggle manual element blur
    document.querySelectorAll('[data-clickable-blur]').forEach((el) => {
      el.addEventListener('click', () => {
        el.classList.toggle('is-manual-blur');
      });
    });

    applyLang(currentLang);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
