import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const outPath = path.resolve(__dirname, '../../docs/HOVER_CHECK.md');
const surfaces = [
  { name: 'Home List', url: 'http://localhost:5173/?splash=off', containerSelector: '#archive-teaser' },
  { name: 'Work Index List', url: 'http://localhost:5173/work?splash=off', containerSelector: 'main' },
];

const projects = [
  { slug: 'slice-society', title: 'Slice Society' },
  { slug: 'dabur-redesign', title: 'Dabur Redesign' },
  { slug: 'typography-series', title: 'Silence is Loud' },
  { slug: 'undefined-streetwear', title: 'Undefined // Streetwear' },
  { slug: 'posters', title: 'Poster Series' },
  { slug: 'logos', title: 'Brand Marks' },
];

async function runHoverCheck() {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const results = [];

  for (const surface of surfaces) {
    await page.goto(surface.url, { waitUntil: 'networkidle' });
    await page.waitForTimeout(500);

    const container = page.locator(surface.containerSelector);
    if (await container.count() > 0) {
      await container.scrollIntoViewIfNeeded();
      await page.waitForTimeout(300);
    }

    for (const proj of projects) {
      // Find row link strictly inside container
      const row = container.locator(`a[href*="/work/${proj.slug}"]`).first();
      let status = 'FAIL';
      let details = 'Row not found';

      if (await row.count() > 0) {
        await row.hover({ force: true });
        await page.waitForTimeout(400);

        // Check if HoverPreview rendered in portal
        const previewImg = page.locator('div[style*="z-index: 9999"], div.fixed.z-\\[9999\\]').locator('img').first();
        if (await previewImg.count() > 0) {
          const isVisible = await previewImg.isVisible();
          const natWidth = await previewImg.evaluate((img) => img.naturalWidth);
          if (isVisible && natWidth > 0) {
            status = 'PASS';
            details = `Image visible (${natWidth}px natural width)`;
          } else {
            details = `Image element found but naturalWidth=${natWidth}, visible=${isVisible}`;
          }
        } else {
          details = 'Preview container not found in portal';
        }
      }

      results.push({ surface: surface.name, project: proj.title, status, details });
    }
  }

  // 3. Test Drawer / Overlay Surface
  await page.goto('http://localhost:5173/?splash=off', { waitUntil: 'networkidle' });
  const drawerBtn = page.locator('button:has-text("ALL PROJECTS"), button:has-text("PROJECTS")').first();
  if (await drawerBtn.count() > 0) {
    await drawerBtn.click();
    await page.waitForTimeout(600);

    const overlay = page.locator('div[role="dialog"][aria-label="Site Navigation Index"]');

    for (const proj of projects) {
      const row = overlay.locator(`a[href*="/work/${proj.slug}"]`).first();
      let status = 'FAIL';
      let details = 'Row not found in overlay';

      if (await row.count() > 0) {
        await row.hover({ force: true });
        await page.waitForTimeout(400);

        const previewImg = page.locator('div[style*="z-index: 9999"], div.fixed.z-\\[9999\\]').locator('img').first();
        if (await previewImg.count() > 0) {
          const isVisible = await previewImg.isVisible();
          const natWidth = await previewImg.evaluate((img) => img.naturalWidth);
          if (isVisible && natWidth > 0) {
            status = 'PASS';
            details = `Visible (${natWidth}px)`;
          } else {
            details = `naturalWidth=${natWidth}, visible=${isVisible}`;
          }
        } else {
          details = 'Preview element not found in overlay';
        }
      }
      results.push({ surface: 'All Projects Overlay', project: proj.title, status, details });
    }
  }

  await browser.close();

  // Generate HOVER_CHECK.md
  let md = `# HOVER PREVIEW AUDIT (§V6, §R4-4)\n\n`;
  md += `**Date:** ${new Date().toISOString()}\n`;
  md += `**Total Checks:** ${results.length}\n`;
  md += `**Passed:** ${results.filter((r) => r.status === 'PASS').length}\n\n`;
  md += `| Surface | Project | Status | Details |\n|---|---|---|---|\n`;
  results.forEach((r) => {
    md += `| ${r.surface} | ${r.project} | ${r.status === 'PASS' ? '✅ PASS' : '❌ FAIL'} | ${r.details} |\n`;
  });

  fs.writeFileSync(outPath, md, 'utf-8');
  const passedCount = results.filter((r) => r.status === 'PASS').length;
  console.log(`Hover preview test complete. Total: ${results.length}, Passed: ${passedCount}`);
  if (passedCount < results.length) process.exit(1);
}

runHoverCheck().catch((err) => {
  console.error(err);
  process.exit(1);
});
