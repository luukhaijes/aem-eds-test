/*
 * Embed Video
 * Based on the block collection embed block. Supports YouTube, Vimeo, direct video files
 * (.mp4/.webm), Scene7 HTML5 viewers and a generic iframe fallback.
 * An optional image is a click-to-play poster.
 * DOM is built with createElement: head.html enforces Trusted Types, so innerHTML is not allowed.
 */

const VIDEO_RE = /\.(mp4|webm)(\?|#|$)/i;
const DEFAULT_ALLOW = 'autoplay; fullscreen; picture-in-picture; encrypted-media';
const POSTER_WIDTHS = [750, 1200, 1880];

function createFrame(src, title, allow = DEFAULT_ALLOW) {
  const wrapper = document.createElement('div');
  wrapper.className = 'embed-video-frame';
  const iframe = document.createElement('iframe');
  iframe.src = src;
  iframe.allow = allow;
  iframe.allowFullscreen = true;
  iframe.title = title;
  iframe.loading = 'lazy';
  wrapper.append(iframe);
  return wrapper;
}

function embedYoutube(url, autoplay, title) {
  const usp = new URLSearchParams(url.search);
  let vid = usp.get('v') ? encodeURIComponent(usp.get('v')) : '';
  if (url.hostname.includes('youtu.be')) [, vid] = url.pathname.split('/');
  if (!vid && url.pathname.startsWith('/embed/')) [, , vid] = url.pathname.split('/');
  const suffix = autoplay ? '&mute=1&autoplay=1' : '';
  return createFrame(`https://www.youtube.com/embed/${vid}?rel=0${suffix}`, title || 'Content from YouTube');
}

function embedVimeo(url, autoplay, title) {
  const video = url.pathname.split('/').filter(Boolean).pop();
  const suffix = autoplay ? '?muted=1&autoplay=1' : '';
  return createFrame(`https://player.vimeo.com/video/${video}${suffix}`, title || 'Content from Vimeo');
}

function embedFile(url, autoplay) {
  const wrapper = document.createElement('div');
  wrapper.className = 'embed-video-frame';
  const video = document.createElement('video');
  video.controls = true;
  video.playsInline = true;
  video.preload = 'metadata';
  if (autoplay) {
    video.autoplay = true;
    video.muted = true;
  }
  const source = document.createElement('source');
  source.src = url.href;
  source.type = `video/${url.pathname.match(VIDEO_RE)?.[1]?.toLowerCase() || 'mp4'}`;
  video.append(source);
  wrapper.append(video);
  return wrapper;
}

function loadEmbed(block, link, autoplay, title) {
  if (block.classList.contains('embed-video-is-loaded')) return;
  let url;
  try {
    url = new URL(link, window.location.href);
  } catch (e) {
    return;
  }
  let content;
  if (/youtube|youtu\.be/.test(url.hostname)) {
    content = embedYoutube(url, autoplay, title);
    block.classList.add('embed-video-youtube');
  } else if (/vimeo/.test(url.hostname)) {
    content = embedVimeo(url, autoplay, title);
    block.classList.add('embed-video-vimeo');
  } else if (VIDEO_RE.test(url.pathname)) {
    content = embedFile(url, autoplay);
    block.classList.add('embed-video-file');
  } else {
    if (/scene7\.com$/.test(url.hostname)) block.classList.add('embed-video-scene7');
    content = createFrame(url.href, title || `Content from ${url.hostname}`, 'autoplay; fullscreen; encrypted-media');
  }
  block.replaceChildren(content);
  block.classList.add('embed-video-is-loaded');
  const frame = content.querySelector('iframe, video');
  if (autoplay && frame) frame.focus({ preventScroll: true });
}

/**
 * Scene7 /is/image/ rejects `fit=` without `wid`/`hei` (HTTP 403), which is how the
 * source poster URL is authored. Serve sized renditions instead.
 */
function fixScene7Poster(picture, img) {
  let url;
  try {
    url = new URL(img.getAttribute('src'), window.location.href);
  } catch (e) {
    return;
  }
  if (!/scene7\.com$/.test(url.hostname) || !url.pathname.includes('/is/image/')) return;
  const params = url.searchParams;
  if (params.has('wid') || params.has('hei')) return;
  const sized = (wid) => {
    const u = new URL(url.href);
    u.searchParams.set('wid', wid);
    return u.href;
  };
  picture.querySelectorAll('source').forEach((s) => s.remove());
  img.src = sized(POSTER_WIDTHS[POSTER_WIDTHS.length - 1]);
  img.srcset = POSTER_WIDTHS.map((w) => `${sized(w)} ${w}w`).join(', ');
  img.sizes = '(width >= 1200px) 941px, (width >= 900px) 83vw, 100vw';
}

/**
 * One cell with the video link; optionally a poster image (same or separate cell).
 */
export default function decorate(block) {
  const placeholder = block.querySelector('picture');
  const anchor = block.querySelector('a');
  const link = anchor ? anchor.href : block.textContent.trim();
  if (!link) return;
  const posterImg = placeholder?.querySelector('img');
  const title = posterImg?.alt?.trim() || '';
  block.textContent = '';

  if (placeholder) {
    if (posterImg) fixScene7Poster(placeholder, posterImg);
    const wrapper = document.createElement('div');
    wrapper.className = 'embed-video-placeholder';
    const play = document.createElement('button');
    play.type = 'button';
    play.className = 'embed-video-play';
    play.setAttribute('aria-label', title ? `Play video: ${title}` : 'Play video');
    wrapper.append(placeholder, play);
    wrapper.addEventListener('click', () => loadEmbed(block, link, true, title));
    block.append(wrapper);
  } else {
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        observer.disconnect();
        loadEmbed(block, link, false, title);
      }
    });
    observer.observe(block);
  }
}
