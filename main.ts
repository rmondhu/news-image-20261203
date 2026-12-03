// main.ts — entry point for news-image-20261203.
//
// The entry is a single picture, entry.png, drawn in code by render.mjs.
// This program only carries that picture into the grader's output
// directory, byte for byte, and checks it against the gate's picture
// limits before it does. It uses only the Node standard library and
// makes no network calls.
//
//   MAKEFUN_INPUT_DIR   directory holding entry.png (default: this folder)
//   MAKEFUN_OUTPUT_DIR  directory receiving entry.png (default: this folder)
//
//   MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const INPUT_DIR = process.env.MAKEFUN_INPUT_DIR ?? HERE;
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? HERE;
const MAX_BYTES = 1048576;
const MAX_WIDTH = 1024;
const MAX_HEIGHT = 1024;

const source = join(INPUT_DIR, 'entry.png');
if (!existsSync(source)) {
  console.error(`main.ts: no entry.png in ${INPUT_DIR}`);
  process.exit(1);
}

const bytes = readFileSync(source);
const size = pngSize(bytes);
if (size === null) {
  console.error('main.ts: entry.png is not a readable PNG');
  process.exit(1);
}
const problems: string[] = [];
if (bytes.length > MAX_BYTES) problems.push(`entry.png is ${bytes.length} bytes (max ${MAX_BYTES})`);
if (size.width > MAX_WIDTH || size.height > MAX_HEIGHT) {
  problems.push(`entry.png is ${size.width}x${size.height} pixels (max ${MAX_WIDTH}x${MAX_HEIGHT})`);
}
if (problems.length > 0) {
  for (const p of problems) console.error(`main.ts: ${p}`);
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
copyFileSync(source, join(OUTPUT_DIR, 'entry.png'));
const copied = statSync(join(OUTPUT_DIR, 'entry.png')).size;
console.log(`main.ts: copied entry.png (${bytes.length} bytes, ${size.width}x${size.height}) to ${OUTPUT_DIR} (${copied} bytes)`);

// Width and height from a PNG's IHDR chunk, or null when the bytes are
// not a PNG with a readable header.
function pngSize(b: Buffer): { width: number; height: number } | null {
  const magic = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (b.length < 24 || !magic.every((v, i) => b[i] === v)) return null;
  if (b.toString('ascii', 12, 16) !== 'IHDR') return null;
  return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
}
