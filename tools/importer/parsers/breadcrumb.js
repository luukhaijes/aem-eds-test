/* eslint-disable */
/* global WebImporter */

/**
 * breadcrumb
 * Authoring table: one cell holding a list of links; the last item is plain text (current page).
 * A first link to the site root renders as a home icon in blocks/breadcrumb.
 * Source: div.hero-container > ... div.breadcrumb-v2 nav.vfz-breadcrumb-v2 ol > li.vfz-breadcrumb-v2__list-item
 * The home crumb is an icon-only link (no text); the importer drops empty inline elements,
 * so it is rebuilt with its aria-label ("Ziggo") as text.
 */

const clean = (t) => (t || '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim();

export default function parse(element, { document }) {
  const ul = document.createElement('ul');
  const items = element.querySelectorAll('.vfz-breadcrumb-v2__list > li, nav[aria-label="Breadcrumb"] ol > li');
  const seen = new Set();
  items.forEach((li) => {
    if (seen.has(li)) return;
    seen.add(li);
    const src = li.querySelector('a[href]');
    const text = clean(src ? (src.textContent || '') : li.textContent)
      || clean(src && (src.getAttribute('aria-label') || src.getAttribute('title')))
      || (src ? 'Home' : '');
    if (!text) return;
    const item = document.createElement('li');
    if (src && !li.hasAttribute('aria-current')) {
      const a = document.createElement('a');
      a.href = src.getAttribute('href');
      a.textContent = text;
      item.append(a);
    } else {
      item.textContent = text;
    }
    ul.append(item);
  });

  const cells = [[ul.children.length ? ul : '']];
  const block = WebImporter.Blocks.createBlock(document, { name: 'breadcrumb', cells });
  element.replaceWith(block);
}
