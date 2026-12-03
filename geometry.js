/* Геометрия, 7–9 класс. Чертежи строятся по реальным размерам */
'use strict';

const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15], [20, 21, 29], [12, 16, 20]];
const W0 = 300, H0 = 190;

/* треугольник по двум углам при основании AB; lab = подписи углов {A,B,C}, hl = какой угол выделить */
function triByAngles(A, B, lab, o = {}) {
  const t = Math.sin(B * Math.PI / 180) / Math.sin((A + B) * Math.PI / 180);
  const p = S.fit({ A: { x: 0, y: 0 }, B: { x: 1, y: 0 }, C: { x: t * Math.cos(A * Math.PI / 180), y: t * Math.sin(A * Math.PI / 180) }, ...(o.extra || {}) }, W0, H0, 34);
  const c = S.cen([p.A, p.B, p.C]);
  let g = S.pg([p.A, p.B, p.C]);
  if (o.ext) g += S.ln(p.C, p.D);
  if (o.ticks) g += S.ticks(p.A, p.C) + S.ticks(p.B, p.C);
  const ang = (v, a, b, k) => (lab[k] == null ? '' : lab[k] === 'R' ? S.right(v, a, b) : S.arc(v, a, b, k === 'C' ? 20 : 24, lab[k], o.hl === k ? 'arc hl' : 'arc'));
  g += ang(p.A, p.B, p.C, 'A') + ang(p.B, p.A, p.C, 'B') + ang(p.C, p.A, p.B, 'C');
  if (o.ext) g += S.arc(p.C, p.D, p.B, 22, o.ext, o.hl === 'ext' ? 'arc hl' : 'arc') + S.vl(p.D, p.C, 'D', 13);
  g += S.vl(p.A, c, 'A') + S.vl(p.B, c, 'B') + S.vl(p.C, c, 'C');
  return S.svg(W0, H0, g);
}

/* прямоугольный треугольник: катеты a (по горизонтали), b (по вертикали) и подписи сторон */
function rightTri(a, b, lab, o = {}) {
  const p = S.fit({ C: { x: 0, y: 0 }, B: { x: a, y: 0 }, A: { x: 0, y: b } }, W0, H0, 32), c = S.cen([p.A, p.B, p.C]);
  let g = S.pg([p.A, p.B, p.C]) + S.right(p.C, p.A, p.B);
  if (o.angA) g += S.arc(p.A, p.C, p.B, 22, o.angA === true ? null : o.angA, 'arc hl');
  g += S.sl(p.C, p.B, c, lab.a, 14, lab.a === '?' ? 'lbl hl' : 'lbl') + S.sl(p.C, p.A, c, lab.b, 16, lab.b === '?' ? 'lbl hl' : 'lbl') + S.sl(p.A, p.B, c, lab.c, 14, lab.c === '?' ? 'lbl hl' : 'lbl');
  g += S.vl(p.A, c, 'A') + S.vl(p.B, c, 'B') + S.vl(p.C, c, 'C');
  return S.svg(W0, H0, g);
}

function polyFig(pts, names, sides, o = {}) {
  const p = S.fit(pts, W0, H0, 32), keys = Object.keys(pts).filter(k => !k.startsWith('_')), main = keys.filter(k => !k.startsWith('h'));
  const c = S.cen(main.map(k => p[k]));
  let g = S.pg(main.map(k => p[k]));
  for (const [a, b, cls] of (o.lines || [])) g += S.ln(p[a], p[b], cls || 'ln dash');
  for (const [v, a, b] of (o.rights || [])) g += S.right(p[v], p[a], p[b], 9);
  for (const [a, b, s] of sides) g += S.sl(p[a], p[b], o.cen ? p[o.cen] : c, s, 14, s === '?' ? 'lbl hl' : 'lbl');
  for (const [k1, k2, s] of (o.inner || [])) g += S.tx({ x: (p[k1].x + p[k2].x) / 2 + 10 + s.length * 4.4, y: (p[k1].y + p[k2].y) / 2 }, s, 'lbl');
  names.forEach((n, i) => { if (n) g += S.vl(p[main[i]], c, n); });
  return S.svg(W0, H0, g);
}

/* параллельные прямые и секущая. Позиции углов: ur, ul, ll, lr у вершин T (сверху) и B (снизу) */
function parallelFig(alpha, m1, m2) {
  const k = 1 / Math.tan(alpha * Math.PI / 180), T = { x: 150 + 42 * k, y: 62 }, B = { x: 150 - 42 * k, y: 146 };
  const dirOf = { ur: [0, alpha], ul: [alpha, 180], ll: [180, alpha + 180], lr: [alpha + 180, 360] };
  const top = S.at(T, alpha, 70), bot = S.at(B, alpha + 180, 70);
  let g = S.ln({ x: 14, y: T.y }, { x: 286, y: T.y }) + S.ln({ x: 14, y: B.y }, { x: 286, y: B.y }) + S.ln(bot, top);
  g += S.tx({ x: 22, y: T.y - 12 }, 'a', 'vl') + S.tx({ x: 22, y: B.y - 12 }, 'b', 'vl');
  for (const [m, lbl, cls] of [[m1, '1', 'arc'], [m2, '2', 'arc hl']]) {
    const V = m[0] === 'T' ? T : B, [a1, a2] = dirOf[m.slice(1)];
    g += S.arcDeg(V, a1, a2, 18, lbl, cls);
  }
  return S.svg(W0, 205, g);
}

function circleBase(extra, W = W0, H = 210) {
  const pts = { O: { x: 0, y: 0 }, _e: { x: 1, y: 0 }, _w: { x: -1, y: 0 }, _n: { x: 0, y: 1 }, _s: { x: 0, y: -1 }, ...extra };
  const p = S.fit(pts, W, H, 26); p.r = Math.hypot(p._e.x - p.O.x, p._e.y - p.O.y);
  return p;
}
const polar = a => ({ x: Math.cos(a * Math.PI / 180), y: Math.sin(a * Math.PI / 180) });

const GEOMETRY = [
/* ===================== 7 класс ===================== */
{
  id: 'angles', grade: 7, title: 'Смежные и вертикальные углы', icon: '∠',
  theory: `<ul><li><b>Смежные</b> углы — у них одна сторона общая, а две другие образуют прямую. Их сумма <b>180°</b></li>
  <li><b>Вертикальные</b> углы образуются при пересечении двух прямых и лежат напротив друг друга. Они <b>равны</b></li>
  <li>При пересечении двух прямых получаются две пары вертикальных углов, соседние углы смежные</li></ul>`,
  gens: [
    { lvl: 1, f(d) {
      const a = d === 1 ? pick([30, 40, 50, 60, 70, 110, 120, 130, 140, 150]) : R(4, 34) * 5;
      const p = S.fit({ A: { x: -1.2, y: 0 }, B: { x: 1.2, y: 0 }, O: { x: 0, y: 0 }, C: { ...polar(a), y: Math.sin(a * Math.PI / 180) } }, W0, 160, 28);
      const g = S.ln(p.A, p.B) + S.ln(p.O, p.C) + S.arcDeg(p.O, 0, a, 22, a + deg) + S.arcDeg(p.O, a, 180, 30, '?', 'arc hl') + S.vl(p.A, p.O, 'A') + S.vl(p.B, p.O, 'B') + S.tx({ x: p.O.x, y: p.O.y + 14 }, 'O', 'vl') + S.vl(p.C, p.O, 'C');
      return input(180 - a, { unit: deg, q: `∠BOC = ${a}°. Найдите угол AOC.`, fig: S.svg(W0, 160, g),
        explain: ['Углы AOC и BOC смежные — их сумма 180°.', `∠AOC = 180° − ${a}° = ${180 - a}°`] });
    } },
    { lvl: 1, f() {
      const a = R(5, 16) * 5, vert = Math.random() < .5;
      const p = S.fit({ a1: { x: -1, y: 0 }, a2: { x: 1, y: 0 }, b1: { x: -Math.cos(a * Math.PI / 180), y: -Math.sin(a * Math.PI / 180) }, b2: polar(a), O: { x: 0, y: 0 } }, W0, 170, 22);
      let g = S.ln(p.a1, p.a2) + S.ln(p.b1, p.b2) + S.arcDeg(p.O, 0, a, 22, '1');
      g += vert ? S.arcDeg(p.O, 180, 180 + a, 22, '2', 'arc hl') : S.arcDeg(p.O, a, 180, 26, '2', 'arc hl');
      return input(vert ? a : 180 - a, { unit: deg, q: `Две прямые пересекаются. ∠1 = ${a}°. Найдите ∠2.`, fig: S.svg(W0, 170, g),
        explain: vert ? ['∠1 и ∠2 вертикальные (лежат напротив друг друга).', `Вертикальные углы равны: ∠2 = ${a}°`] : ['∠1 и ∠2 смежные — вместе образуют развёрнутый угол.', `∠2 = 180° − ${a}° = ${180 - a}°`] });
    } },
    { lvl: 2, f() {
      const k = R(1, 8) * 10, small = (180 - k) / 2, askBig = Math.random() < .6;
      return input(askBig ? small + k : small, { unit: deg, q: `Один из смежных углов на ${k}° больше другого. Найдите <b>${askBig ? 'больший' : 'меньший'}</b> угол.`,
        explain: ['Пусть меньший угол x, тогда больший x + ' + k + '°. Сумма смежных углов 180°:', `x + x + ${k} = 180  →  2x = ${180 - k}  →  x = ${small}°`, `Больший: ${small}° + ${k}° = ${small + k}°`] });
    } },
    { lvl: 3, f() {
      if (Math.random() < .5) {
        const [m, n] = pick([[1, 2], [1, 3], [2, 3], [1, 4], [1, 5], [4, 5], [2, 7], [5, 7], [1, 8], [7, 11]]), part = 180 / (m + n);
        return input(n * part, { unit: deg, q: `Смежные углы относятся как ${m} : ${n}. Найдите больший угол.`,
          explain: [`Всего частей ${m} + ${n} = ${m + n}, вместе они дают 180°.`, `Одна часть: 180° : ${m + n} = ${part}°`, `Больший угол: ${n} · ${part}° = ${n * part}°`] });
      }
      const s = R(4, 16) * 10;
      return input(180 - s / 2, { unit: deg, q: `При пересечении двух прямых сумма двух из образовавшихся углов равна ${s}°. Найдите один из двух других углов.`,
        explain: ['Смежные углы дали бы в сумме 180°, значит это пара вертикальных углов.', `Каждый из них ${s}° : 2 = ${s / 2}°`, `Соседний угол смежный: 180° − ${s / 2}° = ${180 - s / 2}°`] });
    } }
  ]
},
{
  id: 'triangle', grade: 7, title: 'Сумма углов треугольника', icon: '△',
  theory: `<ul><li>Сумма углов любого треугольника <b>180°</b></li>
  <li>В прямоугольном треугольнике сумма острых углов <b>90°</b></li>
  <li>В равнобедренном углы при основании равны</li>
  <li><b>Внешний угол</b> равен сумме двух внутренних, не смежных с ним</li></ul>`,
  gens: [
    { lvl: 1, f(d) {
      let A, B; do { A = d === 1 ? R(3, 9) * 10 : R(25, 100); B = d === 1 ? R(3, 9) * 10 : R(25, 100); } while (A + B > 140 || A + B < 60);
      return input(180 - A - B, { unit: deg, q: `В треугольнике ABC ∠A = ${A}°, ∠B = ${B}°. Найдите ∠C.`, fig: triByAngles(A, B, { A: A + deg, B: B + deg, C: '?' }, { hl: 'C' }),
        explain: ['Сумма углов треугольника 180°.', `∠C = 180° − ${A}° − ${B}° = ${180 - A - B}°`] });
    } },
    { lvl: 1, f() {
      const a = R(22, 58);
      return input(90 - a, { unit: deg, q: `В треугольнике ABC угол B прямой, ∠A = ${a}°. Найдите ∠C.`, fig: triByAngles(a, 90, { A: a + deg, B: 'R', C: '?' }, { hl: 'C' }),
        explain: ['В прямоугольном треугольнике сумма острых углов 90°.', `∠C = 90° − ${a}° = ${90 - a}°`] });
    } },
    { lvl: 2, f() {
      if (Math.random() < .5) {
        const v = R(20, 70) * 2, b = (180 - v) / 2;
        return input(b, { unit: deg, q: `Треугольник ABC равнобедренный, AC = BC, ∠C = ${v}°. Найдите угол A.`, fig: triByAngles(b, b, { A: '?', C: v + deg }, { ticks: 1, hl: 'A' }),
          explain: ['В равнобедренном треугольнике углы при основании равны: ∠A = ∠B.', `∠A + ∠B = 180° − ${v}° = ${180 - v}°`, `∠A = ${180 - v}° : 2 = ${b}°`] });
      }
      const b = R(25, 70);
      return input(180 - 2 * b, { unit: deg, q: `Треугольник ABC равнобедренный, AC = BC, ∠A = ${b}°. Найдите угол C.`, fig: triByAngles(b, b, { A: b + deg, C: '?' }, { ticks: 1, hl: 'C' }),
        explain: [`Углы при основании равны: ∠B = ∠A = ${b}°`, `∠C = 180° − 2 · ${b}° = ${180 - 2 * b}°`] });
    } },
    { lvl: 2, f() {
      let A, B; do { A = R(28, 75); B = R(28, 75); } while (A + B > 125);
      const t = Math.sin(B * Math.PI / 180) / Math.sin((A + B) * Math.PI / 180), C = { x: t * Math.cos(A * Math.PI / 180), y: t * Math.sin(A * Math.PI / 180) };
      const D = { x: C.x * 1.45, y: C.y * 1.45 }, findExt = Math.random() < .6;
      const fig = triByAngles(A, B, { A: A + deg, B: findExt ? B + deg : '?' }, { extra: { D }, ext: findExt ? '?' : (A + B) + deg, hl: findExt ? 'ext' : 'B' });
      return findExt
        ? input(A + B, { unit: deg, q: `∠A = ${A}°, ∠B = ${B}°. Найдите внешний угол BCD.`, fig, explain: ['Внешний угол треугольника равен сумме двух внутренних углов, не смежных с ним.', `∠BCD = ∠A + ∠B = ${A}° + ${B}° = ${A + B}°`] })
        : input(B, { unit: deg, q: `Внешний угол BCD равен ${A + B}°, ∠A = ${A}°. Найдите ∠B.`, fig, explain: ['Внешний угол равен сумме двух внутренних, не смежных с ним: ∠BCD = ∠A + ∠B.', `∠B = ${A + B}° − ${A}° = ${B}°`] });
    } },
    { lvl: 3, f() {
      const r = pick([[1, 2, 3], [2, 3, 4], [1, 3, 5], [3, 4, 5], [1, 2, 6], [2, 3, 5], [1, 4, 7], [4, 5, 6], [2, 5, 8], [1, 1, 4]]), s = r[0] + r[1] + r[2], part = 180 / s;
      return input(r[2] * part, { unit: deg, q: `Углы треугольника относятся как ${r.join(' : ')}. Найдите наибольший угол.`,
        explain: [`Всего частей: ${r.join(' + ')} = ${s}`, `Одна часть: 180° : ${s} = ${part}°`, `Наибольший угол: ${r[2]} · ${part}° = ${r[2] * part}°`] });
    } }
  ]
},
{
  id: 'parallel', grade: 7, title: 'Параллельные прямые', icon: '∥',
  theory: `<p>Две параллельные прямые a и b пересечены секущей. Образуются 8 углов.</p>
  <ul><li><b>Соответственные</b> углы (одинаково расположены) — равны</li>
  <li><b>Накрест лежащие</b> (между прямыми, по разные стороны от секущей) — равны</li>
  <li><b>Односторонние</b> (между прямыми, по одну сторону) — в сумме 180°</li>
  <li>Вертикальные равны, смежные дают 180°</li></ul>`,
  gens: [1, 2].map(lvl => ({ lvl, f(d) {
    const pairs = {
      1: [['Tur', 'Bur', 'соответственные', 1], ['Tll', 'Bll', 'соответственные', 1], ['Tul', 'Bul', 'соответственные', 1], ['Blr', 'Tlr', 'соответственные', 1], ['Tur', 'Tll', 'вертикальные', 1], ['Bul', 'Blr', 'вертикальные', 1]],
      2: [['Tll', 'Bur', 'накрест лежащие', 1], ['Tlr', 'Bul', 'накрест лежащие', 1], ['Tll', 'Bul', 'односторонние', 0], ['Tlr', 'Bur', 'односторонние', 0], ['Tur', 'Tul', 'смежные', 0], ['Bll', 'Blr', 'смежные', 0]]
    };
    const list = d >= 2 ? pairs[2].concat(pairs[1].slice(0, 2)) : pairs[1];
    let [m1, m2, name, eq] = pick(list); if (Math.random() < .5) [m1, m2] = [m2, m1];
    const alpha = pick([40, 45, 50, 55, 60, 65, 70, 75, 105, 110, 115, 120, 125, 130, 135, 140]);
    const val = m => (/ur|ll/.test(m) ? alpha : 180 - alpha), v1 = val(m1), v2 = val(m2);
    return input(v2, { unit: deg, q: `a ∥ b, ∠1 = ${v1}°. Найдите ∠2.`, fig: parallelFig(alpha, m1, m2),
      explain: [`∠1 и ∠2 — ${name} углы.`, eq ? `${name[0].toUpperCase() + name.slice(1)} углы равны: ∠2 = ${v1}°` : `Их сумма 180°: ∠2 = 180° − ${v1}° = ${v2}°`] });
  } })).concat([{ lvl: 3, f() {
    const k = R(1, 7) * 10, big = (180 + k) / 2;
    return input(big, { unit: deg, q: `a ∥ b. Один из односторонних углов на ${k}° больше другого. Найдите больший угол.`,
      explain: ['Сумма односторонних углов при параллельных прямых 180°.', `x + (x + ${k}) = 180  →  x = ${(180 - k) / 2}°`, `Больший: ${(180 - k) / 2}° + ${k}° = ${big}°`] });
  } }])
},
/* ===================== 8 класс ===================== */
{
  id: 'pythag', grade: 8, title: 'Теорема Пифагора', icon: 'c' + sup(2),
  theory: `<p>В прямоугольном треугольнике квадрат гипотенузы равен сумме квадратов катетов:</p>
  <p class="big">c<sup>2</sup> = a<sup>2</sup> + b<sup>2</sup></p>
  <ul><li>Гипотенуза c = √(a<sup>2</sup> + b<sup>2</sup>)</li><li>Катет a = √(c<sup>2</sup> − b<sup>2</sup>)</li>
  <li>Полезные тройки: 3-4-5, 5-12-13, 8-15-17, 7-24-25</li></ul>`,
  gens: [
    { lvl: 1, f(d) {
      const [a0, b0, c0] = pick(TRIPLES.slice(0, d > 1 ? 8 : 4)), k = d === 1 ? R(1, 2) : R(1, 3), [a, b, c] = [a0 * k, b0 * k, c0 * k];
      return input(c, { q: 'Найдите гипотенузу AB.', fig: rightTri(a, b, { a, b, c: '?' }),
        explain: ['По теореме Пифагора: AB² = AC² + BC²', `AB² = ${b}² + ${a}² = ${b * b} + ${a * a} = ${c * c}`, `AB = ${rt(c * c)} = ${c}`] });
    } },
    { lvl: 1, f(d) {
      const [a0, b0, c0] = pick(TRIPLES.slice(0, d > 1 ? 8 : 4)), k = R(1, 3), [a, b, c] = [a0 * k, b0 * k, c0 * k];
      return input(a, { q: 'Найдите катет BC.', fig: rightTri(a, b, { a: '?', b, c }),
        explain: ['По теореме Пифагора: BC² = AB² − AC²', `BC² = ${c}² − ${b}² = ${c * c} − ${b * b} = ${a * a}`, `BC = ${rt(a * a)} = ${a}`] });
    } },
    { lvl: 2, f() {
      const [a0, b0, c0] = pick(TRIPLES), k = R(1, 3), [a, b, c] = [a0 * k, b0 * k, c0 * k];
      return input(c, { q: `Стороны прямоугольника ${a} и ${b}. Найдите его диагональ.`,
        fig: polyFig({ A: { x: 0, y: 0 }, B: { x: a, y: 0 }, C: { x: a, y: b }, D: { x: 0, y: b } }, ['A', 'B', 'C', 'D'], [['A', 'B', a], ['B', 'C', b]], { lines: [['A', 'C', 'ln hl']], inner: [] }),
        explain: ['Диагональ делит прямоугольник на два прямоугольных треугольника, она — гипотенуза.', `AC² = ${a}² + ${b}² = ${a * a + b * b}`, `AC = ${c}`] });
    } },
    { lvl: 2, f() {
      const [a0, b0, c0] = pick(TRIPLES.slice(0, 6)), k = R(1, 2), [a, h, c] = [a0 * k, b0 * k, c0 * k];
      return input(h, { q: `В равнобедренном треугольнике боковая сторона ${c}, основание ${2 * a}. Найдите высоту, проведённую к основанию.`,
        fig: polyFig({ A: { x: -a, y: 0 }, B: { x: a, y: 0 }, C: { x: 0, y: h }, hH: { x: 0, y: 0 } }, ['A', 'B', 'C'], [['A', 'B', 2 * a], ['B', 'C', c]], { lines: [['C', 'hH', 'ln dash hl']], rights: [['hH', 'B', 'C']], inner: [] }),
        explain: [`Высота к основанию равнобедренного треугольника делит основание пополам: ${2 * a} : 2 = ${a}`, `Из прямоугольного треугольника: h² = ${c}² − ${a}² = ${c * c} − ${a * a} = ${h * h}`, `h = ${h}`] });
    } },
    { lvl: 3, f() {
      const [a0, b0, c0] = pick(TRIPLES.slice(0, 6)), k = R(1, 2), [a, b, c] = [a0 * k, b0 * k, c0 * k];
      if (Math.random() < .5) return input(c, { q: `Диагонали ромба равны ${2 * a} и ${2 * b}. Найдите сторону ромба.`,
        explain: ['Диагонали ромба перпендикулярны и делятся точкой пересечения пополам.', `Половины диагоналей: ${a} и ${b} — это катеты, сторона — гипотенуза.`, `Сторона = √(${a}² + ${b}²) = ${rt(a * a + b * b)} = ${c}`] });
      return input(b, { unit: ' м', q: `Лестница длиной ${c} м приставлена к стене. Нижний конец стоит в ${a} м от стены. На какой высоте верхний конец?`,
        explain: ['Стена, земля и лестница образуют прямоугольный треугольник; лестница — гипотенуза.', `h² = ${c}² − ${a}² = ${c * c - a * a}`, `h = ${b} м`] });
    } }
  ]
},
{
  id: 'area', grade: 8, title: 'Площади фигур', icon: 'S',
  theory: `<ul><li>Прямоугольник: S = a · b</li><li>Параллелограмм: S = a · h</li>
  <li>Треугольник: S = ½ · a · h; прямоугольный: S = ½ · a · b (катеты)</li>
  <li>Трапеция: S = (a + b) : 2 · h</li><li>Ромб: S = ½ · d₁ · d₂</li></ul>
  <p>h — высота, проведённая к стороне a.</p>`,
  gens: [
    { lvl: 1, f() {
      const a = R(3, 15), b = R(2, 12);
      return input(a * b, { q: 'Найдите площадь прямоугольника.', fig: polyFig({ A: { x: 0, y: 0 }, B: { x: a, y: 0 }, C: { x: a, y: b }, D: { x: 0, y: b } }, [], [['A', 'B', a], ['B', 'C', b]], { rights: [['A', 'B', 'D']] }),
        explain: ['S = a · b', `S = ${a} · ${b} = ${a * b}`] });
    } },
    { lvl: 1, f() {
      let a, h; do { a = R(4, 16); h = R(3, 12); } while (a * h % 2);
      const px = a * (0.25 + Math.random() * 0.5);
      return input(a * h / 2, { q: 'Найдите площадь треугольника.', fig: polyFig({ A: { x: 0, y: 0 }, B: { x: a, y: 0 }, C: { x: px, y: h }, hH: { x: px, y: 0 } }, [], [['A', 'B', a]], { lines: [['C', 'hH']], rights: [['hH', 'B', 'C']], inner: [['C', 'hH', 'h = ' + h]] }),
        explain: ['S = ½ · a · h', `S = ½ · ${a} · ${h} = ${a * h / 2}`] });
    } },
    { lvl: 2, f() {
      const a = R(4, 14), h = R(3, 10), s = R(2, 4);
      return input(a * h, { q: `Основание параллелограмма ${a}, высота ${h}. Найдите площадь.`, fig: polyFig({ A: { x: 0, y: 0 }, B: { x: a, y: 0 }, C: { x: a + s, y: h }, D: { x: s, y: h }, hH: { x: s, y: 0 } }, ['A', 'B', 'C', 'D'], [['A', 'B', a]], { lines: [['D', 'hH']], rights: [['hH', 'A', 'D']], inner: [['D', 'hH', 'h = ' + h]] }),
        explain: ['S = a · h (основание на высоту к нему)', `S = ${a} · ${h} = ${a * h}`] });
    } },
    { lvl: 2, f() {
      let a, b, h; do { a = R(6, 16); b = R(2, a - 2); h = R(3, 10); } while ((a + b) * h % 2);
      const s = Math.max(0.7, (a - b) / 2 + R(-1, 1));
      return input((a + b) * h / 2, { q: `Основания трапеции ${a} и ${b}, высота ${h}. Найдите площадь.`, fig: polyFig({ A: { x: 0, y: 0 }, B: { x: a, y: 0 }, C: { x: s + b, y: h }, D: { x: s, y: h }, hH: { x: s, y: 0 } }, ['A', 'B', 'C', 'D'], [['A', 'B', a], ['D', 'C', b]], { lines: [['D', 'hH']], rights: [['hH', 'B', 'D']], inner: [['D', 'hH', 'h = ' + h]] }),
        explain: ['S = (a + b) : 2 · h', `S = (${a} + ${b}) : 2 · ${h} = ${(a + b) / 2} · ${h} = ${N((a + b) * h / 2)}`] });
    } },
    { lvl: 2, f() {
      let d1, d2; do { d1 = R(4, 16); d2 = R(4, 14); } while (d1 * d2 % 2 || d1 === d2);
      return input(d1 * d2 / 2, { q: `Диагонали ромба равны ${d1} и ${d2}. Найдите его площадь.`, fig: polyFig({ A: { x: -d1 / 2, y: 0 }, B: { x: 0, y: -d2 / 2 }, C: { x: d1 / 2, y: 0 }, D: { x: 0, y: d2 / 2 } }, ['A', 'B', 'C', 'D'], [], { lines: [['A', 'C'], ['B', 'D']] }),
        explain: ['Площадь ромба равна половине произведения диагоналей: S = ½ · d₁ · d₂', `S = ½ · ${d1} · ${d2} = ${d1 * d2 / 2}`] });
    } },
    { lvl: 3, f() {
      const t = R(0, 2);
      if (t === 0) { let a, b; do { a = R(3, 14); b = R(3, 14); } while (a * b % 2); return input(a * b / 2, { q: `Катеты прямоугольного треугольника ${a} и ${b}. Найдите его площадь.`, fig: rightTri(a, b, { a, b, c: '' }), explain: ['Один катет — высота к другому, поэтому S = ½ · a · b', `S = ½ · ${a} · ${b} = ${a * b / 2}`] }); }
      if (t === 1) { let a, h; do { a = R(3, 12); h = R(2, 12); } while (a * h % 2); const Sa = a * h / 2; return input(h, { q: `Площадь треугольника ${N(Sa)}, одна из сторон ${a}. Найдите высоту, проведённую к этой стороне.`, explain: ['S = ½ · a · h, значит h = 2S : a', `h = 2 · ${N(Sa)} : ${a} = ${h}`] }); }
      let a, b; do { a = R(4, 14); b = R(3, 12); } while (a * b % 2);
      return input(a * b / 2, { q: `Стороны параллелограмма ${a} и ${b}, угол между ними 30°. Найдите площадь.`,
        explain: ['Опустим высоту на сторону ' + a + '. Она лежит против угла 30° в прямоугольном треугольнике с гипотенузой ' + b + '.', `Катет против 30° равен половине гипотенузы: h = ${b} : 2 = ${N(b / 2)}`, `S = ${a} · ${N(b / 2)} = ${a * b / 2}`] });
    } }
  ]
},
{
  id: 'trig', grade: 8, title: 'Синус, косинус, тангенс', icon: 'sin',
  theory: `<p>Для острого угла A прямоугольного треугольника:</p>
  <ul><li><b>sin A</b> = противолежащий катет : гипотенуза</li><li><b>cos A</b> = прилежащий катет : гипотенуза</li>
  <li><b>tg A</b> = противолежащий катет : прилежащий</li><li>sin²A + cos²A = 1</li></ul>
  <p>Таблица: sin 30° = cos 60° = ½; sin 45° = cos 45° = √2/2; sin 60° = cos 30° = √3/2; tg 45° = 1.</p>`,
  gens: [
    { lvl: 1, f() {
      const [a, b, c] = pick(TRIPLES.slice(0, 5)), fn = pick(['sin', 'cos', 'tg']);
      const F = { sin: fr(a, c), cos: fr(b, c), tg: fr(a, b) }, all = [fr(a, c), fr(b, c), fr(a, b), fr(b, a)];
      return choice(F[fn], all.filter(x => x !== F[fn]), { q: `Найдите ${fn} A.`, fig: rightTri(a, b, { a, b, c }, { angA: true }),
        explain: [`Для угла A: противолежащий катет BC = ${a}, прилежащий AC = ${b}, гипотенуза AB = ${c}.`,
          { sin: `sin A = противолежащий : гипотенуза = ${frac(a, c)} = ${fr(a, c)}`, cos: `cos A = прилежащий : гипотенуза = ${frac(b, c)} = ${fr(b, c)}`, tg: `tg A = противолежащий : прилежащий = ${frac(a, b)} = ${fr(a, b)}` }[fn].replace(/ = (<span class="fr">.*?<\/span><\/span>) = \1$/, ' = $1')] });
    } },
    { lvl: 1, f() {
      const half = frac(1, 2), r3 = frac(rt(3), 2), r2 = frac(rt(2), 2);
      const T = [['sin 30°', half], ['cos 60°', half], ['sin 60°', r3], ['cos 30°', r3], ['sin 45°', r2], ['cos 45°', r2], ['tg 45°', '1'], ['tg 60°', rt(3)], ['tg 30°', frac(rt(3), 3)]];
      const [nm, v] = pick(T), pool = [half, r3, r2, '1', rt(3), frac(rt(3), 3)].filter(x => x !== v);
      return choice(v, shuffle(pool), { q: `Чему равен ${nm}?`, explain: [`${nm} = ${v}`, 'Запомнить помогает треугольник с углами 30°, 60°, 90°: катет против 30° равен половине гипотенузы.'] });
    } },
    { lvl: 2, f() {
      const [a0, b0, c0] = pick(TRIPLES.slice(0, 6)), k = R(1, 3), [a, b, c] = [a0 * k, b0 * k, c0 * k], g = gcd(a0, c0);
      return input(a, { q: `В треугольнике ABC угол C прямой, AB = ${c}, sin A = ${frac(a0 / g, c0 / g)}. Найдите BC.`, fig: rightTri(a, b, { a: '?', b: '', c }, { angA: true }),
        explain: ['sin A = BC : AB, значит BC = AB · sin A', `BC = ${c} · ${frac(a0 / g, c0 / g)} = ${a}`] });
    } },
    { lvl: 2, f() {
      const [a0, b0] = pick(TRIPLES.slice(0, 6)), k = R(1, 3), [a, b] = [a0 * k, b0 * k], g = gcd(a0, b0);
      return input(a, { q: `В треугольнике ABC угол C прямой, AC = ${b}, tg A = ${frac(a0 / g, b0 / g)}. Найдите BC.`, fig: rightTri(a, b, { a: '?', b, c: '' }, { angA: true }),
        explain: ['tg A = BC : AC, значит BC = AC · tg A', `BC = ${b} · ${frac(a0 / g, b0 / g)} = ${a}`] });
    } },
    { lvl: 3, f() {
      const [a, b, c] = pick(TRIPLES.slice(0, 4)), opts = [frac(a, c), frac(b, c), frac(a, b), frac(c - b, c)];
      return choice(frac(a, c), opts.slice(1), { q: `Угол A острый, cos A = ${frac(b, c)}. Найдите sin A.`,
        explain: ['Основное тождество: sin²A + cos²A = 1', `sin²A = 1 − ${frac(b * b, c * c)} = ${frac(c * c - b * b, c * c)}`, `sin A = ${frac(a, c)} (угол острый — синус положительный)`] });
    } }
  ]
},
{
  id: 'similar', grade: 8, title: 'Подобие и средняя линия', icon: '∼',
  theory: `<ul><li>У подобных треугольников углы равны, а стороны пропорциональны: A₁B₁ : AB = k (коэффициент подобия)</li>
  <li>Отношение площадей подобных фигур равно <b>k<sup>2</sup></b></li>
  <li>Средняя линия треугольника параллельна стороне и равна её <b>половине</b></li>
  <li>Средняя линия трапеции равна <b>полусумме оснований</b>: (a + b) : 2</li></ul>`,
  gens: [
    { lvl: 1, f() {
      const k = R(2, 4), ab = R(2, 7), bc = R(2, 8);
      const sh = { A: { x: 0, y: 0 }, B: { x: 4, y: 0 }, C: { x: 1.4, y: 2.6 } }, kv = Math.min(k, 2.2), off = 6.4;
      const pts = { ...sh, A1: { x: off, y: 0 }, B1: { x: off + 4 * kv, y: 0 }, C1: { x: off + 1.4 * kv, y: 2.6 * kv } }, p = S.fit(pts, W0, H0, 26);
      const c1 = S.cen([p.A, p.B, p.C]), c2 = S.cen([p.A1, p.B1, p.C1]);
      const g = S.pg([p.A, p.B, p.C]) + S.pg([p.A1, p.B1, p.C1]) + S.sl(p.A, p.B, c1, ab) + S.sl(p.B, p.C, c1, bc) + S.sl(p.A1, p.B1, c2, ab * k) + S.sl(p.B1, p.C1, c2, '?', 14, 'lbl hl')
        + ['A', 'B', 'C'].map(n => S.vl(p[n], c1, n, 11)).join('') + ['A1', 'B1', 'C1'].map(n => S.vl(p[n], c2, n[0] + '₁', 12)).join('');
      return input(bc * k, { q: `△ABC ∼ △A₁B₁C₁. AB = ${ab}, A₁B₁ = ${ab * k}, BC = ${bc}. Найдите B₁C₁.`, fig: S.svg(W0, H0, g),
        explain: [`Коэффициент подобия: k = A₁B₁ : AB = ${ab * k} : ${ab} = ${k}`, `B₁C₁ = BC · k = ${bc} · ${k} = ${bc * k}`] });
    } },
    { lvl: 1, f() {
      const half = R(2, 12), toMid = Math.random() < .6;
      const p = S.fit({ A: { x: 0, y: 0 }, B: { x: 6, y: 0 }, C: { x: 2, y: 3.6 } }, W0, H0, 30), M = { x: (p.A.x + p.C.x) / 2, y: (p.A.y + p.C.y) / 2 }, Nn = { x: (p.B.x + p.C.x) / 2, y: (p.B.y + p.C.y) / 2 }, c = S.cen([p.A, p.B, p.C]);
      const g = S.pg([p.A, p.B, p.C]) + S.ln(M, Nn, 'ln hl') + S.ticks(p.A, M) + S.ticks(M, p.C) + S.ticks(p.B, Nn, 2) + S.ticks(Nn, p.C, 2)
        + S.sl(p.A, p.B, c, toMid ? 2 * half : '?', 14, toMid ? 'lbl' : 'lbl hl') + S.tx({ x: (M.x + Nn.x) / 2, y: (M.y + Nn.y) / 2 - 12 }, toMid ? '?' : half, toMid ? 'lbl hl' : 'lbl')
        + S.vl(M, c, 'M') + S.vl(Nn, c, 'N') + S.vl(p.A, c, 'A') + S.vl(p.B, c, 'B') + S.vl(p.C, c, 'C');
      return input(toMid ? half : 2 * half, { q: toMid ? `MN — средняя линия треугольника ABC, AB = ${2 * half}. Найдите MN.` : `MN — средняя линия треугольника ABC, MN = ${half}. Найдите AB.`, fig: S.svg(W0, H0, g),
        explain: ['Средняя линия треугольника равна половине стороны, которой она параллельна: MN = AB : 2', toMid ? `MN = ${2 * half} : 2 = ${half}` : `AB = 2 · MN = 2 · ${half} = ${2 * half}`] });
    } },
    { lvl: 2, f() {
      const k = R(2, 4), S1 = R(2, 15), inv = Math.random() < .4;
      return inv
        ? input(S1, { q: `Площади двух подобных треугольников относятся как ${k * k} : 1. Площадь большего ${S1 * k * k}. Найдите площадь меньшего.`, explain: ['Отношение площадей подобных треугольников равно k².', `S = ${S1 * k * k} : ${k * k} = ${S1}`] })
        : input(S1 * k * k, { q: `Треугольники подобны, стороны большего в ${k} раза больше сторон меньшего. Площадь меньшего ${S1}. Найдите площадь большего.`, explain: ['Площади подобных фигур относятся как квадрат коэффициента подобия.', `k = ${k}, k² = ${k * k}`, `S = ${S1} · ${k * k} = ${S1 * k * k}`] });
    } },
    { lvl: 2, f() {
      let a, b; do { a = R(6, 20); b = R(2, a - 2); } while ((a + b) % 2);
      const m = (a + b) / 2, askB = Math.random() < .4;
      const fig = polyFig({ A: { x: 0, y: 0 }, B: { x: a, y: 0 }, C: { x: (a - b) / 2 + b, y: 5 }, D: { x: (a - b) / 2, y: 5 } }, ['A', 'B', 'C', 'D'], [['A', 'B', a], ['D', 'C', askB ? '?' : b]], {});
      return askB
        ? input(b, { q: `Средняя линия трапеции ${m}, большее основание ${a}. Найдите меньшее основание.`, fig, explain: ['m = (a + b) : 2, значит b = 2m − a', `b = 2 · ${m} − ${a} = ${b}`] })
        : input(m, { q: `Основания трапеции ${a} и ${b}. Найдите её среднюю линию.`, fig, explain: ['Средняя линия трапеции равна полусумме оснований.', `m = (${a} + ${b}) : 2 = ${m}`] });
    } },
    { lvl: 3, f() {
      const h = pick([1.5, 1.6, 1.8, 2]), k = R(3, 8), s1 = pick([1, 2, 3]), s2 = s1 * k, H = +(h * k).toFixed(2);
      return input(H, { unit: ' м', q: `Человек ростом ${N(h)} м отбрасывает тень ${s1} м, а дерево рядом — тень ${s2} м. Какова высота дерева?`,
        explain: ['Лучи солнца параллельны, поэтому треугольники «человек — тень» и «дерево — тень» подобны.', `Тень дерева длиннее в ${s2} : ${s1} = ${k} раз(а).`, `Высота дерева: ${N(h)} · ${k} = ${N(H)} м`] });
    } }
  ]
},
{
  id: 'circle', grade: 8, title: 'Окружность и углы', icon: '○',
  theory: `<ul><li><b>Центральный</b> угол — с вершиной в центре. Он равен дуге, на которую опирается</li>
  <li><b>Вписанный</b> угол — вершина на окружности. Он равен <b>половине</b> центрального, опирающегося на ту же дугу</li>
  <li>Вписанный угол, опирающийся на диаметр, — прямой</li>
  <li>Касательная перпендикулярна радиусу в точке касания</li>
  <li>Длина окружности C = 2πr, площадь круга S = πr<sup>2</sup></li></ul>`,
  gens: [
    { lvl: 1, f() {
      const c = R(10, 80) * 2, cAng = 90 + R(-35, 35), askIns = Math.random() < .6;
      const p = circleBase({ A: polar(-90 - c / 2), B: polar(-90 + c / 2), C: polar(cAng) });
      let g = S.circ(p.O, p.r) + S.ln(p.O, p.A) + S.ln(p.O, p.B) + S.ln(p.C, p.A) + S.ln(p.C, p.B) + S.dot(p.O);
      g += S.arc(p.O, p.A, p.B, 18, askIns ? c + deg : '?', askIns ? 'arc' : 'arc hl') + S.arc(p.C, p.A, p.B, 24, askIns ? '?' : c / 2 + deg, askIns ? 'arc hl' : 'arc');
      g += S.vl(p.A, p.O, 'A') + S.vl(p.B, p.O, 'B') + S.vl(p.C, p.O, 'C') + S.tx({ x: p.O.x - 14, y: p.O.y - 2 }, 'O', 'vl');
      return askIns
        ? input(c / 2, { unit: deg, q: `Центральный угол AOB равен ${c}°. Найдите вписанный угол ACB.`, fig: S.svg(W0, 210, g), explain: ['Вписанный угол равен половине центрального, опирающегося на ту же дугу.', `∠ACB = ${c}° : 2 = ${c / 2}°`] })
        : input(c, { unit: deg, q: `Вписанный угол ACB равен ${c / 2}°. Найдите центральный угол AOB.`, fig: S.svg(W0, 210, g), explain: ['Центральный угол вдвое больше вписанного, опирающегося на ту же дугу.', `∠AOB = 2 · ${c / 2}° = ${c}°`] });
    } },
    { lvl: 2, f() {
      const a = R(15, 75), p = circleBase({ A: polar(180), B: polar(0), C: polar(2 * a) });
      let g = S.circ(p.O, p.r) + S.pg([p.A, p.B, p.C]) + S.dot(p.O) + S.right(p.C, p.A, p.B, 10) + S.arc(p.A, p.B, p.C, 26, a + deg) + S.arc(p.B, p.A, p.C, 22, '?', 'arc hl');
      g += S.vl(p.A, p.O, 'A') + S.vl(p.B, p.O, 'B') + S.vl(p.C, p.O, 'C') + S.tx({ x: p.O.x, y: p.O.y + 13 }, 'O', 'vl');
      return input(90 - a, { unit: deg, q: `AB — диаметр окружности, ∠CAB = ${a}°. Найдите ∠ABC.`, fig: S.svg(W0, 210, g),
        explain: ['Угол ACB опирается на диаметр, поэтому он прямой: ∠C = 90°.', `∠ABC = 90° − ${a}° = ${90 - a}°`] });
    } },
    { lvl: 2, f() {
      const r = R(2, 12), t = R(0, 2);
      if (t === 0) return input(2 * r, { unit: 'π', q: `Найдите длину окружности радиуса ${r}. Ответ дайте в виде числа перед π.`, explain: ['C = 2πr', `C = 2 · π · ${r} = ${2 * r}π`] });
      if (t === 1) return input(r * r, { unit: 'π', q: `Найдите площадь круга радиуса ${r}. Ответ дайте в виде числа перед π.`, explain: ['S = πr²', `S = π · ${r}² = ${r * r}π`] });
      return input(r * r, { unit: 'π', q: `Найдите площадь круга, диаметр которого ${2 * r}. Ответ дайте в виде числа перед π.`, explain: [`Радиус — половина диаметра: r = ${2 * r} : 2 = ${r}`, `S = πr² = ${r * r}π`] });
    } },
    { lvl: 3, f() {
      const [a0, b0, c0] = pick(TRIPLES.slice(0, 5)), k = R(1, 2), [r, t, d] = [a0 * k, b0 * k, c0 * k];
      const ph = Math.acos(r / d) * 180 / Math.PI, sc = 1 / r;
      const p = circleBase({ A: { x: d * sc, y: 0 }, T: polar(ph) }, W0, 190);
      let g = S.circ(p.O, p.r) + S.ln(p.O, p.A) + S.ln(p.O, p.T) + S.ln(p.T, p.A, 'ln hl') + S.right(p.T, p.O, p.A, 9) + S.dot(p.O);
      const c = S.cen([p.O, p.A, p.T]);
      g += S.sl(p.O, p.T, c, r) + S.tx({ x: p.O.x + (p.A.x - p.O.x) * .72, y: p.O.y + 15 }, d, 'lbl') + S.sl(p.T, p.A, c, '?', 14, 'lbl hl') + S.vl(p.A, c, 'A') + S.vl(p.T, c, 'B') + S.tx({ x: p.O.x - 12, y: p.O.y }, 'O', 'vl');
      return input(t, { q: `Из точки A проведена касательная AB к окружности с центром O. Радиус ${r}, OA = ${d}. Найдите AB.`, fig: S.svg(W0, 190, g),
        explain: ['Радиус, проведённый в точку касания, перпендикулярен касательной: ∠OBA = 90°.', `По теореме Пифагора: AB² = OA² − OB² = ${d * d} − ${r * r} = ${t * t}`, `AB = ${t}`] });
    } }
  ]
},
/* ===================== 9 класс ===================== */
{
  id: 'coords', grade: 9, title: 'Координаты и векторы', icon: '→',
  theory: `<ul><li>Расстояние: AB = √((x₂ − x₁)² + (y₂ − y₁)²)</li><li>Середина отрезка: ((x₁ + x₂) : 2; (y₁ + y₂) : 2)</li>
  <li>Вектор AB = (x₂ − x₁; y₂ − y₁) — из конца вычитаем начало</li><li>Длина вектора (x; y): √(x² + y²)</li>
  <li>Скалярное произведение: a · b = x₁x₂ + y₁y₂; векторы перпендикулярны, если оно равно 0</li></ul>`,
  gens: [
    { lvl: 1, f(d) {
      const [a, b, c] = pick(d === 1 ? [[3, 4, 5], [6, 8, 10]] : TRIPLES.slice(0, 5)), sx = sgnR(), sy = sgnR();
      const x1 = R(-3, 3), y1 = R(-3, 3), x2 = x1 + sx * a, y2 = y1 + sy * b, fits = [x1, y1, x2, y2].every(v => Math.abs(v) <= 6);
      return input(c, { q: `Найдите расстояние между точками A(${N(x1)}; ${N(y1)}) и B(${N(x2)}; ${N(y2)}).`, fig: fits ? S.plane({ segs: [[{ x: x1, y: y1 }, { x: x2, y: y2 }]], points: [{ x: x1, y: y1, l: 'A' }, { x: x2, y: y2, l: 'B' }] }) : undefined,
        explain: ['AB = √((x₂ − x₁)² + (y₂ − y₁)²)', `x₂ − x₁ = ${N(x2 - x1)}, y₂ − y₁ = ${N(y2 - y1)}`, `AB = √(${(x2 - x1) ** 2} + ${(y2 - y1) ** 2}) = ${rt(c * c)} = ${c}`] });
    } },
    { lvl: 1, f(d) {
      let x1, x2, y1, y2; do { x1 = R(-9, 9); x2 = R(-9, 9); y1 = R(-9, 9); y2 = R(-9, 9); } while (x1 === x2 || (d === 1 && ((x1 + x2) % 2 || (y1 + y2) % 2)));
      const ax = Math.random() < .5, v = ax ? (x1 + x2) / 2 : (y1 + y2) / 2;
      return input(v, { q: `Найдите ${ax ? 'абсциссу (x)' : 'ординату (y)'} середины отрезка AB: A(${N(x1)}; ${N(y1)}), B(${N(x2)}; ${N(y2)}).`,
        explain: ['Координаты середины — среднее арифметическое координат концов.', ax ? `x = (${N(x1)}${SG(x2)}) : 2 = ${N(x1 + x2)} : 2 = ${N(v)}` : `y = (${N(y1)}${SG(y2)}) : 2 = ${N(y1 + y2)} : 2 = ${N(v)}`] });
    } },
    { lvl: 1, f() {
      let x1, y1, x2, y2; do { x1 = R(-5, 5); y1 = R(-5, 5); x2 = R(-5, 5); y2 = R(-5, 5); } while (x1 === x2 || y1 === y2);
      const ax = Math.random() < .5, v = ax ? x2 - x1 : y2 - y1;
      return input(v, { q: `Найдите ${ax ? 'первую (x)' : 'вторую (y)'} координату вектора AB.`, fig: S.plane({ arrows: [[{ x: x1, y: y1 }, { x: x2, y: y2 }]], points: [{ x: x1, y: y1, l: 'A' }, { x: x2, y: y2, l: 'B' }] }),
        explain: [`По рисунку A(${N(x1)}; ${N(y1)}), B(${N(x2)}; ${N(y2)}).`, 'Координаты вектора: из координат конца вычитаем координаты начала.', ax ? `x = ${N(x2)} − ${P(x1)} = ${N(v)}` : `y = ${N(y2)} − ${P(y1)} = ${N(v)}`] });
    } },
    { lvl: 2, f() {
      const [a, b, c] = pick(TRIPLES.slice(0, 6)), x = sgnR() * a, y = sgnR() * b, sw = Math.random() < .5;
      return input(c, { q: `Найдите длину вектора a(${N(sw ? y : x)}; ${N(sw ? x : y)}).`, explain: ['|a| = √(x² + y²)', `|a| = √(${x * x} + ${y * y}) = ${rt(c * c)} = ${c}`] });
    } },
    { lvl: 2, f() {
      const x1 = RNZ(-6, 6), y1 = RNZ(-6, 6), x2 = RNZ(-6, 6), y2 = RNZ(-6, 6), k = R(2, 3), ax = Math.random() < .5;
      const vx = k * x1 - x2, vy = k * y1 - y2;
      return input(ax ? vx : vy, { q: `a(${N(x1)}; ${N(y1)}), b(${N(x2)}; ${N(y2)}). Найдите ${ax ? 'первую' : 'вторую'} координату вектора ${k}a − b.`,
        explain: [`${k}a = (${N(k * x1)}; ${N(k * y1)}) — каждую координату умножаем на ${k}.`, `${k}a − b = (${N(k * x1)} − ${P(x2)}; ${N(k * y1)} − ${P(y2)}) = (${N(vx)}; ${N(vy)})`] });
    } },
    { lvl: 3, f() {
      if (Math.random() < .5) {
        const x1 = RNZ(-6, 6), y1 = RNZ(-6, 6), x2 = RNZ(-6, 6), y2 = RNZ(-6, 6), v = x1 * x2 + y1 * y2;
        return input(v, { q: `Найдите скалярное произведение векторов a(${N(x1)}; ${N(y1)}) и b(${N(x2)}; ${N(y2)}).`, explain: ['a · b = x₁x₂ + y₁y₂', `a · b = ${N(x1)} · ${P(x2)} + ${N(y1)} · ${P(y2)} = ${N(x1 * x2)}${SG(y1 * y2)} = ${N(v)}`] });
      }
      let p, q, r, m; do { p = RNZ(-6, 6); q = RNZ(-6, 6); r = RNZ(-6, 6); m = -p * q / r; } while (!Number.isInteger(m) || m === 0 || Math.abs(m) > 12);
      return input(m, { q: `При каком m векторы a(${N(p)}; m) и b(${N(q)}; ${N(r)}) перпендикулярны?`,
        explain: ['Векторы перпендикулярны, когда скалярное произведение равно 0.', `${N(p)} · ${P(q)} + m · ${P(r)} = 0  →  ${N(p * q)}${term(r, 'm')} = 0`, `m = ${N(-p * q)} : ${P(r)} = ${N(m)}`] });
    } }
  ]
}
];


const TOPICS = ALGEBRA.map(t => ({ ...t, subj: 'alg' })).concat(GEOMETRY.map(t => ({ ...t, subj: 'geo' })));
