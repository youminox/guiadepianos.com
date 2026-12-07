#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MANIFEST = path.join(ROOT, "scripts/.cache/expansion-image-manifest.json");

async function optimizeOne(srcPath, outDir, slug) {
  fs.mkdirSync(outDir, { recursive: true });
  const variants = [
    { suffix: "", width: 1200, maxBytes: 68000 },
    { suffix: "-800", width: 800, maxBytes: 42000 },
    { suffix: "-400", width: 400, maxBytes: 18000 },
  ];
  const imgBuf = fs.readFileSync(srcPath);
  const results = {};
  for (const v of variants) {
    let q = 78;
    let curW = v.width;
    let outBuf = null;
    while (true) {
      const h = Math.round((curW * 9) / 16);
      outBuf = await sharp(imgBuf)
        .resize(curW, h, { fit: "cover", position: "center" })
        .webp({ quality: q, effort: 6 })
        .toBuffer();
      if (outBuf.length <= v.maxBytes) break;
      if (q > 28) q -= 5;
      else if (curW > 640) curW = Math.round(curW * 0.88);
      else break;
    }
    const dest = path.join(outDir, `${slug}${v.suffix}.webp`);
    fs.writeFileSync(dest, outBuf);
    results[v.suffix || "main"] = outBuf.length;
  }
  return results;
}

async function main() {
  if (!fs.existsSync(MANIFEST)) {
    console.error("Missing manifest:", MANIFEST);
    process.exit(1);
  }
  const items = JSON.parse(fs.readFileSync(MANIFEST, "utf8"));
  for (const it of items) {
    if (!fs.existsSync(it.src)) {
      console.error("MISSING SRC:", it.slug, it.src);
      continue;
    }
    const outDir = path.join(ROOT, it.subdir);
    const res = await optimizeOne(it.src, outDir, it.slug);
    console.log(`${it.slug}: main=${(res.main / 1024).toFixed(1)}KB | -800=${(res["-800"] / 1024).toFixed(1)}KB | -400=${(res["-400"] / 1024).toFixed(1)}KB`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
