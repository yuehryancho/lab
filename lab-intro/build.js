// Build the lab introduction PDFs from en.html and zh.html.
// Usage (from the repository root): node lab-intro/build.js
// Needs Playwright with Chromium. Latin fonts are bundled in fonts/; Chinese uses
// Noto Sans/Serif CJK TC if installed (Ubuntu: fonts-noto-cjk), otherwise the system font.
const path = require('path');
const { chromium } = require('playwright');

const jobs = [
  { src: 'en.html', out: 'Lab_Intro_Yueh_Cho.pdf' },
  { src: 'zh.html', out: 'Lab_Intro_Yueh_Cho_ZH.pdf' },
];

(async () => {
  const browser = await chromium.launch();
  for (const { src, out } of jobs) {
    const page = await browser.newPage();
    await page.goto('file://' + path.join(__dirname, src), { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready); // wait for web fonts before printing
    const pages = await page.locator('.page').count();
    // Fail loudly if any page's content spills past its A4 box
    const spill = await page.evaluate(() => [...document.querySelectorAll('.page')]
      .map((p, i) => (p.scrollHeight > p.clientHeight + 1 ? i + 1 : 0)).filter(Boolean));
    if (spill.length) throw new Error(`${src}: content overflows page ${spill.join(', ')}`);
    await page.pdf({ path: path.join(__dirname, '..', out), preferCSSPageSize: true, printBackground: true });
    console.log(`${out}: ${pages} pages`);
    await page.close();
  }
  await browser.close();
})();
