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

async function main() {
  if (!fs.existsSync(LOGO)) {
    throw new Error(`Missing logo: ${LOGO}`);
  }

  await writeIcon(512, path.join(ROOT, "public/icons/icon-512.png"));
  await writeIcon(192, path.join(ROOT, "public/icons/icon-192.png"));
  await writeIcon(512, path.join(ROOT, "public/icons/icon-maskable-512.png"), 0.58);
  await writeIcon(180, path.join(ROOT, "src/app/apple-icon.png"));
  await writeIcon(32, path.join(ROOT, "src/app/icon.png"));
  await writeIcon(180, path.join(ROOT, "public/apple-icon.png"));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});