// Replays every lesson with the rules engine. Run: node tests/check-lessons.js
const { Chess } = require('../vendor/chess.js'), LESSONS = require('../lessons.js');
let bad = 0, n = 0;
const fail = (w, m) => { bad++; console.log('FAIL', w, m); };
const ids = new Set();
for (const L of LESSONS) {
  if (ids.has(L.id)) fail(L.id, 'duplicate id'); ids.add(L.id);
  L.steps.forEach((s, i) => {
    n++; const w = `${L.id} #${i + 1}`, g = new Chess();
    if (!g.load(s.fen)) return fail(w, 'bad position');
    const other = new Chess(); // side not to move must not be in check
    const f = s.fen.split(' '); f[1] = f[1] === 'w' ? 'b' : 'w'; f[3] = '-';
    if (other.load(f.join(' ')) && other.in_check()) fail(w, 'impossible position');
    for (const a of s.arrows || []) if (!g.get(a.slice(0, 2))) fail(w, 'arrow from empty square ' + a);
    if (s.ask && !(s.a in s.ask)) fail(w, 'no answer');
    if (!s.line) return;
    if (s.line.length % 2 === 0) fail(w, 'line must end on the learner’s move');
    for (const m of [...(s.ok || []), ...Object.keys(s.no || {})]) { const sans = g.moves(); if (!sans.includes(m)) fail(w, 'illegal ' + m); }
    s.line.forEach((e, k) => {
      const legal = g.moves(), opts = e === '#' ? legal.filter(m => m.endsWith('#')) : [].concat(e);
      if (!opts.length) fail(w, 'no mate available');
      for (const m of opts) {
        if (!legal.includes(m)) { fail(w, `illegal ${m} at ${k}`); continue; }
        if (Array.isArray(e) && s.line[k + 1]) { g.move(m); if (!g.moves().includes(s.line[k + 1])) fail(w, `reply illegal after ${m}`); g.undo(); }
      }
      g.move(opts[0]);
    });
  });
}
console.log(`${LESSONS.length} lessons, ${n} steps, ${bad} problems`);
process.exit(bad ? 1 : 0);
