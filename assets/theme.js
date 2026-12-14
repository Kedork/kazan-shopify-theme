/* ============================================
   KAZAN STUDIO — Theme JavaScript
   ============================================ */

(function() {
  'use strict';

  /* --- Mobile Menu --- */
  const mobileToggle = document.querySelector('[data-mobile-toggle]');
  const mobileNav = document.querySelector('[data-mobile-nav]');

  if (mobileToggle && mobileNav) {
    // While open, Tab cycles between the toggle (now "Close menu") and the
    // menu's links, Escape closes, and focus goes back to the toggle (US-7.3).
    const openLabel = mobileToggle.getAttribute('aria-label');
    const closeLabel = mobileToggle.dataset.closeLabel || openLabel;
    const navLinks = Array.prototype.slice.call(mobileNav.querySelectorAll('a'));

    function setMenu(open, returnFocus) {
      mobileNav.classList.toggle('is-open', open);
      mobileToggle.setAttribute('aria-expanded', open);
      mobileToggle.setAttribute('aria-label', open ? closeLabel : openLabel);
      document.body.style.overflow = open ? 'hidden' : '';
      if (open && navLinks[0]) navLinks[0].focus();
      if (!open && returnFocus) mobileToggle.focus();
    }

    mobileToggle.addEventListener('click', function() {
      setMenu(!mobileNav.classList.contains('is-open'), true);
    });

    // Close on link click
    navLinks.forEach(function(link) {
      link.addEventListener('click', function() { setMenu(false, false); });
    });

    document.addEventListener('keydown', function(e) {
      if (!mobileNav.classList.contains('is-open')) return;
      if (e.key === 'Escape') {
        setMenu(false, true);
      } else if (e.key === 'Tab') {
        const stops = [mobileToggle].concat(navLinks);
        const i = stops.indexOf(document.activeElement);
        const next = e.shiftKey ? (i <= 0 ? stops.length - 1 : i - 1) : (i === stops.length - 1 ? 0 : i + 1);
        e.preventDefault();
        stops[next].focus();
      }
    });
  }

  /* --- Header height, for pages whose first section must clear the fixed header (US-7.3) --- */
  const siteHeader = document.querySelector('.site-header');
  if (siteHeader) {
    const setHeaderHeight = function() {
      document.documentElement.style.setProperty('--header-h', siteHeader.offsetHeight + 'px');
    };
    setHeaderHeight();
    if ('ResizeObserver' in window) new ResizeObserver(setHeaderHeight).observe(siteHeader);
  }

  /* --- Sticky Header Background --- */
  // "Transparent over the hero": clear at the top, the scheme's background once scrolled.
  const header = document.querySelector('[data-header]');
  if (header && header.hasAttribute('data-transparent')) {
    function updateHeader() {
      header.classList.toggle('site-header--transparent', window.scrollY <= 80);
    }
    window.addEventListener('scroll', updateHeader, { passive: true });
    updateHeader();
  }

  /* --- Product Image Gallery --- */
  const thumbnails = document.querySelectorAll('[data-thumbnail]');
  const mainImage = document.getElementById('main-product-image');

  if (thumbnails.length > 0 && mainImage) {
    thumbnails.forEach(function(thumb) {
      thumb.addEventListener('click', function() {
        // Update active state
        thumbnails.forEach(function(t) { t.classList.remove('is-active'); });
        thumb.classList.add('is-active');

        // Swap image with fade
        mainImage.style.opacity = '0';
        setTimeout(function() {
          mainImage.src = thumb.dataset.imageUrl;
          mainImage.alt = thumb.dataset.imageAlt || '';
          mainImage.style.opacity = '1';
        }, 300);
      });
    });
  }

  /* --- Variant Select (e.g. gift card amounts) --- */
  const variantSelect = document.querySelector('[data-variant-select]');
  const priceEl = document.querySelector('[data-product-price]');
  if (variantSelect && priceEl) {
    variantSelect.addEventListener('change', function() {
      const opt = variantSelect.options[variantSelect.selectedIndex];
      if (opt && opt.dataset.price) priceEl.textContent = opt.dataset.price;
    });
  }

  /* --- Collection Sort --- */
  const sortSelect = document.querySelector('[data-sort-select]');
  if (sortSelect) {
    sortSelect.addEventListener('change', function() {
      var url = new URL(window.location.href);
      url.searchParams.set('sort_by', this.value);
      window.location.href = url.toString();
    });
  }

  /* --- Commission Panel Toggle --- */
  const commissionToggle = document.querySelector('.commission-toggle');
  const commissionPanel = document.getElementById('commission-panel');

  if (commissionToggle && commissionPanel) {
    commissionToggle.addEventListener('click', function() {
      const isOpen = commissionPanel.classList.toggle('is-open');
      commissionToggle.setAttribute('aria-expanded', isOpen);
      // inert keeps the closed form out of the Tab order and the accessibility tree (US-7.3).
      commissionPanel.inert = !isOpen;
      if (isOpen) {
        commissionPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });

    // Auto-open panel after successful form submission
    if (commissionPanel.querySelector('.commission-success')) {
      commissionPanel.classList.add('is-open');
      commissionToggle.setAttribute('aria-expanded', 'true');
      commissionPanel.inert = false;
    }
  }

  /* --- Smooth scroll for anchor links --- */
  document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
    anchor.addEventListener('click', function(e) {
      var target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* --- Load / scroll reveal ---
     Adds .is-visible as elements enter the viewport. Grids stagger their
     children. Skipped entirely when motion is reduced or IO is unsupported
     (the CSS hidden state is gated the same way, so content stays visible). */
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !reduceMotion) {
    var SINGLES = [
      '.hero__content', '.featured-collection__header', '.collection-list__header',
      '.collections-index__header', '.collection-card', '.image-with-text__content',
      '.rich-text', '.newsletter .page-width', '.collection-page__header',
      '.related-products__header', '.faq-page__header', '.faq-section',
      '.contact-section__info'
    ];
    var GROUPS = [
      '.featured-collection .grid', '.collection-page .grid', '.related-products .grid'
    ];

    var io = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        if (el.hasAttribute('data-reveal-group')) {
          Array.prototype.forEach.call(el.children, function(child, i) {
            child.style.transitionDelay = (i * 70) + 'ms';
            child.classList.add('is-visible');
          });
        } else {
          el.classList.add('is-visible');
        }
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

    SINGLES.forEach(function(sel) {
      document.querySelectorAll(sel).forEach(function(el) { io.observe(el); });
    });
    GROUPS.forEach(function(sel) {
      document.querySelectorAll(sel).forEach(function(el) {
        el.setAttribute('data-reveal-group', '');
        io.observe(el);
      });
    });
  }

  /* --- Product image lightbox --- */
  var lightboxTrigger = document.querySelector('[data-main-image]');
  var lightboxMainImg = document.getElementById('main-product-image');

  if (lightboxTrigger && lightboxMainImg) {
    var lightbox, lightboxClose;
    var closeLabel = lightboxTrigger.getAttribute('data-close-label') || 'Close';

    function lightboxHiRes(src) {
      if (!src) return src;
      return src.replace(/([?&]width=)\d+/, function(match, prefix) {
        return prefix + '1600';
      });
    }

    function closeLightbox() {
      if (lightbox && lightbox.classList.contains('is-open')) {
        lightbox.classList.remove('is-open');
        document.body.style.overflow = '';
        // After this key event ends, or the Enter that pressed Close would also press the photo.
        setTimeout(function() { lightboxTrigger.focus(); }, 0);
      }
    }

    function openLightbox() {
      if (!lightbox) {
        lightbox = document.createElement('div');
        lightbox.className = 'lightbox color-ink';
        lightbox.setAttribute('role', 'dialog');
        lightbox.setAttribute('aria-modal', 'true');
        lightboxClose = document.createElement('button');
        lightboxClose.className = 'lightbox__close';
        lightboxClose.type = 'button';
        lightboxClose.textContent = closeLabel + ' ✕';
        lightboxClose.setAttribute('aria-label', closeLabel);
        lightbox.appendChild(lightboxClose);
        lightbox.appendChild(document.createElement('img'));
        lightbox.addEventListener('click', closeLightbox);
        document.body.appendChild(lightbox);
      }
      var img = lightbox.querySelector('img');
      img.src = lightboxHiRes(lightboxMainImg.currentSrc || lightboxMainImg.src);
      img.alt = lightboxMainImg.alt || '';
      lightbox.setAttribute('aria-label', img.alt);
      document.body.style.overflow = 'hidden';
      requestAnimationFrame(function() {
        lightbox.classList.add('is-open');
        lightboxClose.focus();
      });
    }

    lightboxTrigger.addEventListener('click', openLightbox);
    document.addEventListener('keydown', function(e) {
      if (!lightbox || !lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLightbox();
      // The close button is the dialog's only control: Tab stays on it (US-7.3).
      if (e.key === 'Tab') { e.preventDefault(); lightboxClose.focus(); }
    });
  }

})();
