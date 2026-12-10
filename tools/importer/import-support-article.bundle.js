/* eslint-disable */
var CustomImportScript = (() => {
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // tools/importer/import-support-article.js
  var import_support_article_exports = {};
  __export(import_support_article_exports, {
    default: () => import_support_article_default
  });

  // tools/importer/transformers/ziggo-cleanup.js
  var CATALOG_RULES = [
    '[id*="onetrust"]',
    'body [class*="modal"]:not(nav *)'
  ];
  var CATALOG_CLEANUP_PAGES = [
    "https://www.ziggo.nl/aanbiedingen",
    "https://www.ziggo.nl/entertainment",
    "https://www.ziggo.nl/internet",
    "https://www.ziggo.nl/televisie"
  ];
  function normalizeUrl(url) {
    if (!url) return "";
    try {
      const u = new URL(url, "https://www.ziggo.nl");
      let path = u.pathname.replace(/\/index\.html$/, "").replace(/\.html$/, "");
      if (path.length > 1) path = path.replace(/\/+$/, "");
      return `${u.hostname.replace(/^www\./, "")}${path || "/"}`.toLowerCase();
    } catch (e) {
      return String(url).toLowerCase();
    }
  }
  function pathOf(url) {
    const n = normalizeUrl(url);
    const i = n.indexOf("/");
    return i >= 0 ? n.slice(i) : n;
  }
  function getPageUrl(document, payload) {
    const p = payload || {};
    return p.params && p.params.originalURL || p.url || p.originalURL || document && document.location && document.location.href || "";
  }
  function findMatchingUrl(pageUrl, urls) {
    if (!pageUrl || !urls || !urls.length) return null;
    const full = normalizeUrl(pageUrl);
    const exact = urls.find((u) => normalizeUrl(u) === full);
    if (exact) return exact;
    const path = pathOf(pageUrl);
    return urls.find((u) => pathOf(u) === path) || null;
  }
  function safeQueryAll(root, selector) {
    try {
      return Array.from(root.querySelectorAll(selector));
    } catch (e) {
      return [];
    }
  }
  function removeAll(root, selectors) {
    selectors.forEach((sel) => {
      safeQueryAll(root, sel).forEach((el) => el.remove());
    });
  }
  function transform(hookName, element, payload) {
    const document = payload && payload.document || element.ownerDocument;
    const template = payload && payload.template || {};
    if (hookName === "beforeTransform") {
      const pageUrl = getPageUrl(document, payload);
      safeQueryAll(element, "div.modal.section .vfz-modal__trigger .button").forEach((btn) => {
        const modal = btn.closest("div.modal.section");
        if (!modal || !modal.parentElement || !btn.querySelector("a.btn")) return;
        if (btn.closest("article.vfz-card-v2, .vfz-accordion-item")) return;
        const a = btn.querySelector("a.btn");
        if (!/winkel/i.test(a.textContent)) return;
        a.setAttribute("href", "https://www.ziggo.nl/klantenservice/contact/winkels");
        modal.parentElement.append(btn);
      });
      const pageCleanup = template.pageCleanup || {};
      const cleanupKey = findMatchingUrl(pageUrl, Object.keys(pageCleanup));
      if (cleanupKey) {
        (pageCleanup[cleanupKey] || []).forEach((selector) => {
          const matches = safeQueryAll(element, selector);
          if (matches.length === 1) matches[0].remove();
        });
      }
      safeQueryAll(element, "section.vfz-ab-test-hidden").forEach((el) => el.remove());
      const words = (t) => new Set((t || "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").split(" ").filter((w) => w.length > 2));
      const desktopCopies = safeQueryAll(element, ".z-dynamic-content--hidden-portrait");
      safeQueryAll(element, ".z-dynamic-content--hidden-landscape").forEach((mobile) => {
        const scope = mobile.closest(".hero-container, section") || element;
        const own = words(mobile.textContent);
        const imgs = mobile.querySelectorAll("img").length;
        const twin = desktopCopies.find((desktop) => desktop !== mobile && scope.contains(desktop) && !desktop.contains(mobile) && !mobile.contains(desktop) && desktop.querySelectorAll("img").length >= imgs && [...own].every((w) => words(desktop.textContent).has(w)));
        if (twin) mobile.remove();
      });
      safeQueryAll(element, ".btn-title--large").forEach((el) => el.remove());
      safeQueryAll(element, 'a[href="#start-pre-chat"][data-test]').forEach((a) => {
        const label = (a.getAttribute("data-test") || "").trim();
        const title = a.querySelector(".btn-title");
        if (!label) return;
        if (title) title.textContent = label;
        else a.textContent = label;
      });
      safeQueryAll(element, "img").forEach((img) => {
        const src = img.getAttribute("src") || "";
        const set = img.getAttribute("srcset") || img.getAttribute("data-srcset") || "";
        const isDamPreview = /\.transform\/w20\//.test(src);
        const isPreview = /[?&]wid=20(&|$)/.test(src) || isDamPreview;
        if (src && !src.startsWith("data:") && !isPreview) return;
        let best = "";
        const entries = set.split(/,\s*(?=https?:|\/)/).map((s) => s.trim().split(/\s+/)).filter((p) => p[0]);
        if (entries.length) {
          const sized = entries.map(([u, w]) => ({ u, w: parseInt(w, 10) || 0 })).sort((a, b) => a.w - b.w);
          best = (sized.filter((e) => e.w <= 1484).pop() || sized[sized.length - 1]).u;
        }
        best = best || img.getAttribute("data-src") || "";
        if (!best && isDamPreview) best = src.replace(".transform/w20/", ".transform/w1484/");
        if (!best && isPreview) best = src.replace(/([?&])wid=20(&|$)/, "$1wid=1484$2");
        if (best) img.setAttribute("src", best);
      });
      if (!findMatchingUrl(pageUrl, CATALOG_CLEANUP_PAGES)) {
        const main = element.querySelector("main");
        CATALOG_RULES.forEach((rule) => {
          safeQueryAll(element, rule).forEach((el) => {
            if (!el.isConnected) return;
            if (main && (main === el || main.contains(el) || el.contains(main))) return;
            el.remove();
          });
        });
      }
    }
    if (hookName === "afterTransform") {
      removeAll(element, [
        "#vfz-app > header",
        "body > header",
        "footer.page-footer"
      ]);
      removeAll(element, [
        "section.vfz-interactions-wrapper",
        "#vfzmodal",
        "a.vfz-skip-to-content-link",
        // Header search/apps items that can survive header removal (rendered "Zoeken" list)
        ".vfz-navbar-applications",
        ".vfz-navbar-applications-container",
        "li.vfz-navbar-applications__item",
        ".vfz-navigation-search--chat-eligible",
        // Runtime-injected widgets and tracking pixels (feedback survey, chat button, beacons)
        "#surveyContent",
        ".mopinion-survey-content",
        '[id^="surveyMask"]',
        '[id^="batBeacon"]',
        "#ClickTaleDiv",
        '[id^="dimelo_chat"]',
        "aside.dimelo-form",
        // Step plan (install wizard) chrome: progress header and loading placeholder
        "div.vfz-step-plan > header",
        "li.vfz-step-plan--loading",
        'img[src*="bat.bing.com"]',
        'img[src*="lantern.roeye.com"]',
        'img[src*="facebook.com/tr"]',
        'img[src*="doubleclick.net"]'
      ]);
      safeQueryAll(element, "ul.vfz-step-plan__list").forEach((list) => {
        const items = [...list.children].filter((li) => li.tagName === "LI");
        items.forEach((li) => {
          while (li.firstChild) list.parentNode.insertBefore(li.firstChild, list);
        });
        list.remove();
      });
      safeQueryAll(element, "ul, ol, p, picture").forEach((el) => {
        if (!el.closest("table") && !el.textContent.trim() && !el.querySelector("img, video, iframe")) el.remove();
      });
      safeQueryAll(element, "a.btn").forEach((a) => {
        if (a.closest("table")) return;
        const parent = a.parentElement;
        if (parent && ["STRONG", "EM"].includes(parent.tagName)) return;
        const primary = /\bbtn-primary\b/.test(a.className);
        const wrapper = element.ownerDocument.createElement(primary ? "strong" : "em");
        a.replaceWith(wrapper);
        wrapper.append(a);
      });
      safeQueryAll(element, "script, style, noscript, iframe, link").forEach((el) => {
        if (!el.closest("table")) el.remove();
      });
    }
  }

  // tools/importer/transformers/ziggo-dm-images.js
  var EMPTY_ALT_SENTINEL = "Image without alt text";
  function isDynamicMediaImageUrl(urlStr) {
    if (typeof urlStr !== "string") return false;
    if (!/^(https?:\/\/|\/\/)/i.test(urlStr)) return false;
    let u;
    try {
      u = new URL(urlStr, "https://x/");
    } catch (e) {
      return false;
    }
    if (u.pathname.startsWith("/is/image/")) return true;
    if (/^delivery-p\d+-e\d+\.adobeaemcloud\.com$/.test(u.hostname) && /^\/adobe\/assets\/urn:[^/]+\/(original\/)?as\/[^/]+$/.test(u.pathname) && !/\.(mp4|m4v|mov|webm|m3u8|mpd)$/i.test(u.pathname)) return true;
    return false;
  }
  function isScene7ContentUrl(urlStr) {
    if (typeof urlStr !== "string" || !/^(https?:\/\/|\/\/)/i.test(urlStr)) return false;
    try {
      return new URL(urlStr, "https://x/").pathname.startsWith("/is/content/");
    } catch (e) {
      return false;
    }
  }
  function onlyImageInLink(a, img) {
    if (a.textContent.trim()) return false;
    const media = a.querySelectorAll("img, video, iframe, svg");
    return media.length === 1 && media[0] === img;
  }
  function transform2(hookName, element, payload) {
    if (hookName !== "afterTransform") return;
    const doc = element.ownerDocument;
    [...element.querySelectorAll("img")].forEach((img) => {
      const src = img.getAttribute("src") || "";
      if (!isDynamicMediaImageUrl(src) && !isScene7ContentUrl(src)) return;
      if (img.closest("table") && /metadata/i.test(img.closest("table").textContent.slice(0, 40))) return;
      const alt = (img.getAttribute("alt") || "").trim();
      const holder = img.parentElement && img.parentElement.tagName === "PICTURE" ? img.parentElement : img;
      const link = img.closest("a");
      if (link) {
        if (!onlyImageInLink(link, img)) {
          console.warn(`[ziggo-dm-images] Dynamic Media image left as <img> (link has other content): ${src}`);
          return;
        }
        link.setAttribute("title", src);
        link.textContent = alt || EMPTY_ALT_SENTINEL;
        return;
      }
      const a = doc.createElement("a");
      a.setAttribute("href", src);
      if (alt) a.setAttribute("title", alt);
      a.textContent = src;
      holder.replaceWith(a);
    });
  }

  // tools/importer/transformers/ziggo-sections.js
  var MARKER_ATTR = "data-excat-section-id";
  var FIRST_ATTR = "data-excat-section-first";
  function resolveElement(root, selectors) {
    const list = Array.isArray(selectors) ? selectors : [selectors];
    for (let i = 0; i < list.length; i += 1) {
      const sel = list[i];
      if (!sel) continue;
      try {
        const el = root.querySelector(sel);
        if (el) return el;
      } catch (e) {
      }
    }
    return null;
  }
  function transform3(hookName, element, payload) {
    const document = payload && payload.document || element.ownerDocument;
    const template = payload && payload.template || {};
    const sections = template.sections || [];
    if (!sections.length || sections.length < 2 && !sections[0].style) return;
    if (hookName === "beforeTransform") {
      const seen = /* @__PURE__ */ new Set();
      const resolved = [];
      sections.forEach((section) => {
        const el = resolveElement(element, section.selector);
        if (!el || seen.has(el)) return;
        seen.add(el);
        resolved.push({ section, el });
      });
      if (!resolved.length) return;
      resolved.sort((a, b) => {
        if (a.el === b.el) return 0;
        return a.el.compareDocumentPosition(b.el) & 4 ? -1 : 1;
      });
      for (let i = resolved.length - 1; i >= 0; i -= 1) {
        const { section, el } = resolved[i];
        const isFirst = i === 0;
        if (isFirst && !section.style) continue;
        const hr = document.createElement("hr");
        if (section.style) hr.setAttribute(MARKER_ATTR, section.id);
        if (isFirst) hr.setAttribute(FIRST_ATTR, "true");
        el.parentNode.insertBefore(hr, el);
      }
    }
    if (hookName === "afterTransform") {
      const styleById = {};
      sections.forEach((s) => {
        if (s.style) styleById[s.id] = s.style;
      });
      const markers = Array.from(element.querySelectorAll(`hr[${MARKER_ATTR}]`));
      for (let i = markers.length - 1; i >= 0; i -= 1) {
        const hr = markers[i];
        const id = hr.getAttribute(MARKER_ATTR);
        const style = styleById[id];
        if (style && hr.parentNode) {
          const meta = WebImporter.Blocks.createBlock(document, {
            name: "Section Metadata",
            cells: { style }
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

  // tools/importer/import-support-article.js
  var PAGE_TEMPLATE = {
    "name": "support-article",
    "urls": [
      "https://www.ziggo.nl/klantenservice/installeren/tv-aansluiten"
    ],
    "description": "Interactive step-by-step help guide (install wizard); imports its first step as default content",
    "blocks": [],
    "sections": [
      {
        "id": "step-plan",
        "name": "Step plan (first step)",
        "selector": [
          "#main-content div.vfz-step-plan > section"
        ],
        "style": "step-plan",
        "blocks": [],
        "defaultContent": [
          "#main-content div.vfz-step-plan > section"
        ]
      }
    ],
    "pageCleanup": {
      "https://www.ziggo.nl/klantenservice/installeren/tv-aansluiten": [
        "#onetrust-style",
        "#onetrust-consent-sdk"
      ]
    }
  };
  var parsers = {};
  var sectionTransformers = [transform3];
  var fragmentTransformers = [];
  var lateTransformers = [...sectionTransformers, ...fragmentTransformers];
  var correctionTransformers = [];
  var transformers = [transform, transform2, ...lateTransformers, ...correctionTransformers];
  var earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
  var CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));
  function executeTransformers(hookName, element, payload, list = transformers) {
    var _a, _b;
    const enhancedPayload = __spreadProps(__spreadValues({}, payload), { template: ((_b = (_a = payload.params) == null ? void 0 : _a.targets) == null ? void 0 : _b.template) || PAGE_TEMPLATE });
    list.forEach((fn) => {
      try {
        fn(hookName, element, enhancedPayload);
      } catch (e) {
        console.error(`Transformer failed at ${hookName}:`, e);
      }
    });
  }
  function findBlocksOnPage(document, template, url) {
    const pageBlocks = [];
    const pageKey = (u) => {
      try {
        const { origin, pathname } = new URL(u);
        return `${origin}${pathname.replace(/\/$/, "")}`;
      } catch (e) {
        return u;
      }
    };
    const key = pageKey(url);
    const claim = (blockDef, selector) => {
      let matches = [];
      try {
        matches = document.querySelectorAll(selector);
      } catch (e) {
        return;
      }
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
  function markPageTargets(payload) {
    const { document, params } = payload;
    executeTransformers("beforeTransform", document.body, payload, earlyTransformers);
    const blocks = findBlocksOnPage(document, PAGE_TEMPLATE, params.originalURL).map(({ name, selector, element }, i) => {
      element.setAttribute("data-excat-block", String(i));
      return { name, selector };
    });
    const sections = (PAGE_TEMPLATE.sections || []).map((section, i) => {
      const target = (section.selector || []).map((s) => {
        try {
          return document.querySelector(s);
        } catch (e) {
          return null;
        }
      }).find(Boolean);
      if (!target) return section;
      target.setAttribute("data-excat-section", String(i));
      return __spreadProps(__spreadValues({}, section), { selector: [`[data-excat-section="${i}"]`] });
    });
    params.targets = { blocks, template: __spreadProps(__spreadValues({}, PAGE_TEMPLATE), { sections }) };
  }
  var import_support_article_default = {
    preprocess: (payload) => {
      if (CATALOG) markPageTargets(payload);
    },
    transform: (payload) => {
      const { document, url, params } = payload;
      const main = document.body;
      params.fragments = [];
      if (!params.targets) markPageTargets(payload);
      const pageBlocks = params.targets.blocks.map((block, i) => __spreadProps(__spreadValues({}, block), { element: document.querySelector(`[data-excat-block="${i}"]`) })).filter((block) => block.element);
      executeTransformers("beforeTransform", main, __spreadProps(__spreadValues({}, payload), { pageBlocks }), lateTransformers);
      pageBlocks.forEach((block) => {
        if (!main.contains(block.element)) return;
        const parser = parsers[block.name];
        if (!parser) return;
        try {
          parser(block.element, { document, url, params });
        } catch (e) {
          console.error(`Failed to parse ${block.name} (${block.selector}):`, e);
        }
      });
      executeTransformers("afterTransform", main, payload);
      main.appendChild(document.createElement("hr"));
      WebImporter.rules.createMetadata(main, document);
      WebImporter.rules.transformBackgroundImages(main, document);
      WebImporter.rules.adjustImageUrls(main, url, params.originalURL);
      params.fragments.forEach(({ element }) => {
        executeTransformers("afterTransform", element, payload, earlyTransformers);
        WebImporter.rules.transformBackgroundImages(element, document);
        WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
      });
      const rawPath = new URL(params.originalURL).pathname.replace(/\/$/, "").replace(/\.html?$/, "");
      const path = WebImporter.FileUtils.sanitizePath(rawPath === "" ? "/index" : rawPath);
      return [{
        element: main,
        path,
        report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) }
      }, ...params.fragments];
    }
  };
  return __toCommonJS(import_support_article_exports);
})();
