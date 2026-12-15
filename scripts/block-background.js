import { createOptimizedPicture } from './aem.js';

// A row holding only an image link: the link text equals its href.
function isLinkOnly(row) {
  const links = row.querySelectorAll('a');
  return links.length === 1
    && row.textContent.trim() === links[0].textContent.trim()
    && links[0].textContent.trim() === links[0].getAttribute('href');
}

function isImageOnly(row) {
  return (!!row.querySelector('picture, img') && !row.textContent.trim()) || isLinkOnly(row);
}

/**
 * Take the image-only row out of `block` and return it as a decorative background element.
 * With the `background` option on the block any image-only row qualifies. Without it only
 * a leading image-only row counts, and only when `isAuto(rest)` accepts the remaining rows.
 * Adds the `background` class to the block when a row was used.
 * @param {Element} block
 * @param {string} className class for the returned wrapper
 * @param {(rest: Element[]) => boolean} [isAuto] extra check for the implicit leading row
 * @returns {Element|null}
 */
export default function extractBackground(block, className, isAuto = (rest) => rest.length > 0) {
  const rows = [...block.children];
  const row = rows.find(isImageOnly);
  if (!row) return null;
  const explicit = block.classList.contains('background');
  if (!explicit && (row !== rows[0] || !isAuto(rows.slice(1)))) return null;

  let img = row.querySelector('img');
  if (!img) {
    img = document.createElement('img');
    img.src = row.querySelector('a').href;
  }
  const picture = row.querySelector('picture');
  row.remove();

  const wrapper = document.createElement('div');
  wrapper.className = className;
  const url = new URL(img.src, window.location.href);
  const optimizable = url.origin === window.location.origin && !/\.svg$/i.test(url.pathname);
  wrapper.append(optimizable
    ? createOptimizedPicture(img.src, '', true, [{ media: '(min-width: 900px)', width: '2000' }, { width: '900' }])
    : picture || img);
  wrapper.querySelector('img').alt = '';
  block.classList.add('background');
  return wrapper;
}
