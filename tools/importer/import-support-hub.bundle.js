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

  // tools/importer/import-support-hub.js
  var import_support_hub_exports = {};
  __export(import_support_hub_exports, {
    default: () => import_support_hub_default
  });

  // tools/importer/parsers/columns-media.js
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
  function bestSrc(img) {
    const set = img.getAttribute("data-srcset") || img.getAttribute("srcset") || "";
    const entries = set.split(/,\s*(?=https?:|\/)/).map((s) => s.trim().split(/\s+/)).filter((p) => p[0]);
    if (entries.length) {
      const sized = entries.map(([u, w]) => ({ u, w: parseInt(w, 10) || 0 })).sort((a, b) => a.w - b.w);
      return (sized.filter((e) => e.w <= 1484).pop() || sized[sized.length - 1]).u;
    }
    return img.getAttribute("data-src") || img.getAttribute("src") || "";
  }
  function makeImg(document, src) {
    const img = document.createElement("img");
    img.src = sizeScene7(bestSrc(src));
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
    link.textContent = clean((a.querySelector(".btn-title") || a).textContent);
    return ctaParagraph(document, a, link);
  }
  function isMobileDuplicate(node, root) {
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
    img.src = sizeScene7(encodeURI(`https://${url.hostname}/is/image/${poster}`));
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
      if (isMobileDuplicate(node, root)) return;
      if (node.matches("iframe")) {
        const poster = videoPoster(document, node);
        if (poster) media.push(poster);
        return;
      }
      if (node.matches("a.vfz-link")) {
        const link = document.createElement("a");
        link.href = node.getAttribute("href");
        link.textContent = clean(node.textContent);
        if (!link.textContent) return;
        const p = document.createElement("p");
        p.append(link);
        text.push(p);
        return;
      }
      if (node.matches("img")) {
        (hasText ? text : media).push(makeImg(document, node));
      } else if (node.matches("a")) {
        text.push(makeButton(document, node));
      } else if (node.matches("ul.vfz-bullet-list")) {
        const ul = document.createElement("ul");
        node.querySelectorAll(":scope > li").forEach((li) => {
          if (!clean(li.textContent)) return;
          const item = document.createElement("li");
          item.textContent = clean(li.textContent);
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
        const t = clean(node.textContent);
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
        if (!clean(node.textContent)) return;
        (hasText ? text : extra).push(cleanRich(document, node));
      }
    });
    return { media, text, extra };
  }
  function parse(element, { document }) {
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
        if (img) row.push([makeImg(document, img)]);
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

  // tools/importer/parsers/chat-assistant.js
  var FALLBACK_HREF = "https://www.ziggo.nl/klantenservice";
  var clean2 = (t) => (t || "").replace(/ /g, " ").replace(/\s+/g, " ").trim();
  function parse2(element, { document }) {
    const cells = [];
    const form = element.querySelector(".vfz-conversational-ai-form form, form") || element;
    const label = form.querySelector("label.vfz-input__label, label");
    if (label && clean2(label.textContent)) {
      const p = document.createElement("p");
      label.childNodes.forEach((n) => {
        if (n.nodeType === 3) {
          p.append(n.textContent.replace(/\s+/g, " "));
        } else if (n.nodeType === 1 && /^(STRONG|B)$/.test(n.tagName)) {
          const strong = document.createElement("strong");
          strong.textContent = clean2(n.textContent);
          p.append(strong);
        } else if (n.nodeType === 1 && !n.classList.contains("sr-only")) {
          p.append(n.textContent);
        }
      });
      p.normalize();
      if (p.firstChild && p.firstChild.nodeType === 3) p.firstChild.textContent = p.firstChild.textContent.trimStart();
      if (p.lastChild && p.lastChild.nodeType === 3) p.lastChild.textContent = p.lastChild.textContent.trimEnd();
      cells.push([p]);
    }
    const input = form.querySelector("input[placeholder], textarea[placeholder]");
    const placeholder = input ? clean2(input.getAttribute("placeholder")) : "";
    if (placeholder) cells.push(["placeholder", placeholder]);
    const submit = form.querySelector('button[type="submit"], .vfz-conversational-ai-form__submit-button, a.btn[href]');
    const buttonLabel = submit ? clean2([...submit.childNodes].filter((n) => n.nodeType === 3 || n.nodeType === 1 && !n.matches("svg, .sr-only, .icon")).map((n) => n.textContent).join(" ")) : "";
    if (buttonLabel) {
      const a = document.createElement("a");
      const action = submit.matches("a") && submit.getAttribute("href") || form.getAttribute && form.getAttribute("action");
      a.href = action || FALLBACK_HREF;
      a.textContent = buttonLabel;
      const p = document.createElement("p");
      const cls = [...submit.classList];
      if (cls.some((c) => /^btn-(primary|dark)$/.test(c))) {
        const strong = document.createElement("strong");
        strong.append(a);
        p.append(strong);
      } else if (cls.some((c) => /^btn-(secondary|outline(-[a-z]+)?)$/.test(c))) {
        const em = document.createElement("em");
        em.append(a);
        p.append(em);
      } else {
        p.append(a);
      }
      cells.push([p]);
    }
    const width = Math.max(1, ...cells.map((r) => r.length));
    cells.forEach((r) => {
      while (r.length < width) r.push("");
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "chat-assistant", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-icon.js
  function sizeScene72(url, wid = 1484) {
    if (!url || !/scene7\.com\/is\/image\//.test(url) || /[?&]wid=/.test(url)) return url;
    return `${url}${url.includes("?") ? "&" : "?"}wid=${wid}`;
  }
  var clean3 = (t) => (t || "").replace(/\s+/g, " ").trim();
  function iconName(span) {
    if (!span) return "";
    const cls = [...span.classList].find((c) => /^icon-[a-z0-9]/.test(c));
    return cls ? cls.replace(/^icon-/, "") : "";
  }
  function makeImg2(document, src) {
    const img = document.createElement("img");
    img.src = keepSvgImage(sizeScene72(src.getAttribute("data-src") || src.getAttribute("src") || ""));
    img.alt = src.getAttribute("alt") || "";
    return img;
  }
  var keepSvgImage = (url) => /\.svg$/i.test(url || "") ? `${url}?fmt=svg` : url;
  function parse3(element, { document }) {
    const cells = [];
    let name = "cards-icon";
    const tiles = [...element.querySelectorAll(".vfz-tile")];
    if (tiles.length) {
      tiles.forEach((tile) => {
        const srcLink = tile.querySelector("a[href]");
        const icon = iconName(tile.querySelector(".vfz-tile__icon"));
        const title = clean3((tile.querySelector(".vfz-tile__title-text") || {}).textContent);
        const text = clean3((tile.querySelector("span.vfz-tile__text") || {}).textContent);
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
        if (titleEl && clean3(titleEl.textContent)) {
          const h = document.createElement(/^h[1-6]$/i.test(titleEl.tagName) ? titleEl.tagName.toLowerCase() : "h3");
          h.textContent = clean3(titleEl.textContent);
          label.push(h);
        }
        unit.querySelectorAll(".text.parbase p, .text.parbase li").forEach((p) => {
          if (!clean3(p.textContent)) return;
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
            const t = clean3((src.querySelector(".btn-title") || src).textContent);
            if (!t) return;
            const p = document.createElement("p");
            const a = document.createElement("a");
            a.href = src.getAttribute("href");
            a.textContent = t;
            p.append(a);
            label.push(p);
          });
        }
        const links = [...unit.querySelectorAll("a[href]")].filter((a) => clean3(a.textContent));
        if (label.length) {
          hasText = true;
          if (label.some((p) => clean3(p.textContent) !== clean3([...p.querySelectorAll("a")].map((a) => a.textContent).join("")))) {
            hasParagraphs = true;
          }
        } else if (links.length) {
          const p = document.createElement("p");
          const a = document.createElement("a");
          a.href = links[0].getAttribute("href");
          a.textContent = clean3((links[0].querySelector(".btn-title") || links[0]).textContent);
          p.append(a);
          label.push(p);
          hasText = true;
        } else if (clean3(img.getAttribute("alt"))) {
          const p = document.createElement("p");
          p.textContent = clean3(img.getAttribute("alt"));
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

  // tools/importer/parsers/cards-contact.js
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
  function sizeScene73(url, wid = 1484) {
    if (!url || !/scene7\.com\/is\/image\//.test(url) || /[?&]wid=/.test(url)) return url;
    return `${url}${url.includes("?") ? "&" : "?"}wid=${wid}`;
  }
  var clean4 = (t) => (t || "").replace(/\s+/g, " ").trim();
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
  function parse4(element, { document }) {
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
        img.src = keepSvgImage2(sizeScene73(srcImg.getAttribute("data-src") || srcImg.getAttribute("src") || ""));
        img.alt = srcImg.getAttribute("alt") || "";
        icon = img;
      }
      const body = [];
      unit.querySelectorAll(".vfz-title__element, .vfz-title > span, .vfz-title > h2, .vfz-title > h3, .vfz-title > h4, .text.parbase p, .text.parbase ul, .btn-wrap a[href], .link a.vfz-link[href]").forEach((node) => {
        if (node.matches("a.vfz-link")) {
          const a = document.createElement("a");
          a.href = node.getAttribute("href");
          a.textContent = clean4(node.textContent);
          if (!a.textContent) return;
          const p = document.createElement("p");
          p.append(a);
          body.push(p);
        } else if (node.matches("a")) {
          const a = document.createElement("a");
          a.href = (node.getAttribute("href") || "").replace(/^tel:\/\//i, "tel:");
          a.textContent = clean4((node.querySelector(".btn-title") || node).textContent);
          body.push(ctaParagraph2(document, node, a));
        } else if (node.closest(".vfz-title")) {
          if (node.parentElement.closest(".vfz-title__element")) return;
          const t = clean4(node.textContent);
          if (!t) return;
          const h = document.createElement(/^h[1-6]$/i.test(node.tagName) ? node.tagName.toLowerCase() : "h3");
          h.textContent = t;
          body.push(h);
        } else if (clean4(node.textContent)) {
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

  // tools/importer/import-support-hub.js
  var PAGE_TEMPLATE = {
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
  var parsers = {
    "columns-media": parse,
    "chat-assistant": parse2,
    "cards-icon": parse3,
    "cards-contact": parse4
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
  var import_support_hub_default = {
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
  return __toCommonJS(import_support_hub_exports);
})();
