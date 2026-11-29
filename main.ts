// Hearthledger hand-in: copies app/ and screenshots/ into the output
// directory and writes the dossier buildDossier produces from them.
// Runs twice in grading; both runs write the same bytes, so there is no
// clock, no randomness and no ordering left to chance here.
import { mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const TEXT_MAX_BYTES = 163840;

function repoRoot() {
  return dirname(fileURLToPath(import.meta.url));
}

function outputDir() {
  return resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
}

function isPlainEntry(path) {
  const info = statSync(path, { throwIfNoEntry: false });
  if (!info) return false;
  return info.isFile() || info.isDirectory();
}

function copyTree(source, target) {
  let files = 0;
  let bytes = 0;
  mkdirSync(target, { recursive: true });
  const entries = readdirSync(source).sort();
  for (const name of entries) {
    const from = join(source, name);
    const to = join(target, name);
    const info = statSync(from, { throwIfNoEntry: false });
    if (!info) continue;
    if (info.isDirectory()) {
      const child = copyTree(from, to);
      files += child.files;
      bytes += child.bytes;
    } else if (info.isFile()) {
      const data = readFileSync(from);
      writeFileSync(to, data);
      files += 1;
      bytes += data.length;
    }
    // Anything that is neither a file nor a directory is left out: the
    // gate only accepts plain files and directories under app/.
  }
  return { files, bytes };
}

function main() {
  const root = repoRoot();
  const out = outputDir();
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });

  const app = copyTree(join(root, 'app'), join(out, 'app'));
  const shots = copyTree(join(root, 'screenshots'), join(out, 'screenshots'));

  const dossier = buildDossier(out, { text_max_bytes: TEXT_MAX_BYTES });
  writeFileSync(join(out, 'dossier.json'), dossier);

  console.log(
    'hearthledger: copied ' + app.files + ' app files (' + app.bytes + ' bytes), '
    + shots.files + ' screenshots (' + shots.bytes + ' bytes), dossier.json '
    + dossier.length + ' bytes -> ' + out,
  );
}

main();
