// Hearth & Ledger — make.fun entrypoint (Node 22, standard library only).
//
// The site is the plain static files in app/ beside this file: index.html plus
// its own JavaScript modules and stylesheet, no build step and no network
// requests. This program hands it in: it copies app/ and screenshots/ into the
// output directory and writes dossier.json there, the summary the judge reads
// (the screenshots, the first load's files and bytes, and the source), using
// the vendored make.fun library. Leave vendor/makefun-frontend.ts untouched:
// the scorer rebuilds the dossier with its own copy and compares byte for byte.
//
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Outside this machine MAKEFUN_OUTPUT_DIR stands in for /output, which is
// what the grader hands the program as its writable directory.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// The repository root is the directory holding this file; the output directory
// comes from the environment, defaulting to the grader's /output.
const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });
if (!existsSync(join(repoRoot, 'app', 'index.html'))) {
  throw new Error('app/index.html is missing: the site cannot be handed in');
}
cpSync(join(repoRoot, 'app'), join(outputDir, 'app'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

// The caps mirror the scorer's own limits (see the kit's gate): the text cap
// shapes how much source the dossier carries, and the others refuse an entry
// the scorer would refuse — more than 4 screenshots or one over 256 KiB, more
// than 993 files and directories in app/, or more than 16 MiB of app files.
// app/ counts beside /output's own 1,000-entry cap, its screenshots/ and
// dossier.json, so this entry keeps well inside every one of them.
writeFileSync(
  join(outputDir, 'dossier.json'),
  buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
