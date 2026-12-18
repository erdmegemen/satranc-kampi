import { Chess } from '../vendor/chess.js';
import { Board } from './board.js';
import { LEVELS } from '../data/levels.js';
import { BOT, botMove } from './bot.js';

// ---------- state ----------
const KEY = 'satranc.v1';
const S = Object.assign({ done: {}, xp: 0, days: [], review: {}, fails: {}, voice: false, sound: true, bot: 0, color: 'w' }, JSON.parse(localStorage.getItem(KEY) || '{}'));
const save = () => localStorage.setItem(KEY, JSON.stringify(S));
// local calendar date (toISOString is UTC: in Turkey 00-03 would count as yesterday)
const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const today = () => ymd(new Date());
const addDays = (n) => ymd(new Date(Date.now() + n * 864e5));
function markDay() { if (!S.days.includes(today())) { S.days.push(today()); S.days = S.days.slice(-60); save(); } }

// flat path: lesson, lesson, lesson, quiz per level
const PATH = [];
LEVELS.forEach((lv, li) => {
  lv.lessons.forEach(l => PATH.push({ kind: 'lesson', lv: li, id: l.id, item: l }));
  PATH.push({ kind: 'quiz', lv: li, id: 'quiz-' + lv.id, item: lv });
});
const unlockedIdx = () => { const i = PATH.findIndex(p => !S.done[p.id]); return i < 0 ? PATH.length : i; };
const allEx = () => PATH.filter(p => p.kind === 'lesson').flatMap(p => p.item.exercises.map((e, i) => ({ ...e, key: p.id + ':' + i, from: p.item.title })));

// ---------- sound / voice ----------
let ac;
function tone(freqs, dur = 0.12) {
  if (!S.sound) return;
  try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)();
    freqs.forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * dur;
      o.type = 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur * 1.6);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur * 1.7);
    });
  } catch { }
}
const sfx = { move: () => tone([420], .06), ok: () => tone([660, 880], .09), no: () => tone([300, 240], .1), win: () => tone([523, 659, 784, 1046], .11) };
function say(html) {
  if (!S.voice || !window.speechSynthesis) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(html.replace(/<[^>]+>/g, '').replace(/[^\p{L}\p{N}\s.,!?'’-]/gu, ' '));
  u.lang = 'tr-TR'; u.rate = 1.05;
  speechSynthesis.speak(u);
}

// ---------- tiny helpers ----------
const $app = document.getElementById('app');
const h = (s) => { $app.innerHTML = s; window.scrollTo(0, 0); };
const clean = (san) => san.replace(/[+#?!]/g, '');
function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 1600); }
function confetti() {
  const c = document.createElement('canvas'); c.className = 'confetti'; c.width = innerWidth; c.height = innerHeight; document.body.appendChild(c);
  const x = c.getContext('2d'), P = Array.from({ length: 90 }, () => ({ x: innerWidth / 2, y: innerHeight / 3, vx: (Math.random() - .5) * 12, vy: -Math.random() * 12 - 3, c: `hsl(${Math.random() * 360},90%,60%)`, r: Math.random() * 6 + 3 }));
  let n = 0; (function f() { x.clearRect(0, 0, c.width, c.height); P.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .45; x.fillStyle = p.c; x.fillRect(p.x, p.y, p.r, p.r); }); if (++n < 80) requestAnimationFrame(f); else c.remove(); })();
}
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

// ---------- home ----------
function home() {
  const idx = unlockedIdx(), next = PATH[idx];
  const due = Object.entries(S.review).filter(([, r]) => r.due <= today()).length;
  const week = (() => { const wd = (new Date().getDay() + 6) % 7; return Array.from({ length: 7 }, (_, i) => S.days.includes(addDays(i - wd))); })();
  const pct = Math.round(idx / PATH.length * 100);
  h(`
  <div class="top"><h1>♞ Satranç Kampı</h1><span class="pill">⚡ ${S.xp} XP</span></div>
  <div class="hero">
    <h2>${next ? (next.kind === 'quiz' ? '🏆 Kontrol zamanı!' : 'Bugünkü görev') : 'Hepsi bitti! 🎉'}</h2>
    <p>${next ? (next.kind === 'quiz' ? `Seviye ${next.lv + 1} toplu kontrol: 6 soru` : `${next.item.title} · ~5 dk`) : 'Yeni dersler yakında. Tekrar yapmaya devam!'}</p>
    ${next ? `<button class="big" id="go">▶ Başla</button>` : ''}
  </div>
  ${due ? `<button class="big green" id="rev">🔁 Tekrar et (${Math.min(due, 5)})</button>` : ''}
  <button class="ghost" id="fp">🤖 Bota karşı serbest oyun</button>
  <div class="lvl"><small>Bu hafta</small><div class="ring" style="margin-top:8px">${week.map(o => `<i class="${o ? 'on' : ''}"></i>`).join('')}</div></div>
  <div class="stats">
    <div class="stat"><b>${Object.keys(S.done).length}</b><span>tamamlanan</span></div>
    <div class="stat"><b>${S.days.length}</b><span>çalışılan gün</span></div>
    <div class="stat"><b>%${pct}</b><span>yol</span></div>
  </div>
  <div class="prog"><i style="width:${pct}%"></i></div>
  ${LEVELS.map((lv, li) => `
    <div class="lvl"><h3>Seviye ${li + 1}: ${lv.title}</h3><small>${lv.goal || ''}</small>
      <div class="nodes">${PATH.map((p, i) => ({ p, i })).filter(o => o.p.lv === li).map(({ p, i }) => {
    const st = S.done[p.id] ? 'done' : i === idx ? 'cur' : i > idx ? 'lock' : '';
    const ic = S.done[p.id] ? '✓' : i > idx ? '🔒' : p.kind === 'quiz' ? '🏆' : '♟';
    return `<button class="node ${st}" data-i="${i}"><span class="ic">${ic}</span><span class="t"><b>${p.kind === 'quiz' ? 'Toplu kontrol' : p.item.title}</b><span>${p.kind === 'quiz' ? '6 soru · 4 doğru geçer' : p.item.idea}</span></span></button>`;
  }).join('')}</div>
      ${lv.boss ? `<p class="muted" style="margin:10px 2px 0">👾 Boss: ${lv.boss}</p>` : ''}
    </div>`).join('')}
  <div class="row"><button class="ghost" id="snd">${S.sound ? '🔊' : '🔇'} Ses</button><button class="ghost" id="vc">${S.voice ? '🗣️ Anlatım açık' : '🗣️ Anlatım kapalı'}</button></div>
  <p class="muted center">Taş görselleri: Colin M.L. Burnett (CC BY-SA 3.0) · Hamle motoru: chess.js</p>`);
  document.getElementById('go')?.addEventListener('click', () => open(idx));
  document.getElementById('rev')?.addEventListener('click', review);
  document.getElementById('fp').onclick = play;
  document.querySelectorAll('.node').forEach(b => b.addEventListener('click', () => { const i = +b.dataset.i; if (i <= idx) open(i); else toast('Önce öncekini bitir 🔒'); }));
  document.getElementById('snd').onclick = () => { S.sound = !S.sound; save(); home(); };
  document.getElementById('vc').onclick = () => { S.voice = !S.voice; save(); home(); if (S.voice) say('Sesli anlatım açık.'); };
}
function open(i) { const p = PATH[i]; p.kind === 'lesson' ? lesson(p) : quiz(p); }

// ---------- exercise runner (shared by lesson, quiz, review) ----------
// resolves to 'clean' (solved w/o help), 'help' (solved after hint), 'fail' (solution shown)
function runExercise(board, ex, ui) {
  return new Promise(resolve => {
    const chess = new Chess(ex.fen);
    window.__ex = ex; // test hook: lets the self-test play the expected line
    const me = chess.turn();
    board.setFlip(me === 'b');
    board.clearMarks();
    board.setFen(ex.fen);
    board.interactive = true;
    let step = 0, wrong = 0;
    ui.turn(`${me === 'w' ? '⚪ Beyaz' : '⚫ Siyah'} oynuyor · sıra sende`);
    // hint on demand: no need to fail first (ADHD: stuck = quit). Counts as 'help'.
    ui.hint(() => {
      if (!board.interactive) return;
      wrong = Math.max(wrong, 1);
      const want = new Chess(chess.fen()).move(ex.moves[step]);
      board.clearMarks(); board.mark(want.from, 'hl-y');
      ui.fb('no', '💡 ' + (ex.hint || 'Sarı karedeki taşa bak.'));
    });
    const finish = (res) => { board.interactive = false; board.onMove = null; ui.hint(null); resolve(res); };
    const playReply = async () => {
      const r = ex.moves[step];
      if (!r) return;
      await sleep(450);
      const m = chess.move(r);
      board.clearMarks(); board.mark(m.from, 'last'); board.mark(m.to, 'last');
      board.setFen(chess.fen()); sfx.move();
      step++;
    };
    board.onMove = async (m) => {
      const exp = ex.moves[step];
      const test = new Chess(chess.fen());
      const done = test.move({ from: m.from, to: m.to, promotion: m.promotion });
      const last = step === ex.moves.length - 1;
      const ok = clean(done.san) === clean(exp) || (ex.accept || []).map(clean).includes(clean(done.san)) || (last && ex.goal === 'mate' && test.isCheckmate());
      if (!ok) {
        wrong++; sfx.no(); board.shake(m.from);
        if (wrong === 1) ui.fb('no', ex.no || 'Henüz değil 🙂 Bir daha bak: ŞAT — şah, alış, tehdit?');
        else if (wrong === 2) {
          const want = new Chess(chess.fen()).move(exp);
          board.clearMarks(); board.mark(want.from, 'hl-y');
          ui.fb('no', '💡 ' + (ex.hint || 'Sarı karedeki taşa bak.'));
        } else {
          const want = chess.move(exp);
          board.clearMarks(); board.arrow(want.from, want.to, 'g'); board.setFen(chess.fen());
          ui.fb('no', '👀 Çözüm bu. ' + (ex.explain || '')); board.interactive = false;
          step++;
          while (step < ex.moves.length) { await playReply(); if (step < ex.moves.length) { await sleep(500); const w = chess.move(ex.moves[step]); board.setFen(chess.fen()); board.arrow(w.from, w.to, 'g'); step++; } }
          await ui.wait('Anladım →');
          return finish('fail');
        }
        board.setFen(chess.fen());
        return;
      }
      chess.move(done.san); sfx.move();
      board.clearMarks(); board.mark(done.from, 'last'); board.mark(done.to, 'hl-g');
      board.setFen(chess.fen());
      step++;
      if (step >= ex.moves.length || (last && ex.goal === 'mate')) {
        sfx.ok(); ui.fb('ok', '✅ ' + (ex.explain || 'Harika!'));
        board.interactive = false;
        await ui.wait('Devam →');
        return finish(wrong ? 'help' : 'clean');
      }
      board.interactive = false;
      ui.fb('ok', '👍 Doğru! Rakip cevap veriyor…');
      await playReply();
      board.interactive = true;
      ui.fb('ok', 'Şimdi devam et 👇');
    };
  });
}

function scaffold(title, total) {
  h(`<div class="top"><button class="back" id="bk">‹</button><h1>${title}</h1></div>
    <div class="prog"><i id="pg" style="width:0"></i></div>
    <div id="bd"></div><div class="turn" id="tn"></div><div id="msg"></div><div id="hn"></div><div id="act"></div>`);
  document.getElementById('bk').onclick = () => { speechSynthesis?.cancel(); location.hash = ''; home(); };
  const board = new Board(document.getElementById('bd'));
  const ui = {
    prog: (i) => document.getElementById('pg').style.width = (i / total * 100) + '%',
    turn: (t) => document.getElementById('tn').textContent = t,
    msg: (html) => { document.getElementById('msg').innerHTML = `<div class="bubble">${html}</div>`; say(html); },
    hint: (fn, label = '💡 Takıldım, ipucu ver') => { const d = document.getElementById('hn'); d.innerHTML = fn ? `<button class="hintbtn">${label}</button>` : ''; if (fn) d.firstChild.onclick = fn; },
    fb: (k, t) => { document.getElementById('msg').innerHTML = `<div class="fb ${k}">${t}</div>`; },
    wait: (label = 'Devam →', cls = 'big') => new Promise(r => { const a = document.getElementById('act'); a.innerHTML = `<button class="${cls}">${label}</button>`; a.firstChild.onclick = () => { a.innerHTML = ''; r(); }; }),
  };
  return { board, ui };
}

function award(res, key) {
  if (res === 'clean') S.xp += 10; else if (res === 'help') S.xp += 5;
  if (res !== 'clean') S.review[key] = { due: addDays(1), step: 0 };
  else if (S.review[key]) { const st = S.review[key].step + 1; if (st > 2) delete S.review[key]; else S.review[key] = { due: addDays([1, 3, 7][st]), step: st }; }
  save();
}

// ---------- lesson ----------
async function lesson(p, skipIntro = false) {
  const L = p.item, steps = skipIntro ? [] : (L.intro || []), total = steps.length + 1 + L.exercises.length;
  const { board, ui } = scaffold(L.title, total);
  let n = 0;
  board.interactive = false;
  for (const s of steps) {
    ui.prog(n++);
    board.setFlip(!!s.flip);
    board.clearMarks();
    board.setFen(s.fen);
    (s.hl || []).forEach(([sq, c]) => board.mark(sq, 'hl-' + c));
    (s.arrows || []).forEach(([a, b, c]) => board.arrow(a, b, c));
    ui.turn('');
    ui.msg(s.text);
    if (s.move) {
      // the student plays the shown move; "show me" is the escape hatch
      const want = new Chess(s.fen).move(s.move);
      board.mark(want.from, 'hl-y');
      if (!(s.arrows || []).some(([a, b]) => a === want.from && b === want.to)) board.arrow(want.from, want.to, 'y');
      ui.turn('👆 Sarı taşı oka doğru sen oynat');
      await new Promise(done => {
        const go = () => { board.interactive = false; board.onMove = null; ui.hint(null); done(); };
        board.interactive = true;
        board.onMove = (m) => {
          if (m.from === want.from && m.to === want.to) return go();
          sfx.no(); board.shake(m.from); board.setFen(s.fen);
          ui.turn('Neredeyse! Sarı karedeki taşı ok yönünde oynat 👆');
        };
        ui.hint(go, '▶ Bana göster');
      });
      ui.turn('');
      const c = new Chess(s.fen); const m = c.move(s.move);
      board.clearMarks(); board.setFen(c.fen()); board.mark(m.from, 'last'); board.mark(m.to, 'last'); sfx.move();
      if (s.after) ui.msg(s.after);
      if (s.afterArrows) s.afterArrows.forEach(([a, b, cc]) => board.arrow(a, b, cc));
    }
    await ui.wait();
  }
  // slogan card
  ui.prog(n++);
  document.getElementById('bd').style.display = 'none'; ui.turn('');
  document.getElementById('msg').innerHTML = `<div class="card-slogan"><div class="muted" style="color:#d9d0ff">Aklında tut</div><h2>${L.slogan}</h2><div>${L.idea}</div></div>`;
  say(L.slogan + '. ' + L.idea);
  await ui.wait('Şimdi sen dene 💪');
  document.getElementById('bd').style.display = '';
  // exercises
  let good = 0;
  for (let i = 0; i < L.exercises.length; i++) {
    ui.prog(n++);
    const ex = L.exercises[i];
    ui.msg(`<b>${i + 1}/${L.exercises.length}</b> · ${ex.q || 'En iyi hamleyi bul.'}`);
    const res = await runExercise(board, ex, ui);
    award(res, p.id + ':' + i);
    if (res !== 'fail') good++;
  }
  ui.prog(total);
  const need = Math.ceil(L.exercises.length * 2 / 3);
  markDay();
  if (good >= need) {
    S.done[p.id] = true; S.xp += 20; save(); sfx.win(); confetti();
    resultScreen('🎉 Ders geçildi!', `${good}/${L.exercises.length} doğru · +20 XP bonus`, true);
  } else {
    S.fails[p.id] = (S.fails[p.id] || 0) + 1; save();
    resultScreen('Az kaldı! 💪', `${good}/${L.exercises.length} doğru. Geçmek için ${need} lazım. Kaçırdıkların tekrar listesine eklendi.`, false, () => lesson(p, true), S.fails[p.id] >= 2 ? () => { S.done[p.id] = true; save(); home(); } : null);
  }
}

function resultScreen(title, sub, ok, retry, skip) {
  h(`<div class="hero center" style="margin-top:20vh"><h2 style="font-size:30px">${title}</h2><p>${sub}</p></div>
    ${ok ? '<button class="big" id="nx">Sıradaki ▶</button>' : '<button class="big" id="rt">Tekrar dene 🔁</button>'}
    <button class="ghost" id="hm">Ana sayfa</button>
    ${skip ? '<button class="ghost" id="sk">Şimdilik geç (sonra tekrar gelecek)</button>' : ''}`);
  document.getElementById('hm').onclick = home;
  document.getElementById('nx')?.addEventListener('click', () => { const i = unlockedIdx(); i < PATH.length ? open(i) : home(); });
  document.getElementById('rt')?.addEventListener('click', retry);
  document.getElementById('sk')?.addEventListener('click', skip);
}

// ---------- quiz (every 3 lessons) ----------
async function quiz(p) {
  const lv = p.item;
  // 2 per lesson so every idea is checked: quiz items + that lesson's exercises, shuffled
  const shuffle = (a) => a.map(e => [Math.random(), e]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
  // untagged quiz items are spread round-robin over the lessons
  const qpool = shuffle((lv.quiz || []).map((q, i) => ({ ...q, lesson: q.lesson ?? i % lv.lessons.length })));
  const qs = shuffle(lv.lessons.flatMap((l, li) => {
    const own = qpool.filter(q => q.lesson === li);
    return [...own, ...shuffle(l.exercises)].slice(0, 2);
  }));
  const { board, ui } = scaffold('🏆 Toplu kontrol', qs.length);
  let good = 0;
  for (let i = 0; i < qs.length; i++) {
    ui.prog(i);
    ui.msg(`<b>Soru ${i + 1}/${qs.length}</b> · ${qs[i].q || 'En iyi hamleyi bul.'}`);
    const res = await runExercise(board, qs[i], ui);
    if (res === 'clean') good++;
  }
  markDay();
  if (good >= 4) {
    S.done[p.id] = true; S.xp += 50; save(); sfx.win(); confetti();
    resultScreen(`🏆 Seviye ${p.lv + 1} tamam!`, `${good}/6 · +50 XP${lv.boss ? '<br><br>👾 Boss görevi: ' + lv.boss : ''}`, true);
  } else {
    S.fails[p.id] = (S.fails[p.id] || 0) + 1; save();
    resultScreen('Bir tur daha 💪', `${good}/6 ilk denemede doğru. 4 gerekli. Dersleri hızlıca gözden geçirip tekrar dene.`, false, () => quiz(p), S.fails[p.id] >= 2 ? () => { S.done[p.id] = true; save(); home(); } : null);
  }
}

// ---------- spaced review ----------
async function review() {
  const ex = allEx().filter(e => S.review[e.key] && S.review[e.key].due <= today()).slice(0, 5);
  if (!ex.length) return home();
  const { board, ui } = scaffold('🔁 Tekrar', ex.length);
  for (let i = 0; i < ex.length; i++) {
    ui.prog(i);
    ui.msg(`<b>${i + 1}/${ex.length}</b> · ${ex[i].from}: ${ex[i].q || 'En iyi hamleyi bul.'}`);
    award(await runExercise(board, ex[i], ui), ex[i].key);
  }
  markDay(); sfx.win();
  resultScreen('Tekrar bitti ✅', 'Beyin kası çalıştı. Kaçırdıklar birkaç gün sonra yine gelecek.', true);
}

// ---------- free play vs bot ----------
function play() {
  const { board, ui } = scaffold('🤖 Serbest oyun', 1);
  const bar = document.getElementById('act');
  let chess, game = 0, thinking = false;
  const show = (m) => { board.clearMarks(); if (m) { board.mark(m.from, 'last'); board.mark(m.to, 'last'); } board.setFen(chess.fen()); };
  const over = () => {
    if (chess.isCheckmate()) {
      const won = chess.turn() !== S.color;
      ui.fb(won ? 'ok' : 'no', won ? '🏆 Mat ettin! +' + 15 * (S.bot + 1) + ' XP' : '😵 Mat oldun. Geri al ya da yeni oyun.');
      if (won) { S.xp += 15 * (S.bot + 1); save(); sfx.win(); confetti(); }
    } else if (chess.isGameOver()) ui.fb('no', '🤝 Berabere.');
    else { ui.turn(chess.turn() === S.color ? 'Sıra sende' + (chess.inCheck() ? ' · ŞAH! ⚠️' : '') : '🤖 düşünüyor…'); return false; }
    ui.turn(''); board.interactive = false; return true;
  };
  const botTurn = async () => {
    const g = game; thinking = true; board.interactive = false; over();
    await sleep(350); // let the "thinking" text paint before the search blocks the thread
    if (g !== game) return;
    const m = chess.move(botMove(chess, S.bot)); sfx.move(); show(m);
    thinking = false;
    if (!over()) board.interactive = true;
  };
  board.onMove = (m) => {
    const mv = chess.move({ from: m.from, to: m.to, promotion: m.promotion }); sfx.move(); show(mv);
    if (!over()) botTurn();
  };
  const start = () => {
    game++; thinking = false; chess = new Chess();
    board.setFlip(S.color === 'b'); show();
    ui.msg(`${S.color === 'w' ? '⚪ Beyaz' : '⚫ Siyah'} sensin · Bot: <b>${BOT[S.bot].name}</b>. Her hamlede ŞAT: şah, alış, tehdit?`);
    if (S.color === 'b') botTurn(); else { board.interactive = true; over(); }
  };
  const controls = () => {
    bar.innerHTML = `<div class="row"><button class="ghost" id="lv">🤖 ${BOT[S.bot].name}</button><button class="ghost" id="un">↶ Geri al</button><button class="ghost" id="ng">🔄 Yeni oyun</button></div>`;
    document.getElementById('lv').onclick = () => { S.bot = (S.bot + 1) % BOT.length; save(); controls(); toast('Bot: ' + BOT[S.bot].name); };
    document.getElementById('un').onclick = () => {
      if (thinking || !chess.history().length) return;
      chess.undo(); if (chess.turn() !== S.color) chess.undo();
      show(); ui.msg('↶ Geri alındı. Bu sefer ŞAT kontrolü yap 🙂'); board.interactive = chess.turn() === S.color; if (!board.interactive) botTurn(); else over();
    };
    document.getElementById('ng').onclick = () => { S.color = S.color === 'w' ? 'b' : 'w'; save(); start(); toast(S.color === 'w' ? 'Beyazla oynuyorsun' : 'Siyahla oynuyorsun'); };
  };
  controls(); start();
}

window.addEventListener('pointerdown', () => { if (ac?.state === 'suspended') ac.resume(); }, { passive: true });
home();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { }); // offline is a bonus, never block the app
