// 1216 開會 v1.7：最乾淨版——畫面只放重點式子＋圖；完整說明在講稿（講稿取自 v1.6，第 12 頁取自 v1.5）
const L = require('./lib');
const { pres, C, T, rbox, line, arrow, rect, tbl, items, axes, pl, area, hline, gantt, gbar, node, edge, numline, seg } = L;
const N = require('./notes_v1_7.json');
const OUT = process.argv[2] || '/home/claude/m16/1216_Buffer判定與演算法說明_v1.7.pptx';
const pg = (i, title) => L.page(title, '', N[i]);
const dbox = L.box;
const F = (s, str, y, o) => T(s, str, Object.assign({ x: 0.6, y, w: 12.1, h: 0.6, fontSize: 26, bold: true, align: 'center', valign: 'middle' }, o));
const G = (s, str, y, o) => T(s, str, Object.assign({ x: 0.6, y, w: 12.1, h: 0.4, fontSize: 16, color: C.GREY, align: 'center', valign: 'middle' }, o));
const tag = (s, t) => T(s, t, { x: 10.3, y: 0.08, w: 2.6, h: 0.3, fontSize: 14, align: 'right', color: C.GREY });

// 1 封面
{
  const s = pres.addSlide({ masterName: 'COVER' });
  T(s, '考量 Contact 預約與節點 Buffer 限制之\nDTN 逐包最早抵達路由與排程', { x: 0.8, y: 1.6, w: 11.7, h: 1.8, fontSize: 40, bold: true, align: 'center', valign: 'middle' });
  T(s, '演算法設計說明', { x: 0.8, y: 3.6, w: 11.7, h: 0.6, fontSize: 28, align: 'center' });
  T(s, '報告人：况旻諭　　指導教授：李詩偉 教授', { x: 0.8, y: 4.7, w: 11.7, h: 0.5, fontSize: 22, align: 'center' });
  T(s, '2026 年 12 月 16 日　　v1.7', { x: 0.8, y: 5.3, w: 11.7, h: 0.5, fontSize: 22, align: 'center', color: C.GREY });
  s.addNotes(N[0]);
}

// 2 問題
{
  const s = pg(1, '問題：一包一包排，每包找最早送到的路');
  const P = { S: [2.0, 2.6], A: [6.65, 2.6], H: [11.3, 2.6] };
  edge(s, P.S, P.A, '幾點出發？', { fs: 20, w: 2.6 }); edge(s, P.A, P.H, '幾點出發？', { fs: 20, w: 2.6 });
  node(s, '來源', ...P.S, { fontSize: 18 }); node(s, '中繼', ...P.A, { fontSize: 18 }); node(s, 'H', ...P.H, { fill: { color: C.GREEN2 } });
  G(s, 'H：hot spot（目的地）', 3.15, { x: 9.8, w: 3.0, color: C.GREEN });
  F(s, '每一包決定：路徑 c_1, …, c_k ＋ 出發時間 s_1, …, s_k', 4.1, { fontSize: 24 });
  F(s, '目標：min A（抵達時間）', 4.9);
  G(s, '排好的包 → 變成後面封包的背景', 5.8, { fontSize: 18 });
}

// 3 符號
{
  const s = pg(2, '問題定義與符號');
  tbl(s, [['符號', '意思'],
    ['u_c、v_c', 'contact c 的起點、終點'],
    ['a_c、b_c', 'contact c 開始、結束的時間'],
    ['r_c、d_c', 'contact c 的傳輸速率、傳播延遲'],
    ['F_c', 'contact c 已被預約的時段'],
    ['O_n(t)', '節點 n 在時間 t 被其他封包佔用的量'],
    ['src、g', '封包的來源節點、產生時間'],
    ['S、T', '封包大小、截止時間'],
    ['H', 'hot spot（目的地）集合，buffer 不限'],
    ['M', '每個節點的 buffer 上限'],
    ['c_i、s_i', '第 i 跳用的 contact、出發時間'],
    ['τ_i', '第 i 跳送完整包的時間（S ÷ 該跳速率）'],
    ['A', '抵達時間']],
    { x: 0.5, y: 1.15, w: 7.6, colW: [1.8, 5.8], fs: 15, rowH: 0.36, alignCol: ['center', 'left'] });
  T(s, '目標', { x: 8.2, y: 2.85, w: 4.8, h: 0.5, fontSize: 22, color: C.GREY, align: 'center' });
  T(s, 'min A ＝ s_k ＋ τ_k ＋ d_k', { x: 8.2, y: 3.4, w: 4.8, h: 0.7, fontSize: 24, bold: true, align: 'center', valign: 'middle' });
}

// 4 限制
{
  const s = pg(3, '問題的 5 個限制條件');
  dbox(s, '前一個節點', 0.8, 1.45, 2.4, 0.6, { fontSize: 19 });
  dbox(s, '中繼節點 n', 5.45, 1.45, 2.4, 0.6, { fontSize: 19, fill: { color: C.BLUE3 } });
  dbox(s, '下一個節點', 10.1, 1.45, 2.4, 0.6, { fontSize: 19 });
  arrow(s, 3.2, 1.75, 5.45, 1.75); arrow(s, 7.85, 1.75, 10.1, 1.75);
  T(s, '第 i 跳：c_i', { x: 3.2, y: 1.2, w: 2.25, h: 0.35, fontSize: 17, align: 'center', color: C.BLUE });
  T(s, '第 i+1 跳：c_{i+1}', { x: 7.85, y: 1.2, w: 2.25, h: 0.35, fontSize: 17, align: 'center', color: C.BLUE });
  G(s, 'a_i、b_i：c_i 開始、結束時間　d_i：傳播延遲　F_i：已預約時段　τ_i ＝ S / r_i', 2.3);
  [['contact 時窗', 'a_i ≤ s_i，s_i ＋ τ_i ≤ b_i'],
   ['避開預約', '[s_i, s_i ＋ τ_i) 與 F_i 不重疊'],
   ['前後跳銜接', 's_{i+1} ≥ s_i ＋ d_i ＋ Δ_i'],
   ['buffer', 'O_n(t) ＋ q_n(t) ≤ M　（n ∉ H）'],
   ['截止、無迴圈', 'A ＝ s_k ＋ τ_k ＋ d_k ≤ T']].forEach((r, i) => {
    const y = 2.9 + i * 0.62;
    T(s, '①②③④⑤'[i] + ' ' + r[0], { x: 1.3, y, w: 2.8, h: 0.55, fontSize: 19, color: C.GREY, valign: 'middle' });
    T(s, r[1], { x: 4.2, y, w: 8.0, h: 0.55, fontSize: 24, bold: true, valign: 'middle' });
  });
  G(s, 'Δ_i：r_i < r_{i+1} 時 ＝ τ_i − τ_{i+1}，其他 ＝ 0　　q_n(t)：這一包在節點 n 的量', 6.25);
}

// 5 導航
{
  const s = pg(4, '設計想法：像導航，每次先處理最早能到的');
  dbox(s, '取出最早能到的', 1.0, 1.8, 3.2, 1.0, { line: { color: C.BLUE, width: 2 } });
  dbox(s, '往下一跳延伸', 5.05, 1.8, 3.2, 1.0);
  dbox(s, '新的放回清單', 9.1, 1.8, 3.2, 1.0);
  arrow(s, 4.2, 2.3, 5.05, 2.3); arrow(s, 8.25, 2.3, 9.1, 2.3);
  line(s, 10.7, 2.8, 10.7, 3.4, { color: C.INK, width: 1.5 }); line(s, 10.7, 3.4, 2.6, 3.4, { color: C.INK, width: 1.5 }); arrow(s, 2.6, 3.4, 2.6, 2.8);
  F(s, '每多走一跳，時間只會變晚', 4.4);
  F(s, '→ 第一個到 hot spot 的就是最早', 5.2, { fontSize: 24 });
}

// 6 label
{
  const s = pg(5, 'label 是什麼？為什麼記「一段時間」');
  F(s, 'label ＝（c, [lo, hi], 前一個 label）', 1.15, { fontSize: 24 });
  G(s, '[lo, hi]：可出發時間　排序：最早抵達 lo ＋ τ ＋ d', 1.75);
  const Gt = gantt(s, { x: 0.5, y: 2.3, lw: 3.2, w: 8.8, rh: 0.62, t0: 0, t1: 20, ticks: [0, 1, 5, 6, 8, 10, 15, 20],
    rows: [{ name: 'B 的背景' }, { name: 'B→C 開放', win: [10, 20] }, { name: 'A 在 0 秒出發：B 收' }, { name: 'A 在 9 秒出發：B 收' }] });
  gbar(s, Gt, 0, 5, 8, C.GREY, '8');
  gbar(s, Gt, 2, 1, 6, C.RED, '收 5');
  rect(s, Gt.X(6), Gt.RY(2) + Gt.rh * 0.38, Gt.X(10) - Gt.X(6), Gt.rh * 0.24, C.PINK, { lineColor: C.RED, dash: 'dash' });
  gbar(s, Gt, 3, 10, 15, C.GREEN, '邊收邊送');
  T(s, '13 > 10　✗', { x: Gt.X(10) + 0.15, y: Gt.RY(2) + 0.1, w: 2.4, h: 0.42, fontSize: 18, bold: true, color: C.RED });
  T(s, '✓', { x: Gt.X(15) + 0.15, y: Gt.RY(3) + 0.1, w: 1, h: 0.42, fontSize: 18, bold: true, color: C.GREEN });
  G(s, '例：A → B → C，S ＝ 5，速率 1，d ＝ 1，M ＝ 10', 5.55);
  F(s, '早出發不一定好 → label 記一段時間', 6.1, { fontSize: 24 });
}

// 7 五步驟
{
  const s = pg(6, '演算法 5 步驟總覽');
  [['1', '來源', '列出 contact → 算能送的時間 → 檢查來源 buffer → 建立 label'],
   ['2', '挑 label', '挑最早抵達的 label；到 hot spot 就跳到第 4 步'],
   ['3', '中繼節點', '列出 contact → 算能送的時間 → 檢查 buffer → 建立 label（去重）→ 回第 2 步'],
   ['4', '回推', '由後往前算每跳出發時間；路徑重複經過節點 → DSSR 重搜'],
   ['5', '預約與更新', '寫入預約時段 F_c；佔用加進背景曲線 O_n(t)']].forEach((r, i) => {
    const y = 1.45 + i * 1.0;
    dbox(s, r[0], 0.6, y, 0.7, 0.75, { fontSize: 24, bold: true, fill: { color: C.BLUE3 }, line: { color: C.BLUE, width: 1.5 } });
    dbox(s, r[1], 1.45, y, 2.1, 0.75, { fontSize: 21, bold: true });
    T(s, r[2], { x: 3.75, y, w: 9.1, h: 0.75, fontSize: 20, valign: 'middle' });
  });
}

// 8 算能送的時間
{
  const s = pg(7, '延伸一跳：先算「什麼時候能送」');
  tag(s, '第 1、3 步');
  [['s ≥ lo_1 ＋ d_1 ＋ Δ', '接得上前一跳'], ['a ≤ s，s ＋ τ ≤ b', 'contact 開著、送得完'], ['s ＋ τ ＋ d ≤ T', '截止前到'], ['s ∉ (x − τ, y)', '避開預約 [x, y)']].forEach((r, i) => {
    const y = 1.2 + i * 0.6;
    T(s, r[0], { x: 2.0, y, w: 6.0, h: 0.55, fontSize: 24, bold: true, valign: 'middle' });
    T(s, r[1], { x: 8.2, y, w: 4.5, h: 0.55, fontSize: 19, color: C.GREY, valign: 'middle' });
  });
  G(s, '例：來源 → A → H，A → H 開 [2, 20]，預約 [11, 13)，τ ＝ 4，lo_1 ＝ 0，d_1 ＝ 1', 3.75);
  const X = numline(s, { x: 1.2, y: 5.25, w: 10.5, t0: 0, t1: 20, ticks: [0, 2, 7, 13, 16, 20], label: '出發時間 s' });
  seg(s, X, 2, 7, 5.25, C.BLUE, { h: 0.3 }); seg(s, X, 13, 16, 5.25, C.BLUE, { h: 0.3 });
  line(s, X(7), 4.75, X(13), 4.75, { color: C.RED, width: 3 });
  T(s, '撞預約', { x: X(10) - 1, y: 4.32, w: 2, h: 0.36, fontSize: 17, color: C.RED, align: 'center' });
  T(s, '20 − τ ＝ 16', { x: X(16) - 0.3, y: 4.32, w: 2.2, h: 0.36, fontSize: 16, color: C.GREY });
  F(s, '[2, 7] ∪ [13, 16]', 6.1, { color: C.BLUE });
}

// 9 分流
{
  const s = pg(8, 'buffer 判定總覽：先分流');
  tag(s, '第 1、3 步');
  dbox(s, '這一跳從哪裡出發？', 4.65, 1.3, 4.0, 0.7, { bold: true });
  dbox(s, '來源\n→ 只算 s_max', 1.5, 2.45, 3.6, 1.0, { fill: { color: C.ORANGE2 } });
  dbox(s, '中繼節點\n→ 比較 s 和 σ', 8.2, 2.45, 3.6, 1.0, { fill: { color: C.BLUE3 } });
  arrow(s, 5.2, 2.0, 3.3, 2.45); arrow(s, 8.1, 2.0, 10.0, 2.45);
  dbox(s, 's ≤ σ：收到就轉送\n→ Q_max、三角形', 6.6, 3.9, 3.0, 1.0, { fontSize: 18 });
  dbox(s, 's > σ：要等待\n→ 只算 s_max', 9.9, 3.9, 3.0, 1.0, { fontSize: 18 });
  arrow(s, 9.3, 3.45, 8.1, 3.9); arrow(s, 10.7, 3.45, 11.4, 3.9);
  T(s, 'σ ＝ hi_1 ＋ d_1 ＋ Δ', { x: 0.8, y: 4.05, w: 5.4, h: 0.6, fontSize: 26, bold: true, align: 'center', valign: 'middle' });
  T(s, 'hi_1：前一跳最晚出發　d_1：前一跳傳播延遲', { x: 0.8, y: 4.65, w: 5.4, h: 0.4, fontSize: 16, color: C.GREY, align: 'center' });
  G(s, '終點是 hot spot：buffer 不限，不檢查', 5.55);
  F(s, '剩下的出發時間 → 建立 label', 6.05, { fontSize: 24 });
}

// 10 Q_max
{
  const s = pg(9, '收到就轉送：Q_max 分兩種情況');
  tag(s, '第 3 步');
  G(s, 'Q_max：這一包在中繼節點最多暫存多少　τ_1 ＝ S / r_1　τ_2 ＝ S / r_2', 1.3, { fontSize: 18 });
  F(s, '進來比較快（r_1 > r_2）：Q_max ＝ S − r_2 · τ_1', 2.2, { fontSize: 28 });
  F(s, '出去比較快（r_1 < r_2）：Q_max ＝ r_1 · Δ，Δ ＝ τ_1 − τ_2', 3.2, { fontSize: 28 });
  F(s, '一樣快（r_1 ＝ r_2）：Q_max ＝ 0', 4.2, { fontSize: 28 });
  G(s, '例：S ＝ 4、r_1 ＝ 2、r_2 ＝ 1 → Q_max ＝ 4 − 1 × 2 ＝ 2', 5.5, { fontSize: 20 });
}

// 11 三角形
{
  const s = pg(10, '三角形：這一包的量隨時間怎麼變');
  tag(s, '第 3 步');
  const tri = (x0, title, pts, labs, col, fill) => {
    T(s, title, { x: x0, y: 1.2, w: 5.8, h: 0.4, fontSize: 19, bold: true, color: col });
    const A = axes(s, { x: x0 + 0.3, y: 1.85, w: 5.0, h: 1.6, t0: 0, t1: 10, v1: 3, ticks: [] });
    area(s, A, pts, fill, { lineColor: col }); pl(s, A, pts.concat([pts[0]]), { color: col, width: 2.5 });
    labs.forEach((lb, i) => T(s, lb, { x: A.X(pts[i][0]) - 0.9, y: (i === 1 ? A.Y(pts[i][1]) - 0.38 : A.Y(0) + 0.08), w: 1.8, h: 0.32, fontSize: 14, align: 'center' }));
  };
  tri(0.5, '進來比較快', [[2, 0], [4.5, 2.4], [8, 0]], ['(s, 0)', '(s＋τ_1, Q_max)', '(s＋τ_2, 0)'], C.GREEN, C.GREEN2);
  tri(6.9, '出去比較快', [[2, 0], [5.5, 2.4], [8, 0]], ['(s−Δ, 0)', '(s, Q_max)', '(s＋τ_2, 0)'], C.ORANGE, C.ORANGE2);
  F(s, 's 改變 → 三角形整個平移', 4.05, { fontSize: 22 });
  F(s, 'Z ＝ { t : O_n(t) > M − Q_max }', 4.85, { fontSize: 28 });
  G(s, 'Z：危險時段（背景太高的時段）', 5.45);
  F(s, '刪掉：① 頂點落入 Z　② 背景轉折點被蓋住且相加 > M', 6.0, { fontSize: 21, bold: false });
}

// 12 s_max
{
  const s = pg(11, '要等待與來源：只算一個最晚出發時間');
  tag(s, '第 1、3 步');
  const panel = (x0, sStart, title, col) => {
    T(s, title, { x: x0, y: 1.2, w: 6.0, h: 0.45, fontSize: 21, bold: true, color: col });
    const A = axes(s, { x: x0 + 0.5, y: 2.05, w: 5.0, h: 2.5, t0: 0, t1: 10, v1: 13, ticks: [0, 6, 7, 10], vticks: [0, 4, 8, 10], ylabel: '節點裡的量', xlabel: '時間（秒）' });
    area(s, A, [[7, 0], [7, 8], [10, 8], [10, 0]], C.LIGHT, { lineColor: C.GREY });
    T(s, '別人 8', { x: A.X(8.5) - 0.6, y: A.Y(4) - 0.17, w: 1.2, h: 0.34, fontSize: 15, align: 'center', color: C.GREY });
    const end = sStart + 2, h7 = 4 - 2 * Math.max(0, 7 - sStart);
    area(s, A, sStart < 7 ? [[0, 0], [0, 4], [sStart, 4], [7, h7], [7, 0]] : [[0, 0], [0, 4], [7, 4], [7, 0]], C.BLUE3, { lineColor: C.BLUE });
    area(s, A, [[7, 8], [7, 8 + h7], [end, 8]], col === C.RED ? C.PINK : C.GREEN2, { lineColor: col });
    T(s, '這一包 4', { x: A.X(3) - 0.7, y: A.Y(2) - 0.17, w: 1.4, h: 0.34, fontSize: 15, align: 'center', color: C.BLUE });
    hline(s, A, 10, {}, 'M ＝ 10');
  };
  panel(0.4, 6, '6 秒開始送：2 ＋ 8 ＝ 10　✓', C.GREEN);
  panel(6.9, 7, '7 秒開始送：4 ＋ 8 ＝ 12　✗', C.RED);
  F(s, 's_max ＝ 7 − (12 − 10) ÷ 2 ＝ 6', 5.35, { fontSize: 28 });
  G(s, '越晚送，整包佔越久 → 只有一個上限　（中繼 s > σ 時同理）', 6.1, { fontSize: 18 });
}

// 13 完整例子
{
  const s = pg(12, '完整例子：中繼節點 A 往 H');
  tag(s, '第 3 步');
  G(s, 'S ＝ 4、r_1 ＝ 2、r_2 ＝ 1、M ＝ 10；A 背景 [8, 11] 為 9；hi_1 ＝ 6、d_1 ＝ 1 → σ ＝ 7', 1.2);
  const X = numline(s, { x: 1.2, y: 3.0, w: 10.5, t0: 0, t1: 17, ticks: [0, 2, 5, 7, 10, 13, 16], label: '出發時間 s' });
  seg(s, X, 2, 5, 3.0, C.BLUE, { h: 0.3 });
  rect(s, X(5), 2.85, X(7) - X(5), 0.3, C.PINK, { lineColor: C.RED });
  rect(s, X(13), 2.85, X(16) - X(13), 0.3, C.PINK, { lineColor: C.RED });
  line(s, X(5), 2.35, X(10), 2.35, { color: C.RED, width: 3 });
  line(s, X(7), 1.75, X(7), 3.25, { color: C.GREY, width: 1.25, dashType: 'dash' });
  T(s, '刪 (5, 10)', { x: X(8.5) - 1, y: 1.95, w: 2, h: 0.34, fontSize: 16, color: C.RED, align: 'center' });
  T(s, '刪', { x: X(14.5) - 0.5, y: 2.45, w: 1, h: 0.34, fontSize: 16, color: C.RED, align: 'center' });
  T(s, 'σ', { x: X(7) - 0.3, y: 1.7, w: 0.6, h: 0.3, fontSize: 16, align: 'center', color: C.GREY });
  F(s, '[2, 7]：Q_max ＝ 2，Z ＝ [8, 11] → 刪 (5, 10) → [2, 5]', 4.05, { fontSize: 22 });
  F(s, '[13, 16]：s_max ＝ 9 − (13 − 10) ÷ 1 ＝ 6 < 13 → 全刪', 4.75, { fontSize: 22 });
  F(s, 'label [2, 5]，A ＝ 2 ＋ 4 ＋ 1 ＝ 7', 5.75, { fontSize: 28, color: C.BLUE });
}

// 14 去重
{
  const s = pg(13, 'label 去重：放進清單前，刪掉重複的時間');
  tag(s, '第 3 步');
  F(s, '同 contact、同出發時間、V_{舊} ⊆ V_{新} → 刪新 label 重疊的時間', 1.25, { fontSize: 23 });
  G(s, 'V：路徑已經過、且屬於 θ 的節點　θ：DSSR 標記不可重複的節點', 1.85);
  const X = numline(s, { x: 2.2, y: 4.1, w: 9.5, t0: 0, t1: 12, ticks: [0, 2, 4, 6, 9, 12], label: '出發時間' });
  T(s, '舊 label', { x: 0.4, y: 2.55, w: 1.7, h: 0.35, fontSize: 18, align: 'right' });
  T(s, '新 label', { x: 0.4, y: 3.2, w: 1.7, h: 0.35, fontSize: 18, align: 'right' });
  rect(s, X(2), 2.57, X(6) - X(2), 0.3, C.BLUE);
  rect(s, X(4), 3.22, X(6) - X(4), 0.3, C.PINK, { lineColor: C.RED, dash: 'dash' });
  rect(s, X(6), 3.22, X(9) - X(6), 0.3, C.ORANGE);
  T(s, '刪', { x: X(5) - 0.3, y: 3.55, w: 0.6, h: 0.3, fontSize: 15, color: C.RED, align: 'center' });
  T(s, '留下', { x: X(7.5) - 0.5, y: 3.55, w: 1, h: 0.3, fontSize: 15, color: C.ORANGE, align: 'center' });
  F(s, '不用「早到就贏」：0 秒出發 ✗、9 秒出發 ✓（第 6 頁）', 5.3, { fontSize: 22, color: C.RED });
}

// 15 DSSR
{
  const s = pg(14, 'DSSR：路徑重複經過節點時怎麼辦');
  tag(s, '第 4 步');
  tbl(s, [['', '規則', '找到的路', '檢查'],
    ['第 1 輪', '允許重複', '來源 → A → B → A → H', 'A 兩次 → θ ＝ {A}'],
    ['第 2 輪', 'A 不可重複', '來源 → A → B → H', '沒重複 → 答案']],
    { x: 0.6, y: 1.3, w: 12.1, colW: [1.5, 2.6, 4.6, 3.4], fs: 20, rowH: 0.55, hl: [2] });
  F(s, 'd ≥ d_min > 0 → 每輪一定會停', 3.6, { fontSize: 26 });
  F(s, 'θ 每輪多一個節點 → 最多 |N| ＋ 1 輪', 4.4, { fontSize: 26 });
  G(s, 'θ：不可重複經過的節點集合　|N|：節點數　d_min：傳播延遲下限', 5.2, { fontSize: 18 });
  G(s, 'Righini & Salani 2008', 5.7);
}

// 16 回推與更新
{
  const s = pg(15, '收尾：由後往前回推時間，再寫入資源');
  tag(s, '第 4、5 步');
  F(s, 's_i ＝ s_{i+1} − d_i − Δ_i　（晚於 hi_i 就取 hi_i）', 1.25, { fontSize: 24 });
  const Gt = gantt(s, { x: 1.0, y: 2.1, lw: 2.6, w: 8.6, rh: 0.7, t0: 0, t1: 8, ticks: [0, 1, 2, 3, 6, 7, 8],
    rows: [{ name: '來源 → A' }, { name: 'A → H' }] });
  gbar(s, Gt, 0, 1, 3, C.BLUE, '1～3');
  gbar(s, Gt, 1, 2, 6, C.GREEN, '2～6');
  line(s, Gt.X(7), 2.1, Gt.X(7), Gt.yb, { color: C.RED, width: 2, dashType: 'dash' });
  T(s, '抵達 7', { x: Gt.X(7) + 0.1, y: 2.15, w: 1.4, h: 0.35, fontSize: 17, bold: true, color: C.RED });
  G(s, 'A → H 在 2 出發 → 來源 2 − 1 − 0 ＝ 1 出發', 3.95, { fontSize: 18 });
  F(s, '寫入：F_i 加 [s_i, s_i ＋ τ_i)　O_n 加 q_n', 4.85, { fontSize: 24 });
  G(s, '寫入前用獨立程式檢查 5 個限制', 5.55, { fontSize: 18 });
}

// 17 待決
{
  const s = pg(16, '想請老師決定的 6 件事');
  items(s, [
    '① 方法可以定案嗎？',
    '② 傳播延遲 d 怎麼設？（Ring Road 原始 d ＝ 0）',
    '③ 要不要實作 FEAP-CB 做比較？',
    '④ 被拒絕的封包怎麼處理？',
    '⑤ 抵達時間相同時怎麼選？',
    '⑥ 請老師審閱證明草稿'], { y: 1.4, gap: 0.8, fs: 24, x: 1.5 });
}

// 備用
{
  const s = pg(17, '備用：12/9 的 r_2 是誰的速率');
  tbl(s, [['上次的寫法', '精確的寫法', '意思'],
    ['rate_in', 'r_1', '這一包「進入」中繼節點那條 contact 的速率'],
    ['rate_out', 'r_2', '這一包「離開」中繼節點那條 contact 的速率'],
    ['T', 'τ_1 ＝ S / r_1', '這一包整包收進來要的時間']],
    { x: 0.8, y: 1.3, w: 11.7, colW: [2.3, 2.6, 6.8], fs: 19, rowH: 0.48, alignCol: ['center', 'center', 'left'] });
  F(s, 'Q_max ＝ S − r_2 · τ_1　（進來比較快）', 3.7, { fontSize: 28 });
  F(s, '別人的佔用 → 背景曲線 O_n(t)，整段時間檢查', 4.6, { fontSize: 24 });
  F(s, 'O_n(t) ＋ q_n(t) ≤ M', 5.4, { fontSize: 28 });
}

pres.writeFile({ fileName: OUT }).then(f => console.log('wrote', f));
