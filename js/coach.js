// Coach: pure logic (no DOM). Live move check, post-game analysis, placement level.
import { Chess } from '../vendor/chess.js';
import { evalWhite } from './bot.js';

const tr = (san) => san.replace(/[NBRQK]/g, c => ({ N: 'A', B: 'F', R: 'K', Q: 'V', K: 'Ş' })[c]); // Turkish piece letters in coach text
const V = { p: 100, n: 300, b: 310, r: 500, q: 900, k: 0 };
const MATE = 100000, THRESH = 200;
const ACC = { p: 'piyonunu', n: 'atını', b: 'filini', r: 'kaleni', q: 'vezirini', k: 'şahını' };
const NAME = { p: 'piyon', n: 'at', b: 'fil', r: 'kale', q: 'vezir', k: 'şah' };

export const PHRASES = {
  hang: 'Dur! Bu hamle taşını bedava bırakıyor.',
  blunderMate: 'Dikkat, bu hamleden sonra mat oluyorsun.',
  missedMate: 'Bir dakika, burada mat var! Tekrar bak.',
  missedCapture: 'Rakibin taşı korumasız, alabilirdin.',
  badTrade: 'Bu takas sana pahalıya patlıyor.',
  fork: 'Dikkat, rakip bu hamleyle çatal atıyor.',
  good: 'Güzel hamle!',
  best: 'Harika, en iyi hamle!',
  tryAgain: 'Tekrar dene ya da ipucu iste.',
  hintShown: 'İşte ipucu. Şimdi sen oyna.',
  analysisStart: 'Maçı birlikte inceleyelim.',
  analysisEnd: 'Analiz bitti. Şimdi derslere bakalım.',
  lessonSuggest: 'Bu derse tekrar göz atmanı öneririm.',
  gameWon: 'Tebrikler, maçı kazandın!',
  gameLost: 'Kaybettin ama bundan çok şey öğrendin.',
  draw: 'Maç berabere bitti.',
  openingGood: 'Açılışı güzel oynadın.',
  clsBest: 'Bu en iyi hamleydi.',
  clsGood: 'Bu iyi bir hamleydi.',
  clsInacc: 'Bu hamle biraz zayıftı.',
  clsMistake: 'Bu bir hataydı.',
  clsBlunder: 'Bu ciddi bir hataydı.',
  clsBook: 'Bu açılış hamlesi sağlam.',
  noMistakes: 'Hiç ciddi hata yapmadın, harika!',
  levelFound: 'Seviyeni belirledim. Hadi başlayalım.',
  coachStart: 'Kötü bir hamle yaparsan seni durdurup uyaracağım.',
  placementStart: 'Normal oyna. Maç bitince seviyeni söyleyeceğim.',
};

const clamp = (v) => Math.max(-3000, Math.min(3000, v));
// shortcut: uses chess.js 1.4 internal _moves/_makeMove/_undoMove (verbose moves() is ~15x slower); re-check on chess.js upgrade.
const cap = (m) => (m.captured ? V[m.captured] : 0);
const order = (ms) => ms.sort((a, b) => cap(b) - cap(a));
const gen = (ch) => ch._moves();
const mv = (ch, m) => ch._makeMove(m);
const un = (ch) => ch._undoMove();
const stm = (ch) => (ch.turn() === 'w' ? 1 : -1) * evalWhite(ch);
const sq = (n) => 'abcdefgh'[n & 15] + (8 - (n >> 4));
const isMate = (ch) => ch.inCheck() && !gen(ch).length;

function qs(ch, alpha, beta, d) {
  if (ch.inCheck() && !gen(ch).length) return -MATE;
  const st = stm(ch);
  if (st >= beta || d === 0) return st;
  if (st > alpha) alpha = st;
  for (const m of order(gen(ch).filter((x) => x.captured))) {
    mv(ch, m);
    const sc = -qs(ch, -beta, -alpha, d - 1);
    un(ch);
    if (sc >= beta) return sc;
    if (sc > alpha) alpha = sc;
  }
  return alpha;
}

// side to move, depth plies then quiescence
function nega(ch, depth, alpha, beta) {
  if (depth === 0) return qs(ch, alpha, beta, 4);
  const ms = gen(ch);
  if (!ms.length) return ch.inCheck() ? -MATE - depth : 0;
  let best = -Infinity;
  for (const m of order(ms)) {
    mv(ch, m);
    const sc = -nega(ch, depth - 1, -beta, -alpha);
    un(ch);
    if (sc > best) best = sc;
    if (best > alpha) alpha = best;
    if (alpha >= beta) break;
  }
  return best;
}

// value of every root move for the mover (exact for the user's move; best is exact via root alpha-beta)
function rate(ch, um) {
  const ms = order(gen(ch));
  const user = ms.find((m) => sq(m.from) === um.from && sq(m.to) === um.to && m.promotion === um.promotion);
  const val = (m) => { mv(ch, m); const s = isMate(ch) ? MATE : -nega(ch, 1, -Infinity, Infinity); un(ch); return s; };
  const uv = val(user);
  let best = user, bv = uv;
  for (const m of ms) {
    if (m === user) continue;
    mv(ch, m);
    const s = isMate(ch) ? MATE : -nega(ch, 1, -Infinity, -bv); // fail-low returns a bound <= bv
    un(ch);
    if (s > bv) { bv = s; best = m; }
  }
  return { uv, best, bv };
}

// opponent's strongest reply after the user's move (min for user)
function refute(ch, user) {
  mv(ch, user);
  let rep = null, rv = Infinity, mateIn1 = false;
  for (const r of order(gen(ch))) {
    mv(ch, r);
    const mate = isMate(ch);
    const s = mate ? -MATE : qs(ch, -Infinity, Infinity, 4); // user's view
    un(ch);
    if (mate) mateIn1 = true;
    if (s < rv) { rv = s; rep = r; }
  }
  const after = ch.fen();
  un(ch);
  return { rep, mateIn1, after };
}

function forks(afterFen, rep) {
  if (rep.captured) return false;
  const f = afterFen.split(' ');
  f[1] = f[1] === 'w' ? 'b' : 'w'; f[3] = '-'; // give the move back to the forking side
  try {
    const hits = new Chess(f.join(' ')).moves({ verbose: true }).filter((m) => m.from === sq(rep.to) && m.captured && (V[m.captured] >= 300 || m.captured === 'k'));
    return new Set(hits.map((m) => m.to)).size >= 2;
  } catch { return false; }
}

function clsOf(loss, mate) {
  if (mate || loss >= THRESH) return 'blunder';
  return loss >= 100 ? 'mistake' : loss >= 50 ? 'inacc' : loss > 10 ? 'good' : 'best';
}

// core: judge one move from a position
function judge(fenBefore, san) {
  const ch = new Chess(fenBefore);
  const strip = (x) => x.replace(/[+#]/g, '');
  const um = ch.moves({ verbose: true }).find((m) => strip(m.san) === strip(san));
  if (!um) return null;
  const r = rate(ch, um);
  const loss = Math.max(0, clamp(Math.min(r.bv, 5000)) - clamp(Math.min(r.uv, 5000)));
  const bp = ch.moves({ verbose: true }).find((m) => m.from === sq(r.best.from) && m.to === sq(r.best.to) && m.promotion === r.best.promotion);
  const hint = { from: bp.from, to: bp.to, san: bp.san };
  const res = { san: um.san, loss, hint, ok: true, kind: null, cls: 'best' };
  if (r.uv >= MATE) return res;
  const user = gen(ch).find((m) => sq(m.from) === um.from && sq(m.to) === um.to && m.promotion === um.promotion);
  const f = refute(ch, user);
  if (f.mateIn1 && r.bv < MATE - 1) return fail(res, 'blunder-mate', 'blunderMate', 'Bu hamleden sonra rakip mat edebilir. Şahının güvende olduğundan emin ol.');
  if (r.bv >= MATE) return fail(res, 'missed-mate', 'missedMate', `${tr(hint.san)} ile tek hamlede mat vardı.`);
  res.cls = clsOf(loss, false);
  if (loss >= THRESH) {
    const rp = f.rep, rt = rp && sq(rp.to);
    if (um.captured && rp && rp.captured) return fail(res, 'bad-trade', 'badTrade', `Bu takas kötü: rakip ${rt} karesindeki ${ACC[rp.captured]} alır.`);
    if (rp && forks(f.after, rp)) return fail(res, 'fork', 'fork', `Rakip ${rt} karesine giderek birden fazla taşını çatallar.`);
    if (rp && rp.captured) return fail(res, 'hang', 'hang', `Bu hamleden sonra rakip ${rt} karesindeki ${ACC[rp.captured]} bedava alır.`);
    if (r.best.captured) return fail(res, 'missed-capture', 'missedCapture', `${hint.to} karesindeki ${NAME[r.best.captured]} korumasızdı, ${tr(hint.san)} ile alabilirdin.`);
    return fail(res, 'hang', 'hang', `Bu hamle malzeme kaybettiriyor; ${tr(hint.san)} çok daha iyiydi.`);
  }
  return res;
}
function fail(res, kind, phrase, text) {
  res.ok = false; res.kind = kind; res.phrase = phrase; res.text = text; res.cls = 'blunder'; return res;
}

export function checkMove(fenBefore, san) {
  const j = judge(fenBefore, san);
  if (!j || j.ok) return { ok: true };
  return { ok: false, kind: j.kind, phrase: j.phrase, text: j.text, hint: j.hint, loss: j.loss };
}

const LESSON = {
  l1: ['l1-1', 'Bedava Taş', 'Korunmayan taşları kaybettin ya da bedava taşı kaçırdın.'],
  l2: ['l1-2', 'ŞAT Kontrolü', 'Hamleden önce rakibin tehdidini kontrol etmeyi unuttun.'],
  l3: ['l1-3', 'Mat Gör', 'Mat fırsatını kaçırdın ya da mata izin verdin.'],
  fork: ['l2-1', 'Çatal', 'Rakibin çatalını göremedin.'],
  queen: ['l3-1', 'Merkez ve gelişme', 'Vezirini erken çıkardın; önce taşlarını geliştir.'],
};
const lessonOf = (kind, san, ply) => {
  if (kind === 'blunder-mate' || kind === 'missed-mate') return LESSON.l3;
  if (kind === 'fork') return LESSON.fork;
  if (san[0] === 'Q' && ply <= 12) return LESSON.queen;
  return kind === 'hang' ? LESSON.l2 : LESSON.l1;
};

const CLS_PHRASE = { best: 'clsBest', good: 'clsGood', inacc: 'clsInacc', mistake: 'clsMistake', blunder: 'clsBlunder', book: 'clsBook' };
const CLS_TEXT = { best: 'En iyi hamle.', good: 'İyi hamle.', inacc: 'Biraz zayıf hamle.', mistake: 'Hata.', blunder: 'Ciddi hata.', book: 'Açılış hamlesi.' };

export async function analyzeGame(sanList, userColor, onProgress) {
  const ch = new Chess();
  const moves = [], lessons = new Map(), puzzles = [];
  let blunders = 0, mistakes = 0, lossSum = 0, userN = 0;
  for (let i = 0; i < sanList.length; i++) {
    await new Promise((r) => setTimeout(r));
    const fen = ch.fen(), color = ch.turn(), ply = i + 1;
    const j = judge(fen, sanList[i]);
    ch.move(sanList[i]);
    let cls = j ? j.cls : 'good', text = CLS_TEXT[cls], kind = j && j.kind;
    if (j && j.text) text = j.text;
    else if (j && cls !== 'best' && j.hint) text += ` ${tr(j.hint.san)} daha iyiydi.`;
    if (ply <= 6 && cls !== 'blunder' && cls !== 'mistake') { cls = 'book'; text = CLS_TEXT.book; }
    moves.push({ ply, san: sanList[i], color, fen, best: j ? j.hint.san : sanList[i], cls, phrase: CLS_PHRASE[cls], text });
    if (color === userColor && j) {
      userN++; lossSum += Math.min(j.loss, 300);
      if (cls === 'blunder') blunders++; else if (cls === 'mistake') mistakes++;
      if (cls === 'blunder' || cls === 'mistake') {
        const [lessonId, title, why] = lessonOf(kind, sanList[i], ply);
        if (!lessons.has(lessonId)) lessons.set(lessonId, { lessonId, title, why });
        if (cls === 'blunder' && j.hint && puzzles.length < 3) {
          puzzles.push({ fen, moves: [j.hint.san], q: 'Burada en iyi hamleyi bul.', hint: 'Rakibin tehdidine ve korumasız taşlara bak.', explain: j.text || `${tr(j.hint.san)} en iyi hamleydi.` });
        }
      }
    }
    onProgress && onProgress(i + 1, sanList.length);
  }
  const accuracy = userN ? Math.round(100 - lossSum / userN / 3) : 100;
  return { moves, lessons: [...lessons.values()], puzzles, stats: { blunders, mistakes, accuracy } };
}

// Rule: bot nominal Elo (Kolay 300/Orta 500/Zor 800) + result (win +100, draw 0, loss -150) - 30 per blunder - 10 per mistake; round to 50, clamp 200-1000.
const NOMINAL = [300, 500, 800], DELTA = { win: 100, draw: 0, loss: -150 };
const IDS = ['l1-1', 'l1-2', 'l1-3', 'l2-1', 'l2-2', 'l2-3', 'l3-1', 'l3-2', 'l3-3', 'l4-1', 'l4-2', 'l4-3'];
const START = [[300, 0], [400, 1], [500, 2], [600, 3], [700, 5], [800, 6], [900, 8], [1001, 9]];
export function placementLevel(analysis, result, botLevel) {
  const { blunders, mistakes } = analysis.stats;
  const raw = NOMINAL[botLevel] + DELTA[result] - 30 * blunders - 10 * mistakes;
  const elo = Math.max(200, Math.min(1000, Math.round(raw / 50) * 50));
  const startLesson = IDS[START.find(([lim]) => elo < lim)[1]];
  return { elo, startLesson, text: `Tahmini seviyen ${elo}. ${blunders} ciddi hata yaptın; ${startLesson} dersinden başlıyoruz.` };
}
