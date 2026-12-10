/* eslint-disable */
/* global WebImporter */

import columnsMediaParser from './parsers/columns-media.js';
import chatAssistantParser from './parsers/chat-assistant.js';
import cardsIconParser from './parsers/cards-icon.js';
import cardsContactParser from './parsers/cards-contact.js';
import ziggoCleanupTransformer from './transformers/ziggo-cleanup.js';
import ziggoDmImagesTransformer from './transformers/ziggo-dm-images.js';
import ziggoSectionsTransformer from './transformers/ziggo-sections.js';

const PAGE_TEMPLATE = {
  "name": "support-hub",
  "urls": [
    "https://www.ziggo.nl/klantenservice"
  ],
  "description": "Customer service entry page with an intro media column, chat assistant, icon topic cards and contact cards",
  "blocks": [
    {
      "name": "columns-media",
      "instances": [
        "div.vfz-card-v2__body > div.grid-row.align-items-center:has(div.image.parbase):has(div.vfz-title)",
        "#main-content > div.hero-container:has(> section.bg-light:not(.vfz-ab-test-hidden) > div.container > div.grid-row > .row > div + div > div.grouping)"
      ],
      "pageInstances": {
        "https://www.ziggo.nl/klantenservice": [
          "#main-content > div:nth-child(2) > section > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--top.vfz-hero-container-vertical-align--top > div > div > div > div > section > div.vfz-sticky-page-section__content.cell-component.col-12.col-sm-12.col-md-12.col-lg-12.vfz-sticky-page-section__content--left-aligned > div > article > div > div.vfz-card-v2__content-container.vfz-card-v2__content-container--content-direction-top-to-bottom.vfz-padding--horizontal-medium.vfz-padding--vertical-medium > div.vfz-card-v2__body > div.grid-row.row--equal-height.align-items-center.section",
          "#main-content > div:nth-child(4)"
        ]
      }
    },
    {
      "name": "chat-assistant",
      "instances": [
        "div.vfz-card-v2__body > div.grid-row:has(div.smart-search)"
      ],
      "pageInstances": {
        "https://www.ziggo.nl/klantenservice": [
          "#main-content > div:nth-child(2) > section > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--top.vfz-hero-container-vertical-align--top > div > div > div > div > section > div.vfz-sticky-page-section__content.cell-component.col-12.col-sm-12.col-md-12.col-lg-12.vfz-sticky-page-section__content--left-aligned > div > article > div > div.vfz-card-v2__content-container.vfz-card-v2__content-container--content-direction-top-to-bottom.vfz-padding--horizontal-medium.vfz-padding--vertical-medium > div.vfz-card-v2__body > div:nth-child(3)"
        ]
      }
    },
    {
      "name": "cards-icon",
      "instances": [
        "#main-content > div.hero-container:has(section.vfz-toptask)"
      ],
      "pageInstances": {
        "https://www.ziggo.nl/klantenservice": [
          "#main-content > div:nth-child(3)"
        ]
      }
    },
    {
      "name": "cards-contact",
      "instances": [
        "div.vfz-hero-container__content > div.z-dynamic-content--hidden-portrait:has(div.vfz-grouping.vfz-shadow--s div.col-2 > div.image.parbase)"
      ],
      "pageInstances": {
        "https://www.ziggo.nl/klantenservice": [
          "#contact > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--top.vfz-hero-container-vertical-align--top > div.z-dynamic-content.z-dynamic-content--hidden-portrait.section"
        ]
      }
    }
  ],
  "sections": [
    {
      "id": "ai-assistant",
      "name": "Ziggy AI assistant card: mascot greeting and chat question field",
      "selector": [
        "#main-content > div.hero-container:has(div.smart-search)"
      ],
      "style": null,
      "blocks": [
        "columns-media",
        "chat-assistant"
      ],
      "defaultContent": []
    },
    {
      "id": "quick-links",
      "name": "Support topic tiles",
      "selector": [
        "#main-content > div.hero-container:has(section.vfz-toptask)"
      ],
      "style": null,
      "blocks": [
        "cards-icon"
      ],
      "defaultContent": []
    },
    {
      "id": "app-promo",
      "name": "Vodafone & Ziggo app promo (image + text columns)",
      "selector": [
        "#main-content > div.hero-container:has(> section.bg-light:not(.vfz-ab-test-hidden) > div.container > div.grid-row > .row > div + div > div.grouping)"
      ],
      "style": "light-grey",
      "blocks": [
        "columns-media"
      ],
      "defaultContent": []
    },
    {
      "id": "contact",
      "name": "More help: heading and contact cards",
      "selector": [
        "#main-content > div.hero-container:has(div.vfz-hero-container__content > div.z-dynamic-content--hidden-portrait div.col-2 > div.image.parbase)"
      ],
      "style": null,
      "blocks": [
        "cards-contact"
      ],
      "defaultContent": [
        "div.vfz-hero-container__content > div.vfz-title.title"
      ]
    }
  ],
  "pageCleanup": {
    "https://www.ziggo.nl/klantenservice": [
      "aside.dimelo-form.closed",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "#main-content > div:nth-child(4) > section:nth-child(1) > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(2) > section:nth-child(2)",
      "section.vfz-modal.vfz-modal--bullet-list"
    ]
  }
};

const parsers = {
  'columns-media': columnsMediaParser,
  'chat-assistant': chatAssistantParser,
  'cards-icon': cardsIconParser,
  'cards-contact': cardsContactParser,
};
// Late transformers change the DOM (section <hr> markers, shared fragments), so their beforeTransform
// runs after block discovery.
const sectionTransformers = [ziggoSectionsTransformer];
const fragmentTransformers = [];
const lateTransformers = [...sectionTransformers, ...fragmentTransformers];
// Page corrections ({sitename}-page-corrections.js, when it exists) run last.
const correctionTransformers = [];
const transformers = [ziggoCleanupTransformer, ziggoDmImagesTransformer, ...lateTransformers, ...correctionTransformers];
const earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
// Catalog selectors (pageInstances, pageCleanup) count the <script> and <hr> elements the importer
// removes before transform, so a catalog template finds its targets in preprocess.
const CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));

function executeTransformers(hookName, element, payload, list = transformers) {
  const enhancedPayload = { ...payload, template: payload.params?.targets?.template || PAGE_TEMPLATE };
  list.forEach((fn) => {
    try { fn(hookName, element, enhancedPayload); }
    catch (e) { console.error(`Transformer failed at ${hookName}:`, e); }
  });
}

function findBlocksOnPage(document, template, url) {
  const pageBlocks = [];
  const pageKey = (u) => {
    try { const { origin, pathname } = new URL(u); return `${origin}${pathname.replace(/\/$/, '')}`; }
    catch { return u; }
  };
  const key = pageKey(url);
  const claim = (blockDef, selector) => {
    let matches = [];
    try { matches = document.querySelectorAll(selector); } catch { return; }
    matches.forEach((element) => {
      if (pageBlocks.some((b) => b.element === element || b.element.contains(element) || element.contains(b.element))) return;
      pageBlocks.push({ name: blockDef.name, selector, element });
    });
  };
  template.blocks.forEach((blockDef) => {
    const entry = Object.entries(blockDef.pageInstances || {}).find(([u]) => pageKey(u) === key);
    (entry ? entry[1] : []).forEach((selector) => claim(blockDef, selector));
  });
  template.blocks.forEach((blockDef) => (blockDef.instances || []).forEach((selector) => claim(blockDef, selector)));
  return pageBlocks;
}

// Runs the early transformers, then marks each block and section target with an attribute: the
// importer re-creates the body before transform, so only attributes survive, not element references.
function markPageTargets(payload) {
  const { document, params } = payload;
  executeTransformers('beforeTransform', document.body, payload, earlyTransformers);
  const blocks = findBlocksOnPage(document, PAGE_TEMPLATE, params.originalURL).map(({ name, selector, element }, i) => {
    element.setAttribute('data-excat-block', String(i));
    return { name, selector };
  });
  const sections = (PAGE_TEMPLATE.sections || []).map((section, i) => {
    const target = (section.selector || []).map((s) => { try { return document.querySelector(s); } catch { return null; } }).find(Boolean);
    if (!target) return section;
    target.setAttribute('data-excat-section', String(i));
    return { ...section, selector: [`[data-excat-section="${i}"]`] };
  });
  params.targets = { blocks, template: { ...PAGE_TEMPLATE, sections } };
}

export default {
  preprocess: (payload) => {
    if (CATALOG) markPageTargets(payload);
  },
  transform: (payload) => {
    const { document, url, params } = payload;
    const main = document.body;
    params.fragments = [];

    if (!params.targets) markPageTargets(payload);
    const pageBlocks = params.targets.blocks
      .map((block, i) => ({ ...block, element: document.querySelector(`[data-excat-block="${i}"]`) }))
      .filter((block) => block.element);
    executeTransformers('beforeTransform', main, { ...payload, pageBlocks }, lateTransformers);

    pageBlocks.forEach((block) => {
      if (!main.contains(block.element)) return;
      const parser = parsers[block.name];
      if (!parser) return;
      try { parser(block.element, { document, url, params }); }
      catch (e) { console.error(`Failed to parse ${block.name} (${block.selector}):`, e); }
    });

    executeTransformers('afterTransform', main, payload);

    main.appendChild(document.createElement('hr'));
    WebImporter.rules.createMetadata(main, document);
    WebImporter.rules.transformBackgroundImages(main, document);
    WebImporter.rules.adjustImageUrls(main, url, params.originalURL);

    // A fragment's nodes left `main` before afterTransform: finalize it the same way, without the
    // page-only section breaks and metadata.
    params.fragments.forEach(({ element }) => {
      executeTransformers('afterTransform', element, payload, earlyTransformers);
      WebImporter.rules.transformBackgroundImages(element, document);
      WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
    });

    const rawPath = new URL(params.originalURL).pathname
      .replace(/\/$/, '')
      .replace(/\.html?$/, '');
    const path = WebImporter.FileUtils.sanitizePath(rawPath === '' ? '/index' : rawPath);

    return [{
      element: main,
      path,
      report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) },
    }, ...params.fragments];
  },
};
