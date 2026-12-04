(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pad = (n) => String(n).padStart(2, '0');

  /* ---------- Header state ---------- */
  const header = $('.site-header');
  const onScroll = () => header.classList.toggle('is-stuck', window.scrollY > 24);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Mobile menu ---------- */
  const menu = $('#menu');
  const menuBtn = $('.menu-btn');
  const menuLabel = $('.menu-btn__label');

  const setMenu = (open) => {
    menu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuLabel.textContent = open ? 'Close' : 'Menu';
    document.body.classList.toggle('is-locked', open);
    document.documentElement.classList.toggle('menu-open', open);
    if (open) {
      const first = $('a', menu);
      if (first) first.focus({ preventScroll: true });
    }
  };

  menuBtn.addEventListener('click', () => setMenu(menu.hidden));
  menu.addEventListener('click', (e) => {
    if (e.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !menu.hidden) {
      setMenu(false);
      menuBtn.focus();
    }
  });
  window.matchMedia('(min-width: 1000px)').addEventListener('change', (e) => {
    if (e.matches && !menu.hidden) setMenu(false);
  });

  /* ---------- Current section in the nav ---------- */
  const navLinks = $$('.nav a[href^="#"]'); // same-page links only
  const linkFor = new Map(navLinks.map((a) => [a.getAttribute('href').slice(1), a]));
  if ('IntersectionObserver' in window && navLinks.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((a) => a.classList.remove('is-current'));
          const link = linkFor.get(entry.target.id);
          if (link) link.classList.add('is-current');
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    $$('main section[id]').forEach((s) => spy.observe(s));
  }

  /* ---------- Reveal on scroll ---------- */
  const revealEls = $$('[data-reveal]');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    // Stagger siblings that enter together.
    const groups = new Map();
    revealEls.forEach((el) => {
      const list = groups.get(el.parentElement) || [];
      el.style.setProperty('--d', `${Math.min(list.length, 6) * 70}ms`);
      list.push(el);
      groups.set(el.parentElement, list);
    });
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );
    revealEls.forEach((el) => io.observe(el));
  }

  /* ---------- Work filter ---------- */
  const chips = $$('.chip[data-filter]');
  const cases = $$('.case[data-cat]');
  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const filter = chip.dataset.filter;
      chips.forEach((c) => {
        const active = c === chip;
        c.classList.toggle('is-active', active);
        c.setAttribute('aria-pressed', String(active));
      });
      cases.forEach((card) => {
        const show = filter === 'all' || card.dataset.cat === filter;
        card.classList.toggle('is-out', !show);
        card.classList.remove('is-in');
        if (show) {
          card.classList.add('is-visible');
          void card.offsetWidth; // restart the entrance animation
          card.classList.add('is-in');
        }
      });
    });
  });

  /* ---------- Talent carousel ---------- */
  $$('[data-carousel]').forEach((root) => {
    const track = $('[data-carousel-track]', root);
    const items = $$(':scope > li', track);
    const prev = $('[data-carousel-prev]', root);
    const next = $('[data-carousel-next]', root);
    const from = $('[data-carousel-from]', root);
    const to = $('[data-carousel-to]', root);
    const total = $('[data-carousel-total]', root);
    const thumb = $('[data-carousel-thumb]', root);
    if (!track || !items.length) return;

    total.textContent = pad(items.length);

    const step = () => {
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      return items[0].getBoundingClientRect().width + gap;
    };

    const update = () => {
      const max = track.scrollWidth - track.clientWidth;
      const x = Math.min(Math.max(track.scrollLeft, 0), max);
      const rect = track.getBoundingClientRect();
      const style = getComputedStyle(track);
      const left = rect.left + parseFloat(style.paddingLeft);
      const right = rect.right - parseFloat(style.paddingRight);

      // Count cards that are at least 60% inside the visible lane.
      const visible = [];
      items.forEach((item, i) => {
        const r = item.getBoundingClientRect();
        const overlap = Math.min(r.right, right) - Math.max(r.left, left);
        if (overlap >= r.width * 0.6) visible.push(i);
      });
      if (visible.length) {
        from.textContent = pad(visible[0] + 1);
        to.textContent = pad(visible[visible.length - 1] + 1);
      }

      prev.disabled = x <= 2;
      next.disabled = x >= max - 2;

      const ratio = track.clientWidth / track.scrollWidth;
      thumb.style.width = `${Math.min(ratio, 1) * 100}%`;
      thumb.style.left = `${max > 0 ? (x / max) * (1 - ratio) * 100 : 0}%`;
    };

    const go = (dir) => {
      track.scrollBy({ left: dir * step(), behavior: reduceMotion ? 'auto' : 'smooth' });
    };

    prev.addEventListener('click', () => go(-1));
    next.addEventListener('click', () => go(1));
    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    });

    let ticking = false;
    track.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => { update(); ticking = false; });
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  });

  /* ---------- Stats: count up once real figures are set ---------- */
  const stats = $$('.stat dd');
  const hasFigures = stats.some((el) => el.dataset.value);

  if (hasFigures) {
    const format = (n) => n.toLocaleString('en-CA');
    const run = (el) => {
      const target = Number(el.dataset.value);
      const suffix = el.dataset.suffix || '';
      if (!Number.isFinite(target)) return;
      if (reduceMotion) { el.textContent = format(target) + suffix; return; }
      const start = performance.now();
      const duration = 1400;
      const tick = (now) => {
        const t = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = format(Math.round(target * eased)) + suffix;
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    stats.forEach((el) => {
      if (!el.dataset.value) return;
      el.textContent = `0${el.dataset.suffix || ''}`;
      if (!('IntersectionObserver' in window)) { run(el); return; }
      const io = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) { run(el); io.disconnect(); }
      }, { threshold: 0.6 });
      io.observe(el);
    });
  }

  /* ---------- Service links preselect the form ---------- */
  const serviceSelect = $('#f-service');
  $$('[data-service]').forEach((link) => {
    link.addEventListener('click', () => {
      if (serviceSelect) serviceSelect.value = link.dataset.service;
    });
  });

  /* ---------- Links that preselect a form option ---------- */
  const preselect = (attr, selectId) => {
    const select = $(selectId);
    $$(`[data-${attr}]`).forEach((link) => {
      link.addEventListener('click', () => {
        if (!select) return;
        select.value = link.dataset[attr];
        select.dispatchEvent(new Event('change', { bubbles: true }));
      });
    });
  };
  preselect('city', '#t-city');

  /* ---------- Forms (home page enquiries and event forms) ---------- */
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const isValid = (input) => {
    const value = input.value.trim();
    if (input.type === 'email') return emailRe.test(value);
    if (input.type === 'tel') return value.replace(/\D/g, '').length >= 7;
    if (input.tagName === 'TEXTAREA') return value.length > 9;
    if (input.tagName === 'SELECT') return value !== '';
    return value.length > 1;
  };

  $$('form[data-form]').forEach((form) => {
    const status = $('.form__status', form);
    const submit = $('button[type="submit"]', form);
    const label = $('[data-submit-label]', form);
    const idleLabel = label.textContent;
    const successText = form.dataset.success || "Thanks, that's with us now. We'll be in touch shortly.";

    // Every required field that has an error message beside it gets validated.
    const errorFor = (input) => $('.field__error', input.closest('.field'));
    const fields = $$('[required]', form).filter((input) => errorFor(input));

    const check = (input) => {
      const error = errorFor(input);
      const ok = isValid(input);
      input.setAttribute('aria-invalid', String(!ok));
      if (ok) input.removeAttribute('aria-describedby');
      else input.setAttribute('aria-describedby', error.id);
      error.hidden = ok;
      return ok;
    };

    fields.forEach((input) => {
      input.addEventListener('blur', () => { if (input.value) check(input); });
      input.addEventListener(input.tagName === 'SELECT' ? 'change' : 'input', () => {
        if (input.getAttribute('aria-invalid') === 'true') check(input);
      });
    });

    const say = (message, isError = false) => {
      status.textContent = message;
      status.classList.toggle('is-error', isError);
      status.hidden = false;
    };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      status.hidden = true;

      const results = fields.map(check);
      if (results.includes(false)) {
        const firstBad = $('[aria-invalid="true"]', form);
        if (firstBad) firstBad.focus();
        return;
      }

      const data = new FormData(form);
      if (data.get('botcheck')) return; // honeypot ticked: not a person
      Array.from(data.keys()).forEach((key) => { if (data.get(key) === '') data.delete(key); });
      submit.disabled = true;
      label.textContent = 'Sending…';

      // Email route (Web3Forms). A plain form post, so the browser sends it without a preflight.
      const sendEmail = async () => {
        const res = await fetch(form.action, { method: 'POST', headers: { Accept: 'application/json' }, body: data });
        const result = await res.json().catch(() => ({}));
        if (!res.ok || result.success !== true) throw new Error(`Email route failed: ${res.status}`);
      };
      // Sheet route (Google Apps Script web app): adds the signup as a row in a spreadsheet.
      const sendToSheet = async () => {
        const row = new URLSearchParams();
        data.forEach((value, key) => { if (key !== 'access_key' && key !== 'botcheck') row.append(key, value); });
        row.append('page', window.location.href);
        const res = await fetch(form.dataset.sheetUrl, { method: 'POST', body: row });
        const result = await res.json().catch(() => ({}));
        if (!res.ok || result.ok !== true) throw new Error(`Sheet route failed: ${res.status}`);
      };

      try {
        // With a sheet connected it is the main store; email is the fallback if the sheet can't be reached.
        if (form.dataset.sheetUrl) await sendToSheet().catch(sendEmail);
        else await sendEmail();
        form.reset();
        say(successText);
      } catch (err) {
        say(`We couldn't send that just now. Please email us at ${form.dataset.fallbackEmail} instead.`, true);
      } finally {
        submit.disabled = false;
        label.textContent = idleLabel;
      }
    });
  });

  /* ---------- Footer year ---------- */
  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
