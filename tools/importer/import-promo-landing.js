/* eslint-disable */
/* global WebImporter */

import columnsQuestionParser from './parsers/columns-question.js';
import heroBannerParser from './parsers/hero-banner.js';
import cardsIconParser from './parsers/cards-icon.js';
import cardsTeaserParser from './parsers/cards-teaser.js';
import cardsPricingParser from './parsers/cards-pricing.js';
import carouselShowcaseParser from './parsers/carousel-showcase.js';
import breadcrumbParser from './parsers/breadcrumb.js';
import columnsMediaParser from './parsers/columns-media.js';
import accordionFaqParser from './parsers/accordion-faq.js';
import ziggoCleanupTransformer from './transformers/ziggo-cleanup.js';
import ziggoDmImagesTransformer from './transformers/ziggo-dm-images.js';
import ziggoPageCorrectionsTransformer from './transformers/ziggo-page-corrections.js';
import ziggoSectionsTransformer from './transformers/ziggo-sections.js';

const PAGE_TEMPLATE = {
  "name": "promo-landing",
  "urls": [
    "https://www.ziggo.nl/",
    "https://www.ziggo.nl/televisie/ziggo-sport"
  ],
  "description": "Marketing landing page with a hero banner, icon benefit row, teaser and pricing cards, and several promotional carousels",
  "blocks": [
    {
      "name": "columns-question",
      "instances": [
        "#main-content > div.user-identification-bar",
        "#main-content > div.hero-container:has(div.tagList div.vfz-tag-list)"
      ],
      "pageInstances": {
        "https://www.ziggo.nl/": [
          "#main-content > div.user-identification-bar"
        ],
        "https://www.ziggo.nl/televisie/ziggo-sport": [
          "#main-content > div.user-identification-bar",
          "#main-content > div:nth-child(15)"
        ]
      }
    },
    {
      "name": "hero-banner",
      "instances": [
        "#main-content > div:has(.vfz-hero-container.bg-ziggo-gradient)",
        "#main-content > div.hero-container:has(> section.bg-primary h1.vfz-title__element)",
        "#main-content > div.hero-container:has(> section.bg-dark div.vfz-background-video-v2)",
        "#main-content > div.hero-container:has(div.inline-wrapper div.button.submit + div.button.submit)"
      ],
      "pageInstances": {
        "https://www.ziggo.nl/": [
          "#main-content > div:nth-child(2)",
          "#main-content > div:nth-child(9)"
        ],
        "https://www.ziggo.nl/televisie/ziggo-sport": [
          "#main-content > div:nth-child(2)",
          "#main-content > div:nth-child(5)",
          "#main-content > div:nth-child(6)"
        ]
      }
    },
    {
      "name": "cards-icon",
      "instances": [
        "#main-content > div:has(section.vfz-toptask)",
        "div.vfz-hero-container__content div.grid-row.justify-content-center:not(.align-items-center):has(> .row > div > div.grouping div.grid-row.align-items-center div.image.parbase img.svg)"
      ],
      "pageInstances": {
        "https://www.ziggo.nl/": [
          "#main-content > div:nth-child(3)",
          "#_content_ziggo_jcr_content_par_experiencefragment_1999322008 > div > div > div > div > div > div:nth-child(3) > section > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--center.vfz-hero-container-vertical-align--center > div:nth-child(1)"
        ]
      }
    },
    {
      "name": "cards-teaser",
      "instances": [
        "div.vfz-hero-container__content > div.carousel",
        "div.vfz-hero-container__content > div.grid-row:not(.align-items-end):has(> .row > div + div > div.card-v2)",
        "div.vfz-hero-container__content > div.grid-row.row--equal-height:has(> .row > div > div.grouping div.vfz-grouping__content-details > div.image.parbase + div.grouping)",
        "div.vfz-hero-container__content > div.grid-row:not(.justify-content-center):not(.row--equal-height):has(> .row > div > div.grouping > div.vfz-grouping.bg-light)"
      ],
      "pageInstances": {
        "https://www.ziggo.nl/": [
          "#main-content > div:nth-child(4) > section > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--top.vfz-hero-container-vertical-align--center > div.carousel.section"
        ],
        "https://www.ziggo.nl/televisie/ziggo-sport": [
          "#meer-sporten > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--center.vfz-hero-container-vertical-align--top.vfz-hero-container__content--no-padding-top.vfz-hero-container__content--no-padding-bottom > div:nth-child(2)",
          "#main-content > div:nth-child(11) > section > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--top.vfz-hero-container-vertical-align--top > div.grid-row.row--equal-height.section",
          "#interessant > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--top.vfz-hero-container-vertical-align--top.vfz-hero-container__content--no-padding-top > div.grid-row.row--equal-height.section"
        ]
      }
    },
    {
      "name": "cards-pricing",
      "instances": [
        "div.vfz-hero-container__content div.grid-row.align-items-end",
        "div.vfz-hero-container__content > div.grid-row.row--equal-height:has(> .row > div > div.grouping div.vfz-grouping__footer > div.divider)"
      ],
      "pageInstances": {
        "https://www.ziggo.nl/": [
          "#_content_ziggo_jcr_content_par_experiencefragment_1999322008 > div > div > div > div > div > div:nth-child(1) > section > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--center.vfz-hero-container-vertical-align--center > div.grid-row.align-items-end.section"
        ],
        "https://www.ziggo.nl/televisie/ziggo-sport": [
          "#sportpakketten > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--top.vfz-hero-container-vertical-align--top > div.grid-row.row--equal-height.section"
        ]
      }
    },
    {
      "name": "carousel-showcase",
      "instances": [
        "#main-content > div.carousel",
        "section.vfz-swimming-lane > div.vfz-swimming-lane__lanes"
      ],
      "pageInstances": {
        "https://www.ziggo.nl/": [
          "#main-content > div:nth-child(7)",
          "#main-content > div.swimming-lane > section > div:nth-child(2)",
          "#main-content > div.swimming-lane > section > div:nth-child(3)",
          "#main-content > div:nth-child(10)"
        ]
      }
    },
    {
      "name": "breadcrumb",
      "instances": [
        "#main-content > div.hero-container:has(div.breadcrumb-v2)"
      ],
      "pageInstances": {
        "https://www.ziggo.nl/televisie/ziggo-sport": [
          "#main-content > div:nth-child(3)"
        ]
      }
    },
    {
      "name": "columns-media",
      "instances": [
        "#main-content > div.hero-container:has(div.z-dynamic-content):not(:has(div.inline-wrapper))",
        "#main-content > div.hero-container:has(> section > div.container > div.grouping div.grid-row div.image.parbase)"
      ],
      "pageInstances": {
        "https://www.ziggo.nl/televisie/ziggo-sport": [
          "#main-content > div:nth-child(7)",
          "#main-content > div:nth-child(8)",
          "#main-content > div:nth-child(10)"
        ]
      }
    },
    {
      "name": "accordion-faq",
      "instances": [
        "div.grid-row div.faq.section"
      ],
      "pageInstances": {
        "https://www.ziggo.nl/televisie/ziggo-sport": [
          "#FAQ > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--top.vfz-hero-container-vertical-align--top > div > div > div > div.faq.section"
        ]
      }
    }
  ],
  "sections": [
    {
      "id": "customer-question",
      "name": "Customer question bar",
      "selector": [
        "#main-content > div.user-identification-bar"
      ],
      "style": "dark",
      "blocks": [
        "columns-question"
      ],
      "defaultContent": []
    },
    {
      "id": "hero",
      "name": "Page hero with photo background",
      "selector": [
        "#main-content > div.hero-container:has(> section.bg-primary h1.vfz-title__element)"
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
      "id": "promo-gradient",
      "name": "Gradient promotional banner",
      "selector": [
        "#main-content > div:has(.vfz-hero-container.bg-ziggo-gradient)"
      ],
      "style": "brand-gradient",
      "blocks": [
        "hero-banner"
      ],
      "defaultContent": []
    },
    {
      "id": "quick-links",
      "name": "Quick-link icon tiles",
      "selector": [
        "#main-content > div:has(section.vfz-toptask)"
      ],
      "style": null,
      "blocks": [
        "cards-icon"
      ],
      "defaultContent": []
    },
    {
      "id": "why-ziggo",
      "name": "Benefits intro with teaser carousel",
      "selector": [
        "#main-content > div.hero-container:has(div.vfz-hero-container__content > div.carousel)"
      ],
      "style": null,
      "blocks": [
        "cards-teaser"
      ],
      "defaultContent": [
        "div.vfz-title.title",
        "div.text.parbase",
        "div.button.submit"
      ]
    },
    {
      "id": "section-intro",
      "name": "Section intro (heading and text only)",
      "selector": [
        "#main-content > div.hero-container:not(:has(h1, .bg-dark, .bg-ziggo-gradient, .card-v2, .vfz-toptask, .grouping, .image.parbase, .faq, .breadcrumb-v2, .tagList, .carousel))"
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
        "#main-content > div:has(div.grid-row.align-items-end)",
        "#main-content > div.hero-container:has(div.vfz-grouping__footer > div.divider)"
      ],
      "style": null,
      "blocks": [
        "cards-pricing",
        "cards-icon"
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
        "#main-content > div.hero-container:has(div.inline-wrapper div.button.submit + div.button.submit)"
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
        "#main-content > div.hero-container:has(div.z-dynamic-content):not(:has(div.inline-wrapper))"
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
        "#main-content > div.hero-container:has(div.z-dynamic-content):not(:has(div.inline-wrapper)) ~ div.hero-container:has(div.z-dynamic-content):not(:has(div.inline-wrapper))"
      ],
      "style": null,
      "blocks": [
        "columns-media"
      ],
      "defaultContent": []
    },
    {
      "id": "more-sports",
      "name": "Image tile grid",
      "selector": [
        "#main-content > div.hero-container:has(div.grid-row:not(.justify-content-center):not(.row--equal-height) > .row > div > div.grouping > div.vfz-grouping.bg-light)"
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
      "id": "media-columns-boxed",
      "name": "Boxed media and text columns",
      "selector": [
        "#main-content > div.hero-container:has(> section > div.container > div.grouping div.grid-row div.image.parbase)"
      ],
      "style": null,
      "blocks": [
        "columns-media"
      ],
      "defaultContent": []
    },
    {
      "id": "teaser-cards-grey",
      "name": "Grey teaser cards",
      "selector": [
        "#main-content > div.hero-container:has(div.vfz-grouping__content-details > div.image.parbase + div.grouping)"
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
      "id": "showcase-carousel",
      "name": "Showcase carousel",
      "selector": [
        "#main-content > div.carousel"
      ],
      "style": null,
      "blocks": [
        "carousel-showcase"
      ],
      "defaultContent": []
    },
    {
      "id": "swimming-lane",
      "name": "Auto-scrolling content lanes",
      "selector": [
        "#main-content > div.swimming-lane"
      ],
      "style": null,
      "blocks": [
        "carousel-showcase"
      ],
      "defaultContent": [
        "div.vfz-swimming-lane__controls"
      ]
    },
    {
      "id": "priority",
      "name": "Priority loyalty banner",
      "selector": [
        "#main-content > div.hero-container:has(> section.bg-dark)"
      ],
      "style": "dark",
      "blocks": [
        "hero-banner"
      ],
      "defaultContent": []
    },
    {
      "id": "perks-carousel",
      "name": "Perks carousel (2nd carousel)",
      "selector": [
        "#main-content > div.carousel ~ div.carousel"
      ],
      "style": null,
      "blocks": [
        "carousel-showcase"
      ],
      "defaultContent": []
    },
    {
      "id": "featured-light",
      "name": "Featured entertainment teasers",
      "selector": [
        "#main-content > div:has(section.bg-light)"
      ],
      "style": "light-grey",
      "blocks": [
        "cards-teaser"
      ],
      "defaultContent": [
        "div.vfz-title.title",
        "div.text.parbase",
        "div.button.submit"
      ]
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
      "id": "tag-list",
      "name": "Topic tag list",
      "selector": [
        "#main-content > div.hero-container:has(div.tagList div.vfz-tag-list)"
      ],
      "style": null,
      "blocks": [
        "columns-question"
      ],
      "defaultContent": []
    }
  ],
  "pageCleanup": {
    "https://www.ziggo.nl/": [
      "div.onetrust-pc-dark-filter.ot-fade-in",
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.grid-row.align-items-end > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > article:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > section:nth-child(2)",
      "div.grid-row.align-items-end > div:nth-child(1) > div:nth-child(2) > div:nth-child(1) > article:nth-child(1) > div:nth-child(2) > div:nth-child(1) > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > section:nth-child(2)",
      "section.vfz-modal.bg-white",
      "aside.dimelo-form.closed"
    ],
    "https://www.ziggo.nl/televisie/ziggo-sport": [
      "aside.dimelo-form.closed",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "#meer-sporten > div:nth-child(2) > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1)",
      "#meer-sporten > div:nth-child(2) > div:nth-child(2) > div:nth-child(1) > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1)",
      "#meer-sporten > div:nth-child(2) > div:nth-child(2) > div:nth-child(1) > div:nth-child(3) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1)",
      "div.modal.section"
    ]
  }
};

const parsers = {
  'columns-question': columnsQuestionParser,
  'hero-banner': heroBannerParser,
  'cards-icon': cardsIconParser,
  'cards-teaser': cardsTeaserParser,
  'cards-pricing': cardsPricingParser,
  'carousel-showcase': carouselShowcaseParser,
  'breadcrumb': breadcrumbParser,
  'columns-media': columnsMediaParser,
  'accordion-faq': accordionFaqParser,
};
// Late transformers change the DOM (section <hr> markers, shared fragments), so their beforeTransform
// runs after block discovery.
const sectionTransformers = [ziggoSectionsTransformer];
const fragmentTransformers = [];
const lateTransformers = [...sectionTransformers, ...fragmentTransformers];
// Page corrections ({sitename}-page-corrections.js, when it exists) run last.
const correctionTransformers = [ziggoPageCorrectionsTransformer];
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
