import { build } from 'esbuild';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const license = await readFile(path.join(root, 'node_modules/motion/LICENSE.md'), 'utf8');
await build({
  entryPoints: [path.join(root, 'src/navigation-motion.js')],
  outfile: path.join(root, 'assets/navigation-motion.js'),
  bundle: true,
  format: 'iife',
  target: ['es2020'],
  minify: true,
  banner: { js: `/*!\n${license.replaceAll('*/', '* /')}\n*/` },
  legalComments: 'eof'
});
