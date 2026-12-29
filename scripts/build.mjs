import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const srcDir = path.join(rootDir, 'src');
const distDir = path.join(rootDir, 'dist');

fs.mkdirSync(distDir, { recursive: true });

// 1. Copy CSS & TypeScript declarations
const cssSrc = fs.readFileSync(path.join(srcDir, 'snowcap-ui.css'), 'utf8');
const cssOutPath = path.join(distDir, 'snowcap-ui.css');
fs.writeFileSync(cssOutPath, cssSrc, 'utf8');

const dtsSrc = fs.readFileSync(path.join(srcDir, 'snowcap-ui.d.ts'), 'utf8');
const dtsOutPath = path.join(distDir, 'snowcap-ui.d.ts');
fs.writeFileSync(dtsOutPath, dtsSrc, 'utf8');

// 2. Write ESM bundle
const jsSrc = fs.readFileSync(path.join(srcDir, 'snowcap-ui.js'), 'utf8');
const esmOutPath = path.join(distDir, 'snowcap-ui.esm.js');
fs.writeFileSync(esmOutPath, jsSrc, 'utf8');

// 3. Build UMD/IIFE browser bundle (zero external tools)
const umdBody = jsSrc
  .replace(/^export const version\b/m, 'const version')
  .replace(/^export function createSnowcap\b/m, 'function createSnowcap')
  .replace(/^export function init\b/m, 'function init')
  .replace(/^export default SnowcapUI;\s*$/m, 'return SnowcapUI;');

const umdBanner = `/**
 * snowcap-ui v1.0.0 (UMD / Browser Bundle)
 * MIT License — https://github.com/sinasamipour/snowcap-ui
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.SnowcapUI = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function () {
  'use strict';
`;

const umdFooter = '\n}));\n';
const umdOutPath = path.join(distDir, 'snowcap-ui.umd.js');
fs.writeFileSync(umdOutPath, umdBanner + umdBody + umdFooter, 'utf8');

function report(filePath) {
  const buf = fs.readFileSync(filePath);
  const gz = zlib.gzipSync(buf);
  const name = path.relative(rootDir, filePath).replace(/\\/g, '/');
  console.log(`${name.padEnd(26)} raw=${(buf.length / 1024).toFixed(2).padStart(6)} KB | gzip=${(gz.length / 1024).toFixed(2).padStart(5)} KB`);
}

console.log('Built snowcap-ui successfully:');
report(cssOutPath);
report(dtsOutPath);
report(esmOutPath);
report(umdOutPath);
