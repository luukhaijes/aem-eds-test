/* eslint-disable */
/* global WebImporter */

/**
 * accordion-faq
 * Authoring table: one row per question -> question | answer (rich text, links, button links).
 * Repeating unit: .vfz-accordion-item (header button title + section.vfz-accordion-item__body).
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

function cleanRich(document, node, tag) {
  const out = document.createElement(tag || node.tagName.toLowerCase());
  out.innerHTML = node.innerHTML.replace(/(<br\s*\/?>)\s*(<\/(b|strong|i|em|span)>)/gi, '$2$1');
  out.querySelectorAll('[class], [style], [id]').forEach((n) => {
    n.removeAttribute('class'); n.removeAttribute('style'); n.removeAttribute('id');
  });
  out.querySelectorAll('span').forEach((s) => s.replaceWith(...s.childNodes));
  while (out.lastChild && (out.lastChild.nodeName === 'BR' || (out.lastChild.nodeType === 3 && !out.lastChild.textContent.trim()))) {
    out.lastChild.remove();
  }
  return out;
}

function bestSrc(img) {
  const set = img.getAttribute('data-srcset') || img.getAttribute('srcset') || '';
  const entries = set.split(/,\s*(?=https?:|\/)/).map((s) => s.trim().split(/\s+/)).filter((p) => p[0]);
  if (entries.length) {
    const sized = entries.map(([u, w]) => ({ u, w: parseInt(w, 10) || 0 })).sort((a, b) => a.w - b.w);
    return (sized.filter((e) => e.w <= 1128).pop() || sized[sized.length - 1]).u;
  }
  return img.getAttribute('data-src') || img.getAttribute('src') || '';
}

// side-card (wifigarantie, catalog option side-card): an orange vfz-grouping box with an image,
// heading, text and CTA beside the FAQ -> one single-cell row
function sideCard(document, box) {
  const out = [];
  box.querySelectorAll('.image.parbase img, .vfz-title__element, .text.parbase p, .btn-wrap a[href]').forEach((node) => {
    if (node.matches('img')) {
      const img = document.createElement('img');
      img.src = sizeScene7(bestSrc(node));
      img.alt = node.getAttribute('alt') || '';
      out.push(img);
    } else if (node.matches('a')) {
      const a = document.createElement('a');
      a.href = node.getAttribute('href');
      a.textContent = clean((node.querySelector('.btn-title') || node).textContent);
      if (a.textContent) out.push(ctaParagraph(document, node, a));
    } else if (node.matches('.vfz-title__element')) {
      const t = clean(node.textContent);
      if (!t) return;
      const h = document.createElement(/^h[1-6]$/i.test(node.tagName) ? node.tagName.toLowerCase() : 'h3');
      h.textContent = t;
      out.push(h);
    } else if (clean(node.textContent)) {
      out.push(cleanRich(document, node));
    }
  });
  return out;
}

export default function parse(element, { document }) {
  const cells = [];
  // block title: a heading in the wrapper, outside the FAQ list and the side card
  const card = [...element.querySelectorAll('.vfz-grouping.bg-primary')]
    .find((g) => !g.closest('.faq.section') && g.querySelector('.vfz-title__element') && g.querySelector('.btn-wrap a[href]'));
  element.querySelectorAll('.vfz-title__element').forEach((t) => {
    if (t.closest('.faq.section') || (card && card.contains(t)) || !clean(t.textContent)) return;
    const h = document.createElement(/^h[1-6]$/i.test(t.tagName) ? t.tagName.toLowerCase() : 'h2');
    h.textContent = clean(t.textContent);
    cells.push([h]);
  });

  element.querySelectorAll('.vfz-accordion-item').forEach((item) => {
    if (item.parentElement.closest('.vfz-accordion-item')) return;
    const titleEl = item.querySelector('.vfz-accordion-item__title') || item.querySelector('.vfz-accordion-item__header');
    const question = clean(titleEl ? titleEl.textContent : '');
    const body = item.querySelector('.vfz-accordion-item__body') || item;

    const answer = [];
    // some answers are authored as bare <div> blocks inside the text component instead of <p>
    const answerSel = '.text.parbase p, .text.parbase ul, .text.parbase ol, .text.parbase table, .vfz-title__element, .btn-wrap a[href], .image.parbase img, .text.parbase [data-test="text"] > div';
    body.querySelectorAll(answerSel).forEach((node) => {
      if (node.matches('div')) {
        if (node.querySelector('p, ul, ol, table, div') || !clean(node.textContent)) return;
        answer.push(cleanRich(document, node, 'p'));
        return;
      }
      if (node.matches('a')) {
        const a = document.createElement('a');
        a.href = node.getAttribute('href');
        a.textContent = clean((node.querySelector('.btn-title') || node).textContent);
        answer.push(ctaParagraph(document, node, a));
      } else if (node.matches('img')) {
        const img = document.createElement('img');
        img.src = sizeScene7(node.getAttribute('data-src') || node.getAttribute('src') || '');
        img.alt = node.getAttribute('alt') || '';
        answer.push(img);
      } else if (node.matches('.vfz-title__element')) {
        const t = clean(node.textContent);
        if (!t) return;
        const h = document.createElement(/^h[1-6]$/i.test(node.tagName) ? node.tagName.toLowerCase() : 'p');
        h.textContent = t;
        answer.push(h);
      } else {
        if (node.parentElement.closest('.text.parbase ul, .text.parbase ol, .text.parbase table')) return;
        if (!clean(node.textContent)) return;
        answer.push(cleanRich(document, node));
      }
    });

    if (!question && !answer.length) return;
    cells.push([question, answer.length ? answer : '']);
  });

  let name = 'accordion-faq';
  if (card) {
    const content = sideCard(document, card);
    if (content.length) {
      cells.push([content]);
      name = 'accordion-faq (side-card)';
    }
  }
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
