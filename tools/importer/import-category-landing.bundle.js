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

  // tools/importer/import-category-landing.js
  var import_category_landing_exports = {};
  __export(import_category_landing_exports, {
    default: () => import_category_landing_default
  });

  // tools/importer/parsers/columns-question.js
  function cleanLink(document, a) {
    const link = document.createElement("a");
    link.href = a.getAttribute("href") || "";
    const title = a.querySelector(".btn-title");
    link.textContent = (title ? title.textContent : a.textContent).replace(/\s+/g, " ").trim();
    return link;
  }
  function parse(element, { document }) {
    const cells = [];
    const question = [];
    element.querySelectorAll(".text.parbase p, .text.parbase h2, .text.parbase h3, p.z-user-identification-bar__text").forEach((p) => {
      if (!p.textContent.trim()) return;
      const el = document.createElement(p.tagName.toLowerCase());
      el.textContent = p.textContent.replace(/\s+/g, " ").trim();
      question.push(el);
    });
    const answers = [];
    element.querySelectorAll(".button a[href], a.btn[href]").forEach((a) => {
      if (answers.some((x) => x.src === a)) return;
      answers.push({ src: a, link: cleanLink(document, a) });
    });
    element.querySelectorAll(".z-user-identification-bar__action-buttons button").forEach((btn) => {
      const t = btn.textContent.replace(/\s+/g, " ").trim();
      if (!t) return;
      const link = document.createElement("a");
      link.href = "#";
      link.textContent = t;
      answers.push({ src: btn, link });
    });
    const answerCell = answers.map((x) => {
      const p = document.createElement("p");
      p.append(x.link);
      return p;
    });
    cells.push([question.length ? question : "", answerCell.length ? answerCell : ""]);
    const isDark = !!element.querySelector(".tagList .vfz-tag-list");
    const name = isDark ? "columns-question (dark)" : "columns-question";
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
    element.replaceWith(block);
  }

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
  function parse2(element, { document }) {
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

  // tools/importer/parsers/cards-teaser.js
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
  var clean2 = (t) => (t || "").replace(/ /g, " ").replace(/\s+/g, " ").trim();
  function bestSrc2(img) {
    const set = img.getAttribute("data-srcset") || img.getAttribute("srcset") || "";
    const entries = set.split(/,\s*(?=https?:|\/)/).map((s) => s.trim().split(/\s+/)).filter((p) => p[0]);
    if (entries.length) {
      const sized = entries.map(([u, w]) => ({ u, w: parseInt(w, 10) || 0 })).sort((a, b) => a.w - b.w);
      const pick = sized.filter((e) => e.w <= 1128).pop() || sized[sized.length - 1];
      return pick.u;
    }
    return img.getAttribute("data-src") || img.getAttribute("src") || "";
  }
  function buttonText(a) {
    const title = a.querySelector(".btn-title");
    return clean2(title ? title.textContent : a.textContent);
  }
  function isScrollingCarousel(element) {
    const carousel = element.matches("section.vfz-carousel") ? element : element.querySelector("section.vfz-carousel");
    if (!carousel) return false;
    if (carousel.querySelector(".vfz-carousel__navigation")) return true;
    const wrapper = carousel.querySelector(".vfz-carousel__wrapper");
    const m = (wrapper && wrapper.getAttribute("style") || "").match(/--slides-to-show:\s*(\d+)/);
    const slides = carousel.querySelectorAll("li.vfz-carousel__slide").length;
    return !m || slides > parseInt(m[1], 10);
  }
  function parseGroupingCards(document, element) {
    const units = [...element.querySelectorAll(":scope > .row > .cell-component")].filter((u) => u.querySelector(":scope > .grouping > .vfz-grouping"));
    const cards = [];
    units.forEach((unit) => {
      const box = unit.querySelector(":scope > .grouping > .vfz-grouping");
      let imageCell = "";
      const srcImg = unit.querySelector(".image.parbase img");
      if (srcImg) {
        const img = document.createElement("img");
        img.src = sizeScene72(bestSrc2(srcImg));
        img.alt = srcImg.getAttribute("alt") || "";
        imageCell = img;
      }
      const body = [];
      unit.querySelectorAll(".vfz-ribbon-label__text, .vfz-title__element, .text.parbase p, .text.parbase li, .btn-wrap a[href]").forEach((node) => {
        if (node.matches("a")) {
          const t2 = buttonText(node);
          if (!t2) return;
          const a = document.createElement("a");
          a.href = node.getAttribute("href");
          a.textContent = t2;
          body.push(ctaParagraph2(document, node, a));
          return;
        }
        const t = clean2(node.textContent);
        if (!t) return;
        if (node.matches(".vfz-title__element")) {
          const h = document.createElement(/^h[1-6]$/i.test(node.tagName) ? node.tagName.toLowerCase() : "h3");
          h.textContent = t;
          body.push(h);
          return;
        }
        if (node.matches(".text.parbase li p")) return;
        const p = document.createElement("p");
        if (node.querySelector("a[href]")) {
          node.childNodes.forEach((n) => {
            if (n.nodeType === 3) p.append(n.textContent.replace(/\u00a0/g, " "));
            else if (n.nodeType === 1 && n.matches("a[href]")) {
              const a = document.createElement("a");
              a.href = n.getAttribute("href");
              a.textContent = clean2(n.textContent);
              p.append(a);
            } else if (n.nodeType === 1 && n.tagName !== "BR") p.append(n.textContent);
          });
          p.normalize();
          p.childNodes.forEach((n) => {
            if (n.nodeType === 3) n.textContent = n.textContent.replace(/\s+/g, " ");
          });
          if (p.firstChild && p.firstChild.nodeType === 3) p.firstChild.textContent = p.firstChild.textContent.trimStart();
          if (p.lastChild && p.lastChild.nodeType === 3) p.lastChild.textContent = p.lastChild.textContent.trimEnd();
        } else {
          p.textContent = t;
        }
        body.push(p);
      });
      if (!imageCell && !body.length) return;
      cards.push({ box, imageCell, body });
    });
    return cards;
  }
  function parse3(element, { document }) {
    const cells = [];
    const isCarousel = isScrollingCarousel(element);
    const isFullButton = !isCarousel && !!element.querySelector(".vfz-card-v2__footer .btn-wrap--lg--fullwidth");
    const cardList = [...element.querySelectorAll("article.vfz-card-v2")];
    const isGrey = !isCarousel && !isFullButton && cardList.length > 0 && cardList.every((card) => {
      const container = card.querySelector(".vfz-card-v2__container");
      return container && container.classList.contains("bg-light") && !container.classList.contains("vfz-card-v2__container--glassmorphism") && ![...card.classList].some((c) => c.startsWith("vfz-card-v2--box-shadow")) && !!card.querySelector(".vfz-card-v2__footer .btn-wrap a.btn") && !card.querySelector(".vfz-card-v2__footer-right-arrow-button");
    });
    element.querySelectorAll("article.vfz-card-v2").forEach((card) => {
      let imageCell = "";
      const srcImg = card.querySelector("img.vfz-card-v2__image--large") || card.querySelector(".vfz-card-v2__media-container img");
      if (srcImg) {
        const img = document.createElement("img");
        img.src = sizeScene72(bestSrc2(srcImg));
        img.alt = srcImg.getAttribute("alt") || "";
        imageCell = img;
      }
      const body = [];
      card.querySelectorAll(".vfz-card-v2__promo .vfz-ribbon-label__text").forEach((badge) => {
        const t = clean2(badge.textContent);
        if (!t) return;
        const p = document.createElement("p");
        p.textContent = t;
        body.push(p);
      });
      const clickArea = card.querySelector("a.vfz-card-v2__click-area[href], a.vfz-card-v2__footer-right-arrow-button[href]");
      const cardHref = clickArea ? clickArea.getAttribute("href") : "";
      const srcHeading = card.querySelector(".vfz-card-v2__title .vfz-title__element, .vfz-card-v2__title h1, .vfz-card-v2__title h2, .vfz-card-v2__title h3, .vfz-card-v2__title h4");
      const headingText = srcHeading ? clean2(srcHeading.textContent) : "";
      const buttons = [...card.querySelectorAll(".btn-wrap a[href]")];
      if (headingText) {
        const tag = /^h[1-6]$/i.test(srcHeading.tagName) ? srcHeading.tagName.toLowerCase() : "h3";
        const h = document.createElement(tag);
        if (cardHref && !buttons.length) {
          const a = document.createElement("a");
          a.href = cardHref;
          a.textContent = headingText;
          h.append(a);
        } else {
          h.textContent = headingText;
        }
        body.push(h);
      }
      card.querySelectorAll(".vfz-card-v2__subtitle p, .vfz-card-v2__subtitle li, .vfz-card-v2__body .text p, .vfz-card-v2__body .text li").forEach((node) => {
        const t = clean2(node.textContent);
        if (!t) return;
        const p = document.createElement("p");
        p.textContent = t;
        body.push(p);
      });
      buttons.forEach((src) => {
        const t = buttonText(src);
        if (!t) return;
        const a = document.createElement("a");
        a.href = src.getAttribute("href");
        a.textContent = t;
        body.push(ctaParagraph2(document, src, a));
      });
      if (!imageCell && !body.length) return;
      cells.push([imageCell, body.length ? body : ""]);
    });
    const isUsp = !isCarousel && !!element.querySelector("section.vfz-carousel") && cardList.length > 0 && cardList.every((card) => card.querySelector("a.vfz-card-v2__click-area[href]") && card.querySelector(".vfz-card-v2__footer-right-arrow-button") && !card.querySelector(".btn-wrap a[href]"));
    let isImageOnly = false;
    let isBordered = false;
    let isGroupingGrey = false;
    if (!cardList.length) {
      const cards = parseGroupingCards(document, element);
      cards.forEach((c) => cells.push([c.imageCell, c.body.length ? c.body : ""]));
      isImageOnly = cards.length > 0 && cards.every((c) => c.imageCell && !c.body.length);
      isGroupingGrey = !isImageOnly && cards.length > 0 && cards.every((c) => c.box.classList.contains("bg-light") && c.body.some((n) => /^H[1-6]$/.test(n.tagName)) && c.body.some((n) => n.querySelector && n.querySelector("strong > a")));
      isBordered = isGroupingGrey && cards.every((c) => [...c.box.classList].some((x) => x.startsWith("vfz-border--")));
    }
    let name = "cards-teaser";
    if (isImageOnly) name = "cards-teaser (image-only)";
    else if (isGroupingGrey) name = isBordered ? "cards-teaser (grey, bordered)" : "cards-teaser (grey)";
    else if (isCarousel) name = "cards-teaser (carousel)";
    else if (isUsp) name = "cards-teaser (usp)";
    else if (isFullButton) name = "cards-teaser (full-button)";
    else if (isGrey) name = "cards-teaser (grey)";
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-pricing.js
  function ctaParagraph3(document, src, link) {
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
  function sizeScene73(url, wid = 1484) {
    if (!url || !/scene7\.com\/is\/image\//.test(url) || /[?&]wid=/.test(url)) return url;
    return `${url}${url.includes("?") ? "&" : "?"}wid=${wid}`;
  }
  var clean3 = (t) => (t || "").replace(/\s+/g, " ").trim();
  function bestSrc3(img) {
    const set = img.getAttribute("data-srcset") || img.getAttribute("srcset") || "";
    const entries = set.split(/,\s*(?=https?:|\/)/).map((s) => s.trim().split(/\s+/)).filter((p) => p[0]);
    if (entries.length) {
      const sized = entries.map(([u, w]) => ({ u, w: parseInt(w, 10) || 0 })).sort((a, b) => a.w - b.w);
      return (sized.filter((e) => e.w <= 1128).pop() || sized[sized.length - 1]).u;
    }
    return img.getAttribute("data-src") || img.getAttribute("src") || "";
  }
  function textWithoutSrOnly(node) {
    const copy = node.cloneNode(true);
    copy.querySelectorAll(".sr-only").forEach((s) => s.remove());
    return clean3(copy.textContent);
  }
  function buildUspList(document, ul) {
    const out = document.createElement("ul");
    ul.querySelectorAll(":scope > li").forEach((li) => {
      const titleEl = li.querySelector(".z-usp-list__usp-title") || li;
      const t = textWithoutSrOnly(titleEl);
      if (!t) return;
      const item = document.createElement("li");
      if (li.querySelector(".z-usp-list__usp-content--crossed")) {
        const del = document.createElement("del");
        del.textContent = t;
        item.append(del);
      } else {
        const iconEl = li.querySelector(".z-usp-list__usp-icon");
        const iconCls = iconEl ? [...iconEl.classList].find((c) => /^icon-[a-z0-9]/.test(c) && c !== "icon-close") : null;
        item.textContent = iconCls ? `:${iconCls.replace(/^icon-/, "")}: ${t}` : t;
      }
      out.append(item);
    });
    return out.children.length ? out : null;
  }
  var PRICE_RE = /^€?\s*\d+([.,](\d{2}|-))?\s*(p\.?\s?m\.?|per maand)?$/i;
  function buildPlainList(document, ul) {
    const out = document.createElement("ul");
    ul.querySelectorAll(":scope > li").forEach((li) => {
      const t = clean3(li.textContent);
      if (!t) return;
      const item = document.createElement("li");
      item.textContent = t;
      out.append(item);
    });
    return out.children.length ? out : null;
  }
  function brText(node) {
    const copy = node.cloneNode(true);
    copy.querySelectorAll("br").forEach((br) => br.replaceWith(" "));
    return clean3(copy.textContent);
  }
  function buildText(document, p) {
    const h3Span = p.querySelector(".vfz-heading__h3, .vfz-heading__h2");
    if (h3Span && clean3(h3Span.textContent) === clean3(p.textContent) && PRICE_RE.test(clean3(p.textContent))) {
      const m = clean3(p.textContent).match(/^(€?\s*\d+(?:[.,](?:\d{2}|-))?)\s*(.*)$/);
      const out2 = document.createElement("p");
      const strong = document.createElement("strong");
      strong.textContent = m ? m[1] : clean3(p.textContent);
      out2.append(strong);
      if (m && m[2]) out2.append(` ${m[2]}`);
      return out2;
    }
    if (p.querySelector("s, del, strike")) {
      const out2 = document.createElement("p");
      const walk = (node, target) => {
        node.childNodes.forEach((n) => {
          if (n.nodeType === 3) target.append(n.textContent.replace(/ /g, " "));
          else if (n.nodeType === 1 && /^(S|DEL|STRIKE)$/.test(n.tagName)) {
            const del = document.createElement("del");
            del.textContent = clean3(n.textContent);
            target.append(del);
          } else if (n.nodeType === 1) walk(n, target);
        });
      };
      walk(p, out2);
      out2.normalize();
      if (out2.firstChild && out2.firstChild.nodeType === 3) out2.firstChild.textContent = out2.firstChild.textContent.replace(/^\s+/, "");
      if (out2.lastChild && out2.lastChild.nodeType === 3) out2.lastChild.textContent = out2.lastChild.textContent.replace(/\s+$/, "");
      out2.childNodes.forEach((n) => {
        if (n.nodeType === 3) n.textContent = n.textContent.replace(/\s+/g, " ");
      });
      return out2;
    }
    if (p.querySelector(".vfz-heading__h3, .vfz-heading__h2")) {
      const h = document.createElement("h3");
      h.textContent = brText(p);
      return h;
    }
    const big = p.querySelector(".vfz-heading__h1");
    const out = document.createElement("p");
    if (big) {
      const strong = document.createElement("strong");
      strong.textContent = clean3(big.textContent);
      out.append(strong);
      const rest = clean3(p.textContent.replace(big.textContent, ""));
      if (rest) out.append(` ${rest}`);
    } else if (p.innerHTML.split(/<br\s*\/?>/i).filter((h) => clean3(h.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " "))).length > 1) {
      const lines = p.innerHTML.split(/<br\s*\/?>/i).map((h) => {
        const tmp = document.createElement("span");
        tmp.innerHTML = h;
        return { text: clean3(tmp.textContent), bold: !!tmp.querySelector("b, strong") && clean3(tmp.textContent) === clean3([...tmp.querySelectorAll("b, strong")].map((b) => b.textContent).join("")) };
      }).filter((l) => l.text);
      lines.forEach((l, i) => {
        if (i) out.append(document.createElement("br"));
        if (l.bold) {
          const strong = document.createElement("strong");
          strong.textContent = l.text;
          out.append(strong);
        } else {
          out.append(l.text);
        }
      });
    } else {
      out.textContent = clean3(p.textContent);
    }
    return out;
  }
  function buildButton(document, a) {
    const title = a.querySelector(".btn-title");
    const link = document.createElement("a");
    link.href = a.getAttribute("href") || "";
    link.textContent = clean3(title ? title.textContent : a.textContent);
    return ctaParagraph3(document, a, link);
  }
  function parse4(element, { document }) {
    const cells = [];
    let units = [...element.querySelectorAll(":scope > .row > .cell-component")];
    if (!units.length) units = [...element.querySelectorAll(":scope > .grid-row > .row > .cell-component")];
    if (!units.length) units = [...element.querySelectorAll("article.vfz-card-v2")];
    const isWithImage = units.length > 0 && units.every((u) => !u.querySelector("article.vfz-card-v2") && u.querySelector(".vfz-grouping__content-details > .image.parbase img"));
    const isHorizontal = !isWithImage && units.length > 0 && units.every((u) => {
      const logo = u.querySelector(".cell-component.col-4 .image.parbase img");
      const side = logo && logo.closest(".cell-component.col-4").nextElementSibling;
      return !!(side && side.querySelector(".vfz-title"));
    });
    units.forEach((unit) => {
      const ribbonEl = unit.querySelector(".vfz-ribbon-label__text");
      let ribbon = ribbonEl ? clean3(ribbonEl.textContent) : "";
      if (isWithImage) {
        const badges = [];
        unit.querySelectorAll(".vfz-ribbon-label").forEach((label) => {
          const t = clean3((label.querySelector(".vfz-ribbon-label__text") || label).textContent);
          if (!t) return;
          const p = document.createElement("p");
          if (label.classList.contains("vfz-ribbon-label--alternate-color")) {
            const em = document.createElement("em");
            em.textContent = t;
            p.append(em);
          } else {
            p.textContent = t;
          }
          badges.push(p);
        });
        ribbon = badges.length ? badges : "";
      }
      const srcImg = unit.querySelector(".vfz-card-v2__media-container img, .image.parbase img");
      let image = null;
      if (srcImg) {
        image = document.createElement("img");
        image.src = sizeScene73(bestSrc3(srcImg));
        image.alt = srcImg.getAttribute("alt") || "";
      }
      const body = [];
      const sel = ".vfz-card-v2__title .vfz-title__element, .vfz-card-v2__title h2, .vfz-card-v2__title h3, .vfz-card-v2__title h4, .text.parbase p, ul.z-usp-list, .btn-wrap a[href]" + (isWithImage ? ", .vfz-title .vfz-title__element, .text.parbase ul" : "") + (isHorizontal ? ", .vfz-title .vfz-title__element" : "");
      unit.querySelectorAll(sel).forEach((node) => {
        if (isWithImage && node.matches(".text.parbase li p")) return;
        if (isHorizontal && node.matches("p") && node.querySelector("a[href]") && clean3(node.textContent).replace(/\s/g, "") === [...node.querySelectorAll("a")].map((a) => clean3(a.textContent)).join("").replace(/\s/g, "")) {
          node.querySelectorAll("a[href]").forEach((src) => {
            const a = document.createElement("a");
            a.href = src.getAttribute("href");
            a.textContent = clean3(src.textContent);
            const p = document.createElement("p");
            p.append(a);
            body.push(p);
          });
          return;
        }
        if (node.matches("ul") && !node.matches("ul.z-usp-list")) {
          const list = buildPlainList(document, node);
          if (list) body.push(list);
        } else if (node.matches("ul")) {
          const list = buildUspList(document, node);
          if (list) body.push(list);
        } else if (node.matches("a")) {
          body.push(buildButton(document, node));
        } else if (node.closest(".vfz-card-v2__title") || (isWithImage || isHorizontal) && node.matches(".vfz-title__element")) {
          if (node.parentElement.closest(".vfz-title__element")) return;
          const t = clean3(node.textContent);
          if (!t) return;
          const h = document.createElement(/^h[1-6]$/i.test(node.tagName) ? node.tagName.toLowerCase() : "h3");
          h.textContent = t;
          body.push(h);
        } else if (clean3(node.textContent)) {
          body.push(buildText(document, node));
        }
      });
      if (!body.length && !ribbon && !image) return;
      const row = [ribbon];
      if (image) row.push(image);
      row.push(body.length ? body : "");
      cells.push(row);
    });
    const width = Math.max(...cells.map((r) => r.length));
    cells.forEach((r) => {
      while (r.length < width) r.splice(1, 0, "");
    });
    let name = "cards-pricing";
    if (isWithImage) name = "cards-pricing (with-image)";
    else if (isHorizontal) name = "cards-pricing (horizontal)";
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-icon.js
  function sizeScene74(url, wid = 1484) {
    if (!url || !/scene7\.com\/is\/image\//.test(url) || /[?&]wid=/.test(url)) return url;
    return `${url}${url.includes("?") ? "&" : "?"}wid=${wid}`;
  }
  var clean4 = (t) => (t || "").replace(/\s+/g, " ").trim();
  function iconName(span) {
    if (!span) return "";
    const cls = [...span.classList].find((c) => /^icon-[a-z0-9]/.test(c));
    return cls ? cls.replace(/^icon-/, "") : "";
  }
  function makeImg2(document, src) {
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
        const title = clean4((tile.querySelector(".vfz-tile__title-text") || {}).textContent);
        const text = clean4((tile.querySelector("span.vfz-tile__text") || {}).textContent);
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
        if (titleEl && clean4(titleEl.textContent)) {
          const h = document.createElement(/^h[1-6]$/i.test(titleEl.tagName) ? titleEl.tagName.toLowerCase() : "h3");
          h.textContent = clean4(titleEl.textContent);
          label.push(h);
        }
        unit.querySelectorAll(".text.parbase p, .text.parbase li").forEach((p) => {
          if (!clean4(p.textContent)) return;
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
            const t = clean4((src.querySelector(".btn-title") || src).textContent);
            if (!t) return;
            const p = document.createElement("p");
            const a = document.createElement("a");
            a.href = src.getAttribute("href");
            a.textContent = t;
            p.append(a);
            label.push(p);
          });
        }
        const links = [...unit.querySelectorAll("a[href]")].filter((a) => clean4(a.textContent));
        if (label.length) {
          hasText = true;
          if (label.some((p) => clean4(p.textContent) !== clean4([...p.querySelectorAll("a")].map((a) => a.textContent).join("")))) {
            hasParagraphs = true;
          }
        } else if (links.length) {
          const p = document.createElement("p");
          const a = document.createElement("a");
          a.href = links[0].getAttribute("href");
          a.textContent = clean4((links[0].querySelector(".btn-title") || links[0]).textContent);
          p.append(a);
          label.push(p);
          hasText = true;
        } else if (clean4(img.getAttribute("alt"))) {
          const p = document.createElement("p");
          p.textContent = clean4(img.getAttribute("alt"));
          label.push(p);
        }
        cells.push([makeImg2(document, img), label.length ? label : ""]);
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

  // tools/importer/parsers/columns-media.js
  function ctaParagraph4(document, src, link) {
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
  function sizeScene75(url, wid = 1484) {
    if (!url || !/scene7\.com\/is\/image\//.test(url) || /[?&]wid=/.test(url)) return url;
    return `${url}${url.includes("?") ? "&" : "?"}wid=${wid}`;
  }
  var clean5 = (t) => (t || "").replace(/\s+/g, " ").trim();
  function bestSrc4(img) {
    const set = img.getAttribute("data-srcset") || img.getAttribute("srcset") || "";
    const entries = set.split(/,\s*(?=https?:|\/)/).map((s) => s.trim().split(/\s+/)).filter((p) => p[0]);
    if (entries.length) {
      const sized = entries.map(([u, w]) => ({ u, w: parseInt(w, 10) || 0 })).sort((a, b) => a.w - b.w);
      return (sized.filter((e) => e.w <= 1484).pop() || sized[sized.length - 1]).u;
    }
    return img.getAttribute("data-src") || img.getAttribute("src") || "";
  }
  function makeImg3(document, src) {
    const img = document.createElement("img");
    img.src = sizeScene75(bestSrc4(src));
    img.alt = src.getAttribute("alt") || "";
    return img;
  }
  function cleanRich(document, node) {
    const out = document.createElement(node.tagName.toLowerCase());
    out.innerHTML = node.innerHTML.replace(/(<br\s*\/?>)\s*(<\/(b|strong|i|em|span)>)/gi, "$2$1");
    out.querySelectorAll("[class], [style]").forEach((n) => {
      n.removeAttribute("class");
      n.removeAttribute("style");
    });
    out.querySelectorAll("span").forEach((s) => s.replaceWith(...s.childNodes));
    while (out.lastChild && (out.lastChild.nodeName === "BR" || out.lastChild.nodeType === 3 && !out.lastChild.textContent.trim())) {
      out.lastChild.remove();
    }
    return out;
  }
  function makeButton(document, a) {
    const link = document.createElement("a");
    link.href = a.getAttribute("href") || "";
    link.textContent = clean5((a.querySelector(".btn-title") || a).textContent);
    return ctaParagraph4(document, a, link);
  }
  function isMobileDuplicate2(node, root) {
    return !!node.closest(".z-dynamic-content--hidden-landscape") && !!root.querySelector(".z-dynamic-content--hidden-portrait");
  }
  function videoPoster(document, iframe) {
    const src = iframe.getAttribute("src") || iframe.getAttribute("data-src") || "";
    let url;
    try {
      url = new URL(src, "https://www.ziggo.nl");
    } catch (e) {
      return null;
    }
    const poster = url.searchParams.get("posterimage");
    if (!poster || !/scene7\.com$/.test(url.hostname)) return null;
    const img = document.createElement("img");
    img.src = sizeScene75(encodeURI(`https://${url.hostname}/is/image/${poster}`));
    img.alt = iframe.getAttribute("title") || "";
    const a = document.createElement("a");
    a.href = url.href;
    a.append(img);
    return a;
  }
  var PART_SEL = "figure.vfz-video iframe, .link a.vfz-link[href], .image.parbase img, .vfz-title__element, .vfz-title h1, .vfz-title h2, .vfz-title h3, .vfz-title h4, .text.parbase p, .text.parbase ul, .text.parbase ol, .button a[href], .bullet-list ul.vfz-bullet-list";
  function collect(document, col, root = col) {
    const media = [];
    const text = [];
    const extra = [];
    const hasText = !!col.querySelector(".vfz-title, .button a[href], .link a.vfz-link[href]");
    col.querySelectorAll(PART_SEL).forEach((node) => {
      if (isMobileDuplicate2(node, root)) return;
      if (node.matches("iframe")) {
        const poster = videoPoster(document, node);
        if (poster) media.push(poster);
        return;
      }
      if (node.matches("a.vfz-link")) {
        const link = document.createElement("a");
        link.href = node.getAttribute("href");
        link.textContent = clean5(node.textContent);
        if (!link.textContent) return;
        const p = document.createElement("p");
        p.append(link);
        text.push(p);
        return;
      }
      if (node.matches("img")) {
        (hasText ? text : media).push(makeImg3(document, node));
      } else if (node.matches("a")) {
        text.push(makeButton(document, node));
      } else if (node.matches("ul.vfz-bullet-list")) {
        const ul = document.createElement("ul");
        node.querySelectorAll(":scope > li").forEach((li) => {
          if (!clean5(li.textContent)) return;
          const item = document.createElement("li");
          item.textContent = clean5(li.textContent);
          ul.append(item);
        });
        if (ul.children.length) text.push(ul);
      } else if (node.closest(".vfz-title")) {
        if (node.parentElement.closest(".vfz-title__element")) return;
        const titleIcon = node.querySelector("img.vfz-title__icon");
        if (titleIcon && titleIcon.getAttribute("src")) {
          const icon = document.createElement("img");
          const isrc = titleIcon.getAttribute("src");
          icon.src = /\.svg$/i.test(isrc) ? `${isrc}?fmt=svg` : isrc;
          icon.alt = titleIcon.getAttribute("alt") || "";
          text.push(icon);
        }
        const t = clean5(node.textContent);
        if (!t) return;
        const lvl = (node.className.match(/vfz-heading__h([1-6])(?![-\w])/) || [])[1];
        let tag = "p";
        if (/^h[1-6]$/i.test(node.tagName)) tag = node.tagName.toLowerCase();
        else if (lvl) tag = `h${lvl}`;
        const h = document.createElement(tag);
        h.textContent = t;
        text.push(h);
      } else {
        if (node.parentElement.closest(".text.parbase ul, .text.parbase ol")) return;
        if (!clean5(node.textContent)) return;
        (hasText ? text : extra).push(cleanRich(document, node));
      }
    });
    return { media, text, extra };
  }
  function parse6(element, { document }) {
    const section = element.querySelector("section") || element;
    const card = element.querySelector("article.vfz-card-v2");
    const isBoxed = !!(card && card.querySelector(".vfz-card-v2__container--horizontal")) || !card && !!element.querySelector('.vfz-hero-container__content > .grouping > .vfz-grouping[class*="vfz-shadow"] .grid-row');
    const isBackground = !isBoxed && (section.classList.contains("bg-primary") || section.getAttribute("data-vbi-background-type") === "image");
    let columns;
    if (card) {
      columns = [...card.querySelectorAll(".vfz-card-v2__content-container, .vfz-card-v2__media-container")];
    } else {
      const content = element.querySelector(".vfz-hero-container__content") || element;
      const grid = element.matches(".grid-row") ? element : content.querySelector(":scope > .grid-row") || content.querySelector(".grid-row");
      columns = grid ? [...grid.querySelectorAll(":scope > .row > .cell-component")] : [];
    }
    const row = [];
    const extras = [];
    let textCell = null;
    columns.forEach((col) => {
      if (col.matches(".vfz-card-v2__media-container")) {
        const img = col.querySelector("img.vfz-card-v2__image--large") || col.querySelector("img");
        if (img) row.push([makeImg3(document, img)]);
        return;
      }
      const { media, text, extra } = collect(document, col, element);
      extras.push(...extra);
      if (text.length) {
        textCell = text;
        row.push(text);
      } else if (media.length) {
        row.push(media);
      }
    });
    if (extras.length) {
      if (textCell) textCell.push(...extras);
      else row.push(extras);
    }
    const iconList = (col) => [...col.querySelectorAll(".grid-row")].filter((g) => g.querySelector(".image.parbase img.svg") && g.querySelector(".vfz-title")).length >= 2;
    const isImageRight = !card && !isBoxed && !isBackground && columns.length === 2 && iconList(columns[0]) && !iconList(columns[1]) && row.length === 2 && row[0] === textCell;
    if (isImageRight) row.reverse();
    const isLight = !card && !isBoxed && !isBackground && !isImageRight && !!element.closest(".vfz-card-v2__body") && columns.length === 2 && columns[0].classList.contains("col-md-2") && !!columns[0].querySelector(".image.parbase img") && !!textCell && textCell.every((n) => /^H[1-6]$/.test(n.tagName));
    if (isLight && textCell.length > 1) {
      const h = document.createElement(textCell[0].tagName.toLowerCase());
      textCell.forEach((n, i) => {
        if (i) h.append(document.createElement("br"));
        h.append(n.textContent);
      });
      row[row.indexOf(textCell)] = [h];
    }
    const cells = [row.length ? row : [""]];
    let name = "columns-media";
    if (isBoxed) name = "columns-media (boxed)";
    else if (isBackground) name = "columns-media (background)";
    else if (isImageRight) name = "columns-media (image-right)";
    else if (isLight) name = "columns-media (light)";
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-contact.js
  function ctaParagraph5(document, src, link) {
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
  function sizeScene76(url, wid = 1484) {
    if (!url || !/scene7\.com\/is\/image\//.test(url) || /[?&]wid=/.test(url)) return url;
    return `${url}${url.includes("?") ? "&" : "?"}wid=${wid}`;
  }
  var clean6 = (t) => (t || "").replace(/\s+/g, " ").trim();
  function cleanRich2(document, node) {
    const out = document.createElement(node.tagName.toLowerCase());
    out.innerHTML = node.innerHTML.replace(/(<br\s*\/?>)\s*(<\/(b|strong|i|em|span)>)/gi, "$2$1");
    out.querySelectorAll("[class], [style]").forEach((n) => {
      n.removeAttribute("class");
      n.removeAttribute("style");
    });
    out.querySelectorAll("span").forEach((s) => s.replaceWith(...s.childNodes));
    while (out.lastChild && (out.lastChild.nodeName === "BR" || out.lastChild.nodeType === 3 && !out.lastChild.textContent.trim())) {
      out.lastChild.remove();
    }
    return out;
  }
  var keepSvgImage2 = (url) => /\.svg$/i.test(url || "") ? `${url}?fmt=svg` : url;
  function parse7(element, { document }) {
    const cells = [];
    let units = [...element.querySelectorAll(":scope > .row > .cell-component")];
    if (!units.length) units = [...element.querySelectorAll(".vfz-grouping")];
    const ICON = ".image.parbase img";
    if (units.some((u) => u.querySelectorAll(ICON).length > 1)) {
      units = [...element.querySelectorAll(ICON)].map((img) => {
        let unit = img;
        while (unit.parentElement && unit.parentElement !== element && unit.parentElement.querySelectorAll(ICON).length === 1) unit = unit.parentElement;
        return unit;
      });
    }
    const isNoBox = units.length > 0 && !element.querySelector(".vfz-grouping") && units.every((u) => u.querySelector(ICON) && u.querySelector(".vfz-title"));
    units.forEach((unit) => {
      let icon = "";
      const srcImg = unit.querySelector(".image.parbase img, img");
      if (srcImg) {
        const img = document.createElement("img");
        img.src = keepSvgImage2(sizeScene76(srcImg.getAttribute("data-src") || srcImg.getAttribute("src") || ""));
        img.alt = srcImg.getAttribute("alt") || "";
        icon = img;
      }
      const body = [];
      unit.querySelectorAll(".vfz-title__element, .vfz-title > span, .vfz-title > h2, .vfz-title > h3, .vfz-title > h4, .text.parbase p, .text.parbase ul, .btn-wrap a[href], .link a.vfz-link[href]").forEach((node) => {
        if (node.matches("a.vfz-link")) {
          const a = document.createElement("a");
          a.href = node.getAttribute("href");
          a.textContent = clean6(node.textContent);
          if (!a.textContent) return;
          const p = document.createElement("p");
          p.append(a);
          body.push(p);
        } else if (node.matches("a")) {
          const a = document.createElement("a");
          a.href = (node.getAttribute("href") || "").replace(/^tel:\/\//i, "tel:");
          a.textContent = clean6((node.querySelector(".btn-title") || node).textContent);
          body.push(ctaParagraph5(document, node, a));
        } else if (node.closest(".vfz-title")) {
          if (node.parentElement.closest(".vfz-title__element")) return;
          const t = clean6(node.textContent);
          if (!t) return;
          const h = document.createElement(/^h[1-6]$/i.test(node.tagName) ? node.tagName.toLowerCase() : "h3");
          h.textContent = t;
          body.push(h);
        } else if (clean6(node.textContent)) {
          body.push(cleanRich2(document, node));
        }
      });
      if (!icon && !body.length) return;
      cells.push([icon, body.length ? body : ""]);
    });
    const isCompact = isNoBox && units.every((u) => {
      const title = u.querySelector(".vfz-title__element");
      const iconCol = u.querySelector(ICON).closest(".cell-component");
      return title && /(^|\s)vfz-heading__h[56](\s|$)/.test(title.className) && iconCol && iconCol.classList.contains("col-md-2");
    });
    const boxes = units.map((u) => u.matches(".vfz-grouping") ? u : u.querySelector(".vfz-grouping"));
    const isShadow = !isNoBox && units.length > 0 && boxes.every((b) => b && b.classList.contains("vfz-shadow--s") && ![...b.classList].some((c) => /^bg-/.test(c)));
    let name = "cards-contact";
    if (isShadow) name = "cards-contact (shadow)";
    else if (isCompact) name = "cards-contact (no-box, compact)";
    else if (isNoBox) name = "cards-contact (no-box)";
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/availability-check.js
  var clean7 = (t) => (t || "").replace(/\s+/g, " ").trim();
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
  function parse8(element, { document, params }) {
    const cells = [];
    const userId = element.querySelector(".z-user-identification");
    const checker = userId && userId.querySelector("form") || element.querySelector(".z-checker, .rfs-checker-v2") || element;
    const hasForm = !!checker.querySelector("form");
    const intro = [];
    element.querySelectorAll(".vfz-title__element, .vfz-title h1, .vfz-title h2, .vfz-title h3, .text.parbase p, .z-checker__text p").forEach((node) => {
      if (node.parentElement.closest(".vfz-title__element")) return;
      if (node.closest("form")) return;
      const t = clean7(node.textContent);
      if (!t) return;
      const tag = /^h[1-6]$/i.test(node.tagName) ? node.tagName.toLowerCase() : "p";
      const el = document.createElement(tag);
      el.textContent = t;
      intro.push(el);
    });
    if (intro.length) cells.push(hasForm ? [intro, ""] : [intro]);
    const fieldLabels = userId ? checker.querySelectorAll("label.vfz-input__label, label.vfz-checkbox") : checker.querySelectorAll("form label");
    fieldLabels.forEach((label) => {
      const text = clean7(userId && label.querySelector(".vfz-checkbox__label") ? label.querySelector(".vfz-checkbox__label").textContent : label.textContent);
      if (!text) return;
      const id = label.getAttribute("for");
      const input = id && checker.querySelector(`[id="${id}"]`) || label.parentElement.querySelector("input, select, textarea");
      cells.push([text, fieldType(input)]);
    });
    const buttons = [];
    const buttonSel = "form button, form a[href], .z-checker__button a[href]" + (hasForm ? "" : ", .link a.vfz-link[href], .button a[href]");
    (userId ? checker.querySelectorAll('button[type="submit"], a.btn[href]') : checker.querySelectorAll(buttonSel)).forEach((btn) => {
      if (/display:\s*none/i.test(btn.getAttribute("style") || "")) return;
      const text = clean7((btn.querySelector(".btn-title") || btn).textContent);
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
        a.textContent = clean7(src.textContent);
        li.append(a);
        ul.append(li);
      });
      element.before(ul);
    }
    element.replaceWith(block);
  }

  // tools/importer/parsers/accordion-faq.js
  function ctaParagraph6(document, src, link) {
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
  function sizeScene77(url, wid = 1484) {
    if (!url || !/scene7\.com\/is\/image\//.test(url) || /[?&]wid=/.test(url)) return url;
    return `${url}${url.includes("?") ? "&" : "?"}wid=${wid}`;
  }
  var clean8 = (t) => (t || "").replace(/\s+/g, " ").trim();
  function cleanRich3(document, node, tag) {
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
  function bestSrc5(img) {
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
        img.src = sizeScene77(bestSrc5(node));
        img.alt = node.getAttribute("alt") || "";
        out.push(img);
      } else if (node.matches("a")) {
        const a = document.createElement("a");
        a.href = node.getAttribute("href");
        a.textContent = clean8((node.querySelector(".btn-title") || node).textContent);
        if (a.textContent) out.push(ctaParagraph6(document, node, a));
      } else if (node.matches(".vfz-title__element")) {
        const t = clean8(node.textContent);
        if (!t) return;
        const h = document.createElement(/^h[1-6]$/i.test(node.tagName) ? node.tagName.toLowerCase() : "h3");
        h.textContent = t;
        out.push(h);
      } else if (clean8(node.textContent)) {
        out.push(cleanRich3(document, node));
      }
    });
    return out;
  }
  function parse9(element, { document }) {
    const cells = [];
    const card = [...element.querySelectorAll(".vfz-grouping.bg-primary")].find((g) => !g.closest(".faq.section") && g.querySelector(".vfz-title__element") && g.querySelector(".btn-wrap a[href]"));
    element.querySelectorAll(".vfz-title__element").forEach((t) => {
      if (t.closest(".faq.section") || card && card.contains(t) || !clean8(t.textContent)) return;
      const h = document.createElement(/^h[1-6]$/i.test(t.tagName) ? t.tagName.toLowerCase() : "h2");
      h.textContent = clean8(t.textContent);
      cells.push([h]);
    });
    element.querySelectorAll(".vfz-accordion-item").forEach((item) => {
      if (item.parentElement.closest(".vfz-accordion-item")) return;
      const titleEl = item.querySelector(".vfz-accordion-item__title") || item.querySelector(".vfz-accordion-item__header");
      const question = clean8(titleEl ? titleEl.textContent : "");
      const body = item.querySelector(".vfz-accordion-item__body") || item;
      const answer = [];
      const answerSel = '.text.parbase p, .text.parbase ul, .text.parbase ol, .text.parbase table, .vfz-title__element, .btn-wrap a[href], .image.parbase img, .text.parbase [data-test="text"] > div';
      body.querySelectorAll(answerSel).forEach((node) => {
        if (node.matches("div")) {
          if (node.querySelector("p, ul, ol, table, div") || !clean8(node.textContent)) return;
          answer.push(cleanRich3(document, node, "p"));
          return;
        }
        if (node.matches("a")) {
          const a = document.createElement("a");
          a.href = node.getAttribute("href");
          a.textContent = clean8((node.querySelector(".btn-title") || node).textContent);
          answer.push(ctaParagraph6(document, node, a));
        } else if (node.matches("img")) {
          const img = document.createElement("img");
          img.src = sizeScene77(node.getAttribute("data-src") || node.getAttribute("src") || "");
          img.alt = node.getAttribute("alt") || "";
          answer.push(img);
        } else if (node.matches(".vfz-title__element")) {
          const t = clean8(node.textContent);
          if (!t) return;
          const h = document.createElement(/^h[1-6]$/i.test(node.tagName) ? node.tagName.toLowerCase() : "p");
          h.textContent = t;
          answer.push(h);
        } else {
          if (node.parentElement.closest(".text.parbase ul, .text.parbase ol, .text.parbase table")) return;
          if (!clean8(node.textContent)) return;
          answer.push(cleanRich3(document, node));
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

  // tools/importer/parsers/embed-video.js
  function sizeScene78(url, wid = 1484) {
    if (!url || !/scene7\.com\/is\/image\//.test(url) || /[?&]wid=/.test(url)) return url;
    return `${url}${url.includes("?") ? "&" : "?"}wid=${wid}`;
  }
  function parse10(element, { document }) {
    const iframe = element.querySelector("figure.vfz-video iframe, iframe[src]");
    const video = element.querySelector("video source[src], video[src]");
    const srcLink = element.querySelector('a[href*="youtube"], a[href*="youtu.be"], a[href*="vimeo"], a[href$=".mp4"]');
    const src = iframe && (iframe.getAttribute("src") || iframe.getAttribute("data-src")) || video && video.getAttribute("src") || srcLink && srcLink.getAttribute("href") || "";
    const title = iframe && iframe.getAttribute("title") || "";
    const linkCell = [];
    if (src) {
      const a = document.createElement("a");
      a.href = src;
      a.textContent = src;
      linkCell.push(a);
    }
    let poster = "";
    try {
      const url = new URL(src, "https://www.ziggo.nl");
      const posterParam = url.searchParams.get("posterimage");
      if (posterParam && /scene7\.com$/.test(url.hostname)) {
        const img = document.createElement("img");
        img.src = sizeScene78(`https://${url.hostname}/is/image/${posterParam}`);
        img.alt = title;
        poster = img;
      }
    } catch (e) {
    }
    const videoPoster2 = element.querySelector("video[poster]");
    if (!poster && videoPoster2) {
      const img = document.createElement("img");
      img.src = sizeScene78(videoPoster2.getAttribute("poster"));
      img.alt = title;
      poster = img;
    }
    const cells = [poster ? [linkCell, poster] : [linkCell]];
    const block = WebImporter.Blocks.createBlock(document, { name: "embed-video", cells });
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

  // tools/importer/import-category-landing.js
  var PAGE_TEMPLATE = {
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
  var parsers = {
    "columns-question": parse,
    "hero-banner": parse2,
    "cards-teaser": parse3,
    "cards-pricing": parse4,
    "cards-icon": parse5,
    "columns-media": parse6,
    "cards-contact": parse7,
    "availability-check": parse8,
    "accordion-faq": parse9,
    "embed-video": parse10
  };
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
  var import_category_landing_default = {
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
  return __toCommonJS(import_category_landing_exports);
})();
