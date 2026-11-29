// Hearthledger hand-in: stages app/ and screenshots/ into the output
// directory, then writes the dossier buildDossier derives from them.
// The output directory is a volume the grader mounts, so it is never
// removed itself — only the entries inside it are cleared first.
// Every run writes the same bytes: no clock, no randomness, no
// filesystem ordering left to chance.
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

// Empty `dir` without removing `dir`: deleting a mounted volume's
// mount point fails (rmdir on a mount point is refused), so each entry
// inside is removed on its own instead.
function clearContents(dir) {
  mkdirSync(dir, { recursive: true });
  for (const name of readdirSync(dir)) {
    rmSync(join(dir, name), { recursive: true, force: true });
  }
}

// Copy a tree of plain files and directories, fresh bytes only: every
// file is read and written anew, so no read-only mode from the source
// can carry over onto a file the dossier later needs to write over.
function copyTree(source, target) {
  mkdirSync(target, { recursive: true });
  let files = 0;
  let bytes = 0;
  for (const name of readdirSync(source).sort()) {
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
  clearContents(out);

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
