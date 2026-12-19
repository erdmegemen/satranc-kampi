import { Chess } from '../vendor/chess.js';
import { Board } from './board.js';
import { LEVELS } from '../data/levels.js';
import { BOT, botMove } from './bot.js';
import * as cloud from './cloud.js';
import { checkMove, analyzeGame, placementLevel, PHRASES } from './coach.js';
let OPENINGS = []; // loaded lazily: a broken/missing openings file must not take the whole app down
import('../data/openings.js').then(m => { OPENINGS = m.OPENINGS; if (TAB === 'acilis' && document.querySelector('.tabs')) home(); }).catch(() => { });

// ---------- state ----------
const KEY = 'satranc.v1';
const DEF = { done: {}, xp: 0, days: [], review: {}, fails: {}, ses: true, sound: true, bot: 0, color: 'w', elo: 0, games: [], mine: [], openDone: {}, prate: 600, psolved: {} };
let saved = {}; try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { }
const S = Object.assign({}, DEF, saved);
for (const k in DEF) if (typeof S[k] !== typeof DEF[k] || Array.isArray(S[k]) !== Array.isArray(DEF[k])) S[k] = DEF[k]; // wrong-typed field -> default
if (!(S.bot >= 0 && S.bot <= 2)) S.bot = 0;
const save = () => { S.updatedAt = Date.now(); localStorage.setItem(KEY, JSON.stringify(S)); cloud.pushState(S); };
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
const allEx = () => [...PATH.filter(p => p.kind === 'lesson').flatMap(p => p.item.exercises.map((e, i) => ({ ...e, key: p.id + ':' + i, from: p.item.title }))), ...S.mine];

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
const voice = new Audio(); voice.preload = 'auto';
let clips = {};
fetch('audio/index.json').then(r => r.json()).then(j => clips = j).catch(() => { });
// iOS only lets audio play after a user gesture: prime the element on the first tap
window.addEventListener('pointerdown', () => { if (!voice.dataset.ok) { voice.dataset.ok = 1; voice.muted = true; voice.play().catch(() => { }).finally(() => { voice.pause(); voice.muted = false; }); } }, { passive: true });
const coachSay = (k) => k && PHRASES[k] && say(PHRASES[k], 'c-' + k);
function stopVoice() { voice.pause(); window.speechSynthesis?.cancel(); }
function say(html, key) {
  if (!S.ses) return;
  stopVoice();
  if (key && clips[key]) { voice.src = 'audio/' + key + '.mp3?' + clips[key]; voice.play().catch(() => { }); return; }
}

// ---------- tiny helpers ----------
const $app = document.getElementById('app');
let screenId = 0; // bumped on every screen change; stale async work checks it
const h = (s) => { screenId++; $app.innerHTML = s; window.scrollTo(0, 0); };
const clean = (san) => san.replace(/[+#?!]/g, '');
const tr = (san) => san ? san.replace(/[NBRQK]/g, c => ({ N: 'A', B: 'F', R: 'K', Q: 'V', K: 'Ş' })[c]) : san; // Turkish piece letters on screen
function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 1600); }
function confetti() {
  const c = document.createElement('canvas'); c.className = 'confetti'; c.width = innerWidth; c.height = innerHeight; document.body.appendChild(c);
  const x = c.getContext('2d'), P = Array.from({ length: 90 }, () => ({ x: innerWidth / 2, y: innerHeight / 3, vx: (Math.random() - .5) * 12, vy: -Math.random() * 12 - 3, c: `hsl(${Math.random() * 360},90%,60%)`, r: Math.random() * 6 + 3 }));
  let n = 0; (function f() { x.clearRect(0, 0, c.width, c.height); P.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .45; x.fillStyle = p.c; x.fillRect(p.x, p.y, p.r, p.r); }); if (++n < 80) requestAnimationFrame(f); else c.remove(); })();
}
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

// ---------- home: three tabs ----------
let TAB = 'ders';
function home(tab = TAB) {
  TAB = typeof tab === 'string' ? tab : TAB;
  const idx = unlockedIdx(), next = PATH[idx];
  const due = Object.entries(S.review).filter(([, r]) => r.due <= today()).length;
  const week = (() => { const wd = (new Date().getDay() + 6) % 7; return Array.from({ length: 7 }, (_, i) => S.days.includes(addDays(i - wd))); })();
  const pct = Math.round(idx / PATH.length * 100);
  const tabs = `<div class="tabs">${[['ders', '📘 Ders'], ['taktik', '🧩 Taktik'], ['mac', '♟ Maç'], ['acilis', '📖 Açılış']].map(([k, t]) => `<button data-tab="${k}" class="${k === TAB ? 'on' : ''}">${t}</button>`).join('')}</div>`;
  let body = '';
  if (TAB === 'ders') body = `
  <div class="hero">
    <h2>${next ? (next.kind === 'quiz' ? '🏆 Kontrol zamanı!' : 'Bugünkü görev') : 'Hepsi bitti! 🎉'}</h2>
    <p>${next ? (next.kind === 'quiz' ? `Seviye ${next.lv + 1} toplu kontrol: 6 soru` : `${next.item.title} · ~5 dk`) : 'Yeni dersler yakında. Tekrar yapmaya devam!'}</p>
    ${next ? `<button class="big" id="go">▶ Başla</button>` : ''}
  </div>
  ${due ? `<button class="big green" id="rev">🔁 Tekrar et (${Math.min(due, 5)})</button>` : ''}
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
    const ic = S.done[p.id] === 'placed' ? '⏩' : S.done[p.id] ? '✓' : i > idx ? '🔒' : p.kind === 'quiz' ? '🏆' : '♟';
    return `<button class="node ${st}" data-i="${i}"><span class="ic">${ic}</span><span class="t"><b>${p.kind === 'quiz' ? 'Toplu kontrol' : p.item.title}</b><span>${p.kind === 'quiz' ? '6 soru · 4 doğru geçer' : p.item.idea}</span></span></button>`;
  }).join('')}</div>
      ${lv.boss ? `<p class="muted" style="margin:10px 2px 0">👾 Boss: ${lv.boss}</p>` : ''}
    </div>`).join('')}`;
  if (TAB === 'mac') body = `
  <div class="hero">
    <h2>${S.elo ? `🎯 Seviyen: ~${S.elo} Elo` : '🎯 Seviyeni belirleyelim'}</h2>
    <p>${S.elo ? `Önerilen bot: <b>${BOT[S.bot].name}</b>. Eğitmen kötü hamlede seni durdurur.` : 'Orta bota karşı bir maç oyna. Bitince seviyeni bulup dersleri ona göre açarım.'}</p>
    <button class="big" id="coachm">🧑‍🏫 Eğitmenle maç</button>
  </div>
  <button class="ghost" id="place">🎯 ${S.elo ? 'Seviyemi yeniden ölç' : 'Seviye belirleme maçı'}</button>
  <button class="ghost" id="fp">🤖 Serbest oyun (eğitmensiz)</button>
  <button class="ghost" id="impg">📋 Arkadaşla oynadığım maçı analiz et</button>
  <div class="lvl"><h3>Son maçlar</h3><small>Dokun: hamle hamle sesli analiz</small>
    <div class="nodes">${S.games.length ? S.games.map((g, i) => `<button class="node" data-g="${i}"><span class="ic">${g.res === 'win' ? '🏆' : g.res === 'loss' ? '😵' : g.res === 'draw' ? '🤝' : '⏸'}</span><span class="t"><b>${g.vs ? '👥 ' + esc(g.vs) : g.mode === 'placement' ? 'Seviye maçı' : 'Bot: ' + BOT[g.lvl].name} · ${g.color === 'w' ? 'Beyaz' : 'Siyah'}</b><span>${g.d} · ${Math.ceil(g.moves.length / 2)} hamle</span></span></button>`).join('') : '<p class="muted">Henüz maç yok.</p>'}</div>
  </div>`;
  if (TAB === 'taktik') {
    const ix = PIDX || {};
    if (!PIDX) pidx().then(() => TAB === 'taktik' && document.querySelector('.tabs') && home());
    body = `<div class="hero"><h2>🧩 Bulmaca puanın: ${S.prate}</h2><p>Gerçek oyunlardan binlerce bulmaca. Seviyene göre gelir, çözdükçe zorlaşır.</p>
      <button class="big" id="mix">⚡ Karışık 10 bulmaca</button></div>
      <div class="lvl"><h3>Temalar</h3><small>Bir temayı seç, sadece onu çalış</small>
      <div class="nodes">${Object.entries(ix).map(([k, v]) => `<button class="node" data-t="${k}"><span class="ic">🧩</span><span class="t"><b>${v.name}</b><span>${v.count} bulmaca · ⭐ ${v.min}-${v.max}</span></span></button>`).join('') || '<p class="muted">Yükleniyor…</p>'}</div></div>
      <p class="muted center">Bulmacalar: lichess.org bulmaca veritabanı (CC0)</p>`;
  }
  if (TAB === 'acilis') {
    const groups = {};
    OPENINGS.forEach(o => { (groups[o.color] ||= {}); (groups[o.color][o.cat] ||= []).push(o); });
    body = ['w', 'b'].filter(c => groups[c]).map(c => `
    <div class="lvl"><h3>${c === 'w' ? '⚪ Beyaz taşlarla' : '⚫ Siyah taşlarla'}</h3>
      ${Object.entries(groups[c]).map(([cat, list]) => `<small>${cat}</small><div class="nodes" style="margin-bottom:10px">${list.map(o => `
        <div class="node op"><span class="ic">${S.openDone[o.id] ? '✓' : '📖'}</span><span class="t"><b>${o.name}</b><span>${o.idea}</span></span><button class="try" data-o="${o.id}">Dene</button></div>`).join('')}</div>`).join('')}
    </div>`).join('') + '<p class="muted center">Her denemede rakip farklı cevap verebilir. Eğitmen "rakip bunu yaparsa şunu yap" diye anlatır.</p>';
  }
  h(`<div class="top"><h1>♞ Satranç Kampı</h1><span class="pill">⚡ ${S.xp} XP</span><button class="acct" id="acct">${cloud.user() ? avatar(cloud.user(), 34) : '<span class="signin">Giriş</span>'}</button></div>${tabs}${body}
  <div class="row"><button class="ghost" id="snd">${S.sound ? '🔊' : '🔇'} Ses</button><button class="ghost" id="vc">${S.ses ? '🗣️ Anlatım açık' : '🗣️ Anlatım kapalı'}</button></div>
  <p class="muted center">Taş görselleri: Colin M.L. Burnett (CC BY-SA 3.0) · Hamle motoru: chess.js · Ses: Gemini TTS</p>`);
  const on = (id, fn) => { const e = document.getElementById(id); if (e) e.onclick = fn; };
  document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => home(b.dataset.tab));
  on('acct', account);
  on('impg', importGame);
  on('go', () => open(idx)); on('rev', review);
  on('coachm', () => match('coach')); on('place', () => match('placement')); on('fp', () => match('free'));
  document.querySelectorAll('[data-g]').forEach(b => b.onclick = () => analysis(S.games[+b.dataset.g]));
  on('mix', () => tactics(Object.keys(PIDX || {})));
  document.querySelectorAll('[data-t]').forEach(b => b.onclick = () => tactics([b.dataset.t]));
  document.querySelectorAll('[data-o]').forEach(b => b.onclick = () => opening(OPENINGS.find(o => o.id === b.dataset.o)));
  document.querySelectorAll('.node[data-i]').forEach(b => b.addEventListener('click', () => { const i = +b.dataset.i; if (i <= idx) open(i); else toast('Önce öncekini bitir 🔒'); }));
  on('snd', () => { S.sound = !S.sound; save(); home(); });
  on('vc', () => { S.ses = !S.ses; save(); home(); if (!S.ses) stopVoice(); });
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
  document.getElementById('bk').onclick = () => { stopVoice(); location.hash = ''; home(); };
  const my = screenId, live = () => my === screenId;
  const board = new Board(document.getElementById('bd'));
  const ui = {
    live,
    prog: (i) => { if (live()) document.getElementById('pg').style.width = (i / total * 100) + '%'; },
    turn: (t) => { if (live()) document.getElementById('tn').textContent = t; },
    msg: (html, key) => { if (!live()) return; document.getElementById('msg').innerHTML = `<div class="bubble">${html}</div>`; say(html, key); },
    hint: (fn, label = '💡 Takıldım, ipucu ver') => { if (!live()) return; const d = document.getElementById('hn'); d.innerHTML = fn ? `<button class="hintbtn">${label}</button>` : ''; if (fn) d.firstChild.onclick = fn; },
    fb: (k, t) => { if (!live()) return; document.getElementById('msg').innerHTML = `<div class="fb ${k}">${t}</div>`; },
    wait: (label = 'Devam →', cls = 'big') => new Promise(r => { if (!live()) return; const a = document.getElementById('act'); a.innerHTML = `<button class="${cls}">${label}</button>`; a.firstChild.onclick = () => { a.innerHTML = ''; r(); }; }),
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
  for (const [si, s] of steps.entries()) {
    ui.prog(n++);
    board.setFlip(!!s.flip);
    board.clearMarks();
    board.setFen(s.fen);
    (s.hl || []).forEach(([sq, c]) => board.mark(sq, 'hl-' + c));
    (s.arrows || []).forEach(([a, b, c]) => board.arrow(a, b, c));
    ui.turn('');
    ui.msg(s.text, L.id + '-' + si);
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
      if (s.after) ui.msg(s.after, L.id + '-' + si + 'a');
      if (s.afterArrows) s.afterArrows.forEach(([a, b, cc]) => board.arrow(a, b, cc));
    }
    await ui.wait();
  }
  // slogan card
  ui.prog(n++);
  document.getElementById('bd').style.display = 'none'; ui.turn('');
  document.getElementById('msg').innerHTML = `<div class="card-slogan"><div class="muted" style="color:#d9d0ff">Aklında tut</div><h2>${L.slogan}</h2><div>${L.idea}</div></div>`;
  say(L.slogan + '. ' + L.idea, L.id + '-slogan');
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

// ---------- match vs bot: coach / free / placement ----------
// mode: 'coach' (warns before a bad move is played), 'free', 'placement' (one game vs Orta, sets S.elo)
function match(mode = 'coach', start = null) {
  const coach = mode === 'coach', place = mode === 'placement';
  const title = place ? '🎯 Seviye belirleme maçı' : coach ? '🧑‍🏫 Eğitmenle maç' : '🤖 Serbest oyun';
  const { board, ui } = scaffold(title, 1);
  const bar = document.getElementById('act');
  let chess, game = 0, thinking = false, color = start?.color || S.color, lvl = place ? 1 : S.bot, ended = false, pending = null;
  const show = (m) => { board.clearMarks(); if (m) { board.mark(m.from, 'last'); board.mark(m.to, 'last'); } board.setFen(chess.fen()); };
  const result = () => chess.isCheckmate() ? (chess.turn() !== color ? 'win' : 'loss') : 'draw';
  const over = () => {
    if (!chess.isGameOver()) { ui.turn(chess.turn() === color ? 'Sıra sende' + (chess.inCheck() ? ' · ŞAH! ⚠️' : '') : '🤖 düşünüyor…'); return false; }
    const r = result();
    if (r === 'win') { const xp = 15 * (lvl + 1); S.xp += xp; ui.fb('ok', `🏆 Mat ettin! +${xp} XP`); coachSay('gameWon'); sfx.win(); confetti(); }
    else if (r === 'loss') { ui.fb('no', '😵 Mat oldun. Analizde nerede kaçtığını görelim.'); coachSay('gameLost'); }
    else { ui.fb('no', '🤝 Berabere.'); coachSay('draw'); }
    finish(r);
    return true;
  };
  const finish = (r) => {
    if (ended) return; ended = true;
    ui.turn(''); board.interactive = false; ui.hint(null);
    const g = { d: today(), moves: chess.history(), color, res: r || 'open', lvl, mode };
    if (g.moves.length >= 4) { S.games = [g, ...S.games].slice(0, 10); save(); markDay(); }
    bar.innerHTML = `<div class="row"><button class="big" id="an">📊 Maç analizi</button></div><div class="row" style="margin-top:8px"><button class="ghost" id="ng">🔄 Yeni maç</button><button class="ghost" id="hm2">Ana sayfa</button></div>`;
    document.getElementById('an').onclick = () => analysis(g);
    document.getElementById('ng').onclick = () => { S.color = color === 'w' ? 'b' : 'w'; save(); match(place ? 'coach' : mode); };
    document.getElementById('hm2').onclick = () => home('mac');
    if (g.moves.length < 4) document.getElementById('an').remove();
  };
  const botTurn = async () => {
    const g = game; thinking = true; board.interactive = false; over();
    await sleep(350); // let "thinking" paint before the search blocks the thread
    if (g !== game || !ui.live()) return;
    const m = chess.move(botMove(chess, lvl)); sfx.move(); show(m);
    thinking = false;
    if (!over()) board.interactive = true;
  };
  const apply = (m) => {
    pending = null; ui.hint(null);
    const mv = chess.move({ from: m.from, to: m.to, promotion: m.promotion }); sfx.move(); show(mv);
    if (!over()) botTurn();
  };
  board.onMove = (m) => {
    if (coach) {
      const r = checkMove(chess.fen(), m.san);
      if (!r.ok) {
        sfx.no(); board.place(); board.clearMarks(); board.mark(m.from, 'hl-r'); board.mark(m.to, 'hl-r');
        ui.fb('no', '🧑‍🏫 ' + r.text + '<br><small>Başka hamle dene ya da ipucu iste.</small>');
        coachSay(r.phrase);
        pending = m;
        coachChoices(r);
        return;
      }
    }
    apply(m);
  };
  const coachChoices = (r) => {
    const d = document.getElementById('hn');
    d.innerHTML = `<div class="row"><button class="ghost" id="hint">💡 İpucu</button><button class="ghost" id="anyway">Yine de oyna</button></div>`;
    document.getElementById('hint').onclick = () => {
      if (!r.hint) return;
      board.clearMarks(); board.mark(r.hint.from, 'hl-y'); board.arrow(r.hint.from, r.hint.to, 'g');
      ui.fb('ok', '💡 Yeşil oka bak: ' + tr(r.hint.san) + ' daha iyi. Sen oyna 👆'); coachSay('hintShown');
    };
    document.getElementById('anyway').onclick = () => pending && apply(pending);
  };
  const controls = () => {
    bar.innerHTML = `<div class="row">${place ? '' : `<button class="ghost" id="lv">🤖 ${BOT[lvl].name}</button>`}<button class="ghost" id="un">↶ Geri al</button><button class="ghost" id="end">🏳️ Bitir</button></div>`;
    document.getElementById('lv')?.addEventListener('click', () => { lvl = S.bot = (S.bot + 1) % BOT.length; save(); controls(); toast('Bot: ' + BOT[lvl].name); });
    document.getElementById('un').onclick = () => {
      if (thinking || place || !chess.history().length) return;
      chess.undo(); if (chess.turn() !== color) chess.undo();
      show(); ui.msg('↶ Geri alındı. Bu sefer ŞAT kontrolü yap 🙂'); board.interactive = chess.turn() === color; if (!board.interactive) botTurn(); else over();
    };
    document.getElementById('end').onclick = () => { if (!thinking) { game++; finish(chess.isGameOver() ? result() : 'open'); } };
    if (place) document.getElementById('un').remove();
  };
  // start
  game++; chess = new Chess();
  (start?.moves || []).forEach(s => chess.move(s));
  board.setFlip(color === 'b'); show();
  ui.msg(place ? 'Normal oyna, eğitmen karışmayacak. Maç bitince seviyeni ve hangi dersten başlayacağını söyleyeceğim.'
    : `${color === 'w' ? '⚪ Beyaz' : '⚫ Siyah'} sensin · Bot: <b>${BOT[lvl].name}</b>.${coach ? ' Kötü bir hamle yaparsan seni durdurup uyaracağım.' : ''}`, null);
  coachSay(place ? 'placementStart' : coach ? 'coachStart' : null);
  controls();
  if (chess.turn() !== color) botTurn(); else { board.interactive = true; over(); }
}

// ---------- post-game analysis ----------
async function analysis(g) {
  const n = g.moves.length;
  const { board, ui } = scaffold('📊 Maç analizi', n);
  board.setFlip(g.color === 'b'); board.setFen(new Chess().fen());
  ui.msg('🧑‍🏫 Maçına bakıyorum… <span id="ap">0</span>/' + n, 'c-analysisStart');
  const A = await analyzeGame(g.moves, g.color, (i) => { const e = document.getElementById('ap'); if (e) e.textContent = i; });
  if (!ui.live()) return;
  // turn blunders into personal review puzzles (due today)
  (A.puzzles || []).forEach((pz, i) => {
    const key = `g-${g.d}-${n}-${i}`;
    if (!S.mine.some(x => x.key === key)) { S.mine.push({ ...pz, key, from: 'Kendi maçın' }); S.review[key] = { due: today(), step: 0 }; }
  });
  S.mine = S.mine.slice(-60);
  if (g.mode === 'placement') {
    const P = placementLevel(A, g.res === 'open' ? 'loss' : g.res, g.lvl);
    S.elo = P.elo;
    const si = PATH.findIndex(p => p.id === P.startLesson);
    PATH.slice(0, Math.max(0, si)).forEach(p => { S.done[p.id] ||= 'placed'; }); // skip what they already know
    S.bot = P.elo >= 800 ? 2 : P.elo >= 450 ? 1 : 0;
  }
  save();
  const mine = A.moves.filter(m => m.color === g.color);
  const keyIdx = A.moves.map((m, i) => i).filter(i => A.moves[i].color === g.color && ['blunder', 'mistake'].includes(A.moves[i].cls));
  const CLS = { best: '🌟 En iyi', good: '👍 İyi', book: '📖 Kitap', inacc: '🤏 Ufak hata', mistake: '❓ Hata', blunder: '⁉️ Büyük hata' };
  let cur = -1;
  const pos = (ply) => { const c = new Chess(); g.moves.slice(0, ply + 1).forEach(s => c.move(s)); return c; };
  const step = (i, speak = true) => {
    cur = Math.max(-1, Math.min(n - 1, i));
    ui.prog(cur + 1);
    board.clearMarks();
    if (cur < 0) { board.setFen(new Chess().fen()); summary(); return; }
    const m = A.moves[cur], c = pos(cur), last = c.history({ verbose: true }).pop();
    board.setFen(c.fen()); board.mark(last.from, 'last'); board.mark(last.to, 'last');
    if (m.color === g.color && m.best && m.best !== m.san && ['blunder', 'mistake', 'inacc'].includes(m.cls)) {
      // show the position BEFORE the mistake: red = what you played, green = better
      board.clearMarks(); board.setFen(m.fen);
      const b = new Chess(m.fen).move(m.best); board.arrow(last.from, last.to, 'r'); board.arrow(b.from, b.to, 'g');
    }
    const who = m.color === g.color ? 'Sen' : 'Bot';
    document.getElementById('msg').innerHTML = `<div class="bubble"><b>${Math.floor(cur / 2) + 1}${m.color === 'w' ? '.' : '...'} ${tr(m.san)}</b> · ${who} · ${CLS[m.cls] || ''}<br>${m.text || ''}${m.best && m.best !== m.san && m.color === g.color && m.cls !== 'good' && m.cls !== 'best' && m.cls !== 'book' ? `<br><small>Kırmızı: oynadığın · yeşil: daha iyisi <b>${tr(m.best)}</b></small>` : ''}</div>`;
    if (speak && m.phrase) coachSay(m.phrase);
  };
  const summary = () => {
    const st = A.stats || {};
    document.getElementById('msg').innerHTML = `<div class="bubble">
      <b>Özet</b> · ${g.res === 'win' ? '🏆 Kazandın' : g.res === 'loss' ? '😵 Kaybettin' : g.res === 'draw' ? '🤝 Berabere' : '⏸ Yarım kaldı'}<br>
      Büyük hata: <b>${st.blunders ?? 0}</b> · Hata: <b>${st.mistakes ?? 0}</b>${st.accuracy != null ? ` · İsabet: <b>%${st.accuracy}</b>` : ''}<br>
      ${S.elo && g.mode === 'placement' ? `🎯 Tahmini seviyen: <b>~${S.elo} Elo</b>. Dersler ona göre açıldı.<br>` : ''}
      ${(A.puzzles || []).length ? `🔁 ${(A.puzzles || []).length} hatan bulmaca olarak tekrar listesine eklendi.<br>` : ''}
      ${(A.lessons || []).length ? '<br><b>Bu maçtan dersler:</b>' : ''}</div>
      ${(A.lessons || []).map(l => `<button class="node" data-l="${l.lessonId}"><span class="ic">📘</span><span class="t"><b>${l.title}</b><span>${l.why}</span></span></button>`).join('')}`;
    document.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { const i = PATH.findIndex(p => p.id === b.dataset.l); if (i >= 0) open(i); });
    coachSay(g.mode === 'placement' ? 'levelFound' : (A.lessons || []).length ? 'lessonSuggest' : (A.stats?.blunders ? 'analysisEnd' : 'noMistakes'));
  };
  document.getElementById('act').innerHTML = `<div class="row"><button class="ghost" id="pv">◀</button><button class="big" id="nx" style="flex:2">${keyIdx.length ? '⏭ Sonraki hata' : '▶ Hamle hamle'}</button><button class="ghost" id="nv">▶</button></div><div class="row" style="margin-top:8px"><button class="ghost" id="sm">📋 Özet</button><button class="ghost" id="hm3">Ana sayfa</button></div>`;
  document.getElementById('pv').onclick = () => step(cur - 1);
  document.getElementById('nv').onclick = () => step(cur + 1);
  document.getElementById('nx').onclick = () => { const k = keyIdx.find(i => i > cur); step(k ?? cur + 1); };
  document.getElementById('sm').onclick = () => step(-1);
  document.getElementById('hm3').onclick = () => home('mac');
  step(-1);
}

// ---------- tactics: Lichess CC0 puzzles by theme, matched to the student's puzzle rating ----------
const PT = {
  mateIn1: 'Şah çek, kaçış karelerini say. Tek hamlede mat var.', mateIn2: 'Önce zorlayıcı hamle: şah çek ya da büyük tehdit yap.',
  backRankMate: 'Rakip şahın arka sırası kapalı mı? Kale ya da vezir oraya girebilir mi?', smotheredMate: 'Şahın etrafı kendi taşlarıyla dolu. Atla şah çekebilir misin?',
  hangingPiece: 'Korunmayan bir rakip taşı var. Bul ve al.', fork: 'Tek taşla iki hedefe aynı anda saldırabileceğin kare var mı?',
  pin: 'Bir taş arkasındaki daha değerli taşı koruyor mu? Onu kıpırdatamaz hâle getir.', skewer: 'Değerli taşa saldır; kaçınca arkasındaki taşı al.',
  discoveredAttack: 'Bir taşını oynatınca arkasındaki taşın saldırısı açılıyor mu?', trappedPiece: 'Rakibin kaçacak yeri olmayan bir taşı var mı?',
  capturingDefender: 'Önemli bir taşı koruyan savunucuyu al.', deflection: 'Rakip taşı görevinden uzaklaştır, sonra açılan kareyi kullan.',
  promotion: 'Piyonunu vezire çıkarmanın yolunu bul.',
};
let PIDX = null;
const pidx = async () => PIDX ||= await fetch('data/puzzles/index.json').then(r => r.json()).catch(() => ({}));
const PCACHE = {};
const ptheme = async (t) => PCACHE[t] ||= await fetch(`data/puzzles/${t}.json`).then(r => r.json());

async function tactics(themes) {
  const pool = (await Promise.all(themes.map(async t => (await ptheme(t)).map(p => ({ p, t }))))).flat();
  const r0 = S.prate || S.elo || 600;
  // nearest unsolved puzzles to the student's rating, then shuffled
  const near = pool.filter(x => !S.psolved[x.p[0]]).sort((a, b) => Math.abs(a.p[3] - r0) - Math.abs(b.p[3] - r0)).slice(0, 40);
  const set = near.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).slice(0, 10).map(x => x[1]);
  if (!set.length) return toast('Bu temada çözülmemiş bulmaca kalmadı 🎉');
  const { board, ui } = scaffold('🧩 Taktik', set.length);
  let good = 0;
  for (let i = 0; i < set.length; i++) {
    const { p: [id, fen, moves, rating], t } = set[i];
    const ex = { fen, moves: moves.split(' '), hint: PT[t], explain: 'Bulmaca puanı ' + rating + '.', goal: t.startsWith('mate') || t.endsWith('Mate') ? 'mate' : undefined };
    ui.prog(i);
    ui.msg(`<b>${i + 1}/${set.length}</b> · ${PIDX?.[t]?.name || ''} · ⭐ ${rating}<br>En iyi hamleyi bul.`);
    const res = await runExercise(board, ex, ui);
    if (!ui.live()) return;
    const exp = 1 / (1 + 10 ** ((rating - S.prate) / 400));
    S.prate = Math.round(Math.max(200, S.prate + 32 * ((res === 'clean' ? 1 : res === 'help' ? 0.5 : 0) - exp)));
    S.psolved[id] = 1;
    if (res === 'clean') { good++; S.xp += 5; }
    else { const key = 'p-' + id; if (!S.mine.some(x => x.key === key)) S.mine.push({ ...ex, key, q: 'En iyi hamleyi bul.', from: 'Taktik' }); award(res, key); }
    S.mine = S.mine.slice(-60); save();
  }
  markDay(); sfx.win(); if (good >= 7) confetti();
  h(`<div class="hero center" style="margin-top:18vh"><h2 style="font-size:30px">🧩 ${good}/${set.length}</h2><p>Bulmaca puanın: <b>${S.prate}</b>. Kaçırdıkların tekrar listesine eklendi.</p></div>
    <button class="big" id="again">🔁 10 bulmaca daha</button><button class="ghost" id="hm4">Ana sayfa</button>`);
  document.getElementById('again').onclick = () => tactics(themes);
  document.getElementById('hm4').onclick = () => home('taktik');
}

// ---------- account: sign in, profile, friends, live friend games, game import ----------
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const avatar = (p, size = 40) => p?.photo ? `<img class="av" src="${esc(p.photo)}" style="width:${size}px;height:${size}px">` : `<span class="av" style="width:${size}px;height:${size}px;font-size:${size / 2.2}px">${esc((p?.name || p?.username || '?')[0].toUpperCase())}</span>`;
let unwatch = null;
const stopWatch = () => { unwatch?.(); unwatch = null; };

async function account() {
  stopWatch();
  if (!cloud.enabled) {
    h(`<div class="top"><button class="back" id="bk">‹</button><h1>👤 Hesap</h1></div>
      <div class="hero"><h2>Hesaplar çok yakında</h2><p>Bulut kaydı, arkadaş ekleme ve online maç birazdan açılacak. O zamana kadar ilerlemen bu cihazda saklanıyor.</p></div>`);
    return document.getElementById('bk').onclick = () => home();
  }
  h(`<div class="top"><button class="back" id="bk">‹</button><h1>👤 Hesap</h1></div><p class="muted center">Yükleniyor…</p>`);
  document.getElementById('bk').onclick = () => home();
  await cloud.ready();
  const u = cloud.user();
  if (!u) return signInScreen();
  const fr = await cloud.profiles(u.friends || []);
  h(`<div class="top"><button class="back" id="bk">‹</button><h1>👤 Hesap</h1></div>
    <div class="hero center">
      <label class="avwrap">${avatar(u, 84)}<input type="file" id="ph" accept="image/*" hidden><small>📷 değiştir</small></label>
      <h2>${esc(u.name || 'İsimsiz')}</h2><p>${u.username ? '@' + esc(u.username) : 'Arkadaşların seni bulsun diye kullanıcı adı seç 👇'}</p>
    </div>
    <div class="lvl"><h3>Profil</h3>
      <input class="in" id="nm" placeholder="Adın" maxlength="40" value="${esc(u.name)}">
      <input class="in" id="un" placeholder="kullanici_adi" maxlength="20" value="${esc(u.username)}" autocapitalize="off" autocorrect="off">
      <button class="ghost" id="sv">💾 Kaydet</button></div>
    <div class="lvl"><h3>👥 Arkadaşlar</h3>
      <div class="row"><input class="in" id="fu" placeholder="Arkadaşının kullanıcı adı" autocapitalize="off" autocorrect="off"><button class="try" id="fa" style="flex:none">Ekle</button></div>
      <div class="nodes">${fr.map(f => `<div class="node op">${avatar(f)}<span class="t"><b>${esc(f.name || f.username)}</b><span>@${esc(f.username)}</span></span><button class="try" data-inv="${f.uid}">⚔️ Oyna</button><button class="xbtn" data-rm="${f.uid}">✕</button></div>`).join('') || '<p class="muted">Henüz arkadaş yok.</p>'}</div></div>
    <div class="lvl"><h3>♟ Arkadaş maçları</h3><div class="nodes" id="gl"><p class="muted">Yükleniyor…</p></div>
      <button class="ghost" id="imp" style="margin-top:10px">📋 Başka yerde oynanan maçı içe aktar</button></div>
    <div class="row"><button class="ghost" id="so">Çıkış yap</button><button class="ghost" id="del">Hesabı sil</button></div>
    <p class="muted center">Profilin (ad, kullanıcı adı, fotoğraf) giriş yapmış kullanıcılara görünür. İlerlemen yalnız sana açık.</p>`);
  const on = (id, fn) => { const e = document.getElementById(id); if (e) e.onclick = fn; };
  const tryDo = async (fn, ok) => { try { await fn(); if (ok) toast(ok); account(); } catch (e) { toast(e.message || 'Olmadı'); } };
  on('bk', () => { stopWatch(); home(); });
  on('sv', () => tryDo(async () => { await cloud.saveProfile({ name: document.getElementById('nm').value.trim() }); const un = document.getElementById('un').value.trim().toLowerCase(); if (un && un !== u.username) await cloud.claimUsername(un); }, 'Kaydedildi ✅'));
  on('fa', () => tryDo(() => cloud.addFriend(document.getElementById('fu').value), 'Arkadaş eklendi 👥'));
  on('imp', () => { stopWatch(); importGame(); });
  on('so', () => tryDo(() => cloud.signOut(), 'Çıkış yapıldı'));
  on('del', () => { if (confirm('Hesabın ve buluttaki tüm verin kalıcı olarak silinecek. Bu cihazdaki ilerleme kalır. Emin misin?')) tryDo(() => cloud.deleteAccount(), 'Hesap silindi'); });
  document.getElementById('ph').onchange = (e) => { const f = e.target.files[0]; if (f) tryDo(async () => cloud.saveProfile({ photo: await shrink(f) }), 'Fotoğraf güncellendi 📷'); };
  document.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => tryDo(() => cloud.removeFriend(b.dataset.rm)));
  document.querySelectorAll('[data-inv]').forEach(b => b.onclick = () => tryDo(async () => { const f = fr.find(x => x.uid === b.dataset.inv); if (!u.username) throw new Error('Önce kullanıcı adı seç'); const id = await cloud.invite(f, Math.random() < 0.5 ? 'w' : 'b'); friendGame(id); }));
  unwatch = cloud.watchGames(list => {
    const gl = document.getElementById('gl'); if (!gl) return;
    const opp = (g) => g.w.uid === u.uid ? g.b : g.w;
    gl.innerHTML = list.filter(g => g.status !== 'declined').map(g => {
      const mine = g.w.uid === u.uid ? 'w' : 'b', res = g.status === 'done' ? (g.result === '1/2-1/2' ? '🤝' : (g.result === '1-0') === (mine === 'w') ? '🏆' : '😵') : '';
      const act = g.status === 'invite' ? (g.by === u.uid ? '<span class="muted">bekliyor</span>' : `<button class="try" data-acc="${g.id}">Kabul</button><button class="xbtn" data-dec="${g.id}">✕</button>`)
        : g.status === 'active' ? `<button class="try" data-go="${g.id}">Devam</button>` : `<button class="try" data-an="${g.id}">📊 Analiz</button>`;
      return `<div class="node op">${avatar(opp(g))}<span class="t"><b>${res} ${esc(opp(g).name || opp(g).username)}</b><span>${mine === 'w' ? 'Beyaz' : 'Siyah'} · ${Math.ceil(g.moves.length / 2)} hamle · ${g.status === 'invite' ? 'davet' : g.status === 'active' ? 'oynanıyor' : 'bitti'}</span></span>${act}</div>`;
    }).join('') || '<p class="muted">Arkadaşını "⚔️ Oyna" ile davet et.</p>';
    gl.querySelectorAll('[data-acc]').forEach(b => b.onclick = async () => { await cloud.accept(b.dataset.acc); friendGame(b.dataset.acc); });
    gl.querySelectorAll('[data-dec]').forEach(b => b.onclick = () => cloud.decline(b.dataset.dec));
    gl.querySelectorAll('[data-go]').forEach(b => b.onclick = () => friendGame(b.dataset.go));
    gl.querySelectorAll('[data-an]').forEach(b => b.onclick = () => { stopWatch(); const g = list.find(x => x.id === b.dataset.an); analysis(friendRecord(g, u.uid)); });
  });
}

function friendRecord(g, uid) {
  const color = g.w.uid === uid ? 'w' : 'b', opp = color === 'w' ? g.b : g.w;
  const res = g.result === '1/2-1/2' ? 'draw' : !g.result ? 'open' : (g.result === '1-0') === (color === 'w') ? 'win' : 'loss';
  return { d: new Date(g.created).toISOString().slice(0, 10), moves: g.moves, color, res, lvl: 1, mode: 'friend', vs: opp.name || opp.username };
}

// photo -> 160px JPEG data URL (fits in the profile doc, no storage bucket needed)
function shrink(file) {
  return new Promise((ok, no) => {
    const img = new Image();
    img.onload = () => { const c = document.createElement('canvas'), s = 160, k = Math.max(s / img.width, s / img.height); c.width = c.height = s; c.getContext('2d').drawImage(img, (s - img.width * k) / 2, (s - img.height * k) / 2, img.width * k, img.height * k); ok(c.toDataURL('image/jpeg', 0.75)); URL.revokeObjectURL(img.src); };
    img.onerror = () => no(new Error('Fotoğraf okunamadı'));
    img.src = URL.createObjectURL(file);
  });
}

function signInScreen() {
  h(`<div class="top"><button class="back" id="bk">‹</button><h1>👤 Giriş yap</h1></div>
    <div class="hero"><h2>Hesabını aç</h2><p>İlerlemen kaybolmasın, her cihazda devam et, arkadaşlarınla oyna ve maçlarınızı analiz et.</p>
      <button class="big" id="gg">G Google ile devam et</button></div>
    <div class="lvl"><h3>ya da e-posta ile</h3>
      <input class="in" id="em" type="email" placeholder="E-posta" autocapitalize="off" autocomplete="email">
      <input class="in" id="pw" type="password" placeholder="Şifre (en az 6 karakter)" autocomplete="current-password">
      <div class="row"><button class="ghost" id="li">Giriş yap</button><button class="ghost" id="su">Kayıt ol</button></div>
      <button class="hintbtn" id="fp">Şifremi unuttum</button></div>
    <p class="muted center">Hesap açmadan da tüm dersleri kullanabilirsin; ilerlemen o zaman sadece bu cihazda kalır.</p>`);
  const v = (id) => document.getElementById(id).value.trim();
  const tr = { 'auth/invalid-credential': 'E-posta ya da şifre yanlış', 'auth/email-already-in-use': 'Bu e-posta zaten kayıtlı, giriş yap', 'auth/weak-password': 'Şifre en az 6 karakter olmalı', 'auth/invalid-email': 'E-posta geçersiz' };
  const go = async (fn) => { try { await fn(); } catch (e) { toast(tr[e.code] || e.message); } };
  document.getElementById('bk').onclick = () => home();
  document.getElementById('gg').onclick = () => go(cloud.signInGoogle);
  document.getElementById('li').onclick = () => go(() => cloud.signInEmail(v('em'), document.getElementById('pw').value));
  document.getElementById('su').onclick = () => go(() => cloud.signUpEmail(v('em'), document.getElementById('pw').value));
  document.getElementById('fp').onclick = () => go(async () => { await cloud.resetPassword(v('em')); toast('Sıfırlama e-postası gönderildi'); });
}

// ---------- live game vs a friend ----------
function friendGame(id) {
  stopWatch();
  const { board, ui } = scaffold('⚔️ Arkadaş maçı', 1);
  const uid = cloud.user().uid;
  let color, last = -1, saved = false;
  document.getElementById('act').innerHTML = `<div class="row"><button class="ghost" id="rs">🏳️ Teslim ol</button><button class="ghost" id="bk2">↩ Hesap</button></div>`;
  document.getElementById('bk2').onclick = () => account();
  document.getElementById('rs').onclick = () => confirm('Teslim olmak istiyor musun?') && cloud.resign(id);
  board.onMove = (m) => { board.interactive = false; sfx.move(); cloud.move(id, m.san).catch(e => { toast(e.message); board.interactive = true; }); };
  unwatch = cloud.watchGame(id, (g) => {
    if (!ui.live()) return stopWatch();
    color = g.w.uid === uid ? 'w' : 'b';
    const opp = color === 'w' ? g.b : g.w, c = new Chess();
    g.moves.forEach(m => c.move(m));
    board.setFlip(color === 'b');
    board.clearMarks(); const lm = c.history({ verbose: true }).pop(); if (lm) { board.mark(lm.from, 'last'); board.mark(lm.to, 'last'); }
    board.setFen(c.fen());
    if (g.moves.length > last && last >= 0 && lm && (c.turn() === color)) sfx.move();
    last = g.moves.length;
    if (g.status === 'invite') { ui.msg(`${avatar(opp, 28)} <b>${esc(opp.name || opp.username)}</b> davetini bekliyor… Kabul edince oyun başlar.`); board.interactive = false; ui.turn(''); return; }
    if (g.status === 'declined') { ui.msg('Davet reddedildi.'); board.interactive = false; return; }
    if (g.status === 'done') {
      board.interactive = false; ui.turn('');
      const rec = friendRecord(g, uid);
      ui.fb(rec.res === 'win' ? 'ok' : 'no', rec.res === 'win' ? '🏆 Kazandın!' : rec.res === 'loss' ? '😵 Kaybettin. Analizde nerede kaçtığını görelim.' : '🤝 Berabere.');
      if (!saved && g.moves.length >= 4) { saved = true; S.games = [rec, ...S.games].slice(0, 10); save(); markDay(); }
      document.getElementById('act').innerHTML = `<button class="big" id="an">📊 Sesli maç analizi</button><button class="ghost" id="bk3">↩ Hesap</button>`;
      document.getElementById('an').onclick = () => { stopWatch(); analysis(rec); };
      document.getElementById('bk3').onclick = () => account();
      return;
    }
    const my = c.turn() === color;
    board.interactive = my;
    ui.msg(`${avatar(opp, 28)} <b>${esc(opp.name || opp.username)}</b> · sen ${color === 'w' ? '⚪ beyaz' : '⚫ siyah'}`);
    ui.turn(my ? 'Sıra sende' + (c.inCheck() ? ' · ŞAH! ⚠️' : '') : 'Rakip düşünüyor…');
  });
}

// ---------- import a game played elsewhere (chess.com, over the board) ----------
function importGame() {
  h(`<div class="top"><button class="back" id="bk">‹</button><h1>📋 Maç içe aktar</h1></div>
    <div class="lvl"><h3>Hamleleri yapıştır</h3><small>chess.com'da maç → Paylaş → PGN kopyala. Ya da elle: 1. e4 e5 2. Nf3 ...</small>
      <textarea class="in" id="pg" rows="7" placeholder="1. e4 e5 2. Nf3 Nc6 ..."></textarea>
      <input class="in" id="vs" placeholder="Rakibin adı (isteğe bağlı)" maxlength="30">
      <div class="row"><button class="ghost" id="cw">⚪ Ben beyazdım</button><button class="ghost" id="cb">⚫ Ben siyahtım</button></div></div>`);
  document.getElementById('bk').onclick = () => cloud.user() ? account() : home('mac');
  const go = (color) => {
    const txt = document.getElementById('pg').value, c = new Chess();
    try { c.loadPgn(txt); } catch {
      // plain move list: drop move numbers / results, keep SAN tokens
      try { txt.replace(/\{[^}]*\}|\([^)]*\)|\d+\.(\.\.)?|1-0|0-1|1\/2-1\/2|\*/g, ' ').split(/\s+/).filter(Boolean).forEach(t => c.move(t)); } catch { return toast('Hamleler okunamadı, kontrol et'); }
    }
    const moves = c.history();
    if (moves.length < 4) return toast('En az birkaç hamle gerekli');
    const res = c.isCheckmate() ? (c.turn() !== color ? 'win' : 'loss') : c.isDraw() ? 'draw' : 'open';
    const rec = { d: today(), moves, color, res, lvl: 1, mode: 'import', vs: document.getElementById('vs').value.trim() || 'Arkadaş' };
    S.games = [rec, ...S.games].slice(0, 10); save();
    analysis(rec);
  };
  document.getElementById('cw').onclick = () => go('w');
  document.getElementById('cb').onclick = () => go('b');
}

// ---------- opening trainer: the student plays the line, the opponent varies ----------
const tkey = (t) => { let x = 5381; for (const ch of t) x = (x * 33 + ch.codePointAt(0)) >>> 0; return 'o-' + x.toString(36); };
function opening(op) {
  const { board, ui } = scaffold('📖 ' + op.name, 1);
  const chess = new Chess();
  let node = op.tree, wrong = 0;
  board.setFlip(op.color === 'b'); board.setFen(chess.fen());
  ui.msg(`<b>${op.slogan || op.name}</b><br>${op.idea}`, tkey(op.idea));
  const pick = (nx) => { let r = Math.random() * nx.reduce((s, x) => s + (x.w || 1), 0); return nx.find(x => (r -= (x.w || 1)) < 0) || nx[0]; };
  const coachLine = (shown, spoken) => ui.msg('🧑‍🏫 ' + shown, spoken && tkey(spoken)); // voice reads only the fixed coach text
  const hint = () => {
    const want = node.next[0], b = new Chess(chess.fen()).move(want.san);
    board.clearMarks(); board.mark(b.from, 'hl-y'); board.arrow(b.from, b.to, 'g'); wrong = Math.max(wrong, 1);
  };
  const done = () => {
    board.interactive = false; ui.hint(null); ui.turn('');
    S.openDone[op.id] = (S.openDone[op.id] || 0) + 1; S.xp += 5; save(); markDay(); sfx.ok();
    ui.fb('ok', `✅ Hat bitti! (${S.openDone[op.id]}. kez) Rakip her denemede farklı oynayabilir.`);
    document.getElementById('act').innerHTML = `<button class="big" id="again">🔁 Tekrar dene</button><div class="row" style="margin-top:8px"><button class="ghost" id="cont">🤖 Buradan bota karşı devam</button><button class="ghost" id="back2">📖 Açılışlar</button></div>`;
    document.getElementById('again').onclick = () => opening(op);
    document.getElementById('cont').onclick = () => match('coach', { moves: chess.history(), color: op.color });
    document.getElementById('back2').onclick = () => home('acilis');
  };
  const next = async () => {
    window.__node = node; window.__fen = chess.fen(); // test hook: self-test follows the line
    if (!node.next?.length) return done();
    if (chess.turn() === op.color) { board.interactive = true; ui.turn('Sıra sende · hattın hamlesini oyna'); ui.hint(hint, '💡 Hamleyi göster'); return; }
    board.interactive = false; ui.hint(null); ui.turn('Rakip düşünüyor…');
    await sleep(700);
    if (!ui.live()) return;
    const n = pick(node.next), m = chess.move(n.san);
    sfx.move(); board.clearMarks(); board.mark(m.from, 'last'); board.mark(m.to, 'last'); board.setFen(chess.fen());
    node = n; coachLine(`Rakip <b>${tr(n.san)}</b> oynadı. ${n.say || ''}`, n.say);
    next();
  };
  board.onMove = (m) => {
    const want = node.next[0];
    if (clean(m.san) === clean(want.san)) {
      chess.move(m.san); sfx.move(); board.clearMarks(); board.mark(m.from, 'last'); board.mark(m.to, 'hl-g'); board.setFen(chess.fen());
      node = want; wrong = 0; coachLine('✅ ' + want.say, want.say);
      return next();
    }
    board.setFen(chess.fen()); board.shake(m.from);
    if ((want.alt || []).map(clean).includes(clean(m.san))) { ui.fb('ok', `👍 ${tr(m.san)} de oynanır, ama bu hatta <b>${tr(want.san)}</b> çalışıyoruz.`); return; }
    wrong++; sfx.no(); coachSay('tryAgain');
    if (wrong >= 2) { hint(); ui.fb('no', '💡 ' + want.say); } else ui.fb('no', 'Bu hatta başka bir hamle var. Tekrar dene 🙂');
  };
  next();
}

window.addEventListener('pointerdown', () => { if (ac?.state === 'suspended') ac.resume(); }, { passive: true });
cloud.onAuth(async (u) => {
  if (u) { try { Object.assign(S, await cloud.pullState(S)); localStorage.setItem(KEY, JSON.stringify(S)); cloud.pushState(S); } catch { } }
  if (document.querySelector('.tabs')) home(); else if (document.querySelector('h1')?.textContent.includes('Hesap') || document.querySelector('h1')?.textContent.includes('Giriş')) account();
});
if (cloud.wasSignedIn()) cloud.ready();
home();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { }); // offline is a bonus, never block the app
