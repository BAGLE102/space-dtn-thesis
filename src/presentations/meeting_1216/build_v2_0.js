// 1216 開會 v2.0：直接講演算法流程，用一個例子照流程走完（2026-12-15 20:01 使用者描述的流程）
const L = require('./lib');
const { pres, C, T, line, arrow, rect, tbl, items, axes, pl, area, hline, gantt, gbar, node, edge, numline, seg } = L;
const OUT = process.argv[2] || '/home/claude/m16/1216_Buffer判定與演算法說明_v2.0.pptx';
const dbox = L.box;
const pg = (title, notes) => L.page(title, '', notes);
const F = (s, str, y, o) => T(s, str, Object.assign({ x: 5.2, y, w: 7.6, h: 0.5, fontSize: 22, bold: true, valign: 'middle' }, o));
const G = (s, str, y, o) => T(s, str, Object.assign({ x: 5.2, y, w: 7.6, h: 0.4, fontSize: 16, color: C.GREY, valign: 'middle' }, o));

// 流程條：①～⑤，目前步驟加底色
const STEPS = ['① 列出對外 contact', '② 取能傳送的時間', '③ 用 buffer 切割', '④ 建立 label', '⑤ 取 key 最小'];
function strip(s, cur) {
  STEPS.forEach((t, i) => {
    const x = 0.5 + i * 2.5, on = i === cur;
    dbox(s, t, x, 1.05, 2.25, 0.5, { fontSize: 15, bold: on, color: on ? C.INK : C.GREY,
      fill: { color: on ? C.BLUE3 : 'FFFFFF' }, line: { color: on ? C.BLUE : C.EDGE, width: on ? 2 : 1 } });
    if (i < 4) arrow(s, x + 2.25, 1.3, x + 2.5, 1.3, { color: C.GREY, width: 1.25 });
  });
}
// 小網路圖：cur 目前節點，on 目前的 contact
const P = { 來源: [1.0, 3.6], A: [2.75, 2.55], B: [2.75, 4.65], H: [4.5, 3.6] };
function net(s, cur, on) {
  [['來源', 'A'], ['A', 'H'], ['來源', 'B'], ['B', 'H']].forEach(([a, b]) => {
    const k = a + b, hit = (on || []).includes(k);
    edge(s, P[a], P[b], '', { line: { color: hit ? C.BLUE : C.EDGE, width: hit ? 3 : 1.5 } });
  });
  Object.entries(P).forEach(([n, p]) => node(s, n, p[0], p[1], { fontSize: n === '來源' ? 15 : 22,
    fill: { color: n === cur ? C.BLUE3 : (n === 'H' ? C.GREEN2 : 'FFFFFF') }, line: { color: n === cur ? C.BLUE : C.INK, width: n === cur ? 2.5 : 1.5 } }));
}
// 清單
function queue(s, rows, y) {
  T(s, '清單（依 key 由小到大）', { x: 0.5, y: y || 5.45, w: 4.4, h: 0.35, fontSize: 15, color: C.GREY });
  rows.forEach((r, i) => T(s, r, { x: 0.5, y: (y || 5.45) + 0.38 + i * 0.36, w: 4.4, h: 0.34, fontSize: 16, bold: i === 0 }));
}

// 1 封面
{
  const s = pres.addSlide({ masterName: 'COVER' });
  T(s, '考量 Contact 預約與節點 Buffer 限制之\nDTN 逐包最早抵達路由與排程', { x: 0.8, y: 1.6, w: 11.7, h: 1.8, fontSize: 40, bold: true, align: 'center', valign: 'middle' });
  T(s, '演算法流程', { x: 0.8, y: 3.6, w: 11.7, h: 0.6, fontSize: 28, align: 'center' });
  T(s, '報告人：况旻諭　　指導教授：李詩偉 教授', { x: 0.8, y: 4.7, w: 11.7, h: 0.5, fontSize: 22, align: 'center' });
  T(s, '2026 年 12 月 16 日　　v2.0', { x: 0.8, y: 5.3, w: 11.7, h: 0.5, fontSize: 22, align: 'center', color: C.GREY });
  s.addNotes('老師好，今天直接講演算法的流程。我先用一頁講整個流程，再用一個小例子，從封包在來源產生開始，一步一步走到送達目的地。');
}

// 2 整個流程
{
  const s = pg('演算法流程', '整個演算法就是一個迴圈。封包在來源產生之後，第一，列出這個節點對外的 contact。第二，對每條 contact 取出能傳送的時間範圍：contact 開著、送得完、接得上前一跳、不撞到別人的預約。第三，用這個節點的 buffer 判定，範圍裡哪些時間會讓 buffer 超過上限，把它切掉。第四，剩下可以用的時間建立成 label。label 記三樣東西：哪條 contact、可以出發的時間範圍、前一個 label 是誰；它有一個 key，等於這個 label 最早抵達下一站的時間。第五，所有 label 放在一個清單裡，依 key 排序，每次取 key 最小的出來。取出來的 label 如果還沒到 hot spot，就在它到達的那個節點重複第一到第四步；如果到了 hot spot，就停下來，由後往前回推每一跳的出發時間，再把預約和 buffer 佔用寫進去，換下一包。');
  dbox(s, '封包產生', 0.5, 1.4, 1.9, 0.6, { fontSize: 18, fill: { color: C.LIGHT } });
  arrow(s, 1.45, 2.0, 1.45, 2.35);
  STEPS.forEach((t, i) => {
    const x = 0.5 + i * 2.5;
    dbox(s, t, x, 2.4, 2.25, 0.75, { fontSize: 17, bold: true, fill: { color: C.BLUE3 }, line: { color: C.BLUE, width: 1.5 } });
    if (i < 4) arrow(s, x + 2.25, 2.78, x + 2.5, 2.78);
  });
  // ⑤ → 還沒到 → 回 ①
  line(s, 11.6, 3.15, 11.6, 3.75, { color: C.INK, width: 1.5 }); line(s, 11.6, 3.75, 1.6, 3.75, { color: C.INK, width: 1.5 }); arrow(s, 1.6, 3.75, 1.6, 3.15);
  T(s, '還沒到 hot spot：在 label 到達的節點重複', { x: 3.5, y: 3.8, w: 6.5, h: 0.4, fontSize: 18, align: 'center', color: C.BLUE });
  arrow(s, 12.1, 3.15, 12.1, 4.6);
  dbox(s, '到 hot spot\n→ 回推出發時間\n→ 寫入預約、佔用', 10.3, 4.6, 2.6, 1.3, { fontSize: 16, fill: { color: C.GREEN2 } });
  T(s, 'label ＝（contact、可出發時間 [lo, hi]、前一個 label）', { x: 0.5, y: 4.75, w: 9.5, h: 0.5, fontSize: 21, bold: true });
  T(s, 'key ＝ lo ＋ τ ＋ d　＝ 最早抵達下一站的時間', { x: 0.5, y: 5.35, w: 9.5, h: 0.5, fontSize: 21, bold: true });
  T(s, 'τ：送完整包的時間（大小 ÷ 速率）　d：傳播延遲', { x: 0.5, y: 5.9, w: 9.5, h: 0.4, fontSize: 16, color: C.GREY });
}

// 3 例子
{
  const s = pg('用一個例子走一次', '接下來用這個例子照流程走一次。網路有來源、A、B、H 四個節點，H 是 hot spot，也就是目的地。封包大小 4，在第 0 秒產生，每個節點的 buffer 上限是 10，每條 contact 的傳播延遲都是 1。四條 contact：來源到 A 在 0 到 20 秒開、速率 2；A 到 H 在 2 到 20 秒開、速率 1，而且 11 到 13 秒已經被別人預約；來源到 B 在 0 到 20 秒開、速率 1；B 到 H 在 10 到 20 秒開、速率 2。另外，前面的封包已經佔了一些 buffer：來源在第 7 秒以後被佔 8，A 在 8 到 11 秒被佔 9。');
  const Q = { 來源: [1.6, 3.9], A: [5.0, 2.3], B: [5.0, 5.5], H: [8.4, 3.9] };
  edge(s, Q.來源, Q.A, '開 [0, 20]，速率 2', { fs: 17, w: 3.2, off: [-0.6, -0.35] });
  edge(s, Q.A, Q.H, '開 [2, 20]，速率 1\n已預約 [11, 13)', { fs: 17, w: 3.2, off: [0.7, -0.5], lines: 2 });
  edge(s, Q.來源, Q.B, '開 [0, 20]，速率 1', { fs: 17, w: 3.2, off: [-0.7, 0.35] });
  edge(s, Q.B, Q.H, '開 [10, 20]，速率 2', { fs: 17, w: 3.2, off: [0.7, 0.35] });
  node(s, '來源', ...Q.來源, { fontSize: 15 }); node(s, 'A', ...Q.A); node(s, 'B', ...Q.B); node(s, 'H', ...Q.H, { fill: { color: C.GREEN2 } });
  T(s, '來源：第 7 秒後被佔 8', { x: 0.2, y: 3.05, w: 2.8, h: 0.35, fontSize: 16, color: C.RED, align: 'center' });
  T(s, 'A：8～11 秒被佔 9', { x: 3.8, y: 1.45, w: 2.4, h: 0.35, fontSize: 16, color: C.RED, align: 'center' });
  T(s, 'hot spot', { x: 7.9, y: 4.4, w: 1.0, h: 0.35, fontSize: 15, color: C.GREEN, align: 'center' });
  T(s, '封包大小 4\n第 0 秒在來源產生\nbuffer 上限 10\n傳播延遲都是 1\n目標：最早到 H', { x: 9.8, y: 2.0, w: 3.2, h: 2.6, fontSize: 20 });
}

// 4 來源：① 列出 contact
{
  const s = pg('來源：① 列出對外 contact', '封包在來源產生。第一步，列出來源對外的 contact，有兩條：來源到 A，和來源到 B。接下來對這兩條分別做第二到第四步。');
  strip(s, 0); net(s, '來源', ['來源A', '來源B']);
  F(s, '來源對外有 2 條 contact', 2.3, { fontSize: 26 });
  F(s, '來源 → A：開 [0, 20]，速率 2', 3.2);
  F(s, '來源 → B：開 [0, 20]，速率 1', 3.8);
}

// 5 來源：② 時間範圍
{
  const s = pg('來源：② 取能傳送的時間範圍', '第二步，取能傳送的時間範圍。條件是 contact 開著，而且要在 contact 結束前送完。來源到 A 速率 2，送完 4 要 2 秒，所以最晚 20 減 2 等於 18 秒出發，範圍是 0 到 18。來源到 B 速率 1，送完要 4 秒，最晚 16 秒出發，範圍是 0 到 16。');
  strip(s, 1); net(s, '來源', ['來源A', '來源B']);
  F(s, '開著、而且結束前送得完', 2.0, { fontSize: 24 });
  G(s, '送完的時間 τ ＝ 大小 ÷ 速率', 2.5);
  T(s, '往 A：τ ＝ 4 ÷ 2 ＝ 2 → 最晚 20 − 2 ＝ 18', { x: 5.2, y: 3.0, w: 7.6, h: 0.45, fontSize: 20 });
  let X = numline(s, { x: 5.6, y: 4.0, w: 6.8, t0: 0, t1: 20, ticks: [0, 16, 18, 20] });
  seg(s, X, 0, 18, 4.0, C.BLUE, { h: 0.26 });
  T(s, '往 B：τ ＝ 4 ÷ 1 ＝ 4 → 最晚 20 − 4 ＝ 16', { x: 5.2, y: 4.6, w: 7.6, h: 0.45, fontSize: 20 });
  X = numline(s, { x: 5.6, y: 5.6, w: 6.8, t0: 0, t1: 20, ticks: [0, 16, 18, 20], label: '出發時間' });
  seg(s, X, 0, 16, 5.6, C.BLUE, { h: 0.26 });
}

// 6 來源：③ buffer 切割
{
  const s = pg('來源：③ 用 buffer 切割', '第三步，用來源的 buffer 判定。封包從第 0 秒起就整包 4 放在來源。第 7 秒以後別人佔 8，如果封包還沒開始送，就是 12，超過上限 10 兩個單位。所以第 7 秒以前，一定要先送掉 2。往 A 速率 2，送 2 要 1 秒，最晚 6 秒要開始送；往 B 速率 1，送 2 要 2 秒，最晚 5 秒要開始送。越晚送越危險，所以只切掉後面那一段：往 A 剩 0 到 6，往 B 剩 0 到 5。');
  strip(s, 2); net(s, '來源', ['來源A', '來源B']);
  const A = axes(s, { x: 5.6, y: 2.05, w: 4.0, h: 2.3, t0: 0, t1: 10, v1: 13, ticks: [0, 7, 10], vticks: [0, 4, 8, 10], ylabel: '來源的 buffer', xlabel: '時間' });
  area(s, A, [[0, 0], [0, 4], [7, 4], [7, 0]], C.BLUE3, { lineColor: C.BLUE });
  area(s, A, [[7, 0], [7, 8], [10, 8], [10, 0]], C.LIGHT, { lineColor: C.GREY });
  area(s, A, [[7, 8], [7, 12], [10, 12], [10, 8]], C.PINK, { lineColor: C.RED });
  hline(s, A, 10, {}, '上限 10');
  T(s, '封包 4', { x: A.X(3.5) - 0.6, y: A.Y(2) - 0.17, w: 1.2, h: 0.34, fontSize: 14, align: 'center', color: C.BLUE });
  T(s, '別人 8', { x: A.X(8.5) - 0.6, y: A.Y(4) - 0.17, w: 1.2, h: 0.34, fontSize: 14, align: 'center', color: C.GREY });
  T(s, '還沒送：12', { x: A.X(8.5) - 0.9, y: A.Y(13.6), w: 1.8, h: 0.3, fontSize: 14, align: 'center', color: C.RED });
  T(s, '第 7 秒前要先送掉 2', { x: 5.2, y: 4.95, w: 7.6, h: 0.45, fontSize: 22, bold: true });
  T(s, '往 A：7 − 2 ÷ 2 ＝ 6 → [0, 18] 切成 [0, 6]', { x: 5.2, y: 5.5, w: 7.6, h: 0.45, fontSize: 20 });
  T(s, '往 B：7 − 2 ÷ 1 ＝ 5 → [0, 16] 切成 [0, 5]', { x: 5.2, y: 6.0, w: 7.6, h: 0.45, fontSize: 20 });
}

// 7 來源：④ 建立 label
{
  const s = pg('來源：④ 建立 label', '第四步，可以用的時間建立成 label。往 A 的 label 叫 L1，可出發時間 0 到 6，key 是最早 0 秒出發、送 2 秒、傳播 1 秒，等於 3，意思是最早 3 秒到 A。往 B 的 label 叫 L2，可出發時間 0 到 5，key 是 0 加 4 加 1 等於 5，最早 5 秒到 B。兩個 label 放進清單，依 key 排序。');
  strip(s, 3); net(s, '來源', ['來源A', '來源B']);
  F(s, 'key ＝ lo ＋ τ ＋ d（最早抵達下一站）', 2.0, { fontSize: 22 });
  tbl(s, [['label', 'contact', '可出發時間', 'key'], ['L1', '來源 → A', '[0, 6]', '0 ＋ 2 ＋ 1 ＝ 3'], ['L2', '來源 → B', '[0, 5]', '0 ＋ 4 ＋ 1 ＝ 5']],
    { x: 5.2, y: 2.8, w: 7.6, colW: [1.0, 2.0, 2.0, 2.6], fs: 20, rowH: 0.55 });
  queue(s, ['L1（key 3）', 'L2（key 5）']);
}

// 8 ⑤ 取 key 最小
{
  const s = pg('⑤ 取 key 最小：L1，到 A', '第五步，從清單取 key 最小的 label，是 L1，key 3，代表最早 3 秒到 A。A 不是 hot spot，所以在 A 重複第一到第四步。L2 留在清單裡，之後再處理。');
  strip(s, 4); net(s, 'A', ['來源A']);
  F(s, '取出 L1（key 3）→ 最早 3 秒到 A', 2.3, { fontSize: 24 });
  F(s, 'A 不是 hot spot → 在 A 重複 ①～④', 3.1, { fontSize: 24 });
  queue(s, ['L2（key 5）']);
}

// 9 A：①②
{
  const s = pg('A：① 列出 contact、② 取能傳送的時間', '在 A，對外的 contact 只有 A 到 H。取能傳送的時間範圍：contact 2 秒才開；要接得上前一跳，前一跳最早 0 秒出發加傳播延遲 1，是 1 秒以後；送完要 4 秒，最晚 16 秒出發。所以先得到 2 到 16。再扣掉別人的預約：11 到 13 秒已被預約，送一次要 4 秒，在 7 到 13 秒之間出發都會撞到，所以扣掉。剩 2 到 7 和 13 到 16。');
  strip(s, 1); net(s, 'A', ['AH']);
  F(s, 'A → H：開 [2, 20]，速率 1，τ ＝ 4', 2.0);
  T(s, '接得上前一跳：0 ＋ 1 ＝ 1 以後\ncontact 開著、送得完：2 ～ 20 − 4 ＝ 16\n避開預約 [11, 13)：7 ～ 13 出發會撞到', { x: 5.2, y: 2.6, w: 7.6, h: 1.3, fontSize: 19 });
  const X = numline(s, { x: 5.6, y: 5.0, w: 6.8, t0: 0, t1: 20, ticks: [0, 2, 7, 13, 16, 20], label: '出發時間' });
  seg(s, X, 2, 7, 5.0, C.BLUE, { h: 0.28 }); seg(s, X, 13, 16, 5.0, C.BLUE, { h: 0.28 });
  line(s, X(7), 4.5, X(13), 4.5, { color: C.RED, width: 3 });
  T(s, '撞預約', { x: X(10) - 0.8, y: 4.1, w: 1.6, h: 0.34, fontSize: 16, color: C.RED, align: 'center' });
  F(s, '[2, 7] ∪ [13, 16]', 5.85, { fontSize: 26, color: C.BLUE });
  queue(s, ['L2（key 5）']);
}

// 10 A：③ 比 r1 r2 → Q_max → 三角形
{
  const s = pg('A：③ buffer 判定——先比 r_1、r_2', '第三步，用 A 的 buffer 判定。先比這一包進 A 的速率 r_1 和出 A 的速率 r_2。進 A 是來源到 A，速率 2；出 A 是 A 到 H，速率 1。進來比較快，邊收邊送時，A 裡的量會越積越多，整包收完那一刻最多：已經收了 4，送出去 1 乘 2 秒等於 2，所以 Q_max 等於 4 減 2 等於 2。畫出來就是一個三角形：出發時間 s 開始收也開始送，s 加 2 收完，最高 2，s 加 4 送完。如果是出去比較快，Q_max 就是開始送之前已經收進來的量，r_1 乘 Δ，後面 B 的例子會用到。');
  strip(s, 2); net(s, 'A', ['來源A', 'AH']);
  T(s, 'r_1（進 A）＝ 2　＞　r_2（出 A）＝ 1 → 進來比較快', { x: 5.2, y: 1.85, w: 7.6, h: 0.45, fontSize: 20 });
  F(s, 'Q_max ＝ S − r_2 · τ_1 ＝ 4 − 1 × 2 ＝ 2', 2.4, { fontSize: 24 });
  G(s, 'Q_max：這一包在 A 最多暫存多少 ＝ 收完時，扣掉已經送出去的', 2.9);
  const A = axes(s, { x: 5.7, y: 3.75, w: 5.2, h: 1.55, t0: 0, t1: 6, v1: 2.6, ticks: [], vticks: [0, 2], ylabel: '這一包在 A 的量', xlabel: '時間' });
  area(s, A, [[1, 0], [3, 2], [5, 0]], C.GREEN2, { lineColor: C.GREEN }); pl(s, A, [[1, 0], [3, 2], [5, 0], [1, 0]], { color: C.GREEN, width: 2.5 });
  [['s', 1], ['s＋2', 3], ['s＋4', 5]].forEach(([t, x]) => T(s, t, { x: A.X(x) - 0.5, y: A.Y(0) + 0.06, w: 1, h: 0.3, fontSize: 14, align: 'center' }));
  G(s, '出去比較快（r_1 < r_2）時：Q_max ＝ r_1 · Δ，Δ ＝ τ_1 − τ_2（B 會用到）', 5.85);
  queue(s, ['L2（key 5）']);
}

// 11 A：③ 疊背景 → 切割
{
  const s = pg('A：③ buffer 判定——疊上別人的佔用，切掉', '接著把這個三角形，疊到 A 上別人的佔用上。A 在 8 到 11 秒被佔 9，上限 10，所以這段時間只剩 1 的空間，三角形最高有 2，只要碰到這段就可能超過。如果 2 秒出發，三角形在 2 到 6 秒，碰不到，可以。如果 6 秒出發，三角形最高點在 8 秒，2 加 9 等於 11，超過。出發時間每晚一秒，三角形就往右移一秒，所以算出會撞到的出發時間是 5 到 10 秒，整段切掉。2 到 7 切完剩 2 到 5。');
  strip(s, 2); net(s, 'A', ['來源A', 'AH']);
  const A = axes(s, { x: 5.6, y: 1.95, w: 6.6, h: 2.4, t0: 0, t1: 13, v1: 12, ticks: [2, 6, 8, 11], vticks: [0, 9, 10], ylabel: 'A 的 buffer', xlabel: '時間' });
  area(s, A, [[8, 0], [8, 9], [11, 9], [11, 0]], C.LIGHT, { lineColor: C.GREY });
  T(s, '別人 9', { x: A.X(9.5) - 0.6, y: A.Y(4.5) - 0.17, w: 1.2, h: 0.34, fontSize: 14, align: 'center', color: C.GREY });
  area(s, A, [[2, 0], [4, 2], [6, 0]], C.GREEN2, { lineColor: C.GREEN });
  T(s, '2 秒出發 ✓', { x: A.X(4) - 0.8, y: A.Y(2) - 0.4, w: 1.6, h: 0.32, fontSize: 15, align: 'center', color: C.GREEN, bold: true });
  area(s, A, [[8, 9], [8, 11], [10, 9]], C.PINK, { lineColor: C.RED });
  area(s, A, [[6, 0], [8, 2], [8, 0]], C.PINK, { lineColor: C.RED });
  T(s, '6 秒出發：2 ＋ 9 ＝ 11 ✗', { x: A.X(5.2) - 1.4, y: A.Y(11.4), w: 3.2, h: 0.32, fontSize: 15, color: C.RED, bold: true });
  hline(s, A, 10, {}, '上限 10');
  T(s, '會撞到的出發時間：5 ～ 10 → 切掉', { x: 5.2, y: 4.95, w: 7.6, h: 0.45, fontSize: 22, bold: true, color: C.RED });
  const X = numline(s, { x: 5.6, y: 6.0, w: 6.8, t0: 0, t1: 20, ticks: [0, 2, 5, 7, 13, 16, 20] });
  seg(s, X, 2, 5, 6.0, C.BLUE, { h: 0.26 }); rect(s, X(5), 5.87, X(7) - X(5), 0.26, C.PINK, { lineColor: C.RED });
  seg(s, X, 13, 16, 6.0, C.BLUE, { h: 0.26 });
  queue(s, ['L2（key 5）']);
}

// 12 A：③ 要等太久的也切掉
{
  const s = pg('A：③ buffer 判定——要等太久的也切掉', '還有 13 到 16 這一段。要在 13 秒以後才從 A 送出去，可是前一跳 L1 最晚只能 6 秒出發，封包 7 到 9 秒就收進 A 了，只能整包放在 A 等到 13 秒。等待期間經過 8 到 11 秒，4 加 9 等於 13，超過 10。等越久越危險，這一段整段切掉。最後 A 到 H 只剩 2 到 5 秒可以出發。');
  strip(s, 2); net(s, 'A', ['來源A', 'AH']);
  const A = axes(s, { x: 5.6, y: 1.95, w: 6.6, h: 2.4, t0: 0, t1: 18, v1: 14, ticks: [7, 9, 11, 13, 17], vticks: [0, 9, 10], ylabel: 'A 的 buffer', xlabel: '時間' });
  area(s, A, [[8, 0], [8, 9], [11, 9], [11, 0]], C.LIGHT, { lineColor: C.GREY });
  area(s, A, [[7, 0], [8, 2], [8, 0]], C.ORANGE2, { lineColor: C.ORANGE });
  area(s, A, [[8, 9], [8, 11], [9, 13], [11, 13], [11, 9]], C.PINK, { lineColor: C.RED });
  area(s, A, [[11, 0], [11, 4], [13, 4], [17, 0]], C.ORANGE2, { lineColor: C.ORANGE });
  hline(s, A, 10, {}, '上限 10');
  T(s, '整包在 A 等：4 ＋ 9 ＝ 13 ✗', { x: A.X(9) - 0.5, y: A.Y(14.6), w: 3.6, h: 0.32, fontSize: 15, color: C.RED, bold: true });
  T(s, '前一跳最晚 6 秒出發 → 7～9 秒就收進 A', { x: 5.2, y: 4.95, w: 7.6, h: 0.45, fontSize: 20 });
  T(s, '13 秒才能送 → 在 A 等太久 → [13, 16] 切掉', { x: 5.2, y: 5.45, w: 7.6, h: 0.45, fontSize: 22, bold: true, color: C.RED });
  F(s, '剩下：[2, 5]', 6.1, { fontSize: 26, color: C.BLUE });
  queue(s, ['L2（key 5）']);
}

// 13 A：④ 建立 label
{
  const s = pg('A：④ 建立 label', '第四步，A 到 H 剩下的 2 到 5 秒建立成 label，叫 L3，key 是 2 加 4 加 1 等於 7，最早 7 秒到 H。L3 放進清單，現在清單裡有 L2，key 5，和 L3，key 7。');
  strip(s, 3); net(s, 'A', ['AH']);
  tbl(s, [['label', 'contact', '可出發時間', 'key'], ['L3', 'A → H', '[2, 5]', '2 ＋ 4 ＋ 1 ＝ 7']],
    { x: 5.2, y: 2.3, w: 7.6, colW: [1.0, 2.0, 2.0, 2.6], fs: 20, rowH: 0.55 });
  queue(s, ['L2（key 5）', 'L3（key 7）']);
}

// 14 取 L2 → B
{
  const s = pg('⑤ 取 key 最小：L2，到 B', '回到第五步，清單裡 key 最小的是 L2，key 5，最早 5 秒到 B。在 B 重複一次：對外 contact 只有 B 到 H。能傳送的時間：B 到 H 10 秒才開，送完 2 秒，最晚 18 秒，範圍 10 到 18。buffer 判定：進 B 速率 1，出 B 速率 2，是出去比較快，要先收 Δ 等於 4 減 2 等於 2 秒，Q_max 等於 1 乘 2 等於 2。B 沒有別人佔用，2 不會超過 10，全部可以。建立 L4，key 等於 10 加 2 加 1 等於 13。');
  strip(s, 4); net(s, 'B', ['來源B', 'BH']);
  F(s, '取出 L2（key 5）→ 在 B 重複 ①～④', 1.85, { fontSize: 22 });
  T(s, '① B → H：開 [10, 20]，速率 2，τ ＝ 2\n② 能傳送：[10, 18]\n③ 進 1 ＜ 出 2 → 出去比較快\n　 Q_max ＝ r_1 · Δ ＝ 1 × (4 − 2) ＝ 2\n　 B 沒有別人佔用 → 全部可以\n④ L4：B → H，[10, 18]，key ＝ 10 ＋ 2 ＋ 1 ＝ 13', { x: 5.2, y: 2.5, w: 7.7, h: 3.0, fontSize: 19 });
  queue(s, ['L3（key 7）', 'L4（key 13）']);
}

// 15 取 L3 → H 停
{
  const s = pg('⑤ 取 key 最小：L3，到 H，停', '再取 key 最小的，是 L3，key 7，最早 7 秒到 H。H 是 hot spot，所以停下來。清單裡剩下的 L4 是 13 秒才到，不可能比 7 秒早，不用再看。為什麼第一個到 hot spot 的就是最早？因為每多走一跳，時間只會變晚。');
  strip(s, 4); net(s, 'H', ['來源A', 'AH']);
  F(s, '取出 L3（key 7）→ 7 秒到 H', 2.1, { fontSize: 24 });
  F(s, 'H 是 hot spot → 停', 2.8, { fontSize: 24, color: C.GREEN });
  T(s, 'L4 要 13 秒才到，不可能更早\n每多走一跳，時間只會變晚 → 第一個到的就是最早', { x: 5.2, y: 3.6, w: 7.6, h: 1.0, fontSize: 19, color: C.GREY });
  queue(s, ['L4（key 13）']);
}

// 16 回推、預約
{
  const s = pg('結束：回推出發時間，寫入預約和佔用', '到了 hot spot 之後，由後往前回推每一跳的出發時間。最後一跳 A 到 H 取最早的 2 秒。前一跳要剛好接上：2 減傳播延遲 1，是 1 秒，所以來源 1 秒出發。這個時間在 L1 的 0 到 6 裡面，可以。路徑是來源、A、H，沒有重複經過節點。最後寫入：來源到 A 預約 1 到 3 秒，A 到 H 預約 2 到 6 秒；這一包在來源和 A 的 buffer 佔用加進背景，下一包就會看到。然後換下一包，從頭再來。');
  const Gt = gantt(s, { x: 0.8, y: 1.6, lw: 2.6, w: 8.6, rh: 0.7, t0: 0, t1: 8, ticks: [0, 1, 2, 3, 6, 7, 8],
    rows: [{ name: '來源 → A' }, { name: 'A → H' }] });
  gbar(s, Gt, 0, 1, 3, C.BLUE, '1～3');
  gbar(s, Gt, 1, 2, 6, C.GREEN, '2～6');
  line(s, Gt.X(7), 1.6, Gt.X(7), Gt.yb, { color: C.RED, width: 2, dashType: 'dash' });
  T(s, '7 秒到 H', { x: Gt.X(7) + 0.1, y: 1.65, w: 1.6, h: 0.35, fontSize: 17, bold: true, color: C.RED });
  T(s, '回推：A → H 取最早 2 秒 → 來源 2 − 1 ＝ 1 秒出發', { x: 0.8, y: 3.75, w: 11.7, h: 0.5, fontSize: 22, bold: true });
  T(s, '寫入：預約 來源 → A [1, 3)、A → H [2, 6)；佔用加進來源、A 的背景', { x: 0.8, y: 4.4, w: 11.7, h: 0.5, fontSize: 22, bold: true });
  T(s, '→ 換下一包，從頭再來', { x: 0.8, y: 5.1, w: 11.7, h: 0.5, fontSize: 22, color: C.BLUE });
  T(s, '路徑如果重複經過同一節點，用 DSSR 處理（補充頁）', { x: 0.8, y: 5.8, w: 11.7, h: 0.4, fontSize: 16, color: C.GREY });
}

// 17 補充：為什麼記一段時間
{
  const s = pg('補充：label 為什麼記一段時間', '補充第一點：label 為什麼記一段可出發時間，不只記最早的那一個？因為有 buffer 限制時，早出發不一定好。例子：A 到 B 到 C，封包大小 5，速率都是 1，B 在 5 到 8 秒被佔 8，B 到 C 要 10 秒才開。A 在 0 秒出發，封包 6 秒就整包在 B，要等到 10 秒，第 6 秒 5 加 8 等於 13，超過 10。A 在 9 秒出發，剛好接著送，可以。只記最早的 0 秒，就會漏掉 9 秒這個解。');
  const Gt = gantt(s, { x: 0.5, y: 1.5, lw: 3.2, w: 8.8, rh: 0.62, t0: 0, t1: 20, ticks: [0, 1, 5, 6, 8, 10, 15, 20],
    rows: [{ name: 'B 的背景' }, { name: 'B→C 開放', win: [10, 20] }, { name: 'A 在 0 秒出發：B 收' }, { name: 'A 在 9 秒出發：B 收' }] });
  gbar(s, Gt, 0, 5, 8, C.GREY, '8');
  gbar(s, Gt, 2, 1, 6, C.RED, '收 5');
  rect(s, Gt.X(6), Gt.RY(2) + Gt.rh * 0.38, Gt.X(10) - Gt.X(6), Gt.rh * 0.24, C.PINK, { lineColor: C.RED, dash: 'dash' });
  gbar(s, Gt, 3, 10, 15, C.GREEN, '邊收邊送');
  T(s, '13 > 10　✗', { x: Gt.X(10) + 0.15, y: Gt.RY(2) + 0.1, w: 2.4, h: 0.42, fontSize: 18, bold: true, color: C.RED });
  T(s, '✓', { x: Gt.X(15) + 0.15, y: Gt.RY(3) + 0.1, w: 1, h: 0.42, fontSize: 18, bold: true, color: C.GREEN });
  T(s, '例：A → B → C，大小 5，速率都是 1，傳播延遲 1，上限 10', { x: 0.8, y: 4.75, w: 11.7, h: 0.4, fontSize: 16, color: C.GREY, align: 'center' });
  T(s, '早出發不一定好 → label 記一段時間，不只記最早', { x: 0.8, y: 5.3, w: 11.7, h: 0.5, fontSize: 24, bold: true, align: 'center' });
}

// 18 補充：去重、DSSR
{
  const s = pg('補充：去重與 DSSR', '補充第二點，有兩個機制。第一是去重：建立 label 放進清單之前，如果同一條 contact、同一段出發時間，之前已經有 label 用過，而且舊的經過的限制節點比較少，就把新 label 重疊的時間刪掉，因為之後能走的路和抵達時間都一樣。第二是 DSSR，Righini 和 Salani 2008 年的方法：路徑先允許重複經過節點，到 hot spot 後如果發現路徑重複經過某個節點，就把它標記為不可重複，再搜一次。例如第一輪找到來源、A、B、A、H，A 經過兩次，標記 A，第二輪找到來源、A、B、H。因為傳播延遲大於 0，每輪一定會停；每輪多標記一個節點，最多搜節點數加一輪。');
  T(s, '去重（④ 建立 label 前）', { x: 0.8, y: 1.3, w: 11.7, h: 0.45, fontSize: 22, bold: true, color: C.BLUE });
  T(s, '同一條 contact、同一段出發時間已經有 label，而且舊的限制比較少 → 新的重疊時間刪掉', { x: 0.8, y: 1.85, w: 11.7, h: 0.45, fontSize: 19 });
  T(s, 'DSSR（到 hot spot 後，路徑重複經過節點時）', { x: 0.8, y: 2.65, w: 11.7, h: 0.45, fontSize: 22, bold: true, color: C.GREEN });
  tbl(s, [['', '規則', '找到的路', '檢查'],
    ['第 1 輪', '允許重複', '來源 → A → B → A → H', 'A 兩次 → 標記 A'],
    ['第 2 輪', 'A 不可重複', '來源 → A → B → H', '沒重複 → 答案']],
    { x: 0.8, y: 3.2, w: 11.7, colW: [1.5, 2.6, 4.4, 3.2], fs: 19, rowH: 0.5 });
  T(s, '傳播延遲 d ≥ d_min > 0 → 每輪會停；每輪多標記一個節點 → 最多「節點數 ＋ 1」輪', { x: 0.8, y: 5.0, w: 11.7, h: 0.45, fontSize: 19 });
  T(s, 'Righini & Salani 2008', { x: 0.8, y: 5.55, w: 11.7, h: 0.4, fontSize: 16, color: C.GREY });
}

// 19 待決
{
  const s = pg('想請老師決定的 6 件事', '最後有六件事想請老師幫我決定。第一，這個方法可以定案嗎？定案後就開始正式實驗。第二，傳播延遲 d 要怎麼設？Ring Road 原始資料是 0，可是 DSSR 要停需要 d 大於 0；可以依距離逐條算，或取固定值，例如 1,000 公里約 3.3 毫秒。第三，要不要實作 FEAP-CB 做比較。第四，被拒絕的封包怎麼處理，例如直接丟掉或之後再排。第五，抵達時間一樣時怎麼選，例如跳數少的優先。第六，想請老師看證明草稿，主要是去重的正確性和 DSSR 會停的論證。');
  items(s, ['① 方法可以定案嗎？', '② 傳播延遲 d 怎麼設？（Ring Road 原始 d ＝ 0）', '③ 要不要實作 FEAP-CB 做比較？', '④ 被拒絕的封包怎麼處理？', '⑤ 抵達時間相同時怎麼選？', '⑥ 請老師審閱證明草稿'], { y: 1.4, gap: 0.8, fs: 24, x: 1.5 });
}

// 20 備用 12/9
{
  const s = pg('備用：12/9 的 r_2 是誰的速率', '備用頁，老師問到上次的式子再翻。上次說 Q_max 等於 S 減 rate out 乘 T，rate out 沒寫清楚。精確地說，rate in 是 r_1，這一包進入中繼節點那條 contact 的速率；rate out 是 r_2，這一包離開中繼節點那條 contact 的速率；T 是 τ_1，整包收進來的時間。別人的佔用都在背景曲線裡，整段時間都會檢查。');
  tbl(s, [['上次的寫法', '精確的寫法', '意思'],
    ['rate_in', 'r_1', '這一包「進入」中繼節點那條 contact 的速率'],
    ['rate_out', 'r_2', '這一包「離開」中繼節點那條 contact 的速率'],
    ['T', 'τ_1 ＝ S / r_1', '這一包整包收進來要的時間']],
    { x: 0.8, y: 1.3, w: 11.7, colW: [2.3, 2.6, 6.8], fs: 19, rowH: 0.48, alignCol: ['center', 'center', 'left'] });
  T(s, 'Q_max ＝ S − r_2 · τ_1（進來比較快）', { x: 0.8, y: 3.7, w: 11.7, h: 0.6, fontSize: 28, bold: true, align: 'center' });
  T(s, '別人的佔用 → 背景曲線，整段時間檢查', { x: 0.8, y: 4.6, w: 11.7, h: 0.5, fontSize: 24, bold: true, align: 'center' });
}

pres.writeFile({ fileName: OUT }).then(f => console.log('wrote', f));
