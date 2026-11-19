/**
 * AQUAVISTA PARK — Main Interactive Script (Vanilla ES6)
 * Handles theme switching, RTL/LTR direction, sliders, modals, lightbox,
 * FAQ accordion, visitor dashboard state, and auth form validation.
 */

(function () {
  'use strict';

  const STORAGE_THEME = 'aquavista_theme';
  const STORAGE_DIR = 'aquavista_dir';

  const RTL_LABELS = {
    ltr: {
      navHome: 'Home',
      navHome2: 'Home 2',
      navRides: 'Rides',
      navTickets: 'Tickets',
      navDashboard: 'Dashboard',
      navLogin: 'Login',
      btnBook: 'Book Tickets',
      rtlBtn: 'AR'
    },
    rtl: {
      navHome: 'الرئيسية',
      navHome2: 'الرئيسية 2',
      navRides: 'الألعاب',
      navTickets: 'التذاكر',
      navDashboard: 'لوحة الزائر',
      navLogin: 'دخول',
      btnBook: 'احجز التذاكر',
      rtlBtn: 'EN'
    }
  };

  /* --------------------------------------------------------------------------
     1. THEME & RTL DIRECTION
     -------------------------------------------------------------------------- */
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_THEME, theme);
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      const icon = btn.querySelector('i');
      if (icon) {
        icon.className = theme === 'dark' ? 'bi bi-sun-fill' : 'bi bi-moon-stars-fill';
      }
      btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    });
  }

  function applyDirection(dir) {
    document.documentElement.setAttribute('dir', dir);
    document.documentElement.setAttribute('lang', 'en');
    localStorage.setItem(STORAGE_DIR, dir);

    document.querySelectorAll('[data-rtl-toggle]').forEach((btn) => {
      const label = btn.querySelector('.rtl-label');
      if (label) label.textContent = dir === 'rtl' ? 'LTR' : 'RTL';
    });
  }

  function initThemeAndDirection() {
    const savedTheme = localStorage.getItem(STORAGE_THEME) || 'light';
    const savedDir = localStorage.getItem(STORAGE_DIR) || 'ltr';
    applyTheme(savedTheme);
    applyDirection(savedDir);

    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme') || 'light';
        applyTheme(current === 'dark' ? 'light' : 'dark');
      });
    });

    document.querySelectorAll('[data-rtl-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('dir') || 'ltr';
        applyDirection(current === 'rtl' ? 'ltr' : 'rtl');
      });
    });
  }

  /* --------------------------------------------------------------------------
     2. STICKY NAVBAR & IMAGE FALLBACKS
     -------------------------------------------------------------------------- */
  function initNavbar() {
    const nav = document.querySelector('.aquavista-navbar');
    if (!nav) return;
    window.addEventListener('scroll', () => {
      nav.classList.toggle('scrolled', window.scrollY > 24);
    }, { passive: true });
  }

  function initImageFallbacks() {
    document.querySelectorAll('img').forEach((img) => {
      img.addEventListener('error', function () {
        if (!this.dataset.fallbackApplied) {
          this.dataset.fallbackApplied = '1';
          this.src = 'assets/images/1.jpg';
        }
      });
    });
  }

  /* --------------------------------------------------------------------------
     3. SCROLL REVEAL & BACK TO TOP
     -------------------------------------------------------------------------- */
  function initScrollReveal() {
    const els = document.querySelectorAll('.reveal-on-scroll');
    els.forEach((el) => el.classList.add('revealed'));
  }

  function initBackToTop() {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'back-to-top-btn';
    btn.setAttribute('aria-label', 'Back to top');
    btn.title = 'Back to top';
    btn.innerHTML = '<i class="bi bi-arrow-up"></i>';
    document.body.appendChild(btn);

    const toggleVisibility = () => {
      btn.classList.toggle('is-visible', window.scrollY > 280);
    };

    window.addEventListener('scroll', toggleVisibility, { passive: true });
    toggleVisibility();

    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* --------------------------------------------------------------------------
     4. ATTRACTION DETAIL MODAL (SHARED)
     -------------------------------------------------------------------------- */
  function openAttractionModal(title, category, desc, imgSrc, stats) {
    const modalEl = document.getElementById('attractionDetailModal');
    if (!modalEl || typeof bootstrap === 'undefined') return;
    modalEl.querySelector('#attractionModalTitle').textContent = title;
    modalEl.querySelector('#attractionModalCategory').textContent = category;
    modalEl.querySelector('#attractionModalDesc').textContent = desc;
    modalEl.querySelector('#attractionModalImg').src = imgSrc;
    modalEl.querySelector('#attractionModalStats').textContent = stats || 'Height req: 120cm+ • Thrill & Splash Zone';
    bootstrap.Modal.getOrCreateInstance(modalEl).show();
  }

  /* --------------------------------------------------------------------------
     5. HOME 1 — SCALE CENTER SLIDER
     -------------------------------------------------------------------------- */
  function initScaleSlider() {
    const wrapper = document.getElementById('featuredAttractionsSlider');
    if (!wrapper) return;

    const track = wrapper.querySelector('.scale-slider-track');
    const slides = Array.from(wrapper.querySelectorAll('.scale-slide-item'));
    const prevBtn = wrapper.querySelector('[data-slider-prev]');
    const nextBtn = wrapper.querySelector('[data-slider-next]');
    const dotsWrap = wrapper.querySelector('.slider-dots');

    let activeIndex = 1;

    function getVisibleCount() {
      if (window.innerWidth < 768) return 1;
      if (window.innerWidth < 992) return 2;
      return 3;
    }

    function renderDots() {
      if (!dotsWrap) return;
      dotsWrap.innerHTML = '';
      slides.forEach((_, idx) => {
        const dot = document.createElement('button');
        dot.className = 'slider-dot' + (idx === activeIndex ? ' active' : '');
        dot.setAttribute('aria-label', `Go to slide ${idx + 1}`);
        dot.addEventListener('click', () => {
          activeIndex = idx;
          updateSlider();
        });
        dotsWrap.appendChild(dot);
      });
    }

    function updateSlider() {
      const visible = getVisibleCount();
      const maxOffset = Math.max(0, slides.length - visible);
      let offsetIndex = activeIndex - Math.floor(visible / 2);
      offsetIndex = Math.max(0, Math.min(offsetIndex, maxOffset));

      const isRtl = document.documentElement.getAttribute('dir') === 'rtl';
      const stepPct = 100 / visible;
      const translateVal = offsetIndex * stepPct * (isRtl ? 1 : -1);
      track.style.transform = `translateX(${translateVal}%)`;

      slides.forEach((slide, idx) => {
        slide.classList.toggle('is-center', idx === activeIndex);
      });

      if (dotsWrap) {
        Array.from(dotsWrap.children).forEach((dot, idx) => {
          dot.classList.toggle('active', idx === activeIndex);
        });
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        activeIndex = (activeIndex - 1 + slides.length) % slides.length;
        updateSlider();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        activeIndex = (activeIndex + 1) % slides.length;
        updateSlider();
      });
    }

    // Touch swipe
    let startX = 0;
    wrapper.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
    wrapper.addEventListener('touchend', (e) => {
      const diff = e.changedTouches[0].clientX - startX;
      if (Math.abs(diff) > 45) {
        if (diff < 0) activeIndex = (activeIndex + 1) % slides.length;
        else activeIndex = (activeIndex - 1 + slides.length) % slides.length;
        updateSlider();
      }
    }, { passive: true });

    slides.forEach((slide) => {
      const card = slide.querySelector('.attraction-slide-card');
      if (card) {
        card.addEventListener('click', () => {
          openAttractionModal(
            card.dataset.title,
            card.dataset.category,
            card.dataset.desc,
            card.dataset.img,
            card.dataset.stats
          );
        });
      }
    });

    window.addEventListener('resize', updateSlider);
    renderDots();
    updateSlider();
  }

  /* --------------------------------------------------------------------------
     6. HOME 1 — MASK CARDS TAP & GALLERY LIGHTBOX
     -------------------------------------------------------------------------- */
  function initMaskCards() {
    document.querySelectorAll('.mask-card').forEach((card) => {
      card.addEventListener('click', () => {
        card.classList.toggle('is-active');
      });
    });
  }

  function initLightbox() {
    const items = Array.from(document.querySelectorAll('.masonry-item'));
    const backdrop = document.getElementById('galleryLightbox');
    if (!items.length || !backdrop) return;

    const imgEl = backdrop.querySelector('#lightboxImage');
    const captionEl = backdrop.querySelector('#lightboxCaption');
    const prevBtn = backdrop.querySelector('.lightbox-prev');
    const nextBtn = backdrop.querySelector('.lightbox-next');
    const closeBtn = backdrop.querySelector('.lightbox-close');
    let current = 0;

    function show(idx) {
      current = (idx + items.length) % items.length;
      const sourceImg = items[current].querySelector('img');
      imgEl.src = sourceImg.src;
      imgEl.alt = sourceImg.alt;
      captionEl.textContent = sourceImg.alt;
      backdrop.classList.add('open');
    }

    items.forEach((item, idx) => {
      item.addEventListener('click', () => show(idx));
    });

    prevBtn.addEventListener('click', () => show(current - 1));
    nextBtn.addEventListener('click', () => show(current + 1));
    closeBtn.addEventListener('click', () => backdrop.classList.remove('open'));
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) backdrop.classList.remove('open');
    });

    document.addEventListener('keydown', (e) => {
      if (!backdrop.classList.contains('open')) return;
      if (e.key === 'Escape') backdrop.classList.remove('open');
      if (e.key === 'ArrowLeft') show(current - 1);
      if (e.key === 'ArrowRight') show(current + 1);
    });
  }

  /* --------------------------------------------------------------------------
     7. HOME 1 — TESTIMONIAL CAROUSEL & FAQ ACCORDION
     -------------------------------------------------------------------------- */
  function initTestimonials() {
    const container = document.getElementById('testimonialCarousel');
    if (!container) return;

    const slides = Array.from(container.querySelectorAll('.testimonial-slide'));
    const selectors = Array.from(container.querySelectorAll('[data-testi-select]'));
    const prevBtn = container.querySelector('[data-testi-prev]');
    const nextBtn = container.querySelector('[data-testi-next]');
    let index = 0;

    function show(i) {
      index = (i + slides.length) % slides.length;
      slides.forEach((s, idx) => s.classList.toggle('d-none', idx !== index));
      selectors.forEach((btn, idx) => btn.classList.toggle('active', idx === index));
    }

    selectors.forEach((btn) => {
      btn.addEventListener('click', () => show(Number(btn.dataset.testiSelect)));
    });
    if (prevBtn) prevBtn.addEventListener('click', () => show(index - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => show(index + 1));
    show(0);
  }

  function initFAQ() {
    document.querySelectorAll('.faq-item').forEach((item) => {
      const btn = item.querySelector('.faq-trigger');
      if (!btn) return;
      btn.addEventListener('click', () => {
        const isOpen = item.classList.contains('open');
        document.querySelectorAll('.faq-item.open').forEach((o) => o.classList.remove('open'));
        if (!isOpen) item.classList.add('open');
      });
    });
  }

  /* --------------------------------------------------------------------------
     8. TICKET BOOKING MODAL & VISITOR DASHBOARD (PLACEHOLDER STATE)
     -------------------------------------------------------------------------- */
  const SAMPLE_PASSES = [
    { id: 'AVP-1042', type: 'All-Access Adventure Pass', date: '2026-12-05', visitors: 2, status: 'Active Pass' }
  ];

  function renderDashboardPasses() {
    const list = document.getElementById('dashboardPassList');
    const countEl = document.getElementById('dashActivePassCount');
    if (countEl) countEl.textContent = String(SAMPLE_PASSES.length);
    if (!list) return;
    list.innerHTML = SAMPLE_PASSES.map((p) => `
      <div class="p-3 rounded-4 border mb-2 d-flex justify-content-between align-items-center flex-wrap gap-2" style="background: var(--bg-surface-alt);">
        <div>
          <div class="fw-bold">${p.type}</div>
          <small class="text-muted-custom">Ref: ${p.id} • Date: ${p.date} • Visitors: ${p.visitors}</small>
        </div>
        <span class="badge rounded-pill bg-aqua text-white">${p.status}</span>
      </div>
    `).join('');
  }

  function initTicketBooking() {
    const modalEl = document.getElementById('ticketBookingModal');
    if (!modalEl) return;

    const typeInput = modalEl.querySelector('#bookingTicketType');
    const priceInput = modalEl.querySelector('#bookingUnitPrice');
    const qtyInput = modalEl.querySelector('#bookingQuantity');
    const dateInput = modalEl.querySelector('#bookingDate');
    const totalEl = modalEl.querySelector('#bookingTotalEstimate');
    const form = modalEl.querySelector('#ticketBookingForm');
    const feedback = modalEl.querySelector('#bookingConfirmAlert');

    if (dateInput) {
      const today = new Date().toISOString().split('T')[0];
      dateInput.min = today;
      dateInput.value = today;
    }

    function updateTotal() {
      const unit = Number(priceInput.value || 49);
      const qty = Math.max(1, Number(qtyInput.value || 1));
      totalEl.textContent = `$${unit * qty}`;
    }

    document.querySelectorAll('[data-book-ticket]').forEach((btn) => {
      btn.addEventListener('click', () => {
        typeInput.value = btn.dataset.bookTicket;
        priceInput.value = btn.dataset.bookPrice || '49';
        feedback.classList.add('d-none');
        updateTotal();
        if (typeof bootstrap !== 'undefined') {
          bootstrap.Modal.getOrCreateInstance(modalEl).show();
        }
      });
    });

    if (qtyInput) qtyInput.addEventListener('input', updateTotal);

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        SAMPLE_PASSES.unshift({
          id: 'AVP-' + Math.floor(1000 + Math.random() * 9000),
          type: typeInput.value,
          date: dateInput.value,
          visitors: Number(qtyInput.value || 1),
          status: 'Reserved'
        });
        renderDashboardPasses();
        feedback.classList.remove('d-none');
      });
    }

    renderDashboardPasses();
  }

  /* --------------------------------------------------------------------------
     9. HOME 2 INTERACTIVE SECTIONS
     -------------------------------------------------------------------------- */
  function initHome2Orbit() {
    const minis = Array.from(document.querySelectorAll('.hero2-mini-circle'));
    const centerImg = document.getElementById('hero2CenterImg');
    if (!minis.length || !centerImg) return;

    let idx = 0;
    function setActive(newIdx) {
      idx = newIdx % minis.length;
      minis.forEach((m, i) => m.classList.toggle('active', i === idx));
    }

    minis.forEach((m, i) => {
      m.addEventListener('click', () => {
        setActive(i);
        const img = m.querySelector('img');
        if (img) centerImg.src = img.src;
      });
    });

    setInterval(() => {
      setActive(idx + 1);
    }, 3200);
  }

  function initHexGrid() {
    const titleEl = document.getElementById('hexPreviewTitle');
    const catEl = document.getElementById('hexPreviewCat');
    const descEl = document.getElementById('hexPreviewDesc');

    document.querySelectorAll('.hex-card').forEach((card) => {
      card.addEventListener('mouseenter', () => {
        if (titleEl) titleEl.textContent = card.dataset.title;
        if (catEl) catEl.textContent = card.dataset.category;
        if (descEl) descEl.textContent = card.dataset.desc;
      });
      card.addEventListener('click', () => {
        openAttractionModal(
          card.dataset.title,
          card.dataset.category,
          card.dataset.desc,
          card.querySelector('img').src,
          'Included in All-Access & Day Passes'
        );
      });
    });
  }

  function initStackCards() {
    const cards = Array.from(document.querySelectorAll('.stack-card'));
    const titleEl = document.getElementById('stackActiveTitle');
    const descEl = document.getElementById('stackActiveDesc');
    const catEl = document.getElementById('stackActiveCat');
    const heightEl = document.getElementById('stackActiveHeight');
    const typeEl = document.getElementById('stackActiveType');
    const timeEl = document.getElementById('stackActiveTime');
    const counterEl = document.getElementById('stackCounter');
    const prevBtn = document.getElementById('stackPrevBtn');
    const nextBtn = document.getElementById('stackNextBtn');
    if (!cards.length) return;

    let active = 0;

    function updateStack() {
      cards.forEach((card, idx) => {
        const pos = (idx - active + cards.length) % cards.length;
        card.setAttribute('data-pos', String(pos));
      });
      const current = cards[active];
      if (titleEl) titleEl.textContent = current.dataset.title;
      if (descEl) descEl.textContent = current.dataset.desc;
      if (catEl) catEl.textContent = current.dataset.cat;
      if (heightEl) heightEl.textContent = current.dataset.height || 'All Heights';
      if (typeEl) typeEl.textContent = current.dataset.type || 'Signature Ride';
      if (timeEl) timeEl.textContent = current.dataset.time || 'All Day';
      if (counterEl) counterEl.textContent = `0${active + 1} / 0${cards.length}`;
    }

    cards.forEach((card, idx) => {
      card.addEventListener('click', () => {
        active = idx;
        updateStack();
      });
    });

    if (prevBtn) prevBtn.addEventListener('click', () => {
      active = (active - 1 + cards.length) % cards.length;
      updateStack();
    });
    if (nextBtn) nextBtn.addEventListener('click', () => {
      active = (active + 1) % cards.length;
      updateStack();
    });

    updateStack();
  }

  function initOvalSlider() {
    const wrapper = document.getElementById('ovalWaterSlider');
    if (!wrapper) return;
    const track = wrapper.querySelector('.oval-slider-track');
    const cards = Array.from(wrapper.querySelectorAll('.oval-slide-card'));
    const prevBtn = wrapper.querySelector('[data-oval-prev]');
    const nextBtn = wrapper.querySelector('[data-oval-next]');
    const dotsWrap = wrapper.querySelector('.slider-dots');

    let index = 0;

    function getVisible() {
      if (window.innerWidth < 768) return 1;
      if (window.innerWidth < 992) return 2;
      return 3;
    }

    function update() {
      const vis = getVisible();
      const maxIdx = Math.max(0, cards.length - vis);
      if (index > maxIdx) index = 0;
      if (index < 0) index = maxIdx;
      const isRtl = document.documentElement.getAttribute('dir') === 'rtl';
      const pct = (100 / vis) * index * (isRtl ? 1 : -1);
      track.style.transform = `translateX(${pct}%)`;

      if (dotsWrap) {
        dotsWrap.innerHTML = '';
        for (let i = 0; i <= maxIdx; i++) {
          const d = document.createElement('button');
          d.className = 'slider-dot' + (i === index ? ' active' : '');
          d.setAttribute('aria-label', `Water slide ${i + 1}`);
          d.addEventListener('click', () => { index = i; update(); });
          dotsWrap.appendChild(d);
        }
      }
    }

    if (prevBtn) prevBtn.addEventListener('click', () => { index--; update(); });
    if (nextBtn) nextBtn.addEventListener('click', () => { index++; update(); });
    window.addEventListener('resize', update);
    update();
  }

  function initHoverExpand() {
    const cards = Array.from(document.querySelectorAll('.hover-expand-card'));
    if (!cards.length) return;
    cards.forEach((card) => {
      const activate = () => {
        cards.forEach((c) => c.classList.remove('active'));
        card.classList.add('active');
      };
      card.addEventListener('mouseenter', activate);
      card.addEventListener('click', activate);
    });
  }

  function initParallaxNight() {
    const cards = document.querySelectorAll('.parallax-card');
    if (!cards.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    window.addEventListener('scroll', () => {
      cards.forEach((card, i) => {
        const rect = card.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
          const offset = (rect.top - window.innerHeight / 2) * (i % 2 === 0 ? 0.03 : -0.03);
          card.style.transform = `translateY(${offset.toFixed(1)}px)`;
        }
      });
    }, { passive: true });
  }

  function initHome2Forms() {
    const visitForm = document.getElementById('planVisitForm');
    if (visitForm) {
      const passSel = document.getElementById('plannerPassSelect');
      const qtyIn = document.getElementById('plannerQtyInput');
      const liveEst = document.getElementById('plannerLiveEstimate');
      const updatePlannerTotal = () => {
        if (!passSel || !qtyIn || !liveEst) return;
        const total = Number(passSel.value || 49) * Math.max(1, Number(qtyIn.value || 1));
        liveEst.textContent = `Total: $${total}`;
      };
      if (passSel) passSel.addEventListener('change', updatePlannerTotal);
      if (qtyIn) qtyIn.addEventListener('input', updatePlannerTotal);
      updatePlannerTotal();

      visitForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const alertEl = document.getElementById('planVisitAlert');
        if (alertEl) alertEl.classList.remove('d-none');
      });
    }

    const addonCards = Array.from(document.querySelectorAll('.addon-toggle-card'));
    const addonTotalBadge = document.getElementById('addonTotalBadge');
    if (addonCards.length && addonTotalBadge) {
      const updateAddons = () => {
        let sum = 0;
        let count = 0;
        addonCards.forEach((c) => {
          if (c.classList.contains('is-selected')) {
            sum += Number(c.dataset.addonPrice || 0);
            count++;
          }
        });
        addonTotalBadge.textContent = `${count} Selected (+$${sum})`;
      };
      addonCards.forEach((card) => {
        card.addEventListener('click', () => {
          card.classList.toggle('is-selected');
          const status = card.querySelector('.addon-status');
          if (status) status.textContent = card.classList.contains('is-selected') ? 'Added' : 'Add';
          updateAddons();
        });
      });
      updateAddons();
    }

    const groupForm = document.getElementById('groupVisitForm');
    if (groupForm) {
      let groupCount = 0;
      groupForm.addEventListener('submit', (e) => {
        e.preventDefault();
        groupCount++;
        const countEl = document.getElementById('dashGroupCount');
        if (countEl) countEl.textContent = String(groupCount);
        const alertEl = document.getElementById('groupVisitAlert');
        if (alertEl) alertEl.classList.remove('d-none');
      });
    }

    const contactForm = document.getElementById('contactPageForm');
    if (contactForm) {
      contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const alertEl = document.getElementById('contactPageAlert');
        if (alertEl) alertEl.classList.remove('d-none');
        contactForm.reset();
      });
    }
  }

  /* --------------------------------------------------------------------------
     10. NEWSLETTER & AUTH FORM VALIDATION (LOGIN & SIGNUP)
     -------------------------------------------------------------------------- */
  function initNewsletter() {
    document.querySelectorAll('.footer-newsletter-form').forEach((form) => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = form.querySelector('input[type="email"]');
        const msg = form.parentElement.querySelector('.newsletter-feedback');
        if (!input || !input.value.trim()) return;
        if (msg) {
          msg.textContent = 'Thank you! You are subscribed to AQUAVISTA PARK updates.';
          msg.classList.remove('d-none');
        }
        input.value = '';
      });
    });
  }

  function initPasswordToggles() {
    document.querySelectorAll('[data-toggle-password]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = document.getElementById(btn.getAttribute('data-toggle-password'));
        if (!target) return;
        const isPwd = target.type === 'password';
        target.type = isPwd ? 'text' : 'password';
        const icon = btn.querySelector('i');
        if (icon) icon.className = isPwd ? 'bi bi-eye-slash' : 'bi bi-eye';
      });
    });
  }

  function initLoginForm() {
    const form = document.getElementById('visitorLoginForm');
    if (!form) return;

    const emailEl = document.getElementById('loginEmail');
    const pwdEl = document.getElementById('loginPassword');
    const statusEl = document.getElementById('loginStatusAlert');
    const submitBtn = document.getElementById('loginSubmitBtn');
    const forgotLink = document.getElementById('forgotPasswordLink');

    if (forgotLink) {
      forgotLink.addEventListener('click', (e) => {
        e.preventDefault();
        statusEl.className = 'alert alert-info mt-3';
        statusEl.textContent = 'Password reset requires a connected backend authentication service.';
      });
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailRegex.test(emailEl.value.trim())) {
        emailEl.classList.add('is-invalid');
        valid = false;
      } else {
        emailEl.classList.remove('is-invalid');
      }

      if (pwdEl.value.trim().length < 6) {
        pwdEl.classList.add('is-invalid');
        valid = false;
      } else {
        pwdEl.classList.remove('is-invalid');
      }

      if (!valid) {
        statusEl.className = 'alert alert-danger mt-3';
        statusEl.textContent = 'Please fix the highlighted fields before continuing.';
        return;
      }

      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Validating...';

      setTimeout(() => {
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'Login';
        statusEl.className = 'alert alert-warning mt-3';
        statusEl.innerHTML = '<strong>Frontend Validation Passed:</strong> Real visitor authentication and redirect will activate once connected to your backend API.';
      }, 700);
    });
  }

  function initSignupForm() {
    const form = document.getElementById('visitorSignupForm');
    if (!form) return;

    const nameEl = document.getElementById('signupName');
    const emailEl = document.getElementById('signupEmail');
    const mobileEl = document.getElementById('signupMobile');
    const pwdEl = document.getElementById('signupPassword');
    const confirmEl = document.getElementById('signupConfirmPassword');
    const countryEl = document.getElementById('signupCountry');
    const termsEl = document.getElementById('signupTerms');
    const strengthFill = document.getElementById('passwordStrengthFill');
    const strengthText = document.getElementById('passwordStrengthText');
    const confirmBox = document.getElementById('signupSuccessPanel');
    const submitBtn = document.getElementById('signupSubmitBtn');

    if (pwdEl && strengthFill) {
      pwdEl.addEventListener('input', () => {
        const val = pwdEl.value;
        let score = 0;
        if (val.length >= 8) score++;
        if (/[A-Z]/.test(val)) score++;
        if (/[0-9]/.test(val)) score++;
        if (/[^A-Za-z0-9]/.test(val)) score++;

        const widths = ['0%', '25%', '50%', '75%', '100%'];
        const colors = ['transparent', '#EF4444', '#F59E0B', '#13B8D5', '#10B981'];
        const labels = ['Enter a password', 'Weak', 'Fair', 'Good', 'Strong'];
        strengthFill.style.width = widths[score];
        strengthFill.style.backgroundColor = colors[score];
        if (strengthText) strengthText.textContent = labels[score];
      });
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;

      const checks = [
        [nameEl, nameEl.value.trim().length >= 2],
        [emailEl, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailEl.value.trim())],
        [mobileEl, /^[+\d\s()-]{7,18}$/.test(mobileEl.value.trim())],
        [pwdEl, pwdEl.value.length >= 8],
        [confirmEl, confirmEl.value === pwdEl.value && confirmEl.value.length > 0],
        [countryEl, countryEl.value !== ''],
        [termsEl, termsEl.checked]
      ];

      checks.forEach(([el, ok]) => {
        el.classList.toggle('is-invalid', !ok);
        if (!ok) valid = false;
      });

      if (!valid) return;

      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Preparing...';

      setTimeout(() => {
        form.classList.add('d-none');
        if (confirmBox) confirmBox.classList.remove('d-none');
      }, 650);
    });
  }

  /* --------------------------------------------------------------------------
     11. RIDES PAGE FILTERING
     -------------------------------------------------------------------------- */
  function initRidesFilter() {
    const filterBtns = document.querySelectorAll('[data-ride-filter]');
    const rideItems = document.querySelectorAll('[data-ride-category]');
    if (!filterBtns.length || !rideItems.length) return;

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.dataset.rideFilter;
        filterBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        rideItems.forEach((item) => {
          const match = cat === 'all' || item.dataset.rideCategory === cat;
          item.classList.toggle('d-none', !match);
        });
      });
    });

    document.querySelectorAll('.ride-catalog-card[data-title]').forEach((card) => {
      card.addEventListener('click', () => {
        openAttractionModal(
          card.dataset.title,
          card.dataset.category,
          card.dataset.desc,
          card.dataset.img,
          card.dataset.stats
        );
      });
    });

    const heightSlider = document.getElementById('visitorHeightSlider');
    const heightReadout = document.getElementById('visitorHeightReadout');
    const heightSummary = document.getElementById('heightUnlockedSummary');
    const heightProgressBar = document.getElementById('heightProgressBar');
    const heightProgressText = document.getElementById('heightProgressText');
    const heightPresets = document.querySelectorAll('[data-height-preset]');
    const unlockPills = document.querySelectorAll('[data-min-height]');
    if (heightSlider && heightReadout && unlockPills.length) {
      const updateHeight = () => {
        const cm = Number(heightSlider.value);
        let count = 0;
        heightReadout.textContent = `${cm} cm`;
        unlockPills.forEach((pill) => {
          const min = Number(pill.dataset.minHeight);
          const ok = cm >= min;
          if (ok) count++;
          pill.classList.toggle('is-unlocked', ok);
          pill.classList.toggle('is-locked', !ok);
          const status = pill.querySelector('.unlock-badge');
          if (status) status.textContent = ok ? 'Unlocked' : `Needs ${min}cm+`;
        });
        const pct = Math.round((count / unlockPills.length) * 100);
        if (heightSummary) heightSummary.textContent = `${count} / ${unlockPills.length} Unlocked`;
        if (heightProgressBar) heightProgressBar.style.width = `${pct}%`;
        if (heightProgressText) heightProgressText.textContent = `${pct}% Park Access`;
        heightPresets.forEach((b) => b.classList.toggle('active', Number(b.dataset.heightPreset) === cm));
      };
      heightPresets.forEach((btn) => {
        btn.addEventListener('click', () => {
          heightSlider.value = btn.dataset.heightPreset;
          updateHeight();
        });
      });
      heightSlider.addEventListener('input', updateHeight);
      updateHeight();
    }

    const telCards = Array.from(document.querySelectorAll('.telemetry-ride-card'));
    const telImg = document.getElementById('telemetryPreviewImg');
    const telBadge = document.getElementById('telemetryPreviewBadge');
    if (telCards.length && telImg && telBadge) {
      telCards.forEach((card) => {
        const activate = () => {
          telCards.forEach((c) => c.classList.remove('active'));
          card.classList.add('active');
          telImg.src = card.dataset.telImg;
          telBadge.innerHTML = card.dataset.telBadge;
        };
        card.addEventListener('mouseenter', activate);
        card.addEventListener('click', activate);
      });
    }
  }

  /* --------------------------------------------------------------------------
     12. WATER PARK WAVE AUTO-CYCLE
     -------------------------------------------------------------------------- */
  function initWaveAutoCycle() {
    const items = Array.from(document.querySelectorAll('.wave-gallery-grid .wave-item'));
    if (!items.length) return;

    let active = 2;
    let timer = null;

    function updateWave(idx) {
      active = (idx + items.length) % items.length;
      items.forEach((item, i) => {
        const dist = Math.abs(i - active);
        item.classList.toggle('is-spotlight', dist === 0);
        item.classList.toggle('is-neighbor', dist === 1);
      });
    }

    function start() {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      stop();
      timer = setInterval(() => updateWave(active + 1), 2600);
    }

    function stop() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    }

    items.forEach((item, i) => {
      item.addEventListener('mouseenter', () => { stop(); updateWave(i); });
      item.addEventListener('mouseleave', start);
      item.addEventListener('click', () => { stop(); updateWave(i); });
    });

    updateWave(active);
    start();
  }

  /* --------------------------------------------------------------------------
     13. VISITOR DASHBOARD TAB NAVIGATION
     -------------------------------------------------------------------------- */
  function initDashboardTabs() {
    const tabBtns = Array.from(document.querySelectorAll('[data-dash-tab]'));
    const panels = Array.from(document.querySelectorAll('[data-dash-panel]'));
    if (!tabBtns.length || !panels.length) return;

    function activateTab(tabId) {
      tabBtns.forEach((b) => b.classList.toggle('active', b.dataset.dashTab === tabId));
      panels.forEach((p) => p.classList.toggle('d-none', p.dataset.dashPanel !== tabId));
      const offcanvasEl = document.getElementById('dashMobileSidebar');
      if (offcanvasEl && typeof bootstrap !== 'undefined') {
        const inst = bootstrap.Offcanvas.getInstance(offcanvasEl);
        if (inst) inst.hide();
      }
    }

    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => activateTab(btn.dataset.dashTab));
    });

    document.querySelectorAll('[data-dash-jump]').forEach((btn) => {
      btn.addEventListener('click', () => activateTab(btn.dataset.dashJump));
    });

    const profileForm = document.getElementById('dashProfileForm');
    if (profileForm) {
      profileForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const alertEl = document.getElementById('dashProfileAlert');
        if (alertEl) alertEl.classList.remove('d-none');
      });
    }
  }

  /* --------------------------------------------------------------------------
     INIT ALL
     -------------------------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', () => {
    initThemeAndDirection();
    initNavbar();
    initImageFallbacks();
    initScrollReveal();
    initBackToTop();
    initScaleSlider();
    initMaskCards();
    initLightbox();
    initTestimonials();
    initFAQ();
    initTicketBooking();
    initHome2Orbit();
    initHexGrid();
    initStackCards();
    initOvalSlider();
    initHoverExpand();
    initParallaxNight();
    initHome2Forms();
    initNewsletter();
    initPasswordToggles();
    initLoginForm();
    initSignupForm();
    initRidesFilter();
    initWaveAutoCycle();
    initDashboardTabs();
  });
})();
