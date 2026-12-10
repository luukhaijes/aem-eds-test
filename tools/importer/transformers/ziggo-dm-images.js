/* eslint-disable */
/* global WebImporter */

/**
 * Transformer: Dynamic Media / Scene7 images for ziggo.nl
 *
 * afterTransform only. Rewrites every Scene7 /is/image/ <img> into a link to the
 * CDN URL so the image keeps pointing at Scene7 instead of being copied into the
 * Edge Delivery media bus:
 *  - Unlinked image: <a href="DM-URL" title="alt">DM-URL</a> (title left out when alt
 *    is empty). The DA content import marks it data-edit-as="image" (a DA link-image).
 *  - Linked image (the image is the only content of its link): keep the link's href,
 *    put the DM URL in title and the alt (or a sentinel) as the link text.
 *  - A link holding the image plus other content is left alone (warned).
 * scripts/scripts.js (DM/Scene7 auto-block v2) renders these links as <picture>.
 */

const EMPTY_ALT_SENTINEL = 'Image without alt text';

function isDynamicMediaImageUrl(urlStr) {
  if (typeof urlStr !== 'string') return false;
  if (!/^(https?:\/\/|\/\/)/i.test(urlStr)) return false;
  let u;
  try { u = new URL(urlStr, 'https://x/'); } catch (e) { return false; }
  if (u.pathname.startsWith('/is/image/')) return true;
  if (/^delivery-p\d+-e\d+\.adobeaemcloud\.com$/.test(u.hostname)
      && /^\/adobe\/assets\/urn:[^/]+\/(original\/)?as\/[^/]+$/.test(u.pathname)
      && !/\.(mp4|m4v|mov|webm|m3u8|mpd)$/i.test(u.pathname)) return true;
  return false;
}

// Scene7 static content (SVG icons/logos, /is/content/…): referenced the same way; the
// site's buildScene7ContentImages() renders the links as <picture><img>.
function isScene7ContentUrl(urlStr) {
  if (typeof urlStr !== 'string' || !/^(https?:\/\/|\/\/)/i.test(urlStr)) return false;
  try { return new URL(urlStr, 'https://x/').pathname.startsWith('/is/content/'); } catch (e) { return false; }
}

function onlyImageInLink(a, img) {
  if (a.textContent.trim()) return false;
  const media = a.querySelectorAll('img, video, iframe, svg');
  return media.length === 1 && media[0] === img;
}

export default function transform(hookName, element, payload) {
  if (hookName !== 'afterTransform') return;
  const doc = element.ownerDocument;

  [...element.querySelectorAll('img')].forEach((img) => {
    const src = img.getAttribute('src') || '';
    if (!isDynamicMediaImageUrl(src) && !isScene7ContentUrl(src)) return;
    // Metadata images (og:image) stay images.
    if (img.closest('table') && /metadata/i.test(img.closest('table').textContent.slice(0, 40))) return;
    const alt = (img.getAttribute('alt') || '').trim();
    const holder = img.parentElement && img.parentElement.tagName === 'PICTURE' ? img.parentElement : img;
    const link = img.closest('a');

    if (link) {
      if (!onlyImageInLink(link, img)) {
        console.warn(`[ziggo-dm-images] Dynamic Media image left as <img> (link has other content): ${src}`);
        return;
      }
      link.setAttribute('title', src);
      link.textContent = alt || EMPTY_ALT_SENTINEL;
      return;
    }

    const a = doc.createElement('a');
    a.setAttribute('href', src);
    if (alt) a.setAttribute('title', alt);
    a.textContent = src;
    holder.replaceWith(a);
  });
}
