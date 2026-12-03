/* Общие помощники: случайные числа, форматирование, SVG-чертежи */
'use strict';

const R = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const RNZ = (a, b) => { let v; do v = R(a, b); while (v === 0); return v; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const sgnR = () => (Math.random() < 0.5 ? -1 : 1);

/* Число: настоящий минус и десятичная запятая */
function N(x) {
  if (typeof x === 'string') return x;
  const a = Math.abs(x);
  const s = Number.isInteger(a) ? String(a) : String(+a.toFixed(4)).replace('.', ',');
  return (x < 0 ? '−' : '') + s;
}
const P = x => (x < 0 ? '(' + N(x) + ')' : N(x));          // в скобках, если отрицательное
const SG = x => (x < 0 ? ' − ' + N(-x) : ' + ' + N(x));      // «+ 3» / «− 3»
function term(c, v, first) {
  if (c === 0) return '';
  const a = Math.abs(c);
  const body = v ? (a === 1 ? '' : N(a)) + v : N(a);
  return (c < 0 ? (first ? '−' : ' − ') : (first ? '' : ' + ')) + body;
}
function poly(list) { let s = ''; for (const [c, v] of list) if (c !== 0) s += term(c, v, s === ''); return s || '0'; }
const sup = n => '<sup>' + n + '</sup>';
const sub = n => '<sub>' + n + '</sub>';
const frac = (a, b) => '<span class="fr"><span>' + a + '</span><span>' + b + '</span></span>';
const fr = (a, b) => { const g = gcd(a, b); return b / g === 1 ? N(a / g) : frac(a / g, b / g); };
const rt = x => '√<span class="ov">' + x + '</span>';
const M = s => '<div class="math">' + s + '</div>';
const deg = '°';

/* Четыре разных варианта ответа: правильный + отвлекающие */
function choice(correct, distractors, extra) {
  const out = [correct];
  for (const d of distractors) if (out.length < 4 && d != null && !out.includes(d)) out.push(d);
  return Object.assign({ type: 'choice', options: out, answer: correct }, extra);
}
function numChoice(ans, cands, extra) {
  const set = [ans];
  for (const c of cands) if (set.length < 4 && Number.isFinite(c) && !set.includes(c)) set.push(c);
  const step = Math.abs(ans) > 30 ? Math.max(1, Math.round(Math.abs(ans) / 10)) : 1;
  for (let k = 1; set.length < 4; k++) { const c = ans + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * step; if (!set.includes(c)) set.push(c); }
  return choice(N(ans), set.slice(1).map(N), extra);
}
const input = (answer, extra) => Object.assign({ type: 'input', answer }, extra);

/* ---------- SVG ---------- */
const f1 = n => (+n).toFixed(1);
const S = {
  svg: (w, h, body) => `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" class="fig" role="img">${body}</svg>`,
  ln: (a, b, c = 'ln') => `<line class="${c}" x1="${f1(a.x)}" y1="${f1(a.y)}" x2="${f1(b.x)}" y2="${f1(b.y)}"/>`,
  pg: (ps, c = 'shape') => `<polygon class="${c}" points="${ps.map(p => f1(p.x) + ',' + f1(p.y)).join(' ')}"/>`,
  tx: (p, s, c = 'lbl') => `<text class="${c}" x="${f1(p.x)}" y="${f1(p.y)}" text-anchor="middle" dominant-baseline="central">${s}</text>`,
  dot: (p, c = 'pt') => `<circle class="${c}" cx="${f1(p.x)}" cy="${f1(p.y)}" r="3.6"/>`,
  circ: (p, r, c = 'shape') => `<circle class="${c}" cx="${f1(p.x)}" cy="${f1(p.y)}" r="${f1(r)}"/>`,
  // угол направления a→b в «математических» градусах (ось y вверх)
  dir: (a, b) => Math.atan2(-(b.y - a.y), b.x - a.x) * 180 / Math.PI,
  at: (v, a, r) => ({ x: v.x + r * Math.cos(a * Math.PI / 180), y: v.y - r * Math.sin(a * Math.PI / 180) }),
  // дуга от направления a1 до a2 против часовой стрелки
  arcDeg(v, a1, a2, r, label, c = 'arc') {
    const d = ((a2 - a1) % 360 + 360) % 360;
    const p1 = S.at(v, a1, r), p2 = S.at(v, a2, r);
    let s = `<path class="${c}" d="M${f1(p1.x)},${f1(p1.y)} A${r},${r} 0 ${d > 180 ? 1 : 0} 0 ${f1(p2.x)},${f1(p2.y)}"/>`;
    if (label != null) s += S.tx(S.at(v, a1 + d / 2, r + (d < 40 ? 20 : 14)), label, c === 'arc hl' ? 'lbl hl' : 'lbl');
    return s;
  },
  // внутренняя дуга угла p1-v-p2
  arc(v, p1, p2, r, label, c) {
    let a1 = S.dir(v, p1), a2 = S.dir(v, p2);
    if ((((a2 - a1) % 360) + 360) % 360 > 180) [a1, a2] = [a2, a1];
    return S.arcDeg(v, a1, a2, r, label, c);
  },
  right(v, p1, p2, s = 11) {
    const u = (p) => { const dx = p.x - v.x, dy = p.y - v.y, l = Math.hypot(dx, dy); return { x: dx / l * s, y: dy / l * s }; };
    const a = u(p1), b = u(p2);
    return `<path class="arc" d="M${f1(v.x + a.x)},${f1(v.y + a.y)} L${f1(v.x + a.x + b.x)},${f1(v.y + a.y + b.y)} L${f1(v.x + b.x)},${f1(v.y + b.y)}"/>`;
  },
  // подпись вершины — отодвинута от центра фигуры
  vl(p, c, s, d = 15) { const dx = p.x - c.x, dy = p.y - c.y, l = Math.hypot(dx, dy) || 1; return S.tx({ x: p.x + dx / l * d, y: p.y + dy / l * d }, s, 'vl'); },
  // подпись стороны — у середины, наружу
  sl(a, b, c, s, d = 14, cls = 'lbl') {
    const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    let nx = -(b.y - a.y), ny = b.x - a.x; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
    if ((m.x - c.x) * nx + (m.y - c.y) * ny < 0) { nx = -nx; ny = -ny; }
    return S.tx({ x: m.x + nx * d, y: m.y + ny * d }, s, cls);
  },
  ticks(a, b, n = 1) {
    const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy);
    const ux = dx / l, uy = dy / l, nx = -uy * 6, ny = ux * 6; let s = '';
    for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 5; const cx = m.x + ux * o, cy = m.y + uy * o; s += `<line class="ln thin" x1="${f1(cx - nx)}" y1="${f1(cy - ny)}" x2="${f1(cx + nx)}" y2="${f1(cy + ny)}"/>`; }
    return s;
  },
  cen: ps => ({ x: ps.reduce((s, p) => s + p.x, 0) / ps.length, y: ps.reduce((s, p) => s + p.y, 0) / ps.length }),
  // вписать точки (математические координаты, y вверх) в рамку W×H
  fit(pts, W, H, pad = 30) {
    const v = Object.values(pts), xs = v.map(p => p.x), ys = v.map(p => p.y);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const s = Math.min((W - 2 * pad) / ((x1 - x0) || 1), (H - 2 * pad) / ((y1 - y0) || 1));
    const ox = (W - s * (x1 - x0)) / 2, oy = (H - s * (y1 - y0)) / 2, out = {};
    for (const k in pts) out[k] = { x: ox + (pts[k].x - x0) * s, y: H - oy - (pts[k].y - y0) * s };
    return out;
  },
  // координатная плоскость: lines [{k,b}], points [{x,y,l}], segs [[p,q]]
  plane({ r = 6, lines = [], points = [], segs = [], arrows = [] }) {
    const W = 260, st = W / (2 * r + 2), c = W / 2, X = x => c + x * st, Y = y => c - y * st;
    let g = '';
    for (let i = -r; i <= r; i++) g += `<line class="grid" x1="${f1(X(i))}" y1="${f1(Y(-r - 1))}" x2="${f1(X(i))}" y2="${f1(Y(r + 1))}"/><line class="grid" x1="${f1(X(-r - 1))}" y1="${f1(Y(i))}" x2="${f1(X(r + 1))}" y2="${f1(Y(i))}"/>`;
    g += `<line class="axis" x1="0" y1="${c}" x2="${W}" y2="${c}"/><line class="axis" x1="${c}" y1="${W}" x2="${c}" y2="0"/>`;
    g += `<path class="axis-h" d="M${W},${c} l-8,-4 v8z M${c},0 l-4,8 h8z"/>`;
    g += S.tx({ x: W - 8, y: c + 12 }, 'x', 'ax') + S.tx({ x: c + 12, y: 9 }, 'y', 'ax');
    g += S.tx({ x: X(1), y: c + 11 }, '1', 'ax') + S.tx({ x: c - 9, y: Y(1) }, '1', 'ax') + S.tx({ x: c - 8, y: c + 11 }, '0', 'ax');
    for (const L of lines) { const xa = -r - 2, xb = r + 2; g += `<line class="plot" x1="${f1(X(xa))}" y1="${f1(Y(L.k * xa + L.b))}" x2="${f1(X(xb))}" y2="${f1(Y(L.k * xb + L.b))}"/>`; }
    for (const [p, q] of segs) g += S.ln({ x: X(p.x), y: Y(p.y) }, { x: X(q.x), y: Y(q.y) }, 'plot');
    for (const [p, q] of arrows) {
      const A = { x: X(p.x), y: Y(p.y) }, B = { x: X(q.x), y: Y(q.y) }, a = Math.atan2(B.y - A.y, B.x - A.x);
      g += S.ln(A, B, 'plot') + `<path class="axis-h hl" d="M${f1(B.x)},${f1(B.y)} L${f1(B.x - 11 * Math.cos(a - .4))},${f1(B.y - 11 * Math.sin(a - .4))} L${f1(B.x - 11 * Math.cos(a + .4))},${f1(B.y - 11 * Math.sin(a + .4))}z"/>`;
    }
    for (const p of points) { g += S.dot({ x: X(p.x), y: Y(p.y) }, 'pt hl'); if (p.l) g += S.tx({ x: X(p.x) + (p.dx ?? 12), y: Y(p.y) - 12 }, p.l, 'vl'); }
    return S.svg(W, W, `<clipPath id="pc"><rect width="${W}" height="${W}"/></clipPath><g clip-path="url(#pc)">${g}</g>`);
  }
};
