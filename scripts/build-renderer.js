#!/usr/bin/env node
'use strict';

const esbuild = require('esbuild');
const fs = require('fs');
const path = require('path');

const outDir = path.join(__dirname, '..', 'dist', 'renderer');
const isWatch = process.argv.includes('--watch');

fs.mkdirSync(outDir, { recursive: true });

// Copy HTML
fs.copyFileSync(
  path.join(__dirname, '..', 'src', 'renderer', 'index.html'),
  path.join(outDir, 'index.html')
);
console.log('[build-renderer] Copied index.html');

const buildOptions = {
  entryPoints: ['src/renderer/index.tsx'],
  bundle: true,
  outfile: path.join(outDir, 'index.js'),
  platform: 'browser',
  target: 'chrome112',
  loader: { '.tsx': 'tsx', '.ts': 'ts' },
  jsx: 'automatic',
  sourcemap: process.env.NODE_ENV !== 'production',
  minify: process.env.NODE_ENV === 'production',
  define: {
    'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV ?? 'development'),
  },
};

if (isWatch) {
  esbuild.context(buildOptions).then(ctx => {
    ctx.watch();
    console.log('[build-renderer] Watching for changes...');
  });
} else {
  esbuild.build(buildOptions)
    .then(() => console.log('[build-renderer] Renderer bundle built → dist/renderer/index.js'))
    .catch(err => { console.error(err); process.exit(1); });
}
