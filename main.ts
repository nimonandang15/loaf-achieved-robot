// Loaf Achieved: a flour-dusted robot hoists its first lopsided sourdough.
// Ships the finished picture as loaf.png and copies it to /output/entry.png.
import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const sourcePath = join(here, "loaf.png");
const outputDir = "/output";
const outputPath = join(outputDir, "entry.png");
const maxBytes = 1048576;

const sourceStat = statSync(sourcePath);
if (sourceStat.size > maxBytes) {
  throw new Error(`loaf.png is ${sourceStat.size} bytes, over the 1 MiB gate`);
}

const pngBytes = readFileSync(sourcePath);
const pngSignature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
for (let i = 0; i < pngSignature.length; i++) {
  if (pngBytes[i] !== pngSignature[i]) {
    throw new Error("loaf.png does not start with the PNG signature");
  }
}
const ihdrType = pngBytes.toString("ascii", 12, 16);
if (ihdrType !== "IHDR") {
  throw new Error(`first PNG chunk is ${ihdrType}, expected IHDR`);
}
const imageWidth = pngBytes.readUInt32BE(16);
const imageHeight = pngBytes.readUInt32BE(20);
if (imageWidth !== 1024 || imageHeight !== 1024) {
  throw new Error(`loaf.png is ${imageWidth}x${imageHeight}, expected 1024x1024`);
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(sourcePath, outputPath);

const outputStat = statSync(outputPath);
if (outputStat.size !== sourceStat.size) {
  throw new Error("copied entry.png size does not match loaf.png");
}
console.log(`wrote ${outputPath} (${outputStat.size} bytes, ${imageWidth}x${imageHeight} PNG)`);
