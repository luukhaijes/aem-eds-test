/* eslint-disable */
/* global WebImporter */

/**
 * Ziggo sections transformer (template: category-landing).
 *
 * beforeTransform: resolve every template section to its DOM element (first
 * matching selector), order them by DOM position, insert <hr> before every
 * non-first section. Styled sections get a marked <hr>; a styled first
 * section gets a temporary marked <hr> that is removed in afterTransform.
 *
 * afterTransform: insert a Section Metadata block (style) after each marker,
 * then clean up markers.
 */

const MARKER_ATTR = 'data-excat-section-id';
const FIRST_ATTR = 'data-excat-section-first';

function resolveElement(root, selectors) {
  const list = Array.isArray(selectors) ? selectors : [selectors];
  for (let i = 0; i < list.length; i += 1) {
    const sel = list[i];
    if (!sel) continue;
    try {
      const el = root.querySelector(sel);
      if (el) return el;
    } catch (e) {
      // invalid selector in this engine, try next
    }
  }
  return null;
}

export default function transform(hookName, element, payload) {
  const document = (payload && payload.document) || element.ownerDocument;
  const template = (payload && payload.template) || {};
  const sections = template.sections || [];
  // a single-section template only needs this transformer when its section carries a style
  if (!sections.length || (sections.length < 2 && !sections[0].style)) return;

  if (hookName === 'beforeTransform') {
    // Resolve elements, one section per element (first claim wins).
    const seen = new Set();
    const resolved = [];
    sections.forEach((section) => {
      const el = resolveElement(element, section.selector);
      if (!el || seen.has(el)) return;
      seen.add(el);
      resolved.push({ section, el });
    });
    if (!resolved.length) return;

    // Sort by document order (template order is not guaranteed to match DOM order).
    resolved.sort((a, b) => {
      if (a.el === b.el) return 0;
      // eslint-disable-next-line no-bitwise
      return (a.el.compareDocumentPosition(b.el) & 4) ? -1 : 1;
    });

    // Walk in reverse while parser targets still exist.
    for (let i = resolved.length - 1; i >= 0; i -= 1) {
      const { section, el } = resolved[i];
      const isFirst = i === 0;
      if (isFirst && !section.style) continue;
      const hr = document.createElement('hr');
      if (section.style) hr.setAttribute(MARKER_ATTR, section.id);
      if (isFirst) hr.setAttribute(FIRST_ATTR, 'true');
      el.parentNode.insertBefore(hr, el);
    }
  }

  if (hookName === 'afterTransform') {
    const styleById = {};
    sections.forEach((s) => { if (s.style) styleById[s.id] = s.style; });

    const markers = Array.from(element.querySelectorAll(`hr[${MARKER_ATTR}]`));
    for (let i = markers.length - 1; i >= 0; i -= 1) {
      const hr = markers[i];
      const id = hr.getAttribute(MARKER_ATTR);
      const style = styleById[id];
      if (style && hr.parentNode) {
        const meta = WebImporter.Blocks.createBlock(document, {
          name: 'Section Metadata',
          cells: { style },
        });
        hr.parentNode.insertBefore(meta, hr.nextSibling);
      }
      hr.removeAttribute(MARKER_ATTR);
      if (hr.hasAttribute(FIRST_ATTR)) {
        hr.remove();
      }
    }
  }
}
