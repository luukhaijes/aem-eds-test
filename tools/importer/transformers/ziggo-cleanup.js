/* eslint-disable */
/* global WebImporter */

/**
 * Ziggo cleanup transformer (template: category-landing).
 *
 * beforeTransform: replays payload.template.pageCleanup for the current page,
 * then applies catalog cleanup rules (outside <main>) for pages that are not
 * listed in catalog cleanup.pages. Nothing else.
 *
 * afterTransform: removes site chrome (header, footer, floating interactions,
 * empty modal shell, skip links) and stray scripts/styles/noscript/iframes
 * that are not inside a block table.
 */

// From migration-work/catalog-template.json cleanup.rules[]
const CATALOG_RULES = [
  '[id*="onetrust"]',
  'body [class*="modal"]:not(nav *)',
];

// From migration-work/catalog-template.json cleanup.pages (keys)
const CATALOG_CLEANUP_PAGES = [
  'https://www.ziggo.nl/aanbiedingen',
  'https://www.ziggo.nl/entertainment',
  'https://www.ziggo.nl/internet',
  'https://www.ziggo.nl/televisie',
];

function normalizeUrl(url) {
  if (!url) return '';
  try {
    const u = new URL(url, 'https://www.ziggo.nl');
    let path = u.pathname.replace(/\/index\.html$/, '').replace(/\.html$/, '');
    if (path.length > 1) path = path.replace(/\/+$/, '');
    return `${u.hostname.replace(/^www\./, '')}${path || '/'}`.toLowerCase();
  } catch (e) {
    return String(url).toLowerCase();
  }
}

function pathOf(url) {
  const n = normalizeUrl(url);
  const i = n.indexOf('/');
  return i >= 0 ? n.slice(i) : n;
}

function getPageUrl(document, payload) {
  const p = payload || {};
  return (p.params && p.params.originalURL)
    || p.url
    || p.originalURL
    || (document && document.location && document.location.href)
    || '';
}

/** Find the key in a URL-keyed map/list that matches the current page. */
function findMatchingUrl(pageUrl, urls) {
  if (!pageUrl || !urls || !urls.length) return null;
  const full = normalizeUrl(pageUrl);
  const exact = urls.find((u) => normalizeUrl(u) === full);
  if (exact) return exact;
  const path = pathOf(pageUrl);
  return urls.find((u) => pathOf(u) === path) || null;
}

function safeQueryAll(root, selector) {
  try {
    return Array.from(root.querySelectorAll(selector));
  } catch (e) {
    return [];
  }
}

function removeAll(root, selectors) {
  selectors.forEach((sel) => {
    safeQueryAll(root, sel).forEach((el) => el.remove());
  });
}

export default function transform(hookName, element, payload) {
  const document = (payload && payload.document) || element.ownerDocument;
  const template = (payload && payload.template) || {};

  if (hookName === 'beforeTransform') {
    const pageUrl = getPageUrl(document, payload);

    // 0. Modal triggers: a button-styled trigger (e.g. "Ontdek meer" on /televisie columns-media,
    // "Vind een winkel" in the /internet Winkel contact card) lives inside div.modal.section, which
    // the page cleanup removes as a popup. Move the trigger's .button out of the modal to the end
    // of the modal's parent first, so the CTA survives; the modal itself is still removed.
    // Appending as last child keeps every existing nth-child cleanup selector pointing at the same node.
    safeQueryAll(element, 'div.modal.section .vfz-modal__trigger .button').forEach((btn) => {
      const modal = btn.closest('div.modal.section');
      if (!modal || !modal.parentElement || !btn.querySelector('a.btn')) return;
      // card and FAQ info popups ("Meer informatie") stay removed with their modal
      if (btn.closest('article.vfz-card-v2, .vfz-accordion-item')) return;
      // A trigger only opens its (unmigrated) popup, so its link would go nowhere. Keep only the
      // store-finder trigger, pointed at the store-finder page; drop the other info-popup triggers.
      const a = btn.querySelector('a.btn');
      if (!/winkel/i.test(a.textContent)) return;
      a.setAttribute('href', 'https://www.ziggo.nl/klantenservice/contact/winkels');
      modal.parentElement.append(btn);
    });

    // 1. Replay recorded per-page cleanup selectors, in order.
    const pageCleanup = template.pageCleanup || {};
    const cleanupKey = findMatchingUrl(pageUrl, Object.keys(pageCleanup));
    if (cleanupKey) {
      (pageCleanup[cleanupKey] || []).forEach((selector) => {
        const matches = safeQueryAll(element, selector);
        if (matches.length === 1) matches[0].remove();
      });
    }

    // A/B tests: AEM renders the inactive variant as section.vfz-ab-test-hidden (not displayed).
    // On /klantenservice it is a hidden copy of the visible "Vodafone & Ziggo app" promo; on
    // /tv-internet a hidden variant of a football promo. Neither is in the catalog's visible blocks.
    // Only the section is removed: its (then empty) wrapper stays, so #main-content > div:nth-child(n)
    // block selectors keep pointing at the same elements.
    safeQueryAll(element, 'section.vfz-ab-test-hidden').forEach((el) => el.remove());

    // Responsive duplicates: AEM renders some content twice, a portrait (mobile) copy in
    // .z-dynamic-content--hidden-landscape and a landscape (desktop) copy in
    // .z-dynamic-content--hidden-portrait (e.g. /videoland #abonnementen mobile tabs of the pricing
    // cards, /televisie/ziggo-sport hero and columns copy). Drop the mobile copy, but only when a
    // desktop twin in the same section holds all of its words and at least as many images, so
    // mobile-only content is never lost. Runs after the page cleanup replay (nth-child selectors).
    const words = (t) => new Set((t || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').split(' ').filter((w) => w.length > 2));
    const desktopCopies = safeQueryAll(element, '.z-dynamic-content--hidden-portrait');
    safeQueryAll(element, '.z-dynamic-content--hidden-landscape').forEach((mobile) => {
      const scope = mobile.closest('.hero-container, section') || element;
      const own = words(mobile.textContent);
      const imgs = mobile.querySelectorAll('img').length;
      const twin = desktopCopies.find((desktop) => desktop !== mobile && scope.contains(desktop)
        && !desktop.contains(mobile) && !mobile.contains(desktop)
        && desktop.querySelectorAll('img').length >= imgs
        && [...own].every((w) => words(desktop.textContent).has(w)));
      if (twin) mobile.remove();
    });

    // Ziggo buttons repeat their label in .btn-title--large (a responsive duplicate of
    // .btn-title). Parsers read .btn-title only, so drop the duplicate to keep one label.
    safeQueryAll(element, '.btn-title--large').forEach((el) => el.remove());

    // Chat buttons swap their label for a live agent-status message ("We zijn momenteel in
    // gesprek, ...") when no agent is free. data-test keeps the authored label ("Open chat",
    // "Start een chat"), so use it and never import the transient status text.
    safeQueryAll(element, 'a[href="#start-pre-chat"][data-test]').forEach((a) => {
      const label = (a.getAttribute('data-test') || '').trim();
      const title = a.querySelector('.btn-title');
      if (!label) return;
      if (title) title.textContent = label;
      else a.textContent = label;
    });

    // Loaded progressive images are <img srcset> without src; the importer deletes an <img>
    // without src/data-src before parsers run. Give every such image a real src (largest
    // rendition up to 1484w), and swap the 20px preview src for data-src.
    safeQueryAll(element, 'img').forEach((img) => {
      const src = img.getAttribute('src') || '';
      const set = img.getAttribute('srcset') || img.getAttribute('data-srcset') || '';
      // lazy previews: Scene7 ...?wid=20 and AEM DAM ....transform/w20/high/img.jpeg
      const isDamPreview = /\.transform\/w20\//.test(src);
      const isPreview = /[?&]wid=20(&|$)/.test(src) || isDamPreview;
      if (src && !src.startsWith('data:') && !isPreview) return;
      let best = '';
      const entries = set.split(/,\s*(?=https?:|\/)/).map((s) => s.trim().split(/\s+/)).filter((p) => p[0]);
      if (entries.length) {
        const sized = entries.map(([u, w]) => ({ u, w: parseInt(w, 10) || 0 })).sort((a, b) => a.w - b.w);
        best = (sized.filter((e) => e.w <= 1484).pop() || sized[sized.length - 1]).u;
      }
      best = best || img.getAttribute('data-src') || '';
      // last resort (not yet lazy-loaded, no srcset/data-src): ask for the site rendition instead of
      // the 20px placeholder - DAM .transform/w20/ -> /w1484/, Scene7 wid=20 -> wid=1484
      if (!best && isDamPreview) best = src.replace('.transform/w20/', '.transform/w1484/');
      if (!best && isPreview) best = src.replace(/([?&])wid=20(&|$)/, '$1wid=1484$2');
      if (best) img.setAttribute('src', best);
    });

    // 2. Catalog rules, only for pages not covered by cleanup.pages, outside <main>.
    if (!findMatchingUrl(pageUrl, CATALOG_CLEANUP_PAGES)) {
      const main = element.querySelector('main');
      CATALOG_RULES.forEach((rule) => {
        safeQueryAll(element, rule).forEach((el) => {
          if (!el.isConnected) return;
          if (main && (main === el || main.contains(el) || el.contains(main))) return;
          el.remove();
        });
      });
    }
  }

  if (hookName === 'afterTransform') {
    // Site chrome: header and footer (catalog/.pages/_global/header.json, footer.json)
    removeAll(element, [
      '#vfz-app > header',
      'body > header',
      'footer.page-footer',
    ]);
    // Floating chat/call links, empty modal shell, skip links
    removeAll(element, [
      'section.vfz-interactions-wrapper',
      '#vfzmodal',
      'a.vfz-skip-to-content-link',
      // Header search/apps items that can survive header removal (rendered "Zoeken" list)
      '.vfz-navbar-applications',
      '.vfz-navbar-applications-container',
      'li.vfz-navbar-applications__item',
      '.vfz-navigation-search--chat-eligible',
      // Runtime-injected widgets and tracking pixels (feedback survey, chat button, beacons)
      '#surveyContent',
      '.mopinion-survey-content',
      '[id^="surveyMask"]',
      '[id^="batBeacon"]',
      '#ClickTaleDiv',
      '[id^="dimelo_chat"]',
      'aside.dimelo-form',
      // Step plan (install wizard) chrome: progress header and loading placeholder
      'div.vfz-step-plan > header',
      'li.vfz-step-plan--loading',
      'img[src*="bat.bing.com"]',
      'img[src*="lantern.roeye.com"]',
      'img[src*="facebook.com/tr"]',
      'img[src*="doubleclick.net"]',
    ]);
    // Step plan: each step is an <li> of ul.vfz-step-plan__list; unwrap so the step's
    // content is regular default content instead of one huge bullet.
    safeQueryAll(element, 'ul.vfz-step-plan__list').forEach((list) => {
      const items = [...list.children].filter((li) => li.tagName === 'LI');
      items.forEach((li) => { while (li.firstChild) list.parentNode.insertBefore(li.firstChild, list); });
      list.remove();
    });
    // Remove list/paragraph wrappers emptied by the removals above
    safeQueryAll(element, 'ul, ol, p, picture').forEach((el) => {
      if (!el.closest('table') && !el.textContent.trim() && !el.querySelector('img, video, iframe')) el.remove();
    });
    // Default-content buttons: Ziggo marks them with .btn classes. EDS turns
    // <strong><a> into a primary button and <em><a> into a secondary button.
    safeQueryAll(element, 'a.btn').forEach((a) => {
      if (a.closest('table')) return;
      const parent = a.parentElement;
      if (parent && ['STRONG', 'EM'].includes(parent.tagName)) return;
      const primary = /\bbtn-primary\b/.test(a.className);
      const wrapper = element.ownerDocument.createElement(primary ? 'strong' : 'em');
      a.replaceWith(wrapper);
      wrapper.append(a);
    });
    // Non-authorable elements not inside a block table
    safeQueryAll(element, 'script, style, noscript, iframe, link').forEach((el) => {
      if (!el.closest('table')) el.remove();
    });
  }
}
