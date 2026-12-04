// The Vowel Heist — the hand-in program (Node 22, standard library only).
// It copies this repository's game/ and screenshots/ into /output and writes
// /output/dossier.json with the vendored make.fun dossier library, the
// summary the judge reads. Outside the grader, MAKEFUN_OUTPUT_DIR stands in
// for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DOSSIER_MAX_BYTES,
  DossierError,
  buildDossier,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Pre-flight: the gate refuses an entry with no game/index.html, so fail
// loudly here instead of handing in a broken dossier.
if (!existsSync(join(here, 'game', 'index.html'))) {
  console.error('main.ts: game/index.html is missing — nothing to hand in.');
  process.exitCode = 1;
} else {
  // The dossier caps the gate enforces: 160 KiB of source text, at most 4
  // screenshots of 256 KiB, game/ at most 993 entries and 48 MiB in all.
  const caps: DossierCaps = {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: DOSSIER_MAX_BYTES },
    game_max_files: 993,
    game_max_bytes: 48 * 1024 * 1024,
    game_path_max_bytes: 1000,
  };

  mkdirSync(out, { recursive: true });
  cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  if (existsSync(join(here, 'screenshots'))) {
    cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
  }

  try {
    const dossier = buildDossier(out, caps);
    // buildDossier returns bytes, not a string: decode before parsing.
    const text = new TextDecoder().decode(dossier);
    writeFileSync(join(out, 'dossier.json'), text);
    const parsed = JSON.parse(text);
    const sources = /Source files: (\d+)/.exec(parsed.text ?? '')?.[1] ?? '?';
    console.log(
      `dossier written: ${text.length} bytes, ` +
        `${sources} source files, ` +
        `${parsed.images?.length ?? '?'} screenshots`,
    );
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`main.ts: no dossier.json written: ${err.message}`);
      process.exitCode = 1;
    } else {
      throw err;
    }
  }
}
