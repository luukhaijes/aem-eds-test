/*
 * Header block
 * Renders the site header from the nav fragment (content/nav.plain.html).
 * All copy, links and images come from the fragment; this file only builds
 * structure, controls and behaviour.
 */

// breakpoint where the desktop header takes over (matches the source header)
const DESKTOP_MQ = window.matchMedia('(width >= 1024px)');

let panelCounter = 0;

function nextId(prefix) {
  panelCounter += 1;
  return `${prefix}-${panelCounter}`;
}

/**
 * Fetches the nav fragment. Metadata-independent dual fetch:
 * /content/nav.plain.html (local preview) first, then /nav.plain.html (DA/EDS).
 * @returns {Promise<Document|null>} parsed fragment document
 */
async function fetchNavFragment() {
  let base = '/content/nav.plain.html';
  let resp = await fetch('/content/nav.plain.html');
  if (!resp.ok) {
    base = '/nav.plain.html';
    resp = await fetch('/nav.plain.html');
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

/**
 * Text of a list item without its nested lists.
 * @param {Element} li list item
 * @returns {string} label
 */
function ownText(li) {
  const clone = li.cloneNode(true);
  clone.querySelectorAll('ul, ol').forEach((list) => list.remove());
  return clone.textContent.replace(/\s+/g, ' ').trim();
}

function childList(li) {
  return li.querySelector(':scope > ul, :scope > ol');
}

function childItems(list) {
  return list ? [...list.querySelectorAll(':scope > li')] : [];
}

/**
 * Works out which fragment section holds which part of the header.
 * Decorates defensively: authors may reorder sections.
 * @param {Element[]} sections top-level fragment divs
 */
function classifySections(sections) {
  const roles = {};
  sections.forEach((section) => {
    const topItems = childItems(section.querySelector(':scope > ul'));
    const itemsWithImages = topItems.filter((li) => li.querySelector(':scope > img, :scope > a > img, :scope > p > img'));
    const itemsWithLists = topItems.filter((li) => childList(li));
    if (!roles.tools && itemsWithImages.length) roles.tools = section;
    else if (!roles.sections && itemsWithLists.length) roles.sections = section;
    else if (!roles.brand && !topItems.length && section.querySelector('img')) roles.brand = section;
    else if (!roles.audience && topItems.length) roles.audience = section;
    else if (!roles.extra) roles.extra = section;
  });
  return roles;
}

function el(tag, className, attrs = {}) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
  return node;
}

function srOnly(text) {
  const span = el('span', 'nav-sr-only');
  span.textContent = text;
  return span;
}

/* ---------- open / close state ---------- */

function getNav() {
  return document.getElementById('nav');
}

function setBodyLock(locked) {
  document.body.classList.toggle('nav-scroll-locked', locked);
}

function collapseGroups(scope) {
  scope.querySelectorAll('.nav-group-toggle[aria-expanded="true"]').forEach((toggle) => {
    toggle.setAttribute('aria-expanded', 'false');
  });
}

/**
 * Re-computes state classes (backdrop, scroll lock, toggle label) from the
 * expanded triggers.
 */
function syncState() {
  const nav = getNav();
  if (!nav) return;
  const desktop = DESKTOP_MQ.matches;
  const openDroplet = nav.querySelector('[data-panel-trigger="droplet"][aria-expanded="true"]');
  const menuOpen = nav.classList.contains('nav-menu-open');
  nav.classList.toggle('nav-droplet-open', !!openDroplet && desktop);
  setBodyLock((!!openDroplet && (desktop || !nav.contains(openDroplet.closest('.nav-menu'))))
    || (menuOpen && !desktop));
  const hamburger = nav.querySelector('.nav-hamburger-button');
  if (hamburger) {
    const label = hamburger.querySelector('.nav-hamburger-label');
    const { openLabel, closeLabel } = hamburger.dataset;
    label.textContent = menuOpen && closeLabel ? closeLabel : openLabel;
  }
}

/**
 * Closes every open header panel except the one controlled by `keep`.
 * @param {Element|null} keep trigger to leave untouched
 */
function closeAllPanels(keep = null) {
  const nav = getNav();
  if (!nav) return;
  nav.querySelectorAll('[data-panel-trigger][aria-expanded="true"]').forEach((trigger) => {
    if (trigger === keep) return;
    trigger.setAttribute('aria-expanded', 'false');
    const panel = document.getElementById(trigger.getAttribute('aria-controls'));
    if (panel) collapseGroups(panel);
  });
  syncState();
}

function toggleMenu(force) {
  const nav = getNav();
  const button = nav.querySelector('.nav-hamburger-button');
  const open = typeof force === 'boolean' ? force : !nav.classList.contains('nav-menu-open');
  if (open) closeAllPanels();
  nav.classList.toggle('nav-menu-open', open);
  button.setAttribute('aria-expanded', open ? 'true' : 'false');
  if (!open) {
    nav.querySelectorAll('.nav-section-trigger[aria-expanded="true"]').forEach((trigger) => {
      trigger.setAttribute('aria-expanded', 'false');
    });
    collapseGroups(nav);
  }
  syncState();
}

function togglePanel(trigger) {
  const expand = trigger.getAttribute('aria-expanded') !== 'true';
  const nav = getNav();
  // a header tool (account / search) replaces the open mobile menu
  if (expand && !trigger.closest('.nav-menu') && nav.classList.contains('nav-menu-open')) {
    toggleMenu(false);
  }
  closeAllPanels(trigger);
  trigger.setAttribute('aria-expanded', expand ? 'true' : 'false');
  const panel = document.getElementById(trigger.getAttribute('aria-controls'));
  if (panel && !expand) collapseGroups(panel);
  syncState();
  if (expand && trigger.dataset.focusTarget) {
    const target = document.getElementById(trigger.dataset.focusTarget);
    if (target) target.focus();
  }
}

/* ---------- builders ---------- */

function buildAudience(section) {
  const wrapper = el('div', 'nav-audience');
  const container = el('div', 'nav-container');
  const list = el('ul', 'nav-audience-list');
  childItems(section.querySelector(':scope > ul')).forEach((li) => {
    const link = li.querySelector('a[href]');
    if (!link) return;
    const item = el('li', 'nav-audience-item');
    const a = el('a', 'nav-audience-link', { href: link.getAttribute('href') });
    a.textContent = link.textContent.trim();
    if (li.querySelector('strong, b')) {
      a.classList.add('nav-audience-link-active');
      a.setAttribute('aria-current', 'page');
    }
    item.append(a);
    list.append(item);
  });
  container.append(list);
  wrapper.append(container);
  return wrapper;
}

function buildBrand(section) {
  const brand = el('div', 'nav-brand');
  const link = section.querySelector('a[href]');
  const img = section.querySelector('img');
  const a = el('a', 'nav-brand-link', { href: link ? link.getAttribute('href') : '/' });
  if (img) {
    const logo = el('img', 'nav-brand-logo', {
      src: img.getAttribute('src'),
      alt: img.getAttribute('alt') || '',
      width: '72',
      height: '30',
    });
    a.append(logo);
  }
  const text = link ? link.textContent.trim() : '';
  if (text) a.prepend(srOnly(text));
  brand.append(a);
  return brand;
}

function buildGroup(li) {
  const item = el('li', 'nav-group');
  const toggle = el('button', 'nav-group-toggle', { type: 'button', 'aria-expanded': 'false' });
  const label = el('span', 'nav-group-label');
  label.textContent = ownText(li);
  toggle.append(label, el('span', 'nav-chevron', { 'aria-hidden': 'true' }));
  const list = el('ul', 'nav-group-list');
  const listId = nextId('nav-group');
  list.id = listId;
  toggle.setAttribute('aria-controls', listId);
  childItems(childList(li)).forEach((sub) => {
    const link = sub.querySelector('a[href]');
    if (!link) return;
    const subItem = el('li', 'nav-group-item nav-heading-h6');
    const a = el('a', 'nav-group-link', { href: link.getAttribute('href') });
    a.append(el('span', 'nav-arrow', { 'aria-hidden': 'true' }));
    const text = el('span', 'nav-group-link-text');
    text.textContent = link.textContent.trim();
    a.append(text);
    subItem.append(a);
    list.append(subItem);
  });
  toggle.addEventListener('click', () => {
    const expand = toggle.getAttribute('aria-expanded') !== 'true';
    const scope = item.closest('.nav-droplet-list') || item.parentElement;
    collapseGroups(scope);
    toggle.setAttribute('aria-expanded', expand ? 'true' : 'false');
  });
  item.append(toggle, list);
  return item;
}

function buildDroplet(list, heading) {
  const droplet = el('div', 'nav-droplet nav-droplet-panel');
  droplet.id = nextId('nav-droplet');
  if (heading) {
    const p = el('p', 'nav-droplet-heading');
    p.textContent = heading;
    droplet.append(p);
  }
  const dropletList = el('ul', 'nav-droplet-list');
  const quickLinks = [];
  childItems(list).forEach((li) => {
    if (childList(li)) {
      dropletList.append(buildGroup(li));
      return;
    }
    const link = li.querySelector('a[href]');
    if (!link) return;
    const item = el('li', 'nav-quicklink');
    const a = el('a', 'nav-quicklink-link nav-heading-h5', { href: link.getAttribute('href') });
    a.textContent = link.textContent.trim();
    item.append(a);
    dropletList.append(item);
    quickLinks.push(a);
  });
  // first group directly after the quick links starts the grey card
  const firstGroup = dropletList.querySelector('.nav-group');
  if (firstGroup) firstGroup.classList.add('nav-group-first');
  const groups = dropletList.querySelectorAll('.nav-group');
  if (groups.length) groups[groups.length - 1].classList.add('nav-group-last');
  droplet.append(dropletList);
  return { droplet, quickLinks };
}

function buildSections(section) {
  const navEl = el('nav', 'nav-sections');
  const headingP = section.querySelector(':scope > p');
  const heading = headingP ? headingP.textContent.trim() : '';
  const list = el('ul', 'nav-sections-list');
  const allQuickLinks = [];
  childItems(section.querySelector(':scope > ul')).forEach((li) => {
    const sub = childList(li);
    const label = ownText(li);
    const item = el('li', 'nav-section');
    if (!sub) {
      const link = li.querySelector('a[href]');
      if (!link) return;
      const a = el('a', 'nav-section-link', { href: link.getAttribute('href') });
      a.textContent = link.textContent.trim();
      item.append(a);
      list.append(item);
      return;
    }
    const trigger = el('button', 'nav-section-trigger', {
      type: 'button',
      'aria-expanded': 'false',
      'data-panel-trigger': 'droplet',
    });
    const regular = el('span', 'nav-section-label');
    regular.textContent = label;
    // bold copy reserves the bold width so the label does not shift on hover/open
    const bold = el('span', 'nav-section-label-bold', { 'aria-hidden': 'true' });
    bold.textContent = label;
    trigger.append(regular, document.createTextNode(' '), bold, el('span', 'nav-chevron', { 'aria-hidden': 'true' }));
    const { droplet, quickLinks } = buildDroplet(sub, heading);
    trigger.setAttribute('aria-controls', droplet.id);
    trigger.addEventListener('click', () => togglePanel(trigger));
    allQuickLinks.push(...quickLinks);
    item.append(trigger, droplet);
    list.append(item);
  });

  // mobile: all quick links are listed once at the top of the open menu
  const quickBlock = el('div', 'nav-quicklinks');
  if (heading) {
    const p = el('p', 'nav-quicklinks-heading');
    p.textContent = heading;
    quickBlock.append(p);
  }
  const quickList = el('ul', 'nav-quicklinks-list');
  allQuickLinks.forEach((a) => {
    const item = el('li', 'nav-quicklinks-item');
    const copy = el('a', 'nav-quicklinks-link', { href: a.getAttribute('href') });
    copy.textContent = a.textContent;
    item.append(copy);
    quickList.append(item);
  });
  quickBlock.append(quickList);
  navEl.append(quickBlock, list);
  return navEl;
}

function buildSearchBar(items, closeLabelTarget) {
  const [labelItem, placeholderItem, clearItem, submitItem, closeItem] = items;
  const bar = el('div', 'nav-search-bar');
  bar.id = nextId('nav-search');
  const container = el('div', 'nav-container');
  const form = el('form', 'nav-search-form', { role: 'search' });
  const inputId = nextId('nav-search-input');
  const label = el('label', 'nav-search-label', { for: inputId });
  if (labelItem) label.innerHTML = labelItem.innerHTML.trim();
  const row = el('div', 'nav-search-row');
  const field = el('div', 'nav-search-field');
  const input = el('input', 'nav-search-input', {
    id: inputId,
    type: 'search',
    maxlength: '1024',
    autocomplete: 'off',
    placeholder: placeholderItem ? placeholderItem.textContent.trim() : '',
  });
  const clear = el('button', 'nav-search-clear', { type: 'reset', disabled: '' });
  const clearText = clearItem ? clearItem.textContent.trim() : '';
  clear.append(el('span', 'nav-search-clear-icon', { 'aria-hidden': 'true' }), srOnly(clearText));
  const submit = el('button', 'nav-search-submit', { type: 'submit', disabled: '' });
  submit.textContent = submitItem ? submitItem.textContent.trim() : '';
  field.append(input, clear);
  row.append(field, submit);
  form.append(label, row);
  container.append(form);
  bar.append(container);

  const syncButtons = () => {
    const empty = !input.value.trim();
    clear.disabled = empty;
    submit.disabled = empty;
  };
  input.addEventListener('input', syncButtons);
  form.addEventListener('reset', () => setTimeout(() => { syncButtons(); input.focus(); }, 0));
  // the source starts a live AI chat here; this migration is static, so the
  // form does not submit anywhere
  form.addEventListener('submit', (e) => e.preventDefault());

  if (closeLabelTarget && closeItem) {
    closeLabelTarget.dataset.closeLabel = closeItem.textContent.trim();
  }
  return { bar, inputId };
}

function buildTools(section, searchHost) {
  const tools = el('div', 'nav-tools');
  const list = el('ul', 'nav-tools-list');
  const mobileApps = [];
  childItems(section.querySelector(':scope > ul')).forEach((li) => {
    const img = li.querySelector('img');
    const sub = childList(li);
    const item = el('li', 'nav-tool');
    const icon = img ? el('img', 'nav-tool-icon', { src: img.getAttribute('src'), alt: '', 'aria-hidden': 'true' }) : null;
    const label = el('span', 'nav-tool-label');
    label.textContent = ownText(li);
    if (!sub) {
      const link = li.querySelector('a[href]');
      if (!link) return;
      const a = el('a', 'nav-tool-button', { href: link.getAttribute('href') });
      if (icon) a.append(icon);
      a.append(label);
      item.append(a);
      list.append(item);
      mobileApps.push(item);
      return;
    }
    const subItems = childItems(sub);
    const hasLinks = subItems.some((s) => s.querySelector('a[href]'));
    const button = el('button', 'nav-tool-button', { type: 'button', 'aria-expanded': 'false' });
    if (icon) button.append(icon);
    button.append(el('span', 'nav-close-icon', { 'aria-hidden': 'true' }));
    if (hasLinks) {
      // account menu: right-hand droplet with links
      button.dataset.panelTrigger = 'droplet';
      button.append(srOnly('Open'), document.createTextNode(' '), label, document.createTextNode(' '), srOnly('menu'));
      const droplet = el('div', 'nav-droplet nav-droplet-panel nav-droplet-end');
      droplet.id = nextId('nav-droplet');
      const dl = el('ul', 'nav-droplet-links');
      subItems.forEach((s) => {
        const link = s.querySelector('a[href]');
        if (!link) return;
        const dItem = el('li', 'nav-droplet-links-item');
        const a = el('a', 'nav-droplet-links-link nav-heading-h5', { href: link.getAttribute('href') });
        a.textContent = link.textContent.trim();
        dItem.append(a);
        dl.append(dItem);
      });
      droplet.append(dl);
      button.setAttribute('aria-controls', droplet.id);
      button.addEventListener('click', () => togglePanel(button));
      item.classList.add('nav-tool-account');
      item.append(button, droplet);
    } else {
      // search style tool: opens the search bar below the header
      button.dataset.panelTrigger = 'bar';
      const openLabel = label.textContent;
      button.append(label);
      const { bar, inputId } = buildSearchBar(subItems, button);
      button.setAttribute('aria-controls', bar.id);
      button.dataset.focusTarget = inputId;
      const closeLabel = button.dataset.closeLabel || openLabel;
      const observer = new MutationObserver(() => {
        label.textContent = button.getAttribute('aria-expanded') === 'true' ? closeLabel : openLabel;
      });
      observer.observe(button, { attributes: true, attributeFilter: ['aria-expanded'] });
      button.addEventListener('click', () => togglePanel(button));
      item.classList.add('nav-tool-search');
      item.append(button);
      searchHost.append(bar);
    }
    list.append(item);
  });
  tools.append(list);
  return { tools, mobileApps };
}

function buildHamburger(labels) {
  const [openLabel = 'Menu', closeLabel = ''] = labels;
  const wrapper = el('div', 'nav-hamburger');
  const button = el('button', 'nav-hamburger-button', {
    type: 'button',
    'aria-expanded': 'false',
    'aria-controls': 'nav-menu',
    'aria-label': openLabel,
  });
  button.dataset.openLabel = openLabel;
  if (closeLabel) button.dataset.closeLabel = closeLabel;
  button.append(el('span', 'nav-hamburger-icon', { 'aria-hidden': 'true' }));
  const label = el('span', 'nav-hamburger-label', { 'aria-hidden': 'true' });
  label.textContent = openLabel;
  button.append(label);
  button.addEventListener('click', () => toggleMenu());
  wrapper.append(button);
  return wrapper;
}

/**
 * loads and decorates the header
 * @param {Element} block The header block element
 */
export default async function decorate(block) {
  const fragment = await fetchNavFragment();
  block.textContent = '';
  if (!fragment) return;

  const sections = [...fragment.body.querySelectorAll(':scope > div')];
  const roles = classifySections(sections);

  const wrapper = el('div', 'nav-wrapper');
  const nav = el('div', 'nav', { id: 'nav' });

  if (roles.audience) nav.append(buildAudience(roles.audience));

  const bar = el('div', 'nav-bar');
  const barInner = el('div', 'nav-container nav-bar-inner');
  if (roles.brand) barInner.append(buildBrand(roles.brand));

  // the menu toggle comes first in DOM order (visual order is set in CSS)
  // mobile-only section: menu toggle labels (open, close)
  const toggleLabels = roles.extra
    ? [...roles.extra.querySelectorAll(':scope > p')].map((p) => p.textContent.trim()).filter(Boolean)
    : [];
  barInner.append(buildHamburger(toggleLabels));

  const menu = el('div', 'nav-menu', { id: 'nav-menu' });
  if (roles.sections) menu.append(buildSections(roles.sections));
  barInner.append(menu);

  const searchHost = el('div', 'nav-search-host');
  if (roles.tools) {
    const { tools, mobileApps } = buildTools(roles.tools, searchHost);
    barInner.append(tools);
    // app links that the mobile header bar hides are listed inside the menu
    if (mobileApps.length) {
      const apps = el('div', 'nav-menu-apps');
      const appList = el('ul', 'nav-menu-apps-list');
      mobileApps.forEach((app) => {
        const copy = app.cloneNode(true);
        copy.className = 'nav-menu-apps-item';
        copy.querySelectorAll('.nav-tool-button').forEach((n) => { n.className = 'nav-menu-app-link'; });
        copy.querySelectorAll('.nav-tool-icon').forEach((n) => { n.className = 'nav-menu-app-icon'; });
        appList.append(copy);
      });
      apps.append(appList);
      menu.append(apps);
    }
  }
  bar.append(barInner);
  nav.append(bar, searchHost);

  const backdrop = el('div', 'nav-backdrop', { 'aria-hidden': 'true' });
  backdrop.addEventListener('click', () => closeAllPanels());
  nav.append(backdrop);

  wrapper.append(nav);
  block.append(wrapper);

  // close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const open = nav.querySelector('[data-panel-trigger][aria-expanded="true"]');
    if (open) {
      closeAllPanels();
      open.focus();
    } else if (nav.classList.contains('nav-menu-open')) {
      toggleMenu(false);
      nav.querySelector('.nav-hamburger-button').focus();
    }
  });

  // close the search bar / account drawer when clicking outside the header
  document.addEventListener('click', (e) => {
    if (!nav.contains(e.target)) closeAllPanels();
  });

  // reset state when crossing the desktop/mobile breakpoint
  DESKTOP_MQ.addEventListener('change', () => {
    toggleMenu(false);
    closeAllPanels();
  });
}
