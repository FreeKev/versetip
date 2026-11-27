#!/usr/bin/env node
// Bundle src/index.js into dist/versetip.js (readable) and dist/versetip.min.js.
import { build } from 'esbuild';
import { readFile } from 'node:fs/promises';

const { version } = JSON.parse(await readFile(new URL('../package.json', import.meta.url)));
const banner = `/*! VerseTip ${version} | MIT | https://github.com/FreeKev/versetip */`;
for (const minify of [false, true]) {
  await build({
    entryPoints: ['src/index.js'], bundle: true, format: 'iife', target: 'es2020', minify, banner: { js: banner },
    define: { __VERSION__: JSON.stringify(version) }, outfile: `dist/versetip${minify ? '.min' : ''}.js`,
    logLevel: 'info',
  });
}
