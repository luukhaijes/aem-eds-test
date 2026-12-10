/**
 * Chat Assistant (static)
 * Rows (all optional):
 * - intro text (e.g. "**Ask your question** the more you type, the better my answer")
 * - a row with plain short text and the word "placeholder" in the first cell
 *   (placeholder | text), or any single plain paragraph after the intro: input placeholder
 * - a row with a link: the start button; submitting follows that link
 * No chatbot integration: the input is visual and the button navigates to the link.
 */
export default function decorate(block) {
  const intro = document.createElement('div');
  intro.className = 'chat-assistant-intro';
  let placeholder = '';
  let link = null;

  [...block.children].forEach((row, idx) => {
    const cells = [...row.children].filter((c) => c.textContent.trim());
    if (!cells.length) return;
    const [first, second] = cells;
    if (cells.length === 2 && first.textContent.trim().toLowerCase() === 'placeholder') {
      placeholder = second.textContent.trim();
      return;
    }
    const a = row.querySelector('a');
    if (a && !link) {
      link = a;
      return;
    }
    if (idx > 0 && intro.children.length && !placeholder && cells.length === 1
      && !first.querySelector('strong, h1, h2, h3, h4, h5, h6, a')) {
      placeholder = first.textContent.trim();
      return;
    }
    cells.forEach((cell) => intro.append(...cell.childNodes));
  });

  const form = document.createElement('form');
  form.className = 'chat-assistant-form';
  const inputId = `chat-assistant-input-${Math.random().toString(36).slice(2, 8)}`;
  const label = document.createElement('label');
  label.className = 'chat-assistant-label';
  label.htmlFor = inputId;
  label.textContent = placeholder || 'Question';
  const input = document.createElement('input');
  input.type = 'text';
  input.id = inputId;
  input.className = 'chat-assistant-input';
  input.autocomplete = 'off';
  if (placeholder) input.placeholder = placeholder;

  const dutch = (document.documentElement.lang || '').toLowerCase().startsWith('nl');
  const clear = document.createElement('button');
  clear.type = 'button';
  clear.className = 'chat-assistant-clear';
  const clearText = document.createElement('span');
  clearText.className = 'chat-assistant-sr';
  clearText.textContent = dutch ? 'Wissen' : 'Clear';
  clear.append(clearText);
  clear.disabled = true;

  const submit = document.createElement('button');
  submit.type = 'submit';
  submit.className = 'chat-assistant-submit button primary';
  // decorative search-sparkle icon (source vfz-conversational-ai-form__search-icon)
  submit.innerHTML = '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 18 18"><path fill="currentColor" d="M16.3,17.4c-.1,0-.3,0-.4-.2l-3-3.5c-1.3,1.2-3,1.9-4.8,1.9-3.8,0-7-3.1-7-7S4.3,1.8,8.2,1.8s.5.2.5.5-.2.5-.5.5c-3.3,0-6,2.7-6,6s2.7,6,6,6,6-2.7,6-6,.2-.5.5-.5.5.2.5.5c0,1.6-.6,3.1-1.5,4.3l3,3.5c.2.2.2.5,0,.7,0,0-.2.1-.3.1Z"/><path fill="currentColor" d="M12.4,8.4c-.2,0-.4-.1-.5-.3l-.2-.7c-.3-.8-.5-1.2-.7-1.5-.2-.2-.7-.4-1.5-.7l-.7-.2c-.2,0-.3-.3-.3-.5s.1-.4.3-.5l.7-.2c.9-.3,1.2-.5,1.5-.7.2-.2.4-.7.7-1.5l.2-.7c0-.2.3-.3.5-.3h0c.2,0,.4.1.5.3l.2.7c.3.8.5,1.2.7,1.5.2.2.6.4,1.5.7l.7.2c.2,0,.3.3.3.5s-.1.4-.3.5l-.7.2c-.8.3-1.2.5-1.5.7-.2.2-.4.7-.7,1.5l-.2.7c0,.2-.3.3-.5.3ZM10.4,4.5c.6.2.9.4,1.2.7.3.3.5.7.7,1.2.2-.6.4-.9.7-1.2.3-.3.7-.5,1.2-.7-.6-.2-.9-.4-1.2-.7-.3-.3-.5-.7-.7-1.2-.2.6-.4.9-.7,1.2-.3.3-.7.5-1.2.7Z"/></svg>';
  submit.append(link ? link.textContent.trim() : 'Start');
  submit.disabled = true;

  input.addEventListener('input', () => {
    const empty = !input.value.trim();
    clear.disabled = empty;
    submit.disabled = empty;
  });
  clear.addEventListener('click', () => {
    input.value = '';
    input.dispatchEvent(new Event('input'));
    input.focus();
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (link) window.location.href = link.href;
  });

  form.append(label, input, clear, submit);
  block.replaceChildren();
  if (intro.childNodes.length) block.append(intro);
  block.append(form);
}
