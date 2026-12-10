import { createOptimizedPicture } from '../../scripts/aem.js';

function optimizePictures(scope) {
  scope.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
  });
}

const VIDEO_RE = /\.(mp4|webm|mov)(\?|#|$)/i;

function videoFromLink(link) {
  const video = document.createElement('video');
  video.muted = true;
  video.loop = true;
  video.autoplay = true;
  video.playsInline = true;
  video.setAttribute('muted', '');
  video.setAttribute('playsinline', '');
  const source = document.createElement('source');
  source.src = link.href;
  source.type = `video/${(link.href.match(VIDEO_RE)[1] || 'mp4').toLowerCase().replace('mov', 'mp4')}`;
  video.append(source);
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    video.autoplay = false;
    video.controls = true;
  }
  return video;
}

/**
 * Columns Media
 * One or more rows of two (or more) cells: media | text. Order is free.
 * A cell holding only an image, or only a link to an .mp4/.webm file, is the media column.
 * Options: `image-right` (media after text on desktop), `background` (orange band, icon
 * beside white heading), `boxed` (shadowed card with the media flush to one edge),
 * `light` (mascot illustration beside an orange greeting heading, no box).
 */
export default function decorate(block) {
  [...block.children].forEach((row) => {
    row.classList.add('columns-media-row');
    const cols = [...row.children];
    row.classList.add(`columns-media-${cols.length}-cols`);
    cols.forEach((col) => {
      const links = col.querySelectorAll('a');
      const videoLink = links.length === 1 && VIDEO_RE.test(links[0].href)
        && col.textContent.trim() === links[0].textContent.trim() ? links[0] : null;
      if (videoLink) {
        col.replaceChildren(videoFromLink(videoLink));
        col.classList.add('columns-media-media', 'columns-media-video');
        return;
      }
      const pic = col.querySelector('picture');
      if (pic && !col.textContent.trim()) {
        col.classList.add('columns-media-media');
        return;
      }
      col.classList.add('columns-media-text');
      // small print: paragraphs after the call to action
      const cta = col.querySelector('.button-wrapper');
      if (cta) {
        let next = cta.nextElementSibling;
        while (next) {
          if (next.tagName === 'P' && !next.classList.contains('button-wrapper')) next.classList.add('columns-media-note');
          next = next.nextElementSibling;
        }
      }
    });
  });
  optimizePictures(block);
}
