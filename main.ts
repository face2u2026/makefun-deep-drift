// DEEP DRIFT — hand-in program (Node 22, standard library only).
//
// The game itself is the static site under game/ (open game/index.html in a
// desktop browser; no build step, no network). This program hands it in: it
// refuses to run while screenshots/ holds no image, otherwise it stages
// game/ and screenshots/ into the output directory and writes the
// dossier.json the judges read, using the vendored make.fun library.
//
//   MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? 'out';

// Screenshots are the cover and the evidence: without at least one real
// image there is nothing worth handing in, so stop before staging anything.
const shotsDir = join(here, 'screenshots');
const hasImage =
  existsSync(shotsDir) &&
  readdirSync(shotsDir).some((name) => /\.(png|jpe?g)$/i.test(name));
if (!hasImage) {
  console.error(
    'main.ts: screenshots/ holds no image: render the game in a browser and save its screenshots there first.',
  );
  process.exit(1);
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
cpSync(shotsDir, join(out, 'screenshots'), { recursive: true });

// The scorer's caps, mirrored so a local run refuses whatever it would.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`main.ts: wrote ${join(out, 'dossier.json')}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exit(1);
  }
  throw err;
}
