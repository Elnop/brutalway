import { readdirSync } from 'node:fs';

const assetsDirectory = process.argv[2] ?? 'dist/assets';
const WASM_PATTERN = /^parser\.wasm32-wasip1-.*\.wasm$/u;

function wasmFiles() {
  try {
    return readdirSync(assetsDirectory).filter((name) => WASM_PATTERN.test(name));
  } catch {
    return [];
  }
}

const found = wasmFiles();
if (found.length === 0) {
  console.error(
    `No parser.wasm32-wasip1-*.wasm in ${assetsDirectory}: the browser analysis would not load.`,
  );
  process.exit(1);
}
console.log(`Browser wasm present: ${found.join(', ')}`);
