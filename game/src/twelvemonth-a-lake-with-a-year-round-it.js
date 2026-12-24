// TWELVEMONTH. An open world one year long, laid round a lake. Every place is a date.
// Walk on and it is next year. Walk back and it is last year. Whatever you carry, plant or meet has the age the date gives it.
import { Dial } from './map/a-map-that-matches-the-world.js';
import { Play } from './play/a-year-in-the-life-of-tib.js';
import { Journey } from './keep/the-journey-so-far.js';
import { Land } from './land/the-whole-land-put-together.js';
import { prepareFolk } from './people/thirty-six-folk.js';
import { roundTheShore, overTheGate } from './feel/the-eye-that-sees-the-whole-year.js';
import { Page } from './screens/the-page-over-the-picture.js';
import { TitlePage } from './screens/the-title-page.js';
import { Book } from './map/the-book-of-a-hundred-and-forty-four-pages.js';
import { endingFor, EndingPage } from './screens/the-thirteenth-new-year.js';
import { PictureMaker } from './look/the-picture-maker.js';
import { paintPortraits } from './things/portraits-of-things.js';
import { Hands } from './feel/hands-on-keys-and-mouse.js';
import { Sound } from './sound/a-band-that-plays-the-month.js';
import { readBookmark, takeBookmarkOut } from './keep/a-bookmark-in-the-browser.js';

const canvas = document.getElementById('land'), asked = new URLSearchParams(location.search), posed = asked.get('shot'), breathe = () => new Promise((done) => setTimeout(done, 0));
let play = null, open = 'loading', last = 0, slow = 0, fine = posed ? 2 : +(asked.get('fine') ?? 1);
await Promise.all(['700 100px "Grenze Gotisch"', '700 20px "Alegreya Sans"', '800 20px "Alegreya Sans"', '900 20px "Alegreya Sans"'].map((f) => document.fonts.load(f)));
const kept = posed ? null : readBookmark(), page = new Page(), hands = new Hands(canvas), sound = new Sound();
const title = new TitlePage({ kept: !!kept, begin, mute: () => sound.hush() }), ending = new EndingPage((again) => { if (again) afresh(); else { play.over = false; show('play'); } });
function show(what) { open = what; document.body.dataset.open = what; title.show(what === 'title' || what === 'pause' || what === 'loading', what); book?.show(what === 'book'); if (what !== 'play') hands.letGo(); }
let book = null; show('loading'); await breathe();

// the year is laid out month by month while the title page watches
const journey = new Journey(kept ?? {}); journey.met = new Set(kept?.met ?? []); journey.knowsPin = kept?.knowsPin;
const picture = new PictureMaker(canvas, fine), land = new Land(journey); let laid = 0; for (const piece of land.lay()) { title.tell(piece, laid++ / 9); await breathe(); }
title.tell('everything you can carry', 6 / 9); await breathe(); await paintPortraits(picture.renderer); title.tell('Tib', 7 / 9); await breathe(); play = new Play(journey, page, sound, land, innerWidth / innerHeight); for (const id of kept?.learnt ?? []) play.learnt.add(id);
title.tell('the map', 8 / 9); await breathe(); page.begin(play, new Dial(land.ground)); book = new Book(play); fit(); await picture.warm(land.scene, play.eye.camera); show('title');

function afresh() { takeBookmarkOut(); location.reload(); }
function begin(fresh) { sound.wake(); if (fresh && kept) { afresh(); return; } if (!page.keeps) { page.keeps = true; page.head.say('Walk round the lake and a year goes by', 12); page.openCall(14); } show('play'); }
hands.wants = () => open === 'play';
page.open = (k) => { if (k === 'map' || k === 'book') show('book'); else if (k === 'pause') show('pause'); else if (k === 'mute') sound.hush(); };
page.ending = () => { show('ending'); ending.tell(endingFor(play.journey), play.journey); sound.labour(); };
addEventListener('keydown', (e) => { if (open === 'play' || e.repeat) return; if (open === 'book' && ['KeyM', 'Tab', 'KeyJ', 'Escape', 'KeyE'].includes(e.code)) { e.preventDefault(); show('play'); hands.read(); } else if (open === 'pause' && ['Escape', 'Enter', 'KeyP'].includes(e.code)) { show('play'); hands.read(); } else if (open === 'title' && e.code === 'Enter') { e.preventDefault(); title.go(); hands.read(); } });
function fit() { picture.resize(innerWidth, innerHeight); play.eye.camera.aspect = innerWidth / innerHeight; play.eye.camera.updateProjectionMatrix(); }
addEventListener('resize', fit);
/** A slower computer gets a slightly coarser picture and never a slower horse. */
function keepUp(dt) { if (posed || asked.has('fine')) return; slow += ((dt > 0.027 ? 1 : dt < 0.019 ? -0.5 : 0) - slow * 0.02) * 0.05; if (slow > 1.6 && fine > 0.62) { fine -= 0.12; slow = 0; picture.fineness = fine; fit(); } }
function draw(dt) { play.tick(dt, open === 'play' ? hands : null, open === 'play'); if (open === 'title') { roundTheShore(play, dt); prepareFolk(play.folk) || play.company.prepare(); } if (open === 'book') book.tell(); if (open === 'ending') overTheGate(play, dt, ending.view); picture.make(land.scene, play.eye.camera, land.feet, journey.day, play.seconds); }
let photograph = null;
if (posed) { const { pose } = await import('./shots/scenes-to-photograph.js'); photograph = (name, more = {}) => pose(name, more, { play, page, book, ending, show, draw }); await photograph(posed, JSON.parse(asked.get('with') ?? '{}')); }
else requestAnimationFrame(function frame(now) { requestAnimationFrame(frame); const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; sound.follow(play, open); keepUp(dt); draw(dt); });
document.body.dataset.ready = '1'; Object.assign(window, { twelvemonth: { play, page, book, show, draw, picture, photograph } });
