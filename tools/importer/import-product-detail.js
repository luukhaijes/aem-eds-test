/* eslint-disable */
/* global WebImporter */

import heroBannerParser from './parsers/hero-banner.js';
import breadcrumbParser from './parsers/breadcrumb.js';
import columnsMediaParser from './parsers/columns-media.js';
import cardsContactParser from './parsers/cards-contact.js';
import availabilityCheckParser from './parsers/availability-check.js';
import accordionFaqParser from './parsers/accordion-faq.js';
import cardsIconParser from './parsers/cards-icon.js';
import embedVideoParser from './parsers/embed-video.js';
import cardsTeaserParser from './parsers/cards-teaser.js';
import cardsPricingParser from './parsers/cards-pricing.js';
import ziggoCleanupTransformer from './transformers/ziggo-cleanup.js';
import ziggoDmImagesTransformer from './transformers/ziggo-dm-images.js';
import ziggoSectionsTransformer from './transformers/ziggo-sections.js';

const PAGE_TEMPLATE = {
  "name": "product-detail",
  "urls": [
    "https://www.ziggo.nl/internet/smartwifi",
    "https://www.ziggo.nl/televisie/extra-zenders-streamingdiensten/videoland",
    "https://www.ziggo.nl/wifigarantie"
  ],
  "description": "Product or service detail page with breadcrumb, hero, alternating media columns, availability check, pricing cards, FAQ accordion and contact cards",
  "blocks": [
    {
      "name": "hero-banner",
      "instances": [
        "#main-content > div.hero-container:has(> .bg-primary h1.vfz-title__element)",
        "#main-content > div.hero-container:has(div.inline-wrapper div.button.submit + div.button.submit)",
        "#main-content > div.hero-container:has(> section > div.container > div.experiencefragment div.vfz-grouping.bg-primary)"
      ],
      "pageInstances": {
        "https://www.ziggo.nl/internet/smartwifi": [
          "#main-content > div:nth-child(1)"
        ],
        "https://www.ziggo.nl/wifigarantie": [
          "#main-content > div:nth-child(2)",
          "#main-content > div:nth-child(6)"
        ]
      }
    },
    {
      "name": "breadcrumb",
      "instances": [
        "#main-content > div.hero-container:has(div.breadcrumb-v2)"
      ],
      "pageInstances": {
        "https://www.ziggo.nl/internet/smartwifi": [
          "#main-content > div:nth-child(2)"
        ],
        "https://www.ziggo.nl/televisie/extra-zenders-streamingdiensten/videoland": [
          "#main-content > div:nth-child(2)"
        ]
      }
    },
    {
      "name": "columns-media",
      "instances": [
        "#main-content > div.hero-container:has(> section > div.container > div.grid-row > .row > div.col-lg-6 + div.col-lg-6):has(div.vfz-grouping.bg-light):not(:has(div.inline-wrapper))",
        "div.vfz-hero-container__content > div.grid-row.flex-column-reverse.align-items-center:has(div.image.parbase):not(:has(div.inline-wrapper))",
        "div.vfz-grouping.bg-white > div.vfz-grouping__footer:has(div.link.section):has(div.image.parbase)"
      ],
      "pageInstances": {
        "https://www.ziggo.nl/internet/smartwifi": [
          "#postcodecheck > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--top.vfz-hero-container-vertical-align--top > div.grid-row.flex-column-reverse.flex-sm-row.flex-column-reverse.flex-sm-row.align-items-center.section",
          "#wifi-garantie > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--top.vfz-hero-container-vertical-align--top > div.grid-row.justify-content-center.align-items-center.section.justify-content-center.align-items-center > div > div > div > div > div.vfz-grouping__footer"
        ],
        "https://www.ziggo.nl/televisie/extra-zenders-streamingdiensten/videoland": [
          "#daarom > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--top.vfz-hero-container-vertical-align--top > div.grid-row.flex-column-reverse.flex-sm-row.justify-content-center.flex-column-reverse.flex-sm-row.align-items-center.section"
        ],
        "https://www.ziggo.nl/wifigarantie": [
          "#main-content > div:nth-child(3)",
          "#main-content > div:nth-child(4)",
          "#main-content > div:nth-child(5)"
        ]
      }
    },
    {
      "name": "cards-contact",
      "instances": [
        "section.bg-ziggo-gradient > div.container > div.grid-row.row--equal-height",
        "div.vfz-hero-container__content > div.grid-row.justify-content-start:has(> .row > div > div.grid-row > .row > div.col-md-4 > div.grid-row > .row > div.col-2 div.image.parbase)",
        "div.vfz-hero-container__content > div.grid-row:not(.flex-column-reverse):has(> .row > div.col-md-4 > div.grid-row > .row > div.col-2 div.image.parbase)"
      ],
      "pageInstances": {
        "https://www.ziggo.nl/internet/smartwifi": [
          "#postcodecheck > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--top.vfz-hero-container-vertical-align--top > div.grid-row.justify-content-start.section",
          "#alle-voordelen > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--top.vfz-hero-container-vertical-align--top > div:nth-child(2)",
          "#alle-voordelen > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--top.vfz-hero-container-vertical-align--top > div:nth-child(3)"
        ],
        "https://www.ziggo.nl/televisie/extra-zenders-streamingdiensten/videoland": [
          "#dit-kijk-je > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--top.vfz-hero-container-vertical-align--top.vfz-hero-container__content--no-padding-top.vfz-hero-container__content--no-padding-bottom > div:nth-child(2)"
        ],
        "https://www.ziggo.nl/wifigarantie": [
          "#assisted > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--top.vfz-hero-container-vertical-align--top > div.grid-row.row--equal-height.section"
        ]
      }
    },
    {
      "name": "availability-check",
      "instances": [
        "div.vfz-hero-container__content > div.grid-row:has(> .row > div > div.grid-row > .row > div > div.grouping > div.vfz-grouping.bg-primary.vfz-grouping--background-image)"
      ],
      "pageInstances": {
        "https://www.ziggo.nl/internet/smartwifi": [
          "#wifi-garantie > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--top.vfz-hero-container-vertical-align--top > div:nth-child(4)"
        ]
      }
    },
    {
      "name": "accordion-faq",
      "instances": [
        "#main-content > div.hero-container:has(div.faq.section):has(div.vfz-grouping.bg-primary div.image.parbase)",
        "div.vfz-hero-container__content > div.grid-row:has(> .row > div > div.faq.section)",
        "div.grid-row div.faq.section"
      ],
      "pageInstances": {
        "https://www.ziggo.nl/internet/smartwifi": [
          "#faq > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--top.vfz-hero-container-vertical-align--top > div > div > div > div > div > div.vfz-grouping__content.vfz-grouping__content--mobile-height-auto.vfz-grouping__content--desktop-height-auto.vfz-grouping__content--mobile-align-top.vfz-grouping__content--desktop-align-top > div > div > div.faq.section"
        ],
        "https://www.ziggo.nl/televisie/extra-zenders-streamingdiensten/videoland": [
          "#faq > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--top.vfz-hero-container-vertical-align--center > div:nth-child(2)"
        ],
        "https://www.ziggo.nl/wifigarantie": [
          "#main-content > div:nth-child(7)"
        ]
      }
    },
    {
      "name": "cards-icon",
      "instances": [
        "div.vfz-hero-container__content > div.grid-row.justify-content-center:has(> .row > div > div.grid-row.align-items-center div.image.parbase a.img__link)"
      ],
      "pageInstances": {
        "https://www.ziggo.nl/internet/smartwifi": [
          "#main-content > div:nth-child(7) > section > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--top.vfz-hero-container-vertical-align--top > div:nth-child(2)"
        ]
      }
    },
    {
      "name": "embed-video",
      "instances": [
        "#main-content > div.hero-container:has(figure.vfz-video):not(:has(div.vfz-title))"
      ],
      "pageInstances": {
        "https://www.ziggo.nl/televisie/extra-zenders-streamingdiensten/videoland": [
          "#main-content > div:nth-child(5)"
        ]
      }
    },
    {
      "name": "cards-teaser",
      "instances": [
        "div.vfz-hero-container__content > div.grid-row.row--equal-height:has(> .row > div > div.grouping > div.vfz-grouping.bg-light > div.vfz-grouping__footer div.vfz-title)"
      ],
      "pageInstances": {
        "https://www.ziggo.nl/televisie/extra-zenders-streamingdiensten/videoland": [
          "#hoe-kijk-je > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--top.vfz-hero-container-vertical-align--top > div.grid-row.row--equal-height.section"
        ]
      }
    },
    {
      "name": "cards-pricing",
      "instances": [
        "div.vfz-hero-container__content > div.z-dynamic-content--hidden-portrait:has(div.vfz-grouping.vfz-shadow--s)",
        "div.vfz-hero-container__content > div.grid-row.align-items-start.row--equal-height:has(> .row > div > div.experiencefragment)"
      ],
      "pageInstances": {
        "https://www.ziggo.nl/televisie/extra-zenders-streamingdiensten/videoland": [
          "#abonnementen > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--top.vfz-hero-container-vertical-align--top > div.z-dynamic-content.z-dynamic-content--hidden-portrait.section",
          "#tv-apps > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--top.vfz-hero-container-vertical-align--top > div.grid-row.align-items-start.row--equal-height.section"
        ]
      }
    }
  ],
  "sections": [
    {
      "id": "hero",
      "name": "Page hero with photo background and calls to action",
      "selector": [
        "#main-content > div.hero-container:has(> .bg-primary h1.vfz-title__element)"
      ],
      "style": null,
      "blocks": [
        "hero-banner"
      ],
      "defaultContent": []
    },
    {
      "id": "breadcrumb",
      "name": "Breadcrumb trail",
      "selector": [
        "#main-content > div.hero-container:has(div.breadcrumb-v2)"
      ],
      "style": null,
      "blocks": [
        "breadcrumb"
      ],
      "defaultContent": []
    },
    {
      "id": "feature-intro",
      "name": "Intro media columns with icon features",
      "selector": [
        "#main-content > div.hero-container:has(div.vfz-hero-container__content > div.grid-row.flex-column-reverse.align-items-center + div.grid-row.justify-content-start)"
      ],
      "style": null,
      "blocks": [
        "columns-media",
        "cards-contact"
      ],
      "defaultContent": []
    },
    {
      "id": "media-intro",
      "name": "Section intro with icon list and image columns",
      "selector": [
        "#main-content > div.hero-container:has(div.vfz-hero-container__content > div.grid-row.justify-content-center + div.grid-row.flex-column-reverse.align-items-center)"
      ],
      "style": null,
      "blocks": [
        "columns-media"
      ],
      "defaultContent": [
        "div.vfz-title.title",
        "div.text.parbase"
      ]
    },
    {
      "id": "boost-and-speedtest",
      "name": "Wifi boost card and speed test panel",
      "selector": [
        "#main-content > div.hero-container:has(div.vfz-hero-container__content > div.grid-row > .row > div > div.grid-row > .row > div > div.grouping > div.vfz-grouping.bg-primary.vfz-grouping--background-image)"
      ],
      "style": null,
      "blocks": [
        "columns-media",
        "availability-check"
      ],
      "defaultContent": [
        "div.vfz-title.title",
        "div.text.parbase"
      ]
    },
    {
      "id": "icon-features",
      "name": "Section intro with icon feature rows",
      "selector": [
        "#main-content > div.hero-container:has(div.vfz-hero-container__content > div.grid-row:not(.flex-column-reverse):not(.justify-content-start) > .row > div.col-md-4 > div.grid-row > .row > div.col-2 div.image.parbase)"
      ],
      "style": null,
      "blocks": [
        "cards-contact"
      ],
      "defaultContent": [
        "div.vfz-title.title",
        "div.text.parbase",
        "div.button.submit"
      ]
    },
    {
      "id": "feature-promo",
      "name": "Feature promo with two calls to action",
      "selector": [
        "#main-content > div.hero-container:not(:has(h1)):has(div.inline-wrapper div.button.submit + div.button.submit)"
      ],
      "style": null,
      "blocks": [
        "hero-banner"
      ],
      "defaultContent": []
    },
    {
      "id": "media-columns-1",
      "name": "Media and text columns (1st)",
      "selector": [
        "#main-content > div.hero-container:has(> section > div.container > div.grid-row > .row > div.col-lg-6 + div.col-lg-6):has(div.vfz-grouping.bg-light):not(:has(div.inline-wrapper))"
      ],
      "style": null,
      "blocks": [
        "columns-media"
      ],
      "defaultContent": []
    },
    {
      "id": "media-columns-2",
      "name": "Media and text columns (2nd)",
      "selector": [
        "#main-content > div.hero-container:has(> section > div.container > div.grid-row > .row > div.col-lg-6 + div.col-lg-6):has(div.vfz-grouping.bg-light):not(:has(div.inline-wrapper)) ~ div.hero-container:has(> section > div.container > div.grid-row > .row > div.col-lg-6 + div.col-lg-6):has(div.vfz-grouping.bg-light):not(:has(div.inline-wrapper))"
      ],
      "style": null,
      "blocks": [
        "columns-media"
      ],
      "defaultContent": []
    },
    {
      "id": "media-columns-3",
      "name": "Media and text columns (3rd)",
      "selector": [
        "#main-content > div.hero-container:has(> section > div.container > div.grid-row > .row > div.col-lg-6 + div.col-lg-6):has(div.vfz-grouping.bg-light):not(:has(div.inline-wrapper)) ~ div.hero-container:has(> section > div.container > div.grid-row > .row > div.col-lg-6 + div.col-lg-6):has(div.vfz-grouping.bg-light):not(:has(div.inline-wrapper)) ~ div.hero-container:has(> section > div.container > div.grid-row > .row > div.col-lg-6 + div.col-lg-6):has(div.vfz-grouping.bg-light):not(:has(div.inline-wrapper))"
      ],
      "style": null,
      "blocks": [
        "columns-media"
      ],
      "defaultContent": []
    },
    {
      "id": "video",
      "name": "Video",
      "selector": [
        "#main-content > div.hero-container:has(figure.vfz-video):not(:has(div.vfz-title))"
      ],
      "style": null,
      "blocks": [
        "embed-video"
      ],
      "defaultContent": []
    },
    {
      "id": "how-to-watch",
      "name": "How-to steps teaser cards",
      "selector": [
        "#main-content > div.hero-container:has(div.vfz-hero-container__content > div.grid-row.row--equal-height > .row > div > div.grouping > div.vfz-grouping.bg-light > div.vfz-grouping__footer div.vfz-title)"
      ],
      "style": null,
      "blocks": [
        "cards-teaser"
      ],
      "defaultContent": [
        "div.vfz-title.title"
      ]
    },
    {
      "id": "priority-gift",
      "name": "Priority gift promo on photo background",
      "selector": [
        "#main-content > div.hero-container:has(> section.bg-primary div.vfz-hero-container__content > div.grid-row.align-items-end)"
      ],
      "style": null,
      "blocks": [],
      "defaultContent": [
        "div.vfz-title.title",
        "div.text.parbase",
        "div.button.submit"
      ]
    },
    {
      "id": "pricing",
      "name": "Subscription pricing cards",
      "selector": [
        "#main-content > div.hero-container:has(div.z-dynamic-content--hidden-portrait)"
      ],
      "style": null,
      "blocks": [
        "cards-pricing"
      ],
      "defaultContent": [
        "div.vfz-title.title"
      ]
    },
    {
      "id": "deal",
      "name": "Boxed orange deal promo",
      "selector": [
        "#main-content > div.hero-container:has(> section > div.container > div.experiencefragment div.vfz-grouping.bg-primary)"
      ],
      "style": null,
      "blocks": [
        "hero-banner"
      ],
      "defaultContent": []
    },
    {
      "id": "faq",
      "name": "Frequently asked questions",
      "selector": [
        "#main-content > div:has(div.faq)"
      ],
      "style": null,
      "blocks": [
        "accordion-faq"
      ],
      "defaultContent": [
        "div.vfz-title.title"
      ]
    },
    {
      "id": "smart-help",
      "name": "Smart help icon links",
      "selector": [
        "#main-content > div.hero-container:has(div.vfz-hero-container__content > div.grid-row.justify-content-center > .row > div > div.grid-row.align-items-center div.image.parbase a.img__link)"
      ],
      "style": null,
      "blocks": [
        "cards-icon"
      ],
      "defaultContent": [
        "div.vfz-title.title"
      ]
    },
    {
      "id": "tv-apps",
      "name": "Streaming app pricing cards",
      "selector": [
        "#main-content > div.hero-container:has(> section.bg-light div.experiencefragment)"
      ],
      "style": "light-grey",
      "blocks": [
        "cards-pricing"
      ],
      "defaultContent": [
        "div.vfz-title.title"
      ]
    },
    {
      "id": "contact",
      "name": "Contact options",
      "selector": [
        "#main-content > div:has(section.bg-ziggo-gradient)"
      ],
      "style": "brand-gradient",
      "blocks": [
        "cards-contact"
      ],
      "defaultContent": [
        "div.vfz-title.title",
        "div.text.parbase.text-white"
      ]
    }
  ],
  "pageCleanup": {
    "https://www.ziggo.nl/internet/smartwifi": [
      "div.onetrust-pc-dark-filter.ot-fade-in",
      "#onetrust-banner-sdk",
      "aside.dimelo-form.closed",
      "#onetrust-style",
      "#onetrust-consent-sdk"
    ],
    "https://www.ziggo.nl/televisie/extra-zenders-streamingdiensten/videoland": [
      "aside.dimelo-form.closed",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "section.vfz-modal.vfz-modal--bullet-list"
    ],
    "https://www.ziggo.nl/wifigarantie": [
      "aside.dimelo-form.closed",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "section.vfz-modal.vfz-modal--bullet-list",
      "div.modal.section"
    ]
  }
};

const parsers = {
  'hero-banner': heroBannerParser,
  'breadcrumb': breadcrumbParser,
  'columns-media': columnsMediaParser,
  'cards-contact': cardsContactParser,
  'availability-check': availabilityCheckParser,
  'accordion-faq': accordionFaqParser,
  'cards-icon': cardsIconParser,
  'embed-video': embedVideoParser,
  'cards-teaser': cardsTeaserParser,
  'cards-pricing': cardsPricingParser,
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
