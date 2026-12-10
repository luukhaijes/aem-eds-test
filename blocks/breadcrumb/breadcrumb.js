// Accessible name of the home crumb, which renders as an icon.
const HOME_LABEL = 'Ziggo';

function pathOf(href) {
  try {
    return new URL(href, window.location.href).pathname;
  } catch (e) {
    return null;
  }
}

function titleCase(segment) {
  const text = decodeURIComponent(segment).replace(/[-_]+/g, ' ').trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function collectItems(block) {
  const items = [];
  // Prefer list items; otherwise each row / paragraph is one crumb.
  let nodes = [...block.querySelectorAll('li')];
  if (!nodes.length) nodes = [...block.querySelectorAll(':scope > div > div > p')];
  if (!nodes.length) nodes = [...block.querySelectorAll(':scope > div > div')];
  nodes.forEach((node) => {
    const link = node.querySelector('a');
    const text = node.textContent.trim();
    if (!text && !link) return;
    items.push({ text: text || (link && link.title) || '', href: link ? link.href : null });
  });
  // A single cell with several inline links (no list, no paragraphs).
  if (items.length === 1 && block.querySelectorAll('a').length > 1) {
    items.length = 0;
    block.querySelectorAll('a').forEach((a) => items.push({ text: a.textContent.trim(), href: a.href }));
  }
  return items;
}

function itemsFromPath() {
  const segments = window.location.pathname.split('/').filter(Boolean);
  const items = [{ text: HOME_LABEL, href: `${window.location.origin}/` }];
  segments.forEach((seg, i) => {
    items.push({
      text: titleCase(seg),
      href: i < segments.length - 1 ? `${window.location.origin}/${segments.slice(0, i + 1).join('/')}` : null,
    });
  });
  return items;
}

/**
 * Breadcrumb
 * Author a list of links (or one link per row). The last item may be plain text.
 * A first item whose link points to the site root renders as a home icon.
 * When the block is empty, the trail is built from the current URL path.
 */
export default function decorate(block) {
  let items = collectItems(block);
  if (!items.length) items = itemsFromPath();
  // The trail always starts at the site root; add it when the author left it out.
  if (!items[0].href || pathOf(items[0].href) !== '/') {
    items.unshift({ text: HOME_LABEL, href: `${window.location.origin}/` });
  }

  const nav = document.createElement('nav');
  nav.setAttribute('aria-label', 'Breadcrumb');
  const ol = document.createElement('ol');
  ol.className = 'breadcrumb-list';

  items.forEach((item, i) => {
    const li = document.createElement('li');
    li.className = 'breadcrumb-item';
    const isLast = i === items.length - 1;
    let el;
    if (item.href && !isLast) {
      el = document.createElement('a');
      el.href = item.href;
    } else {
      el = document.createElement('span');
      if (isLast) el.setAttribute('aria-current', 'page');
    }
    if (i === 0 && item.href && pathOf(item.href) === '/') {
      li.classList.add('breadcrumb-home');
      const icon = document.createElement('span');
      icon.className = 'breadcrumb-home-icon';
      icon.setAttribute('aria-hidden', 'true');
      const label = document.createElement('span');
      label.className = 'breadcrumb-home-label';
      label.textContent = item.text || HOME_LABEL;
      el.append(icon, label);
    } else {
      el.textContent = item.text;
    }
    li.append(el);
    ol.append(li);
  });

  nav.append(ol);
  block.replaceChildren(nav);
}
