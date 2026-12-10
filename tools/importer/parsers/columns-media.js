/* eslint-disable */
/* global WebImporter */

/**
 * columns-media
 * Authoring table: one row -> media (image) | text (heading, text, links), in source column order.
 * Variants:
 *  - boxed: horizontal card (article.vfz-card-v2 .vfz-card-v2__container--horizontal) -> 'columns-media (boxed)'
 *  - background: coloured hero band (section.bg-primary / image background) -> 'columns-media (background)'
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

function bestSrc(img) {
  const set = img.getAttribute('data-srcset') || img.getAttribute('srcset') || '';
  const entries = set.split(/,\s*(?=https?:|\/)/).map((s) => s.trim().split(/\s+/)).filter((p) => p[0]);
  if (entries.length) {
    const sized = entries.map(([u, w]) => ({ u, w: parseInt(w, 10) || 0 })).sort((a, b) => a.w - b.w);
    return (sized.filter((e) => e.w <= 1484).pop() || sized[sized.length - 1]).u;
  }
  return img.getAttribute('data-src') || img.getAttribute('src') || '';
}

function makeImg(document, src) {
  const img = document.createElement('img');
  img.src = sizeScene7(bestSrc(src));
  img.alt = src.getAttribute('alt') || '';
  return img;
}

function cleanRich(document, node) {
  const out = document.createElement(node.tagName.toLowerCase());
  out.innerHTML = node.innerHTML.replace(/(<br\s*\/?>)\s*(<\/(b|strong|i|em|span)>)/gi, '$2$1');
  out.querySelectorAll('[class], [style]').forEach((n) => { n.removeAttribute('class'); n.removeAttribute('style'); });
  out.querySelectorAll('span').forEach((s) => s.replaceWith(...s.childNodes));
  // drop trailing <br>
  while (out.lastChild && (out.lastChild.nodeName === 'BR' || (out.lastChild.nodeType === 3 && !out.lastChild.textContent.trim()))) {
    out.lastChild.remove();
  }
  return out;
}

function makeButton(document, a) {
  const link = document.createElement('a');
  link.href = a.getAttribute('href') || '';
  link.textContent = clean((a.querySelector('.btn-title') || a).textContent);
  return ctaParagraph(document, a, link);
}

// AEM renders some copy twice: once for portrait (mobile) and once for landscape (desktop)
function isMobileDuplicate(node, root) {
  return !!node.closest('.z-dynamic-content--hidden-landscape')
    && !!root.querySelector('.z-dynamic-content--hidden-portrait');
}

// Scene7 video viewer iframe -> poster image linked to the viewer (the block plays only .mp4 links)
function videoPoster(document, iframe) {
  const src = iframe.getAttribute('src') || iframe.getAttribute('data-src') || '';
  let url;
  try { url = new URL(src, 'https://www.ziggo.nl'); } catch (e) { return null; }
  const poster = url.searchParams.get('posterimage');
  if (!poster || !/scene7\.com$/.test(url.hostname)) return null;
  const img = document.createElement('img');
  img.src = sizeScene7(encodeURI(`https://${url.hostname}/is/image/${poster}`));
  img.alt = iframe.getAttribute('title') || '';
  const a = document.createElement('a');
  a.href = url.href;
  a.append(img);
  return a;
}

const PART_SEL = 'figure.vfz-video iframe, .link a.vfz-link[href], .image.parbase img, .vfz-title__element, .vfz-title h1, .vfz-title h2, .vfz-title h3, .vfz-title h4, .text.parbase p, .text.parbase ul, .text.parbase ol, .button a[href], .bullet-list ul.vfz-bullet-list';

function collect(document, col, root = col) {
  const media = [];
  const text = [];
  const extra = [];
  const hasText = !!col.querySelector('.vfz-title, .button a[href], .link a.vfz-link[href]');
  col.querySelectorAll(PART_SEL).forEach((node) => {
    if (isMobileDuplicate(node, root)) return;
    if (node.matches('iframe')) {
      const poster = videoPoster(document, node);
      if (poster) media.push(poster);
      return;
    }
    if (node.matches('a.vfz-link')) {
      // text link with chevron (not a button)
      const link = document.createElement('a');
      link.href = node.getAttribute('href');
      link.textContent = clean(node.textContent);
      if (!link.textContent) return;
      const p = document.createElement('p');
      p.append(link);
      text.push(p);
      return;
    }
    if (node.matches('img')) {
      (hasText ? text : media).push(makeImg(document, node));
    } else if (node.matches('a')) {
      text.push(makeButton(document, node));
    } else if (node.matches('ul.vfz-bullet-list')) {
      const ul = document.createElement('ul');
      node.querySelectorAll(':scope > li').forEach((li) => {
        if (!clean(li.textContent)) return;
        const item = document.createElement('li');
        item.textContent = clean(li.textContent);
        ul.append(item);
      });
      if (ul.children.length) text.push(ul);
    } else if (node.closest('.vfz-title')) {
      if (node.parentElement.closest('.vfz-title__element')) return;
      // title icon (<img class="vfz-title__icon"> inside the heading) goes before the heading;
      // DAM .svg gets a query so the importer keeps it as an image, not a :name: icon token
      const titleIcon = node.querySelector('img.vfz-title__icon');
      if (titleIcon && titleIcon.getAttribute('src')) {
        const icon = document.createElement('img');
        const isrc = titleIcon.getAttribute('src');
        icon.src = /\.svg$/i.test(isrc) ? `${isrc}?fmt=svg` : isrc;
        icon.alt = titleIcon.getAttribute('alt') || '';
        text.push(icon);
      }
      const t = clean(node.textContent);
      if (!t) return;
      // <span class="vfz-title__element vfz-heading__h4"> is a styled heading: keep its level
      const lvl = (node.className.match(/vfz-heading__h([1-6])(?![-\w])/) || [])[1];
      let tag = 'p';
      if (/^h[1-6]$/i.test(node.tagName)) tag = node.tagName.toLowerCase();
      else if (lvl) tag = `h${lvl}`;
      const h = document.createElement(tag);
      h.textContent = t;
      text.push(h);
    } else {
      if (node.parentElement.closest('.text.parbase ul, .text.parbase ol')) return;
      if (!clean(node.textContent)) return;
      (hasText ? text : extra).push(cleanRich(document, node));
    }
  });
  return { media, text, extra };
}

export default function parse(element, { document }) {
  const section = element.querySelector('section') || element;
  const card = element.querySelector('article.vfz-card-v2');
  // boxed: horizontal card (experience fragment), or the two columns wrapped in a white
  // grouping box with a shadow (catalog variant v_e507a7d933f2)
  const isBoxed = !!(card && card.querySelector('.vfz-card-v2__container--horizontal'))
    || (!card && !!element.querySelector('.vfz-hero-container__content > .grouping > .vfz-grouping[class*="vfz-shadow"] .grid-row'));
  const isBackground = !isBoxed && (section.classList.contains('bg-primary')
    || section.getAttribute('data-vbi-background-type') === 'image');

  let columns;
  if (card) {
    columns = [...card.querySelectorAll('.vfz-card-v2__content-container, .vfz-card-v2__media-container')];
  } else {
    const content = element.querySelector('.vfz-hero-container__content') || element;
    const grid = element.matches('.grid-row') ? element
      : (content.querySelector(':scope > .grid-row') || content.querySelector('.grid-row'));
    columns = grid ? [...grid.querySelectorAll(':scope > .row > .cell-component')] : [];
  }

  const row = [];
  const extras = [];
  let textCell = null;
  columns.forEach((col) => {
    if (col.matches('.vfz-card-v2__media-container')) {
      const img = col.querySelector('img.vfz-card-v2__image--large') || col.querySelector('img');
      if (img) row.push([makeImg(document, img)]);
      return;
    }
    const { media, text, extra } = collect(document, col, element);
    extras.push(...extra);
    if (text.length) {
      textCell = text;
      row.push(text);
    } else if (media.length) {
      row.push(media);
    }
  });
  // captions/legal text next to the media go to the end of the text column
  if (extras.length) {
    if (textCell) textCell.push(...extras);
    else row.push(extras);
  }

  // image-right (catalog variant v_71ef392b5d0d): an icon benefit list (2+ nested icon + title rows)
  // beside a product image. Authored media-first: the block moves the media right on desktop.
  const iconList = (col) => [...col.querySelectorAll('.grid-row')]
    .filter((g) => g.querySelector('.image.parbase img.svg') && g.querySelector('.vfz-title')).length >= 2;
  const isImageRight = !card && !isBoxed && !isBackground && columns.length === 2
    && iconList(columns[0]) && !iconList(columns[1]) && row.length === 2 && row[0] === textCell;
  if (isImageRight) row.reverse();

  // light (catalog option light, /klantenservice Ziggy card): mascot illustration in a narrow
  // column beside a titles-only greeting, inside a card body. The two-line greeting
  // ("Hi! Ik ben Ziggy," / "de AI-Assistent") is one heading with a line break.
  const isLight = !card && !isBoxed && !isBackground && !isImageRight && !!element.closest('.vfz-card-v2__body')
    && columns.length === 2 && columns[0].classList.contains('col-md-2') && !!columns[0].querySelector('.image.parbase img')
    && !!textCell && textCell.every((n) => /^H[1-6]$/.test(n.tagName));
  if (isLight && textCell.length > 1) {
    const h = document.createElement(textCell[0].tagName.toLowerCase());
    textCell.forEach((n, i) => {
      if (i) h.append(document.createElement('br'));
      h.append(n.textContent);
    });
    row[row.indexOf(textCell)] = [h];
  }

  const cells = [row.length ? row : ['']];
  let name = 'columns-media';
  if (isBoxed) name = 'columns-media (boxed)';
  else if (isBackground) name = 'columns-media (background)';
  else if (isImageRight) name = 'columns-media (image-right)';
  else if (isLight) name = 'columns-media (light)';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
