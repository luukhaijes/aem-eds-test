import { createOptimizedPicture } from '../../scripts/aem.js';

function optimizePictures(scope) {
  scope.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
  });
}

const FIELD_TYPES = ['text', 'number', 'checkbox', 'email', 'tel'];
let fieldCounter = 0;

function toId(text) {
  fieldCounter += 1;
  const slug = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return `availability-check-${slug || 'field'}-${fieldCounter}`;
}

function buildField(label, type) {
  const wrap = document.createElement('div');
  const id = toId(label);
  const input = document.createElement('input');
  input.id = id;
  input.name = id;
  const lbl = document.createElement('label');
  lbl.htmlFor = id;
  lbl.textContent = label;
  if (type === 'checkbox') {
    wrap.className = 'availability-check-field availability-check-field-checkbox';
    input.type = 'checkbox';
    wrap.append(input, lbl);
  } else {
    wrap.className = 'availability-check-field';
    input.type = type;
    if (type === 'text') input.autocomplete = 'off';
    wrap.append(lbl, input);
  }
  return wrap;
}

/**
 * Availability Check (static)
 * Rows:
 * - content rows (heading, text, lists, images) render as intro content
 * - field rows: two cells, label | type (text, number, checkbox, email, tel).
 *   A single-cell row with plain short text and no formatting also becomes a text field
 *   when it follows another field row.
 * - a row holding only link(s) becomes the submit button(s); the first link is the target.
 * No live lookup: submitting navigates to the first button link, if any.
 */
export default function decorate(block) {
  const intro = document.createElement('div');
  intro.className = 'availability-check-intro';
  const form = document.createElement('form');
  form.className = 'availability-check-form';
  form.noValidate = true;
  const fields = document.createElement('div');
  fields.className = 'availability-check-fields';
  const checks = document.createElement('div');
  checks.className = 'availability-check-checks';
  const actions = document.createElement('div');
  actions.className = 'availability-check-actions';
  const after = document.createElement('div');
  after.className = 'availability-check-after';
  let targetHref = null;
  let seenField = false;

  [...block.children].forEach((row) => {
    const cells = [...row.children].filter((c) => c.textContent.trim() || c.querySelector('picture, img'));
    if (!cells.length) return;
    const [first, second] = cells;
    const secondType = second ? second.textContent.trim().toLowerCase() : '';

    if (cells.length === 2 && FIELD_TYPES.includes(secondType)) {
      const field = buildField(first.textContent.trim(), secondType);
      (secondType === 'checkbox' ? checks : fields).append(field);
      seenField = true;
      return;
    }

    const links = [...row.querySelectorAll('a')];
    const onlyLinks = links.length && links.every((a) => a.textContent.trim())
      && row.textContent.replace(/\s+/g, '') === links.map((a) => a.textContent).join('').replace(/\s+/g, '');
    if (onlyLinks && !row.querySelector('li')) {
      links.forEach((a, i) => {
        const btn = document.createElement('a');
        btn.href = a.href;
        btn.className = i === 0 ? 'button availability-check-submit' : 'button secondary';
        btn.textContent = a.textContent.trim();
        actions.append(btn);
        if (!targetHref) targetHref = a.href;
      });
      return;
    }

    const plain = cells.length === 1 && !first.querySelector('h1, h2, h3, h4, h5, h6, picture, a, ul, ol, strong, em');
    if (plain && seenField && first.textContent.trim().length < 40) {
      fields.append(buildField(first.textContent.trim(), 'text'));
      return;
    }

    cells.forEach((cell) => (seenField ? after : intro).append(...cell.childNodes));
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (targetHref) window.location.href = targetHref;
  });
  actions.querySelectorAll('.availability-check-submit').forEach((btn) => {
    btn.setAttribute('role', 'button');
  });

  if (fields.children.length) form.append(fields);
  if (checks.children.length) form.append(checks);
  if (actions.children.length) form.append(actions);

  /* page title (h1) stays above the panel; the intro content after it titles the panel */
  const title = intro.querySelector(':scope > h1');
  const panelHeader = document.createElement('div');
  panelHeader.className = 'availability-check-panel-header';
  if (title && form.children.length) {
    let next = title.nextElementSibling;
    while (next) {
      const el = next;
      next = next.nextElementSibling;
      panelHeader.append(el);
    }
  }

  /* category tabs in the same section: mark the link to the current page */
  const section = block.closest('.section');
  if (section) {
    const here = window.location.pathname.replace(/\/$/, '');
    section.querySelectorAll('.default-content-wrapper ul a[href]').forEach((a) => {
      const url = new URL(a.href, window.location.href);
      const path = url.pathname.replace(/\/$/, '');
      if (url.origin === window.location.origin && path && (here === path || here.endsWith(path))) {
        a.setAttribute('aria-current', 'page');
      }
    });
  }

  block.replaceChildren();
  if (intro.children.length) block.append(intro);
  if (form.children.length) {
    const panel = document.createElement('div');
    panel.className = 'availability-check-panel';
    if (panelHeader.children.length) panel.append(panelHeader);
    panel.append(form);
    if (after.children.length) panel.append(after);
    block.append(panel);
  } else if (after.children.length) {
    block.append(after);
  }
  optimizePictures(block);
}
