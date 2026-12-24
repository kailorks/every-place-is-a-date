// Hands Twelvemonth over. The game is plain files, so there is nothing to build: they are copied out as they stand,
// the photographs go with them, and a dossier is written that lists what is there.
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import * as fs from 'node:fs';
import * as path from 'node:path';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const LIMITS: DossierCaps = {
  text_max_bytes: 160 * 1024,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};
const FOLDERS = ['game', 'screenshots'];

function handOver(from: string, to: string): void {
  fs.mkdirSync(to, { recursive: true });
  for (const folder of FOLDERS) {
    fs.cpSync(path.join(from, folder), path.join(to, folder), { recursive: true });
  }
  fs.writeFileSync(path.join(to, 'dossier.json'), buildDossier(to, LIMITS));
}

try {
  handOver(import.meta.dirname, process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
} catch (problem) {
  if (!(problem instanceof DossierError)) throw problem;
  console.error(`The dossier was refused: ${problem.message}`);
  process.exitCode = 1;
}
