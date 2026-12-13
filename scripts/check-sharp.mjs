// Runs before `next build`. Next's image optimiser (/_next/image) needs sharp; without it,
// every request quietly gets the full-size original back. npm skips sharp without a word
// when Node is too old for it (sharp 0.35 needs Node >= 20.9), which is what happened on
// the Nixpacks build (default Node 18) until Dec 2026. Fail the build instead.
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

try {
  const sharp = require("sharp");
  console.log(`sharp ${sharp.versions.sharp} (libvips ${sharp.versions.vips}) on Node ${process.version}`);
} catch (err) {
  console.error(
    `\nsharp could not be loaded on Node ${process.version}, so /_next/image would serve full-size originals.\n` +
      `Use Node 22 (package.json "engines"), then reinstall with npm ci.\n\n${err.message}\n`
  );
  process.exit(1);
}
