import { chromium } from 'playwright';

async function checkAboutLayout() {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.addInitScript(() => sessionStorage.setItem('proof_sheet_loaded', 'true'));
  await page.goto('http://localhost:5173/about', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);

  const intro = page.locator('h1').first();
  const introBox = await intro.boundingBox();
  console.log('Heading box:', introBox);

  const dock = page.locator('aside').first();
  const dockBox = await dock.boundingBox();
  console.log('Dock box:', dockBox);

  const portrait = page.locator('div[role="img"]').first();
  const pBox = await portrait.boundingBox();
  console.log('Portrait box:', pBox);

  // Check chips
  const chips = page.locator('div[aria-hidden="true"]:has(svg)');
  const chipCount = await chips.count();
  console.log('Floating tool chips:', chipCount);
  for (let i = 0; i < chipCount; i++) {
    const box = await chips.nth(i).boundingBox();
    console.log(`Chip ${i} box:`, box);
  }

  // Calculate clear margins:
  if (dockBox && introBox) {
    const dockTop = dockBox.y;
    const introBottom = introBox.y + introBox.height;
    console.log(`Vertical clearance between intro heading and dock bottom: ${dockTop - introBottom}px`);
  }

  await page.screenshot({ path: 'docs/screens/portrait/about_layout_check.png', fullPage: false });
  console.log('Saved layout check screenshot to docs/screens/portrait/about_layout_check.png');

  await browser.close();
}

checkAboutLayout().catch(console.error);
