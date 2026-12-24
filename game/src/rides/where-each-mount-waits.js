// Until you have climbed on, each mount stands by the road on its own day of the year: the hare in March, the swan in July.
import { RIDES } from './six-ways-to-go.js';
import { dayNamed, placeOn, angleOfDay } from '../date/every-place-is-a-date.js';

export const STABLES = Object.entries(RIDES).filter(([, r]) => r.from).map(([id, r]) => {
  const day = dayNamed(...r.from) + 0.5;
  return { id, ride: r, day, ...placeOn(day, r.out), turn: -angleOfDay(day) };
});
export class Waiting {
  constructor(ground, company, group) {
    this.group = group; this.company = company;
    // the dragon needs no stable: it is sitting in its own nest, and everybody can see it
    this.stood = STABLES.filter((s) => s.id !== 'dragon').map((s, i) => ({ ...s, y: s.ride.water ? 0.02 : ground.heightAt(s.x, s.z), seed: i * 2.1, figure: null }));
  }
  /** Shows the ones that are near and still nobody's. They shift about, and hop when you come close. */
  tick(dt, seconds, me, journey) {
    for (const s of this.stood) {
      const d = Math.hypot(s.x - me.x, s.z - me.z), here = d < 190 && !journey.rides.has(s.id);
      if (!here) { if (s.figure && this.company.riding !== s.id && s.figure.root.parent === this.group) this.group.remove(s.figure.root); continue; }
      const f = (s.figure ??= this.company.mount(s.id)); if (f.root.parent !== this.group) this.group.add(f.root);
      const eager = Math.max(0, 1 - d / 34), hop = s.id === 'hare' ? Math.max(0, Math.sin(seconds * 5.2)) * eager * 0.55 : 0, bob = s.ride.water ? Math.sin(seconds * 1.1 + s.seed) * 0.05 : 0;
      f.root.position.set(s.x, s.y + hop + bob, s.z); f.root.rotation.set(0, s.turn + Math.PI * 0.42 + Math.sin(seconds * 0.23 + s.seed) * 0.12, 0); f.root.scale.setScalar(f.size ?? 1);
      f.move(seconds * 0.6, 0.02 + eager * 0.06, 0, dt, Math.sin(seconds * 0.4 + s.seed) * 0.5, me);
    }
  }
}
