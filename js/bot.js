// Tiny bot: material + center bonus, negamax with alpha-beta. Noise makes the easy
// levels blunder like real 200-800 players.
const V = { p: 100, n: 300, b: 310, r: 500, q: 900, k: 0 };
const C = [0, 1, 2, 3, 3, 2, 1, 0];

export const BOT = [
  { name: 'Kolay', depth: 1, noise: 250 },
  { name: 'Orta', depth: 2, noise: 80 },
  { name: 'Zor', depth: 3, noise: 15 },
];

export function evalWhite(ch) {
  let s = 0;
  ch.board().forEach((row, r) => row.forEach((p, f) => {
    if (!p) return;
    const v = V[p.type] + ('pnb'.includes(p.type) ? (C[r] + C[f]) * 3 : 0);
    s += p.color === 'w' ? v : -v;
  }));
  return s;
}

const order = (ms) => ms.sort((a, b) => (b.captured ? V[b.captured] : 0) - (a.captured ? V[a.captured] : 0));

// score for the side to move
function search(ch, depth, alpha, beta) {
  if (depth === 0) return (ch.turn() === 'w' ? 1 : -1) * evalWhite(ch); // leaves skip move generation: it dominates the cost
  const moves = ch.moves({ verbose: true });
  if (!moves.length) return ch.inCheck() ? -100000 - depth : 0;
  let best = -Infinity;
  for (const m of order(moves)) {
    ch.move({ from: m.from, to: m.to, promotion: m.promotion });
    const sc = -search(ch, depth - 1, -beta, -alpha);
    ch.undo();
    if (sc > best) best = sc;
    if (best > alpha) alpha = best;
    if (alpha >= beta) break;
  }
  return best;
}

export function botMove(ch, level) {
  const L = BOT[level];
  let best = null, bs = -Infinity;
  for (const m of order(ch.moves({ verbose: true }))) {
    ch.move({ from: m.from, to: m.to, promotion: m.promotion });
    // a move can only win if its raw score beats bs - noise: search the rest with that bound
    const sc = (ch.isCheckmate() ? 1e6 : -search(ch, L.depth - 1, -Infinity, -(bs - L.noise))) + Math.random() * L.noise;
    ch.undo();
    if (sc > bs) { bs = sc; best = m; }
  }
  return best.san;
}
