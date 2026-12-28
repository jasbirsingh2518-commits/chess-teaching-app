// Finishes every lesson through the real interface at phone size. Needs Playwright.
// Run: node tests/play-through.js [folder for screenshots]
const { chromium } = require('playwright'), path = require('path');
const LESSONS = require('../lessons.js'), { Chess } = require('../vendor/chess.js');
const url = 'file://' + path.join(__dirname, '../index.html'), out = process.argv[2];
let bad = 0; const check = (ok, m) => { if (!ok) { bad++; console.log('FAIL', m); } };
(async () => {
  const browser = await chromium.launch();
  const open = async (hash = '', opt = {}) => {
    const c = await browser.newContext({ viewport:{ width:390, height:760 }, hasTouch:true, ...opt }), p = await c.newPage();
    p.setDefaultTimeout(6000);
    p.on('pageerror', e => check(false, hash + ' ' + e.message));
    await p.route(/^https/, r => r.abort()); await p.goto(url + hash); return p;
  };
  const sq = (p, s) => p.locator(`[data-sq=${s}]`), shot = (p, n) => out && p.screenshot({ path:`${out}/${n}.png` });
  const play = async L => {
    const p = await open('#' + L.id);
    for (const [i, s] of L.steps.entries()) {
      const w = `${L.id} #${i + 1}`;
      if (s.tap) for (const t of s.tap) await sq(p, t).tap();
      if (s.ask) await p.locator(`[data-ask="${s.a}"]`).tap();
      if (s.line) {
        const g = new Chess(s.fen);
        for (let k = 0; k < s.line.length; k++) {
          const e = [].concat(s.line[k])[0], all = g.moves({ verbose:true }), m = all.find(x => e === '#' ? x.san.endsWith('#') : x.san === e);
          if (k % 2 === 0) { await sq(p, m.from).tap(); await sq(p, m.to).tap(); if (k + 1 < s.line.length) await p.locator('#fb', { hasText:'Good.' }).waitFor(); }
          g.move(m.san);
          if (k + 1 < s.line.length && k % 2) await p.waitForTimeout(50);
        }
      }
      check(await p.locator('#next').isEnabled(), w + ' not solved');
      const o = await p.evaluate(() => ({ x:document.documentElement.scrollWidth > innerWidth, y:document.documentElement.scrollHeight > innerHeight + 1 }));
      check(!o.x && !o.y, w + ' overflows');
      await p.locator('#next').tap();
    }
    check(await p.locator('.end h1').textContent() === L.title, L.id + ' no ending');
    if (L.id === 'forks') await shot(p, 'end');
    await p.context().close();
  };
  const extras = async () => {
    const p = await open(); await shot(p, 'home');
    await p.locator('.hero .btn').tap(); await p.locator('#next').tap();
    await sq(p, 'c6').tap(); check((await p.locator('#fb').textContent()).startsWith('Not that'), 'wrong tap'); await p.waitForTimeout(700);
    await p.reload(); check((await p.locator('.bar .on').count()) === 2, 'resumes on step 2');
    const q = await open('#checks-captures-threats'); await q.locator('#next').tap(); for (const t of ['d8', 'g4']) await sq(q, t).tap(); await q.locator('#next').tap();
    await sq(q, 'd1').tap(); await shot(q, 'selected'); await sq(q, 'd8').tap(); await q.waitForTimeout(250); await shot(q, 'wrong');
    check(/simply takes/.test(await q.locator('#fb').textContent()), 'wrong move explained'); await q.waitForTimeout(1200);
    check(/queen/.test(await sq(q, 'd1').getAttribute('aria-label')), 'wrong move taken back');
    await q.locator('#aid').tap(); await q.locator('#aid').tap(); await shot(q, 'hint');
    const a = await sq(q, 'd1').boundingBox(), b = await sq(q, 'g4').boundingBox(), mid = r => [r.x + r.width / 2, r.y + r.height / 2];
    await q.mouse.move(...mid(a)); await q.mouse.down(); await q.mouse.move(...mid(b), { steps:5 }); await q.mouse.up();
    await q.locator('#fb', { hasText:'Good.' }).waitFor(); check(/king/.test(await sq(q, 'f8').getAttribute('aria-label')), 'drag plays the move');
    const d = await open('#opening-moves', { viewport:{ width:1200, height:760 }, colorScheme:'dark' }); await shot(d, 'desktop-dark');
    const z = await open('#four-move-mate', { viewport:{ width:360, height:600 } }); await sq(z, 'h5').tap(); await sq(z, 'f7').tap(); await z.waitForTimeout(300); await shot(z, 'small');
    const h = await open('', { viewport:{ width:720, height:900 }, colorScheme:'dark' }); await shot(h, 'home-dark');
  };
  const jobs = [extras, ...LESSONS.map(L => () => play(L))];
  await Promise.all([1, 2, 3, 4].map(async () => { while (jobs.length) await jobs.shift()().catch(e => check(false, e.message.slice(0, 300))); }));
  await browser.close(); console.log(bad ? bad + ' problems' : 'Every lesson can be finished'); process.exit(bad ? 1 : 0);
})();
