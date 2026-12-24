// Opens the game on this computer: node serve.ts, then http://localhost:8365 in a desktop browser.
// Modules do not load from file:// pages, and that is the only reason this exists.
import { join } from 'node:path';
import { serveFolder } from './tools/little-server.mjs';

const door = Number(process.env.PORT ?? 8365);
const { at } = await serveFolder(join(import.meta.dirname, 'game'), door);
console.log(`Twelvemonth is at ${at}/  (Ctrl+C stops it)`);
