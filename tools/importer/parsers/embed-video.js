/* eslint-disable */
/* global WebImporter */

/**
 * embed-video
 * Authoring table: one row -> video link | optional poster image.
 * Source: figure.vfz-video > iframe (Scene7 HTML5 VideoViewer). The viewer URL is kept as the
 * embed link (generic iframe fallback in the block); the Scene7 posterimage parameter becomes the poster.
 */

// Scene7 /is/image/ URLs need a size: "fit" without wid/hei returns 403, no wid serves a soft default.
function sizeScene7(url, wid = 1484) {
  if (!url || !/scene7\.com\/is\/image\//.test(url) || /[?&]wid=/.test(url)) return url;
  return `${url}${url.includes('?') ? '&' : '?'}wid=${wid}`;
}

export default function parse(element, { document }) {
  const iframe = element.querySelector('figure.vfz-video iframe, iframe[src]');
  const video = element.querySelector('video source[src], video[src]');
  const srcLink = element.querySelector('a[href*="youtube"], a[href*="youtu.be"], a[href*="vimeo"], a[href$=".mp4"]');
  const src = (iframe && (iframe.getAttribute('src') || iframe.getAttribute('data-src')))
    || (video && video.getAttribute('src'))
    || (srcLink && srcLink.getAttribute('href')) || '';
  const title = (iframe && iframe.getAttribute('title')) || '';

  const linkCell = [];
  if (src) {
    const a = document.createElement('a');
    a.href = src;
    a.textContent = src;
    linkCell.push(a);
  }

  let poster = '';
  try {
    const url = new URL(src, 'https://www.ziggo.nl');
    const posterParam = url.searchParams.get('posterimage');
    if (posterParam && /scene7\.com$/.test(url.hostname)) {
      const img = document.createElement('img');
      img.src = sizeScene7(`https://${url.hostname}/is/image/${posterParam}`);
      img.alt = title;
      poster = img;
    }
  } catch (e) {
    // no poster
  }
  const videoPoster = element.querySelector('video[poster]');
  if (!poster && videoPoster) {
    const img = document.createElement('img');
    img.src = sizeScene7(videoPoster.getAttribute('poster'));
    img.alt = title;
    poster = img;
  }

  const cells = [poster ? [linkCell, poster] : [linkCell]];
  const block = WebImporter.Blocks.createBlock(document, { name: 'embed-video', cells });
  element.replaceWith(block);
}
