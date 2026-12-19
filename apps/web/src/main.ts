import './themes/sheets.ts';
import { diag, diagEnvironment, diagPanel } from './diag.ts';
diagEnvironment();
import { audio } from './audio.ts';
import { INSTRUMENT_INFO, midiName, type InstrumentId } from '@piano-model/engine';
import { ComputerKeys, createKeyboard } from './ui/keyboard.ts';
import { h, looksWith, sign, type View } from './ui/dom.ts';
import { pedal } from './ui/controls.ts';
import { MidiPlayer } from './ui/player.ts';
import { ensemble } from './orchestra/ensemble.ts';
import { isKeyboard } from './orchestra/assign.ts';
import { keysRange } from './orchestra/keys.ts';
import { keysForControl } from './ui/keys-for.ts';
import { PIECES } from './orchestra/pieces.ts';
import { installTips } from './ui/tip.ts';
import { themePick } from './ui/theme-pick.ts';
import { THEMES, onTheme, setTheme, theme } from './themes/index.ts';
import { drawersReady } from './themes/drawers.ts';
import { stageView } from './views/stage.ts';
import { startNav } from './nav.ts';
import { look } from './look.ts';
import type { Page } from './address.ts';

/** The name in the browser tab. Nothing on the page itself names it: the instrument speaks. */
export const WORDMARK = 'Instruments';

const app = document.getElementById('app')!;
const keys = new ComputerKeys();
const keyboard = createKeyboard();

// ---------------------------------------------------------------- fallboard (above the keys)
const sustainPedal = pedal('sustain', 'Sustain pedal (hold; Space on a keyboard, CC64 on MIDI)', (v) => audio.sustain(v));
const softPedal = pedal('soft', 'Una corda (hold; Shift on a keyboard, CC67 on MIDI)', (v) => audio.soft(v));
// the middle pedal: a grand's sostenuto, an upright's practice muffler (named for the piano shown)
const middlePedal = pedal('sost.', 'Sostenuto (hold; B on a keyboard, CC66 on MIDI)', (v) => audio.sostenuto(v));
let pedalsFor = '';
const syncPedals = () => {
  const up = audio.preset === 'upright' || audio.preset === 'honky-tonk';
  const key = `${audio.instrument}:${up}`;
  if (key === pedalsFor) return;
  pedalsFor = key;
  middlePedal.rename(up ? 'muffler' : 'sost.', up ? 'Practice muffler: a felt strip between hammers and strings (hold; B on a keyboard, CC66 on MIDI)' : 'Sostenuto: holds the dampers of the keys down when pressed (hold; B on a keyboard, CC66 on MIDI)');
  softPedal.rename('soft', up ? 'Soft pedal: the hammers rest nearer the strings (hold; Shift on a keyboard, CC67 on MIDI)' : 'Una corda: the action shifts, the hammers miss a string (hold; Shift on a keyboard, CC67 on MIDI)');
};
const knobSlot = h('div', { class: 'knobs', role: 'group', 'aria-label': 'Physical controls' });
const knobToggle = sign(h('button', { class: 'knob-toggle', type: 'button', 'aria-label': 'Show the knobs', 'aria-expanded': 'false', 'data-tip': 'knobs' }), 'knobs');
knobToggle.addEventListener('click', () => {
  const open = document.documentElement.toggleAttribute('data-knobs');
  knobToggle.setAttribute('aria-expanded', String(open));
});
// octave: shifts the computer keys (Z/X or −/=) and brings the on-screen keys along
const octDown = sign(h('button', { class: 'oct-btn', type: 'button', 'aria-label': 'Octave down', 'data-tip': 'octave down · Z', onclick: () => keys.octave(-1) }), 'prev');
const octUp = sign(h('button', { class: 'oct-btn', type: 'button', 'aria-label': 'Octave up', 'data-tip': 'octave up · X', onclick: () => keys.octave(1) }), 'next');
const octLabel = h('span', { class: 'oct-label', 'aria-live': 'polite' });
const octave = h('div', { class: 'octave', role: 'group', 'aria-label': 'Octave' }, octDown, octLabel, octUp);
// an ensemble: in the knobs' place, the instruments the keys play (a phone: behind one button)
const keysFor = keysForControl();
const fallboard = h(
  'div',
  { class: 'fallboard' },
  h('div', { class: 'pedals' }, sustainPedal.el, softPedal.el, middlePedal.el),
  octave,
  knobToggle,
  knobSlot,
  keysFor.toggle,
  keysFor.el,
);
// (over the keys, a thin strip of all 88 with a window on those in view: it slides them)
const dock = h('footer', { class: 'dock' }, fallboard, keyboard.map, keyboard.el);

// ---------------------------------------------------------------- header: pilot lamp and two quiet links
const lampText = h('span', { class: 'lamp-text' }, 'tap a key');
const midiText = h('span', { class: 'midi' });
const srStatus = h('span', { class: 'sr' }, '');
const status = h('div', { class: 'status', 'aria-live': 'polite' }, h('i', { class: 'lamp' }), lampText, midiText, srStatus);
// (each page has its own address: nav.ts; "player" goes to the stage as it is: the instrument or the
// orchestra that was on it. It is one of the pages' links, and shown only on the other two pages)
const playerLink = h('a', { class: 'to-stage', href: '/', 'data-route': 'stage', hidden: true }, 'player');
const links = [
  playerLink,
  h('a', { href: '/measurements', 'data-route': 'measurements' }, 'measurements'),
  h('a', { href: '/notes', 'data-route': 'notes' }, 'notes'),
];
// (the stage puts its picker and its view's tools in the bar while it shows: views/stage.ts)
const pickSlot = h('div', { class: 'top-pick' });
const toolSlot = h('div', { class: 'top-tools' });
// (the theme button: one sign, in every page's bar; ui/theme-pick.ts)
const header = h('header', { class: 'top' }, pickSlot, h('span', { class: 'spacer' }), toolSlot, status, h('nav', { class: 'links', 'aria-label': 'Pages' }, links), themePick());
const main = h('main', { id: 'main' });
// (for a keyboard and a screen reader, in the looks that have them (themes/types.ts `Chrome.skip`): the
// page's name, which nothing shows, and a way past the bar's two dozen stops to the stage, which can then
// be given the focus; under any other look neither is there)
const skipIn = looksWith((t) => t.chrome.skip);
const title = h('h1', { class: 'sr', 'data-themes': skipIn }, WORDMARK);
const skip = h('a', { class: 'skip', href: '#main', 'data-themes': skipIn }, 'Skip to the instrument');
onTheme((t) => (t.chrome.skip ? main.setAttribute('tabindex', '-1') : main.removeAttribute('tabindex')), true);
// drop a .mid file anywhere to hear it (an ensemble's file on an ensemble)
const player = new MidiPlayer();
app.append(skip, title, header, main, player.el, dock);

/** A page whose code loads when it is first opened (its own chunk: the stage's first load does not
 *  carry it). Its box stands in until then; left before it has loaded, it is never made. */
function lazyView(load: () => Promise<() => View>): View {
  const el = h('div', { class: 'view' });
  let v: View | null = null;
  let on = false;
  return {
    el,
    dock: false,
    mount() {
      on = true;
      void load().then((make) => {
        if (!on) return;
        v = make();
        el.replaceWith(v.el);
        v.mount?.();
      });
    },
    unmount() {
      on = false;
      v?.unmount?.();
    },
  };
}
const routes: Record<Page, { title: string; make: () => View }> = {
  stage: { title: '', make: () => stageView(keyboard, knobSlot, player, { pick: pickSlot, tools: toolSlot }) },
  measurements: { title: 'Measurements', make: () => lazyView(() => import('./views/measure.ts').then((m) => m.measureView)) },
  notes: { title: 'Notes', make: () => lazyView(() => import('./views/notes.ts').then((m) => m.notesView)) },
};

let current: View | null = null;
/** The keys on the screen or not (look.ts `keysOnScreen`). An address opened with keys=0 has none: no
 *  fallboard and no keys, the stage has their room. With ui=0 the stage is all there is, the bar, the band
 *  and the file player gone (panel.css), and its keys with it only under a piano drawn flat, or as keys=1
 *  asks: so they follow the stage (another instrument, the Orchestra, the look). */
function syncKeys(): void {
  look.solo = ensemble.active ? null : audio.instrument;
  const on = look.keysShown;
  const was = dock.hidden;
  dock.hidden = !current?.dock || !on;
  // (keys that come onto the screen show the octave the computer keys play, as at the start: kept off it
  // until now, a phone's would be at the bottom of the compass)
  if (was && !dock.hidden) requestAnimationFrame(() => keyboard.scrollToMidi(keys.base + 6));
  document.documentElement.toggleAttribute('data-nokeys', !on);
  document.documentElement.toggleAttribute('data-noui', !look.ui);
}
// (the instrument is the one coming as soon as it is asked for: after the event that says so)
const syncSoon = () => queueMicrotask(syncKeys);
audio.instrumentChanging.on(syncSoon);
audio.instrumentChanged.on(syncSoon);
ensemble.changed.on(syncSoon);
look.on(syncKeys);
function render(id: Page): void {
  const r = routes[id];
  current?.unmount?.();
  current = r.make();
  main.replaceChildren(current.el);
  syncKeys();
  document.documentElement.dataset.route = id;
  // The lamp, its words and the MIDI socket are the stage's: Measurements and Notes have no keys to tap
  // and nothing to play, so there the bar has none of them (the sound and MIDI themselves go on), and
  // the way back to the stage instead.
  status.hidden = id !== 'stage';
  playerLink.hidden = id === 'stage';
  links.forEach((a) => (a !== playerLink && a.dataset.route === id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  document.title = r.title ? `${r.title} · ${WORDMARK}` : WORDMARK;
  current.mount?.();
  window.scrollTo(0, 0);
}
// the address: each tab its own, the Orchestra's setup in it; it sets the page up as it opens
startNav(player, render);

// ---------------------------------------------------------------- computer keyboard
keys.attach();
let lastBase = keys.base;
let slid = false;
const syncOctave = () => {
  keyboard.setLabels(keys.labels());
  octLabel.textContent = midiName(keys.base);
  octLabel.dataset.tip = `computer keys from ${midiName(keys.base)}`;
  octLabel.setAttribute('aria-label', `computer keys start at ${midiName(keys.base)}`);
  if (keys.base !== lastBase && !slid) keyboard.scrollToMidi(keys.base + 6, true);
  lastBase = keys.base;
};
keys.onChange(syncOctave);
syncOctave();
// the keys slid by hand (the position strip): the octave is the one now in view, so its arrows and
// the computer keys carry on from there (the keys stay where the hand left them)
keyboard.onSlide((centre) => {
  slid = true;
  keys.setBase(centre - 6);
  slid = false;
});
requestAnimationFrame(() => keyboard.scrollToMidi(keys.base + 6));

// ---------------------------------------------------------------- status
const fmtLat = () => {
  const l = audio.latencyMs;
  if (!l || !audio.ctx) return '';
  return `${audio.ctx.sampleRate / 1000} kHz · ${(l.base + l.output + l.quantum).toFixed(1)} ms out`;
};
// the lamp never sits on "warming up" silently: after 3 s it says what is going on and
// what to do; a failure shows the actual reason (shortened here, in full on hover)
const LAMP: Record<string, string> = { idle: 'tap a key', starting: 'warming up', running: '', suspended: 'tap a key' };
// The lamp's hint is never shown cut short ("tap a …" beside an orchestra's count or a long name on a
// phone): whole on one line; where the bar has no room for that, on two; where not for that either,
// the lamp alone (its title has the words). A failure's reason stays one line, shortened: it is long.
const fitLamp = () => {
  status.dataset.fit = 'line';
  if (!Object.values(LAMP).includes(lampText.textContent ?? '') || lampText.scrollWidth <= lampText.clientWidth) return;
  status.dataset.fit = 'two';
  // (two lines of 12 px; a letter's own box reaches a pixel or two past its line, a third line 12)
  if (lampText.scrollWidth > lampText.clientWidth || lampText.scrollHeight > lampText.clientHeight + 6) status.dataset.fit = 'none';
};
audio.state.on((s) => {
  const short = (m: string) => (m.length > 64 ? `${m.slice(0, 62)}…` : m);
  lampText.textContent = s === 'error' ? `no sound: ${short(audio.error)} · tap to retry` : s === 'stalled' ? audio.error : (LAMP[s] ?? '');
  srStatus.textContent = s === 'running' ? 'sound on' : s === 'starting' ? 'warming up' : s === 'error' ? `sound failed: ${audio.error}. Tap to retry.` : s === 'stalled' ? audio.error : 'tap a key to start';
  status.title = s === 'running' ? `sound on · ${fmtLat()}${audio.startMs ? ` · started in ${audio.startMs.toFixed(0)} ms` : ''}` : srStatus.textContent;
  document.documentElement.dataset.audio = s;
  fitLamp();
});
// (the room changes with the picker's label, the view's tools and the window; the words' width when
// their font arrives)
if (typeof ResizeObserver !== 'undefined') {
  const ro = new ResizeObserver(fitLamp);
  for (const el of [header, pickSlot, toolSlot]) ro.observe(el);
}
void document.fonts?.ready.then(fitLamp);
// tapping the lamp itself retries (also when the page has no keyboard)
status.addEventListener('click', () => audio.unlock('lamp'));
document.documentElement.dataset.audio = 'idle';
srStatus.textContent = status.title = 'tap a key to start';
// a small MIDI socket that lights up while a device is connected and flickers with
// incoming messages; hidden where the browser has no Web MIDI (Safari)
audio.midiActivity.on(() => {
  midiText.classList.add('blink');
  window.clearTimeout((midiText as HTMLElement & { _t?: number })._t);
  (midiText as HTMLElement & { _t?: number })._t = window.setTimeout(() => midiText.classList.remove('blink'), 80);
});
audio.midiStatus.on((m) => {
  const names = m.inputs.join(', ');
  midiText.textContent = m.inputs.length ? 'midi' : '';
  midiText.title = names ? `MIDI: ${names}` : '';
  midiText.hidden = !m.inputs.length;
  midiText.dataset.full = !m.supported ? 'no Web MIDI' : m.error ? 'MIDI: no access' : m.inputs.length ? `MIDI: ${names}` : 'no MIDI device';
  midiText.setAttribute('aria-label', midiText.dataset.full);
  status.dataset.midi = midiText.dataset.full;
});
audio.stats.on((s) => {
  sustainPedal.set(s.sustain);
  softPedal.set(s.soft);
  middlePedal.set(s.middle ?? audio.middleValue);
  syncPedals();
});
audio.keysChanged.on((ks) => keyboard.setPrepared(new Set(audio.instrument === 'piano' ? ks.filter((k) => k.preparation).map((k) => k.midi) : [])));
// where the computer keys start (always a C): middle C, the violin's and viola's first
// octave above their lowest string's C, the cello's C3, the double bass's C2, the flute's C5, the oboe's C4
// (its low B♭ and B just below), the clarinet's C4 (the chalumeau's top and the throat notes), the bassoon's
// C3 (the top of its first octave, where its parts sing), the horn's C3 (its parts sound F3–C5 and lower), the
// trumpet's C4, the timpani's C2 (the lowest drum's lowest note: the set's whole compass, C2–A3, under the
// computer keys), the volute's C3 (where its pipes and bars begin)
const BASE: Record<InstrumentId, number> = { piano: 60, violin: 60, viola: 48, cello: 48, bass: 36, harp: 60, glockenspiel: 84, flute: 72, oboe: 60, clarinet: 60, bassoon: 48, horn: 48, trumpet: 60, trombone: 48, tuba: 36, timpani: 36, volute: 48 };
const syncInstrument = (id: InstrumentId) => {
  const info = INSTRUMENT_INFO[id];
  keyboard.setRange(info.lo, info.hi);
  keys.setRange(info.lo, info.hi);
  keys.setBase(BASE[id]);
  softPedal.el.hidden = id !== 'piano';
  middlePedal.el.hidden = id !== 'piano';
  syncPedals();
  document.documentElement.dataset.instrument = id;
  requestAnimationFrame(() => keyboard.scrollToMidi(BASE[id] + 6));
};
audio.instrumentChanged.on(syncInstrument);
syncInstrument(audio.instrument);
// an ensemble: the keys span the ranges of the instruments they play (split: every instrument's),
// the computer keys kept inside it; a piano's other pedals while the keys play one
const syncEnsembleKeys = () => {
  if (!ensemble.active) return syncInstrument(audio.instrument);
  const lu = ensemble.lineup;
  const [lo, hi] = keysRange(ensemble.keys, lu);
  keyboard.setRange(lo, hi);
  keys.setRange(lo, hi);
  keys.setBase(keys.base);
  const kbd = ensemble.keyParts.some((k) => isKeyboard(lu[k]));
  softPedal.el.hidden = !kbd;
  middlePedal.el.hidden = !kbd;
};
ensemble.changed.on(syncEnsembleKeys);
ensemble.keysChanged.on(syncEnsembleKeys);
// (an address that opened on the Orchestra brought it on before these were listening)
if (ensemble.active) syncEnsembleKeys();
void audio.initMidi();

// Any gesture starts audio. Desktop browsers accept pointerdown/keydown, phones only
// pointerup/touchend/click, and iOS may interrupt a running context: keep listening.
for (const t of ['pointerdown', 'pointerup', 'touchend', 'keydown', 'click'] as const) window.addEventListener(t, (e) => audio.unlock(`${t}${(e as PointerEvent).pointerType ? ` (${(e as PointerEvent).pointerType})` : ''}`), { capture: true, passive: true });
// ?debug: the start-up log, live, in a corner
const diagEl = diagPanel();
if (diagEl) document.body.append(diagEl);
diag('page ready');

// expose small handles for automated tests (Playwright)
import { renderOffline } from '@piano-model/engine';
installTips();
(window as unknown as { __piano: typeof audio; __engine: unknown }).__piano = audio;
(window as unknown as { __engine: unknown }).__engine = { renderOffline };
(window as unknown as { __player: MidiPlayer }).__player = player;
// (the theme, for a test or a script: `set(id, keep)` as the button's pick does; with keep false, for this page
// only; `ready()`: the theme's own 2D drawers, where it has them, have come)
(window as unknown as { __themes: unknown }).__themes = { set: setTheme, get: () => theme().id, all: THEMES.map((t) => t.id), ready: drawersReady };
(window as unknown as { __orchestra: unknown }).__orchestra = { ensemble, pieces: PIECES, loadPiece: (i: number) => player.loadPiece(i) };
