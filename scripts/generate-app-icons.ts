/**
 * Generates favicon + PWA icons from public/brand/barachiel-logo.webp
 * Run: pnpm exec tsx scripts/generate-app-icons.ts
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const LOGO = path.join(ROOT, "public/brand/barachiel-logo.webp");
const BG = { r: 15, g: 15, b: 16, alpha: 1 };

async function roundedLogo(size: number, logoRatio: number) {
  const logoPx = Math.round(size * logoRatio);
  const offset = Math.round((size - logoPx) / 2);

  const logo = await sharp(LOGO)
    .resize(logoPx, logoPx, { fit: "cover" })
    .png()
    .toBuffer();

  const circleMask = Buffer.from(
    `<svg width="${logoPx}" height="${logoPx}"><circle cx="${logoPx / 2}" cy="${logoPx / 2}" r="${logoPx / 2}" fill="white"/></svg>`,
  );

  const rounded = await sharp(logo)
    .composite([{ input: circleMask, blend: "dest-in" }])
    .png()
    .toBuffer();

  return sharp({
    create: { width: size, height: size, channels: 4, background: BG },
  })
    .composite([{ input: rounded, left: offset, top: offset }])
    .png();
}

async function writeIcon(size: number, dest: string, logoRatio = 0.72) {
  await fs.promises.mkdir(path.dirname(dest), { recursive: true });
  await roundedLogo(size, logoRatio).then((s) => s.toFile(dest));
  console.log("wrote", path.relative(ROOT, dest));
}

async function writeFaviconIco(dest: string) {
  const sizes = [16, 32, 48];
  const pngs = await Promise.all(
    sizes.map((size) => roundedLogo(size, 0.78).then((s) => s.png().toBuffer())),
  );

  const entries = pngs.map((buf, i) => {
    const size = sizes[i]!;
    const width = size;
    const height = size;
    const dataLen = buf.length;
    return { width, height, dataLen, buf };
  });

  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(entries.length, 4);

  const dirSize = 6 + entries.length * 16;
  let offset = dirSize;

  const dir = Buffer.alloc(entries.length * 16);
  entries.forEach((e, i) => {
    const o = i * 16;
    dir.writeUInt8(e.width >= 256 ? 0 : e.width, o);
    dir.writeUInt8(e.height >= 256 ? 0 : e.height, o);
    dir.writeUInt8(0, o + 2);
    dir.writeUInt8(0, o + 3);
    dir.writeUInt16LE(1, o + 4);
    dir.writeUInt16LE(32, o + 6);
    dir.writeUInt32LE(e.dataLen, o + 8);
    dir.writeUInt32LE(offset, o + 12);
    offset += e.dataLen;
  });

  await fs.promises.writeFile(dest, Buffer.concat([header, dir, ...pngs]));
  console.log("wrote", path.relative(ROOT, dest));
}

async function main() {
  if (!fs.existsSync(LOGO)) {
    throw new Error(`Missing logo: ${LOGO}`);
  }

  await writeIcon(512, path.join(ROOT, "public/icons/icon-512.png"));
  await writeIcon(192, path.join(ROOT, "public/icons/icon-192.png"));
  await writeIcon(512, path.join(ROOT, "public/icons/icon-maskable-512.png"), 0.58);
  await writeIcon(180, path.join(ROOT, "src/app/apple-icon.png"));
  await writeIcon(512, path.join(ROOT, "src/app/icon.png"));
  await writeFaviconIco(path.join(ROOT, "src/app/favicon.ico"));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});