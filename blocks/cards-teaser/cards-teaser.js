import { createOptimizedPicture } from '../../scripts/aem.js';

function optimizePictures(scope) {
  scope.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
  });
}

const OPTIONS = ['carousel', 'grey', 'full-button', 'image-only', 'usp'];

function addCarouselControls(block, ul, below = false) {
  const nav = document.createElement('div');
  nav.className = 'cards-teaser-nav';
  const prev = document.createElement('button');
  prev.type = 'button';
  prev.className = 'cards-teaser-prev';
  prev.setAttribute('aria-label', 'Laat vorige zien');
  const next = document.createElement('button');
  next.type = 'button';
  next.className = 'cards-teaser-next';
  next.setAttribute('aria-label', 'Laat volgende zien');
  nav.append(prev, next);

  const step = () => {
    const card = ul.querySelector('.cards-teaser-card');
    const gap = parseFloat(getComputedStyle(ul).columnGap) || 0;
    return card ? card.getBoundingClientRect().width + gap : ul.clientWidth;
  };
  const update = () => {
    prev.disabled = ul.scrollLeft <= 1;
    next.disabled = ul.scrollLeft + ul.clientWidth >= ul.scrollWidth - 1;
  };
  prev.addEventListener('click', () => ul.scrollBy({ left: -step(), behavior: 'smooth' }));
  next.addEventListener('click', () => ul.scrollBy({ left: step(), behavior: 'smooth' }));
  ul.addEventListener('scroll', update, { passive: true });
  if (below) ul.after(nav);
  else block.prepend(nav);
  requestAnimationFrame(update);
}

/**
 * Cards Teaser
 * One row per card: image | body (badge, heading, text, link). Either cell may be missing.
 * Options: `grey`, `image-only` (image tiles, optionally linked), `full-button`
 * (last link stretches as a full-width button), `carousel` (horizontal scroller with arrows),
 * `usp` (orange titles, 4:3 media, scroller with arrows below on mobile, 4-up grid on desktop).
 * A block without options whose cards have linked h3 titles and no call-to-action links
 * (the homepage USP teasers) gets `usp` automatically.
 */
export default function decorate(block) {
  const ul = document.createElement('ul');
  ul.className = 'cards-teaser-list';
  [...block.children].forEach((row) => {
    const cells = [...row.children].filter((c) => c.textContent.trim() || c.querySelector('picture, img'));
    if (!cells.length) return;
    const li = document.createElement('li');
    li.className = 'cards-teaser-card';
    cells.forEach((cell) => {
      const pic = cell.querySelector('picture');
      const pictureOnly = pic && cell.textContent.trim() === (cell.querySelector('a')?.textContent.trim() || '');
      if (pictureOnly && !li.querySelector('.cards-teaser-card-image')) {
        cell.className = 'cards-teaser-card-image';
      } else {
        cell.className = 'cards-teaser-card-body';
        // short single-line paragraph before the heading acts as a badge
        const first = cell.firstElementChild;
        const heading = cell.querySelector('h1, h2, h3, h4, h5, h6');
        if (first && heading && first !== heading && first.tagName === 'P' && !first.querySelector('a, picture')) {
          first.classList.add('cards-teaser-card-badge');
        }
        const links = cell.querySelectorAll('a');
        if (links.length) links[links.length - 1].closest('p')?.classList.add('cards-teaser-card-cta');
      }
      li.append(cell);
    });
    // image-only cards: wrap the image in the body link when the body has none of its own
    const image = li.querySelector('.cards-teaser-card-image');
    const imageLink = image && image.querySelector('a');
    if (image && !imageLink && !li.querySelector('.cards-teaser-card-body')) li.classList.add('cards-teaser-card-image-only');
    ul.append(li);
  });
  block.replaceChildren(ul);
  optimizePictures(block);
  const hasOption = OPTIONS.some((option) => block.classList.contains(option));
  const bodies = [...ul.querySelectorAll('.cards-teaser-card-body')];
  if (!hasOption && bodies.length
    && bodies.every((body) => body.querySelector('h3 a') && !body.querySelector('.cards-teaser-card-cta'))) {
    block.classList.add('usp');
  }
  if (ul.children.length > 1) {
    if (block.classList.contains('carousel')) addCarouselControls(block, ul);
    else if (block.classList.contains('usp')) addCarouselControls(block, ul, true);
  }
}
