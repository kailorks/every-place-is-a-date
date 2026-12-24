// Speech on a curling scroll, prompts by your hand, and news that rises and goes.
import { put, write, show } from './pen-and-vellum.js';

export class Words {
  constructor() { this.scroll = put('scroll away'); this.prompt = put('prompt away'); this.news = put('news'); this.until = 0; }
  say(who, line, seconds = 5.5, tone = '') { write(this.scroll, `<b>${who}</b><p>${line}</p>`); this.scroll.dataset.tone = tone; show(this.scroll, true); this.until = performance.now() + seconds * 1000; }
  hush() { this.until = 0; show(this.scroll, false); }
  /** What your hand could do, hung over the person or thing it would do it to, and kept clear of the cards. */
  offer(html, at) {
    show(this.prompt, !!html); if (!html) return; write(this.prompt, html);
    const [x, y] = at ?? [0.5, 0.5], hold = (v, a, b) => Math.max(a, Math.min(b, v)); this.prompt.style.left = `${(hold(x, 0.17, 0.80) * 100).toFixed(2)}%`; this.prompt.style.top = `${(hold(y, 0.27, 0.58) * 100).toFixed(2)}%`;
  }
  tellNews(html, kind = '') { const n = document.createElement('p'); n.className = kind; n.innerHTML = html; this.news.append(n); setTimeout(() => n.classList.add('go'), 4200); setTimeout(() => n.remove(), 5000); while (this.news.children.length > 4) this.news.firstChild.remove(); }
  tick() { if (this.until && performance.now() > this.until) this.hush(); }
}
