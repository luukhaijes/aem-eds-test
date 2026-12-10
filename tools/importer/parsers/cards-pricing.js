/* eslint-disable */
/* global WebImporter */

/**
 * cards-pricing
 * Authoring table: one row per plan -> ribbon text (optional) | body
 * (heading, feature list, price paragraph, button link paragraphs).
 * Repeating unit: direct grid columns (:scope > .row > .cell-component), which hold either a
 * vfz-grouping plan card (televisie) or an article.vfz-card-v2 plan card (aanbiedingen/internet).
 * Images do not occur in these instances; an image cell is added only when a plan has one.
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
    return (sized.filter((e) => e.w <= 1128).pop() || sized[sized.length - 1]).u;
  }
  return img.getAttribute('data-src') || img.getAttribute('src') || '';
}

function textWithoutSrOnly(node) {
  const copy = node.cloneNode(true);
  copy.querySelectorAll('.sr-only').forEach((s) => s.remove());
  return clean(copy.textContent);
}

function buildUspList(document, ul) {
  const out = document.createElement('ul');
  ul.querySelectorAll(':scope > li').forEach((li) => {
    const titleEl = li.querySelector('.z-usp-list__usp-title') || li;
    const t = textWithoutSrOnly(titleEl);
    if (!t) return;
    const item = document.createElement('li');
    if (li.querySelector('.z-usp-list__usp-content--crossed')) {
      const del = document.createElement('del');
      del.textContent = t;
      item.append(del);
    } else {
      // included feature icon (e.g. icon-wifi-speed-1000) -> EDS icon token ":wifi-speed-1000: "
      const iconEl = li.querySelector('.z-usp-list__usp-icon');
      const iconCls = iconEl ? [...iconEl.classList].find((c) => /^icon-[a-z0-9]/.test(c) && c !== 'icon-close') : null;
      item.textContent = iconCls ? `:${iconCls.replace(/^icon-/, '')}: ${t}` : t;
    }
    out.append(item);
  });
  return out.children.length ? out : null;
}

const PRICE_RE = /^€?\s*\d+([.,](\d{2}|-))?\s*(p\.?\s?m\.?|per maand)?$/i;

function buildPlainList(document, ul) {
  const out = document.createElement('ul');
  ul.querySelectorAll(':scope > li').forEach((li) => {
    const t = clean(li.textContent);
    if (!t) return;
    const item = document.createElement('li');
    item.textContent = t;
    out.append(item);
  });
  return out.children.length ? out : null;
}

// text with <br> read as a space ("Videoland<br>Basis" -> "Videoland Basis")
function brText(node) {
  const copy = node.cloneNode(true);
  copy.querySelectorAll('br').forEach((br) => br.replaceWith(' '));
  return clean(copy.textContent);
}

function buildText(document, p) {
  // "<span class=vfz-heading__h3> 8,47 p.m.</span>" (with-image sport packages) -> price paragraph
  const h3Span = p.querySelector('.vfz-heading__h3, .vfz-heading__h2');
  if (h3Span && clean(h3Span.textContent) === clean(p.textContent) && PRICE_RE.test(clean(p.textContent))) {
    const m = clean(p.textContent).match(/^(€?\s*\d+(?:[.,](?:\d{2}|-))?)\s*(.*)$/);
    const out = document.createElement('p');
    const strong = document.createElement('strong');
    strong.textContent = m ? m[1] : clean(p.textContent);
    out.append(strong);
    if (m && m[2]) out.append(` ${m[2]}`);
    return out;
  }
  // "Van <s>16,95</s> voor 8,47 per maand" -> keep the struck-through old price
  if (p.querySelector('s, del, strike')) {
    const out = document.createElement('p');
    const walk = (node, target) => {
      node.childNodes.forEach((n) => {
        if (n.nodeType === 3) target.append(n.textContent.replace(/ /g, ' '));
        else if (n.nodeType === 1 && /^(S|DEL|STRIKE)$/.test(n.tagName)) {
          const del = document.createElement('del');
          del.textContent = clean(n.textContent);
          target.append(del);
        } else if (n.nodeType === 1) walk(n, target);
      });
    };
    walk(p, out);
    out.normalize();
    if (out.firstChild && out.firstChild.nodeType === 3) out.firstChild.textContent = out.firstChild.textContent.replace(/^\s+/, '');
    if (out.lastChild && out.lastChild.nodeType === 3) out.lastChild.textContent = out.lastChild.textContent.replace(/\s+$/, '');
    out.childNodes.forEach((n) => { if (n.nodeType === 3) n.textContent = n.textContent.replace(/\s+/g, ' '); });
    return out;
  }
  // "TV<br><span class=vfz-heading__h3>Start</span>" -> plan heading
  if (p.querySelector('.vfz-heading__h3, .vfz-heading__h2')) {
    const h = document.createElement('h3');
    h.textContent = brText(p);
    return h;
  }
  // "<span class=vfz-heading__h1>13,50</span> p.m." -> price paragraph
  const big = p.querySelector('.vfz-heading__h1');
  const out = document.createElement('p');
  if (big) {
    const strong = document.createElement('strong');
    strong.textContent = clean(big.textContent);
    out.append(strong);
    const rest = clean(p.textContent.replace(big.textContent, ''));
    if (rest) out.append(` ${rest}`);
  } else if (p.innerHTML.split(/<br\s*\/?>/i).filter((h) => clean(h.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' '))).length > 1) {
    // "Aantal apparaten tegelijk<br><b>1</b>": keep the line break and the bold value
    const lines = p.innerHTML.split(/<br\s*\/?>/i).map((h) => {
      const tmp = document.createElement('span');
      tmp.innerHTML = h;
      return { text: clean(tmp.textContent), bold: !!tmp.querySelector('b, strong') && clean(tmp.textContent) === clean([...tmp.querySelectorAll('b, strong')].map((b) => b.textContent).join('')) };
    }).filter((l) => l.text);
    lines.forEach((l, i) => {
      if (i) out.append(document.createElement('br'));
      if (l.bold) {
        const strong = document.createElement('strong');
        strong.textContent = l.text;
        out.append(strong);
      } else {
        out.append(l.text);
      }
    });
  } else {
    out.textContent = clean(p.textContent);
  }
  return out;
}

function buildButton(document, a) {
  const title = a.querySelector('.btn-title');
  const link = document.createElement('a');
  link.href = a.getAttribute('href') || '';
  link.textContent = clean(title ? title.textContent : a.textContent);
  return ctaParagraph(document, a, link);
}

export default function parse(element, { document }) {
  const cells = [];
  let units = [...element.querySelectorAll(':scope > .row > .cell-component')];
  // /videoland: the block root is the responsive wrapper (z-dynamic-content) around the grid
  if (!units.length) units = [...element.querySelectorAll(':scope > .grid-row > .row > .cell-component')];
  if (!units.length) units = [...element.querySelectorAll('article.vfz-card-v2')];

  // with-image (catalog variant v_f24c96f67ef9): grouping plan cards (no card component) that
  // each open with an image above the plan name
  const isWithImage = units.length > 0 && units.every((u) => !u.querySelector('article.vfz-card-v2')
    && u.querySelector('.vfz-grouping__content-details > .image.parbase img'));

  // horizontal (catalog variant, /videoland streaming add-ons): logo column (col-4) beside the
  // name / price / links column in every plan
  const isHorizontal = !isWithImage && units.length > 0 && units.every((u) => {
    const logo = u.querySelector('.cell-component.col-4 .image.parbase img');
    const side = logo && logo.closest('.cell-component.col-4').nextElementSibling;
    return !!(side && side.querySelector('.vfz-title'));
  });

  units.forEach((unit) => {
    const ribbonEl = unit.querySelector('.vfz-ribbon-label__text');
    let ribbon = ribbonEl ? clean(ribbonEl.textContent) : '';
    // with-image: every badge is its own paragraph; --alternate-color (orange) badges are <em>
    if (isWithImage) {
      const badges = [];
      unit.querySelectorAll('.vfz-ribbon-label').forEach((label) => {
        const t = clean((label.querySelector('.vfz-ribbon-label__text') || label).textContent);
        if (!t) return;
        const p = document.createElement('p');
        if (label.classList.contains('vfz-ribbon-label--alternate-color')) {
          const em = document.createElement('em');
          em.textContent = t;
          p.append(em);
        } else {
          p.textContent = t;
        }
        badges.push(p);
      });
      ribbon = badges.length ? badges : '';
    }

    const srcImg = unit.querySelector('.vfz-card-v2__media-container img, .image.parbase img');
    let image = null;
    if (srcImg) {
      image = document.createElement('img');
      image.src = sizeScene7(bestSrc(srcImg));
      image.alt = srcImg.getAttribute('alt') || '';
    }

    const body = [];
    const sel = '.vfz-card-v2__title .vfz-title__element, .vfz-card-v2__title h2, .vfz-card-v2__title h3, .vfz-card-v2__title h4, .text.parbase p, ul.z-usp-list, .btn-wrap a[href]'
      + (isWithImage ? ', .vfz-title .vfz-title__element, .text.parbase ul' : '')
      + (isHorizontal ? ', .vfz-title .vfz-title__element' : '');
    unit.querySelectorAll(sel).forEach((node) => {
      if (isWithImage && node.matches('.text.parbase li p')) return;
      // horizontal: "<a>Meer info</a>&nbsp;&nbsp;<a>Bestellen</a>" -> one text-link paragraph per link
      if (isHorizontal && node.matches('p') && node.querySelector('a[href]')
        && clean(node.textContent).replace(/\s/g, '') === [...node.querySelectorAll('a')].map((a) => clean(a.textContent)).join('').replace(/\s/g, '')) {
        node.querySelectorAll('a[href]').forEach((src) => {
          const a = document.createElement('a');
          a.href = src.getAttribute('href');
          a.textContent = clean(src.textContent);
          const p = document.createElement('p');
          p.append(a);
          body.push(p);
        });
        return;
      }
      if (node.matches('ul') && !node.matches('ul.z-usp-list')) {
        const list = buildPlainList(document, node);
        if (list) body.push(list);
      } else if (node.matches('ul')) {
        const list = buildUspList(document, node);
        if (list) body.push(list);
      } else if (node.matches('a')) {
        body.push(buildButton(document, node));
      } else if (node.closest('.vfz-card-v2__title') || ((isWithImage || isHorizontal) && node.matches('.vfz-title__element'))) {
        if (node.parentElement.closest('.vfz-title__element')) return;
        const t = clean(node.textContent);
        if (!t) return;
        const h = document.createElement(/^h[1-6]$/i.test(node.tagName) ? node.tagName.toLowerCase() : 'h3');
        h.textContent = t;
        body.push(h);
      } else if (clean(node.textContent)) {
        body.push(buildText(document, node));
      }
    });

    if (!body.length && !ribbon && !image) return;
    const row = [ribbon];
    if (image) row.push(image);
    row.push(body.length ? body : '');
    cells.push(row);
  });

  // keep a rectangular table: pad rows without an image when any row has one
  const width = Math.max(...cells.map((r) => r.length));
  cells.forEach((r) => { while (r.length < width) r.splice(1, 0, ''); });

  let name = 'cards-pricing';
  if (isWithImage) name = 'cards-pricing (with-image)';
  else if (isHorizontal) name = 'cards-pricing (horizontal)';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
