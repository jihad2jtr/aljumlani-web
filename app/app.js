(() => {
  const root = document.documentElement;
  const themeBtn = document.getElementById('themeToggle');
  const savedTheme =
    localStorage.getItem('aljumlani-web-theme') ||
    localStorage.getItem('masar-web-theme') ||
    'light';
  root.setAttribute('data-theme', savedTheme);

  const updateThemeIcon = () => {
    const isDark = root.getAttribute('data-theme') === 'dark';
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', isDark ? '#0F172A' : '#F97316');
    if (themeBtn) {
      themeBtn.setAttribute('aria-label', isDark ? 'تفعيل الوضع الفاتح' : 'تفعيل الوضع الداكن');
      themeBtn.innerHTML = isDark
        ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>'
        : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
    }
  };
  updateThemeIcon();

  themeBtn?.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    localStorage.setItem('aljumlani-web-theme', next);
    updateThemeIcon();
  });

  // Toast helper
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  const showToast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
  };

  // Copy SHA-256 checksum
  const copyShaBtn = document.getElementById('copyShaBtn');
  copyShaBtn?.addEventListener('click', async () => {
    const sha = copyShaBtn.getAttribute('data-sha') || '';
    if (!sha) return;
    try {
      await navigator.clipboard.writeText(sha);
      showToast('تم نسخ بصمة التحقق SHA-256 بنجاح');
    } catch {
      showToast('تعذّر النسخ التلقائي');
    }
  });

  // Resolve latest Masar APK from GitHub repository contents (masar-aljumlani-*.apk only)
  const parseVersionParts = (filename) => {
    const match = filename.match(/(\d+(?:\.\d+)+)/);
    return match ? match[1].split('.').map(Number) : [];
  };

  const compareApkNames = (a, b) => {
    const va = parseVersionParts(a);
    const vb = parseVersionParts(b);
    const len = Math.max(va.length, vb.length);
    for (let i = 0; i < len; i++) {
      const diff = (vb[i] || 0) - (va[i] || 0);
      if (diff !== 0) return diff;
    }
    return b.localeCompare(a, undefined, { numeric: true, sensitivity: 'base' });
  };

  const resolveLatestApk = async () => {
    if (!location.protocol.startsWith('http')) return;
    try {
      const res = await fetch('https://api.github.com/repos/jihad2jtr/aljumlani-web/contents/apk');
      if (!res.ok) return;
      const items = await res.json();
      if (!Array.isArray(items)) return;

      const apks = items
        .filter((item) => {
          if (item.type !== 'file') return false;
          const lower = item.name.toLowerCase();
          return lower.startsWith('masar') && lower.endsWith('.apk');
        })
        .sort((a, b) => compareApkNames(a.name, b.name));

      if (!apks.length) return;
      const latest = apks[0];
      const href = `/apk/${encodeURIComponent(latest.name)}`;

      document.querySelectorAll('[data-apk-link]').forEach((el) => {
        el.setAttribute('href', href);
        el.setAttribute('download', latest.name);
      });

      const versionMatch = latest.name.match(/(\d+(?:\.\d+)+)/);
      const version = versionMatch ? versionMatch[1] : null;
      const sizeMb =
        typeof latest.size === 'number' && latest.size > 0
          ? `${(latest.size / (1024 * 1024)).toFixed(1)} MB`
          : null;

      if (version) {
        const setText = (id, txt) => {
          const el = document.getElementById(id);
          if (el) el.textContent = txt;
        };
        setText('apkBadgeVersion', `الإصدار ${version} · نسخة APK رسمية للأندرويد`);
        setText('apkVersionText', version);
        setText('cardVersionText', version);
        setText('apkVersionTextFooter', version);
      }

      if (sizeMb) {
        const setText = (id, txt) => {
          const el = document.getElementById(id);
          if (el) el.textContent = txt;
        };
        setText('heroDownloadSize', `تحميل التطبيق (${sizeMb})`);
        setText('apkSizeText', sizeMb);
        setText('cardSizeText', sizeMb);
        setText('apkSizeTextFooter', sizeMb);
      }
    } catch {
      // Keep static v1.2.24 fallback links in HTML
    }
  };

  // Navbar scroll shadow & mobile menu
  const navbar = document.getElementById('navbar');
  const onScroll = () => navbar?.classList.toggle('scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const menuToggle = document.getElementById('menuToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  const closeMenu = () => {
    mobileMenu?.classList.remove('open');
    menuToggle?.setAttribute('aria-expanded', 'false');
    menuToggle?.setAttribute('aria-label', 'فتح القائمة');
  };
  menuToggle?.addEventListener('click', () => {
    const isOpen = mobileMenu?.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(!!isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'إغلاق القائمة' : 'فتح القائمة');
  });
  mobileMenu?.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeMenu));
  window.addEventListener('resize', () => {
    if (window.innerWidth > 980) closeMenu();
  });

  // Scroll reveal
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in'));
  }

  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  resolveLatestApk();
})();
