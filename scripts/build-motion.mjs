import { build } from 'esbuild';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
// Motion, motion-dom and motion-utils share this MIT notice. Keep it in the
// distributed bundle even when esbuild removes ordinary source comments.
const license = await readFile(path.join(root, 'node_modules/motion/LICENSE.md'), 'utf8');
await build({
  entryPoints: [path.join(root, 'src/homepage-motion.js')],
  outfile: path.join(root, 'assets/homepage-motion.js'),
  bundle: true,
  format: 'iife',
  target: ['es2020'],
  minify: true,
  banner: { js: `/*!\n${license.replaceAll('*/', '* /')}\n*/` },
  legalComments: 'eof'
});
