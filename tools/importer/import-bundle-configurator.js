/* eslint-disable */
/* global WebImporter */

import heroBannerParser from './parsers/hero-banner.js';
import availabilityCheckParser from './parsers/availability-check.js';
import bundleConfiguratorParser from './parsers/bundle-configurator.js';
import accordionFaqParser from './parsers/accordion-faq.js';
import cardsIconParser from './parsers/cards-icon.js';
import ziggoCleanupTransformer from './transformers/ziggo-cleanup.js';
import ziggoDmImagesTransformer from './transformers/ziggo-dm-images.js';
import ziggoSectionsTransformer from './transformers/ziggo-sections.js';

const PAGE_TEMPLATE = {
  "name": "bundle-configurator",
  "urls": [
    "https://www.ziggo.nl/tv-internet"
  ],
  "description": "Order flow page with a hero, address availability check, interactive package configurator and icon benefits",
  "blocks": [
    {
      "name": "hero-banner",
      "instances": [
        "#main-content > div.xf-targeted:has(div.image.parbase)"
      ],
      "pageInstances": {
        "https://www.ziggo.nl/tv-internet": [
          "#main-content > div.xf-targeted"
        ]
      }
    },
    {
      "name": "availability-check",
      "instances": [
        "div.vfz-hero-container__content > div.vfz-sticky-page-section-component:has(div.user-identification)"
      ],
      "pageInstances": {
        "https://www.ziggo.nl/tv-internet": [
          "#main-content > div:nth-child(2) > section > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--top.vfz-hero-container-vertical-align--top > div.vfz-sticky-page-section-component.section"
        ]
      }
    },
    {
      "name": "bundle-configurator",
      "instances": [
        "div.vfz-hero-container__content > div.catalog-xf:has(div.bundle-builder)"
      ],
      "pageInstances": {
        "https://www.ziggo.nl/tv-internet": [
          "#main-content > div:nth-child(2) > section > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--top.vfz-hero-container-vertical-align--top > div.catalog-xf.section"
        ]
      }
    },
    {
      "name": "accordion-faq",
      "instances": [
        "div.z-bundle-builder-progress-step__content:has(> div.faq.section)"
      ]
    },
    {
      "name": "cards-icon",
      "instances": [
        "section.bg-ziggo-gradient div.vfz-hero-container__content > div.experiencefragment"
      ],
      "pageInstances": {
        "https://www.ziggo.nl/tv-internet": [
          "#main-content > div:nth-child(4) > section > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--top.vfz-hero-container-vertical-align--top > div.experiencefragment.section"
        ]
      }
    }
  ],
  "sections": [
    {
      "id": "hero",
      "name": "hero",
      "selector": [
        "#main-content > div.xf-targeted"
      ],
      "style": null,
      "blocks": [
        "hero-banner"
      ],
      "defaultContent": []
    },
    {
      "id": "configurator",
      "name": "configurator",
      "selector": [
        "#main-content > div.hero-container:has(div.bundle-builder)"
      ],
      "style": "light-grey",
      "blocks": [
        "availability-check",
        "bundle-configurator",
        "accordion-faq"
      ],
      "defaultContent": []
    },
    {
      "id": "contract-terms",
      "name": "contract-terms",
      "selector": [
        "#main-content > div.hero-container:has(> section.bg-light):not(:has(div.bundle-builder))"
      ],
      "style": "light-grey",
      "blocks": [],
      "defaultContent": [
        "div.vfz-hero-container__content div.text.parbase"
      ]
    },
    {
      "id": "contact",
      "name": "contact",
      "selector": [
        "#main-content > div:has(> section.bg-ziggo-gradient)"
      ],
      "style": "brand-gradient",
      "blocks": [
        "cards-icon"
      ],
      "defaultContent": [
        "div.vfz-hero-container__content > div.grid-row div.vfz-title.title"
      ]
    }
  ],
  "pageCleanup": {
    "https://www.ziggo.nl/tv-internet": [
      "aside.dimelo-form.closed",
      "div.onetrust-pc-dark-filter.ot-fade-in",
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.z-vodafone-benefits__modal",
      "div.z-bundle-builder__steps > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > div:nth-child(3)",
      "div.z-bundle-builder__steps > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4) > div:nth-child(1) > div:nth-child(1) > fieldset:nth-child(1) > div:nth-child(3) > div:nth-child(1) > div:nth-child(4) > section:nth-child(4)",
      "div.z-bundle-builder__steps > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4) > div:nth-child(1) > div:nth-child(1) > fieldset:nth-child(1) > div:nth-child(3) > div:nth-child(2) > div:nth-child(4) > section:nth-child(4)",
      "div.z-bundle-builder__steps > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4) > div:nth-child(1) > div:nth-child(1) > fieldset:nth-child(1) > div:nth-child(3) > div:nth-child(3) > div:nth-child(4) > section:nth-child(4)",
      "div.z-bundle-builder__steps > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4) > div:nth-child(1) > div:nth-child(1) > fieldset:nth-child(1) > div:nth-child(3) > div:nth-child(4) > div:nth-child(4) > section:nth-child(4)",
      "div.z-bundle-builder__steps > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4) > div:nth-child(1) > div:nth-child(1) > fieldset:nth-child(1) > div:nth-child(3) > div:nth-child(5) > div:nth-child(4) > section:nth-child(4)",
      "div.z-bundle-builder__steps > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4) > div:nth-child(1) > div:nth-child(1) > fieldset:nth-child(1) > div:nth-child(3) > div:nth-child(6) > div:nth-child(5) > section:nth-child(4)",
      "div.z-bundle-builder__steps > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4) > div:nth-child(1) > div:nth-child(1) > fieldset:nth-child(1) > section:nth-child(4)",
      "div.z-bundle-builder__steps > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > div:nth-child(5) > div:nth-child(1) > div:nth-child(2) > div:nth-child(2) > section:nth-child(1)",
      "div.z-bundle-builder__steps > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > div:nth-child(5) > div:nth-child(1) > section:nth-child(3)",
      "div.contextual-help-modal.root-component",
      "div.cell-component.col-9 > div:nth-child(1)",
      "section.vfz-modal.vfz-modal--bullet-list",
      "div.z-bundle-builder__steps > div:nth-child(3) > div:nth-child(1) > div:nth-child(1) > div:nth-child(6) > div:nth-child(1) > div:nth-child(1) > fieldset:nth-child(1) > div:nth-child(3) > div:nth-child(1) > div:nth-child(5) > section:nth-child(4)",
      "div.z-bundle-builder__steps > div:nth-child(3) > div:nth-child(1) > div:nth-child(1) > div:nth-child(6) > div:nth-child(1) > div:nth-child(1) > fieldset:nth-child(1) > div:nth-child(3) > div:nth-child(2) > div:nth-child(4) > section:nth-child(4)",
      "div.z-bundle-builder__steps > div:nth-child(3) > div:nth-child(1) > div:nth-child(1) > div:nth-child(6) > div:nth-child(1) > div:nth-child(1) > fieldset:nth-child(1) > div:nth-child(3) > div:nth-child(3) > div:nth-child(4) > section:nth-child(4)",
      "section.vfz-modal.z-product-card-group__modal",
      "div.z-bundle-builder__steps > div:nth-child(3) > div:nth-child(1) > div:nth-child(1) > div:nth-child(7) > div:nth-child(1) > section:nth-child(3)",
      "div.vfz-inline-template-container.z-contract-promo-card-group > section:nth-child(2)",
      "section.vfz-modal.z-bundle-builder__error-modal",
      "div.modal.section",
      "section.vfz-modal.vfz-modal--call-us-now"
    ]
  }
};

const parsers = {
  'hero-banner': heroBannerParser,
  'availability-check': availabilityCheckParser,
  'bundle-configurator': bundleConfiguratorParser,
  'accordion-faq': accordionFaqParser,
  'cards-icon': cardsIconParser,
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
