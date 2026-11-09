const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const OUTPUT_DIR = path.resolve(__dirname, '../design/screenshots');

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

async function run() {
  console.log('Launching Chrome from:', CHROME_PATH);
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  console.log('1. Navigating to Overview (Dark Theme)...');
  await page.goto('http://localhost:4173/app/summit-agency/overview', { waitUntil: 'networkidle0' });
  await page.screenshot({ path: path.join(OUTPUT_DIR, '01-app-shell-dark.png'), fullPage: false });
  console.log('✓ Captured: 01-app-shell-dark.png');

  console.log('2. Inspecting Contextual Drawer (?drawer=post-8821)...');
  await page.goto('http://localhost:4173/app/summit-agency/overview?drawer=post-8821', { waitUntil: 'networkidle0' });
  await page.screenshot({ path: path.join(OUTPUT_DIR, '02-drawer-inspection.png'), fullPage: false });
  console.log('✓ Captured: 02-drawer-inspection.png');

  console.log('3. Collapsing Sidebar...');
  // Click collapse button
  const collapseBtn = await page.$('button[aria-label="Collapse sidebar"]');
  if (collapseBtn) {
    await collapseBtn.click();
    await new Promise((r) => setTimeout(r, 400));
    await page.screenshot({ path: path.join(OUTPUT_DIR, '03-sidebar-collapsed.png'), fullPage: false });
    console.log('✓ Captured: 03-sidebar-collapsed.png');
  }

  console.log('4. Switching to Light Theme...');
  // Toggle theme
  const themeBtn = await page.$('button[aria-label="Toggle theme mode"]');
  if (themeBtn) {
    await themeBtn.click();
    await new Promise((r) => setTimeout(r, 300));
    await page.screenshot({ path: path.join(OUTPUT_DIR, '04-app-shell-light.png'), fullPage: false });
    console.log('✓ Captured: 04-app-shell-light.png');
  }

  console.log('5. Navigating to Analytics Page...');
  await page.goto('http://localhost:4173/app/summit-agency/analytics', { waitUntil: 'networkidle0' });
  await page.screenshot({ path: path.join(OUTPUT_DIR, '05-analytics-charts.png'), fullPage: false });
  console.log('✓ Captured: 05-analytics-charts.png');

  console.log('6. Mobile Responsive Viewport (390x844)...');
  await page.setViewport({ width: 390, height: 844 });
  await page.goto('http://localhost:4173/app/summit-agency/overview', { waitUntil: 'networkidle0' });
  await page.screenshot({ path: path.join(OUTPUT_DIR, '06-mobile-shell.png'), fullPage: false });
  console.log('✓ Captured: 06-mobile-shell.png');

  await browser.close();
  console.log('All visual QA screenshots captured successfully!');
}

run().catch((err) => {
  console.error('Visual QA error:', err);
  process.exit(1);
});
