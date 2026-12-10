import { createOptimizedPicture } from '../../scripts/aem.js';

function optimizePictures(scope) {
  scope.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
  });
}

let instanceCount = 0;

function isTitleRow(cells) {
  if (cells.length !== 1) return false;
  const cell = cells[0];
  const heading = cell.querySelector('h1, h2, h3, h4, h5, h6');
  return !!heading && !cell.querySelector('picture, a') && cell.children.length <= 2;
}

/**
 * Accordion FAQ
 * Rows with two cells: question | answer.
 * A first single-cell row with only a heading becomes the block title.
 * A single-cell row holding an image, heading, text or link becomes the side card
 * (rendered next to the questions; most useful with the `side-card` option).
 */
export default function decorate(block) {
  const main = document.createElement('div');
  main.className = 'accordion-faq-main';
  const list = document.createElement('div');
  list.className = 'accordion-faq-items';
  let card = null;
  let itemCount = 0;
  instanceCount += 1;
  const prefix = `accordion-faq-${instanceCount}`;

  [...block.children].forEach((row, idx) => {
    const cells = [...row.children].filter((c) => c.textContent.trim() || c.querySelector('picture, img'));
    if (!cells.length) return;

    if (idx === 0 && isTitleRow(cells)) {
      cells[0].className = 'accordion-faq-title';
      main.append(cells[0]);
      return;
    }

    if (cells.length === 1 && (cells[0].querySelector('picture') || (!card && cells[0].querySelector('a') && cells[0].querySelector('h1, h2, h3, h4, h5, h6')))) {
      card = document.createElement('aside');
      card.className = 'accordion-faq-card';
      const media = cells[0].querySelector('picture');
      if (media) {
        const mediaWrap = document.createElement('div');
        mediaWrap.className = 'accordion-faq-card-image';
        const mediaParent = media.parentElement;
        mediaWrap.append(media);
        const isCell = mediaParent === cells[0];
        if (mediaParent && !isCell && !mediaParent.textContent.trim()) mediaParent.remove();
        card.append(mediaWrap);
      }
      cells[0].className = 'accordion-faq-card-body';
      card.append(cells[0]);
      return;
    }

    const [label, body] = cells;
    itemCount += 1;
    const id = `${prefix}-${itemCount}`;
    const item = document.createElement('div');
    item.className = 'accordion-faq-item';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'accordion-faq-item-label';
    button.id = `${id}-label`;
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-controls', `${id}-body`);
    const title = document.createElement('span');
    title.className = 'accordion-faq-item-title';
    title.textContent = label.textContent.replace(/\s+/g, ' ').trim();
    const chevron = document.createElement('span');
    chevron.className = 'accordion-faq-item-chevron';
    chevron.setAttribute('aria-hidden', 'true');
    button.append(title, chevron);
    const content = body || document.createElement('div');
    content.className = 'accordion-faq-item-body';
    content.id = `${id}-body`;
    content.setAttribute('role', 'region');
    content.setAttribute('aria-labelledby', button.id);
    content.hidden = true;
    item.append(button, content);
    list.append(item);
  });

  list.addEventListener('click', (e) => {
    const button = e.target.closest('.accordion-faq-item-label');
    if (!button || !list.contains(button)) return;
    const open = button.getAttribute('aria-expanded') !== 'true';
    button.setAttribute('aria-expanded', String(open));
    button.closest('.accordion-faq-item').classList.toggle('is-open', open);
    const panel = block.querySelector(`#${CSS.escape(button.getAttribute('aria-controls'))}`);
    if (panel) panel.hidden = !open;
  });

  main.append(list);
  block.replaceChildren(main);
  if (card) {
    block.append(card);
    block.classList.add('accordion-faq-has-card');
  }
  optimizePictures(block);
}
