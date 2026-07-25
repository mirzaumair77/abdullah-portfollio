/**
 * =============================================================
 * KAIRO VOSS PORTFOLIO — MAIN SCRIPT
 * Vanilla JS only. No external dependencies.
 *
 * Table of Contents:
 * 1. Utility helpers
 * 2. Header scroll behaviour (shrink + blur)
 * 3. Mobile menu toggle
 * 4. Scroll progress bar (timeline playhead)
 * 5. Smooth anchor scroll + active nav link tracking
 * 6. Intersection Observer reveal engine
 * 7. Number counter animation
 * 8. Skill progress bar animation
 * 9. Hero typing effect
 * 10. Mouse parallax for floating shapes
 * 11. Button ripple micro-interaction
 * 12. Portfolio filter tabs
 * 13. Testimonial slider
 * 14. FAQ accordion
 * 15. Contact form validation
 * 16. Back to top button
 * 17. Footer year + init
 * =============================================================
 */

(function () {
  'use strict';

  /* ============================================================
     1. UTILITY HELPERS
     ============================================================ */
  const qs = (selector, scope) => (scope || document).querySelector(selector);
  const qsa = (selector, scope) => Array.from((scope || document).querySelectorAll(selector));
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /** Clamp a number between a min and max value. */
  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

  /* ============================================================
     2. HEADER SCROLL BEHAVIOUR
     Adds `.is-scrolled` once the user scrolls past a threshold,
     which triggers the blur + shrink transition defined in CSS.
     ============================================================ */
  function initHeaderScroll() {
    const header = qs('#js-header');
    if (!header) return;

    const SCROLL_THRESHOLD = 40;

    const onScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > SCROLL_THRESHOLD);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ============================================================
     3. MOBILE MENU TOGGLE
     ============================================================ */
  function initMobileMenu() {
    const hamburger = qs('#js-hamburger');
    const menu = qs('#js-mobile-menu');
    if (!hamburger || !menu) return;

    const closeMenu = () => {
      hamburger.classList.remove('is-active');
      hamburger.setAttribute('aria-expanded', 'false');
      menu.classList.remove('is-open');
      menu.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    };

    const openMenu = () => {
      hamburger.classList.add('is-active');
      hamburger.setAttribute('aria-expanded', 'true');
      menu.classList.add('is-open');
      menu.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    };

    hamburger.addEventListener('click', () => {
      const isOpen = menu.classList.contains('is-open');
      isOpen ? closeMenu() : openMenu();
    });

    qsa('[data-mobile-link]', menu).forEach((link) => {
      link.addEventListener('click', closeMenu);
    });
  }

  /* ============================================================
     4. SCROLL PROGRESS BAR
     Fills a horizontal playhead based on how far the page has
     been scrolled, styled in CSS as an edit-timeline ruler.
     ============================================================ */
  function initScrollProgress() {
    const playhead = qs('#js-progress-playhead');
    if (!playhead) return;

    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      playhead.style.width = `${clamp(progress, 0, 100)}%`;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();
  }

  /* ============================================================
     5. SMOOTH ANCHOR SCROLL + ACTIVE NAV LINK
     ============================================================ */
  function initSmoothScrollAndActiveNav() {
    const navLinks = qsa('[data-nav-link]');
    const header = qs('#js-header');
    const headerHeight = header ? header.offsetHeight : 0;

    navLinks.forEach((link) => {
      link.addEventListener('click', (event) => {
        const targetId = link.getAttribute('href');
        if (!targetId || targetId.charAt(0) !== '#') return;
        const target = qs(targetId);
        if (!target) return;

        event.preventDefault();
        const top = target.getBoundingClientRect().top + window.scrollY - headerHeight + 1;

        window.scrollTo({
          top,
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
        });
      });
    });

    const sections = qsa('main section[id]');
    if (!sections.length) return;

    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
          });
        });
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: 0 }
    );

    sections.forEach((section) => navObserver.observe(section));
  }

  /* ============================================================
     6. INTERSECTION OBSERVER REVEAL ENGINE
     Any element with [data-reveal] is animated into place the
     first time it enters the viewport. Also drives the
     timeline connector line-drawing effect.
     ============================================================ */
  function initRevealEngine() {
    const revealEls = qsa('[data-reveal]');
    const timelineItems = qsa('.timeline__item');
    if (!revealEls.length && !timelineItems.length) return;

    if (prefersReducedMotion) {
      revealEls.forEach((el) => el.classList.add('is-visible'));
      timelineItems.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -8% 0px' }
    );

    revealEls.forEach((el) => observer.observe(el));
    timelineItems.forEach((el) => observer.observe(el));
  }

  /* ============================================================
     7. NUMBER COUNTER ANIMATION
     Animates statistics from 0 to their target value once
     visible, using requestAnimationFrame for smooth easing.
     ============================================================ */
  function animateCounter(el) {
    const target = parseFloat(el.dataset.target || '0');
    const suffix = el.dataset.suffix || '';
    const duration = 1600;
    let startTime = null;

    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      const progress = clamp((timestamp - startTime) / duration, 0, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out-cubic
      const value = Math.floor(eased * target);
      el.textContent = `${value}${suffix}`;

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = `${target}${suffix}`;
      }
    }

    requestAnimationFrame(step);
  }

  function initCounters() {
    const counters = qsa('[data-counter]');
    if (!counters.length) return;

    if (prefersReducedMotion) {
      counters.forEach((el) => {
        el.textContent = `${el.dataset.target}${el.dataset.suffix || ''}`;
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateCounter(entry.target);
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.6 }
    );

    counters.forEach((el) => observer.observe(el));
  }

  /* ============================================================
     8. SKILL PROGRESS BAR ANIMATION
     ============================================================ */
  function initSkillBars() {
    const bars = qsa('[data-progress]');
    if (!bars.length) return;

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const bar = entry.target;
          const percent = bar.dataset.percent || '0';
          requestAnimationFrame(() => {
            bar.style.width = `${percent}%`;
          });
          obs.unobserve(bar);
        });
      },
      { threshold: 0.4 }
    );

    bars.forEach((bar) => observer.observe(bar));
  }

  /* ============================================================
     9. HERO TYPING EFFECT
     Cycles through a list of roles, typing and deleting each
     one to reinforce Kairo's range as an editor.
     ============================================================ */
  function initTypingEffect() {
    const el = qs('#js-typing-text');
    if (!el) return;

    if (prefersReducedMotion) {
      el.textContent = 'Editor · Colorist · Storyteller';
      return;
    }

    const roles = ['Video Editor.', 'Colorist.', 'Motion Designer.', 'Storyteller.'];
    let roleIndex = 0;
    let charIndex = 0;
    let isDeleting = false;

    const TYPE_SPEED = 70;
    const DELETE_SPEED = 40;
    const HOLD_TIME = 1400;

    function tick() {
      const currentRole = roles[roleIndex];

      if (!isDeleting) {
        charIndex += 1;
        el.textContent = currentRole.slice(0, charIndex);

        if (charIndex === currentRole.length) {
          isDeleting = true;
          setTimeout(tick, HOLD_TIME);
          return;
        }
        setTimeout(tick, TYPE_SPEED);
      } else {
        charIndex -= 1;
        el.textContent = currentRole.slice(0, charIndex);

        if (charIndex === 0) {
          isDeleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
        }
        setTimeout(tick, isDeleting ? DELETE_SPEED : TYPE_SPEED);
      }
    }

    tick();
  }

  /* ============================================================
     10. MOUSE PARALLAX FOR FLOATING SHAPES
     ============================================================ */
  function initMouseParallax() {
    const container = qs('[data-parallax-container]');
    const shapes = qsa('[data-float]');
    if (!container || !shapes.length || prefersReducedMotion) return;

    container.addEventListener('mousemove', (event) => {
      const { innerWidth, innerHeight } = window;
      const xRatio = (event.clientX / innerWidth - 0.5) * 2;
      const yRatio = (event.clientY / innerHeight - 0.5) * 2;

      shapes.forEach((shape, index) => {
        const strength = (index + 1) * 8;
        shape.style.transform = `translate(${xRatio * strength}px, ${yRatio * strength}px)`;
      });
    });
  }

  /* ============================================================
     11. BUTTON RIPPLE MICRO-INTERACTION
     Sets CSS custom properties for the click origin so the
     ripple pseudo-element in CSS expands from that point.
     ============================================================ */
  function initButtonRipple() {
    const buttons = qsa('.btn');

    buttons.forEach((btn) => {
      btn.addEventListener('pointerdown', (event) => {
        const rect = btn.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) * 100;
        const y = ((event.clientY - rect.top) / rect.height) * 100;

        btn.style.setProperty('--ripple-x', `${x}%`);
        btn.style.setProperty('--ripple-y', `${y}%`);
        btn.classList.add('is-rippling');

        window.setTimeout(() => btn.classList.remove('is-rippling'), 500);
      });
    });
  }

  /* ============================================================
     12. PORTFOLIO FILTER TABS
     Filters project cards by data-category with a smooth
     fade/scale transition instead of an abrupt display swap.
     ============================================================ */
  function initWorkFilters() {
    const filterGroup = qs('[data-filter-group]');
    const items = qsa('[data-filter-items] > *');
    if (!filterGroup || !items.length) return;

    filterGroup.addEventListener('click', (event) => {
      const button = event.target.closest('[data-filter]');
      if (!button) return;

      qsa('[data-filter]', filterGroup).forEach((btn) => {
        btn.classList.remove('is-active');
        btn.setAttribute('aria-selected', 'false');
      });
      button.classList.add('is-active');
      button.setAttribute('aria-selected', 'true');

      const filterValue = button.dataset.filter;

      items.forEach((item) => {
        const matches = filterValue === 'all' || item.dataset.category === filterValue;
        item.classList.toggle('is-hidden', !matches);
      });
    });
  }

  /* ============================================================
     13. TESTIMONIAL SLIDER
     Lightweight carousel: translates the track and rebuilds
     dot navigation. Includes autoplay with pause on hover.
     ============================================================ */
  function initTestimonialSlider() {
    const slider = qs('[data-slider]');
    const track = qs('[data-slider-track]', slider);
    const items = qsa('[data-slider-item]', slider);
    const prevBtn = qs('#js-slider-prev');
    const nextBtn = qs('#js-slider-next');
    const dotsWrap = qs('#js-slider-dots');
    if (!slider || !track || !items.length) return;

    let current = 0;
    let autoplayId = null;

    items.forEach((_, index) => {
      const dot = document.createElement('button');
      dot.classList.add('testimonial-slider__dot');
      dot.setAttribute('aria-label', `Go to testimonial ${index + 1}`);
      dot.addEventListener('click', () => goTo(index));
      dotsWrap.appendChild(dot);
    });

    const dots = qsa('.testimonial-slider__dot', dotsWrap);

    function render() {
      track.style.transform = `translateX(-${current * 100}%)`;
      dots.forEach((dot, index) => dot.classList.toggle('is-active', index === current));
    }

    function goTo(index) {
      current = (index + items.length) % items.length;
      render();
    }

    function next() { goTo(current + 1); }
    function prev() { goTo(current - 1); }

    function startAutoplay() {
      if (prefersReducedMotion) return;
      stopAutoplay();
      autoplayId = window.setInterval(next, 6000);
    }

    function stopAutoplay() {
      if (autoplayId) window.clearInterval(autoplayId);
    }

    nextBtn.addEventListener('click', () => { next(); startAutoplay(); });
    prevBtn.addEventListener('click', () => { prev(); startAutoplay(); });
    slider.addEventListener('mouseenter', stopAutoplay);
    slider.addEventListener('mouseleave', startAutoplay);

    render();
    startAutoplay();
  }

  /* ============================================================
     14. FAQ ACCORDION
     Smooth height animation is handled by CSS grid-template-rows;
     JS only toggles state classes and aria attributes.
     ============================================================ */
  function initAccordion() {
    const items = qsa('[data-accordion] .accordion__item');
    if (!items.length) return;

    items.forEach((item) => {
      const trigger = qs('.accordion__trigger', item);

      trigger.addEventListener('click', () => {
        const isOpen = item.classList.contains('is-open');

        items.forEach((other) => {
          other.classList.remove('is-open');
          qs('.accordion__trigger', other).setAttribute('aria-expanded', 'false');
        });

        if (!isOpen) {
          item.classList.add('is-open');
          trigger.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }

  /* ============================================================
     15. CONTACT FORM VALIDATION
     Simple client-side validation with inline error states.
     Prevents actual submission since there is no backend here.
     ============================================================ */
  function initContactForm() {
    const form = qs('#js-contact-form');
    if (!form) return;

    const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    function validateField(field) {
      const group = field.closest('.form-group');
      let isValid = field.checkValidity();

      if (field.type === 'email' && field.value) {
        isValid = EMAIL_PATTERN.test(field.value);
      }

      group.classList.toggle('is-invalid', !isValid);
      return isValid;
    }

    qsa('input, textarea, select', form).forEach((field) => {
      field.addEventListener('blur', () => validateField(field));
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();

      const fields = qsa('input, textarea, select', form);
      const allValid = fields.map(validateField).every(Boolean);

      if (!allValid) return;

      form.classList.add('is-submitted');
      form.reset();

      window.setTimeout(() => form.classList.remove('is-submitted'), 5000);
    });
  }

  /* ============================================================
     16. BACK TO TOP BUTTON
     ============================================================ */
  function initBackToTop() {
    const button = qs('#js-back-to-top');
    if (!button) return;

    const onScroll = () => {
      button.classList.toggle('is-visible', window.scrollY > 600);
    };

    button.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ============================================================
     17. FOOTER YEAR + INIT
     ============================================================ */
  function initFooterYear() {
    const yearEl = qs('#js-year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();
  }

  function init() {
    initHeaderScroll();
    initMobileMenu();
    initScrollProgress();
    initSmoothScrollAndActiveNav();
    initRevealEngine();
    initCounters();
    initSkillBars();
    initTypingEffect();
    initMouseParallax();
    initButtonRipple();
    initWorkFilters();
    initTestimonialSlider();
    initAccordion();
    initContactForm();
    initBackToTop();
    initFooterYear();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
