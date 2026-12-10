import { createOptimizedPicture } from '../../scripts/aem.js';

function optimizePictures(scope) {
  scope.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
  });
}

const HEADING = 'h1, h2, h3, h4, h5, h6';
const INLINE_ONLY = /^(STRONG|B|EM|I|SPAN|A|BR)$/;

function isStepRow(cells) {
  if (cells.length !== 1) return false;
  const first = cells[0].firstElementChild;
  return !!first && first.matches(HEADING) && !cells[0].querySelector('picture');
}

/* the element's whole text is one <strong>/<em> (e.g. a label or title paragraph) */
function onlyText(el, selector) {
  const inner = el.querySelector(selector);
  return !!inner && inner.textContent.trim() === el.textContent.trim() && !!el.textContent.trim();
}

/* radio group behavior shared by option cards and inline choice lists */
function selectItem(items, item) {
  items.forEach((el) => {
    const selected = el === item;
    el.classList.toggle('is-selected', selected);
    el.setAttribute('aria-checked', selected ? 'true' : 'false');
    el.tabIndex = selected ? 0 : -1;
  });
}

function bindRadioGroup(items) {
  if (!items.length) return;
  selectItem(items, items[0]);
  items.forEach((item, i) => {
    item.addEventListener('click', (e) => {
      if (e.target.closest('a')) return;
      selectItem(items, item);
    });
    item.addEventListener('keydown', (e) => {
      let next = null;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = items[(i + 1) % items.length];
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = items[(i - 1 + items.length) % items.length];
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        selectItem(items, item);
        return;
      }
      if (next) {
        e.preventDefault();
        selectItem(items, next);
        next.focus();
      }
    });
  });
}

/* note cell: savings pill(s) and a full-width strip for bold-only lines */
function decorateNote(note) {
  const hasBlocks = [...note.children].some((el) => !INLINE_ONLY.test(el.tagName));
  if (!hasBlocks) {
    const p = document.createElement('p');
    p.append(...note.childNodes);
    note.append(p);
  }
  note.querySelectorAll('p').forEach((p) => {
    p.classList.add(onlyText(p, 'strong, b') ? 'bundle-configurator-option-strip' : 'bundle-configurator-option-savings');
  });
}

function buildOption(cells) {
  const option = document.createElement('div');
  option.className = 'bundle-configurator-option';
  option.setAttribute('role', 'radio');
  option.setAttribute('aria-checked', 'false');
  cells.forEach((cell, i) => {
    const pictureOnly = cell.querySelector('picture') && !cell.textContent.trim();
    if (pictureOnly) cell.className = 'bundle-configurator-option-image';
    else if (i === cells.length - 1 && i > 0 && !cell.querySelector(HEADING) && cells.length > 2) cell.className = 'bundle-configurator-option-note';
    else cell.className = 'bundle-configurator-option-body';
    option.append(cell);
  });

  const body = option.querySelector('.bundle-configurator-option-body');
  const badge = body && body.firstElementChild;
  if (badge && badge.tagName === 'P' && onlyText(badge, 'em, i')) {
    badge.classList.add('bundle-configurator-option-badge');
    option.classList.add('has-badge');
  }

  const note = option.querySelector('.bundle-configurator-option-note');
  if (note) decorateNote(note);
  else option.classList.add('bundle-configurator-option-compact');

  const indicator = document.createElement('span');
  indicator.className = 'bundle-configurator-option-indicator';
  indicator.setAttribute('aria-hidden', 'true');
  (note || body || option).append(indicator);
  return option;
}

/* intro step (no option cards): a plain list becomes a Yes/No style choice */
function decorateIntro(step) {
  step.classList.add('bundle-configurator-step-intro');
  step.querySelectorAll('.bundle-configurator-step-content').forEach((content) => {
    const list = [...content.querySelectorAll('ul')].find((ul) => !ul.querySelector('a, picture'));
    if (!list) return;
    list.classList.add('bundle-configurator-choices');
    list.setAttribute('role', 'radiogroup');
    const items = [...list.children];
    items.forEach((li) => li.setAttribute('role', 'radio'));
    bindRadioGroup(items);
    let after = false;
    [...content.children].forEach((el) => {
      if (el === list) {
        after = true;
        return;
      }
      if (after) el.classList.add('bundle-configurator-choice-note');
    });
  });
}

/* add-on content in an option step: main part, then highlight panels per extra title */
function decorateAddon(content) {
  content.classList.add('bundle-configurator-addon');
  const groups = [];
  let group = null;
  let hasTitle = false;
  [...content.children].forEach((el) => {
    const isTitle = el.tagName === 'P' && onlyText(el, 'strong, b');
    if (!group || (isTitle && hasTitle)) {
      group = document.createElement('div');
      group.className = groups.length ? 'bundle-configurator-addon-highlight' : 'bundle-configurator-addon-main';
      groups.push(group);
      hasTitle = false;
    }
    if (isTitle) {
      el.classList.add('bundle-configurator-addon-title');
      hasTitle = true;
    } else if (group.lastElementChild?.classList.contains('bundle-configurator-addon-title')
      && group.classList.contains('bundle-configurator-addon-highlight')) {
      el.classList.add('bundle-configurator-addon-subtitle');
    }
    if (el.tagName === 'UL' && group.lastElementChild?.tagName === 'P'
      && !group.lastElementChild.className && !group.lastElementChild.querySelector('picture')) {
      group.lastElementChild.classList.add('bundle-configurator-addon-label');
    }
    group.append(el);
  });
  content.replaceChildren(...groups);
}

/**
 * Bundle Configurator (static)
 * Rows:
 * - a single-cell row starting with a heading starts a new step (heading + intro text)
 * - a multi-cell row is a selectable option in the current step:
 *   image | details (heading, feature list, price) | optional note (e.g. discount strip)
 * - any other single-cell row is extra step content (notes, links, add-ons)
 * Options are visual radio cards: clicking marks one as selected; nothing is submitted.
 */
export default function decorate(block) {
  const steps = document.createElement('div');
  steps.className = 'bundle-configurator-steps';
  let step = null;
  let options = null;
  let stepIndex = 0;

  const newStep = () => {
    stepIndex += 1;
    step = document.createElement('section');
    step.className = 'bundle-configurator-step';
    step.dataset.step = stepIndex;
    options = null;
    steps.append(step);
  };

  [...block.children].forEach((row) => {
    const cells = [...row.children].filter((c) => c.textContent.trim() || c.querySelector('picture, img'));
    if (!cells.length) return;

    if (isStepRow(cells)) {
      newStep();
      cells[0].className = 'bundle-configurator-step-header';
      step.append(cells[0]);
      return;
    }
    if (!step) newStep();

    if (cells.length > 1) {
      if (!options) {
        options = document.createElement('div');
        options.className = 'bundle-configurator-options';
        options.setAttribute('role', 'radiogroup');
        step.append(options);
      }
      options.append(buildOption(cells));
      return;
    }

    cells[0].className = 'bundle-configurator-step-content';
    step.append(cells[0]);
    options = null;
  });

  steps.querySelectorAll('.bundle-configurator-step').forEach((s) => {
    if (s.querySelector('.bundle-configurator-options')) {
      s.querySelectorAll('.bundle-configurator-step-content').forEach(decorateAddon);
    } else {
      decorateIntro(s);
    }
  });

  steps.querySelectorAll('.bundle-configurator-options').forEach((group) => {
    bindRadioGroup([...group.querySelectorAll('.bundle-configurator-option')]);
  });

  block.replaceChildren(steps);
  optimizePictures(block);
}
