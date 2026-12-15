import { readBlockConfig, toCamelCase, toClassName } from '../../scripts/aem.js';

/**
 * Applies a Section Metadata table to its section: `style` values become section classes,
 * `background` (an image link) becomes the section's full-width background image,
 * every other key becomes a data attribute. The table itself is then removed.
 * (This project's scripts/aem.js does not process section metadata in decorateSections.)
 * @param {Element} block The section-metadata block element
 */
export default function decorate(block) {
  const section = block.closest('.section');
  if (section) {
    const config = readBlockConfig(block);
    Object.entries(config).forEach(([key, value]) => {
      if (key === 'style') {
        String(value)
          .split(',')
          .map((style) => toClassName(style.trim()))
          .filter(Boolean)
          .forEach((style) => section.classList.add(style));
      } else if (key === 'background' && /^(https?:)?\/\/|^\//.test(String(value))) {
        section.style.setProperty('--section-background-image', `url("${String(value).replace(/"/g, '%22')}")`);
        section.classList.add('has-background');
      } else {
        section.dataset[toCamelCase(key)] = value;
      }
    });
    section.classList.remove('section-metadata-container');
  }
  const wrapper = block.parentElement;
  block.remove();
  if (wrapper && wrapper !== section && !wrapper.children.length) wrapper.remove();
}
