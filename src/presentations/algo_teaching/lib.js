// 圖解版演算法簡報共用工具：白話 → 圖 → 公式
const pptxgen = require('pptxgenjs');
const pres = new pptxgen();
pres.layout = 'LAYOUT_WIDE'; // 13.333 x 7.5
pres.title = '逐包區間 Label 路由：教學版';
pres.theme = { headFontFace: '標楷體', bodyFontFace: '標楷體' };

const F = '標楷體';
const C = { INK: '000000', GREY: '595959', LINE: '7F7F7F', LIGHT: 'F2F2F2', EDGE: 'BFBFBF',
  BLUE: '1F4E79', BLUE2: '9DC3E6', BLUE3: 'DEEBF7', RED: 'C00000', PINK: 'F8D7D7', GREEN: '548235', GREEN2: 'C5E0B4', ORANGE: 'C55A11', ORANGE2: 'F8CBAD' };

pres.defineSlideMaster({
  title: 'PAGE', background: { color: 'FFFFFF' },
  objects: [{ placeholder: { options: { name: 'title', type: 'title', x: 0.5, y: 0.25, w: 12.3, h: 0.75,
    fontFace: F, fontSize: 30, bold: true, color: C.INK, valign: 'middle', align: 'left', margin: 0 }, text: '' } }],
  slideNumber: { x: 12.4, y: 7.05, w: 0.6, h: 0.3, fontFace: F, fontSize: 10, color: C.GREY },
});
pres.defineSlideMaster({ title: 'COVER', background: { color: 'FFFFFF' },
  slideNumber: { x: 12.4, y: 7.05, w: 0.6, h: 0.3, fontFace: F, fontSize: 10, color: C.GREY } });

// s_1、O_n → 下標；^* → 上標；\n 換行
function runs(str, base) {
  const out = [];
  String(str).split('\n').forEach((ln, li, ls) => {
    const re = /([_^])(\{[^}]*\}|[A-Za-z0-9*]+)/g;
    let last = 0, m;
    const push = (t, o) => { if (t) out.push({ text: t, options: Object.assign({}, base, o) }); };
    while ((m = re.exec(ln))) {
      push(ln.slice(last, m.index));
      push(m[2].replace(/^\{|\}$/g, ''), m[1] === '_' ? { subscript: true } : { superscript: true });
      last = re.lastIndex;
    }
    push(ln.slice(last));
    if (li < ls.length - 1) {
      if (out.length) out[out.length - 1].options.breakLine = true;
      else out.push({ text: '', options: Object.assign({ breakLine: true }, base) });
    }
  });
  return out;
}
const T = (s, str, o) => {
  o = Object.assign({}, o);
  const run = Object.assign({}, o.run || {}, o.bold ? { bold: true } : {}, o.color ? { color: o.color } : {});
  delete o.run;
  return s.addText(runs(str, run), Object.assign({ fontFace: F, color: C.INK, isTextBox: true, margin: 0, valign: 'top', fontSize: 20 }, o));
};
// 一般頁：標題＋白話一句
const page = (title, plain, notes) => {
  const s = pres.addSlide({ masterName: 'PAGE' });
  s.addText(runs(title, {}), { placeholder: 'title' });
  if (plain) T(s, plain, { x: 0.5, y: 1.05, w: 12.3, h: 0.6, fontSize: 24, bold: true, color: C.BLUE, valign: 'middle' });
  if (notes) s.addNotes(notes);
  return s;
};
const section = (num, title, sub, notes) => {
  const s = pres.addSlide({ masterName: 'COVER' });
  T(s, num, { x: 0.8, y: 2.2, w: 11.7, h: 0.8, fontSize: 28, align: 'center', color: C.GREY });
  T(s, title, { x: 0.8, y: 3.0, w: 11.7, h: 1.0, fontSize: 44, bold: true, align: 'center' });
  if (sub) T(s, sub, { x: 0.8, y: 4.2, w: 11.7, h: 0.6, fontSize: 24, align: 'center', color: C.GREY });
  if (notes) s.addNotes(notes);
  return s;
};
const box = (s, str, x, y, w, h, o) => {
  o = Object.assign({}, o);
  const run = o.bold ? { bold: true } : {};
  return s.addText(runs(str, run), Object.assign({ x, y, w, h, shape: pres.shapes.RECTANGLE, fontFace: F, fontSize: 20, color: C.INK,
    align: 'center', valign: 'middle', line: { color: C.LINE, width: 1 }, fill: { color: 'FFFFFF' }, margin: 4 }, o));
};
const rbox = (s, str, x, y, w, h, o) => box(s, str, x, y, w, h, Object.assign({ shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.08 }, o));
// 公式框：頁底灰框
const fbox = (s, str, o) => box(s, str, (o && o.x) || 0.8, (o && o.y) || 5.95, (o && o.w) || 11.7, (o && o.h) || 0.9,
  Object.assign({ fill: { color: C.LIGHT }, line: { color: C.EDGE, width: 1 }, fontSize: 26 }, o));
const line = (s, x1, y1, x2, y2, o) => s.addShape(pres.shapes.LINE, { x: Math.min(x1, x2), y: Math.min(y1, y2),
  w: Math.max(Math.abs(x2 - x1), 0.001), h: Math.max(Math.abs(y2 - y1), 0.001), flipH: x2 < x1, flipV: y2 < y1,
  line: Object.assign({ color: C.LINE, width: 1.25 }, o) });
const arrow = (s, x1, y1, x2, y2, o) => line(s, x1, y1, x2, y2, Object.assign({ endArrowType: 'triangle', color: C.INK, width: 1.5 }, o));
const rect = (s, x, y, w, h, fill, o) => s.addShape(pres.shapes.RECTANGLE, Object.assign({ x, y, w: Math.max(w, 0.01), h: Math.max(h, 0.01),
  fill: { color: fill }, line: { color: (o && o.lineColor) || fill, width: 1, dashType: (o && o.dash) || 'solid' } }, o && o.extra));
// 多邊形（英吋座標）
const polygon = (s, pts, fill, o) => {
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(Math.max(...xs) - x0, 0.01), h = Math.max(Math.max(...ys) - y0, 0.01);
  s.addShape(pres.shapes.CUSTOM_GEOMETRY, { x: x0, y: y0, w, h, fill: { color: fill, transparency: (o && o.tr) || 0 },
    line: { color: (o && o.lineColor) || fill, width: (o && o.lw) || 0.75 },
    points: pts.map(p => ({ x: p[0] - x0, y: p[1] - y0 })).concat([{ close: true }]) });
};
const tbl = (s, rows, o) => {
  const data = rows.map((r, i) => r.map((c, j) => ({ text: runs(String(c) || ' ', { fontFace: F, fontSize: o.fs || 20, color: C.INK, bold: i === 0 }),
    options: { fill: { color: i === 0 ? 'DCE6F2' : ((o.hl && o.hl.includes(i)) ? C.BLUE3 : 'FFFFFF') }, valign: 'middle',
      align: (i > 0 && o.alignCol && o.alignCol[j]) || o.align || 'center', margin: [4, 8, 4, 8] } })));
  const opt = Object.assign({ border: { type: 'solid', pt: 0.75, color: C.LINE } }, o);
  delete opt.fs; delete opt.align; delete opt.alignCol; delete opt.hl;
  s.addTable(data, opt);
};
const items = (s, arr, o) => {
  const y0 = (o && o.y) || 1.9, gap = (o && o.gap) || 0.75, fs = (o && o.fs) || 22, x = (o && o.x) || 0.8, w = (o && o.w) || (12.5 - x);
  arr.forEach((t, i) => T(s, t, { x, y: y0 + i * gap, w, h: gap - 0.05, fontSize: fs, valign: 'middle', color: t.startsWith('（') ? C.GREY : C.INK }));
};
// 座標軸：t ∈ [t0,t1] 對應 x..x+w；v ∈ [v0,v1] 對應 y+h..y
function axes(s, g) {
  const X = t => g.x + (t - g.t0) / (g.t1 - g.t0) * g.w;
  const Y = v => g.y + g.h - (v - (g.v0 || 0)) / (g.v1 - (g.v0 || 0)) * g.h;
  if (!g.noAxis) {
    arrow(s, g.x, g.y + g.h, g.x + g.w + 0.25, g.y + g.h, { color: C.INK, width: 1.25 });
    if (!g.noV) arrow(s, g.x, g.y + g.h, g.x, g.y - 0.2, { color: C.INK, width: 1.25 });
  }
  (g.ticks || []).forEach(t => {
    line(s, X(t), g.y + g.h, X(t), g.y + g.h + 0.07, { color: C.INK, width: 1 });
    T(s, String(t), { x: X(t) - 0.35, y: g.y + g.h + 0.08, w: 0.7, h: 0.3, fontSize: g.tfs || 14, align: 'center', color: C.GREY });
  });
  (g.vticks || []).forEach(v => {
    line(s, g.x - 0.07, Y(v), g.x, Y(v), { color: C.INK, width: 1 });
    T(s, String(v), { x: g.x - 0.75, y: Y(v) - 0.15, w: 0.65, h: 0.3, fontSize: g.tfs || 14, align: 'right', color: C.GREY });
  });
  if (g.xlabel) T(s, g.xlabel, { x: g.x + g.w - 1.5, y: g.y + g.h + 0.38, w: 1.75, h: 0.3, fontSize: 14, align: 'right', color: C.GREY });
  if (g.ylabel) T(s, g.ylabel, { x: g.x + 0.1, y: g.y - 0.35, w: 3, h: 0.3, fontSize: 14, color: C.GREY });
  return { X, Y, g };
}
const pl = (s, A, pts, o) => pts.slice(1).forEach((p, i) => line(s, A.X(pts[i][0]), A.Y(pts[i][1]), A.X(p[0]), A.Y(p[1]), Object.assign({ color: C.INK, width: 2.5 }, o)));
const area = (s, A, pts, fill, o) => polygon(s, pts.map(p => [A.X(p[0]), A.Y(p[1])]), fill, o);
const hline = (s, A, v, o, lab) => {
  line(s, A.X(A.g.t0), A.Y(v), A.X(A.g.t1), A.Y(v), Object.assign({ color: C.RED, width: 1.5 }, o));
  if (lab) T(s, lab, { x: A.X(A.g.t1) + 0.05, y: A.Y(v) - 0.17, w: 1.6, h: 0.34, fontSize: 16, color: (o && o.color) || C.RED, valign: 'middle' });
};
const vmark = (s, A, t, lab, o) => {
  line(s, A.X(t), A.Y(A.g.v0 || 0), A.X(t), A.g.y - 0.1, Object.assign({ color: C.GREY, width: 1, dashType: 'dash' }, o));
  if (lab) T(s, lab, { x: A.X(t) - 0.6, y: A.g.y - 0.45, w: 1.2, h: 0.32, fontSize: 16, align: 'center', color: (o && o.color) || C.INK });
};
// 時間軸上的長條（gantt）：行 i
function gantt(s, g) {
  const X = t => g.x + g.lw + (t - g.t0) / (g.t1 - g.t0) * g.w;
  const RY = i => g.y + i * g.rh;
  g.rows.forEach((r, i) => {
    T(s, r.name, { x: g.x, y: RY(i), w: g.lw - 0.15, h: g.rh, fontSize: g.fs || 18, align: 'right', valign: 'middle' });
    if (r.win) rect(s, X(r.win[0]), RY(i) + g.rh * 0.2, X(r.win[1]) - X(r.win[0]), g.rh * 0.6, C.LIGHT, { lineColor: C.EDGE });
  });
  const yb = RY(g.rows.length) + 0.05;
  arrow(s, X(g.t0), yb, X(g.t1) + 0.2, yb, { color: C.INK, width: 1 });
  (g.ticks || []).forEach(t => {
    line(s, X(t), yb, X(t), yb + 0.07, { color: C.INK, width: 1 });
    T(s, String(t), { x: X(t) - 0.3, y: yb + 0.08, w: 0.6, h: 0.3, fontSize: 14, align: 'center', color: C.GREY });
  });
  T(s, '時間（秒）', { x: X(g.t1) - 1.2, y: yb + 0.36, w: 1.4, h: 0.3, fontSize: 14, align: 'right', color: C.GREY });
  return { X, RY, rh: g.rh, yb };
}
const gbar = (s, G, i, a, b, fill, lab, o) => {
  rect(s, G.X(a), G.RY(i) + G.rh * 0.25, G.X(b) - G.X(a), G.rh * 0.5, fill, o);
  if (lab) T(s, lab, Object.assign({ x: G.X(a), y: G.RY(i) + G.rh * 0.25, w: Math.max(G.X(b) - G.X(a), 0.5), h: G.rh * 0.5, fontSize: 14,
    align: 'center', valign: 'middle', color: (o && o.tc) || 'FFFFFF', bold: true }, o && o.lab));
};
// 網路圖
const node = (s, name, x, y, o) => s.addText(name, Object.assign({ shape: pres.shapes.OVAL, x: x - 0.4, y: y - 0.4, w: 0.8, h: 0.8,
  fontFace: F, fontSize: 24, bold: true, color: C.INK, align: 'center', valign: 'middle', line: { color: C.INK, width: 1.5 }, fill: { color: 'FFFFFF' }, margin: 0 }, o));
function edge(s, a, b, label, o) {
  o = o || {};
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), r = 0.42, sh = o.shift || 0;
  const nx = -dy / L * sh, ny = dx / L * sh;
  const x1 = a[0] + dx / L * r + nx, y1 = a[1] + dy / L * r + ny, x2 = b[0] - dx / L * r + nx, y2 = b[1] - dy / L * r + ny;
  arrow(s, x1, y1, x2, y2, Object.assign({ width: 1.75, color: C.INK }, o.line));
  if (label) {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, off = o.off || [0, -0.4], w = o.w || 2.6;
    T(s, label, { x: mx + off[0] - w / 2, y: my + off[1] - 0.22, w, h: 0.44 * (o.lines || 1), fontSize: o.fs || 16, align: 'center', valign: 'middle', color: o.color || C.INK });
  }
}
// 數線：閉區間（實心條）、開區間（紅色空心）
function numline(s, g) {
  const X = t => g.x + (t - g.t0) / (g.t1 - g.t0) * g.w;
  arrow(s, X(g.t0), g.y, X(g.t1) + 0.2, g.y, { color: C.INK, width: 1.25 });
  (g.ticks || []).forEach(t => {
    line(s, X(t), g.y - 0.06, X(t), g.y + 0.06, { color: C.INK, width: 1 });
    T(s, String(t), { x: X(t) - 0.3, y: g.y + 0.1, w: 0.6, h: 0.3, fontSize: 15, align: 'center', color: C.GREY });
  });
  if (g.label) T(s, g.label, { x: X(g.t1) - 1.0, y: g.y + 0.4, w: 1.4, h: 0.3, fontSize: 14, align: 'right', color: C.GREY });
  return X;
}
const seg = (s, X, a, b, y, fill, o) => {
  const h = (o && o.h) || 0.3;
  rect(s, X(a), y - h / 2, X(b) - X(a), h, fill, { lineColor: (o && o.lineColor) || fill, dash: o && o.dash });
  if (o && o.lab) T(s, o.lab, { x: X(a) - 1, y: y - h / 2 - 0.36, w: X(b) - X(a) + 2, h: 0.32, fontSize: (o && o.fs) || 16, align: 'center', color: (o && o.tc) || C.INK });
};
const legend = (s, list, x, y, o) => {
  list.forEach(([color, text], i) => {
    const yy = y + i * ((o && o.gap) || 0.38);
    rect(s, x, yy + 0.07, 0.35, 0.2, color, { lineColor: color });
    T(s, text, { x: x + 0.45, y: yy, w: (o && o.w) || 4, h: 0.34, fontSize: (o && o.fs) || 16, valign: 'middle' });
  });
};

// 練習題頁與答案頁
const exPage = (title, qs, notes) => {
  const s = page(title, '先自己做，下一頁對答案', notes || '先不要翻下一頁，自己動手算或想，再對答案。');
  const h = Math.min(1.45, 4.9 / qs.length - 0.15);
  qs.forEach((q, i) => {
    const y = 1.9 + i * (h + 0.15);
    box(s, String(i + 1), 0.6, y, 0.7, h, { fontSize: 28, bold: true, fill: { color: C.ORANGE2 }, line: { color: C.ORANGE, width: 1.5 } });
    box(s, q, 1.45, y, 11.3, h, { fontSize: 20, align: 'left', valign: 'middle', margin: 12 });
  });
  return s;
};
const ansPage = (title, ans, notes) => {
  const s = page(title, '答案與理由', notes);
  const h = Math.min(1.45, 4.9 / ans.length - 0.15);
  ans.forEach(([a, why], i) => {
    const y = 1.9 + i * (h + 0.15);
    box(s, String(i + 1), 0.6, y, 0.7, h, { fontSize: 28, bold: true, fill: { color: C.GREEN2 }, line: { color: C.GREEN, width: 1.5 } });
    s.addText(runs(a, { bold: true, color: C.GREEN }).concat([{ text: '', options: { breakLine: true } }]).concat(runs(why, { color: C.INK })),
      { x: 1.45, y, w: 11.3, h, shape: pres.shapes.RECTANGLE, fontFace: F, fontSize: 19, align: 'left', valign: 'middle', margin: 12, line: { color: C.LINE, width: 1 }, fill: { color: 'FFFFFF' } });
  });
  return s;
};
const sumPage = (title, pts, notes) => {
  const s = page(title, '這一章只要記住這幾句', notes);
  pts.forEach((p, i) => {
    const y = 1.9 + i * 0.95;
    box(s, '✓', 0.7, y, 0.65, 0.75, { fontSize: 26, bold: true, color: C.GREEN, line: { color: C.GREEN, width: 1.5 } });
    T(s, p, { x: 1.6, y, w: 11.2, h: 0.75, fontSize: 22, valign: 'middle' });
  });
  return s;
};
module.exports = { exPage, ansPage, sumPage, pres, F, C, runs, T, page, section, box, rbox, fbox, line, arrow, rect, polygon, tbl, items,
  axes, pl, area, hline, vmark, gantt, gbar, node, edge, numline, seg, legend };
