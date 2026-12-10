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

  // tools/importer/import-bundle-configurator.js
  var import_bundle_configurator_exports = {};
  __export(import_bundle_configurator_exports, {
    default: () => import_bundle_configurator_default
  });

  // tools/importer/parsers/hero-banner.js
  function ctaParagraph(document, src, link) {
    const cls = [...src && src.classList || []];
    const p = document.createElement("p");
    let wrap = null;
    if (cls.some((c) => /^btn-(primary|dark)$/.test(c))) wrap = document.createElement("strong");
    else if (cls.some((c) => /^btn-(secondary|outline(-[a-z]+)?)$/.test(c))) wrap = document.createElement("em");
    if (wrap) {
      wrap.append(link);
      p.append(wrap);
    } else {
      p.append(link);
    }
    return p;
  }
  function sizeScene7(url, wid = 1484) {
    if (!url || !/scene7\.com\/is\/image\//.test(url) || /[?&]wid=/.test(url)) return url;
    return `${url}${url.includes("?") ? "&" : "?"}wid=${wid}`;
  }
  var clean = (t) => (t || "").replace(/\s+/g, " ").trim();
  function isMobileDuplicate(node, root) {
    return !!node.closest(".z-dynamic-content--hidden-landscape") && !!root.querySelector(".z-dynamic-content--hidden-portrait");
  }
  function headingFromText(document, p) {
    const span = p.querySelector('[class*="vfz-heading__h"]');
    if (!span || clean(span.textContent) !== clean(p.textContent)) return null;
    const m = span.className.match(/vfz-heading__h([1-6])(?![-\w])/);
    if (!m) return null;
    const h = document.createElement(`h${m[1]}`);
    h.textContent = clean(p.textContent);
    return h;
  }
  function findVideoUrl(element) {
    const candidates = [...element.querySelectorAll('video[src], video source[src], [data-video-url], [data-src$=".mp4"]')].map((n) => n.getAttribute("src") || n.getAttribute("data-video-url") || n.getAttribute("data-src") || "");
    return candidates.find((u) => u && !/^(blob|data):/.test(u)) || "";
  }
  function bestSrc(img) {
    const set = img.getAttribute("data-srcset") || img.getAttribute("srcset") || "";
    const entries = set.split(/,\s*(?=https?:|\/)/).map((s) => s.trim().split(/\s+/)).filter((p) => p[0]);
    if (entries.length) {
      const sized = entries.map(([u, w]) => ({ u, w: parseInt(w, 10) || 0 })).sort((a, b) => a.w - b.w);
      const pick = sized.filter((e) => e.w <= 1484).pop() || sized[sized.length - 1];
      return pick.u;
    }
    return img.getAttribute("data-src") || img.getAttribute("src") || "";
  }
  function makeImg(document, src, alt) {
    const img = document.createElement("img");
    img.src = sizeScene7(src);
    img.alt = alt || "";
    return img;
  }
  function makeLink(document, a) {
    const link = document.createElement("a");
    link.href = a.getAttribute("href") || "";
    const title = a.querySelector(".btn-title");
    link.textContent = clean(title ? title.textContent : a.textContent);
    return ctaParagraph(document, a, link);
  }
  function parse(element, { document }) {
    const section = element.querySelector(":scope > section, :scope > header") || element;
    let media = null;
    const bgImg = element.querySelector(".vfz-hero-container__image-wrapper img");
    const largeBg = section.getAttribute("data-vbi-large-background-url");
    const styleMatch = (section.getAttribute("style") || "").match(/background-image:\s*url\((['"]?)(.*?)\1\)/i);
    const styleBg = styleMatch ? styleMatch[2] : "";
    const samePath = (a, b) => a.split("?")[0] === b.split("?")[0];
    if (largeBg) {
      const bgUrl = styleBg && samePath(styleBg, largeBg) ? styleBg : largeBg;
      media = makeImg(document, bgUrl, bgImg ? bgImg.getAttribute("alt") : "");
    } else if (bgImg) {
      media = makeImg(document, bestSrc(bgImg), bgImg.getAttribute("alt"));
    }
    let isPromo = false;
    const isBadge = (img) => img.classList.contains("svg") || /\/is\/content\/|[?&]fmt=svg/.test(img.getAttribute("src") || "");
    const contentImg = [...element.querySelectorAll(".vfz-hero-container__content .image.parbase img, .vfz-hero-container__content .progressive-image img")].find((img) => !isBadge(img));
    const promoLayout = !!element.querySelector(".vfz-hero-container__content .image.parbase .progressive-image") || !!element.querySelector(":scope > section.bg-primary .vfz-grouping .bullet-list");
    if (contentImg) {
      media = makeImg(document, bestSrc(contentImg), contentImg.getAttribute("alt"));
      isPromo = true;
    } else if (promoLayout) {
      isPromo = true;
    }
    const isFullBackground = section.getAttribute("data-vbi-background-type") === "video" || !!element.querySelector(":scope > section > .vfz-hero-container__background-video--hidden .vfz-background-video-v2, :scope > section > .vfz-hero-container__background-video .vfz-background-video-v2");
    if (isFullBackground) {
      const videoUrl = findVideoUrl(element);
      if (videoUrl) {
        const a = document.createElement("a");
        a.href = videoUrl;
        a.textContent = videoUrl;
        media = a;
      }
    }
    const content = [];
    const contentRoot = element.querySelector(".vfz-hero-container__content") || element;
    contentRoot.querySelectorAll(".image.parbase img, .vfz-title__element, .bullet-list ul, .text.parbase > div, .button a[href]").forEach((node) => {
      if (isMobileDuplicate(node, contentRoot)) return;
      if (node.matches("img")) {
        if (isBadge(node)) content.push(makeImg(document, node.getAttribute("src"), node.getAttribute("alt")));
      } else if (node.matches("a")) {
        content.push(makeLink(document, node));
      } else if (node.matches("ul")) {
        const ul = document.createElement("ul");
        node.querySelectorAll("li").forEach((li) => {
          const t = clean(li.textContent);
          if (!t) return;
          const item = document.createElement("li");
          item.textContent = t;
          ul.append(item);
        });
        if (ul.children.length) content.push(ul);
      } else if (node.matches(".vfz-title__element")) {
        const t = clean(node.textContent);
        if (!t) return;
        const tag = /^h[1-6]$/i.test(node.tagName) ? node.tagName.toLowerCase() : "p";
        const el = document.createElement(tag);
        el.textContent = t;
        content.push(el);
      } else {
        node.querySelectorAll("p, h2, h3, h4, ul, ol").forEach((child) => {
          if (!clean(child.textContent)) return;
          const h = child.matches("p") ? headingFromText(document, child) : null;
          content.push(h || child);
        });
      }
    });
    const isBoxed = isPromo && !section.matches(".bg-primary") && !!element.querySelector(".experiencefragment .vfz-grouping.bg-primary");
    const cells = [[media || ""], [content.length ? content : ""]];
    let name = "hero-banner";
    if (isFullBackground) name = "hero-banner (full-background)";
    else if (isBoxed) name = "hero-banner (promo, boxed)";
    else if (isPromo) name = "hero-banner (promo)";
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/availability-check.js
  var clean2 = (t) => (t || "").replace(/\s+/g, " ").trim();
  function fieldType(input) {
    if (!input) return "text";
    const type = (input.getAttribute("type") || "text").toLowerCase();
    if (["checkbox", "email", "tel", "number"].includes(type)) return type;
    const mode = (input.getAttribute("inputmode") || "").toLowerCase();
    if (mode === "numeric" || /\[0-9\]/.test(input.getAttribute("pattern") || "")) return "number";
    if (mode === "email") return "email";
    if (mode === "tel") return "tel";
    return "text";
  }
  function parse2(element, { document, params }) {
    const cells = [];
    const userId = element.querySelector(".z-user-identification");
    const checker = userId && userId.querySelector("form") || element.querySelector(".z-checker, .rfs-checker-v2") || element;
    const hasForm = !!checker.querySelector("form");
    const intro = [];
    element.querySelectorAll(".vfz-title__element, .vfz-title h1, .vfz-title h2, .vfz-title h3, .text.parbase p, .z-checker__text p").forEach((node) => {
      if (node.parentElement.closest(".vfz-title__element")) return;
      if (node.closest("form")) return;
      const t = clean2(node.textContent);
      if (!t) return;
      const tag = /^h[1-6]$/i.test(node.tagName) ? node.tagName.toLowerCase() : "p";
      const el = document.createElement(tag);
      el.textContent = t;
      intro.push(el);
    });
    if (intro.length) cells.push(hasForm ? [intro, ""] : [intro]);
    const fieldLabels = userId ? checker.querySelectorAll("label.vfz-input__label, label.vfz-checkbox") : checker.querySelectorAll("form label");
    fieldLabels.forEach((label) => {
      const text = clean2(userId && label.querySelector(".vfz-checkbox__label") ? label.querySelector(".vfz-checkbox__label").textContent : label.textContent);
      if (!text) return;
      const id = label.getAttribute("for");
      const input = id && checker.querySelector(`[id="${id}"]`) || label.parentElement.querySelector("input, select, textarea");
      cells.push([text, fieldType(input)]);
    });
    const buttons = [];
    const buttonSel = "form button, form a[href], .z-checker__button a[href]" + (hasForm ? "" : ", .link a.vfz-link[href], .button a[href]");
    (userId ? checker.querySelectorAll('button[type="submit"], a.btn[href]') : checker.querySelectorAll(buttonSel)).forEach((btn) => {
      if (/display:\s*none/i.test(btn.getAttribute("style") || "")) return;
      const text = clean2((btn.querySelector(".btn-title") || btn).textContent);
      if (!text || buttons.some((b) => b.textContent === text)) return;
      const a = document.createElement("a");
      let href = btn.getAttribute("href");
      if (!href) {
        href = params && params.originalURL || "#";
      }
      a.href = href;
      a.textContent = text;
      buttons.push(a);
    });
    if (buttons.length) {
      const p = document.createElement("p");
      buttons.forEach((a, i) => {
        if (i) p.append(" ");
        p.append(a);
      });
      cells.push(hasForm ? [p, ""] : [p]);
    }
    const name = userId ? "availability-check (blue-shadow)" : "availability-check";
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
    const tabs = [...element.querySelectorAll("nav.vfz-category-links a[href]")];
    if (tabs.length) {
      const ul = document.createElement("ul");
      tabs.forEach((src) => {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.href = src.getAttribute("href");
        a.textContent = clean2(src.textContent);
        li.append(a);
        ul.append(li);
      });
      element.before(ul);
    }
    element.replaceWith(block);
  }

  // tools/importer/parsers/accordion-faq.js
  function ctaParagraph2(document, src, link) {
    const cls = [...src && src.classList || []];
    const p = document.createElement("p");
    let wrap = null;
    if (cls.some((c) => /^btn-(primary|dark)$/.test(c))) wrap = document.createElement("strong");
    else if (cls.some((c) => /^btn-(secondary|outline(-[a-z]+)?)$/.test(c))) wrap = document.createElement("em");
    if (wrap) {
      wrap.append(link);
      p.append(wrap);
    } else {
      p.append(link);
    }
    return p;
  }
  function sizeScene72(url, wid = 1484) {
    if (!url || !/scene7\.com\/is\/image\//.test(url) || /[?&]wid=/.test(url)) return url;
    return `${url}${url.includes("?") ? "&" : "?"}wid=${wid}`;
  }
  var clean3 = (t) => (t || "").replace(/\s+/g, " ").trim();
  function cleanRich(document, node, tag) {
    const out = document.createElement(tag || node.tagName.toLowerCase());
    out.innerHTML = node.innerHTML.replace(/(<br\s*\/?>)\s*(<\/(b|strong|i|em|span)>)/gi, "$2$1");
    out.querySelectorAll("[class], [style], [id]").forEach((n) => {
      n.removeAttribute("class");
      n.removeAttribute("style");
      n.removeAttribute("id");
    });
    out.querySelectorAll("span").forEach((s) => s.replaceWith(...s.childNodes));
    while (out.lastChild && (out.lastChild.nodeName === "BR" || out.lastChild.nodeType === 3 && !out.lastChild.textContent.trim())) {
      out.lastChild.remove();
    }
    return out;
  }
  function bestSrc2(img) {
    const set = img.getAttribute("data-srcset") || img.getAttribute("srcset") || "";
    const entries = set.split(/,\s*(?=https?:|\/)/).map((s) => s.trim().split(/\s+/)).filter((p) => p[0]);
    if (entries.length) {
      const sized = entries.map(([u, w]) => ({ u, w: parseInt(w, 10) || 0 })).sort((a, b) => a.w - b.w);
      return (sized.filter((e) => e.w <= 1128).pop() || sized[sized.length - 1]).u;
    }
    return img.getAttribute("data-src") || img.getAttribute("src") || "";
  }
  function sideCard(document, box) {
    const out = [];
    box.querySelectorAll(".image.parbase img, .vfz-title__element, .text.parbase p, .btn-wrap a[href]").forEach((node) => {
      if (node.matches("img")) {
        const img = document.createElement("img");
        img.src = sizeScene72(bestSrc2(node));
        img.alt = node.getAttribute("alt") || "";
        out.push(img);
      } else if (node.matches("a")) {
        const a = document.createElement("a");
        a.href = node.getAttribute("href");
        a.textContent = clean3((node.querySelector(".btn-title") || node).textContent);
        if (a.textContent) out.push(ctaParagraph2(document, node, a));
      } else if (node.matches(".vfz-title__element")) {
        const t = clean3(node.textContent);
        if (!t) return;
        const h = document.createElement(/^h[1-6]$/i.test(node.tagName) ? node.tagName.toLowerCase() : "h3");
        h.textContent = t;
        out.push(h);
      } else if (clean3(node.textContent)) {
        out.push(cleanRich(document, node));
      }
    });
    return out;
  }
  function parse3(element, { document }) {
    const cells = [];
    const card = [...element.querySelectorAll(".vfz-grouping.bg-primary")].find((g) => !g.closest(".faq.section") && g.querySelector(".vfz-title__element") && g.querySelector(".btn-wrap a[href]"));
    element.querySelectorAll(".vfz-title__element").forEach((t) => {
      if (t.closest(".faq.section") || card && card.contains(t) || !clean3(t.textContent)) return;
      const h = document.createElement(/^h[1-6]$/i.test(t.tagName) ? t.tagName.toLowerCase() : "h2");
      h.textContent = clean3(t.textContent);
      cells.push([h]);
    });
    element.querySelectorAll(".vfz-accordion-item").forEach((item) => {
      if (item.parentElement.closest(".vfz-accordion-item")) return;
      const titleEl = item.querySelector(".vfz-accordion-item__title") || item.querySelector(".vfz-accordion-item__header");
      const question = clean3(titleEl ? titleEl.textContent : "");
      const body = item.querySelector(".vfz-accordion-item__body") || item;
      const answer = [];
      const answerSel = '.text.parbase p, .text.parbase ul, .text.parbase ol, .text.parbase table, .vfz-title__element, .btn-wrap a[href], .image.parbase img, .text.parbase [data-test="text"] > div';
      body.querySelectorAll(answerSel).forEach((node) => {
        if (node.matches("div")) {
          if (node.querySelector("p, ul, ol, table, div") || !clean3(node.textContent)) return;
          answer.push(cleanRich(document, node, "p"));
          return;
        }
        if (node.matches("a")) {
          const a = document.createElement("a");
          a.href = node.getAttribute("href");
          a.textContent = clean3((node.querySelector(".btn-title") || node).textContent);
          answer.push(ctaParagraph2(document, node, a));
        } else if (node.matches("img")) {
          const img = document.createElement("img");
          img.src = sizeScene72(node.getAttribute("data-src") || node.getAttribute("src") || "");
          img.alt = node.getAttribute("alt") || "";
          answer.push(img);
        } else if (node.matches(".vfz-title__element")) {
          const t = clean3(node.textContent);
          if (!t) return;
          const h = document.createElement(/^h[1-6]$/i.test(node.tagName) ? node.tagName.toLowerCase() : "p");
          h.textContent = t;
          answer.push(h);
        } else {
          if (node.parentElement.closest(".text.parbase ul, .text.parbase ol, .text.parbase table")) return;
          if (!clean3(node.textContent)) return;
          answer.push(cleanRich(document, node));
        }
      });
      if (!question && !answer.length) return;
      cells.push([question, answer.length ? answer : ""]);
    });
    let name = "accordion-faq";
    if (card) {
      const content = sideCard(document, card);
      if (content.length) {
        cells.push([content]);
        name = "accordion-faq (side-card)";
      }
    }
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/bundle-configurator.js
  var WIDTH = 3;
  var clean4 = (t) => (t || "").replace(/ /g, " ").replace(/\s+/g, " ").trim();
  function sizeScene73(url, wid = 1484) {
    if (!url || !/scene7\.com\/is\/image\//.test(url) || /[?&]wid=/.test(url)) return url;
    return `${url}${url.includes("?") ? "&" : "?"}wid=${wid}`;
  }
  function bestSrc3(img) {
    const set = img.getAttribute("data-srcset") || img.getAttribute("srcset") || "";
    const entries = set.split(/,\s*(?=https?:|\/)/).map((s) => s.trim().split(/\s+/)).filter((p) => p[0]);
    if (entries.length) {
      const sized = entries.map(([u, w]) => ({ u, w: parseInt(w, 10) || 0 })).sort((a, b) => a.w - b.w);
      return (sized.filter((e) => e.w <= 1484).pop() || sized[sized.length - 1]).u;
    }
    const src = img.getAttribute("data-src") || img.getAttribute("src") || "";
    return src.replace(".transform/w20/", ".transform/w1484/").replace(/([?&])wid=20(&|$)/, (m, a, b) => b ? a : "");
  }
  function makeImg2(document, src, alt) {
    if (!src) return null;
    const img = document.createElement("img");
    img.src = sizeScene73(src);
    img.alt = alt || "";
    return img;
  }
  function imgFrom(document, el) {
    return el ? makeImg2(document, bestSrc3(el), el.getAttribute("alt")) : null;
  }
  function bgImage(document, el) {
    const m = (el && el.getAttribute("style") || "").match(/url\((['"]?)(.*?)\1\)/i);
    return m ? makeImg2(document, m[2].replace(/&amp;/g, "&"), "") : null;
  }
  function para(document, text, wrap) {
    const t = clean4(text);
    if (!t) return null;
    const p = document.createElement("p");
    if (wrap) {
      const w = document.createElement(wrap);
      w.textContent = t;
      p.append(w);
    } else {
      p.textContent = t;
    }
    return p;
  }
  function heading(document, tag, text) {
    const t = clean4(text);
    if (!t) return null;
    const h = document.createElement(tag);
    h.textContent = t;
    return h;
  }
  function list(document, items) {
    const ul = document.createElement("ul");
    items.map(clean4).filter(Boolean).forEach((t) => {
      const li = document.createElement("li");
      li.textContent = t;
      ul.append(li);
    });
    return ul.children.length ? ul : null;
  }
  var compact = (arr) => arr.filter(Boolean);
  function row(...cells) {
    const r = cells.map((c) => Array.isArray(c) ? c.length ? c : "" : c || "");
    while (r.length < WIDTH) r.push("");
    return r;
  }
  function productCard(document, card) {
    const image = imgFrom(document, card.querySelector("img.z-product-card__image--desktop") || card.querySelector("img.z-product-card__image"));
    const label = card.querySelector(".z-product-card__promo-label .vfz-ribbon-label__text");
    const details = compact([
      label && para(document, label.textContent, "em"),
      heading(document, "h3", (card.querySelector(".z-product-card__title") || {}).textContent),
      list(document, [...card.querySelectorAll(".z-product-card__usp-title")].map((n) => n.textContent))
    ]);
    const note = [];
    card.querySelectorAll(".z-product-card__promo-ribbon, .z-product-card__benefit-text-ribbon").forEach((r) => {
      const main = r.querySelector(".vfz-ribbon-label__text");
      const extra = r.querySelector(".vfz-ribbon-label__additional-text");
      const p = para(document, main && main.textContent, "strong");
      if (p && extra && clean4(extra.textContent)) p.append(` ${clean4(extra.textContent)}`);
      if (p) note.push(p);
    });
    return row(image, details, note);
  }
  function contractCard(document, card) {
    const image = bgImage(document, card.querySelector(".z-contract-promo-card-group-card__images"));
    const details = compact([
      heading(document, "h3", (card.querySelector(".z-contract-promo-card-group-card__title") || {}).textContent),
      para(document, (card.querySelector(".z-contract-promo-card-group-card__label-text") || {}).textContent),
      para(document, (card.querySelector(".z-contract-promo-card-group-card__description") || {}).textContent)
    ]);
    return row(image, details);
  }
  function hardwareCard(document, card) {
    const image = imgFrom(document, card.querySelector("img.z-hardware-card-group__card-image, img"));
    const details = compact([
      heading(document, "h3", (card.querySelector(".z-hardware-card-group__card-title") || {}).textContent),
      ...[...card.querySelectorAll(".z-hardware-card-group__card-description p")].map((p) => para(document, p.textContent))
    ]);
    return row(image, details);
  }
  function teaserCard(document, card) {
    const image = imgFrom(document, card.querySelector("img.vfz-card-v2__image--large") || card.querySelector(".vfz-card-v2__media-container img"));
    const details = compact([
      heading(document, "h3", (card.querySelector(".vfz-card-v2__title .vfz-title__element, .vfz-card-v2__title h3") || {}).textContent),
      ...[...card.querySelectorAll(".vfz-card-v2__subtitle p, .vfz-card-v2__body .text p")].map((p) => para(document, p.textContent))
    ]);
    return row(image, details);
  }
  function campaign(document, node) {
    const out = [];
    const img = node.querySelector(".z-product-campaign__product-image img");
    if (img) out.push(imgFrom(document, img));
    out.push(para(document, (node.querySelector(".z-product-campaign__product-body h3") || {}).textContent, "strong"));
    node.querySelectorAll(".z-product-campaign__product-description p").forEach((p) => out.push(para(document, p.textContent)));
    const select = node.querySelector("select");
    if (select) {
      const lbl = node.querySelector(".vfz-select__label");
      if (lbl) out.push(para(document, lbl.textContent));
      out.push(list(document, [...select.options].filter((o) => o.value !== "deselect").map((o) => o.textContent)));
    }
    out.push(para(document, (node.querySelector(".z-product-campaign__campaign-heading") || {}).textContent, "strong"));
    out.push(para(document, (node.querySelector(".z-product-campaign__campaign-subtitle") || {}).textContent));
    const usps = [...node.querySelectorAll(".z-product-campaign__usps li, .z-product-campaign__usp")].map((n) => n.textContent);
    if (usps.length) out.push(list(document, usps));
    return compact(out);
  }
  function vodafoneBenefits(document, node) {
    const out = [];
    const q = node.querySelector(".z-vodafone-benefits__option-group-title .vfz-title__element, .z-vodafone-benefits__option-group-title h3");
    if (q) out.push(para(document, q.textContent, "strong"));
    out.push(list(document, [...node.querySelectorAll(".vfz-radio__label")].map((l) => l.textContent)));
    node.querySelectorAll(".z-vodafone-benefits__info p").forEach((p) => {
      const out2 = document.createElement("p");
      p.childNodes.forEach((n) => {
        if (n.nodeType === 3) out2.append(n.textContent.replace(/\s+/g, " "));
        else if (n.nodeType === 1 && /^(B|STRONG)$/.test(n.tagName)) {
          const s = document.createElement("strong");
          s.textContent = clean4(n.textContent);
          out2.append(s);
        } else if (n.nodeType === 1 && n.tagName === "BR") out2.append(document.createElement("br"));
        else if (n.nodeType === 1) out2.append(n.textContent);
      });
      if (clean4(out2.textContent)) out.push(out2);
    });
    return compact(out);
  }
  var OPTION_SEL = ".z-product-card, .z-contract-promo-card-group-card, .z-hardware-card-group__card, article.vfz-card-v2";
  var EXTRA_SEL = ".z-product-campaign, .z-vodafone-benefits";
  function parseStep(document, step) {
    const rows = [];
    const content = step.querySelector(".z-bundle-builder-progress-step__content") || step;
    const h = content.querySelector("h2");
    if (!h || !clean4(h.textContent)) return rows;
    const header = [heading(document, "h2", h.textContent)];
    content.querySelectorAll(".text.parbase p, p.z-vodafone-benefits__description + p").forEach((p) => {
      if (p.closest(`${OPTION_SEL}, .z-product-campaign, .z-vodafone-benefits__option-group, .z-vodafone-benefits__main-content`)) return;
      const n = para(document, p.textContent);
      if (n && !header.some((x) => x && x.textContent === n.textContent)) header.push(n);
    });
    rows.push(row(compact(header)));
    content.querySelectorAll(`${OPTION_SEL}, ${EXTRA_SEL}`).forEach((node) => {
      if (node.closest(".vfz-ab-test-hidden")) return;
      if (node.matches(".z-product-card")) rows.push(productCard(document, node));
      else if (node.matches(".z-contract-promo-card-group-card")) rows.push(contractCard(document, node));
      else if (node.matches(".z-hardware-card-group__card")) rows.push(hardwareCard(document, node));
      else if (node.matches("article.vfz-card-v2")) rows.push(teaserCard(document, node));
      else if (node.matches(".z-product-campaign")) {
        const c = campaign(document, node);
        if (c.length) rows.push(row(c));
      } else if (node.matches(".z-vodafone-benefits")) {
        const c = vodafoneBenefits(document, node);
        if (c.length) rows.push(row(c));
      }
    });
    return rows;
  }
  function parse4(element, { document, params }) {
    const cells = [];
    const stepsRoot = element.querySelector(".z-bundle-builder__steps") || element;
    const faqSteps = [...stepsRoot.querySelectorAll(".z-bundle-builder-progress-step__content")].filter((c) => c.querySelector(":scope > .faq.section"));
    let anchor = element;
    faqSteps.forEach((faq) => {
      anchor.after(faq);
      anchor = faq;
    });
    [...stepsRoot.querySelectorAll(":scope > .z-bundle-builder-progress-step__wrapper")].forEach((step) => {
      if (!clean4(step.textContent) && !step.querySelector("img")) return;
      cells.push(...parseStep(document, step));
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "bundle-configurator", cells });
    element.replaceWith(block);
    faqSteps.forEach((faq) => {
      if (faq.isConnected) parse3(faq, { document, params });
    });
  }

  // tools/importer/parsers/cards-icon.js
  function sizeScene74(url, wid = 1484) {
    if (!url || !/scene7\.com\/is\/image\//.test(url) || /[?&]wid=/.test(url)) return url;
    return `${url}${url.includes("?") ? "&" : "?"}wid=${wid}`;
  }
  var clean5 = (t) => (t || "").replace(/\s+/g, " ").trim();
  function iconName(span) {
    if (!span) return "";
    const cls = [...span.classList].find((c) => /^icon-[a-z0-9]/.test(c));
    return cls ? cls.replace(/^icon-/, "") : "";
  }
  function makeImg3(document, src) {
    const img = document.createElement("img");
    img.src = keepSvgImage(sizeScene74(src.getAttribute("data-src") || src.getAttribute("src") || ""));
    img.alt = src.getAttribute("alt") || "";
    return img;
  }
  var keepSvgImage = (url) => /\.svg$/i.test(url || "") ? `${url}?fmt=svg` : url;
  function parse5(element, { document }) {
    const cells = [];
    let name = "cards-icon";
    const tiles = [...element.querySelectorAll(".vfz-tile")];
    if (tiles.length) {
      tiles.forEach((tile) => {
        const srcLink = tile.querySelector("a[href]");
        const icon = iconName(tile.querySelector(".vfz-tile__icon"));
        const title = clean5((tile.querySelector(".vfz-tile__title-text") || {}).textContent);
        const text = clean5((tile.querySelector("span.vfz-tile__text") || {}).textContent);
        const label = [];
        if (title) {
          const p = document.createElement("p");
          if (srcLink) {
            const a = document.createElement("a");
            a.href = srcLink.getAttribute("href");
            a.textContent = title;
            p.append(a);
          } else {
            p.textContent = title;
          }
          label.push(p);
        }
        if (text && text !== title) {
          const p = document.createElement("p");
          p.textContent = text;
          label.push(p);
        }
        if (!icon && !label.length) return;
        cells.push([icon ? `:${icon}:` : "", label.length ? label : ""]);
      });
    } else {
      const imgs = [...element.querySelectorAll(".image.parbase img, img.svg")].filter((img, i, arr) => arr.indexOf(img) === i);
      let hasText = false;
      let hasParagraphs = false;
      imgs.forEach((img) => {
        let unit = img;
        while (unit.parentElement && unit.parentElement !== element && unit.parentElement.querySelectorAll(".image.parbase img, img.svg").length === 1) {
          unit = unit.parentElement;
        }
        const label = [];
        const titleEl = unit.querySelector(".vfz-title .vfz-title__element");
        if (titleEl && clean5(titleEl.textContent)) {
          const h = document.createElement(/^h[1-6]$/i.test(titleEl.tagName) ? titleEl.tagName.toLowerCase() : "h3");
          h.textContent = clean5(titleEl.textContent);
          label.push(h);
        }
        unit.querySelectorAll(".text.parbase p, .text.parbase li").forEach((p) => {
          if (!clean5(p.textContent)) return;
          const out = document.createElement("p");
          out.innerHTML = p.innerHTML.replace(/(<br\s*\/?>)\s*(<\/(b|strong)>)/gi, "$2$1");
          out.querySelectorAll("[style], [class]").forEach((n) => {
            n.removeAttribute("style");
            n.removeAttribute("class");
          });
          label.push(out);
        });
        if (titleEl && label.length) {
          unit.querySelectorAll(".btn-wrap a[href]").forEach((src) => {
            const t = clean5((src.querySelector(".btn-title") || src).textContent);
            if (!t) return;
            const p = document.createElement("p");
            const a = document.createElement("a");
            a.href = src.getAttribute("href");
            a.textContent = t;
            p.append(a);
            label.push(p);
          });
        }
        const links = [...unit.querySelectorAll("a[href]")].filter((a) => clean5(a.textContent));
        if (label.length) {
          hasText = true;
          if (label.some((p) => clean5(p.textContent) !== clean5([...p.querySelectorAll("a")].map((a) => a.textContent).join("")))) {
            hasParagraphs = true;
          }
        } else if (links.length) {
          const p = document.createElement("p");
          const a = document.createElement("a");
          a.href = links[0].getAttribute("href");
          a.textContent = clean5((links[0].querySelector(".btn-title") || links[0]).textContent);
          p.append(a);
          label.push(p);
          hasText = true;
        } else if (clean5(img.getAttribute("alt"))) {
          const p = document.createElement("p");
          p.textContent = clean5(img.getAttribute("alt"));
          label.push(p);
        }
        cells.push([makeImg3(document, img), label.length ? label : ""]);
      });
      if (imgs.length) {
        if (hasParagraphs) name = "cards-icon (light)";
        else if (hasText) name = "cards-icon";
        else name = "cards-icon (icons-only)";
      }
    }
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
    element.replaceWith(block);
  }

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
      safeQueryAll(element, "ul.vfz-step-plan__list").forEach((list2) => {
        const items = [...list2.children].filter((li) => li.tagName === "LI");
        items.forEach((li) => {
          while (li.firstChild) list2.parentNode.insertBefore(li.firstChild, list2);
        });
        list2.remove();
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
    const list2 = Array.isArray(selectors) ? selectors : [selectors];
    for (let i = 0; i < list2.length; i += 1) {
      const sel = list2[i];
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

  // tools/importer/import-bundle-configurator.js
  var PAGE_TEMPLATE = {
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
  var parsers = {
    "hero-banner": parse,
    "availability-check": parse2,
    "bundle-configurator": parse4,
    "accordion-faq": parse3,
    "cards-icon": parse5
  };
  var sectionTransformers = [transform3];
  var fragmentTransformers = [];
  var lateTransformers = [...sectionTransformers, ...fragmentTransformers];
  var correctionTransformers = [];
  var transformers = [transform, transform2, ...lateTransformers, ...correctionTransformers];
  var earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
  var CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));
  function executeTransformers(hookName, element, payload, list2 = transformers) {
    var _a, _b;
    const enhancedPayload = __spreadProps(__spreadValues({}, payload), { template: ((_b = (_a = payload.params) == null ? void 0 : _a.targets) == null ? void 0 : _b.template) || PAGE_TEMPLATE });
    list2.forEach((fn) => {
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
  var import_bundle_configurator_default = {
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
  return __toCommonJS(import_bundle_configurator_exports);
})();
