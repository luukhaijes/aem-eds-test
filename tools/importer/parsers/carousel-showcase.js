/* eslint-disable */
/* global WebImporter */

/**
 * carousel-showcase
 * Authoring table: one row per slide -> image (optionally linked) | content (heading, text, link).
 * The content cell is optional (poster tiles).
 * Repeating units (fallbacks, one parser for every instance):
 *  - li.vfz-carousel__slide (section.vfz-carousel)
 *  - li.vfz-swimming-lane__card inside the FIRST ul.vfz-swimming-lane__strip only
 *    (the rail renders the strip twice for its marquee loop)
 * Variants:
 *  - default: background-image cards (article.vfz-background-image-card) with title, text, button
 *  - auto-scroll: swimming lane poster strip -> 'carousel-showcase (auto-scroll)'
 *  - caption-below: card-v2 slides with the image above the title -> 'carousel-showcase (caption-below)'
 */

// EDS button convention: <strong><a> = primary (filled) button, <em><a> = secondary (outline) button.
// Ziggo btn-primary / btn-dark are filled pills, btn-secondary / btn-outline-* are outline pills;
// btn-light, btn-textonly-*, btn-link and plain anchors stay text links.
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

// AEM DAM renditions: the 20px lazy preview (".transform/w20/") is upsized to the site rendition.
function sizeDam(url) {
  return (url || '').replace(/\.transform\/w\d+\//, '.transform/w1484/');
}

const ORIGIN = 'https://www.ziggo.nl';
const absolute = (url) => (url && url.startsWith('/') && !url.startsWith('//') ? `${ORIGIN}${url}` : url);
const clean = (t) => (t || '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim();

function bestSrc(img) {
  const set = img.getAttribute('data-srcset') || img.getAttribute('srcset') || '';
  const entries = set.split(/,\s*(?=https?:|\/)/).map((s) => s.trim().split(/\s+/)).filter((p) => p[0]);
  if (entries.length) {
    const sized = entries.map(([u, w]) => ({ u, w: parseInt(w, 10) || 0 })).sort((a, b) => a.w - b.w);
    return (sized.filter((e) => e.w <= 1484).pop() || sized[sized.length - 1]).u;
  }
  return img.getAttribute('data-src') || img.getAttribute('src') || '';
}

function makeImg(document, src, alt) {
  if (!src) return null;
  const img = document.createElement('img');
  img.src = sizeScene7(sizeDam(absolute(src)));
  img.alt = alt || '';
  return img;
}

function buttonText(a) {
  const title = a.querySelector('.btn-title');
  return clean(title ? title.textContent : a.textContent);
}

// "<p><span class=vfz-heading__h4>SkyShowtime</span></p>" is the slide title
function headingFromText(document, p) {
  const span = p.querySelector('[class*="vfz-heading__h"]');
  if (!span || clean(span.textContent) !== clean(p.textContent)) return null;
  const m = span.className.match(/vfz-heading__h([1-6])(?![-\w])/);
  const h = document.createElement(m ? `h${m[1]}` : 'h3');
  h.textContent = clean(p.textContent);
  return h;
}

// default: article.vfz-background-image-card (background image + overlaid content)
function backgroundSlide(document, card) {
  const container = card.querySelector('[data-vbi-large-background-url], [data-vbi-small-background-url]');
  let image = null;
  if (container) {
    const large = container.getAttribute('data-vbi-large-background-url') || container.getAttribute('data-vbi-small-background-url') || '';
    const m = (container.getAttribute('style') || '').match(/background-image:\s*url\((['"]?)(.*?)\1\)/i);
    const styleUrl = m ? m[2] : '';
    // the inline style is the same asset with the site's rendition suffix; prefer it
    const path = large.split('?')[0];
    const url = styleUrl && path && styleUrl.includes(path) ? styleUrl : large;
    // decorative background: the overlay link's sr-only label is the best available alt text
    const label = card.querySelector('a.vfz-card-v2__click-area .sr-only');
    image = makeImg(document, url, clean(label && label.textContent));
  }

  const content = [];
  card.querySelectorAll('.vfz-card-v2__header .vfz-title__element, .vfz-card-v2__body .vfz-title__element, .vfz-card-v2__body .text.parbase p, .vfz-card-v2__header .text.parbase p').forEach((node) => {
    const t = clean(node.textContent);
    if (!t) return;
    if (node.matches('.vfz-title__element')) {
      const h = document.createElement(/^h[1-6]$/i.test(node.tagName) ? node.tagName.toLowerCase() : 'h3');
      h.textContent = t;
      content.push(h);
      return;
    }
    const h = headingFromText(document, node);
    if (h) {
      content.push(h);
      return;
    }
    const p = document.createElement('p');
    p.textContent = t;
    content.push(p);
  });
  card.querySelectorAll('.vfz-card-v2__footer .btn-wrap a[href]').forEach((src) => {
    const t = buttonText(src);
    if (!t) return;
    const a = document.createElement('a');
    a.href = src.getAttribute('href');
    a.textContent = t;
    content.push(ctaParagraph(document, src, a));
  });
  // no button: rebuild the (dropped, text-less) overlay link on the title
  const click = card.querySelector('a.vfz-card-v2__click-area[href]');
  if (click && !content.some((n) => n.querySelector && n.querySelector('a'))) {
    const h = content.find((n) => /^H[1-6]$/.test(n.tagName));
    if (h) {
      const a = document.createElement('a');
      a.href = click.getAttribute('href');
      a.textContent = h.textContent;
      h.textContent = '';
      h.append(a);
    }
  }
  return [image || '', content.length ? content : ''];
}

// caption-below: article.vfz-card-v2 with a media container above the title
function captionSlide(document, card) {
  const srcImg = card.querySelector('img.vfz-card-v2__image--large') || card.querySelector('.vfz-card-v2__media-container img');
  const image = srcImg ? makeImg(document, bestSrc(srcImg), srcImg.getAttribute('alt')) : null;
  const click = card.querySelector('a.vfz-card-v2__click-area[href]');
  const buttons = [...card.querySelectorAll('.btn-wrap a[href]')];
  const content = [];
  const title = card.querySelector('.vfz-card-v2__title .vfz-title__element, .vfz-card-v2__title h2, .vfz-card-v2__title h3, .vfz-card-v2__title h4');
  if (title && clean(title.textContent)) {
    const h = document.createElement(/^h[1-6]$/i.test(title.tagName) ? title.tagName.toLowerCase() : 'h3');
    if (click && !buttons.length) {
      // the importer drops the empty overlay link, so the card link is rebuilt on the title
      const a = document.createElement('a');
      a.href = click.getAttribute('href');
      a.textContent = clean(title.textContent);
      h.append(a);
    } else {
      h.textContent = clean(title.textContent);
    }
    content.push(h);
  }
  card.querySelectorAll('.vfz-card-v2__subtitle p, .vfz-card-v2__body .text p').forEach((node) => {
    const t = clean(node.textContent);
    if (!t) return;
    const p = document.createElement('p');
    p.textContent = t;
    content.push(p);
  });
  buttons.forEach((src) => {
    const t = buttonText(src);
    if (!t) return;
    const a = document.createElement('a');
    a.href = src.getAttribute('href');
    a.textContent = t;
    content.push(ctaParagraph(document, src, a));
  });
  return [image || '', content.length ? content : ''];
}

// auto-scroll: li.vfz-swimming-lane__card -> linked poster | channel logo (+ copyright caption)
function laneSlide(document, card) {
  const link = card.querySelector('a.vfz-swimming-lane__card-link[href]') || card.querySelector('a[href]');
  const poster = card.querySelector('img.vfz-swimming-lane__card-img');
  const srOnly = card.querySelector('.sr-only');
  const label = clean(srOnly && srOnly.textContent).replace(/^Bekijk meer over\s+/i, '');
  let imageCell = '';
  const img = poster ? makeImg(document, poster.getAttribute('srcset') ? bestSrc(poster) : poster.getAttribute('src'), poster.getAttribute('alt') || label) : null;
  if (img) {
    if (link) {
      const a = document.createElement('a');
      a.href = link.getAttribute('href');
      a.append(img);
      imageCell = a;
    } else {
      imageCell = img;
    }
  }
  const content = [];
  const logo = card.querySelector('img.vfz-swimming-lane__card-logo');
  let logoSrc = logo && logo.getAttribute('src');
  // the importer turns <img src="*.svg"> into :name: icon tokens (convertIcons); these channel
  // logos are content images, not project icons, so keep them as images
  if (logoSrc && /\.svg$/i.test(logoSrc)) logoSrc = `${logoSrc}?fmt=svg`;
  if (logoSrc) content.push(makeImg(document, logoSrc, logo.getAttribute('alt')));
  const copyright = card.querySelector('.vfz-swimming-lane__card-copyright');
  if (copyright && clean(copyright.textContent)) {
    const p = document.createElement('p');
    p.textContent = clean(copyright.textContent);
    content.push(p);
  }
  return [imageCell, content.length ? content : ''];
}

export default function parse(element, { document }) {
  const cells = [];
  let name = 'carousel-showcase';

  const strip = element.querySelector('ul.vfz-swimming-lane__strip');
  if (strip) {
    name = 'carousel-showcase (auto-scroll)';
    strip.querySelectorAll(':scope > li.vfz-swimming-lane__card').forEach((card) => {
      const row = laneSlide(document, card);
      if (row[0] || row[1]) cells.push(row);
    });
  } else {
    const slides = [...element.querySelectorAll('li.vfz-carousel__slide')];
    const isBackground = slides.some((s) => s.querySelector('article.vfz-background-image-card'));
    if (!isBackground && slides.length) name = 'carousel-showcase (caption-below)';
    slides.forEach((slide) => {
      const bgCard = slide.querySelector('article.vfz-background-image-card');
      const card = bgCard || slide.querySelector('article.vfz-card-v2');
      if (!card) return;
      const row = bgCard ? backgroundSlide(document, bgCard) : captionSlide(document, card);
      if (row[0] || row[1]) cells.push(row);
    });
  }

  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
