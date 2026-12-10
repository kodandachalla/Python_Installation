'use strict';
const status = document.getElementById('copy-status');
let statusTimer;
function announce(message) {
  status.textContent = message;
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => { status.textContent = ''; }, 2500);
}
function fallbackCopy(text) {
  const field = document.createElement('textarea');
  field.value = text;
  field.setAttribute('readonly', '');
  field.style.cssText = 'position:fixed;left:-9999px;top:0;';
  document.body.appendChild(field);
  field.select();
  field.setSelectionRange(0, field.value.length);
  let success = false;
  try { success = document.execCommand('copy'); } finally { field.remove(); }
  if (!success) throw new Error('Clipboard unavailable');
}
for (const button of document.querySelectorAll('.copy-button')) {
  let timer;
  button.addEventListener('click', async () => {
    const code = button.closest('.code-block').querySelector('pre code');
    const text = code.textContent;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        try { await navigator.clipboard.writeText(text); } catch { fallbackCopy(text); }
      } else { fallbackCopy(text); }
      button.querySelector('span').textContent = 'Copied!';
      button.classList.add('copied');
      announce('Code copied to clipboard.');
      clearTimeout(timer);
      timer = setTimeout(() => { button.querySelector('span').textContent = 'Copy'; button.classList.remove('copied'); }, 2000);
    } catch {
      const range = document.createRange(); range.selectNodeContents(code);
      const selection = window.getSelection(); selection.removeAllRanges(); selection.addRange(range);
      announce('Code selected. Press Ctrl+C or Cmd+C to copy.');
    }
  });
}
const links = [...document.querySelectorAll('.sidebar nav a')];
const headings = [...document.querySelectorAll('.guide-section h2')];
function updateNav() {
  let current = headings[0];
  for (const heading of headings) {
    if (heading.getBoundingClientRect().top <= 130) current = heading;
    else break;
  }
  for (const link of links) {
    const active = link.hash === '#' + current.id;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', updateNav, {passive:true});
window.addEventListener('resize', updateNav);
updateNav();
for (const link of document.querySelectorAll('.mobile-contents nav a')) {
  link.addEventListener('click', () => { link.closest('details').open = false; });
}
