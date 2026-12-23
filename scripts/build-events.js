#!/usr/bin/env node
/**
 * Builds the events pages from content/events/*.json.
 *
 *   npm run build:events
 *
 * Writes events/index.html (the listing, served at /events) and one
 * events/<slug>.html per event (served at /events/<slug>). The generated
 * files are committed, so the site still deploys with no build step.
 *
 * To add an event: copy an existing JSON file in content/events/, change
 * the fields, run the command above and commit the result.
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const dataDir = path.join(root, 'content', 'events');
const outDir = path.join(root, 'events');
const SITE = 'https://www.fullvolumelive.com';
const FORM_KEY = 'ceda5191-7426-4e77-84bf-3ce47eda93f3'; // Web3Forms, public by design
const FALLBACK_EMAIL = 'info@fullvolumelive.com';
const ASSET_V = { css: 25, js: 11 };

const esc = (s) => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// The icon sprite (logo included) is lifted from the home page so both stay in sync.
const home = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const sprite = home.slice(home.indexOf('  <!-- Icon sprite -->'), home.indexOf('  <!-- ============ HEADER ============ -->'));

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const parts = (iso) => {
  const d = new Date(`${iso}T00:00:00Z`);
  return { day: DAYS[d.getUTCDay()], date: d.getUTCDate(), month: MONTHS[d.getUTCMonth()], year: d.getUTCFullYear() };
};

const head = ({ title, description, url, image, draft }) => `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="theme-color" content="#211f1d">
${draft ? '  <meta name="robots" content="noindex, nofollow">\n' : ''}  <link rel="canonical" href="${SITE}${url}">

  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Full Volume">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${SITE}${url}">
  <meta property="og:image" content="${SITE}${image || '/assets/img/og.jpg'}">
  <meta name="twitter:card" content="summary_large_image">

  <link rel="icon" href="/assets/favicon.svg?v=2" type="image/svg+xml">
  <link rel="preload" href="/assets/fonts/inter-tight-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/assets/fonts/inter-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/assets/css/styles.css?v=${ASSET_V.css}">
  <script>document.documentElement.classList.add('js');</script>
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>

${sprite}`;

// Same menu and footer as the home page, with links pointing back to its sections.
const NAV = [['/#work', 'Work'], ['/#talent', 'Talent'], ['/#impact', 'Impact'], ['/#partners', 'Partners'], ['/events', 'Events']];
const MENU = [['/#about', 'Who we are'], ['/#services', 'What we do'], ['/#work', 'Selected work'], ['/#talent', 'Talent'], ['/#impact', 'Impact'], ['/#partners', 'Partners'], ['/events', 'Events'], ['/#contact', 'Get in touch']];
const FOOT = [['/#about', 'Who we are'], ['/#services', 'What we do'], ['/#work', 'Selected work'], ['/#talent', 'Talent'], ['/#partners', 'Partners'], ['/events', 'Events'], ['/#contact', 'Get in touch']];
const current = (href) => (href === '/events' ? ' class="is-current" aria-current="page"' : '');

const header = ({ cta }) => `  <header class="site-header" id="top">
    <div class="wrap site-header__inner">
      <a class="logo" href="/" aria-label="Full Volume, home">
        <svg class="logo__img" viewBox="0 0 582 300" aria-hidden="true"><use href="#i-logo"/></svg>
      </a>

      <nav class="nav" aria-label="Primary">
${NAV.map(([href, label]) => `        <a href="${href}"${current(href)}>${esc(label)}</a>`).join('\n')}
      </nav>

      <a class="btn btn--tan btn--sm header-cta" href="${cta.href}"${cta.external ? ' target="_blank" rel="noopener"' : ''}>${esc(cta.label)} <svg aria-hidden="true"><use href="#i-up"/></svg></a>

      <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu">
        <span class="menu-btn__icon" aria-hidden="true"><i></i><i></i><i></i></span>
        <span class="menu-btn__label">Menu</span>
      </button>
    </div>
  </header>

  <div class="menu" id="menu" hidden>
    <nav class="menu__nav wrap" aria-label="Mobile">
${MENU.map(([href, label], i) => `      <a href="${href}"><span>${String(i + 1).padStart(2, '0')}</span>${esc(label)}</a>`).join('\n')}
    </nav>
    <div class="wrap menu__foot">
      <a class="btn btn--tan" href="${cta.href}"${cta.external ? ' target="_blank" rel="noopener"' : ''}>${esc(cta.label)} <svg aria-hidden="true"><use href="#i-up"/></svg></a>
      <p>Brands. Experiences. Talent.</p>
    </div>
  </div>
`;

const footer = () => `  <footer class="site-footer">
    <div class="wrap site-footer__grid">
      <div>
        <a class="logo logo--lg" href="/" aria-label="Full Volume, home">
          <svg class="logo__img" viewBox="0 0 582 300" aria-hidden="true"><use href="#i-logo"/></svg>
        </a>
        <p class="site-footer__tag">Brands. Experiences. Talent.</p>
      </div>
      <nav class="site-footer__nav" aria-label="Footer">
${FOOT.map(([href, label]) => `        <a href="${href}">${esc(label)}</a>`).join('\n')}
      </nav>
    </div>
    <div class="wrap site-footer__base">
      <p>© <span data-year>2026</span> Full Volume.</p>
      <a class="totop" href="#top">Back to top <span aria-hidden="true">⌃</span></a>
    </div>
  </footer>

  <script src="/assets/js/main.js?v=${ASSET_V.js}" defer></script>
</body>
</html>
`;

// Photo if the event has one, otherwise a type panel so the layout still holds.
const media = (ev, cls) => (ev.image
  ? `<div class="${cls}"><img src="${esc(ev.cardImage || ev.image)}" alt="${esc(ev.imageAlt || ev.headline)}" style="object-position:${esc(ev.imagePosition || 'center 20%')}"></div>`
  : `<div class="${cls} is-empty" role="img" aria-label="${esc(ev.name)}"><span>${esc(ev.headline)}</span></div>`);

// The event page's one form. Its wording and optional fields come from the event's data file.
// Turns any email address in already-escaped text into a mailto link.
const linkEmails = (html) => html.replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g, (m) => `<a href="mailto:${m}">${m}</a>`);

const formSection = (ev, many) => `    <!-- The page's one form. Its wording and optional fields come from the event's data file. -->
    <section class="section section--tan contact" id="${esc(ev.form.id || 'enquire')}" aria-labelledby="form-title">
      <div class="wrap contact__grid">
        <div class="contact__copy">
          <p class="eyebrow eyebrow--ink" data-reveal>${esc(ev.form.eyebrow)}</p>
          <h2 class="h2" id="form-title" data-reveal>${esc(ev.form.heading)}</h2>
          <p class="lede" data-reveal>${esc(ev.form.text)}</p>
${ev.form.sponsorLink ? `          <p class="ev-aside" data-reveal><a href="/#contact">${esc(ev.form.sponsorLink)} <svg aria-hidden="true"><use href="#i-arrow"/></svg></a></p>
` : ''}${ev.form.contactLine ? `          <p class="ev-aside ev-aside--text" data-reveal>${esc(ev.form.contactLine)} <a href="mailto:${esc(ev.form.contactEmail || FALLBACK_EMAIL)}">${esc(ev.form.contactEmail || FALLBACK_EMAIL)}</a></p>
` : ''}        </div>

        <form class="form" data-form action="https://api.web3forms.com/submit" method="post" novalidate data-reveal
              data-fallback-email="${FALLBACK_EMAIL}"${ev.form.sheetUrl ? `
              data-sheet-url="${esc(ev.form.sheetUrl)}"` : ''}
              data-success="${esc(ev.form.success)}">
          <input type="hidden" name="access_key" value="${FORM_KEY}">
          <input type="hidden" name="subject" value="${esc(ev.form.subject)}: ${esc(ev.name)}">
          <input type="hidden" name="from_name" value="Full Volume website">
          <input type="hidden" name="event" value="${esc(ev.name)}">
          <input type="hidden" name="form" value="${esc(ev.form.kind || ev.form.subject)}">
          <div class="field">
            <label for="t-first">First name</label>
            <input id="t-first" name="first_name" type="text" placeholder="First name" autocomplete="given-name" required>
            <p class="field__error" id="t-first-error" hidden>Please add your first name.</p>
          </div>
          <div class="field">
            <label for="t-last">Last name</label>
            <input id="t-last" name="last_name" type="text" placeholder="Last name" autocomplete="family-name" required>
            <p class="field__error" id="t-last-error" hidden>Please add your last name.</p>
          </div>
          <div class="field">
            <label for="t-email">Email address</label>
            <input id="t-email" name="email" type="email" placeholder="${esc(ev.form.emailPlaceholder || 'you@email.com')}" autocomplete="email" inputmode="email" required>
            <p class="field__error" id="t-email-error" hidden>Please add a valid email address.</p>
          </div>
          <div class="field">
            <label for="t-phone">Phone number</label>
            <input id="t-phone" name="phone" type="tel" placeholder="Phone number" autocomplete="tel" inputmode="tel" required>
            <p class="field__error" id="t-phone-error" hidden>Please add a phone number.</p>
          </div>
${ev.form.organisationLabel ? `          <div class="field${many ? '' : ' field--full'}">
            <label for="t-org">${esc(ev.form.organisationLabel)}</label>
            <input id="t-org" name="organisation" type="text" placeholder="${esc(ev.form.organisationPlaceholder || '')}" autocomplete="organization" required>
            <p class="field__error" id="t-org-error" hidden>${esc(ev.form.organisationError || 'Please tell us who you’re with.')}</p>
          </div>
` : ''}${many ? `          <div class="field${ev.form.organisationLabel ? '' : ' field--full'}">
            <label for="t-city">${esc(ev.form.cityLabel || 'City')}</label>
            <div class="select">
              <select id="t-city" name="city" required>
                <option value="">Select a city</option>
${ev.form.cityAllOption ? `                <option>${esc(ev.form.cityAllOption)}</option>\n` : ''}${ev.stops.map((s) => `                <option>${esc(s.city)}</option>`).join('\n')}
              </select>
            </div>
            <p class="field__error" id="t-city-error" hidden>Please choose a city.</p>
          </div>
` : `          <input type="hidden" name="city" value="${esc(ev.stops[0].city)}">
`}${ev.form.messageLabel ? `          <div class="field field--full">
            <label for="t-message">${esc(ev.form.messageLabel)}</label>
            <textarea id="t-message" name="message" rows="3" placeholder="${esc(ev.form.messagePlaceholder || '')}"></textarea>
          </div>
` : ''}          <div class="hp" aria-hidden="true">
            <label for="t-botcheck">Leave this unticked</label>
            <input id="t-botcheck" name="botcheck" type="checkbox" tabindex="-1" autocomplete="off">
          </div>
          <button class="btn btn--ink btn--lg field--full" type="submit">
            <span data-submit-label>${esc(ev.form.submitLabel)}</span> <svg aria-hidden="true"><use href="#i-up"/></svg>
          </button>
${ev.form.note ? `          <p class="form__note field--full">${esc(ev.form.note)}</p>
` : ''}          <p class="form__status field--full" role="status" aria-live="polite" hidden></p>
        </form>
      </div>
    </section>
`;

const eventPage = (ev) => {
  const many = ev.stops.length > 1;
  const cta = ev.tickets.url
    ? { href: ev.tickets.url, label: ev.tickets.label, external: true }
    : { href: ev.form ? `#${ev.form.id || 'enquire'}` : '#dates', label: ev.tickets.label };
  const ctaAttrs = cta.external ? ' target="_blank" rel="noopener"' : '';
  // Poster text for the hero. Falls back to the event's name fields.
  const poster = ev.poster || { overline: ev.kicker, title: ev.headline };
  // 'cover' = a wide artwork (which may carry its own lettering); the default is a portrait photo.
  const cover = ev.heroStyle === 'cover' && ev.image;

  const stops = ev.stops.map((s) => {
    const p = parts(s.date);
    const action = s.ticketUrl
      ? `<a class="stop__cta" href="${esc(s.ticketUrl)}" target="_blank" rel="noopener">${esc(ev.tickets.label)} <svg aria-hidden="true"><use href="#i-arrow"/></svg></a>`
      : (ev.form && ev.form.cityLabel
        ? `<a class="stop__cta" href="#${esc(ev.form.id || 'enquire')}" data-city="${esc(s.city)}">${esc(ev.tickets.label)} <svg aria-hidden="true"><use href="#i-arrow"/></svg></a>`
        : `<span class="stop__soon">${esc(ev.tickets.soonLabel || 'Tickets soon')}</span>`);
    return `          <li class="stop" data-reveal>
            <time class="stop__date" datetime="${s.date}"><span>${p.day.slice(0, 3)}</span><b>${p.date}</b><span>${p.month.slice(0, 3)}</span></time>
            <div class="stop__body">
              <h3>${esc(s.city)}</h3>
              <p>${esc(s.dateText || `${p.day}, ${p.date} ${p.month} ${p.year}`)}${s.time ? ` · ${esc(s.time)}` : ''}${s.venue && !s.address ? ` · ${esc(s.venue)}` : ''}</p>${s.address ? `
              <p class="stop__venue"><b>${esc(s.venue || '')}</b>${esc(s.address)}</p>` : ''}
            </div>
            ${action}
          </li>`;
  }).join('\n');

  return `${head({ title: `${ev.name} | Full Volume Events`, description: ev.description, url: `/events/${ev.slug}`, image: ev.shareImage || ev.image, draft: ev.draft })}${header({ cta })}
  <main id="main">

    <!-- Poster-style hero: face large and centred, poster text, then the buttons -->
    <section class="ph${ev.image ? '' : ' ph--empty'}${poster.kicker ? ' ph--kicker' : ''}${cover ? ' ph--cover' : ''}" aria-labelledby="event-title" style="--focus-x:${esc(ev.imageFocusX || '50%')};--chars:${Math.max(poster.title.length, 6)};--band-chars:${Math.max((poster.band || '').length, 18)}${cover && ev.imageRatio ? `;--ratio:${Number(ev.imageRatio)}` : ''}${ev.accent ? `;--amber:${esc(ev.accent)}` : ''}${ev.accentText ? `;--band-text:${esc(ev.accentText)}` : ''}${ev.imageTop != null ? `;--top-d:${Number(ev.imageTop)}` : ''}${ev.imageTopMobile != null ? `;--top-m:${Number(ev.imageTopMobile)}` : ''}${ev.imageZoom != null ? `;--zoom:${Number(ev.imageZoom)}` : ''}">
${ev.image ? `      <div class="ph__backdrop" aria-hidden="true"><img src="${esc(ev.imageSmall || ev.image)}" alt=""></div>
      <div class="ph__photo"><img src="${esc(ev.image)}"${ev.imageSmall ? (cover
        ? ` srcset="${(ev.imageSet || [{ src: ev.imageSmall, width: 1200 }, { src: ev.image, width: 2000 }]).map((i) => `${esc(i.src)} ${Number(i.width)}w`).join(', ')}" sizes="(min-width: 700px) 100vw, 200vw"`
        : ` srcset="${esc(ev.imageSmall)} 960w, ${esc(ev.image)} 1440w" sizes="(min-width: 700px) 1200px, 200vw"`) : ''} alt="${esc(ev.imageAlt || ev.headline)}" fetchpriority="high"></div>
      <span class="ph__ring ph__ring--a" aria-hidden="true"></span>
      <span class="ph__ring ph__ring--b" aria-hidden="true"></span>
` : ''}      <div class="wrap ph__content">
        <h1 class="ph__h1" id="event-title">
          ${cover ? `<span class="ph__sr">${esc(ev.name)}. </span>` : ''}${poster.kicker ? `<span class="ph__kicker">${esc(poster.kicker)}</span>` : ''}
          ${poster.overline ? `<span class="ph__overline">${esc(poster.overline)}</span>` : ''}
          <span class="ph__title">${esc(poster.title)}</span>
          ${poster.band ? `<span class="ph__band"><span>${esc(poster.band)}</span></span>` : ''}
        </h1>
        ${poster.strap ? `<p class="ph__strap"><span>${esc(poster.strap)}</span></p>` : ''}
${(ev.partners || []).length ? `        <div class="ph__logos${ev.partners.length + (ev.showFullVolumeLogo ? 1 : 0) > 2 ? ' ph__logos--many' : ''}">
          <span class="ph__logos-label">${esc(ev.partnersLabel || 'Presented by')}</span>
${ev.partners.map((pt) => `          <img src="${esc(pt.logo)}" alt="${esc(pt.name)}"${pt.scale ? ` style="--s:${Number(pt.scale)}"` : ''}>`).join('\n          <i aria-hidden="true"></i>\n')}${ev.showFullVolumeLogo ? `
          <i aria-hidden="true"></i>
          <svg class="logo__img" viewBox="0 0 582 300" role="img" aria-label="Full Volume"><use href="#i-logo"/></svg>` : ''}
        </div>` : ''}
${(ev.credits || []).map((c) => `        <div class="ph__credit">
          <span class="ph__logos-label">${esc(c.label)}</span>
          <img src="${esc(c.logo)}" alt="${esc(c.name)}">
        </div>
`).join('')}        <div class="ph__actions">
          <a class="btn btn--tan btn--lg" href="${cta.href}"${ctaAttrs}>${esc(cta.label)} <svg aria-hidden="true"><use href="#i-up"/></svg></a>
          <a class="btn btn--ghost btn--lg" href="#dates">${many ? 'See tour dates' : 'Date and venue'}</a>
        </div>
      </div>
    </section>

    <!-- About the event: carries the rest of the details -->
    <section class="section section--black ev-about-wrap" id="about" aria-labelledby="about-title">
      <div class="wrap ev-about">
        <div>
          <p class="eyebrow eyebrow--tan" data-reveal>${esc(ev.name)}</p>
          <h2 class="h2" id="about-title" data-reveal>${esc(ev.about.heading)}</h2>
${ev.tagline ? `          <p class="ev-about__tagline" data-reveal>${esc(ev.tagline)}</p>
` : ''}        </div>
        <div class="ev-about__copy">
          <dl class="ev-facts" data-reveal>
            <div><dt>When</dt><dd>${esc(ev.dateLabel)}</dd></div>
            <div><dt>Where</dt><dd>${esc(ev.locationLabel)}</dd></div>
            <div><dt>Tickets</dt><dd>${esc(ev.tickets.status)}</dd></div>
          </dl>
${ev.about.paragraphs.map((p, i) => `          <p class="${i === 0 ? 'lede' : 'body'}" data-reveal>${esc(p)}</p>`).join('\n')}
        </div>
      </div>
    </section>

${ev.bio ? `    <!-- About the talent -->
    <section class="section section--cream" aria-labelledby="bio-title">
      <div class="wrap ev-bio">
${ev.bio.image ? `        <figure class="ev-bio__media" data-reveal><img src="${esc(ev.bio.image)}" alt="${esc(ev.bio.imageAlt || '')}" loading="lazy" decoding="async"></figure>
` : ''}        <div class="ev-bio__copy">
          ${ev.bio.eyebrow ? `<p class="eyebrow" data-reveal>${esc(ev.bio.eyebrow)}</p>` : ''}
          <h2 class="h2" id="bio-title" data-reveal>${esc(ev.bio.heading)}</h2>
${ev.bio.paragraphs.map((p, i) => `          <p class="${i === 0 ? 'lede' : 'body'}" data-reveal>${esc(p)}</p>`).join('\n')}
          <a class="btn btn--ink btn--lg" href="${cta.href}"${ctaAttrs} data-reveal>${esc(cta.label)} <svg aria-hidden="true"><use href="#i-up"/></svg></a>
        </div>
      </div>
    </section>

` : ''}    <!-- Dates. Dark when it follows the light bio section, light otherwise. -->
    <section class="section section--${ev.bio ? 'ink' : 'cream'}" id="dates" aria-labelledby="dates-title">
      <div class="wrap">
        <header class="section-head">
          <p class="eyebrow${ev.bio ? ' eyebrow--tan' : ''}" data-reveal>${esc(ev.dateLabel)}</p>
          <h2 class="h2" id="dates-title" data-reveal>${esc(ev.datesHeading || (many ? 'Tour dates' : 'Date and venue'))}</h2>
        </header>
        <ol class="stops${many ? ' stops--wide' : ''}">
${stops}
        </ol>
${(ev.notes || []).length ? `        <p class="ev-notes" data-reveal>${linkEmails(esc(ev.notes.join(' ')))}</p>
` : ''}      </div>
    </section>

${ev.form ? formSection(ev, many) : ''}  </main>

${footer()}`;
};

const indexPage = (events) => {
  const cards = events.map((ev) => `          <li data-reveal>
            <a class="ev-card" href="/events/${ev.slug}">
              ${media(ev, 'ev-card__media')}
              <div class="ev-card__body">
                <p class="eyebrow eyebrow--tan">${esc(ev.eyebrow)}</p>
                <h2 class="ev-card__title">${ev.kicker ? `<span>${esc(ev.kicker)}</span>` : ''}${esc(ev.headline)}</h2>
                <p class="ev-card__meta">${esc(ev.dateLabel)} · ${esc(ev.locationLabel)}</p>
                <span class="btn btn--tan">View event <svg aria-hidden="true"><use href="#i-up"/></svg></span>
              </div>
            </a>
          </li>`).join('\n');

  return `${head({
    title: 'Events | Full Volume',
    description: 'Tours, shows and live experiences from Full Volume.',
    url: '/events',
    draft: events.every((ev) => ev.draft),
  })}${header({ cta: { href: '/#contact', label: 'Make some noise' } })}
  <main id="main">
    <section class="page-hero" aria-labelledby="events-title">
      <div class="wrap">
        <p class="eyebrow eyebrow--tan">Events</p>
        <h1 class="page-hero__title" id="events-title">On stage.<span class="tan">In your city.</span></h1>
        <p class="lede">Tours, shows and one-night-only experiences from Full Volume. New dates land here first.</p>
      </div>
    </section>

    <section class="ev-list" aria-label="Upcoming events">
      <div class="wrap">
        <ul class="ev-cards">
${cards}
        </ul>
      </div>
    </section>
  </main>

${footer()}`;
};

const events = fs.readdirSync(dataDir)
  .filter((f) => f.endsWith('.json'))
  .map((f) => JSON.parse(fs.readFileSync(path.join(dataDir, f), 'utf8')))
  // A stop marked "hidden": true stays in the data file but is left off the site.
  .map((ev) => {
    const stops = ev.stops.filter((s) => !s.hidden);
    if (!stops.length) throw new Error(`${ev.slug}: every stop is hidden; an event needs at least one visible stop`);
    return { ...ev, stops };
  })
  .sort((a, b) => a.stops[0].date.localeCompare(b.stops[0].date));

fs.mkdirSync(outDir, { recursive: true });
for (const f of fs.readdirSync(outDir)) if (f.endsWith('.html')) fs.unlinkSync(path.join(outDir, f));
fs.writeFileSync(path.join(outDir, 'index.html'), indexPage(events));
for (const ev of events) fs.writeFileSync(path.join(outDir, `${ev.slug}.html`), eventPage(ev));
const published = events.filter((ev) => !ev.draft);
const urls = ['/', ...(published.length ? ['/events'] : []), ...published.map((ev) => `/events/${ev.slug}`)];
fs.writeFileSync(path.join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE}${u}</loc></url>`).join('\n')}
</urlset>
`);
console.log(`Built /events and ${events.length} event page(s): ${events.map((e) => e.slug).join(', ')}`);
