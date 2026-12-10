import { createOptimizedPicture } from '../../scripts/aem.js';

function optimizePictures(scope) {
  scope.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '2000' }]));
  });
}

const VIDEO_RE = /\.(mp4|webm)(\?|#|$)/i;

function buildVideo(href) {
  const video = document.createElement('video');
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.setAttribute('muted', '');
  video.setAttribute('playsinline', '');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  video.autoplay = !reduce;
  const source = document.createElement('source');
  source.src = href;
  source.type = `video/${href.match(VIDEO_RE)?.[1]?.toLowerCase() || 'mp4'}`;
  video.append(source);
  return video;
}

function addPauseToggle(block, video) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'hero-banner-video-toggle';
  const sync = () => {
    btn.setAttribute('aria-label', video.paused ? 'Play background video' : 'Pause background video');
    btn.classList.toggle('is-paused', video.paused);
  };
  btn.addEventListener('click', () => {
    if (video.paused) video.play();
    else video.pause();
  });
  video.addEventListener('play', sync);
  video.addEventListener('pause', sync);
  sync();
  block.append(btn);
}

function isMediaCell(cell) {
  const links = cell.querySelectorAll('a');
  const onlyVideoLink = links.length === 1 && VIDEO_RE.test(links[0].href)
    && cell.textContent.trim() === links[0].textContent.trim();
  return onlyVideoLink || (cell.querySelector('picture') && !cell.textContent.trim());
}

/**
 * Hero Banner
 * Cells (any row order): media cell (image, or a link to an .mp4/.webm background video)
 * and a content cell (heading, subline, optional list, button links).
 * Default: content over a decorative background image.
 * `promo`: content on the left, product image on the right (image stays in flow).
 * `full-background`: image or video fills the banner behind the content.
 */
export default function decorate(block) {
  const cells = [...block.querySelectorAll(':scope > div > div')]
    .filter((c) => c.textContent.trim() || c.querySelector('picture, img'));
  const media = document.createElement('div');
  media.className = 'hero-banner-media';
  const content = document.createElement('div');
  content.className = 'hero-banner-content';
  let video = null;

  cells.forEach((cell) => {
    if (isMediaCell(cell)) {
      const link = cell.querySelector('a');
      if (link && VIDEO_RE.test(link.href) && !cell.querySelector('picture')) {
        video = buildVideo(link.href);
        media.append(video);
      } else {
        media.append(...cell.querySelectorAll('picture'));
      }
    } else {
      content.append(...cell.childNodes);
    }
  });

  // A picture mixed into the content cell (e.g. a price badge) stays in the content.
  block.replaceChildren();
  if (media.children.length) block.append(media);
  if (content.childNodes.length) block.append(content);
  if (!media.children.length) block.classList.add('hero-banner-no-media');
  if (video) {
    block.classList.add('hero-banner-has-video');
    addPauseToggle(block, video);
  }
  optimizePictures(block);
}
