const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const OUTPUT_DIR = path.resolve(__dirname, '../design/screenshots');

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

async function run() {
  console.log('1. Starting Vite preview server on port 4173...');
  const server = spawn('npm.cmd', ['run', 'preview', '--', '--port', '4173'], {
    cwd: path.resolve(__dirname, '..'),
    shell: true,
  });

  // Wait 3 seconds for server to boot
  await new Promise((r) => setTimeout(r, 3000));

  console.log('2. Launching Chrome from:', CHROME_PATH);
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  try {
    console.log('Capture 01: Overview Bento Cockpit...');
    await page.goto('http://localhost:4173/app/summit-agency/overview', {
      waitUntil: 'networkidle0',
    });
    await new Promise((r) => setTimeout(r, 1000));
    await page.screenshot({
      path: path.join(OUTPUT_DIR, '01-overview-bento-cockpit.png'),
      fullPage: false,
    });

    console.log('Capture 02: Analytics Deep-Dive...');
    await page.goto('http://localhost:4173/app/summit-agency/analytics', {
      waitUntil: 'networkidle0',
    });
    await new Promise((r) => setTimeout(r, 800));
    await page.screenshot({
      path: path.join(OUTPUT_DIR, '02-analytics-deepdive.png'),
      fullPage: false,
    });

    console.log('Capture 03: Content Studio Composer & Phone Simulator...');
    await page.goto('http://localhost:4173/app/summit-agency/studio', {
      waitUntil: 'networkidle0',
    });
    await new Promise((r) => setTimeout(r, 800));
    await page.screenshot({
      path: path.join(OUTPUT_DIR, '03-content-studio-composer.png'),
      fullPage: false,
    });

    console.log('Capture 04: Visual Publishing Calendar...');
    await page.goto('http://localhost:4173/app/summit-agency/calendar', {
      waitUntil: 'networkidle0',
    });
    await new Promise((r) => setTimeout(r, 800));
    await page.screenshot({
      path: path.join(OUTPUT_DIR, '04-publishing-calendar-month.png'),
      fullPage: false,
    });

    console.log('Capture 05: Posts Management Table...');
    await page.goto('http://localhost:4173/app/summit-agency/posts', { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 800));
    await page.screenshot({
      path: path.join(OUTPUT_DIR, '05-posts-management-table.png'),
      fullPage: false,
    });

    console.log('Capture 06: Media Vault Gallery...');
    await page.goto('http://localhost:4173/app/summit-agency/media', { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 800));
    await page.screenshot({
      path: path.join(OUTPUT_DIR, '06-media-vault-gallery.png'),
      fullPage: false,
    });

    console.log('Capture 07: Approvals Gateway...');
    await page.goto('http://localhost:4173/app/summit-agency/approvals', {
      waitUntil: 'networkidle0',
    });
    await new Promise((r) => setTimeout(r, 800));
    await page.screenshot({
      path: path.join(OUTPUT_DIR, '07-approvals-gateway.png'),
      fullPage: false,
    });

    console.log('Capture 08: Connected Accounts Demo...');
    await page.goto('http://localhost:4173/app/summit-agency/accounts', {
      waitUntil: 'networkidle0',
    });
    await new Promise((r) => setTimeout(r, 800));
    await page.screenshot({
      path: path.join(OUTPUT_DIR, '08-connected-accounts-demo.png'),
      fullPage: false,
    });

    console.log('Capture 09: Team Management & RBAC...');
    await page.goto('http://localhost:4173/app/summit-agency/team', { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 800));
    await page.screenshot({
      path: path.join(OUTPUT_DIR, '09-team-directory-rbac.png'),
      fullPage: false,
    });

    console.log('Capture 10: Team Chat Collaboration...');
    await page.goto('http://localhost:4173/app/summit-agency/chat', { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 800));
    await page.screenshot({
      path: path.join(OUTPUT_DIR, '10-team-chat-collaboration.png'),
      fullPage: false,
    });

    console.log('Capture 11: Executive Reports...');
    await page.goto('http://localhost:4173/app/summit-agency/reports', {
      waitUntil: 'networkidle0',
    });
    await new Promise((r) => setTimeout(r, 800));
    await page.screenshot({
      path: path.join(OUTPUT_DIR, '11-reports-executive-pdf.png'),
      fullPage: false,
    });

    console.log('Capture 12: Workspace Settings...');
    await page.goto('http://localhost:4173/app/summit-agency/settings', {
      waitUntil: 'networkidle0',
    });
    await new Promise((r) => setTimeout(r, 800));
    await page.screenshot({
      path: path.join(OUTPUT_DIR, '12-workspace-settings.png'),
      fullPage: false,
    });

    console.log('Capture 13: Contextual Drawer Deep Inspection...');
    await page.goto('http://localhost:4173/app/summit-agency/posts?drawer=post-8821', {
      waitUntil: 'networkidle0',
    });
    await new Promise((r) => setTimeout(r, 800));
    await page.screenshot({
      path: path.join(OUTPUT_DIR, '13-contextual-drawer-inspection.png'),
      fullPage: false,
    });

    console.log('Capture 14: Mobile Responsive (390x844)...');
    await page.setViewport({ width: 390, height: 844 });
    await page.goto('http://localhost:4173/app/summit-agency/overview', {
      waitUntil: 'networkidle0',
    });
    await new Promise((r) => setTimeout(r, 800));
    await page.screenshot({
      path: path.join(OUTPUT_DIR, '14-mobile-viewport-cockpit.png'),
      fullPage: false,
    });

    console.log('All 14 Visual QA screenshots successfully captured!');
  } finally {
    await browser.close();
    server.kill();
  }
}

run().catch((err) => {
  console.error('Visual QA run error:', err);
  process.exit(1);
});
