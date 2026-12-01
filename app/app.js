(() => {
  const products = [
    {
      id: 'p1',
      name: 'كابل شحن سريع Type-C',
      category: 'كابلات',
      price: 45000,
      stock: 24,
      img: '/app/assets/products/01_JB009_product.png',
      desc: 'كابل شحن ونقل بيانات عالي التحمل بطول 1.2 متر مع دعم الشحن السريع.',
    },
    {
      id: 'p2',
      name: 'شاحن جداري PD 25W',
      category: 'شواحن',
      price: 115000,
      stock: 15,
      img: '/app/assets/products/02_JB010_product.png',
      desc: 'رأس شاحن جداري بمنفذ Type-C يدعم الشحن السريع وحماية من ارتفاع الحرارة.',
    },
    {
      id: 'p3',
      name: 'سماعة أذن سلكية نقية',
      category: 'سماعات',
      price: 65000,
      stock: 18,
      img: '/app/assets/products/03_JB135_product.png',
      desc: 'سماعة أذن بصوت واضح وعزل ضجيج مناسب للمكالمات والاستخدام اليومي.',
    },
    {
      id: 'p4',
      name: 'كابل آيفون Lightning أصلي',
      category: 'كابلات',
      price: 52000,
      stock: 30,
      img: '/app/assets/products/04_JB160_product.png',
      desc: 'كابل متوافق مع أجهزة آيفون لشحن مستقر وسريع.',
    },
    {
      id: 'p5',
      name: 'سماعة بلوتوث لاسلكية',
      category: 'سماعات',
      price: 210000,
      stock: 9,
      img: '/app/assets/products/05_JB151_product.png',
      desc: 'سماعة لاسلكية ببطارية تدوم طويلاً وعلبة شحن مدمجة.',
    },
    {
      id: 'p6',
      name: 'واقي شاشة زجاجي مقوّى',
      category: 'حماية',
      price: 25000,
      stock: 40,
      img: '/app/assets/products/06_JB127_product.png',
      desc: 'زجاج حماية مقاوم للخدوش والصدمات مع وضوح كامل للشاشة.',
    },
  ];

  const categories = ['الكل', 'كابلات', 'شواحن', 'سماعات', 'حماية'];

  let state = {
    tab: 'store', // 'store' | 'requests'
    query: '',
    category: 'الكل',
    isGrid: true,
    cart: {},
    requests: [
      {
        id: 'REQ-1042',
        status: 'pending',
        itemsCount: 5,
        total: 315000,
        notes: 'يرجى التوصيل قبل الساعة 4 مساءً',
        time: 'منذ 15 دقيقة',
      },
      {
        id: 'REQ-1038',
        status: 'approved',
        itemsCount: 8,
        total: 540000,
        notes: '',
        time: 'أمس',
      },
    ],
  };

  // Theme
  const root = document.documentElement;
  const themeBtn = document.getElementById('themeToggle');
  const savedTheme =
    localStorage.getItem('aljumlani-web-theme') || localStorage.getItem('masar-web-theme') || 'light';
  root.setAttribute('data-theme', savedTheme);

  const updateThemeIcon = () => {
    const isDark = root.getAttribute('data-theme') === 'dark';
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', isDark ? '#0A0F1A' : '#F2680C');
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

  // Toast
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  function formatMoney(val) {
    return `${Number(val).toLocaleString('en-US')} ل.س`;
  }

  // Phone UI Elements
  const phoneBody = document.getElementById('phoneBody');
  const phoneFab = document.getElementById('phoneFab');
  const tabStoreBtn = document.getElementById('tabStore');
  const tabRequestsBtn = document.getElementById('tabRequests');
  const productModal = document.getElementById('productModal');
  const orderModal = document.getElementById('orderModal');

  function updateQty(id, delta) {
    const product = products.find((p) => p.id === id);
    if (!product) return;
    const current = state.cart[id] || 0;
    const next = current + delta;
    if (next <= 0) {
      delete state.cart[id];
    } else if (next <= product.stock) {
      state.cart[id] = next;
    } else {
      showToast(`الكمية المتوفرة: ${product.stock}`);
      return;
    }
    renderPhone();
  }

  function openProductModal(product) {
    if (!productModal) return;
    document.getElementById('pmImg').src = product.img;
    document.getElementById('pmTitle').textContent = product.name;
    document.getElementById('pmDesc').textContent = product.desc;
    document.getElementById('pmPrice').textContent = formatMoney(product.price);
    document.getElementById('pmStock').textContent = `متوفر في السيارة: ${product.stock}`;
    document.getElementById('pmAdd').onclick = () => {
      updateQty(product.id, 1);
      productModal.classList.remove('open');
      showToast(`تمت إضافة "${product.name}" للسلة`);
    };
    productModal.classList.add('open');
  }

  document.getElementById('pmClose')?.addEventListener('click', () => {
    productModal?.classList.remove('open');
  });

  function renderPhone() {
    if (!phoneBody) return;

    tabStoreBtn?.classList.toggle('active', state.tab === 'store');
    tabRequestsBtn?.classList.toggle('active', state.tab === 'requests');

    // Update FAB
    let total = 0;
    let count = 0;
    for (const p of products) {
      const q = state.cart[p.id] || 0;
      if (q > 0) {
        count += q;
        total += q * p.price;
      }
    }

    if (state.tab === 'store' && count > 0) {
      phoneFab.classList.remove('hidden');
      phoneFab.textContent = `طلب فاتورة (${count}) · ${formatMoney(total)}`;
    } else {
      phoneFab.classList.add('hidden');
    }

    if (state.tab === 'requests') {
      if (state.requests.length === 0) {
        phoneBody.innerHTML = `
          <div style="text-align:center; padding:48px 16px; color:var(--text-secondary); font-size:0.84rem;">
            لم تقم بإرسال أي طلبات فواتير بعد
          </div>
        `;
        return;
      }

      phoneBody.innerHTML = state.requests
        .map((req) => {
          const isPending = req.status === 'pending';
          const statusLabel = isPending ? 'قيد الانتظار' : 'تم القبول';
          return `
            <div class="req-card">
              <div class="req-head">
                <span class="req-id">${req.id}</span>
                <span class="req-status ${req.status}">${statusLabel}</span>
              </div>
              <div class="req-meta">
                ${req.itemsCount} قطع · الإجمالي: <strong>${formatMoney(req.total)}</strong> · ${req.time}
              </div>
              ${req.notes ? `<div class="req-meta">ملاحظة: ${req.notes}</div>` : ''}
              ${
                isPending
                  ? `<div class="req-actions">
                      <button class="req-btn danger" data-cancel="${req.id}">إلغاء الطلب</button>
                    </div>`
                  : ''
              }
            </div>
          `;
        })
        .join('');

      phoneBody.querySelectorAll('[data-cancel]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-cancel');
          state.requests = state.requests.filter((r) => r.id !== id);
          renderPhone();
          showToast('تم إلغاء الطلب بنجاح');
        });
      });
      return;
    }

    // Store tab
    const q = state.query.trim().toLowerCase();
    const filtered = products.filter((p) => {
      if (state.category !== 'الكل' && p.category !== state.category) return false;
      if (!q) return true;
      return p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q);
    });

    phoneBody.innerHTML = `
      <div class="trip-banner">
        <span style="width:8px;height:8px;border-radius:50%;background:var(--success);flex-shrink:0;"></span>
        <span>خط التوزيع نشط الآن · سيارة الموزع متاحة للطلب</span>
      </div>
      <div class="phone-search-row">
        <input id="phoneSearchInput" class="phone-search" type="search" placeholder="ابحث عن منتج..." value="${state.query}" />
        <button id="phoneViewToggle" class="phone-view-toggle" type="button" title="تبديل العرض">
          ${
            state.isGrid
              ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>'
              : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>'
          }
        </button>
      </div>
      <div class="phone-chips">
        ${categories
          .map(
            (cat) =>
              `<button class="chip ${state.category === cat ? 'active' : ''}" data-cat="${cat}" type="button">${cat}</button>`
          )
          .join('')}
      </div>
      <div class="${state.isGrid ? 'products-grid' : 'products-list'}">
        ${
          filtered.length === 0
            ? '<div style="grid-column:1/-1; text-align:center; padding:32px 12px; color:var(--text-secondary); font-size:0.82rem;">لا توجد منتجات مطابقة</div>'
            : filtered
                .map((p) => {
                  const qty = state.cart[p.id] || 0;
                  return `
                    <div class="p-card">
                      <div class="p-img-wrap" data-preview="${p.id}">
                        <img src="${p.img}" alt="${p.name}" loading="lazy" />
                      </div>
                      <div class="p-info">
                        <div class="p-name">${p.name}</div>
                        <div class="p-meta">
                          <span class="p-price">${formatMoney(p.price)}</span>
                          <span class="p-stock">متوفر: ${p.stock}</span>
                        </div>
                        <div class="p-actions">
                          ${
                            qty === 0
                              ? `<button class="qty-btn-add" data-add="${p.id}" type="button">+ أضف</button>`
                              : `<div class="qty-stepper">
                                  <button class="qty-step" data-add="${p.id}" type="button">+</button>
                                  <span class="qty-val">${qty}</span>
                                  <button class="qty-step" data-sub="${p.id}" type="button">−</button>
                                </div>`
                          }
                        </div>
                      </div>
                    </div>
                  `;
                })
                .join('')
        }
      </div>
    `;

    // Bind events
    const searchInput = document.getElementById('phoneSearchInput');
    searchInput?.addEventListener('input', (e) => {
      state.query = e.target.value;
      const pos = e.target.selectionStart;
      renderPhone();
      const el = document.getElementById('phoneSearchInput');
      if (el) {
        el.focus();
        el.setSelectionRange(pos, pos);
      }
    });

    document.getElementById('phoneViewToggle')?.addEventListener('click', () => {
      state.isGrid = !state.isGrid;
      renderPhone();
    });

    phoneBody.querySelectorAll('[data-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.category = btn.getAttribute('data-cat');
        renderPhone();
      });
    });

    phoneBody.querySelectorAll('[data-add]').forEach((btn) => {
      btn.addEventListener('click', () => updateQty(btn.getAttribute('data-add'), 1));
    });

    phoneBody.querySelectorAll('[data-sub]').forEach((btn) => {
      btn.addEventListener('click', () => updateQty(btn.getAttribute('data-sub'), -1));
    });

    phoneBody.querySelectorAll('[data-preview]').forEach((el) => {
      el.addEventListener('click', () => {
        const p = products.find((item) => item.id === el.getAttribute('data-preview'));
        if (p) openProductModal(p);
      });
    });
  }

  tabStoreBtn?.addEventListener('click', () => {
    state.tab = 'store';
    renderPhone();
  });

  tabRequestsBtn?.addEventListener('click', () => {
    state.tab = 'requests';
    renderPhone();
  });

  phoneFab?.addEventListener('click', () => {
    orderModal?.classList.add('open');
  });

  document.getElementById('omCancel')?.addEventListener('click', () => {
    orderModal?.classList.remove('open');
  });

  document.getElementById('omConfirm')?.addEventListener('click', () => {
    let total = 0;
    let count = 0;
    for (const p of products) {
      const q = state.cart[p.id] || 0;
      if (q > 0) {
        count += q;
        total += q * p.price;
      }
    }
    const notesInput = document.getElementById('omNotes');
    const notes = notesInput ? notesInput.value.trim() : '';
    const nextNum = 1043 + state.requests.length;

    state.requests.unshift({
      id: `REQ-${nextNum}`,
      status: 'pending',
      itemsCount: count,
      total,
      notes,
      time: 'الآن',
    });

    state.cart = {};
    if (notesInput) notesInput.value = '';
    orderModal?.classList.remove('open');
    state.tab = 'requests';
    renderPhone();
    showToast('تم إرسال طلب إنشاء الفاتورة إلى الموزع بنجاح');
  });

  // Resolve the latest APK file inside ../apk/ via GitHub Contents API when hosted over HTTP(S)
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
        .filter((item) => item.type === 'file' && item.name.toLowerCase().endsWith('.apk'))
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
      const sizeMb = typeof latest.size === 'number' && latest.size > 0
        ? `${(latest.size / (1024 * 1024)).toFixed(1)} MB`
        : null;

      const badgeEl = document.getElementById('apkBadgeVersion');
      if (badgeEl && version) badgeEl.textContent = `الإصدار ${version} · Android APK`;

      const heroSizeEl = document.getElementById('heroDownloadSize');
      if (heroSizeEl && sizeMb) heroSizeEl.textContent = `تحميل التطبيق (${sizeMb})`;

      const verEl = document.getElementById('apkVersionText');
      if (verEl && version) verEl.textContent = version;

      const verFooterEl = document.getElementById('apkVersionTextFooter');
      if (verFooterEl && version) verFooterEl.textContent = version;

      const sizeEl = document.getElementById('apkSizeText');
      if (sizeEl && sizeMb) sizeEl.textContent = sizeMb;
    } catch {
      // Keep static fallback link in index.html
    }
  };

  // Navbar elevation, mobile menu, scroll reveal, footer year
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
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in'));
  }

  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  renderPhone();
  resolveLatestApk();
})();
