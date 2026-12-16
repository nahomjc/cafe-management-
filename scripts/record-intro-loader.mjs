import { chromium } from "@playwright/test";
import { mkdir, rename } from "node:fs/promises";
import path from "node:path";

const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:3000";
const outDir = path.join(process.cwd(), "docs", "assets");

await mkdir(outDir, { recursive: true });

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  recordVideo: { dir: outDir, size: { width: 390, height: 844 } },
});
const page = await context.newPage();
await page.goto(`${baseURL}/`, { waitUntil: "domcontentloaded" });
await page.waitForTimeout(4800);
await page.close();
const video = await page.video();
const savedAs = path.join(outDir, "barachiel-intro-loader.webm");
if (video) {
  await video.saveAs(savedAs);
}
await context.close();
await browser.close();
console.log(`Saved ${savedAs}`);