/* 접근성 자동 점검: 주요 화면을 라이트·다크로 axe-core(WCAG 2.1 AA) 검사.
 * 준비: 빈 폴더에서 npm install axe-core@4.10.2
 * 실행: node body/tools/a11y-check.js http://localhost:8766 <폴더>/node_modules/axe-core/axe.min.js */
const { chromium } = require('playwright');
const [base, axePath] = process.argv.slice(2);
(async () => {
  const browser = await chromium.launch();
  let total = 0;
  for (const scheme of ['light', 'dark']) {
    const ctx = await browser.newContext({ viewport: { width: 1200, height: 900 }, colorScheme: scheme });
    const page = await ctx.newPage();
    const views = [
      ['home', null], ['bones', null],
      ['muscles', async () => { await page.click('#three'); }],
      ['friends', async () => { await page.click('[data-show="lig"]'); }],
      ['together', async () => { await page.click('#next'); }],
      ['quiz', async () => { await page.locator('.opt').first().click(); }], ['guide', null]
    ];
    for (const [hash, act] of views) {
      await page.goto(base + '/index.html#' + hash); await page.waitForTimeout(200);
      if (act) { await act(); await page.waitForTimeout(150); }
      await page.addScriptTag({ path: axePath });
      const v = await page.evaluate(async () => (await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] } })).violations
        .map(x => x.id + ' [' + x.impact + '] ' + x.nodes.slice(0, 3).map(n => n.target.join(' ') + ' :: ' + ((n.any[0] && n.any[0].message) || '').slice(0, 120)).join(' | ')));
      total += v.length;
      if (v.length) console.log(`${scheme}/${hash}:\n  ` + v.join('\n  '));
    }
    await ctx.close();
  }
  await browser.close();
  console.log(total ? 'violations: ' + total : 'no violations');
  process.exit(total ? 1 : 0);
})();
