/* eslint-disable */
/* global WebImporter */

import columnsQuestionParser from './parsers/columns-question.js';
import heroBannerParser from './parsers/hero-banner.js';
import cardsTeaserParser from './parsers/cards-teaser.js';
import cardsPricingParser from './parsers/cards-pricing.js';
import cardsIconParser from './parsers/cards-icon.js';
import columnsMediaParser from './parsers/columns-media.js';
import cardsContactParser from './parsers/cards-contact.js';
import availabilityCheckParser from './parsers/availability-check.js';
import accordionFaqParser from './parsers/accordion-faq.js';
import embedVideoParser from './parsers/embed-video.js';
import ziggoCleanupTransformer from './transformers/ziggo-cleanup.js';
import ziggoDmImagesTransformer from './transformers/ziggo-dm-images.js';
import ziggoSectionsTransformer from './transformers/ziggo-sections.js';

const PAGE_TEMPLATE = {
  "name": "category-landing",
  "urls": [
    "https://www.ziggo.nl/aanbiedingen",
    "https://www.ziggo.nl/entertainment",
    "https://www.ziggo.nl/internet",
    "https://www.ziggo.nl/televisie"
  ],
  "description": "Product category overview with a hero banner, icon cards, repeated pricing-card sections, teasers, an optional FAQ and contact cards",
  "blocks": [
    {
      "name": "columns-question",
      "instances": [
        "#main-content > div.hero-container:has(> section.bg-dark)"
      ],
      "pageInstances": {
        "https://www.ziggo.nl/aanbiedingen": [
          "#main-content > div:nth-child(1)"
        ],
        "https://www.ziggo.nl/entertainment": [
          "#main-content > div:nth-child(1)"
        ],
        "https://www.ziggo.nl/internet": [
          "#main-content > div:nth-child(1)"
        ],
        "https://www.ziggo.nl/televisie": [
          "#main-content > div:nth-child(1)"
        ]
      }
    },
    {
      "name": "hero-banner",
      "instances": [
        "#main-content > div.hero-container:has(h1.vfz-title__element)",
        "#main-content > div.hero-container:has(> section.bg-primary div.vfz-grouping div.bullet-list)"
      ],
      "pageInstances": {
        "https://www.ziggo.nl/aanbiedingen": [
          "#main-content > div:nth-child(2)",
          "#main-content > div:nth-child(4)"
        ],
        "https://www.ziggo.nl/entertainment": [
          "#main-content > div:nth-child(2)"
        ],
        "https://www.ziggo.nl/televisie": [
          "#main-content > div:nth-child(2)"
        ]
      }
    },
    {
      "name": "cards-teaser",
      "instances": [
        "#main-content > div.carousel:has(> section.vfz-carousel)",
        "div.vfz-hero-container__content > div.grid-row:not(.align-items-end):has(> .row > div + div > div.card-v2)"
      ],
      "pageInstances": {
        "https://www.ziggo.nl/aanbiedingen": [
          "#deal > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--top.vfz-hero-container-vertical-align--top > div.grid-row.row--equal-height.section"
        ],
        "https://www.ziggo.nl/entertainment": [
          "#tvstreaming > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--top.vfz-hero-container-vertical-align--top > div:nth-child(2)",
          "#ziggosport > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--top.vfz-hero-container-vertical-align--top > div:nth-child(2)",
          "#priority > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--top.vfz-hero-container-vertical-align--top > div:nth-child(2)",
          "#gids > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--top.vfz-hero-container-vertical-align--top > div:nth-child(2)"
        ],
        "https://www.ziggo.nl/internet": [
          "#main-content > div.carousel"
        ],
        "https://www.ziggo.nl/televisie": [
          "#aanbod > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--top.vfz-hero-container-vertical-align--top.vfz-hero-container__content--no-padding-top > div.grid-row.justify-content-center.row--equal-height.section",
          "#aanbod > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--top.vfz-hero-container-vertical-align--top.vfz-hero-container__content--no-padding-top > div:nth-child(4)",
          "#nodig > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--top.vfz-hero-container-vertical-align--top > div.grid-row.row--equal-height.section",
          "#interessant > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--top.vfz-hero-container-vertical-align--top.vfz-hero-container__content--no-padding-top > div.grid-row.row--equal-height.section"
        ]
      }
    },
    {
      "name": "cards-pricing",
      "instances": [
        "div.vfz-hero-container__content div.grid-row.align-items-end"
      ],
      "pageInstances": {
        "https://www.ziggo.nl/aanbiedingen": [
          "#main-content > div:nth-child(5) > div > div > div > div > div:nth-child(1) > section > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--center.vfz-hero-container-vertical-align--center > div.grid-row.align-items-end.section"
        ],
        "https://www.ziggo.nl/internet": [
          "#aanbod > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--bottom.vfz-hero-container-vertical-align--center > div.grid-row.row--equal-height.align-items-end.section"
        ],
        "https://www.ziggo.nl/televisie": [
          "#pakketten > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--top.vfz-hero-container-vertical-align--top > div:nth-child(2) > div > div > div.grid-row.align-items-end.section"
        ]
      }
    },
    {
      "name": "cards-icon",
      "instances": [
        "#main-content > div.hero-container:has(section.vfz-toptask)",
        "div.vfz-hero-container__content div.grid-row.justify-content-center:not(.align-items-center):has(> .row > div > div.grouping div.grid-row.align-items-center div.image.parbase img.svg)",
        "div.vfz-hero-container__content > div.grid-row:not(.justify-content-center):has(> .row > div > div.grid-row > .row > div > div.grid-row div.image.parbase img.svg)"
      ],
      "pageInstances": {
        "https://www.ziggo.nl/aanbiedingen": [
          "#main-content > div:nth-child(5) > div > div > div > div > div:nth-child(3) > section > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--center.vfz-hero-container-vertical-align--center > div:nth-child(1)"
        ],
        "https://www.ziggo.nl/entertainment": [
          "#main-content > div:nth-child(3)"
        ],
        "https://www.ziggo.nl/internet": [
          "#main-content > div:nth-child(3)",
          "#main-content > div:nth-child(4) > section > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--.vfz-hero-container-vertical-align--top > div > div > div > div.grid-row.justify-content-center.section"
        ],
        "https://www.ziggo.nl/televisie": [
          "#main-content > div:nth-child(3)",
          "#functies > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--top.vfz-hero-container-vertical-align--top.vfz-hero-container__content--no-padding-top.vfz-hero-container__content--no-padding-left > div:nth-child(2)"
        ]
      }
    },
    {
      "name": "columns-media",
      "instances": [
        "#main-content > div.experiencefragment:has(div.vfz-card-v2__container--horizontal)",
        "#main-content > div.hero-container:has(> section > div.container > div.grid-row > .row > div + div > div.vfz-title + div.text.parbase)",
        "#main-content > div.hero-container:has(> section > div.container > div.grid-row > .row > div + div > div.image.parbase)",
        "#main-content > div.hero-container:has(> section > div.container > div.grid-row > .row > div + div > div.grouping)"
      ],
      "pageInstances": {
        "https://www.ziggo.nl/aanbiedingen": [
          "#main-content > div:nth-child(6)"
        ],
        "https://www.ziggo.nl/internet": [
          "#main-content > div:nth-child(9)",
          "#main-content > div:nth-child(10)",
          "#main-content > div:nth-child(11)"
        ],
        "https://www.ziggo.nl/televisie": [
          "#main-content > div:nth-child(5)",
          "#main-content > div:nth-child(7)",
          "#main-content > div:nth-child(8)",
          "#main-content > div:nth-child(9)"
        ]
      }
    },
    {
      "name": "cards-contact",
      "instances": [
        "section.bg-ziggo-gradient > div.container > div.grid-row.row--equal-height"
      ],
      "pageInstances": {
        "https://www.ziggo.nl/aanbiedingen": [
          "#main-content > div:nth-child(7) > div > div > div > div > div > section > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--top.vfz-hero-container-vertical-align--top > div.grid-row.row--equal-height.section"
        ],
        "https://www.ziggo.nl/internet": [
          "#main-content > div:nth-child(13) > div > div > div > div > div > section > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--top.vfz-hero-container-vertical-align--top > div.grid-row.row--equal-height.section"
        ]
      }
    },
    {
      "name": "availability-check",
      "instances": [
        "#main-content > div.hero-container:has(div.rfs-checker-v2)"
      ],
      "pageInstances": {
        "https://www.ziggo.nl/internet": [
          "#main-content > div:nth-child(8)"
        ]
      }
    },
    {
      "name": "accordion-faq",
      "instances": [
        "div.grid-row div.faq.section"
      ],
      "pageInstances": {
        "https://www.ziggo.nl/internet": [
          "#main-content > div:nth-child(12) > section > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--.vfz-hero-container-vertical-align--top > div > div > div > div.faq.section"
        ],
        "https://www.ziggo.nl/televisie": [
          "#vragen > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--top.vfz-hero-container-vertical-align--top > div > div > div > div.faq.section"
        ]
      }
    },
    {
      "name": "embed-video",
      "instances": [
        "div.vfz-hero-container__content > div.grid-row:has(figure.vfz-video)"
      ],
      "pageInstances": {
        "https://www.ziggo.nl/televisie": [
          "#nodig > div.container.vfz-hero-container__content.vfz-hero-container-vertical-align-desktop--top.vfz-hero-container-vertical-align--top > div:nth-child(2)"
        ]
      }
    }
  ],
  "sections": [
    {
      "id": "customer-question",
      "name": "Customer question bar",
      "selector": [
        "#main-content > div.hero-container:has(> section.bg-dark)"
      ],
      "style": "dark",
      "blocks": [
        "columns-question"
      ],
      "defaultContent": []
    },
    {
      "id": "hero",
      "name": "Page hero",
      "selector": [
        "#main-content > div.hero-container:has(h1.vfz-title__element)"
      ],
      "style": null,
      "blocks": [
        "hero-banner"
      ],
      "defaultContent": []
    },
    {
      "id": "anchor-nav",
      "name": "Anchor navigation tiles",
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
      "id": "intro-icons",
      "name": "Intro with icon benefits",
      "selector": [
        "#main-content > div.hero-container:has(div.grid-row.justify-content-center:not(.align-items-center) div.grouping div.image.parbase img.svg)"
      ],
      "style": null,
      "blocks": [
        "cards-icon"
      ],
      "defaultContent": [
        "div.text.parbase.text-primary",
        "div.text.parbase.text-black",
        "div.button.submit"
      ]
    },
    {
      "id": "section-intro",
      "name": "Section intro (heading and text only)",
      "selector": [
        "#main-content > div.hero-container:not(:has(h1, .bg-dark, .card-v2, .vfz-toptask, .grouping, .image.parbase, .faq, .rfs-checker-v2, .vfz-video))"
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
      "id": "carousel",
      "name": "Benefits carousel",
      "selector": [
        "#main-content > div.carousel"
      ],
      "style": null,
      "blocks": [
        "cards-teaser"
      ],
      "defaultContent": []
    },
    {
      "id": "teaser-cards-1",
      "name": "Teaser cards section (1st)",
      "selector": [
        "#main-content > div.hero-container:has(> section > div.container > div.grid-row > .row > div + div > div.card-v2)"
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
      "id": "teaser-cards-2",
      "name": "Teaser cards section (2nd)",
      "selector": [
        "#main-content > div.hero-container:has(> section > div.container > div.grid-row > .row > div + div > div.card-v2) ~ div.hero-container:has(> section > div.container > div.grid-row > .row > div + div > div.card-v2)"
      ],
      "style": null,
      "blocks": [
        "cards-teaser",
        "embed-video"
      ],
      "defaultContent": [
        "div.vfz-title.title",
        "div.text.parbase",
        "div.button.submit"
      ]
    },
    {
      "id": "teaser-cards-3",
      "name": "Teaser cards section (3rd)",
      "selector": [
        "#main-content > div.hero-container:has(> section > div.container > div.grid-row > .row > div + div > div.card-v2) ~ div.hero-container:has(> section > div.container > div.grid-row > .row > div + div > div.card-v2) ~ div.hero-container:has(> section > div.container > div.grid-row > .row > div + div > div.card-v2)"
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
      "id": "teaser-cards-4",
      "name": "Teaser cards section (4th)",
      "selector": [
        "#main-content > div.hero-container:has(> section > div.container > div.grid-row > .row > div + div > div.card-v2) ~ div.hero-container:has(> section > div.container > div.grid-row > .row > div + div > div.card-v2) ~ div.hero-container:has(> section > div.container > div.grid-row > .row > div + div > div.card-v2) ~ div.hero-container:has(> section > div.container > div.grid-row > .row > div + div > div.card-v2)"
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
      "id": "promo-banner",
      "name": "Promotional banner",
      "selector": [
        "#main-content > div.hero-container:has(> section.bg-primary div.vfz-grouping div.bullet-list)"
      ],
      "style": null,
      "blocks": [
        "hero-banner"
      ],
      "defaultContent": []
    },
    {
      "id": "pricing",
      "name": "Subscription pricing cards",
      "selector": [
        "#main-content > div:has(div.grid-row.align-items-end)"
      ],
      "style": null,
      "blocks": [
        "cards-pricing",
        "cards-icon"
      ],
      "defaultContent": [
        "div.vfz-title.title",
        "div.text.parbase",
        "div.button.submit",
        "div.link.section",
        "div.grouping.section div.text.parbase"
      ]
    },
    {
      "id": "availability-check",
      "name": "Address availability check",
      "selector": [
        "#main-content > div:has(div.rfs-checker-v2)"
      ],
      "style": null,
      "blocks": [
        "availability-check"
      ],
      "defaultContent": [
        "div.vfz-title.title"
      ]
    },
    {
      "id": "columns-media-1",
      "name": "Media and text columns (1st)",
      "selector": [
        "#main-content > div:has(> section > div.container > div.grid-row > .row > div + div > div.vfz-title + div.text.parbase, > section > div.container > div.grid-row > .row > div + div > div.image.parbase, > section > div.container > div.grid-row > .row > div + div > div.grouping, div.vfz-card-v2__container--horizontal)"
      ],
      "style": null,
      "blocks": [
        "columns-media"
      ],
      "defaultContent": []
    },
    {
      "id": "columns-media-2",
      "name": "Media and text columns (2nd)",
      "selector": [
        "#main-content > div:has(> section > div.container > div.grid-row > .row > div + div > div.vfz-title + div.text.parbase, > section > div.container > div.grid-row > .row > div + div > div.image.parbase, > section > div.container > div.grid-row > .row > div + div > div.grouping, div.vfz-card-v2__container--horizontal) ~ div:has(> section > div.container > div.grid-row > .row > div + div > div.vfz-title + div.text.parbase, > section > div.container > div.grid-row > .row > div + div > div.image.parbase, > section > div.container > div.grid-row > .row > div + div > div.grouping, div.vfz-card-v2__container--horizontal)"
      ],
      "style": null,
      "blocks": [
        "columns-media"
      ],
      "defaultContent": []
    },
    {
      "id": "columns-media-3",
      "name": "Media and text columns (3rd)",
      "selector": [
        "#main-content > div:has(> section > div.container > div.grid-row > .row > div + div > div.vfz-title + div.text.parbase, > section > div.container > div.grid-row > .row > div + div > div.image.parbase, > section > div.container > div.grid-row > .row > div + div > div.grouping, div.vfz-card-v2__container--horizontal) ~ div:has(> section > div.container > div.grid-row > .row > div + div > div.vfz-title + div.text.parbase, > section > div.container > div.grid-row > .row > div + div > div.image.parbase, > section > div.container > div.grid-row > .row > div + div > div.grouping, div.vfz-card-v2__container--horizontal) ~ div:has(> section > div.container > div.grid-row > .row > div + div > div.vfz-title + div.text.parbase, > section > div.container > div.grid-row > .row > div + div > div.image.parbase, > section > div.container > div.grid-row > .row > div + div > div.grouping, div.vfz-card-v2__container--horizontal)"
      ],
      "style": null,
      "blocks": [
        "columns-media"
      ],
      "defaultContent": []
    },
    {
      "id": "columns-media-4",
      "name": "Media and text columns (4th)",
      "selector": [
        "#main-content > div:has(> section > div.container > div.grid-row > .row > div + div > div.vfz-title + div.text.parbase, > section > div.container > div.grid-row > .row > div + div > div.image.parbase, > section > div.container > div.grid-row > .row > div + div > div.grouping, div.vfz-card-v2__container--horizontal) ~ div:has(> section > div.container > div.grid-row > .row > div + div > div.vfz-title + div.text.parbase, > section > div.container > div.grid-row > .row > div + div > div.image.parbase, > section > div.container > div.grid-row > .row > div + div > div.grouping, div.vfz-card-v2__container--horizontal) ~ div:has(> section > div.container > div.grid-row > .row > div + div > div.vfz-title + div.text.parbase, > section > div.container > div.grid-row > .row > div + div > div.image.parbase, > section > div.container > div.grid-row > .row > div + div > div.grouping, div.vfz-card-v2__container--horizontal) ~ div:has(> section > div.container > div.grid-row > .row > div + div > div.vfz-title + div.text.parbase, > section > div.container > div.grid-row > .row > div + div > div.image.parbase, > section > div.container > div.grid-row > .row > div + div > div.grouping, div.vfz-card-v2__container--horizontal)"
      ],
      "style": null,
      "blocks": [
        "columns-media"
      ],
      "defaultContent": []
    },
    {
      "id": "feature-icons",
      "name": "Feature icon grid",
      "selector": [
        "#main-content > div.experiencefragment:has(div.vfz-hero-container__content > div.grid-row:not(.justify-content-center) > .row > div > div.grid-row > .row > div > div.grid-row div.image.parbase img.svg)"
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
    "https://www.ziggo.nl/aanbiedingen": [
      "aside.dimelo-form.closed",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "section.vfz-modal.vfz-modal--bullet-list",
      "div.grid-row.align-items-end > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > article:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > section:nth-child(2)",
      "div.grid-row.align-items-end > div:nth-child(1) > div:nth-child(2) > div:nth-child(1) > article:nth-child(1) > div:nth-child(2) > div:nth-child(1) > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > section:nth-child(2)",
      "section.vfz-modal.bg-white",
      "div.modal.section",
      "section.vfz-modal.vfz-modal--call-us-now"
    ],
    "https://www.ziggo.nl/entertainment": [
      "#onetrust-style",
      "#onetrust-consent-sdk"
    ],
    "https://www.ziggo.nl/internet": [
      "aside.dimelo-form.closed",
      "div.onetrust-pc-dark-filter.ot-fade-in",
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "#aanbod > div:nth-child(2) > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > article:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > section:nth-child(2)",
      "#aanbod > div:nth-child(2) > div:nth-child(2) > div:nth-child(1) > div:nth-child(2) > div:nth-child(1) > article:nth-child(1) > div:nth-child(2) > div:nth-child(1) > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > section:nth-child(2)",
      "#aanbod > div:nth-child(2) > div:nth-child(2) > div:nth-child(1) > div:nth-child(3) > div:nth-child(1) > article:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > section:nth-child(2)",
      "section.vfz-modal.bg-white",
      "#accordion-item-Welke-apparatuur-krijg-ik-van-Ziggo\\?-body > div:nth-child(3) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(2) > div:nth-child(1)",
      "#accordion-item-Welke-apparatuur-krijg-ik-van-Ziggo\\?-body > div:nth-child(3) > div:nth-child(1) > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > div:nth-child(2) > div:nth-child(1)",
      "#accordion-item-Welke-apparatuur-krijg-ik-van-Ziggo\\?-body > div:nth-child(3) > div:nth-child(1) > div:nth-child(3) > div:nth-child(1) > div:nth-child(1) > div:nth-child(2) > div:nth-child(1)",
      "div.modal.section",
      "section.vfz-modal.vfz-modal--call-us-now"
    ],
    "https://www.ziggo.nl/televisie": [
      "aside.dimelo-form.closed",
      "div.onetrust-pc-dark-filter.ot-fade-in",
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "#main-content > div:nth-child(7) > section:nth-child(1) > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(3)",
      "#main-content > div:nth-child(8) > section:nth-child(1) > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > div:nth-child(2) > div:nth-child(3)",
      "#main-content > div:nth-child(9) > section:nth-child(1) > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(3)",
      "#functies > div:nth-child(2) > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(2)",
      "#functies > div:nth-child(2) > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(2) > div:nth-child(2)",
      "#functies > div:nth-child(2) > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(3) > div:nth-child(2)",
      "#functies > div:nth-child(2) > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4) > div:nth-child(2)",
      "#functies > div:nth-child(2) > div:nth-child(2) > div:nth-child(1) > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(2)",
      "#functies > div:nth-child(2) > div:nth-child(2) > div:nth-child(1) > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > div:nth-child(2) > div:nth-child(2)",
      "#functies > div:nth-child(2) > div:nth-child(2) > div:nth-child(1) > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > div:nth-child(3) > div:nth-child(2)",
      "div.modal.section",
      "div.grid-row.align-items-end > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(3) > div:nth-child(1) > section:nth-child(2)",
      "div.grid-row.align-items-end > div:nth-child(1) > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(3) > div:nth-child(1) > section:nth-child(2)",
      "section.vfz-modal.bg-white",
      "section.vfz-modal.vfz-modal--call-us-now"
    ]
  }
};

const parsers = {
  'columns-question': columnsQuestionParser,
  'hero-banner': heroBannerParser,
  'cards-teaser': cardsTeaserParser,
  'cards-pricing': cardsPricingParser,
  'cards-icon': cardsIconParser,
  'columns-media': columnsMediaParser,
  'cards-contact': cardsContactParser,
  'availability-check': availabilityCheckParser,
  'accordion-faq': accordionFaqParser,
  'embed-video': embedVideoParser,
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
