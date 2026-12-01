import { build } from 'esbuild';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
const license = await readFile(path.join(root, 'node_modules/three/LICENSE'), 'utf8');
await build({
  entryPoints: [path.join(root, 'src/hero-machine.js')],
  outfile: path.join(root, 'assets/hero-machine.js'),
  bundle: true,
  format: 'iife',
  target: ['es2020'],
  minify: true,
  legalComments: 'eof',
  banner: { js: `/*! Agentic Factory, adapted for Future Creative Group.\nSource: https://github.com/eugeneshilow/agentic-3d-templates\nLicensed for personal/commercial project use; template redistribution prohibited.\nThree.js:\n${license.replaceAll('*/', '* /')}\n*/` }
});
