/* eslint-disable */
/* global WebImporter */

/**
 * hero-banner
 * Authoring table: one row -> media (image) | content (heading, subline, checklist, button links).
 * Variants:
 *  - default: page-top banner with decorative background image (section data-vbi-* / image-wrapper img)
 *  - promo: no background; product image sits next to the content (image.parbase img) -> 'hero-banner (promo)'
 *  - full-background: background video hero (section[data-vbi-background-type=video] /
 *    .vfz-background-video-v2) -> 'hero-banner (full-background)'. The media cell holds a link to the
 *    video file when the source exposes one; the Scene7 player streams from a blob: URL, so it is
 *    often empty.
 * Content inside .z-dynamic-content--hidden-landscape (mobile copy) is skipped when the
 * .z-dynamic-content--hidden-portrait (desktop) copy exists, so the text is not duplicated.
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

const clean = (t) => (t || '').replace(/\s+/g, ' ').trim();

// AEM renders some copy twice: once for portrait (mobile) and once for landscape (desktop)
function isMobileDuplicate(node, root) {
  return !!node.closest('.z-dynamic-content--hidden-landscape')
    && !!root.querySelector('.z-dynamic-content--hidden-portrait');
}

// "<p><span class=vfz-heading__h1>...</span></p>" is styled as a heading: author it as one
function headingFromText(document, p) {
  const span = p.querySelector('[class*="vfz-heading__h"]');
  if (!span || clean(span.textContent) !== clean(p.textContent)) return null;
  const m = span.className.match(/vfz-heading__h([1-6])(?![-\w])/);
  if (!m) return null;
  const h = document.createElement(`h${m[1]}`);
  h.textContent = clean(p.textContent);
  return h;
}

function findVideoUrl(element) {
  const candidates = [...element.querySelectorAll('video[src], video source[src], [data-video-url], [data-src$=".mp4"]')]
    .map((n) => n.getAttribute('src') || n.getAttribute('data-video-url') || n.getAttribute('data-src') || '');
  return candidates.find((u) => u && !/^(blob|data):/.test(u)) || '';
}

function bestSrc(img) {
  const set = img.getAttribute('data-srcset') || img.getAttribute('srcset') || '';
  const entries = set.split(/,\s*(?=https?:|\/)/).map((s) => s.trim().split(/\s+/)).filter((p) => p[0]);
  if (entries.length) {
    const sized = entries.map(([u, w]) => ({ u, w: parseInt(w, 10) || 0 })).sort((a, b) => a.w - b.w);
    const pick = sized.filter((e) => e.w <= 1484).pop() || sized[sized.length - 1];
    return pick.u;
  }
  return img.getAttribute('data-src') || img.getAttribute('src') || '';
}

function makeImg(document, src, alt) {
  const img = document.createElement('img');
  img.src = sizeScene7(src);
  img.alt = alt || '';
  return img;
}

function makeLink(document, a) {
  const link = document.createElement('a');
  link.href = a.getAttribute('href') || '';
  const title = a.querySelector('.btn-title');
  link.textContent = clean(title ? title.textContent : a.textContent);
  return ctaParagraph(document, a, link);
}

export default function parse(element, { document }) {
  const section = element.querySelector(':scope > section, :scope > header') || element;

  // Background media (default variant)
  let media = null;
  const bgImg = element.querySelector('.vfz-hero-container__image-wrapper img');
  const largeBg = section.getAttribute('data-vbi-large-background-url');
  // the inline background-image is the large background URL plus the source's sizing
  // (&wid=1484&hei=540&fit=wrap); use it when it points at the same asset
  const styleMatch = (section.getAttribute('style') || '').match(/background-image:\s*url\((['"]?)(.*?)\1\)/i);
  const styleBg = styleMatch ? styleMatch[2] : '';
  const samePath = (a, b) => a.split('?')[0] === b.split('?')[0];
  // prefer the desktop background (data-vbi-large-background-url), fall back to the mobile image
  if (largeBg) {
    const bgUrl = styleBg && samePath(styleBg, largeBg) ? styleBg : largeBg;
    media = makeImg(document, bgUrl, bgImg ? bgImg.getAttribute('alt') : '');
  } else if (bgImg) {
    media = makeImg(document, bestSrc(bgImg), bgImg.getAttribute('alt'));
  }

  // Product image inside the content grid (promo variant)
  let isPromo = false;
  // A small svg logo in the content column (e.g. the Umlaut certificate on /internet) is a badge,
  // not a product image: it stays in the content cell and the banner keeps its background.
  const isBadge = (img) => img.classList.contains('svg') || /\/is\/content\/|[?&]fmt=svg/.test(img.getAttribute('src') || '');
  const contentImg = [...element.querySelectorAll('.vfz-hero-container__content .image.parbase img, .vfz-hero-container__content .progressive-image img')]
    .find((img) => !isBadge(img));
  // promo (catalog variant v_f6db99adb745): product image in the content grid, or the orange deal
  // layout (bg-primary section with a grouped checklist), even if the importer dropped the image
  const promoLayout = !!element.querySelector('.vfz-hero-container__content .image.parbase .progressive-image')
    || !!element.querySelector(':scope > section.bg-primary .vfz-grouping .bullet-list');
  if (contentImg) {
    // the product image is the authored media; any section background is a decorative gradient
    media = makeImg(document, bestSrc(contentImg), contentImg.getAttribute('alt'));
    isPromo = true;
  } else if (promoLayout) {
    isPromo = true;
  }

  // Background video (full-background variant)
  const isFullBackground = section.getAttribute('data-vbi-background-type') === 'video'
    || !!element.querySelector(':scope > section > .vfz-hero-container__background-video--hidden .vfz-background-video-v2, :scope > section > .vfz-hero-container__background-video .vfz-background-video-v2');
  if (isFullBackground) {
    const videoUrl = findVideoUrl(element);
    if (videoUrl) {
      const a = document.createElement('a');
      a.href = videoUrl;
      a.textContent = videoUrl;
      media = a;
    }
  }

  // Content in document order
  const content = [];
  const contentRoot = element.querySelector('.vfz-hero-container__content') || element;
  contentRoot.querySelectorAll('.image.parbase img, .vfz-title__element, .bullet-list ul, .text.parbase > div, .button a[href]').forEach((node) => {
    if (isMobileDuplicate(node, contentRoot)) return;
    if (node.matches('img')) {
      if (isBadge(node)) content.push(makeImg(document, node.getAttribute('src'), node.getAttribute('alt')));
    } else if (node.matches('a')) {
      content.push(makeLink(document, node));
    } else if (node.matches('ul')) {
      const ul = document.createElement('ul');
      node.querySelectorAll('li').forEach((li) => {
        const t = clean(li.textContent);
        if (!t) return;
        const item = document.createElement('li');
        item.textContent = t;
        ul.append(item);
      });
      if (ul.children.length) content.push(ul);
    } else if (node.matches('.vfz-title__element')) {
      const t = clean(node.textContent);
      if (!t) return;
      const tag = /^h[1-6]$/i.test(node.tagName) ? node.tagName.toLowerCase() : 'p';
      const el = document.createElement(tag);
      el.textContent = t;
      content.push(el);
    } else {
      node.querySelectorAll('p, h2, h3, h4, ul, ol').forEach((child) => {
        if (!clean(child.textContent)) return;
        const h = child.matches('p') ? headingFromText(document, child) : null;
        content.push(h || child);
      });
    }
  });

  // boxed promo (/wifigarantie #deal): the orange surface is a rounded .vfz-grouping.bg-primary
  // panel inside the content container (an experience fragment), not the full-width section
  // background -> 'hero-banner (promo, boxed)'
  const isBoxed = isPromo && !section.matches('.bg-primary')
    && !!element.querySelector('.experiencefragment .vfz-grouping.bg-primary');

  // Library convention: one column; row 1 = media (background/product image), row 2 = content.
  // The block JS sorts cells by type, so either row may be empty or missing.
  const cells = [[media || ''], [content.length ? content : '']];
  let name = 'hero-banner';
  if (isFullBackground) name = 'hero-banner (full-background)';
  else if (isBoxed) name = 'hero-banner (promo, boxed)';
  else if (isPromo) name = 'hero-banner (promo)';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
