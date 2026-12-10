/*
 * Footer block
 * Renders the site footer from the footer fragment (content/footer.plain.html).
 * All copy, links and images come from the fragment; this file only builds
 * structure, controls and behaviour.
 *
 * Fragment contract (flat, one top-level <div> per band):
 * - optional leading <p> without links: accessible name of the band
 * - headings followed by lists: link columns (rendered as a desktop grid and
 *   as a mobile accordion)
 * - a list whose links wrap images: social icons
 * - any other list: secondary link row (first and last get their own grid area)
 */

/**
 * Fetches the footer fragment. Metadata-independent dual fetch:
 * /content/footer.plain.html (local preview) first, then /footer.plain.html (DA/EDS).
 * @returns {Promise<Document|null>} parsed fragment document
 */
async function fetchFooterFragment() {
  let base = '/content/footer.plain.html';
  let resp = await fetch('/content/footer.plain.html');
  if (!resp.ok) {
    base = '/footer.plain.html';
    resp = await fetch('/footer.plain.html');
  }
  if (!resp.ok) return null;
  const html = await resp.text();
  const doc = new DOMParser().parseFromString(html, 'text/html');
  // relative image paths are relative to the fragment, not to the page
  const baseUrl = new URL(base, window.location.href);
  doc.querySelectorAll('img[src]').forEach((img) => {
    const src = img.getAttribute('src');
    if (src && !/^([a-z][a-z0-9+.-]*:|\/)/i.test(src)) {
      img.setAttribute('src', new URL(src, baseUrl).pathname);
    }
  });
  return doc;
}

function el(tag, className, attrs = {}) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
  return node;
}

/**
 * Takes the band's accessible name: a leading paragraph that holds no link or image.
 * @param {Element} section fragment section
 * @returns {string} label, empty when the author left it out
 */
function takeSectionLabel(section) {
  const first = section.firstElementChild;
  if (first && first.tagName === 'P' && !first.querySelector('a, img, picture')) {
    const label = first.textContent.replace(/\s+/g, ' ').trim();
    first.remove();
    return label;
  }
  return '';
}

function sectionLists(section) {
  return [...section.querySelectorAll(':scope > ul, :scope > ol')];
}

function isHeading(node) {
  return /^H[1-6]$/.test(node.tagName);
}

/**
 * Groups headings and the lists that follow them into columns.
 * @param {Element} section fragment section
 * @returns {{title: string, links: Element[]}[]} columns
 */
function readColumns(section) {
  const columns = [];
  let current = null;
  [...section.children].forEach((child) => {
    if (isHeading(child)) {
      current = { title: child.textContent.replace(/\s+/g, ' ').trim(), links: [] };
      columns.push(current);
    } else if (child.tagName === 'UL' || child.tagName === 'OL') {
      if (!current) {
        current = { title: '', links: [] };
        columns.push(current);
      }
      current.links.push(...child.querySelectorAll('a[href]'));
    }
  });
  return columns.filter((column) => column.title || column.links.length);
}

function buildLinkList(links, listClass, itemClass) {
  const list = el('ul', listClass);
  links.forEach((link) => {
    const li = el('li', itemClass);
    const a = el('a', 'footer-link', { href: link.getAttribute('href') });
    a.textContent = link.textContent.replace(/\s+/g, ' ').trim();
    if (link.title) a.title = link.title;
    li.append(a);
    list.append(li);
  });
  return list;
}

/**
 * Link columns: a static grid (desktop) and an exclusive accordion (mobile),
 * both built from the same fragment links.
 */
function buildColumns(section, label) {
  const columns = readColumns(section);
  const nav = el('nav', 'footer-columns');
  if (label) nav.setAttribute('aria-label', label);

  const grid = el('div', 'footer-columns-desktop');
  const accordion = el('div', 'footer-columns-mobile');

  columns.forEach((column) => {
    const col = el('div', 'footer-column');
    if (column.title) {
      const title = el('h2', 'footer-column-title');
      title.textContent = column.title;
      col.append(title);
    }
    col.append(buildLinkList(column.links, 'footer-column-list', 'footer-column-item'));
    grid.append(col);

    const details = el('details', 'footer-column footer-accordion');
    const summary = el('summary', 'footer-column-title footer-accordion-summary');
    const heading = el('h2', 'footer-accordion-heading');
    heading.textContent = column.title;
    summary.append(heading, el('span', 'footer-accordion-icon', { 'aria-hidden': 'true' }));
    details.append(summary, buildLinkList(column.links, 'footer-column-list', 'footer-column-item'));
    accordion.append(details);
  });

  nav.append(grid, accordion);
  return nav;
}

/**
 * Social icons: icons are recoloured with currentColor through a CSS mask so the
 * hover colour of the source can be matched; the <img> stays for content parity.
 */
function buildSocial(section, label) {
  const nav = el('nav', 'footer-social');
  if (label) nav.setAttribute('aria-label', label);
  const list = el('ul', 'footer-social-list');
  section.querySelectorAll('a[href]').forEach((link) => {
    const img = link.querySelector('img');
    const li = el('li', 'footer-social-item');
    const a = el('a', 'footer-social-link', {
      href: link.getAttribute('href'),
      target: '_blank',
      rel: 'nofollow noopener noreferrer',
    });
    if (img) {
      const icon = el('img', 'footer-social-icon', {
        src: img.getAttribute('src'),
        alt: img.getAttribute('alt') || '',
        width: '36',
        height: '36',
        loading: 'lazy',
      });
      icon.style.setProperty('--footer-icon', `url("${img.getAttribute('src')}")`);
      a.append(icon);
    } else {
      a.textContent = link.textContent.trim();
    }
    li.append(a);
    list.append(li);
  });
  nav.append(list);
  return nav;
}

function buildSubnav(section, label) {
  const nav = el('nav', 'footer-subnav');
  if (label) nav.setAttribute('aria-label', label);
  const links = sectionLists(section).flatMap((list) => [...list.querySelectorAll('a[href]')]);
  nav.append(buildLinkList(links, 'footer-subnav-list', 'footer-subnav-item'));
  return nav;
}

/**
 * Only one accordion group open at a time (source uses <details name>);
 * also enforced in JS for browsers without exclusive details support.
 */
function bindAccordion(container) {
  const groups = [...container.querySelectorAll('.footer-accordion')];
  const name = 'footer-links';
  groups.forEach((details) => {
    details.setAttribute('name', name);
    details.addEventListener('toggle', () => {
      if (!details.open) return;
      groups.forEach((other) => {
        if (other !== details && other.open) other.open = false;
      });
    });
  });
}

/**
 * loads and decorates the footer
 * @param {Element} block The footer block element
 */
export default async function decorate(block) {
  const doc = await fetchFooterFragment();
  block.textContent = '';
  if (!doc) return;

  const inner = el('div', 'footer-inner');
  const subfooter = el('section', 'footer-subfooter');
  const subnavs = [];

  [...doc.body.querySelectorAll(':scope > div')].forEach((section) => {
    const label = takeSectionLabel(section);
    if (section.querySelector(':scope > h1, :scope > h2, :scope > h3, :scope > h4, :scope > h5, :scope > h6')) {
      inner.append(buildColumns(section, label));
    } else if (section.querySelector('a img, a picture')) {
      subfooter.append(buildSocial(section, label));
    } else if (sectionLists(section).length) {
      const nav = buildSubnav(section, label);
      subnavs.push(nav);
      subfooter.append(nav);
    } else if (section.textContent.trim()) {
      const note = el('div', 'footer-note');
      note.append(...section.childNodes);
      subfooter.append(note);
    }
  });

  if (subnavs.length) {
    subnavs[0].classList.add('footer-subnav-primary');
    if (subnavs.length > 1) subnavs[subnavs.length - 1].classList.add('footer-subnav-secondary');
  }
  if (subfooter.children.length) inner.append(subfooter);

  bindAccordion(inner);
  block.append(inner);
}
