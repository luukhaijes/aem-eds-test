/* eslint-disable */
/* global WebImporter */

/**
 * chat-assistant
 * Authoring table (blocks/chat-assistant, static block):
 *   row 1: intro text (bold lead + text)
 *   row 2: placeholder | input placeholder text
 *   row 3: start button link (submitting follows the link)
 * Source: Ziggy AI smart search card (div.smart-search > section.vfz-conversational-ai-form):
 * label.vfz-input__label (intro), input[placeholder], button[type=submit] (label).
 * The source submits in JS and has no link; the form action is used when present, otherwise the
 * customer-service page itself (https://www.ziggo.nl/klantenservice).
 */

const FALLBACK_HREF = 'https://www.ziggo.nl/klantenservice';
const clean = (t) => (t || '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim();

export default function parse(element, { document }) {
  const cells = [];
  const form = element.querySelector('.vfz-conversational-ai-form form, form') || element;

  // intro: "<strong>Stel je vraag want ik help je graag!</strong> Hoe meer jij typt, ..."
  const label = form.querySelector('label.vfz-input__label, label');
  if (label && clean(label.textContent)) {
    const p = document.createElement('p');
    label.childNodes.forEach((n) => {
      if (n.nodeType === 3) {
        p.append(n.textContent.replace(/\s+/g, ' '));
      } else if (n.nodeType === 1 && /^(STRONG|B)$/.test(n.tagName)) {
        const strong = document.createElement('strong');
        strong.textContent = clean(n.textContent);
        p.append(strong);
      } else if (n.nodeType === 1 && !n.classList.contains('sr-only')) {
        p.append(n.textContent);
      }
    });
    p.normalize();
    if (p.firstChild && p.firstChild.nodeType === 3) p.firstChild.textContent = p.firstChild.textContent.trimStart();
    if (p.lastChild && p.lastChild.nodeType === 3) p.lastChild.textContent = p.lastChild.textContent.trimEnd();
    cells.push([p]);
  }

  // placeholder | text
  const input = form.querySelector('input[placeholder], textarea[placeholder]');
  const placeholder = input ? clean(input.getAttribute('placeholder')) : '';
  if (placeholder) cells.push(['placeholder', placeholder]);

  // start button: filled primary button -> <strong><a>
  const submit = form.querySelector('button[type="submit"], .vfz-conversational-ai-form__submit-button, a.btn[href]');
  const buttonLabel = submit ? clean([...submit.childNodes]
    .filter((n) => n.nodeType === 3 || (n.nodeType === 1 && !n.matches('svg, .sr-only, .icon')))
    .map((n) => n.textContent).join(' ')) : '';
  if (buttonLabel) {
    const a = document.createElement('a');
    const action = (submit.matches('a') && submit.getAttribute('href')) || (form.getAttribute && form.getAttribute('action'));
    a.href = action || FALLBACK_HREF;
    a.textContent = buttonLabel;
    const p = document.createElement('p');
    const cls = [...submit.classList];
    if (cls.some((c) => /^btn-(primary|dark)$/.test(c))) {
      const strong = document.createElement('strong');
      strong.append(a);
      p.append(strong);
    } else if (cls.some((c) => /^btn-(secondary|outline(-[a-z]+)?)$/.test(c))) {
      const em = document.createElement('em');
      em.append(a);
      p.append(em);
    } else {
      p.append(a);
    }
    cells.push([p]);
  }

  // keep a rectangular table: single-cell rows get an empty second cell
  const width = Math.max(1, ...cells.map((r) => r.length));
  cells.forEach((r) => { while (r.length < width) r.push(''); });

  const block = WebImporter.Blocks.createBlock(document, { name: 'chat-assistant', cells });
  element.replaceWith(block);
}
