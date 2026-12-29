// 附錄草稿：每一種狀況一頁圖（對應主簡報第 14、15 頁的表格）。佔用曲線由 q_s(t) ＝ 已收 − 已送 算出，不手填。
const L = require('./lib');
const { pres, C, T, line, arrow, rect, tbl, area } = L;
const OUT = process.argv[2] || '/home/claude/m16/1216_附錄_各種狀況圖解_v1.0.pptx';
const desc = (s, str) => T(s, str, { x: 0.6, y: 1.1, w: 12.1, h: 0.55, fontSize: 24, bold: true, color: C.BLUE, valign: 'middle' });
const result = (s, str, y) => T(s, str, { x: 0.6, y: y || 6.3, w: 12.1, h: 0.6, fontSize: 27, bold: true, color: C.RED, align: 'center', valign: 'middle' });
const tag = (s, str) => T(s, str, { x: 9.2, y: 0.38, w: 3.5, h: 0.5, fontSize: 18, bold: true, color: C.GREY, align: 'right', valign: 'middle' });
const N = 13; let k = 0;
const pg = (title, tg, notes) => { k++; const s = L.page(`附錄（${k}/${N}）：${title}`, '', notes); tag(s, tg); return s; };
// 佔用：S 大小、r1、r2、p、s（d_1 ＝ 0）；src：來源；keep：只收不送
function occ(o) {
  const got = t => o.src ? (t >= o.p ? o.S : 0) : Math.min(o.S, Math.max(0, o.r1 * (t - o.p)));
  const out = t => o.keep ? 0 : Math.min(o.S, Math.max(0, o.r2 * (t - o.s)));
  const ts = [o.p, o.src ? o.p : o.p + o.S / o.r1].concat(o.keep ? [o.end] : [o.s, o.s + o.S / o.r2]);
  const u = [...new Set(ts)].sort((a, b) => a - b);
  const pts = u.map(t => [t, got(t) - out(t)]);
  if (pts.some(p => p[1] < -1e-9)) throw new Error('送得比收得多');
  return { pts, max: Math.max(...pts.map(p => p[1])), got, out };
}
const BAR = 0.44;
// 一列 contact：灰框＝開著；紅＝別人的預約；彩色＝這一包
function row(s, X, x0, y, name, win, res, b, col, lcol, lab) {
  T(s, name, { x: x0, y: y - 0.36, w: 5, h: 0.34, fontSize: 17, bold: true });
  if (win) rect(s, X(win[0]), y, X(win[1]) - X(win[0]), BAR, C.LIGHT, { lineColor: C.LINE });
  if (res) { rect(s, X(res[0]), y, X(res[1]) - X(res[0]), BAR, C.PINK, { lineColor: C.RED });
    T(s, '預約', { x: X((res[0] + res[1]) / 2) - 0.4, y, w: 0.8, h: BAR, fontSize: 14, bold: true, color: C.RED, align: 'center', valign: 'middle' }); }
  if (b) { rect(s, X(b[0]), y, X(b[1]) - X(b[0]), BAR, col, { lineColor: lcol });
    T(s, lab, { x: X(b[0]), y, w: X(b[1]) - X(b[0]), h: BAR, fontSize: 17, bold: true, color: lcol, align: 'center', valign: 'middle' }); }
}
function axisT(s, X, y0, t0, t1, ticks) {
  arrow(s, X(t0), y0, X(t1) + 0.2, y0, { width: 1.25 });
  ticks.forEach(t => { line(s, X(t), y0, X(t), y0 + 0.07, { color: C.INK, width: 1 });
    T(s, String(t), { x: X(t) - 0.35, y: y0 + 0.08, w: 0.7, h: 0.3, fontSize: 16, align: 'center' }); });
}
const guide = (s, X, t, y1, y2) => line(s, X(t), y1, X(t), y2, { color: C.LINE, width: 1, dashType: 'dash' });
// 半頁：延得到／延不到（傳 5 秒，兩段一樣快）
function pan(s, x0, title, col, o) {
  const X = t => x0 + (t - 10) * 0.52;
  const hi = o.up[1] - 5, p = Math.min(hi, o.s), q = occ({ S: 5, r1: 1, r2: 1, p, s: o.s });
  T(s, title, { x: x0, y: 1.72, w: 5.6, h: 0.42, fontSize: 22, bold: true, color: col });
  row(s, X, x0, 2.6, '上一段 A → B', o.up, null, [p, p + 5], C.ORANGE2, C.ORANGE, '進來');
  row(s, X, x0, 3.5, '下一段 B → C', o.dn, o.res, [o.s, o.s + 5], C.BLUE3, C.BLUE, '出去');
  T(s, 'B 的佔用', { x: x0, y: 4.02, w: 2, h: 0.34, fontSize: 17, bold: true });
  const y0 = 5.2, A = { X, Y: v => y0 - v * 0.5 };
  if (q.max > 0) { area(s, A, q.pts, C.ORANGE2, { lineColor: C.ORANGE });
    T(s, `等 ${o.s - p} 秒`, { x: X(o.s) + 0.75, y: A.Y(q.max) + 0.08, w: 1.4, h: 0.34, fontSize: 17, bold: true, color: C.ORANGE, align: 'center' });
  } else { line(s, X(p), y0, X(o.s + 5), y0, { color: C.GREEN, width: 5 });
    T(s, '佔用 0', { x: X(p + 2.5) - 1, y: y0 - 0.45, w: 2, h: 0.34, fontSize: 17, bold: true, color: C.GREEN, align: 'center' }); }
  axisT(s, X, y0, 10, 20, [...new Set([10, p, o.s, p + 5, o.s + 5, 20])]);
  T(s, o.cap || `上一跳最晚第 ${hi} 秒送，${hi >= o.s ? '趕得上' : '趕不上'}第 ${o.s} 秒`, { x: x0, y: 5.68, w: 5.7, h: 0.4, fontSize: 19, color: col, bold: true });
}
const pair = (s, o) => { pan(s, 0.9, '上一跳延得到 → 剛好接上', C.GREEN, Object.assign({ up: [10, 20] }, o)); pan(s, 7.0, '上一跳延不到 → 會早到', C.ORANGE, Object.assign({ up: [10, 17] }, o)); };
const EX = '（例子：傳 5 秒，兩段一樣快，傳播延遲先當 0。）';

// 目錄
{
  const s = L.page('附錄：每一種狀況長什麼樣', '', '這是附錄，每一種狀況畫一頁。\n\n【指左邊】1 到 5 頁，對應第 14 頁那張表，看下一段為什麼不能馬上送。\n\n【指右邊】6 到 13 頁，對應第 15 頁那張表，看這一包在節點裡的佔用長什麼樣。\n\n【指下面的顏色】每一頁的顏色都一樣：灰框是 contact 開著的時間，紅色是別人的預約，橘色是進來，藍色是出去。');
  const o = (x, cw) => ({ x, y: 1.3, w: 5.9, colW: cw, fs: 18, rowH: 0.48, alignCol: ['center', 'left'] });
  tbl(s, [['附錄', '下一段的狀況（第 14 頁）'], ['1', '一到就能送'], ['2', '還沒開'], ['3', '有開，但中間被預約'], ['4', '還沒開，開了又被預約'], ['5', '整段不能用']], o(0.6, [0.9, 5.0]));
  tbl(s, [['附錄', '這一包的佔用（第 15 頁）'], ['6', '來源'], ['7', '接不上'], ['8', '剛好接上，進來比較快'], ['9', '剛好接上，出去比較快'], ['10', '剛好接上，一樣快'], ['11', '會早到，還沒收完就送'], ['12', '會早到，收完才送'], ['13', '目的地']], o(6.85, [0.9, 5.0]));
  [[C.LIGHT, C.LINE, 'contact 開著'], [C.PINK, C.RED, '別人的預約'], [C.ORANGE2, C.ORANGE, '進來'], [C.BLUE3, C.BLUE, '出去']].forEach((c, i) => {
    rect(s, 1.6 + i * 2.7, 6.32, 0.5, 0.3, c[0], { lineColor: c[1] }); T(s, c[2], { x: 2.2 + i * 2.7, y: 6.27, w: 2.0, h: 0.4, fontSize: 19, valign: 'middle' }); });
}
// 1
{
  const s = pg('一到就能送', '對應第 14 頁', '第一種，下一段已經開了，前面也沒有預約。\n\n【指橘色】第 10 秒開始進來。\n\n【指藍色】同一個時間就送出去，邊收邊送。\n\n【指綠線】所以 B 不用存，佔用是 0。\n\n這種不會有「延不到」的問題，因為最早的出發時間就已經接得上。\n\n' + EX);
  desc(s, '下一段已經開著，收到就送出去。');
  pan(s, 0.9, '剛好接上', C.GREEN, { up: [10, 20], dn: [10, 20], s: 10, cap: '第 10 秒收到，第 10 秒就送' });
  T(s, '延不到？', { x: 7.4, y: 2.5, w: 5.2, h: 0.45, fontSize: 24, bold: true, color: C.GREY });
  T(s, '不會發生。', { x: 7.4, y: 3.1, w: 5.2, h: 0.45, fontSize: 24 });
  T(s, '最早到的那一刻就能送，\n不用叫上一跳往後延。', { x: 7.4, y: 3.7, w: 5.2, h: 1.0, fontSize: 22 });
  result(s, '一到就送，不用等');
}
// 2
{
  const s = pg('還沒開', '對應第 14 頁', '第二種，下一段第 13 秒才開。\n\n【指左邊】上一段開到第 20 秒，所以上一跳可以延到第 13 秒才送。進來和出去同時開始，B 的佔用是 0。\n\n【指右邊】上一段第 17 秒就關了，要傳 5 秒，最晚第 12 秒一定要送。所以封包早到 1 秒，要在 B 等。\n\n兩邊下一段都一樣，差別只在上一跳延不延得到。\n\n' + EX);
  desc(s, '下一段第 13 秒才開。'); pair(s, { dn: [13, 20], s: 13 }); result(s, '最早 s ＝ 13，因為 contact 還沒開');
}
// 3
{
  const s = pg('有開，但中間被預約', '對應第 14 頁', '第三種，就是老師上次舉的例子。下一段 10 到 20 秒都有開，可是 12 到 13 秒被別人預約。\n\n【指紅色】要傳 5 秒，在預約前面只有 2 秒，塞不下，所以最早第 13 秒才能送。\n\n【指左邊】上一跳延得到第 13 秒，剛好接上，佔用 0。\n\n【指右邊】上一跳最晚第 12 秒，延不到，早到 1 秒。\n\n跟上一頁比，原因不同，可是圖上的橘色、藍色和佔用完全一樣。所以不用看原因，只看上一跳延不延得到。\n\n' + EX);
  desc(s, '老師的例子：10～20 都有開，12～13 被別人預約。'); pair(s, { dn: [10, 20], res: [12, 13], s: 13 }); result(s, '最早 s ＝ 13，因為前面塞不下 5 秒');
}
// 4
{
  const s = pg('還沒開，開了又被預約', '對應第 14 頁', '第四種，前面兩種一起發生。下一段第 11 秒才開，開了以後 12 到 13 秒又被預約。\n\n【指紅色前面】開了以後只有 1 秒的空檔，塞不下 5 秒，所以還是最早第 13 秒才能送。\n\n【指左右】後面的判斷完全一樣，左邊延得到，右邊延不到。\n\n' + EX);
  desc(s, '下一段第 11 秒才開，12～13 又被預約。'); pair(s, { dn: [11, 20], res: [12, 13], s: 13 }); result(s, '最早 s ＝ 13，兩個原因一起發生');
}
// 5
{
  const s = pg('整段不能用', '對應第 14 頁', '第五種，這條 contact 完全不能用，有三個原因。這一包都是要傳 5 秒，最早第 10 秒可以送。\n\n【指左邊】第一個，第 14 秒就關了，只有 4 秒，送不完。\n\n【指中間】第二個，期限是第 14 秒，可是最快第 15 秒才送到，超過期限。\n\n【指右邊】第三個，13 到 16 秒被預約，前面剩 3 秒，後面剩 4 秒，都塞不下 5 秒。\n\n這三種在步驟 3 就刪掉了，不用查 buffer。\n\n（一條 contact 不能用，還是會看其他 contact。）\n\n' + EX);
  desc(s, '這一包要傳 5 秒，最早第 10 秒能送。');
  const f = (x0, title, dn, res, b, cap, T0) => {
    const X = t => x0 + (t - 10) * 0.34;
    T(s, title, { x: x0, y: 1.95, w: 3.9, h: 0.42, fontSize: 22, bold: true, color: C.RED });
    row(s, X, x0, 3.1, '下一段', dn, res, b, 'FFFFFF', C.BLUE, '要 5 秒');
    if (T0) { line(s, X(T0), 2.95, X(T0), 4.2, { color: C.RED, width: 2.25 }); T(s, '期限 14', { x: X(T0) - 0.6, y: 2.62, w: 1.2, h: 0.32, fontSize: 16, bold: true, color: C.RED, align: 'center' }); }
    axisT(s, X, 4.2, 10, 20, res ? [10, 13, 16, 20] : dn[1] === 14 ? [10, 14, 20] : [10, 14, 20]);
    T(s, cap, { x: x0, y: 4.8, w: 3.9, h: 0.85, fontSize: 19 });
  };
  f(0.8, '關閉前送不完', [10, 14], null, null, '只開 4 秒，\n4 ＜ 5，送不完');
  f(4.95, '超過期限', [10, 20], null, [10, 15], '最快第 15 秒送到，\n15 ＞ 14，太晚', 14);
  f(9.1, '被預約滿', [10, 20], [13, 16], null, '空檔只有 3 秒和 4 秒，\n都塞不下 5 秒');
  result(s, '步驟 3 就刪掉，不用查 buffer');
}
// 第 15 頁：左圖右文
function one(title, plain, o, info, res, notes) {
  const s = pg(title, '對應第 15 頁', notes); desc(s, plain);
  const x0 = 1.0, t0 = 10, t1 = o.t1 || 18, u = 6.4 / (t1 - t0), X = t => x0 + (t - t0) * u;
  const q = occ(o);
  const e1 = o.p + o.S / o.r1, e2 = o.s + o.S / o.r2;
  if (!o.src) row(s, X, x0, 2.2, 'A → B', null, null, [o.p, e1], C.ORANGE2, C.ORANGE, `進來，每秒 ${o.r1}`);
  else T(s, '沒有上一跳，第 10 秒整包產生', { x: x0, y: 2.2, w: 6, h: BAR, fontSize: 18, color: C.GREY, valign: 'middle' });
  if (!o.keep) row(s, X, x0, 3.1, 'B → C'.replace('B', o.src ? '來源' : 'B').replace('C', o.src ? 'A' : 'C'), null, null, [o.s, e2], C.BLUE3, C.BLUE, `出去，每秒 ${o.r2}`);
  else T(s, '不用再送出去', { x: x0, y: 3.1, w: 6, h: BAR, fontSize: 18, color: C.GREY, valign: 'middle' });
  T(s, o.src ? '來源的佔用' : o.keep ? 'hot spot 的佔用' : 'B 的佔用', { x: x0, y: 3.72, w: 2.2, h: 0.34, fontSize: 17, bold: true });
  const y0 = 5.6, A = { X, Y: v => y0 - v * 0.38 };
  const pts = o.src ? [[o.p, 0]].concat(q.pts) : o.keep ? q.pts.concat([[o.end, 0]]) : q.pts;
  if (q.max > 0) {
    area(s, A, pts, o.col || C.ORANGE2, { lineColor: o.lcol || C.ORANGE });
    line(s, X(t0), A.Y(q.max), X(t1), A.Y(q.max), { color: C.GREY, width: 1, dashType: 'dash' });
    T(s, `最高 ${q.max}`, { x: X(t1) - 1.3, y: A.Y(q.max) - 0.38, w: 1.3, h: 0.34, fontSize: 18, bold: true, color: o.lcol || C.ORANGE, align: 'right' });
  } else { line(s, X(o.p), y0, X(e2), y0, { color: C.GREEN, width: 5 }); T(s, '佔用 0', { x: X(12) - 1, y: y0 - 0.48, w: 2, h: 0.36, fontSize: 18, bold: true, color: C.GREEN, align: 'center' }); }
  axisT(s, X, y0, t0, t1, o.keep ? [10, e1] : [...new Set([10, o.src ? 10 : e1, o.s, e2])]);
  info.forEach((r, i) => { T(s, r[0], { x: 8.2, y: 1.95 + i * 1.25, w: 4.6, h: 0.36, fontSize: 18, color: C.GREY, bold: true }); T(s, r[1], { x: 8.2, y: 2.33 + i * 1.25, w: 4.6, h: 0.5, fontSize: 22, valign: 'middle' }); });
  result(s, res); return q;
}
const D0 = '（封包大小 4，傳播延遲先當 0。）';
const chk = (q, v) => { if (Math.abs(q.max - v) > 1e-9) throw new Error(`最高點 ${q.max} ≠ ${v}`); };
chk(one('來源', '整包一開始就在裡面。', { src: true, S: 4, r1: 1, r2: 1, p: 10, s: 13 },
  [['條件', 's ≥ g'], ['這一包最高', 'S ＝ 4'], ['怎麼算', '4-4：找最晚出發 s_{max}']], '越晚送，佔越久',
  '來源沒有上一跳，封包一產生，整包就在裡面。\n\n【指左邊直上】第 10 秒產生，佔用馬上是 4。\n\n【指平的】第 13 秒才開始送，中間一直佔 4。\n\n【指斜的】開始送以後慢慢降，第 17 秒送完。\n\n這裡收的時間不能調，所以用 4-4，只找最晚什麼時候要送。\n\n' + D0), 4);
// 7 接不上：已收、已送
{
  const s = pg('接不上', '對應第 15 頁', '接不上，就是送得太早，封包還沒收到。\n\n例子是進來每秒 1、出去每秒 2，進來要 4 秒，出去只要 2 秒。\n\n【指左圖】如果第 10 秒一收到就送，藍線馬上超過橘線。藍線是已送，橘線是已收，已送不可能比已收多，所以不行。\n\n【指右圖】要先收 2 秒再送，第 12 秒開始送，第 14 秒兩條線剛好碰在一起，同時收完、送完。\n\n這 2 秒就是 Δ，等於 4 減 2。所以 s 比 lo_1 加 d_1 加 Δ 還早，就是接不上，步驟 3 已經刪掉。\n\n' + D0);
  desc(s, '送得太早，要送的資料還沒收到。');
  const f = (x0, title, col, st, cap) => {
    const X = t => x0 + (t - 10) * 1.0, y0 = 5.2, Y = v => y0 - v * 0.62;
    T(s, title, { x: x0, y: 1.8, w: 5.4, h: 0.42, fontSize: 22, bold: true, color: col });
    line(s, X(10), Y(0), X(14), Y(4), { color: C.ORANGE, width: 3 }); line(s, X(st), Y(0), X(st + 2), Y(4), { color: C.BLUE, width: 3 });
    T(s, '已收', { x: X(st === 10 ? 13 : 11) - (st === 10 ? 0 : 0.95), y: Y(st === 10 ? 3 : 1) + (st === 10 ? 0.12 : -0.42), w: 0.9, h: 0.34, fontSize: 18, bold: true, color: C.ORANGE });
    T(s, '已送', { x: st === 10 ? X(11) - 0.85 : X(13) + 0.15, y: Y(2) - (st === 10 ? 0.4 : -0.1), w: 0.9, h: 0.34, fontSize: 18, bold: true, color: C.BLUE });
    arrow(s, X(10), y0, X(10), Y(4) - 0.25, { width: 1.25 }); T(s, '4', { x: x0 - 0.45, y: Y(4) - 0.17, w: 0.35, h: 0.34, fontSize: 16, align: 'right' });
    axisT(s, X, y0, 10, 15, st === 10 ? [10, 12, 14] : [10, 12, 14]);
    T(s, cap, { x: x0, y: 5.7, w: 5.6, h: 0.4, fontSize: 19, bold: true, color: col });
  };
  f(1.1, 's ＝ 10：不行', C.RED, 10, '已送比已收多，不可能');
  f(7.2, 's ＝ 12：可以', C.GREEN, 12, '先收 Δ ＝ 2 秒，再開始送');
  result(s, 's ＜ lo_1 ＋ d_1 ＋ Δ　→　步驟 3 刪掉');
}
const G = { col: C.GREEN2, lcol: C.GREEN };
chk(one('剛好接上，進來比較快', '同時開始收和送，收得快，所以會累積。', Object.assign({ S: 4, r1: 2, r2: 1, p: 10, s: 10, t1: 16 }, G),
  [['條件', 'r_1 ＞ r_2'], ['這一包最高', 'S − r_2 τ_1 ＝ 4 − 1 × 2 ＝ 2'], ['怎麼算', '4-1～4-3']], '收完那一刻最高：s ＋ τ_1',
  '剛好接上，進來比較快。進來每秒 2，出去每秒 1。\n\n【指橘色和藍色】第 10 秒同時開始收和送。\n\n【指上升】每秒多存 1，第 12 秒收完，這時最高，是 2。\n\n【指下降】之後只剩送，第 14 秒送完。\n\nS 往後，整個三角形跟著往後。\n\n'.replace('S 往後', 's 往後') + D0), 2);
chk(one('剛好接上，出去比較快', '先收一段，再開始送。', Object.assign({ S: 4, r1: 1, r2: 2, p: 10, s: 12, t1: 16 }, G),
  [['條件', 'r_1 ＜ r_2'], ['這一包最高', 'r_1 Δ ＝ 1 × 2 ＝ 2'], ['怎麼算', '4-1～4-3']], '開始送那一刻最高：s',
  '剛好接上，出去比較快。進來每秒 1，出去每秒 2。\n\n【指橘色】先收 2 秒，這就是 Δ。\n\n【指最高點】第 12 秒開始送，這一刻最高，是 2。\n\n【指下降】開始送以後，每秒進 1、出 2，所以每秒少 1，第 14 秒同時收完、送完。\n\n跟上一頁比，形狀一樣是三角形，差別是最高點的時間：上一頁是收完時，這一頁是開始送時。\n\n' + D0), 2);
chk(one('剛好接上，一樣快', '進來多少，就出去多少。', { S: 4, r1: 1, r2: 1, p: 10, s: 10, t1: 16 },
  [['條件', 'r_1 ＝ r_2'], ['這一包最高', '0'], ['怎麼算', '不用查']], '完全不佔 buffer',
  '剛好接上，兩邊一樣快。進來每秒 1，出去也每秒 1。\n\n【指橘色和藍色】同時開始、同時結束。\n\n【指綠線】進來多少就出去多少，所以佔用一直是 0，不用查 buffer。\n\n' + D0), 0);
chk(one('會早到，還沒收完就送', '上一跳最晚第 10 秒送，還是早到 2 秒。', { S: 4, r1: 1, r2: 1, p: 10, s: 12 },
  [['條件', 's ＜ hi_1 ＋ d_1 ＋ τ_1 ＝ 14'], ['這一包最高', '不到 S：2 ＜ 4'], ['怎麼算', '4-4：找最晚出發 s_{max}']], '還沒收完就開始送，不會佔到整包',
  '會早到，但還沒收完就可以送。上一跳最晚第 10 秒送，下一跳第 12 秒才能送。\n\n【指上升】第 10 到 12 秒只收不送，存到 2。\n\n【指平的】第 12 到 14 秒邊收邊送，一樣快，所以維持 2。\n\n【指下降】第 14 秒收完，之後只剩送，第 16 秒送完。\n\n最高只有 2，不到整包 4。\n\n' + D0), 2);
chk(one('會早到，收完才送', '上一跳最晚第 10 秒送，整包都到了，還不能送。', { S: 4, r1: 1, r2: 1, p: 10, s: 16, t1: 21 },
  [['條件', 's ≥ hi_1 ＋ d_1 ＋ τ_1 ＝ 14'], ['這一包最高', 'S ＝ 4'], ['怎麼算', '4-4：找最晚出發 s_{max}']], '整包都在裡面等',
  '會早到，而且收完了還不能送。上一跳最晚第 10 秒送，下一跳第 16 秒才能送。\n\n【指上升】第 10 到 14 秒收完，存到整包 4。\n\n【指平的】第 14 到 16 秒整包在 B 等。\n\n【指下降】第 16 秒開始送，第 20 秒送完。\n\n跟上一頁比，上一頁最高只有 2，這一頁是整包 4。兩種都用 4-4 算。\n\n' + D0), 4);
chk(one('目的地', '只收進來，不用再送。', { keep: true, S: 4, r1: 1, r2: 1, p: 10, s: 99, end: 18 },
  [['條件', '到 hot spot 了'], ['假設', 'hot spot 的 buffer 沒有上限'], ['怎麼算', '不用查']], '沒有上限，所以不用檢查',
  '最後是目的地 hot spot。只收進來，不用再送。\n\n【指圖】第 10 到 14 秒收完，之後就留在 hot spot。\n\n因為假設 hot spot 的 buffer 沒有上限，所以不用查。\n\n（老師若問為什麼：沿用學長的設定。）\n\n' + D0), 4);
if (k !== N) throw new Error('頁數 ' + k);
if (!global.APPEND) pres.writeFile({ fileName: OUT }).then(f => console.log('wrote', f));
