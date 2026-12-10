import { createOptimizedPicture, decorateIcons } from '../../scripts/aem.js';

const ICON_TOKEN = /(^|\s):([a-z][a-z0-9-]*[a-z0-9]):(?=\s|$)/g;

function optimizePictures(scope) {
  scope.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
  });
}

/**
 * Turn literal `:icon-name:` tokens (left undecorated by some previews) into
 * `<span class="icon icon-name">`, the same markup Edge Delivery produces.
 */
function convertIconTokens(scope) {
  const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) {
    ICON_TOKEN.lastIndex = 0;
    if (ICON_TOKEN.test(walker.currentNode.textContent)) nodes.push(walker.currentNode);
  }
  nodes.forEach((node) => {
    const frag = document.createDocumentFragment();
    let last = 0;
    const text = node.textContent;
    text.replace(ICON_TOKEN, (match, lead, name, offset) => {
      frag.append(text.slice(last, offset) + lead);
      const span = document.createElement('span');
      span.className = `icon icon-${name}`;
      frag.append(span);
      last = offset + match.length;
      return match;
    });
    frag.append(text.slice(last));
    node.replaceWith(frag);
  });
}

/** First label element is the title, the rest is supporting text. */
function markLabel(label) {
  const parts = [...label.children];
  if (!parts.length) {
    const span = document.createElement('span');
    span.append(...label.childNodes);
    label.append(span);
    parts.push(span);
  }
  parts.forEach((el, i) => el.classList.add(i ? 'cards-icon-item-text' : 'cards-icon-item-title'));
}

/**
 * Cards Icon
 * One row per item: icon | label (text or link). Either cell may be omitted.
 * When the label holds exactly one link, the whole item becomes that link.
 * `icons-only` hides labels (the label becomes the image alt when it has none).
 */
export default function decorate(block) {
  convertIconTokens(block);
  decorateIcons(block);
  const iconsOnly = block.classList.contains('icons-only');
  const ul = document.createElement('ul');
  [...block.children].forEach((row) => {
    const cells = [...row.children].filter((c) => c.textContent.trim() || c.querySelector('picture, img, .icon'));
    if (!cells.length) return;
    const li = document.createElement('li');
    li.className = 'cards-icon-item';
    const icon = document.createElement('div');
    icon.className = 'cards-icon-item-icon';
    const label = document.createElement('div');
    label.className = 'cards-icon-item-label';

    cells.forEach((cell) => {
      if (!cell.textContent.trim()) {
        cell.querySelectorAll('picture, img:not(picture img, .icon img), .icon').forEach((el) => icon.append(el));
      } else {
        // pull leading icons out of a mixed cell
        cell.querySelectorAll('picture, .icon').forEach((el) => {
          if (!icon.children.length) icon.append(el);
        });
        label.append(...cell.childNodes);
      }
    });
    // drop paragraphs emptied by moving icons out
    label.querySelectorAll('p').forEach((p) => {
      if (!p.textContent.trim() && !p.querySelector('img, picture')) p.remove();
    });

    const links = label.querySelectorAll('a');
    let container = li;
    if (links.length === 1) {
      const a = document.createElement('a');
      a.href = links[0].href;
      a.className = 'cards-icon-item-link';
      if (links[0].title) a.title = links[0].title;
      links[0].replaceWith(...links[0].childNodes);
      li.append(a);
      container = a;
    }
    const labelText = label.textContent.trim();
    if (iconsOnly && labelText) {
      icon.querySelectorAll('img').forEach((img) => {
        if (!img.alt) img.alt = labelText;
      });
    }
    if (icon.children.length) container.append(icon);
    if (labelText) {
      markLabel(label);
      container.append(label);
    }
    ul.append(li);
  });
  block.replaceChildren(ul);
  optimizePictures(block);
}
