// Drives one headless Chrome over its own debugging socket: open a page, run a line in it, press keys, take a picture.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const CHROMES = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium'];
const nap = (ms) => new Promise((go) => setTimeout(go, ms));

export async function openBrowser({ width = 1280, height = 800, seconds = 100, home = 'out/browser' } = {}) {
  const exe = CHROMES.find((p) => p && existsSync(p)); if (!exe) throw new Error('set CHROME to a Chrome or Chromium');
  const den = resolve(home, String(process.pid)); mkdirSync(den, { recursive: true });
  const child = spawn(exe, ['--headless=new', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--mute-audio', '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--hide-scrollbars', '--force-device-scale-factor=1',
    '--js-flags=--max-old-space-size=900', '--disk-cache-size=1', `--window-size=${width},${height}`, '--remote-debugging-port=0', `--user-data-dir=${den}`, 'about:blank'], { stdio: 'ignore' });
  const over = setTimeout(() => { console.error(`browser stopped after ${seconds} s`); child.kill(); }, seconds * 1000);
  const note = join(den, 'DevToolsActivePort');
  for (let i = 0; i < 150 && !existsSync(note); i++) await nap(100);
  const port = readFileSync(note, 'utf8').split('\n')[0], pages = await (await fetch(`http://127.0.0.1:${port}/json`, { signal: AbortSignal.timeout(15000) })).json();
  const wire = new WebSocket(pages.find((p) => p.type === 'page').webSocketDebuggerUrl), waiting = new Map(), log = []; let id = 0, gone = false;
  await new Promise((ok, no) => { wire.onopen = ok; wire.onerror = no; });
  wire.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.id) { const w = waiting.get(m.id); waiting.delete(m.id); m.error ? w?.no(new Error(m.error.message)) : w?.ok(m.result); }
    else if (m.method === 'Runtime.exceptionThrown') log.push(`! ${m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text}`);
    else if (m.method === 'Runtime.consoleAPICalled') log.push(`${m.params.type}: ${m.params.args.map((a) => a.value ?? a.description ?? '').join(' ')}`);
    else if (m.method === 'Log.entryAdded') log.push(`${m.params.entry.level}: ${m.params.entry.text} ${m.params.entry.url ?? ''}`);
  };
  wire.onclose = () => { gone = true; for (const w of waiting.values()) w.no(new Error('the browser went away')); waiting.clear(); };
  const ask = (method, params = {}) => new Promise((ok, no) => { if (gone) { no(new Error('the browser went away')); return; } waiting.set(++id, { ok, no }); wire.send(JSON.stringify({ id, method, params })); });
  await Promise.all([ask('Page.enable'), ask('Runtime.enable'), ask('Log.enable')]);
  await ask('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  const run = async (line) => { const r = await ask('Runtime.evaluate', { expression: line, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value; };
  const until = async (line, limit = 60) => { for (const end = Date.now() + limit * 1000; Date.now() < end; await nap(120)) { if (await run(line).catch(() => false)) return true; if (gone) throw new Error('the browser went away'); const broken = log.find((l) => l.startsWith('! ')); if (broken) throw new Error(`the page stopped: ${broken}`); } throw new Error(`waited ${limit} s for ${line}\n${log.slice(-8).join('\n')}`); };
  return {
    log, run, until, nap, ask,
    go: (url) => ask('Page.navigate', { url }),
    shot: async (file, quality = 0) => { const { data } = await ask('Page.captureScreenshot', quality ? { format: 'jpeg', quality } : { format: 'png' }); writeFileSync(file, Buffer.from(data, 'base64')); },
    key: async (code, down) => { const key = code === 'Space' ? ' ' : code.startsWith('Key') ? code.slice(3).toLowerCase() : code.startsWith('Digit') ? code.slice(5) : code; await ask('Input.dispatchKeyEvent', { type: down ? 'keyDown' : 'keyUp', code, key, windowsVirtualKeyCode: code.startsWith('Key') ? code.charCodeAt(3) : code.startsWith('Digit') ? code.charCodeAt(5) : { Space: 32, Tab: 9, Escape: 27, Enter: 13, ShiftLeft: 16, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40 }[code] ?? 0 }); },
    mouse: (type, x, y, more = {}) => ask('Input.dispatchMouseEvent', { type, x, y, ...more }),
    close: async () => { clearTimeout(over); await ask('Browser.close').catch(() => {}); for (let i = 0; i < 30 && child.exitCode === null; i++) await nap(100); child.kill(); await nap(150); rmSync(den, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); },
  };
}
