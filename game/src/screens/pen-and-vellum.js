// Small helpers for writing on the page that lies over the picture.
export const el = (tag, name = '', inside = '') => { const e = document.createElement(tag); if (name) e.className = name; if (inside) e.innerHTML = inside; return e; };
export const page = () => document.getElementById('page');
export const put = (name, inside = '', tag = 'section') => page().appendChild(el(tag, name, inside));
/** Sets text only when it differs, so the browser has nothing to do most of the time. */
export const write = (node, html) => { if (node.wrote !== html) { node.innerHTML = html; node.wrote = html; } };
export const show = (node, yes) => node.classList.toggle('away', !yes);
export const clock = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
export const cap = (t) => t[0].toUpperCase() + t.slice(1);
export const key = (k) => `<kbd>${k}</kbd>`;
