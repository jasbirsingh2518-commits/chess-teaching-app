{
const app = document.getElementById('app');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const NAME = { p:'pawn', n:'knight', b:'bishop', r:'rook', q:'queen', k:'king' };
const VALUE = { p:1, n:3, b:3, r:5, q:9, k:100 };

/* ---------- pieces: one simple silhouette each, on a 45 unit square ---------- */
const BASE = '<path d="M11 37h23v4H11z"/>';
const ART = {
  p: '<path d="M16 37c0-6 3-9 4-15h5c1 6 4 9 4 15z"/><circle cx="22.5" cy="16" r="6.5"/><path d="M13 37h19v4H13z"/>',
  r: '<path d="M12 9h5v4h3.5V9h4v4H28V9h5v9l-4 3v11l3 5H13l3-5V21l-4-3z"/>' + BASE,
  n: '<path d="M14 37c0-8 7-10 7-16l-6 4c-2 1-4 0-5-2l-1-3 8-9 1-5 5 4c8 1 11 8 11 16 0 4-1 7 0 11z"/><path class="x" d="M18.5 15.5v.1"/>' + BASE,
  b: '<path d="M22.5 9c6 5 9 9 9 14 0 4-2 6-4 8l3 6h-16l3-6c-2-2-4-4-4-8 0-5 3-9 9-14z"/><circle cx="22.5" cy="7" r="2.5"/><path class="x" d="M22.5 17v9M18 21.500h9"/>' + BASE,
  q: '<path d="M8 14l7 9 1.5-13 6 11 6-11L30 23l7-9-4 18 1 5H11l1-5z"/><circle cx="8" cy="12.5" r="2"/><circle cx="16.5" cy="8.5" r="2"/><circle cx="28.5" cy="8.5" r="2"/><circle cx="37" cy="12.5" r="2"/>' + BASE,
  k: '<path d="M20.7 4h3.600v3.500H28v3.600h-3.700V17h-3.600v-5.900H17V7.500h3.700z"/><path d="M22.5 18c7-5 14-1 13 5-1 5-4 6-5 9l1 5h-18l1-5c-1-3-4-4-5-9-1-6 6-10 13-5z"/>' + BASE
};
const piece = p => `<svg viewBox="0 0 45 45" class="${p.color}" aria-hidden="true">${ART[p.type]}</svg>`;

/* ---------- saved progress (this browser only) ---------- */
const KEY = 'chess-lessons-v1';
let saved = { done:{}, at:{}, last:null };
try { Object.assign(saved, JSON.parse(localStorage.getItem(KEY)) || {}); } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch {} };

/* ---------- board drawing, shared by the home page and lessons ---------- */
const order = flip => [...Array(64).keys()].map(i => flip ? 63 - i : i).map(i => 'abcdefgh'[i % 8] + (8 - (i >> 3)));
const xy = (sq, flip) => { const x = sq.charCodeAt(0) - 97, y = 8 - sq[1]; return flip ? [7 - x, 7 - y] : [x, y]; };
const arrowSvg = (list, flip) => list.map(a => {
  const [x1, y1] = xy(a.slice(0, 2), flip).map(v => v + .5), [x2, y2] = xy(a.slice(2), flip).map(v => v + .5);
  const d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d;
  const at = (f, s) => `${(x1 + ux * f - uy * s).toFixed(2)},${(y1 + uy * f + ux * s).toFixed(2)}`;
  const tip = d - .12, neck = tip - .36, w = .075;
  return `<polygon points="${at(.32, w)} ${at(neck, w)} ${at(neck, .2)} ${at(tip, 0)} ${at(neck, -.2)} ${at(neck, -w)} ${at(.32, -w)}" fill="#ffe600" stroke="#141414" stroke-width=".045" stroke-linejoin="round"/>`;
}).join('');
function boardHtml(game, o = {}) {
  const cells = order(o.flip).map((sq, i) => {
    const p = game.get(sq), dark = (sq.charCodeAt(0) + +sq[1]) % 2 === 0, cls = ['sq'];
    if (dark) cls.push('d');
    if (o.marks?.includes(sq)) cls.push('mark');
    if (o.last?.includes(sq)) cls.push('last');
    if (o.sel === sq) cls.push('sel');
    if (o.to?.includes(sq)) cls.push('to', p ? 'has' : 'free');
    if (o.found?.includes(sq)) cls.push('found');
    if (o.bad === sq) cls.push('no');
    const label = sq + (p ? `, ${p.color === 'w' ? 'white' : 'black'} ${NAME[p.type]}` : ', empty') + (o.sel === sq ? ', selected' : '') + (o.to?.includes(sq) ? ', can move here' : '') + (o.marks?.includes(sq) ? ', marked' : '');
    const co = (i > 55 ? `<i class="f">${sq[0]}</i>` : '') + (i % 8 ? '' : `<i class="r">${sq[1]}</i>`);
    const body = co + (p ? piece(p) : '');
    return o.still ? `<span class="${cls.join(' ')}">${body}</span>`
      : `<button class="${cls.join(' ')}" data-sq="${sq}" tabindex="${sq === o.focus ? 0 : -1}" aria-label="${label}">${body}</button>`;
  }).join('');
  return cells + `<svg class="over" viewBox="0 0 8 8" aria-hidden="true">${arrowSvg(o.arrows || [], o.flip)}</svg>`;
}

/* ---------- home ---------- */
const nextLesson = () => LESSONS.find(l => l.id === saved.last && !saved.done[l.id]) || LESSONS.find(l => !saved.done[l.id]);
function home() {
  T++; S = null;
  const n = nextLesson(), show = n || LESSONS[0], at = saved.at[show.id] || 0, st = show.steps[Math.min(at, show.steps.length - 1)];
  const count = LESSONS.filter(l => saved.done[l.id]).length;
  const parts = [...new Set(LESSONS.map(l => l.part))];
  app.innerHTML = `<header class="hero"><div>
    <div class="board" role="img" aria-label="Position from the lesson ${show.title}">${boardHtml(new Chess(st.fen), { still:true, flip:st.flip, marks:st.marks, arrows:st.arrows })}</div>
    <div><h1>${n ? n.title : 'All lessons done'}</h1><p>${n ? n.steps[0].say.replace(/<[^>]+>/g, '').match(/^.*?[.?!](?= |$)/)[0] : 'Repeat any lesson below. Patterns stick when you see them again.'}</p></div>
    <button class="btn" data-go="${show.id}">${!n ? 'Start again' : at ? 'Continue' : 'Start lesson'}</button></div></header>
  <main class="list">${parts.map(p => `<section><h2>${p}</h2>${LESSONS.filter(l => l.part === p).map(l => {
    const d = saved.done[l.id], k = saved.at[l.id] || 0;
    return `<button class="row" data-go="${l.id}"><em class="${d ? 'full' : k ? 'part' : ''}"></em><b>${l.title}</b><span>${d ? 'Done' : k ? `${k} of ${l.steps.length}` : `${l.steps.length} steps`}</span></button>`;
  }).join('')}</section>`).join('')}</main>`;
  if (count === LESSONS.length) app.querySelector('.hero p').textContent = 'Repeat any lesson below. Patterns stick when you see them again.';
  scrollTo(0, 0);
}

/* ---------- lesson ---------- */
let S = null;  // state of the step on screen
let T = 0;     // changes whenever the step changes, so late timers do nothing
const later = (ms, f) => { const t = T; setTimeout(() => t === T && f(), ms); };

function openLesson(id) {
  const L = LESSONS.find(l => l.id === id);
  if (!L) return home();
  saved.last = id; save();
  step(L, Math.min(saved.at[id] || 0, L.steps.length - 1));
}
function step(L, i) {
  T++;
  const s = L.steps[i], game = new Chess(s.fen);
  S = { L, i, s, game, k:0, kind: s.line ? 'move' : s.tap ? 'tap' : s.ask ? 'ask' : 'read', found:[], hint:0, busy:false,
    marks:s.marks || [], arrows:s.arrows || [], last:[], sel:null, bad:null, fb:null, picked:[] };
  S.solved = S.kind === 'read';
  S.focus = s.flip ? 'e7' : 'e2';
  saved.at[L.id] = i; save();
  app.innerHTML = `<main class="lesson play"><div class="top"><button class="icon" id="close" aria-label="Back to all lessons"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button>
    <h1>${L.title}</h1><div class="bar" role="img" aria-label="Step ${i + 1} of ${L.steps.length}">${L.steps.map((_, k) => `<u class="${k <= i ? 'on' : ''}"></u>`).join('')}</div></div>
    <div class="board" id="board" role="group" aria-label="Chess board"></div>
    <div class="text" id="text"><p>${s.say}</p><div class="opts" id="opts"></div><p id="fb" class="fb" aria-live="polite" hidden></p></div>
    <div class="foot"><button class="btn line" id="aid"></button><button class="btn" id="next">Continue</button></div></main>`;
  draw();
}
function draw() {
  const { game, s } = S, b = document.getElementById('board'), had = b.contains(document.activeElement);
  const to = S.sel && !S.busy ? game.moves({ square:S.sel, verbose:true }).map(m => m.to) : [];
  b.innerHTML = boardHtml(game, { flip:s.flip, marks:S.marks, arrows:S.arrows, last:S.last, sel:S.sel, to, found:S.found, bad:S.bad, focus:S.focus });
  if (had) b.querySelector(`[data-sq=${S.focus}]`).focus();
  const fb = document.getElementById('fb');
  fb.hidden = !S.fb; if (S.fb) { fb.className = 'fb ' + S.fb[0]; if (fb.textContent !== S.fb[1]) { fb.textContent = S.fb[1]; fb.scrollIntoView({ block:'nearest' }); } }
  if (s.ask) document.getElementById('opts').innerHTML = s.ask.map((t, k) => `<button class="btn line ${S.solved && k === s.a ? 'right' : ''}" data-ask="${k}" ${S.solved || S.picked.includes(k) ? 'disabled' : ''}>${t}</button>`).join('');
  const aid = document.getElementById('aid'), next = document.getElementById('next');
  const canHint = !S.solved && (S.kind === 'move' || S.kind === 'tap');
  aid.textContent = canHint ? (S.hint ? 'Show me' : 'Hint') : 'Back';
  aid.disabled = canHint ? S.busy || S.hint > 1 : S.i === 0;
  next.disabled = !S.solved;
}
const say = (kind, text) => { S.fb = [kind, text]; };

/* slide a piece from one square to another after the board is redrawn */
function slide(from, to) {
  if (calm.matches) return;
  const el = document.querySelector(`#board [data-sq=${to}] svg`); if (!el) return;
  const [a, b] = xy(from, S.s.flip), [c, d] = xy(to, S.s.flip), w = el.parentNode.offsetWidth;
  el.parentNode.style.zIndex = 4;
  el.animate([{ transform:`translate(${(a - c) * w}px,${(b - d) * w}px)` }, { transform:'none' }], { duration:200, easing:'ease-out' }).onfinish = () => { el.parentNode.style.zIndex = ''; };
}
const expected = () => S.s.line[S.k];
function matches(m) {
  const e = expected(), last = S.k === S.s.line.length - 1;
  if (last && [].concat(e)[0].includes('#')) return S.game.in_checkmate();
  return [].concat(e).includes(m.san);
}
/* explain a wrong move from the position itself */
function why(m) {
  const { game, s } = S, foe = game.turn() === 'w' ? 'White' : 'Black';
  if (S.k === 0 && s.no?.[m.san]) return [s.no[m.san]];
  if (game.in_stalemate()) return ['Stalemate. The king is not in check and has no legal move, so it is a draw.'];
  const replies = game.moves({ verbose:true }), mate = replies.find(r => r.san.endsWith('#'));
  if (mate) return ['That allows checkmate. See the arrow.', mate];
  const type = m.promotion || m.flags.includes('p') ? 'q' : m.piece, won = m.captured ? VALUE[m.captured] : 0;
  const hits = replies.filter(r => r.to === m.to && r.captured).sort((a, b) => VALUE[a.piece] - VALUE[b.piece]);
  for (const r of hits) {
    game.move(r); const back = game.moves({ verbose:true }).some(x => x.to === m.to && x.captured); game.undo();
    if ((back ? VALUE[type] - VALUE[r.piece] : VALUE[type]) > won) return [`${foe}’s ${NAME[r.piece]} can take your ${NAME[type]} there.`, r];
  }
  return [s.nudge || 'That is legal, but there is something stronger.'];
}
function tryMove(from, to, drag) {
  const m = S.game.move({ from, to, promotion:'q' });
  S.sel = null;
  if (!m) return draw();
  S.hint = Math.min(S.hint, 1); S.last = [from, to]; S.marks = []; S.arrows = []; S.focus = to;
  const alt = S.k === 0 && S.s.ok?.includes(m.san);
  if (alt || matches(m)) {
    if (alt || S.k === S.s.line.length - 1) solve();
    else {
      S.busy = true; S.fb = null; S.hint = 0;
      later(550, () => {
        const r = S.game.move(S.s.line[S.k + 1]);
        S.k += 2; S.busy = false; S.last = [r.from, r.to]; say('', S.s.line.length - S.k > 2 ? 'Good. Keep going.' : 'Good. Now finish it.');
        draw(); slide(r.from, r.to);
      });
    }
  } else {
    const [text, r] = why(m);
    S.busy = true; S.bad = to; say('bad', text); if (r) S.arrows = [r.from + r.to];
    later(r ? 1500 : 900, () => {
      S.game.undo(); S.busy = false; S.bad = null; S.last = []; S.arrows = S.k ? [] : S.s.arrows || []; S.marks = S.k ? [] : S.s.marks || [];
      draw(); slide(to, from);
    });
  }
  draw(); if (!drag) slide(from, to);
}
function solve() { S.solved = true; S.busy = false; say('good', S.s.done); }

function tapSquare(sq) {
  if (S.busy || S.solved) return;
  S.focus = sq;
  if (S.kind === 'tap') {
    if (S.found.includes(sq)) return;
    if (S.s.tap.includes(sq)) { S.found.push(sq); S.marks = []; S.found.length === S.s.tap.length ? solve() : say('', `Yes. ${S.s.tap.length - S.found.length} more to find.`); }
    else { S.bad = sq; say('bad', 'Not that one. Look again.'); later(600, () => { S.bad = null; draw(); }); }
    return draw();
  }
  if (S.kind !== 'move') return draw();
  const p = S.game.get(sq);
  if (S.sel && S.sel !== sq && S.game.moves({ square:S.sel, verbose:true }).some(m => m.to === sq)) return tryMove(S.sel, sq);
  S.sel = p && p.color === S.game.turn() && S.sel !== sq ? sq : null;
  draw();
}
function aid() {
  if (S.solved || S.kind === 'read' || S.kind === 'ask') { if (S.i) step(S.L, S.i - 1); return; }
  S.hint++; S.sel = null;
  if (S.hint === 1 && S.k === 0) say('', S.s.hint);
  else if (S.kind === 'tap') { S.marks = S.s.tap.filter(q => !S.found.includes(q)); S.hint = 2; }
  else {
    const e = [].concat(expected())[0], ms = S.game.moves({ verbose:true }), m = e === '#' ? ms.find(x => x.san.endsWith('#')) : ms.find(x => x.san === e);
    S.arrows = [m.from + m.to]; S.hint = 2; say('', `Play the ${NAME[m.piece]} from ${m.from} to ${m.to}.`);
  }
  draw();
}
function next() {
  const { L, i } = S;
  if (i + 1 < L.steps.length) { step(L, i + 1); return; }
  T++; S = null; saved.done[L.id] = 1; delete saved.at[L.id]; save();
  const n = LESSONS[LESSONS.indexOf(L) + 1];
  app.innerHTML = `<main class="end"><div><h1>${L.title}</h1><p>${L.take}</p></div><div>${n ? `<button class="btn" data-go="${n.id}">Next: ${n.title}</button>` : ''}<button class="btn line" data-home>All lessons</button></div></main>`;
}

/* ---------- input ---------- */
const go = h => { if (location.hash.slice(1) === h) route(); else location.hash = h; };
const route = () => { const h = location.hash.slice(1); LESSONS.some(l => l.id === h) ? openLesson(h) : home(); };
let drag = null, dragged = false;
app.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.sq) { if (dragged) { dragged = false; return; } return tapSquare(b.dataset.sq); }
  if (b.dataset.go) return go(b.dataset.go);
  if (b.id === 'close' || 'home' in b.dataset) return go('lessons');
  if (b.id === 'aid') return aid();
  if (b.id === 'next') return next();
  if (b.dataset.ask) {
    const k = +b.dataset.ask;
    if (k === S.s.a) solve(); else { S.picked.push(k); say('bad', 'Not quite. Look at the board once more.'); }
    draw();
  }
});
app.addEventListener('pointerdown', e => {
  dragged = false; drag = null;
  const b = e.target.closest('[data-sq]');
  if (!b || !e.isPrimary || S?.kind !== 'move' || S.busy || S.solved || S.game.get(b.dataset.sq)?.color !== S.game.turn()) return;
  drag = { sq:b.dataset.sq, x:e.clientX, y:e.clientY, on:false };
});
addEventListener('pointermove', e => {
  if (!drag || !e.isPrimary || !S) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!drag.on) { if (Math.hypot(dx, dy) < 8) return; drag.on = true; S.sel = drag.sq; draw(); }
  const el = document.querySelector(`#board [data-sq=${drag.sq}] svg`);
  if (el) { el.parentNode.style.zIndex = 4; el.style.transform = `translate(${dx}px,${dy}px) scale(1.15)`; }
});
addEventListener('pointerup', e => {
  const d = drag; drag = null; if (!d?.on || !S) return;
  dragged = true; setTimeout(() => { dragged = false; }, 50);
  const to = document.elementsFromPoint(e.clientX, e.clientY).find(x => x.dataset?.sq)?.dataset.sq;
  if (to && to !== d.sq && S.game.moves({ square:d.sq, verbose:true }).some(m => m.to === to)) tryMove(d.sq, to, true);
  else { S.sel = null; draw(); }
});
addEventListener('pointercancel', () => { if (drag?.on && S) { S.sel = null; draw(); } drag = null; });
addEventListener('keydown', e => {
  const sq = document.activeElement?.dataset?.sq, d = { ArrowUp:[0, -1], ArrowDown:[0, 1], ArrowLeft:[-1, 0], ArrowRight:[1, 0] }[e.key];
  if (!S || !sq || !d) return;
  e.preventDefault();
  const [x, y] = xy(sq, S.s.flip), nx = Math.max(0, Math.min(7, x + d[0])), ny = Math.max(0, Math.min(7, y + d[1]));
  S.focus = order(S.s.flip)[ny * 8 + nx]; draw();
});
addEventListener('hashchange', route);
route();
}
