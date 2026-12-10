/* eslint-disable */
/* global WebImporter */

/**
 * columns-question
 * Authoring table: one row -> question text | answer links (pill buttons).
 * Sources:
 *  - div.hero-container > section.bg-dark with a text cell and one or more button cells
 *  - div.user-identification-bar: p.z-user-identification-bar__text + <button> answers (no href;
 *    the source toggles personalisation in JS), rebuilt as '#' links so they stay pill buttons
 *  - div.hero-container with div.tagList (a.vfz-tag-list__tag pills, no question)
 *    -> 'columns-question (dark)' (catalog variant v_a29a1d2cfcfb)
 */

function cleanLink(document, a) {
  const link = document.createElement('a');
  link.href = a.getAttribute('href') || '';
  const title = a.querySelector('.btn-title');
  link.textContent = (title ? title.textContent : a.textContent).replace(/\s+/g, ' ').trim();
  return link;
}

export default function parse(element, { document }) {
  const cells = [];

  const question = [];
  element.querySelectorAll('.text.parbase p, .text.parbase h2, .text.parbase h3, p.z-user-identification-bar__text').forEach((p) => {
    if (!p.textContent.trim()) return;
    const el = document.createElement(p.tagName.toLowerCase());
    el.textContent = p.textContent.replace(/\s+/g, ' ').trim();
    question.push(el);
  });

  const answers = [];
  element.querySelectorAll('.button a[href], a.btn[href]').forEach((a) => {
    if (answers.some((x) => x.src === a)) return;
    answers.push({ src: a, link: cleanLink(document, a) });
  });
  // user identification bar: answers are JS buttons without a target
  element.querySelectorAll('.z-user-identification-bar__action-buttons button').forEach((btn) => {
    const t = btn.textContent.replace(/\s+/g, ' ').trim();
    if (!t) return;
    const link = document.createElement('a');
    link.href = '#';
    link.textContent = t;
    answers.push({ src: btn, link });
  });
  const answerCell = answers.map((x) => {
    const p = document.createElement('p');
    p.append(x.link);
    return p;
  });

  cells.push([question.length ? question : '', answerCell.length ? answerCell : '']);

  const isDark = !!element.querySelector('.tagList .vfz-tag-list');
  const name = isDark ? 'columns-question (dark)' : 'columns-question';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
