/* eslint-disable */
/* global WebImporter */

/**
 * cards-icon
 * Authoring table: one row per item -> icon | label (text or a single link).
 * Source forms:
 *  - toptask tiles (section.vfz-toptask > .vfz-tile > a): font icon -> :icon-name: (EDS icon notation),
 *    label = link with the tile title (+ tile text when it differs) -> 'cards-icon'
 *  - grouped image + text tiles (image.parbase svg + text.parbase) -> 'cards-icon (light)'
 *  - image-only tiles (image.parbase svg, label from alt text) -> 'cards-icon (icons-only)'
 */

// Scene7 /is/image/ URLs need a size: "fit" without wid/hei returns 403, no wid serves a soft default.
function sizeScene7(url, wid = 1484) {
  if (!url || !/scene7\.com\/is\/image\//.test(url) || /[?&]wid=/.test(url)) return url;
  return `${url}${url.includes('?') ? '&' : '?'}wid=${wid}`;
}

const clean = (t) => (t || '').replace(/\s+/g, ' ').trim();

function iconName(span) {
  if (!span) return '';
  const cls = [...span.classList].find((c) => /^icon-[a-z0-9]/.test(c));
  return cls ? cls.replace(/^icon-/, '') : '';
}

function makeImg(document, src) {
  const img = document.createElement('img');
  img.src = keepSvgImage(sizeScene7(src.getAttribute('data-src') || src.getAttribute('src') || ''));
  img.alt = src.getAttribute('alt') || '';
  return img;
}

// The importer turns <img src="*.svg"> into :name: icon tokens (convertIcons). These are DAM icon
// images, not project icons, so a harmless query keeps them as images.
const keepSvgImage = (url) => (/\.svg$/i.test(url || '') ? `${url}?fmt=svg` : url);

export default function parse(element, { document }) {
  const cells = [];
  let name = 'cards-icon';

  const tiles = [...element.querySelectorAll('.vfz-tile')];
  if (tiles.length) {
    tiles.forEach((tile) => {
      const srcLink = tile.querySelector('a[href]');
      const icon = iconName(tile.querySelector('.vfz-tile__icon'));
      const title = clean((tile.querySelector('.vfz-tile__title-text') || {}).textContent);
      const text = clean((tile.querySelector('span.vfz-tile__text') || {}).textContent);
      const label = [];
      if (title) {
        const p = document.createElement('p');
        if (srcLink) {
          const a = document.createElement('a');
          a.href = srcLink.getAttribute('href');
          a.textContent = title;
          p.append(a);
        } else {
          p.textContent = title;
        }
        label.push(p);
      }
      if (text && text !== title) {
        const p = document.createElement('p');
        p.textContent = text;
        label.push(p);
      }
      if (!icon && !label.length) return;
      cells.push([icon ? `:${icon}:` : '', label.length ? label : '']);
    });
  } else {
    // one unit per image: the highest ancestor (inside element) that holds only this image
    const imgs = [...element.querySelectorAll('.image.parbase img, img.svg')]
      .filter((img, i, arr) => arr.indexOf(img) === i);
    let hasText = false;
    let hasParagraphs = false;
    imgs.forEach((img) => {
      let unit = img;
      while (unit.parentElement && unit.parentElement !== element
        && unit.parentElement.querySelectorAll('.image.parbase img, img.svg').length === 1) {
        unit = unit.parentElement;
      }
      const label = [];
      // contact strip (/tv-internet): titled items (title, text, text-link button)
      const titleEl = unit.querySelector('.vfz-title .vfz-title__element');
      if (titleEl && clean(titleEl.textContent)) {
        const h = document.createElement(/^h[1-6]$/i.test(titleEl.tagName) ? titleEl.tagName.toLowerCase() : 'h3');
        h.textContent = clean(titleEl.textContent);
        label.push(h);
      }
      unit.querySelectorAll('.text.parbase p, .text.parbase li').forEach((p) => {
        if (!clean(p.textContent)) return;
        const out = document.createElement('p');
        // move a trailing <br> out of <b>/<strong> so markdown keeps the line break
        out.innerHTML = p.innerHTML.replace(/(<br\s*\/?>)\s*(<\/(b|strong)>)/gi, '$2$1');
        out.querySelectorAll('[style], [class]').forEach((n) => { n.removeAttribute('style'); n.removeAttribute('class'); });
        label.push(out);
      });
      if (titleEl && label.length) {
        unit.querySelectorAll('.btn-wrap a[href]').forEach((src) => {
          const t = clean((src.querySelector('.btn-title') || src).textContent);
          if (!t) return;
          const p = document.createElement('p');
          const a = document.createElement('a');
          a.href = src.getAttribute('href');
          a.textContent = t;
          p.append(a);
          label.push(p);
        });
      }
      const links = [...unit.querySelectorAll('a[href]')].filter((a) => clean(a.textContent));
      if (label.length) {
        hasText = true;
        // a paragraph that is only a link is a link label, not descriptive text
        if (label.some((p) => clean(p.textContent) !== clean([...p.querySelectorAll('a')].map((a) => a.textContent).join('')))) {
          hasParagraphs = true;
        }
      } else if (links.length) {
        const p = document.createElement('p');
        const a = document.createElement('a');
        a.href = links[0].getAttribute('href');
        a.textContent = clean((links[0].querySelector('.btn-title') || links[0]).textContent);
        p.append(a);
        label.push(p);
        hasText = true;
      } else if (clean(img.getAttribute('alt'))) {
        // icons-only: the alt text is the (visually hidden) label
        const p = document.createElement('p');
        p.textContent = clean(img.getAttribute('alt'));
        label.push(p);
      }
      cells.push([makeImg(document, img), label.length ? label : '']);
    });
    // image icons labelled only by links (smartwifi quick links, catalog variant v_fc3197481447)
    // are the default look; 'light' needs descriptive text paragraphs
    if (imgs.length) {
      if (hasParagraphs) name = 'cards-icon (light)';
      else if (hasText) name = 'cards-icon';
      else name = 'cards-icon (icons-only)';
    }
  }

  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
