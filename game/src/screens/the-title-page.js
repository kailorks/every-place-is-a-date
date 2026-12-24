// The title page. The land turns slowly behind it, so you have seen the whole year before you take a step.
import { put, write, show, key } from './pen-and-vellum.js';

const CONTROLS = [[`${key('W')}${key('A')}${key('S')}${key('D')}`, 'walk'], [key('Mouse'), 'look'], [key('Shift'), 'hurry'], [key('Space'), 'leap'], [key('E'), 'take, give, talk'], [`${key('1')}–${key('6')}`, 'mounts'], [key('V'), 'look far'], [key('Q'), 'choose a way'], [key('R'), 'another wish'], [key('M'), 'the book']];
export class TitlePage {
  constructor({ kept, begin, mute }) {
    this.begin = begin; this.kept = kept; this.box = put('title-page', `<h1>Twelvemonth</h1><h2>Walk round the lake and a year goes by.<br>Walk back and it is last year.</h2><div class="go"></div><dl>${CONTROLS.map(([k, what]) => `<div><dt>${k}</dt><dd>${what}</dd></div>`).join('')}</dl>`); this.go_ = this.box.querySelector('.go'); this.angle = 0;
    this.box.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.do === 'new') begin(true); else if (b.dataset.do === 'mute') { mute(); b.textContent = b.textContent === 'Quiet' ? 'Sound' : 'Quiet'; } else begin(false); });
  }
  go() { this.begin(false); }
  show(yes, how) { show(this.box, yes); this.box.dataset.how = how; if (how !== 'loading') write(this.go_, how === 'pause' ? '<button data-do="on">Walk on</button><button data-do="new" class="less">Begin again</button><button data-do="mute" class="less">Quiet</button>' : this.kept ? '<button data-do="on">Walk on</button><button data-do="new" class="less">Begin again</button>' : '<button data-do="on">Set out</button>'); }
  /** Twelve letters light up, one after another, while the year is laid out. */
  tell(piece, part) { write(this.go_, `<p class="laying">${[...'JFMAMJJASOND'].map((m, i) => `<b class="${i < part * 12 ? 'lit' : ''}">${m}</b>`).join('')}<span>laying out ${piece}</span></p>`); }
}
