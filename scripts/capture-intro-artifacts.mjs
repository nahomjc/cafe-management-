import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:3000";
const artifactDir = "/opt/cursor/artifacts";

await mkdir(artifactDir, { recursive: true });

for (let i = 0; i < 40; i++) {
  try {
    const res = await fetch(baseURL);
    if (res.ok) break;
  } catch {
    /* wait */
  }
  await new Promise((r) => setTimeout(r, 500));
}

async function captureViewport(name, viewport, lockupMs) {
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport,
    recordVideo: { dir: artifactDir, size: viewport },
  });
  const page = await context.newPage();
  await page.goto(`${baseURL}/`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(50);
  await page.screenshot({
    path: path.join(artifactDir, `intro-original-${name}-frame0.png`),
    fullPage: false,
  });
  await page.waitForTimeout(1200);
  await page.screenshot({
    path: path.join(artifactDir, `intro-original-${name}-midbuild.png`),
    fullPage: false,
  });
  await page.waitForTimeout(lockupMs - 1250);
  await page.screenshot({
    path: path.join(artifactDir, `intro-original-lockup-${name}.png`),
    fullPage: false,
  });
  const remain = 4800 - lockupMs;
  if (remain > 0) await page.waitForTimeout(remain);
  await page.close();
  const video = page.video();
  const out = path.join(artifactDir, `intro-original-${name}.webm`);
  if (video) await video.saveAs(out);
  await context.close();
  await browser.close();
  console.log(`Wrote ${out}`);
}

await captureViewport("mobile", { width: 390, height: 844 }, 3100);
await captureViewport("desktop", { width: 1280, height: 800 }, 3100);
