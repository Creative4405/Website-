import { build } from 'esbuild';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const [react, motion] = await Promise.all([
  readFile(path.join(root, 'node_modules/react/LICENSE'), 'utf8'),
  readFile(path.join(root, 'node_modules/motion/LICENSE.md'), 'utf8')
]);
await build({
  entryPoints: [path.join(root, 'src/flagship-stage.jsx')],
  outfile: path.join(root, 'assets/flagship-stage.js'),
  bundle: true, format: 'iife', target: ['es2020'], minify: true,
  define: { 'process.env.NODE_ENV': '"production"' }, legalComments: 'eof',
  banner: { js: `/*! React:\n${react.replaceAll('*/', '* /')}\nMotion:\n${motion.replaceAll('*/', '* /')}\n*/` }
});
