import { createOptimizedPicture } from '../../scripts/aem.js';

// UI strings (the site is Dutch; same labels as the source carousel)
const LABELS = {
  prev: 'Laat vorige zien',
  next: 'Laat volgende zien',
  pause: 'Pauzeren',
  play: 'Afspelen',
  tileCta: 'Bekijk meer',
};

const PAUSE_TEXT = /^(pauzeren|pauze|pause)$/i;

function optimizePictures(scope) {
  scope.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
  });
}

let carouselId = 0;

/** A paragraph that only holds one link is the slide's call to action. */
function markCta(cell) {
  cell.querySelectorAll('p').forEach((p) => {
    const links = p.querySelectorAll('a[href]');
    if (links.length !== 1 || p.querySelector('picture, img')) return;
    if (p.textContent.trim() !== links[0].textContent.trim()) return;
    p.classList.add('carousel-showcase-cta-wrapper');
    links[0].classList.add('carousel-showcase-cta');
  });
}

function createSlide(row, index, id) {
  const slide = document.createElement('li');
  slide.className = 'carousel-showcase-slide';
  slide.id = `carousel-showcase-${id}-slide-${index}`;
  slide.dataset.slideIndex = index;
  const cells = [...row.children].filter((c) => c.textContent.trim() || c.querySelector('picture, img'));
  cells.forEach((cell) => {
    const pictureOnly = cell.querySelector('picture') && !cell.textContent.trim();
    const linkedPicture = cell.querySelector('picture') && cell.querySelectorAll('a').length === 1
      && !cell.querySelector('h1, h2, h3, h4, h5, h6') && cell.textContent.trim() === cell.querySelector('a').textContent.trim();
    if ((pictureOnly || linkedPicture) && !slide.querySelector('.carousel-showcase-slide-image')) {
      cell.className = 'carousel-showcase-slide-image';
    } else {
      cell.className = 'carousel-showcase-slide-content';
      markCta(cell);
    }
    slide.append(cell);
  });
  const heading = slide.querySelector('h1, h2, h3, h4, h5, h6');
  if (heading && heading.id) slide.setAttribute('aria-labelledby', heading.id);
  return slide;
}

function bindArrows(block, track, slides) {
  const nav = document.createElement('div');
  nav.className = 'carousel-showcase-nav';
  nav.innerHTML = `
    <button type="button" class="carousel-showcase-prev" aria-label="${LABELS.prev}" aria-controls="${track.id}"></button>
    <button type="button" class="carousel-showcase-next" aria-label="${LABELS.next}" aria-controls="${track.id}"></button>`;
  const prev = nav.querySelector('.carousel-showcase-prev');
  const next = nav.querySelector('.carousel-showcase-next');
  const step = () => {
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    return slides[0] ? slides[0].getBoundingClientRect().width + gap : track.clientWidth;
  };
  const update = () => {
    prev.disabled = track.scrollLeft <= 1;
    next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
  };
  const behavior = () => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');
  prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: behavior() }));
  next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: behavior() }));
  track.addEventListener('scroll', update, { passive: true });

  // the default (centered) look opens on the second slide, so both neighbours peek in
  const centered = !block.classList.contains('caption-below') && slides.length > 2;
  let positioned = !centered;
  const observer = new ResizeObserver(() => {
    if (!track.clientWidth) return;
    if (!positioned) {
      positioned = true;
      const slide = slides[1];
      track.scrollLeft = slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2;
    }
    update();
  });
  observer.observe(track);
  return nav;
}

/** Pause/play toggle for every auto-scroll strip in the section. */
function createPauseButton(block, source) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'carousel-showcase-pause';
  button.setAttribute('aria-pressed', 'false');
  const pauseLabel = (source && source.textContent.trim()) || LABELS.pause;
  button.setAttribute('aria-label', pauseLabel);
  button.addEventListener('click', () => {
    const paused = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', String(paused));
    button.setAttribute('aria-label', paused ? LABELS.play : pauseLabel);
    const scope = block.closest('.section') || block;
    scope.querySelectorAll('.carousel-showcase.auto-scroll').forEach((strip) => {
      strip.classList.toggle('carousel-showcase-paused', paused);
    });
  });
  return button;
}

/**
 * Auto-scroll strips share one controls row (the "see all" link and the pause
 * button). Authors place it as default content right after the last strip:
 * a link paragraph and a "Pauzeren" paragraph. The strip just before it adopts
 * both; a strip in a section without one gets its own pause button.
 */
function buildControls(block, controlRows) {
  const section = block.closest('.section');
  const isPause = (p) => !p.querySelector('a, picture, img') && PAUSE_TEXT.test(p.textContent.trim());
  const controls = document.createElement('div');
  controls.className = 'carousel-showcase-controls';

  let pauseSource = null;
  let items = controlRows.flatMap((row) => [...row.querySelectorAll('p')]);
  if (!items.length && !controlRows.length) {
    const next = block.closest('.carousel-showcase-wrapper')?.nextElementSibling;
    if (next && next.classList.contains('default-content-wrapper')
      && [...next.querySelectorAll('p')].some(isPause)) {
      const children = [...next.children];
      // adopt the whole row only when it is just links + the pause label
      const controlsOnly = children.every((el) => el.tagName === 'P'
        && (isPause(el) || el.querySelector('a[href]')));
      items = controlsOnly ? children : children.filter((el) => el.tagName === 'P' && isPause(el));
    }
  }
  items.forEach((el) => {
    if (el.tagName === 'P' && isPause(el)) {
      pauseSource = el;
    } else if (el.tagName === 'P' && el.querySelector('a[href]')) {
      el.classList.add('carousel-showcase-controls-link');
      controls.append(el);
    }
  });
  if (pauseSource) {
    controls.append(createPauseButton(block, pauseSource));
    const wrapper = pauseSource.closest('.default-content-wrapper');
    pauseSource.remove();
    if (wrapper && !wrapper.children.length) wrapper.remove();
  } else {
    // a later strip in this section adopts the authored control
    const sectionPause = section && [...section.querySelectorAll('.default-content-wrapper p')].some(isPause);
    const sectionButton = section && section.querySelector('.carousel-showcase-pause');
    if (!sectionPause && !sectionButton) controls.append(createPauseButton(block));
  }
  if (controls.children.length) block.append(controls);
}

/**
 * Carousel Showcase
 * One row per slide: image | content (heading, text, link). Content is optional.
 * Default: large centered slides with content over the image and prev/next arrows.
 * `caption-below`: several slides per view with the caption under the image.
 * `auto-scroll`: continuously scrolling strip of tiles with an optional badge
 * (pauses on hover/focus and via the pause button; static with reduced motion).
 */
export default function decorate(block) {
  carouselId += 1;
  const id = carouselId;
  block.id = block.id || `carousel-showcase-${id}`;
  block.setAttribute('role', 'region');
  block.setAttribute('aria-roledescription', 'Carousel');
  const autoScroll = block.classList.contains('auto-scroll');

  const viewport = document.createElement('div');
  viewport.className = 'carousel-showcase-viewport';
  const track = document.createElement('ul');
  track.className = 'carousel-showcase-slides';
  track.id = `carousel-showcase-${id}-slides`;

  const controlRows = [];
  [...block.children].forEach((row, i) => {
    // rows without any image are not slides (e.g. a "see all" link / pause label)
    if (autoScroll && !row.querySelector('picture, img')) {
      if (row.textContent.trim()) controlRows.push(row);
      return;
    }
    const slide = createSlide(row, i, id);
    if (slide.children.length) track.append(slide);
  });
  viewport.append(track);
  block.replaceChildren(viewport);
  optimizePictures(block);

  const slides = [...track.children];
  if (autoScroll) {
    slides.forEach((slide) => {
      const link = slide.querySelector('.carousel-showcase-slide-image a[href]');
      if (link) {
        const cta = document.createElement('span');
        cta.className = 'carousel-showcase-tile-cta';
        cta.setAttribute('aria-hidden', 'true');
        cta.textContent = LABELS.tileCta;
        link.append(cta);
      }
    });
    // duplicate the tiles once so the CSS marquee can loop seamlessly
    slides.forEach((slide) => {
      const clone = slide.cloneNode(true);
      clone.removeAttribute('id');
      clone.setAttribute('aria-hidden', 'true');
      clone.querySelectorAll('a, button').forEach((el) => el.setAttribute('tabindex', '-1'));
      track.append(clone);
    });
    track.style.setProperty('--carousel-showcase-count', slides.length);
    buildControls(block, controlRows);
    return;
  }

  if (slides.length > 1) {
    const nav = bindArrows(block, track, slides);
    if (block.classList.contains('caption-below')) block.append(nav);
    else block.prepend(nav);
  }
}
