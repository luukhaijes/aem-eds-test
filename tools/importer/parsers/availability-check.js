/* eslint-disable */
/* global WebImporter */

/**
 * availability-check (static)
 * Authoring table:
 *  - intro row: heading / text
 *  - one row per form field: label | type (text, number, checkbox, email, tel)
 *  - final row: button link(s)
 * The source submit is a <button> without a target; the button link points to the source page itself
 * (params.originalURL) so the static form stays a working link.
 */

const clean = (t) => (t || '').replace(/\s+/g, ' ').trim();

function fieldType(input) {
  if (!input) return 'text';
  const type = (input.getAttribute('type') || 'text').toLowerCase();
  if (['checkbox', 'email', 'tel', 'number'].includes(type)) return type;
  const mode = (input.getAttribute('inputmode') || '').toLowerCase();
  if (mode === 'numeric' || /\[0-9\]/.test(input.getAttribute('pattern') || '')) return 'number';
  if (mode === 'email') return 'email';
  if (mode === 'tel') return 'tel';
  return 'text';
}

export default function parse(element, { document, params }) {
  const cells = [];
  // blue-shadow (/tv-internet): white user-identification panel; its form holds the address fields
  // (.z-checker), the "Ik ben ondernemer" checkbox and the submit button, so read the whole form
  const userId = element.querySelector('.z-user-identification');
  const checker = (userId && userId.querySelector('form'))
    || element.querySelector('.z-checker, .rfs-checker-v2') || element;
  // promo panel without a form (/smartwifi "Test je snelheid"): heading, text and a text link that
  // becomes the button; rows are single-cell so no empty field rows are emitted
  const hasForm = !!checker.querySelector('form');

  // intro: headings and text outside the form
  const intro = [];
  element.querySelectorAll('.vfz-title__element, .vfz-title h1, .vfz-title h2, .vfz-title h3, .text.parbase p, .z-checker__text p').forEach((node) => {
    if (node.parentElement.closest('.vfz-title__element')) return;
    if (node.closest('form')) return;
    const t = clean(node.textContent);
    if (!t) return;
    const tag = /^h[1-6]$/i.test(node.tagName) ? node.tagName.toLowerCase() : 'p';
    const el = document.createElement(tag);
    el.textContent = t;
    intro.push(el);
  });
  if (intro.length) cells.push(hasForm ? [intro, ''] : [intro]);

  // fields: label | type
  const fieldLabels = userId ? checker.querySelectorAll('label.vfz-input__label, label.vfz-checkbox') : checker.querySelectorAll('form label');
  fieldLabels.forEach((label) => {
    const text = clean((userId && label.querySelector('.vfz-checkbox__label')) ? label.querySelector('.vfz-checkbox__label').textContent : label.textContent);
    if (!text) return;
    const id = label.getAttribute('for');
    const input = (id && checker.querySelector(`[id="${id}"]`)) || label.parentElement.querySelector('input, select, textarea');
    cells.push([text, fieldType(input)]);
  });

  // button(s)
  const buttons = [];
  const buttonSel = 'form button, form a[href], .z-checker__button a[href]' + (hasForm ? '' : ', .link a.vfz-link[href], .button a[href]');
  (userId ? checker.querySelectorAll('button[type="submit"], a.btn[href]') : checker.querySelectorAll(buttonSel)).forEach((btn) => {
    // hidden alternative CTA (business link shown only when the checkbox is ticked)
    if (/display:\s*none/i.test(btn.getAttribute('style') || '')) return;
    const text = clean((btn.querySelector('.btn-title') || btn).textContent);
    if (!text || buttons.some((b) => b.textContent === text)) return;
    const a = document.createElement('a');
    let href = btn.getAttribute('href');
    if (!href) {
      href = (params && params.originalURL) || '#';
    }
    a.href = href;
    a.textContent = text;
    buttons.push(a);
  });
  if (buttons.length) {
    const p = document.createElement('p');
    buttons.forEach((a, i) => { if (i) p.append(' '); p.append(a); });
    cells.push(hasForm ? [p, ''] : [p]);
  }

  const name = userId ? 'availability-check (blue-shadow)' : 'availability-check';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  // category tabs (links to the other configurators) stay as default content before the block
  const tabs = [...element.querySelectorAll('nav.vfz-category-links a[href]')];
  if (tabs.length) {
    const ul = document.createElement('ul');
    tabs.forEach((src) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = src.getAttribute('href');
      a.textContent = clean(src.textContent);
      li.append(a);
      ul.append(li);
    });
    element.before(ul);
  }
  element.replaceWith(block);
}
