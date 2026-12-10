/* eslint-disable */
/* global WebImporter */
import parseAccordionFaq from './accordion-faq.js';

/**
 * bundle-configurator
 * Authoring table (blocks/bundle-configurator, static):
 *  - a single-cell row starting with a heading opens a step (heading + intro text)
 *  - each following multi-cell row is a selectable option: image | details | optional note
 *  - other single-cell rows (not starting with a heading) are extra step content (add-ons, notes)
 * Source: div.z-bundle-builder__steps > div.z-bundle-builder-progress-step__wrapper (one per step).
 * Only the steps are read: the sticky sidebar / basket, the loading overlay ("Bezig met laden...")
 * and div.product-seo are ignored; empty steps (5 and 6 on /tv-internet) are skipped.
 * Options per step, in document order:
 *  - div.z-product-card (internet / tv packages): desktop image | promo label, name, USP list | discount strip
 *  - div.z-contract-promo-card-group-card (contract): background image | price title, contract length
 *  - div.z-hardware-card-group__card (hardware): image | name, description
 *  - article.vfz-card-v2 (overstappen): image | title, text
 * The FAQ step (div.z-bundle-builder-progress-step__content > div.faq.section) is NOT part of this
 * block: it is moved out to directly after the configurator and parsed by the accordion-faq parser,
 * so it is neither parsed twice nor nested inside this table.
 * Prices on /tv-internet are only in the contract options; package cards carry no price in the source.
 */

const WIDTH = 3;
const clean = (t) => (t || '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim();

// Scene7 /is/image/ URLs need a size: "fit" without wid/hei returns 403, no wid serves a soft default.
function sizeScene7(url, wid = 1484) {
  if (!url || !/scene7\.com\/is\/image\//.test(url) || /[?&]wid=/.test(url)) return url;
  return `${url}${url.includes('?') ? '&' : '?'}wid=${wid}`;
}

function bestSrc(img) {
  const set = img.getAttribute('data-srcset') || img.getAttribute('srcset') || '';
  const entries = set.split(/,\s*(?=https?:|\/)/).map((s) => s.trim().split(/\s+/)).filter((p) => p[0]);
  if (entries.length) {
    const sized = entries.map(([u, w]) => ({ u, w: parseInt(w, 10) || 0 })).sort((a, b) => a.w - b.w);
    return (sized.filter((e) => e.w <= 1484).pop() || sized[sized.length - 1]).u;
  }
  const src = img.getAttribute('data-src') || img.getAttribute('src') || '';
  // 20px lazy previews (not yet loaded, no srcset): request the site rendition instead
  //  - AEM DAM ....transform/w20/high/img.jpeg -> /w1484/
  //  - Scene7 ...?wid=20 -> drop it so sizeScene7 sets wid=1484
  return src.replace('.transform/w20/', '.transform/w1484/')
    .replace(/([?&])wid=20(&|$)/, (m, a, b) => (b ? a : ''));
}

function makeImg(document, src, alt) {
  if (!src) return null;
  const img = document.createElement('img');
  img.src = sizeScene7(src);
  img.alt = alt || '';
  return img;
}

function imgFrom(document, el) {
  return el ? makeImg(document, bestSrc(el), el.getAttribute('alt')) : null;
}

function bgImage(document, el) {
  const m = ((el && el.getAttribute('style')) || '').match(/url\((['"]?)(.*?)\1\)/i);
  return m ? makeImg(document, m[2].replace(/&amp;/g, '&'), '') : null;
}

function para(document, text, wrap) {
  const t = clean(text);
  if (!t) return null;
  const p = document.createElement('p');
  if (wrap) {
    const w = document.createElement(wrap);
    w.textContent = t;
    p.append(w);
  } else {
    p.textContent = t;
  }
  return p;
}

function heading(document, tag, text) {
  const t = clean(text);
  if (!t) return null;
  const h = document.createElement(tag);
  h.textContent = t;
  return h;
}

function list(document, items) {
  const ul = document.createElement('ul');
  items.map(clean).filter(Boolean).forEach((t) => {
    const li = document.createElement('li');
    li.textContent = t;
    ul.append(li);
  });
  return ul.children.length ? ul : null;
}

const compact = (arr) => arr.filter(Boolean);

function row(...cells) {
  const r = cells.map((c) => (Array.isArray(c) ? (c.length ? c : '') : (c || '')));
  while (r.length < WIDTH) r.push('');
  return r;
}

// ---- options ----

function productCard(document, card) {
  const image = imgFrom(document, card.querySelector('img.z-product-card__image--desktop') || card.querySelector('img.z-product-card__image'));
  const label = card.querySelector('.z-product-card__promo-label .vfz-ribbon-label__text');
  const details = compact([
    label && para(document, label.textContent, 'em'),
    heading(document, 'h3', (card.querySelector('.z-product-card__title') || {}).textContent),
    list(document, [...card.querySelectorAll('.z-product-card__usp-title')].map((n) => n.textContent)),
  ]);
  const note = [];
  card.querySelectorAll('.z-product-card__promo-ribbon, .z-product-card__benefit-text-ribbon').forEach((r) => {
    const main = r.querySelector('.vfz-ribbon-label__text');
    const extra = r.querySelector('.vfz-ribbon-label__additional-text');
    const p = para(document, main && main.textContent, 'strong');
    if (p && extra && clean(extra.textContent)) p.append(` ${clean(extra.textContent)}`);
    if (p) note.push(p);
  });
  return row(image, details, note);
}

function contractCard(document, card) {
  const image = bgImage(document, card.querySelector('.z-contract-promo-card-group-card__images'));
  const details = compact([
    heading(document, 'h3', (card.querySelector('.z-contract-promo-card-group-card__title') || {}).textContent),
    para(document, (card.querySelector('.z-contract-promo-card-group-card__label-text') || {}).textContent),
    para(document, (card.querySelector('.z-contract-promo-card-group-card__description') || {}).textContent),
  ]);
  return row(image, details);
}

function hardwareCard(document, card) {
  const image = imgFrom(document, card.querySelector('img.z-hardware-card-group__card-image, img'));
  const details = compact([
    heading(document, 'h3', (card.querySelector('.z-hardware-card-group__card-title') || {}).textContent),
    ...[...card.querySelectorAll('.z-hardware-card-group__card-description p')].map((p) => para(document, p.textContent)),
  ]);
  return row(image, details);
}

function teaserCard(document, card) {
  const image = imgFrom(document, card.querySelector('img.vfz-card-v2__image--large') || card.querySelector('.vfz-card-v2__media-container img'));
  const details = compact([
    heading(document, 'h3', (card.querySelector('.vfz-card-v2__title .vfz-title__element, .vfz-card-v2__title h3') || {}).textContent),
    ...[...card.querySelectorAll('.vfz-card-v2__subtitle p, .vfz-card-v2__body .text p')].map((p) => para(document, p.textContent)),
  ]);
  return row(image, details);
}

// ---- extra step content (single-cell rows, never starting with a heading) ----

function campaign(document, node) {
  const out = [];
  const img = node.querySelector('.z-product-campaign__product-image img');
  if (img) out.push(imgFrom(document, img));
  out.push(para(document, (node.querySelector('.z-product-campaign__product-body h3') || {}).textContent, 'strong'));
  node.querySelectorAll('.z-product-campaign__product-description p').forEach((p) => out.push(para(document, p.textContent)));
  const select = node.querySelector('select');
  if (select) {
    const lbl = node.querySelector('.vfz-select__label');
    if (lbl) out.push(para(document, lbl.textContent));
    out.push(list(document, [...select.options].filter((o) => o.value !== 'deselect').map((o) => o.textContent)));
  }
  out.push(para(document, (node.querySelector('.z-product-campaign__campaign-heading') || {}).textContent, 'strong'));
  out.push(para(document, (node.querySelector('.z-product-campaign__campaign-subtitle') || {}).textContent));
  const usps = [...node.querySelectorAll('.z-product-campaign__usps li, .z-product-campaign__usp')].map((n) => n.textContent);
  if (usps.length) out.push(list(document, usps));
  return compact(out);
}

// step 1: "Heb je al een Vodafone abonnement op dit adres?" Nee / Ja + info text
function vodafoneBenefits(document, node) {
  const out = [];
  const q = node.querySelector('.z-vodafone-benefits__option-group-title .vfz-title__element, .z-vodafone-benefits__option-group-title h3');
  if (q) out.push(para(document, q.textContent, 'strong'));
  out.push(list(document, [...node.querySelectorAll('.vfz-radio__label')].map((l) => l.textContent)));
  node.querySelectorAll('.z-vodafone-benefits__info p').forEach((p) => {
    // "<b>Geen probleem! Dit kan altijd nog.</b><br> Je krijgt dan ..."
    const out2 = document.createElement('p');
    p.childNodes.forEach((n) => {
      if (n.nodeType === 3) out2.append(n.textContent.replace(/\s+/g, ' '));
      else if (n.nodeType === 1 && /^(B|STRONG)$/.test(n.tagName)) {
        const s = document.createElement('strong');
        s.textContent = clean(n.textContent);
        out2.append(s);
      } else if (n.nodeType === 1 && n.tagName === 'BR') out2.append(document.createElement('br'));
      else if (n.nodeType === 1) out2.append(n.textContent);
    });
    if (clean(out2.textContent)) out.push(out2);
  });
  return compact(out);
}

const OPTION_SEL = '.z-product-card, .z-contract-promo-card-group-card, .z-hardware-card-group__card, article.vfz-card-v2';
const EXTRA_SEL = '.z-product-campaign, .z-vodafone-benefits';

function parseStep(document, step) {
  const rows = [];
  const content = step.querySelector('.z-bundle-builder-progress-step__content') || step;
  const h = content.querySelector('h2');
  if (!h || !clean(h.textContent)) return rows;
  const header = [heading(document, 'h2', h.textContent)];
  // intro text: text components that are not inside an option or extra component
  content.querySelectorAll('.text.parbase p, p.z-vodafone-benefits__description + p').forEach((p) => {
    if (p.closest(`${OPTION_SEL}, .z-product-campaign, .z-vodafone-benefits__option-group, .z-vodafone-benefits__main-content`)) return;
    const n = para(document, p.textContent);
    if (n && !header.some((x) => x && x.textContent === n.textContent)) header.push(n);
  });
  rows.push(row(compact(header)));

  content.querySelectorAll(`${OPTION_SEL}, ${EXTRA_SEL}`).forEach((node) => {
    if (node.closest('.vfz-ab-test-hidden')) return;
    if (node.matches('.z-product-card')) rows.push(productCard(document, node));
    else if (node.matches('.z-contract-promo-card-group-card')) rows.push(contractCard(document, node));
    else if (node.matches('.z-hardware-card-group__card')) rows.push(hardwareCard(document, node));
    else if (node.matches('article.vfz-card-v2')) rows.push(teaserCard(document, node));
    else if (node.matches('.z-product-campaign')) {
      const c = campaign(document, node);
      if (c.length) rows.push(row(c));
    } else if (node.matches('.z-vodafone-benefits')) {
      const c = vodafoneBenefits(document, node);
      if (c.length) rows.push(row(c));
    }
  });
  return rows;
}

export default function parse(element, { document, params }) {
  const cells = [];
  const stepsRoot = element.querySelector('.z-bundle-builder__steps') || element;

  // FAQ step: take it out of the configurator, after the block, and parse it as accordion-faq
  const faqSteps = [...stepsRoot.querySelectorAll('.z-bundle-builder-progress-step__content')]
    .filter((c) => c.querySelector(':scope > .faq.section'));
  let anchor = element;
  faqSteps.forEach((faq) => {
    anchor.after(faq);
    anchor = faq;
  });

  [...stepsRoot.querySelectorAll(':scope > .z-bundle-builder-progress-step__wrapper')].forEach((step) => {
    if (!clean(step.textContent) && !step.querySelector('img')) return; // empty steps
    cells.push(...parseStep(document, step));
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'bundle-configurator', cells });
  element.replaceWith(block);

  faqSteps.forEach((faq) => {
    if (faq.isConnected) parseAccordionFaq(faq, { document, params });
  });
}
