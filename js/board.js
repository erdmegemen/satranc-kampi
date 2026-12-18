// 3D-tilted DOM board. Squares live in a CSS-tilted plane (hit-testing stays exact);
// pieces live in a flat overlay placed on each square's projected box, so they "stand up".
import { Chess } from '../vendor/chess.js';

const FILES = 'abcdefgh';
const PIECE_IMG = (c, t) => `img/pieces/${c}${t.toUpperCase()}.svg`;

export class Board {
  constructor(root, { onMove } = {}) {
    this.root = root;
    this.onMove = onMove;
    this.flipped = false;
    this.interactive = false;
    this.sel = null;
    this.pieces = new Map(); // square -> img
    root.classList.add('scene');
    root.innerHTML = `<div class="plane"><div class="grid"></div><svg class="arrows" viewBox="0 0 8 8"></svg></div><div class="pieces"></div>`;
    this.plane = root.querySelector('.plane');
    this.grid = root.querySelector('.grid');
    this.svg = root.querySelector('.arrows');
    this.layer = root.querySelector('.pieces');
    this.buildGrid();
    this.bindInput();
    new ResizeObserver(() => this.place()).observe(root);
    // tilt animates; square rects are only final once it ends (slow phones finish late)
    this.plane.addEventListener('transitionend', () => this.place());
  }

  buildGrid() {
    this.grid.innerHTML = '';
    this.sq = {};
    for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
      const file = this.flipped ? 7 - f : f, rank = this.flipped ? r + 1 : 8 - r;
      const name = FILES[file] + rank;
      const d = document.createElement('div');
      d.className = 'sq ' + ((file + rank) % 2 ? 'light' : 'dark');
      d.dataset.sq = name;
      if (f === 0) d.insertAdjacentHTML('beforeend', `<i class="rk">${rank}</i>`);
      if (r === 7) d.insertAdjacentHTML('beforeend', `<i class="fl">${FILES[file]}</i>`);
      this.grid.appendChild(d);
      this.sq[name] = d;
    }
  }

  setFlip(flipped) {
    if (flipped === this.flipped) return;
    this.flipped = flipped;
    this.buildGrid();
    this.place();
  }

  setTilt(deg) { this.root.style.setProperty('--tilt', deg + 'deg'); setTimeout(() => this.place(), 420); this.place(); }

  // Sync pieces with a FEN; pieces that moved slide (matched by type+color).
  setFen(fen) {
    this.chess = new Chess(fen);
    const want = new Map();
    for (const row of this.chess.board()) for (const p of row) if (p) want.set(p.square, p.color + p.type);
    const old = new Map(this.pieces);
    const next = new Map();
    // keep pieces already on the right square
    for (const [sq, code] of want) {
      const img = old.get(sq);
      if (img && img.dataset.code === code) { next.set(sq, img); old.delete(sq); want.delete(sq); }
    }
    // move a leftover piece of same code if possible
    for (const [sq, code] of want) {
      let found = null;
      for (const [osq, img] of old) if (img.dataset.code === code) { found = osq; break; }
      let img;
      if (found) { img = old.get(found); old.delete(found); }
      else {
        img = document.createElement('img');
        img.className = 'pc fresh'; // no slide-in from the corner on first placement
        img.src = PIECE_IMG(code[0], code[1]);
        img.dataset.code = code;
        img.draggable = false;
        this.layer.appendChild(img);
      }
      next.set(sq, img);
    }
    for (const img of old.values()) { img.classList.add('gone'); setTimeout(() => img.remove(), 250); }
    this.pieces = next;
    this.place();
    const fresh = this.layer.querySelectorAll('.fresh');
    if (fresh.length) { void this.layer.offsetWidth; fresh.forEach(i => i.classList.remove('fresh')); }
  }

  place() {
    const base = this.root.getBoundingClientRect();
    const full = base.width / 8;
    for (const [sq, img] of this.pieces) {
      const r = this.sq[sq].getBoundingClientRect();
      const s = r.width / full; // depth scale
      img.style.width = full * 0.92 + 'px';
      img.style.transform = `translate(${r.left - base.left + r.width / 2}px, ${r.bottom - base.top - r.height * 0.18}px) translate(-50%, -100%) scale(${s})`;
      img.style.zIndex = Math.round(r.bottom);
    }
  }

  clearMarks() {
    for (const d of Object.values(this.sq)) d.classList.remove('hl-g', 'hl-r', 'hl-y', 'sel', 'dot', 'last', 'shake');
    this.svg.innerHTML = '';
  }

  mark(sq, cls) { this.sq[sq]?.classList.add(cls); }

  center(sq) {
    let f = FILES.indexOf(sq[0]), r = 8 - +sq[1];
    if (this.flipped) { f = 7 - f; r = 7 - r; }
    return [f + 0.5, r + 0.5];
  }

  arrow(from, to, color = 'g') {
    const [x1, y1] = this.center(from), [x2, y2] = this.center(to);
    const len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len;
    const ex = x2 - ux * 0.32, ey = y2 - uy * 0.32;
    const ns = 'http://www.w3.org/2000/svg';
    const g = document.createElementNS(ns, 'g');
    g.setAttribute('class', 'ar ar-' + color);
    const l = document.createElementNS(ns, 'line');
    Object.entries({ x1: x1 + ux * 0.15, y1: y1 + uy * 0.15, x2: ex, y2: ey }).forEach(([k, v]) => l.setAttribute(k, v));
    const h = document.createElementNS(ns, 'polygon');
    const px = -uy, py = ux;
    h.setAttribute('points', `${x2 - ux * 0.05},${y2 - uy * 0.05} ${ex - ux * 0.05 + px * 0.28},${ey - uy * 0.05 + py * 0.28} ${ex - ux * 0.05 - px * 0.28},${ey - uy * 0.05 - py * 0.28}`);
    g.append(l, h);
    this.svg.appendChild(g);
  }

  shake(sq) { const d = this.sq[sq]; if (!d) return; d.classList.remove('shake'); void d.offsetWidth; d.classList.add('shake'); }

  // ---- input: tap-tap and drag share one pointer path ----
  bindInput() {
    let drag = null;
    const sqAt = (x, y) => document.elementFromPoint(x, y)?.closest?.('.sq')?.dataset.sq;
    this.root.addEventListener('pointerdown', e => {
      if (!this.interactive) return;
      const sq = sqAt(e.clientX, e.clientY);
      if (!sq) return;
      const p = this.chess.get(sq);
      if (this.sel && this.sel !== sq && !(p && p.color === this.chess.turn())) { this.tryMove(this.sel, sq); return; }
      if (p && p.color === this.chess.turn()) {
        this.select(sq);
        drag = { sq, x: e.clientX, y: e.clientY, on: false, touch: e.pointerType === 'touch' };
        this.root.setPointerCapture(e.pointerId);
      } else this.select(null);
    });
    this.root.addEventListener('pointermove', e => {
      if (!drag) return;
      if (!drag.on && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
      drag.on = true;
      const img = this.pieces.get(drag.sq), base = this.root.getBoundingClientRect();
      img.classList.add('drag');
      const lift = drag.touch ? 40 : 0;
      img.style.transform = `translate(${e.clientX - base.left}px, ${e.clientY - base.top - lift}px) translate(-50%, -70%) scale(1.15)`;
    });
    const end = e => {
      if (!drag) return;
      const d = drag; drag = null;
      if (!d.on) return;
      const img = this.pieces.get(d.sq);
      img.classList.remove('drag');
      const lift = d.touch ? 40 : 0;
      const to = sqAt(e.clientX, e.clientY - lift);
      if (to && to !== d.sq) this.tryMove(d.sq, to); else this.place();
    };
    this.root.addEventListener('pointerup', end);
    this.root.addEventListener('pointercancel', () => { if (drag) { this.pieces.get(drag.sq)?.classList.remove('drag'); drag = null; this.place(); } });
  }

  select(sq) {
    for (const d of Object.values(this.sq)) d.classList.remove('sel', 'dot');
    this.sel = sq;
    if (!sq) return;
    this.mark(sq, 'sel');
    for (const m of this.chess.moves({ square: sq, verbose: true })) this.mark(m.to, 'dot');
  }

  tryMove(from, to) {
    const legal = this.chess.moves({ square: from, verbose: true }).filter(m => m.to === to);
    this.select(null);
    if (!legal.length) { this.place(); this.shake(from); return; }
    const m = legal.find(x => !x.promotion || x.promotion === 'q');
    this.onMove?.(m); // caller decides whether to accept
  }
}
