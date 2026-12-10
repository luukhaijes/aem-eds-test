import { createOptimizedPicture } from '../../scripts/aem.js';

function optimizePictures(scope) {
  scope.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
  });
}

/**
 * Columns Question
 * One row: question text | answer buttons (links). Either cell may be missing,
 * e.g. the `dark` variant is often a row of pill links only.
 * All links in a cell that holds only links become pill buttons.
 */
export default function decorate(block) {
  [...block.children].forEach((row) => {
    row.classList.add('columns-question-row');
    [...row.children].forEach((col) => {
      if (!col.textContent.trim() && !col.querySelector('picture')) {
        col.remove();
        return;
      }
      const links = [...col.querySelectorAll('a')];
      const linkText = links.map((a) => a.textContent).join('').replace(/\s+/g, '');
      if (links.length && col.textContent.replace(/\s+/g, '') === linkText) {
        col.classList.add('columns-question-actions');
        const wrap = document.createElement('div');
        wrap.className = 'columns-question-buttons';
        links.forEach((a) => {
          a.classList.add('columns-question-button');
          wrap.append(a);
        });
        col.replaceChildren(wrap);
      } else if (col.querySelector('picture') && !col.textContent.trim()) {
        col.classList.add('columns-question-media');
      } else {
        col.classList.add('columns-question-text');
      }
    });
  });
  optimizePictures(block);
}
