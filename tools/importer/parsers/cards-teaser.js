/* eslint-disable */
/* global WebImporter */

/**
 * cards-teaser
 * Authoring table: one row per card -> image | body (badge, heading, text, CTA link).
 * Repeating unit: article.vfz-card-v2 (stable across grid columns col-md-3/4/6, col-lg-3 and carousel slides).
 * Variants:
 *  - carousel: source is section.vfz-carousel that actually scrolls (prev/next navigation, or more
 *    slides than --slides-to-show) -> 'cards-teaser (carousel)'; a vfz-carousel that shows all its
 *    slides at once (homepage, catalog variant v_35e6e3d9a3d1) is a plain grid
 *  - full-button: footer buttons are full-width (btn-wrap--lg--fullwidth) -> 'cards-teaser (full-button)'
 *  - grouping cards (no article.vfz-card-v2): one card per .row > .cell-component > .grouping
 *    - image-only: every card is just an image (catalog variant v_9cd538326fb2) -> 'cards-teaser (image-only)'
 *    - grey: bg-light groupings with heading, text and a filled button (v_a4b9c81803b5) ->
 *      'cards-teaser (grey, bordered)' when the boxes carry a vfz-border--* modifier (ziggo-sport),
 *      so CSS can tell them from the grey card-v2 instance on /televisie (stays 'grey')
 *  - usp: a vfz-carousel that does not scroll (all slides visible, no prev/next), whose cards are
 *    whole-card links (click area + arrow footer) with no CTA buttons (homepage USP teasers)
 *    -> 'cards-teaser (usp)'. Scrolling carousels stay 'carousel'; grid instances are untouched.
 */

// EDS button convention: <strong><a> = primary (filled) button, <em><a> = secondary (outline) button.
// Ziggo btn-primary / btn-dark are filled pills, btn-secondary / btn-outline-* are outline pills;
// btn-textonly-*, btn-link and plain anchors stay text links.
function ctaParagraph(document, src, link) {
  const cls = [...((src && src.classList) || [])];
  const p = document.createElement('p');
  let wrap = null;
  if (cls.some((c) => /^btn-(primary|dark)$/.test(c))) wrap = document.createElement('strong');
  else if (cls.some((c) => /^btn-(secondary|outline(-[a-z]+)?)$/.test(c))) wrap = document.createElement('em');
  if (wrap) {
    wrap.append(link);
    p.append(wrap);
  } else {
    p.append(link);
  }
  return p;
}

// Scene7 /is/image/ URLs need a size: "fit" without wid/hei returns 403, no wid serves a soft default.
function sizeScene7(url, wid = 1484) {
  if (!url || !/scene7\.com\/is\/image\//.test(url) || /[?&]wid=/.test(url)) return url;
  return `${url}${url.includes('?') ? '&' : '?'}wid=${wid}`;
}

const clean = (t) => (t || '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim();

function bestSrc(img) {
  const set = img.getAttribute('data-srcset') || img.getAttribute('srcset') || '';
  const entries = set.split(/,\s*(?=https?:|\/)/).map((s) => s.trim().split(/\s+/)).filter((p) => p[0]);
  if (entries.length) {
    const sized = entries.map(([u, w]) => ({ u, w: parseInt(w, 10) || 0 })).sort((a, b) => a.w - b.w);
    const pick = sized.filter((e) => e.w <= 1128).pop() || sized[sized.length - 1];
    return pick.u;
  }
  return img.getAttribute('data-src') || img.getAttribute('src') || '';
}

function buttonText(a) {
  const title = a.querySelector('.btn-title');
  return clean(title ? title.textContent : a.textContent);
}

function isScrollingCarousel(element) {
  const carousel = element.matches('section.vfz-carousel') ? element : element.querySelector('section.vfz-carousel');
  if (!carousel) return false;
  if (carousel.querySelector('.vfz-carousel__navigation')) return true;
  const wrapper = carousel.querySelector('.vfz-carousel__wrapper');
  const m = ((wrapper && wrapper.getAttribute('style')) || '').match(/--slides-to-show:\s*(\d+)/);
  const slides = carousel.querySelectorAll('li.vfz-carousel__slide').length;
  return !m || slides > parseInt(m[1], 10);
}

// Cards built from AEM groupings (no card component): image.parbase + optional nested text grouping
function parseGroupingCards(document, element) {
  const units = [...element.querySelectorAll(':scope > .row > .cell-component')]
    .filter((u) => u.querySelector(':scope > .grouping > .vfz-grouping'));
  const cards = [];
  units.forEach((unit) => {
    const box = unit.querySelector(':scope > .grouping > .vfz-grouping');
    let imageCell = '';
    const srcImg = unit.querySelector('.image.parbase img');
    if (srcImg) {
      const img = document.createElement('img');
      img.src = sizeScene7(bestSrc(srcImg));
      img.alt = srcImg.getAttribute('alt') || '';
      imageCell = img;
    }
    const body = [];
    unit.querySelectorAll('.vfz-ribbon-label__text, .vfz-title__element, .text.parbase p, .text.parbase li, .btn-wrap a[href]').forEach((node) => {
      if (node.matches('a')) {
        const t = buttonText(node);
        if (!t) return;
        const a = document.createElement('a');
        a.href = node.getAttribute('href');
        a.textContent = t;
        body.push(ctaParagraph(document, node, a));
        return;
      }
      const t = clean(node.textContent);
      if (!t) return;
      if (node.matches('.vfz-title__element')) {
        const h = document.createElement(/^h[1-6]$/i.test(node.tagName) ? node.tagName.toLowerCase() : 'h3');
        h.textContent = t;
        body.push(h);
        return;
      }
      if (node.matches('.text.parbase li p')) return;
      const p = document.createElement('p');
      if (node.querySelector('a[href]')) {
        // keep inline text links ("Zorg dat je een <a>Videoland-abonnement</a> hebt")
        node.childNodes.forEach((n) => {
          if (n.nodeType === 3) p.append(n.textContent.replace(/\u00a0/g, ' '));
          else if (n.nodeType === 1 && n.matches('a[href]')) {
            const a = document.createElement('a');
            a.href = n.getAttribute('href');
            a.textContent = clean(n.textContent);
            p.append(a);
          } else if (n.nodeType === 1 && n.tagName !== 'BR') p.append(n.textContent);
        });
        p.normalize();
        p.childNodes.forEach((n) => { if (n.nodeType === 3) n.textContent = n.textContent.replace(/\s+/g, ' '); });
        if (p.firstChild && p.firstChild.nodeType === 3) p.firstChild.textContent = p.firstChild.textContent.trimStart();
        if (p.lastChild && p.lastChild.nodeType === 3) p.lastChild.textContent = p.lastChild.textContent.trimEnd();
      } else {
        p.textContent = t;
      }
      body.push(p);
    });
    if (!imageCell && !body.length) return;
    cards.push({ box, imageCell, body });
  });
  return cards;
}

export default function parse(element, { document }) {
  const cells = [];
  const isCarousel = isScrollingCarousel(element);
  const isFullButton = !isCarousel && !!element.querySelector('.vfz-card-v2__footer .btn-wrap--lg--fullwidth');
  // grey (catalog variant v_a4b9c81803b5): every card is a flat bg-light card (no glassmorphism,
  // no shadow) with a filled footer button and no arrow link
  const cardList = [...element.querySelectorAll('article.vfz-card-v2')];
  const isGrey = !isCarousel && !isFullButton && cardList.length > 0 && cardList.every((card) => {
    const container = card.querySelector('.vfz-card-v2__container');
    return container && container.classList.contains('bg-light')
      && !container.classList.contains('vfz-card-v2__container--glassmorphism')
      && ![...card.classList].some((c) => c.startsWith('vfz-card-v2--box-shadow'))
      && !!card.querySelector('.vfz-card-v2__footer .btn-wrap a.btn')
      && !card.querySelector('.vfz-card-v2__footer-right-arrow-button');
  });

  element.querySelectorAll('article.vfz-card-v2').forEach((card) => {
    // image
    let imageCell = '';
    const srcImg = card.querySelector('img.vfz-card-v2__image--large') || card.querySelector('.vfz-card-v2__media-container img');
    if (srcImg) {
      const img = document.createElement('img');
      img.src = sizeScene7(bestSrc(srcImg));
      img.alt = srcImg.getAttribute('alt') || '';
      imageCell = img;
    }

    const body = [];
    // badge
    card.querySelectorAll('.vfz-card-v2__promo .vfz-ribbon-label__text').forEach((badge) => {
      const t = clean(badge.textContent);
      if (!t) return;
      const p = document.createElement('p');
      p.textContent = t;
      body.push(p);
    });

    // card-level link (whole card clickable / arrow button); the importer drops the empty overlay link,
    // so the href is rebuilt on the visible heading
    const clickArea = card.querySelector('a.vfz-card-v2__click-area[href], a.vfz-card-v2__footer-right-arrow-button[href]');
    const cardHref = clickArea ? clickArea.getAttribute('href') : '';

    // heading
    const srcHeading = card.querySelector('.vfz-card-v2__title .vfz-title__element, .vfz-card-v2__title h1, .vfz-card-v2__title h2, .vfz-card-v2__title h3, .vfz-card-v2__title h4');
    const headingText = srcHeading ? clean(srcHeading.textContent) : '';
    const buttons = [...card.querySelectorAll('.btn-wrap a[href]')];
    if (headingText) {
      const tag = /^h[1-6]$/i.test(srcHeading.tagName) ? srcHeading.tagName.toLowerCase() : 'h3';
      const h = document.createElement(tag);
      if (cardHref && !buttons.length) {
        const a = document.createElement('a');
        a.href = cardHref;
        a.textContent = headingText;
        h.append(a);
      } else {
        h.textContent = headingText;
      }
      body.push(h);
    }

    // subtitle + body text
    card.querySelectorAll('.vfz-card-v2__subtitle p, .vfz-card-v2__subtitle li, .vfz-card-v2__body .text p, .vfz-card-v2__body .text li').forEach((node) => {
      const t = clean(node.textContent);
      if (!t) return;
      const p = document.createElement('p');
      p.textContent = t;
      body.push(p);
    });

    // button CTA(s)
    buttons.forEach((src) => {
      const t = buttonText(src);
      if (!t) return;
      const a = document.createElement('a');
      a.href = src.getAttribute('href');
      a.textContent = t;
      body.push(ctaParagraph(document, src, a));
    });

    if (!imageCell && !body.length) return;
    cells.push([imageCell, body.length ? body : '']);
  });

  const isUsp = !isCarousel && !!element.querySelector('section.vfz-carousel') && cardList.length > 0
    && cardList.every((card) => card.querySelector('a.vfz-card-v2__click-area[href]')
      && card.querySelector('.vfz-card-v2__footer-right-arrow-button')
      && !card.querySelector('.btn-wrap a[href]'));
  let isImageOnly = false;
  let isBordered = false;
  let isGroupingGrey = false;
  if (!cardList.length) {
    const cards = parseGroupingCards(document, element);
    cards.forEach((c) => cells.push([c.imageCell, c.body.length ? c.body : '']));
    isImageOnly = cards.length > 0 && cards.every((c) => c.imageCell && !c.body.length);
    isGroupingGrey = !isImageOnly && cards.length > 0 && cards.every((c) => c.box.classList.contains('bg-light')
      && c.body.some((n) => /^H[1-6]$/.test(n.tagName))
      && c.body.some((n) => n.querySelector && n.querySelector('strong > a')));
    isBordered = isGroupingGrey && cards.every((c) => [...c.box.classList].some((x) => x.startsWith('vfz-border--')));
  }

  let name = 'cards-teaser';
  if (isImageOnly) name = 'cards-teaser (image-only)';
  else if (isGroupingGrey) name = isBordered ? 'cards-teaser (grey, bordered)' : 'cards-teaser (grey)';
  else if (isCarousel) name = 'cards-teaser (carousel)';
  else if (isUsp) name = 'cards-teaser (usp)';
  else if (isFullButton) name = 'cards-teaser (full-button)';
  else if (isGrey) name = 'cards-teaser (grey)';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
