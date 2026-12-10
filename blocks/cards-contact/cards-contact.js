import { createOptimizedPicture } from '../../scripts/aem.js';

function optimizePictures(scope) {
  scope.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
  });
}

/**
 * Cards Contact
 * One row per contact channel: icon | heading + details + link.
 * The icon cell is optional; a single cell with an icon at the start is split automatically.
 */
export default function decorate(block) {
  const ul = document.createElement('ul');
  [...block.children].forEach((row) => {
    const cells = [...row.children].filter((c) => c.textContent.trim() || c.querySelector('picture, img, .icon'));
    if (!cells.length) return;
    const li = document.createElement('li');
    li.className = 'cards-contact-card';
    let icon = null;
    const body = document.createElement('div');
    body.className = 'cards-contact-card-body';

    cells.forEach((cell) => {
      const iconOnly = !cell.textContent.trim() && cell.querySelector('picture, img, .icon');
      if (iconOnly && !icon) {
        icon = cell;
        icon.className = 'cards-contact-card-icon';
      } else {
        body.append(...cell.childNodes);
      }
    });

    if (!icon) {
      const lead = body.firstElementChild;
      const leadPic = lead && lead.querySelector('picture, img, .icon');
      if (lead && leadPic && !lead.textContent.trim()) {
        icon = document.createElement('div');
        icon.className = 'cards-contact-card-icon';
        icon.append(lead);
      }
    }

    // paragraphs holding only a link are the card call-to-action (inline links stay text links)
    body.querySelectorAll('p').forEach((p) => {
      const links = p.querySelectorAll('a');
      if (links.length === 1 && p.textContent.trim() === links[0].textContent.trim()) {
        p.classList.add('cards-contact-card-link');
      }
    });

    if (icon) li.append(icon);
    li.append(body);
    ul.append(li);
  });
  block.replaceChildren(ul);
  optimizePictures(block);
}
