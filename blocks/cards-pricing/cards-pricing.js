import { createOptimizedPicture, decorateIcons } from '../../scripts/aem.js';
import extractBackground from '../../scripts/block-background.js';

const ICON_TOKEN = /(^|\s):([a-z][a-z0-9-]*[a-z0-9]):(?=\s|$)/g;
// `:check:` means the default check mark (drawn by CSS), not an /icons/ file.
const DEFAULT_ICON = 'check';

function optimizePictures(scope) {
  scope.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
  });
}

/**
 * Turn literal `:icon-name:` tokens in feature list items into
 * `<span class="icon icon-name">` (the markup Edge Delivery produces) and drop
 * the whitespace after a leading icon. Items without a token stay unchanged.
 */
function convertIconTokens(scope) {
  scope.querySelectorAll('li').forEach((li) => {
    const walker = document.createTreeWalker(li, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) {
      ICON_TOKEN.lastIndex = 0;
      if (ICON_TOKEN.test(walker.currentNode.textContent)) nodes.push(walker.currentNode);
    }
    if (!nodes.length) return;
    nodes.forEach((node) => {
      const frag = document.createDocumentFragment();
      const text = node.textContent;
      let last = 0;
      text.replace(ICON_TOKEN, (match, lead, name, offset) => {
        frag.append(text.slice(last, offset) + lead);
        if (name !== DEFAULT_ICON) {
          const span = document.createElement('span');
          span.className = `icon icon-${name}`;
          frag.append(span);
        }
        last = offset + match.length;
        return match;
      });
      frag.append(text.slice(last));
      node.replaceWith(frag);
    });
    li.normalize();
    const icon = li.querySelector('.icon');
    [li.firstChild, icon && icon.nextSibling].forEach((n) => {
      if (n && n.nodeType === Node.TEXT_NODE) n.textContent = n.textContent.trimStart();
    });
  });
}

/** An icon whose /icons/ file is missing falls back to the default check mark. */
function watchIconErrors(scope) {
  scope.querySelectorAll('li .icon img').forEach((img) => {
    img.addEventListener('error', () => img.closest('.icon').remove(), { once: true });
  });
}

const HEADING = 'h1, h2, h3, h4, h5, h6';

function isRibbon(cell) {
  const text = cell.textContent.trim();
  // A ribbon is short label text: one label, or one short label per paragraph (badges).
  const paras = [...cell.querySelectorAll('p')];
  const short = paras.length > 1
    ? paras.every((p) => p.textContent.trim().length <= 40)
    : text.length <= 40;
  return text.length > 0 && short
    && !cell.querySelector(`${HEADING}, picture, ul, ol, a`);
}

function decorateBody(body) {
  // Paragraphs holding only links are the actions area at the bottom of the card.
  const actions = document.createElement('div');
  actions.className = 'cards-pricing-card-actions';
  [...body.children].forEach((el) => {
    const links = el.querySelectorAll('a');
    if (el.tagName === 'P' && links.length && el.textContent.trim() === [...links].map((a) => a.textContent).join('').trim()) {
      actions.append(el);
    }
  });
  // A paragraph right before the actions that looks like a price ("13,50", "19,-", "€ 5").
  const last = body.lastElementChild;
  if (last && last.tagName === 'P' && /(\d+[.,](\d{2}|-)|€)/.test(last.textContent) && !last.querySelector('a')) {
    last.classList.add('cards-pricing-card-price');
  }
  if (actions.children.length) body.append(actions);
  return !!body.querySelector('.cards-pricing-card-price');
}

/**
 * Cards Pricing
 * One row per plan. Cells (all optional except the body):
 * - short plain-text cell first: ribbon label (e.g. "Most chosen")
 * - image-only cell: plan image or logo
 * - body cell: heading, badges, feature list, price, links (links become the action buttons)
 * Options: `horizontal` (image left of body), `with-image` (image on top).
 * In `with-image` the ribbon cell renders as badges under the heading: one badge per
 * paragraph, italic (<em>) text for the orange alternate badge.
 * `background`: a row holding only an image becomes a full-width background behind the cards.
 * With the option it can be any row; without it, the first row is used when it is image-only.
 */
export default function decorate(block) {
  const background = extractBackground(block, 'cards-pricing-background');
  const ul = document.createElement('ul');
  ul.className = 'cards-pricing-cards';
  // Only the default look gets the centred plan layout (orange name, dividers, large price).
  const planLayout = !block.matches('.horizontal, .with-image');
  [...block.children].forEach((row) => {
    const cells = [...row.children].filter((c) => c.textContent.trim() || c.querySelector('picture, img'));
    if (!cells.length) return;
    const li = document.createElement('li');
    li.className = 'cards-pricing-card';
    const body = document.createElement('div');
    body.className = 'cards-pricing-card-body';

    cells.forEach((cell, i) => {
      if (cell.querySelector('picture') && !cell.textContent.trim()) {
        cell.className = 'cards-pricing-card-image';
        li.append(cell);
      } else if (i === 0 && cells.length > 1 && isRibbon(cell)) {
        cell.className = 'cards-pricing-card-ribbon';
        li.prepend(cell);
        li.classList.add('cards-pricing-card-featured');
      } else {
        body.append(...cell.childNodes);
      }
    });

    // Priced cards (plan with a monthly price) use the centred layout with dividers.
    if (decorateBody(body) && planLayout) li.classList.add('cards-pricing-card-priced');
    li.append(body);

    // with-image: the ribbon text becomes badges under the plan name.
    const ribbon = li.querySelector(':scope > .cards-pricing-card-ribbon');
    if (ribbon && block.classList.contains('with-image')) {
      ribbon.className = 'cards-pricing-card-badges';
      const heading = body.querySelector(HEADING);
      if (heading) heading.after(ribbon);
      else body.prepend(ribbon);
    }
    ul.append(li);
  });
  block.replaceChildren(ul);
  convertIconTokens(ul);
  decorateIcons(ul);
  watchIconErrors(ul);
  optimizePictures(block);
  if (background) block.prepend(background);
}
