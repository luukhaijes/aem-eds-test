/* eslint-disable */
/* global WebImporter */

/**
 * cards-contact
 * Authoring table: one row per contact channel -> icon image | heading + details text + link.
 * Repeating unit: direct grid columns (:scope > .row > .cell-component) of the contact grid.
 * When a column holds several icon items (nested grids on /smartwifi, /videoland), the unit is
 * each icon item instead: the highest ancestor of an icon image that holds no other icon.
 * Variant no-box (icon-left USP items without a card box: no vfz-grouping in the block)
 * -> 'cards-contact (no-box)'.
 * compact (with no-box): small items - every title uses the 20px vfz-heading__h5 style and every icon
 * sits in a narrow col-md-2 column (/smartwifi; /videoland uses h4 titles in col-md-3)
 * -> 'cards-contact (no-box, compact)'.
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

function cleanRich(document, node) {
  const out = document.createElement(node.tagName.toLowerCase());
  out.innerHTML = node.innerHTML.replace(/(<br\s*\/?>)\s*(<\/(b|strong|i|em|span)>)/gi, '$2$1');
  out.querySelectorAll('[class], [style]').forEach((n) => { n.removeAttribute('class'); n.removeAttribute('style'); });
  out.querySelectorAll('span').forEach((s) => s.replaceWith(...s.childNodes));
  while (out.lastChild && (out.lastChild.nodeName === 'BR' || (out.lastChild.nodeType === 3 && !out.lastChild.textContent.trim()))) {
    out.lastChild.remove();
  }
  return out;
}

// The importer turns <img src="*.svg"> into :name: icon tokens (convertIcons). These are DAM icon
// images, not project icons, so a harmless query keeps them as images.
const keepSvgImage = (url) => (/\.svg$/i.test(url || '') ? `${url}?fmt=svg` : url);

export default function parse(element, { document }) {
  const cells = [];
  let units = [...element.querySelectorAll(':scope > .row > .cell-component')];
  if (!units.length) units = [...element.querySelectorAll('.vfz-grouping')];
  const ICON = '.image.parbase img';
  if (units.some((u) => u.querySelectorAll(ICON).length > 1)) {
    units = [...element.querySelectorAll(ICON)].map((img) => {
      let unit = img;
      while (unit.parentElement && unit.parentElement !== element
        && unit.parentElement.querySelectorAll(ICON).length === 1) unit = unit.parentElement;
      return unit;
    });
  }
  const isNoBox = units.length > 0 && !element.querySelector('.vfz-grouping')
    && units.every((u) => u.querySelector(ICON) && u.querySelector('.vfz-title'));

  units.forEach((unit) => {
    let icon = '';
    const srcImg = unit.querySelector('.image.parbase img, img');
    if (srcImg) {
      const img = document.createElement('img');
      img.src = keepSvgImage(sizeScene7(srcImg.getAttribute('data-src') || srcImg.getAttribute('src') || ''));
      img.alt = srcImg.getAttribute('alt') || '';
      icon = img;
    }

    const body = [];
    unit.querySelectorAll('.vfz-title__element, .vfz-title > span, .vfz-title > h2, .vfz-title > h3, .vfz-title > h4, .text.parbase p, .text.parbase ul, .btn-wrap a[href], .link a.vfz-link[href]').forEach((node) => {
      if (node.matches('a.vfz-link')) {
        // text link with chevron ("Naar de Community") -> plain link paragraph
        const a = document.createElement('a');
        a.href = node.getAttribute('href');
        a.textContent = clean(node.textContent);
        if (!a.textContent) return;
        const p = document.createElement('p');
        p.append(a);
        body.push(p);
      } else if (node.matches('a')) {
        const a = document.createElement('a');
        // tel://088... -> tel:088...
        a.href = (node.getAttribute('href') || '').replace(/^tel:\/\//i, 'tel:');
        a.textContent = clean((node.querySelector('.btn-title') || node).textContent);
        body.push(ctaParagraph(document, node, a));
      } else if (node.closest('.vfz-title')) {
        if (node.parentElement.closest('.vfz-title__element')) return;
        const t = clean(node.textContent);
        if (!t) return;
        const h = document.createElement(/^h[1-6]$/i.test(node.tagName) ? node.tagName.toLowerCase() : 'h3');
        h.textContent = t;
        body.push(h);
      } else if (clean(node.textContent)) {
        body.push(cleanRich(document, node));
      }
    });

    if (!icon && !body.length) return;
    cells.push([icon, body.length ? body : '']);
  });

  const isCompact = isNoBox && units.every((u) => {
    const title = u.querySelector('.vfz-title__element');
    const iconCol = u.querySelector(ICON).closest('.cell-component');
    return title && /(^|\s)vfz-heading__h[56](\s|$)/.test(title.className)
      && iconCol && iconCol.classList.contains('col-md-2');
  });
  // shadow (/klantenservice contact cards): every card is a transparent shadowed box
  // (vfz-grouping.vfz-shadow--s without a bg-* background; /wifigarantie's boxes are bg-white)
  const boxes = units.map((u) => (u.matches('.vfz-grouping') ? u : u.querySelector('.vfz-grouping')));
  const isShadow = !isNoBox && units.length > 0 && boxes.every((b) => b && b.classList.contains('vfz-shadow--s')
    && ![...b.classList].some((c) => /^bg-/.test(c)));
  let name = 'cards-contact';
  if (isShadow) name = 'cards-contact (shadow)';
  else if (isCompact) name = 'cards-contact (no-box, compact)';
  else if (isNoBox) name = 'cards-contact (no-box)';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
