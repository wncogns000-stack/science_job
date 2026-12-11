/* 움직임 연구소 동작 시험
 * 실행: body 폴더에서 python3 -m http.server 8766 을 켠 뒤  node body/tools/smoke-test.js http://localhost:8766 */
const { chromium } = require('playwright');
const base = (process.argv[2] || 'http://localhost:8766') + '/index.html';
const fail = [], errors = [];
const ok = (c, m) => { if (!c) fail.push(m); };
const txt = (p, s) => p.textContent(s);

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 900 } });
  const p = await ctx.newPage();
  p.on('pageerror', e => errors.push('pageerror: ' + e.message));
  p.on('console', m => { if (m.type() === 'error' && !/fonts\.g/.test(m.text())) errors.push('console: ' + m.text()); });

  await p.goto(base); await p.waitForSelector('.tiles');
  ok(await p.locator('.tile').count() === 5, '처음 화면 타일 5개');
  ok(await p.locator('.tile .seal').count() === 0, '처음에는 다녀옴 표시 없음');

  await p.goto(base + '#bones'); await p.waitForSelector('#bonecard');
  ok(await p.locator('.chips .chip').count() === 6, '뼈 단추 6개');
  ok((await txt(p, '#bonecard')).includes('갈비뼈'), '처음 고른 뼈는 갈비뼈');
  await p.locator('.chips .chip', { hasText: '머리뼈' }).click();
  ok((await txt(p, '#bonecard')).includes('뇌'), '머리뼈 단추 → 뇌 보호 설명');
  await p.locator('svg g[data-bone="spine"]').click({ position: { x: 9, y: 120 } });
  ok((await txt(p, '#bonecard')).includes('척추뼈'), '그림에서 척추뼈 누르기');
  await p.locator('svg g[data-bone="leg"]').focus(); await p.keyboard.press('Enter');
  ok((await txt(p, '#bonecard')).includes('다리뼈'), '키보드로 다리뼈 고르기');

  await p.goto(base + '#muscles'); await p.waitForSelector('#bend');
  ok(await p.locator('#armfig svg.plain').count() === 1, '근육 연구실은 처음에 힘줄·인대·관절을 숨김');
  const setBend = async v => { await p.$eval('#bend', (el, v) => { el.value = v; el.dispatchEvent(new Event('input')); }, v); await p.waitForTimeout(250); };
  await setBend(125);
  ok((await txt(p, '#mis')) === '줄어듦' && (await txt(p, '#mos')) === '늘어남', '굽히면 안쪽 줄어듦, 바깥쪽 늘어남');
  const w = async id => p.$eval(id, el => el.getBoundingClientRect().width);
  ok(await w('#mib') < await w('#mob'), '굽혔을 때 안쪽 근육 막대가 더 짧음');
  await setBend(8);
  ok((await txt(p, '#mis')) === '늘어남' && (await txt(p, '#mos')) === '줄어듦', '펴면 반대');
  ok(await w('#mib') > await w('#mob'), '폈을 때 안쪽 근육 막대가 더 김');
  await p.click('#curl'); await p.waitForTimeout(900);
  ok((await p.inputValue('#bend')) === '125', '굽히기 단추');
  await p.click('#three');
  ok(await p.locator('#armfig svg.plain').count() === 0 && await p.locator('#armfig .ring').count() === 1, '힘줄·인대·관절 보기');

  await p.goto(base + '#friends'); await p.waitForSelector('.trio');
  ok(await p.locator('.friend').count() === 3, '세 친구 카드');
  await p.click('[data-show="tendon"]');
  ok(await p.locator('#ffig .tendon.on').count() === 2, '그림에서 힘줄만 강조');
  await p.locator('.sort .it').nth(1).locator('button', { hasText: '힘줄' }).click();
  ok((await txt(p, '#fb1')).includes('다시'), '구별하기 오답 안내');
  await p.locator('.sort .it').nth(1).locator('button', { hasText: '인대' }).click();
  ok((await txt(p, '#fb1')).includes('맞아요'), '구별하기 정답');

  await p.goto(base + '#together'); await p.waitForSelector('.steps');
  for (let i = 0; i < 4; i++) await p.click('#next');
  ok(await p.locator('[data-step="4"][aria-current="step"]').count() === 1 && await p.locator('#next').isDisabled(), '5단계까지 넘기기');
  ok(await p.locator('#tfig .fore.on').count() === 1, '5단계는 아래팔뼈 강조');

  await p.goto(base + '#quiz'); await p.waitForSelector('.opt');
  const Q = await p.evaluate(() => window.LAB.quiz.map(q => q.c));
  await p.locator('.opt').nth(Q[0] === 0 ? 1 : 0).click();
  ok(await p.locator('.opt.wrong').count() === 1 && (await txt(p, '#qfb')).includes('아쉬워요'), '오답 표시와 해설');
  await p.click('#qn');
  for (let i = 1; i < Q.length; i++) { await p.locator('.opt').nth(Q[i]).click(); await p.click('#qn'); }
  ok((await txt(p, '.score')).replace(/\s/g, '') === '9/10', '점수 9/10: ' + await txt(p, '.score'));
  ok(await p.locator('.card li').count() === 1, '틀린 문제 1개 다시 보기');

  await p.goto(base + '#home'); await p.reload(); await p.waitForSelector('.tiles');
  ok(await p.locator('.tile .seal').count() === 5, '다녀옴 표시 5개(새로 고쳐도 유지)');
  ok((await txt(p, '.tile.wide')).includes('9/10'), '최고 점수 표시');

  const ph = await browser.newContext({ viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true });
  const q = await ph.newPage(); q.on('pageerror', e => errors.push('pageerror: ' + e.message));
  for (const v of ['home', 'bones', 'muscles', 'friends', 'together', 'quiz', 'guide']) {
    await q.goto(base + '#' + v); await q.waitForTimeout(150);
    const ov = await q.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok(ov <= 0, '휴대폰 가로 넘침 ' + v + ': ' + ov);
  }
  await browser.close();
  console.log(fail.length ? 'FAIL:\n- ' + fail.join('\n- ') : 'all checks passed');
  console.log('errors:', errors.length ? errors.join('\n') : 'none');
  process.exit(fail.length || errors.length ? 1 : 0);
})();
