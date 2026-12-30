/* ==========================================================================
   GRID — Interactive Flows (Menu Drawer, Bag, Search, Auth, Medallions, Chat, Cookies)
   ========================================================================== */

(() => {
  const data = window.GRID_DATA;
  if (!data) return;

  const backdrop = document.getElementById('modal-backdrop');
  const menuDrawer = document.getElementById('menu-drawer');
  const menuList = document.getElementById('menu-list');
  const menuChips = Array.from(document.querySelectorAll('.filter-chip'));
  const bagBadge = document.getElementById('bag-badge');
  const bagCountEl = document.getElementById('bag-count');
  const bagTotalEl = document.getElementById('bag-total');
  const checkoutBtn = document.getElementById('checkout-btn');

  const searchModal = document.getElementById('search-modal');
  const searchInput = document.getElementById('search-input');
  const searchClearBtn = document.getElementById('search-clear-btn');
  const searchResults = document.getElementById('search-results');

  const authModal = document.getElementById('auth-modal');
  const authForm = document.getElementById('auth-form');
  const authTabs = Array.from(document.querySelectorAll('.auth-tab'));
  const authTitle = document.getElementById('auth-modal-title');
  const authSubmitBtn = document.getElementById('auth-submit-btn');
  const authNameGroup = document.getElementById('auth-name-group');
  const authName = document.getElementById('auth-name');
  const authNameErr = document.getElementById('auth-name-error');
  const authEmail = document.getElementById('auth-email');
  const authPassword = document.getElementById('auth-password');
  const authEmailErr = document.getElementById('auth-email-error');
  const authPassErr = document.getElementById('auth-password-error');
  const authStatus = document.getElementById('auth-status');
  const passwordToggle = document.getElementById('password-toggle');
  const forgotPasswordBtn = document.getElementById('forgot-password-btn');

  const storesModal = document.getElementById('stores-modal');
  const storesList = document.getElementById('stores-list');

  const mobileDrawer = document.getElementById('mobile-nav-drawer');

  const conciergeBtn = document.getElementById('concierge-fab');
  const conciergePopover = document.getElementById('concierge-popover');
  const conciergeMessages = document.getElementById('concierge-messages');
  const conciergeForm = document.getElementById('concierge-form');
  const conciergeInput = document.getElementById('concierge-input');

  const cookieBanner = document.getElementById('cookie-banner');
  const cookiePrefs = document.getElementById('cookie-prefs');

  const bag = [];
  let activeCategory = 'all';
  let authMode = 'signin';

  function closeAllOverlays() {
    [menuDrawer, searchModal, authModal, storesModal, mobileDrawer].forEach((el) => {
      if (el) el.classList.remove('is-open');
    });
    if (backdrop) backdrop.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  function openOverlay(el) {
    closeAllOverlays();
    if (!el) return;
    el.classList.add('is-open');
    if (backdrop) backdrop.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  // Global close triggers
  if (backdrop) backdrop.addEventListener('click', closeAllOverlays);
  document.querySelectorAll('[data-close-overlay]').forEach((btn) => {
    btn.addEventListener('click', closeAllOverlays);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllOverlays();
      if (conciergePopover) conciergePopover.classList.remove('is-open');
    }
  });

  // ========================================================================
  // Menu & Order Bag Drawer
  // ========================================================================
  function updateBagUI() {
    const count = bag.length;
    const total = bag.reduce((sum, item) => sum + item.price, 0);
    if (bagBadge) {
      bagBadge.textContent = String(count);
      bagBadge.classList.toggle('has-items', count > 0);
    }
    if (bagCountEl) {
      bagCountEl.textContent = count === 1 ? '1 item in bag' : `${count} items in bag`;
    }
    if (bagTotalEl) {
      bagTotalEl.textContent = `$${total.toFixed(2)}`;
    }
  }

  function renderMenu(category = 'all') {
    if (!menuList) return;
    activeCategory = category;
    menuChips.forEach((chip) => {
      chip.classList.toggle('is-active', chip.dataset.category === category);
    });

    const items =
      category === 'all'
        ? data.menu
        : data.menu.filter((item) => item.category === category);

    menuList.innerHTML = items
      .map(
        (item) => `
      <article class="menu-card">
        <span class="menu-card-badge">${item.badge}</span>
        <div class="menu-card-top">
          <h3 class="menu-card-title">${item.name}</h3>
          <span class="menu-card-price">$${item.price.toFixed(2)}</span>
        </div>
        <p class="menu-card-desc">${item.tagline}</p>
        <div class="menu-card-footer">
          <span class="menu-card-notes">${item.notes}</span>
          <button type="button" class="add-bag-btn" data-add-item="${item.id}">+ Add</button>
        </div>
      </article>`
      )
      .join('');

    menuList.querySelectorAll('[data-add-item]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = data.menu.find((m) => m.id === btn.dataset.addItem);
        if (!item) return;
        bag.push(item);
        updateBagUI();
        btn.textContent = 'Added ✓';
        setTimeout(() => {
          btn.textContent = '+ Add';
        }, 900);
      });
    });
  }

  menuChips.forEach((chip) => {
    chip.addEventListener('click', () => renderMenu(chip.dataset.category || 'all'));
  });

  document.querySelectorAll('[data-open-menu]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.openMenu || 'all';
      renderMenu(cat);
      openOverlay(menuDrawer);
    });
  });

  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      if (bag.length === 0) {
        bagCountEl.textContent = 'Add a waffle or scoop first';
        return;
      }
      const total = bag.reduce((s, i) => s + i.price, 0);
      bag.length = 0;
      updateBagUI();
      bagCountEl.textContent = `Order preview reserved ($${total.toFixed(2)}) — pickup at Paji's Cafe!`;
    });
  }

  // ========================================================================
  // Search Modal
  // ========================================================================
  function renderSearch(query) {
    if (!searchResults) return;
    const q = query.trim().toLowerCase();
    if (searchClearBtn) searchClearBtn.hidden = !q;

    const matches = data.menu.filter(
      (item) =>
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.tagline.toLowerCase().includes(q) ||
        item.notes.toLowerCase().includes(q) ||
        item.badge.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
    );

    if (matches.length === 0) {
      searchResults.innerHTML = `
        <div class="search-empty">
          <p>No flavors matched "<strong>${query.trim().replace(/</g, '&lt;')}</strong>". Try "vanilla", "chocolate", "berry", or "hazelnut".</p>
          <button type="button" class="cookie-btn" id="empty-clear-search">Show All Flavors</button>
        </div>`;
      document.getElementById('empty-clear-search')?.addEventListener('click', () => {
        if (searchInput) searchInput.value = '';
        renderSearch('');
        searchInput?.focus();
      });
      return;
    }

    searchResults.innerHTML = matches
      .map(
        (item) => `
      <button type="button" class="search-hit" data-pick-item="${item.id}">
        <span>
          <strong style="display:block;font-family:var(--font-serif);font-size:1.05rem;">${item.name}</strong>
          <small style="color:var(--ink-muted-dark);">${item.notes}</small>
        </span>
        <strong style="font-variant-numeric:tabular-nums;white-space:nowrap;">$${item.price.toFixed(2)}</strong>
      </button>`
      )
      .join('');

    searchResults.querySelectorAll('[data-pick-item]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = data.menu.find((m) => m.id === btn.dataset.pickItem);
        if (item) {
          renderMenu(item.category);
          openOverlay(menuDrawer);
        }
      });
    });
  }

  document.querySelectorAll('[data-open-search]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (searchInput) searchInput.value = '';
      renderSearch('');
      openOverlay(searchModal);
      setTimeout(() => searchInput && searchInput.focus(), 120);
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', (e) => renderSearch(e.target.value));
  }

  if (searchClearBtn) {
    searchClearBtn.addEventListener('click', () => {
      if (searchInput) searchInput.value = '';
      renderSearch('');
      searchInput?.focus();
    });
  }

  // ========================================================================
  // Sign-In / Log-In Modal (with Show/Hide Password Toggle & Validation)
  // ========================================================================
  function setAuthMode(mode) {
    authMode = mode;
    authTabs.forEach((tab) => {
      tab.classList.toggle('is-active', tab.dataset.authMode === mode);
    });
    if (authTitle) {
      authTitle.textContent = mode === 'signin' ? 'Welcome back' : 'Create your account';
    }
    if (authSubmitBtn) {
      authSubmitBtn.textContent = mode === 'signin' ? 'Sign In' : 'Create Account';
    }
    if (authNameGroup) authNameGroup.hidden = mode !== 'signup';
    if (forgotPasswordBtn) forgotPasswordBtn.hidden = mode !== 'signin';
    if (authNameErr) authNameErr.textContent = '';
    if (authEmailErr) authEmailErr.textContent = '';
    if (authPassErr) authPassErr.textContent = '';
    if (authStatus) {
      authStatus.className = 'form-status';
      authStatus.textContent = '';
    }
  }

  if (forgotPasswordBtn) {
    forgotPasswordBtn.addEventListener('click', () => {
      const email = (authEmail?.value || '').trim();
      if (authStatus) {
        authStatus.className = 'form-status is-success';
        authStatus.textContent = email
          ? `Password reset link sent to ${email}.`
          : 'Enter your email address above and click Forgot password again to receive a reset link.';
      }
    });
  }

  authTabs.forEach((tab) => {
    tab.addEventListener('click', () => setAuthMode(tab.dataset.authMode || 'signin'));
  });

  document.querySelectorAll('[data-open-auth]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setAuthMode(btn.dataset.openAuth || 'signin');
      openOverlay(authModal);
      setTimeout(() => authEmail && authEmail.focus(), 120);
    });
  });

  if (passwordToggle && authPassword) {
    passwordToggle.addEventListener('click', () => {
      const showing = authPassword.type === 'text';
      authPassword.type = showing ? 'password' : 'text';
      passwordToggle.textContent = showing ? 'Show' : 'Hide';
      passwordToggle.setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
    });
  }

  if (authForm) {
    authForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;
      const email = (authEmail?.value || '').trim();
      const pass = authPassword?.value || '';

      if (authEmailErr) authEmailErr.textContent = '';
      if (authPassErr) authPassErr.textContent = '';

      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        if (authEmailErr) authEmailErr.textContent = 'Please enter a valid email address.';
        valid = false;
      }

      if (pass.length < 6) {
        if (authPassErr) authPassErr.textContent = 'Password must be at least 6 characters.';
        valid = false;
      }

      if (!valid) return;

      if (authSubmitBtn) authSubmitBtn.disabled = true;
      setTimeout(() => {
        if (authSubmitBtn) authSubmitBtn.disabled = false;
        if (authStatus) {
          authStatus.className = 'form-status is-success';
          authStatus.textContent =
            authMode === 'signin'
              ? `Signed in as ${email}. Your Paji's Cafe rewards are ready.`
              : `Account created for ${email}. Welcome to Paji's Cafe!`;
        }
        authForm.reset();
      }, 320);
    });
  }

  // ========================================================================
  // Stores Modal
  // ========================================================================
  if (storesList) {
    storesList.innerHTML = data.stores
      .map((s) => {
        const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          `Paji's Cafe ${s.address}`
        )}`;
        return `
      <article class="store-card">
        <div class="store-card-head">
          <h3>${s.city}</h3>
          <span class="store-status-pill">Open Today</span>
        </div>
        <p>${s.address}</p>
        <p class="store-hours">${s.hours}</p>
        <div class="store-actions">
          <button type="button" class="store-action-primary" data-order-store="${s.city}">Order Pickup</button>
          <a href="${mapsUrl}" target="_blank" rel="noopener noreferrer" class="store-action-link">Get Directions ↗</a>
        </div>
      </article>`;
      })
      .join('');

    storesList.querySelectorAll('[data-order-store]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const storeName = btn.dataset.orderStore;
        renderMenu('all');
        openOverlay(menuDrawer);
        if (bagCountEl && bag.length === 0) {
          bagCountEl.textContent = `Pickup selected: ${storeName}`;
        }
      });
    });
  }

  document.querySelectorAll('[data-open-stores]').forEach((btn) => {
    btn.addEventListener('click', () => openOverlay(storesModal));
  });

  // Mobile Nav Drawer
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener('click', () => openOverlay(mobileDrawer));
    mobileDrawer.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', closeAllOverlays);
    });
  }

  // ========================================================================
  // Section 6 — Interactive Ingredient Medallion Switcher
  // ========================================================================
  const medallionBtns = Array.from(document.querySelectorAll('.medallion-btn'));
  const medallionTitle = document.getElementById('medallion-title');
  const medallionDesc = document.getElementById('medallion-desc');

  function selectMedallion(id) {
    const item = data.medallions.find((m) => m.id === id) || data.medallions[0];
    medallionBtns.forEach((btn) => {
      const active = btn.dataset.medallion === item.id;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    if (medallionTitle) medallionTitle.textContent = `${item.label} · ${item.origin}`;
    if (medallionDesc) medallionDesc.textContent = item.description;
  }

  medallionBtns.forEach((btn) => {
    btn.addEventListener('click', () => selectMedallion(btn.dataset.medallion));
  });
  selectMedallion('cocoa');

  // ========================================================================
  // Floating Concierge Chat Popover
  // ========================================================================
  function appendChat(text, role) {
    if (!conciergeMessages) return;
    const div = document.createElement('div');
    div.className = `chat-bubble chat-bubble--${role}`;
    div.textContent = text;
    conciergeMessages.appendChild(div);
    conciergeMessages.scrollTop = conciergeMessages.scrollHeight;
  }

  function respondToUser(msg) {
    const low = msg.toLowerCase();
    let reply = data.conciergeReplies.default;
    if (low.includes('menu') || low.includes('waffle') || low.includes('price')) {
      reply = data.conciergeReplies.menu;
    } else if (low.includes('hour') || low.includes('open')) {
      reply = data.conciergeReplies.hours;
    } else if (low.includes('nut') || low.includes('allerg') || low.includes('gluten')) {
      reply = data.conciergeReplies.allergens;
    } else if (low.includes('store') || low.includes('where') || low.includes('location')) {
      reply = data.conciergeReplies.stores;
    }
    setTimeout(() => appendChat(reply, 'bot'), 240);
  }

  if (conciergeBtn && conciergePopover) {
    conciergeBtn.addEventListener('click', () => {
      conciergePopover.classList.toggle('is-open');
    });
  }

  const closeConcierge = document.getElementById('close-concierge');
  if (closeConcierge && conciergePopover) {
    closeConcierge.addEventListener('click', () => conciergePopover.classList.remove('is-open'));
  }

  document.querySelectorAll('[data-quick-prompt]').forEach((chip) => {
    chip.addEventListener('click', () => {
      const prompt = chip.dataset.quickPrompt;
      appendChat(prompt, 'user');
      respondToUser(prompt);
    });
  });

  if (conciergeForm && conciergeInput) {
    conciergeForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = conciergeInput.value.trim();
      if (!val) return;
      appendChat(val, 'user');
      conciergeInput.value = '';
      respondToUser(val);
    });
  }

  // ========================================================================
  // First-Visit Cookie Consent Banner
  // ========================================================================
  const COOKIE_KEY = 'grid_cookie_consent_v1';
  if (cookieBanner && !localStorage.getItem(COOKIE_KEY)) {
    setTimeout(() => cookieBanner.classList.add('is-visible'), 700);
  }

  function saveCookieChoice(analytics, marketing) {
    localStorage.setItem(
      COOKIE_KEY,
      JSON.stringify({ essential: true, analytics, marketing, savedAt: new Date().toISOString() })
    );
    if (cookieBanner) cookieBanner.classList.remove('is-visible');
  }

  document.getElementById('cookie-accept-all')?.addEventListener('click', () => saveCookieChoice(true, true));
  document.getElementById('cookie-essential')?.addEventListener('click', () => saveCookieChoice(false, false));
  document.getElementById('cookie-manage')?.addEventListener('click', () => {
    cookiePrefs?.classList.toggle('is-open');
  });
  document.getElementById('cookie-save-prefs')?.addEventListener('click', () => {
    const analytics = Boolean(document.getElementById('pref-analytics')?.checked);
    const marketing = Boolean(document.getElementById('pref-marketing')?.checked);
    saveCookieChoice(analytics, marketing);
  });

  renderMenu('all');
  updateBagUI();
})();
