import { project } from '../content/project.mjs';
import { photos, gallery } from '../content/photos.mjs';

const allPhotos = new Map(photos.map(photo => [photo.id, photo]));
const topNav = ['mission', 'methods', 'fieldwork', 'outreach', 'impact'];
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const paragraphs = values => values.map(value => `<p>${escape(value)}</p>`).join('');
const list = values => `<ul class="line-list">${values.map(value => `<li>${escape(value)}</li>`).join('')}</ul>`;
const sectionTitle = ({ label, title, intro }) => `<p class="eyebrow">${escape(label)}</p><h2>${escape(title)}</h2>${intro ? `<p class="lede">${escape(intro)}</p>` : ''}`;

function publicLink(value) {
  const path = String(value ?? '').trim();
  if (/^https?:\/\//i.test(path)) return path;
  if (/^(?!\/\/)[./a-zA-Z0-9][\w./%?=#&+-]*$/.test(path)) return path;
  return '';
}

function mark(prefix) {
  return `<img src="${prefix}brand.svg" width="39" height="39" alt=""><span>Agro<span>Qoru</span></span>`;
}

function imageData(id, context) {
  const photo = allPhotos.get(id);
  const asset = context.assets[id];
  if (!photo || !asset) return null;
  const variants = Object.values(asset.variants).sort((a, b) => a.width - b.width);
  return { ...photo[context.lang], position: photo.position, category: photo.category, variants, largest: variants.at(-1) };
}

function picture(id, context, { hero = false, sizes = '(max-width: 650px) 100vw, 45vw' } = {}) {
  const photo = imageData(id, context);
  if (!photo) return '';
  const fallback = photo.variants[Math.min(1, photo.variants.length - 1)];
  const srcset = photo.variants.map(item => `${context.prefix}${item.file} ${item.width}w`).join(', ');
  return `<img src="${context.prefix}${fallback.file}" srcset="${srcset}" sizes="${sizes}" width="${fallback.width}" height="${fallback.height}" alt="${escape(photo.alt)}" style="object-position:${escape(photo.position)}" ${hero ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}>`;
}

function photoFigure(id, context, cssClass = '') {
  const photo = imageData(id, context);
  if (!photo) return '';
  return `<figure class="photo-figure ${cssClass}">${picture(id, context)}<figcaption>${escape(photo.caption)}</figcaption></figure>`;
}

function header({ t, lang, prefix }) {
  const links = topNav.map(id => `<a href="#${id}">${escape(t.navigation[id])}</a>`).join('');
  const languages = [
    ['en', lang === 'en' ? './index.html' : '../index.html', 'English'],
    ['az', lang === 'az' ? './index.html' : 'az/index.html', 'Azərbaycanca'],
  ].map(([code, href, name]) => `<a href="${href}" hreflang="${code}" lang="${code}" aria-label="${name}" data-language ${code === lang ? 'aria-current="page"' : ''}>${code.toUpperCase()}</a>`).join('');
  return `<a class="skip" href="#main">${escape(t.skip)}</a>
  <header class="site-header">
    <div class="header-inner wrap">
      <a class="wordmark" href="#home" aria-label="AgroQoru">${mark(prefix)}</a>
      <button type="button" class="menu-toggle" aria-expanded="false" aria-controls="main-nav" hidden><span aria-hidden="true"></span>${escape(t.menu)}</button>
      <nav id="main-nav" class="main-nav" aria-label="${escape(t.menu)}">${links}<a class="nav-contact" href="#contact">${escape(t.navigation.contact)}</a></nav>
      <nav class="language" aria-label="${escape(t.languages)}">${languages}</nav>
    </div>
  </header>`;
}

function hero(context) {
  const { t } = context;
  const hasPhoto = imageData('hero', context);
  return `<section class="hero ${hasPhoto ? '' : 'hero-unillustrated'}" id="home" aria-labelledby="hero-title">
    <div class="hero-copy">
      <p class="eyebrow">${escape(t.hero.label)}</p>
      <h1 id="hero-title">${escape(t.hero.lines[0])} <em>${escape(t.hero.lines[1])}</em></h1>
      <p class="hero-intro">${escape(t.hero.intro)}</p>
      <div class="actions"><a class="button button-gold" href="#mission">${escape(t.hero.mission)}</a><a class="button button-outline" href="#fieldwork">${escape(t.hero.fieldwork)}</a></div>
    </div>
    ${hasPhoto ? `<figure class="hero-media">${picture('hero', context, { hero: true, sizes: '(max-width: 760px) 100vw, 53vw' })}<figcaption>${escape(t.hero.credit)}</figcaption></figure>` : ''}
  </section>`;
}

function mission(context) {
  const { t } = context;
  const photo = photoFigure('method-field', context, 'mission-image');
  return `<section id="mission" class="section mission">
    <div class="wrap mission-grid ${photo ? '' : 'text-only'}">
      <div>${sectionTitle(t.mission)}<p>${escape(t.mission.body)}</p>
        <ul class="themes">${t.mission.themes.map(theme => `<li>${escape(theme)}</li>`).join('')}</ul></div>
      ${photo}
    </div>
  </section>`;
}

function records(items, context) {
  return items.filter(item => item.published === true && item[context.lang]);
}

function resourceLinks(items, lang) {
  return items.filter(item => item[lang]?.title && publicLink(item.url)).map(item => `<li><a href="${escape(publicLink(item.url))}">${escape(item[lang].title)}</a></li>`).join('');
}

function methods(context) {
  const { t, lang, prefix } = context;
  const definitions = [
    { key: 'chestnut', photo: 'cover-detail' },
    { key: 'apple', illustration: 'apple.svg' },
    ...(project.crops ?? []).filter(item => item.published === true),
  ];
  const findings = records(project.findings, context);
  const cards = definitions.map(item => {
    const crop = item[lang] ?? t.methods[item.key];
    if (!crop) return '';
    const photo = item.photo ? picture(item.photo, context) : '';
    const art = item.illustration ? `<img src="${prefix}${escape(item.illustration)}" alt="" width="480" height="320" loading="lazy" decoding="async">` : '';
    return `<article class="method-card">
      ${photo || art ? `<div class="method-media ${photo ? '' : 'illustration'}">${photo || art}</div>` : ''}
      <div class="method-copy"><p class="status-label">${escape(crop.status)}</p><h3>${escape(crop.title)}</h3><p>${escape(crop.body)}</p>
        ${crop.caution ? `<aside class="method-note">${escape(crop.caution)}</aside>` : ''}
        ${crop.extra ? `<details><summary>${escape(crop.detail)}</summary><p>${escape(crop.extra)}</p></details>` : ''}
      </div>
    </article>`;
  }).join('');
  return `<section id="methods" class="section methods"><div class="wrap">
    <div class="section-intro">${sectionTitle(t.methods)}</div><div class="method-grid">${cards}</div>
    ${findings.length ? `<div class="records"><h3>${escape(t.methods.findings)}</h3>${findings.map(item => `<article><h4>${escape(item[lang].title)}</h4><p>${escape(item[lang].summary)}</p>${item.source && publicLink(item.source.url) ? `<a href="${escape(publicLink(item.source.url))}">${escape(item.source[lang])}</a>` : ''}</article>`).join('')}</div>` : ''}
  </div></section>`;
}

function fieldArchive(context) {
  const { t, prefix } = context;
  const ids = gallery.filter(id => imageData(id, context));
  if (ids.length === 0) return `<div class="archive"><h3>${escape(t.fieldwork.gallery)}</h3><p>${escape(t.fieldwork.archiveUnavailable)}</p></div>`;
  const filters = Object.entries(t.fieldwork.filters).filter(([key]) => key === 'all' || ids.some(id => allPhotos.get(id).category === key));
  const figures = ids.map(id => {
    const item = imageData(id, context);
    return `<figure class="gallery-item" data-category="${escape(item.category)}">
      <a class="gallery-photo" href="${prefix}${item.largest.file}" data-photo aria-label="${escape(t.fieldwork.open)} — ${escape(item.caption)}">
        ${picture(id, context, { sizes: '(max-width: 520px) 100vw, (max-width: 860px) 50vw, 33vw' })}<span aria-hidden="true">+</span>
      </a><figcaption>${escape(item.caption)}</figcaption>
    </figure>`;
  }).join('');
  return `<div class="archive">
    <div class="archive-heading"><h3>${escape(t.fieldwork.gallery)}</h3>
      <div class="filters" hidden>${filters.map(([key, label]) => `<button type="button" data-filter="${key}" aria-pressed="${key === 'all'}">${escape(label)}</button>`).join('')}</div>
    </div>
    <div class="gallery-grid">${figures}</div>
    <button type="button" class="button button-line archive-more" data-more data-show="${escape(t.fieldwork.show)}" data-less="${escape(t.fieldwork.showLess)}" hidden>${escape(t.fieldwork.show)}</button>
  </div>
  <dialog class="lightbox" aria-label="${escape(t.fieldwork.gallery)}">
    <div class="lightbox-panel">
      <button type="button" class="lightbox-close" data-close aria-label="${escape(t.fieldwork.close)}">×</button>
      <figure><img alt=""><figcaption aria-live="polite"></figcaption></figure>
      <div class="lightbox-nav"><button type="button" data-prev aria-label="${escape(t.fieldwork.prev)}">←</button><span class="lightbox-count" aria-hidden="true"></span><button type="button" data-next aria-label="${escape(t.fieldwork.next)}">→</button></div>
    </div>
  </dialog>`;
}

function fieldwork(context) {
  const { t } = context;
  return `<section id="fieldwork" class="section fieldwork"><div class="wrap">
    <div class="field-grid"><div class="section-intro">${sectionTitle(t.fieldwork)}</div>
      <ol class="timeline">${t.fieldwork.steps.map(([title, body]) => `<li><div><h3>${escape(title)}</h3><p>${escape(body)}</p></div></li>`).join('')}</ol>
    </div>
    ${fieldArchive(context)}
  </div></section>`;
}

function outreach(context) {
  const { t, lang, prefix } = context;
  const events = records(project.outreach, context);
  const linkList = resourceLinks(records(project.resources, context), lang);
  return `<section id="outreach" class="section outreach"><div class="wrap">
    <div class="outreach-banner"><img src="${prefix}fern.svg" alt="" width="340" height="440" loading="lazy">
      <div>${sectionTitle(t.outreach)}<p class="status-label">${escape(t.outreach.status)}</p>
        <a href="#contact" class="button button-outline" data-outreach-link>${escape(t.outreach.call)}</a></div>
    </div>
    ${events.length ? `<div class="event-grid">${events.map(event => {
      const localized = event[lang];
      const date = event.date ? new Intl.DateTimeFormat(lang, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(event.date)) : '';
      const materials = resourceLinks(event.materials ?? [], lang);
      return `<article class="event">
        <h3>${escape(localized.title)}</h3><p>${[date, localized.location].filter(Boolean).map(escape).join(' · ')}</p><p>${escape(localized.summary)}</p>
        ${Number.isInteger(event.participants) ? `<p>${escape(t.outreach.participants)} · ${event.participants}</p>` : ''}
        ${(event.photos ?? []).map(id => photoFigure(id, context)).join('')}
        ${localized.feedback ? `<h4>${escape(t.outreach.feedback)}</h4><p>${escape(localized.feedback)}</p>` : ''}
        ${materials ? `<h4>${escape(t.outreach.resources)}</h4><ul>${materials}</ul>` : ''}
      </article>`;
    }).join('')}</div>` : ''}
    ${linkList ? `<div class="records"><h3>${escape(t.outreach.resources)}</h3><ul>${linkList}</ul></div>` : ''}
  </div></section>`;
}

function impact(context) {
  const { t, lang } = context;
  const metrics = records(project.metrics, context).filter(item => item.verified === true);
  return `<section id="impact" class="section impact"><div class="wrap"><div class="section-intro">${sectionTitle(t.impact)}</div>
    <div class="impact-grid"><article><h3>${escape(t.impact.completed)}</h3>${list(t.impact.work)}</article>
      <article><h3>${escape(t.impact.intended)}</h3>${list(t.impact.aims)}</article></div>
    ${metrics.length ? `<div class="records"><h3>${escape(t.impact.verified)}</h3><dl class="metrics">${metrics.map(item => `<div><dt>${escape(item[lang].label)}</dt><dd>${escape(item.value)}</dd>${item[lang].context ? `<dd class="metric-context">${escape(item[lang].context)}</dd>` : ''}</div>`).join('')}</dl></div>` : ''}
    <div class="sdg">
      <h3>${escape(t.impact.goals)}</h3>
      <div class="sdg-grid">${project.goals.map(number => {
        const [title, body] = t.impact.sdgs[number];
        return `<article><a href="https://sdgs.un.org/goals/goal${number}"><span>${number}</span>${escape(title)}</a><p>${escape(body)}</p></article>`;
      }).join('')}</div><p class="small">${escape(t.impact.affiliation)}</p>
    </div>
  </div></section>`;
}

function founder(context) {
  const { t, lang } = context;
  const photo = photoFigure('founder', context, 'founder-image');
  const localized = project.founder[lang] ?? {};
  const name = localized.name ?? project.founder.name;
  return `<section id="founder" class="section founder"><div class="wrap founder-grid ${photo ? '' : 'text-only'}">
    ${photo}<div class="founder-copy">
    <p class="eyebrow">${escape(t.founder.label)}</p><h2>${escape(name || t.founder.title)}</h2>
    ${name ? `<p class="founder-role">${escape(localized.role ?? t.founder.role)}</p>` : ''}${paragraphs(localized.bio ?? t.founder.bio)}
    </div>
  </div></section>`;
}

function future(context) {
  const { t } = context;
  return `<section id="future" class="section future"><div class="wrap">
    <div class="section-intro">${sectionTitle(t.future)}</div>
    <div class="future-grid">${t.future.plans.map(([title, body]) => `<article><h3>${escape(title)}</h3><p>${escape(body)}</p></article>`).join('')}</div>
  </div></section>`;
}

function contact(context) {
  const { t, lang } = context;
  const { email, endpoint, socials } = project.contact;
  const safeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : '';
  const safeEndpoint = endpoint.startsWith('https://') ? publicLink(endpoint) : '';
  const socialLinks = socials.filter(item => publicLink(item.url) && item[lang]).map(item => `<a href="${escape(publicLink(item.url))}">${escape(item[lang])}</a>`).join('');
  const copy = JSON.stringify(t.contact);
  return `<section id="contact" class="section contact"><div class="wrap contact-grid">
    <div>${sectionTitle(t.contact)}${safeEmail || socialLinks ? `<div class="contact-links">${safeEmail ? `<a href="mailto:${escape(safeEmail)}">${escape(safeEmail)}</a>` : ''}${socialLinks}</div>` : ''}</div>
    <form class="contact-form" aria-describedby="delivery" data-email="${escape(safeEmail)}" data-endpoint="${escape(safeEndpoint)}" data-copy="${escape(copy)}">
      <div class="form-row"><label>${escape(t.contact.name)}<input name="name" required autocomplete="name" maxlength="100"></label>
      <label>${escape(t.contact.email)}<input name="email" required type="email" autocomplete="email" maxlength="254"></label></div>
      <label>${escape(t.contact.topic)}<select name="topic" required><option value="">${escape(t.contact.select)}</option>${t.contact.topics.map((topic, index) => `<option value="${index}">${escape(topic)}</option>`).join('')}</select></label>
      <label>${escape(t.contact.message)}<textarea name="message" required minlength="10" maxlength="4000" rows="4"></textarea></label>
      <div class="form-actions"><button class="button button-gold" type="submit" disabled>${escape(safeEmail && !safeEndpoint ? t.contact.draft : t.contact.submit)}</button>
      <p class="form-status" id="delivery" role="status">${safeEmail || safeEndpoint ? '' : escape(t.contact.unavailable)}</p></div>
    </form>
  </div></section>`;
}

export function render({ t, lang, assets, siteUrl }) {
  const prefix = lang === 'en' ? './' : '../';
  const context = { t, lang, assets, prefix };
  const url = siteUrl ? new URL(lang === 'az' ? 'az/' : './', siteUrl).href : '';
  const shareImage = siteUrl && assets.hero ? new URL('photos/social-card.jpg', siteUrl).href : '';
  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#203D2B">
  <title>${escape(t.metaTitle)}</title>
  <meta name="description" content="${escape(t.description)}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="AgroQoru">
  <meta property="og:locale" content="${lang === 'az' ? 'az_AZ' : 'en_US'}">
  <meta property="og:locale:alternate" content="${lang === 'az' ? 'en_US' : 'az_AZ'}">
  <meta property="og:title" content="${escape(t.metaTitle)}">
  <meta property="og:description" content="${escape(t.description)}">
  <meta name="twitter:card" content="${shareImage ? 'summary_large_image' : 'summary'}">
  ${url ? `<link rel="canonical" href="${escape(url)}">
  <link rel="alternate" hreflang="en" href="${escape(siteUrl)}">
  <link rel="alternate" hreflang="az" href="${escape(new URL('az/', siteUrl).href)}">
  <link rel="alternate" hreflang="x-default" href="${escape(siteUrl)}">
  <meta property="og:url" content="${escape(url)}">` : ''}
  ${shareImage ? `<meta property="og:image" content="${escape(shareImage)}">
  <meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${escape(allPhotos.get('hero')[lang].alt)}">` : ''}
  <link rel="icon" type="image/svg+xml" href="${prefix}brand.svg">
  <link rel="stylesheet" href="${prefix}site.css">
  <script src="${prefix}site.js" defer></script>
</head>
<body>
  ${header(context)}
  <main id="main">
    ${hero(context)}
    ${mission(context)}
    ${methods(context)}
    ${fieldwork(context)}
    ${outreach(context)}
    ${impact(context)}
    ${founder(context)}
    ${future(context)}
    ${contact(context)}
  </main>
  <footer class="site-footer"><div class="wrap footer-grid">
    <div><a class="wordmark" href="#home" aria-label="AgroQoru">${mark(prefix)}</a><p>${escape(t.footer)}</p></div>
    <nav aria-label="${escape(t.menu)}">${Object.entries(t.navigation).map(([key, label]) => `<a href="#${key}">${escape(label)}</a>`).join('')}</nav>
  </div></footer>
</body>
</html>`;
}

