// Puts you on whatever the ground allows: the swan in deep water, your feet on the far shore, and back on the hare when it is dry.
import { RIDES, DRAGON_CARRIES_FROM } from './six-ways-to-go.js';

export class Saddle {
  constructor(journey, walker, company) { this.journey = journey; this.walker = walker; this.company = company; this.dry = 'foot'; this.wait = 0; this.sat = ''; }
  owns(id) { return this.journey.rides.has(id) && (id !== 'dragon' || this.journey.year >= DRAGON_CARRIES_FROM); }
  can(id) { return this.owns(id) && this.walker.suits(id); }
  /** You asked for this one. */
  choose(id) { if (!this.can(id)) return false; if (!RIDES[id].water) this.dry = id; this.sit(id); return true; }
  sit(id) { if (this.sat === id) return; this.sat = this.walker.ride = id; this.company.ride(id); this.walker.squash = 0.55; this.walker.charge = 0; if (!RIDES[id].flies && this.walker.air >= 1) this.walker.air = 0.01; this.changed = id; this.wait = 0; }
  /** The land decided for you. */
  tick(dt, push) {
    const w = this.walker, r = RIDES[w.ride], f = w.foot(w.x, w.z), wet = f.on === 'water', best = this.can(this.dry) ? this.dry : this.can('hare') ? 'hare' : 'foot';
    if (w.ride === 'dragon' && !this.owns('dragon')) { this.dry = 'foot'; return this.sit('foot'); }
    if (r.flies) return;
    if (r.water) { this.wait = wet && f.depth > 0.35 ? 0 : this.wait + dt; if (this.wait > 0.12) this.sit(best); return; }
    if (wet && f.depth > 0.9) { this.wait = 0; return this.sit(this.owns('swan') ? 'swan' : 'foot'); }
    if (r.snow && !w.suits('sledge')) { this.wait += dt; if (this.wait > 0.5) { this.dry = this.owns('hare') ? 'hare' : 'foot'; this.sit(this.dry); } return; }
    const a = w.foot(w.x + Math.sin(w.heading) * 2.6, w.z - Math.cos(w.heading) * 2.6);
    if (push > 0.4 && w.ride !== 'foot' && a.on === 'water' && a.depth > 1 && w.speed < 5) { this.wait += dt; if (this.wait > 0.22) { this.sit(this.owns('swan') ? 'swan' : 'foot'); w.x += Math.sin(w.heading) * 3; w.z -= Math.cos(w.heading) * 3; w.speed = 5; } return; }
    this.wait = 0; if (w.ride === 'foot' && this.dry !== 'foot' && !wet && w.air <= 0 && this.can(this.dry)) this.sit(this.dry);
  }
}
