// 1216 開會 v2.15：照 10 個通用步驟逐頁講（2026-12-15 20:16 定稿的步驟與式子）
const L = require('./lib');
const { pres, C, T, line, arrow, rect, tbl, axes, pl, area, hline, numline } = L;
const OUT = process.argv[2] || '/home/claude/m16/1216_Buffer判定與演算法說明_v2.15.pptx';
const pg = (title, notes) => L.page(title, '', notes);
const desc = (s, str) => T(s, str, { x: 0.6, y: 1.15, w: 12.1, h: 0.6, fontSize: 24, bold: true, color: C.BLUE, valign: 'middle' });
// 式子清單：每行一條；以「　」開頭的行縮排、灰色說明
function lines(s, arr, o) {
  o = o || {};
  const x = o.x || 0.9, w = o.w || 11.6, y0 = o.y || 2.05, gap = o.gap || 0.62, fs = o.fs || 22;
  arr.forEach((t, i) => {
    const sub = t.startsWith('　');
    T(s, sub ? t.slice(1) : '・' + t, { x: sub ? x + 0.4 : x, y: y0 + i * gap, w: sub ? w - 0.4 : w, h: gap - 0.04, fontSize: sub ? fs - 4 : fs,
      color: sub ? C.GREY : C.INK, valign: 'middle' });
  });
}

// 1 封面
{
  const s = pres.addSlide({ masterName: 'COVER' });
  T(s, '考量 Contact 預約與節點 Buffer 限制之\nDTN 逐包最早抵達路由與排程', { x: 0.8, y: 1.6, w: 11.7, h: 1.8, fontSize: 40, bold: true, align: 'center', valign: 'middle' });
  T(s, '演算法步驟', { x: 0.8, y: 3.6, w: 11.7, h: 0.6, fontSize: 28, align: 'center' });
  T(s, '報告人：况旻諭　　指導教授：李詩偉 教授', { x: 0.8, y: 4.7, w: 11.7, h: 0.5, fontSize: 22, align: 'center' });
  T(s, '2026 年 12 月 16 日　　v2.15', { x: 0.8, y: 5.3, w: 11.7, h: 0.5, fontSize: 22, align: 'center', color: C.GREY });
  s.addNotes('老師好，今天直接講演算法的步驟。整個演算法一共十步，我先用一頁列出全部，再一步一步講每一步怎麼做、用到哪些式子。');
}

// 2 總覽
{
  const s = pg('演算法 10 個步驟', '這是整個演算法的十個步驟。第一步封包在來源產生。第二步列出目前節點對外的 contact。第三步取每條 contact 能傳送的時間。第四步用 buffer 刪掉會超過上限的時間。第五步剩下的時間建立 label。第六步從清單取 key 最小的 label。第七步如果還沒到 hot spot，就到它抵達的節點，回到第二步。第八步到了 hot spot，由後往前推回每一跳的出發時間。第九步如果路徑重複經過同一節點，用 DSSR 重新搜尋。第十步寫入預約和 buffer 佔用，換下一包。第二到第七步是一個迴圈。');
  const st = ['封包在來源產生，從來源開始找路', '列出目前節點對外的 contact', '每條 contact 取能傳送的時間', '用 buffer 刪掉會超過上限的時間', '剩下的時間建立 label',
    '從清單取 key 最小的 label', '還沒到 hot spot → 回到第 2 步', '到了 hot spot → 由後往前推回出發時間', '路徑重複經過節點 → DSSR 重搜', '寫入預約和 buffer 佔用，換下一包'];
  st.forEach((t, i) => {
    const col = i < 5 ? 0 : 1, row = i % 5;
    const x = col ? 6.9 : 0.6, y = 1.3 + row * 0.95;
    T(s, String(i + 1), { x, y, w: 0.6, h: 0.6, fontSize: 26, bold: true, color: C.BLUE, align: 'center', valign: 'middle' });
    T(s, t, { x: x + 0.7, y, w: 5.3, h: 0.6, fontSize: 21, valign: 'middle', bold: i >= 1 && i <= 6 });
  });
  T(s, '粗體的第 2～7 步是迴圈：每到一個新節點就重複', { x: 0.6, y: 6.2, w: 12.1, h: 0.45, fontSize: 18, color: C.GREY, align: 'center' });
}

// 步驟 1
{
  const s = pg('步驟 1：封包產生', '第一步，封包在來源產生，從來源開始找路。封包有三個基本資料：大小 S、產生時間 g、截止時間 T，必須在 T 之前送到 hot spot。');
  desc(s, '封包在來源產生，從來源開始找路。');
  lines(s, ['封包大小 S', '產生時間 g', '截止時間 T：要在 T 之前送到 hot spot（目的地）'], { fs: 24, gap: 0.75 });
}

// 步驟 2
{
  const s = pg('步驟 2：列出 contact', '第二步，列出目前所在節點對外的 contact。每條 contact 有四個資料：開始時間 a、結束時間 b、速率 r、傳播延遲 d。');
  desc(s, '列出目前節點對外的 contact。');
  lines(s, ['contact c：開始時間 a、結束時間 b', '速率 r', '傳播延遲 d'], { fs: 24, gap: 0.75 });
}

// 步驟 3
{
  const s = pg('步驟 3：取能傳送的時間', '第三步，對每條 contact 取能傳送的時間，也就是出發時間 s 可以落在哪裡。送完整包要 τ 等於 S 除以 r。條件有四個：第一，contact 開著而且送得完，s 不早於開始時間 a，s 加 τ 不晚於結束時間 b。第二，接得上前一跳，s 至少是前一跳最早出發 lo_1，加上前一跳的傳播延遲 d_1，再加上 Δ；Δ 是出去比較快時，要先只收不送的時間，第四步會說明。第三，不撞到別人的預約：如果 contact 在 x 到 y 被預約，s 不能落在 x 減 τ 到 y 之間，因為在這段出發，傳送的時間就會碰到預約。第四，截止前送到，s 加 τ 加 d 不超過 T。');
  desc(s, '每條 contact 取能傳送的時間：開著、送得完、接得上前一跳、不撞預約。');
  lines(s, ['送完要的時間：τ ＝ S ÷ r', '開著、送得完：a ≤ s，s ＋ τ ≤ b', '　s：這一跳的出發時間',
    '接得上前一跳：s ≥ lo_1 ＋ d_1 ＋ Δ', '　lo_1：前一跳最早出發　d_1：前一跳傳播延遲　Δ：見步驟 4-1',
    '不撞到預約 [x, y)：s 不落在 (x − τ, y)', '截止前送到：s ＋ τ ＋ d ≤ T'], { gap: 0.6 });
}

// 步驟 4 總覽
{
  const s = pg('步驟 4：用 buffer 刪掉會超過上限的時間', '第四步，用 buffer 判定，刪掉會讓 buffer 超過上限的出發時間。規則只有一條：任何時刻，別人的佔用 O(t) 加上這一包的量 q(t)，都不能超過上限 M。做法分四小步：先算這一包最多暫存多少；再把一定安全的時段篩掉；其他時段在轉折點加起來檢查；最後，如果封包要在節點等待，只算一個最晚出發時間。');
  desc(s, '任何時刻：別人的佔用 ＋ 這一包的量 ≤ 上限');
  T(s, 'O(t) ＋ q(t) ≤ M', { x: 0.6, y: 1.9, w: 12.1, h: 0.8, fontSize: 36, bold: true, align: 'center', valign: 'middle' });
  T(s, 'O(t)：別人的佔用　q(t)：這一包的量　M：buffer 上限', { x: 0.6, y: 2.7, w: 12.1, h: 0.4, fontSize: 17, color: C.GREY, align: 'center' });
  [['4-1', '算這一包最多暫存多少（Q_max）'], ['4-2', '背景低於「上限 − Q_max」的時段一定安全'], ['4-3', '其他時段：在轉折點加起來檢查'], ['4-4', '要在節點等待：只算一個最晚出發時間']].forEach((r, i) => {
    T(s, r[0], { x: 2.2, y: 3.45 + i * 0.7, w: 1.0, h: 0.6, fontSize: 22, bold: true, color: C.BLUE, valign: 'middle' });
    T(s, r[1], { x: 3.3, y: 3.45 + i * 0.7, w: 8.5, h: 0.6, fontSize: 22, valign: 'middle' });
  });
}

// 4-1
{
  const s = pg('步驟 4-1：算 Q_max', '先比這一包進節點的速率 r_1 和出節點的速率 r_2，算出這一包在節點最多暫存多少，叫 Q_max。τ_1 是整包收進來的時間，τ_2 是整包送出去的時間。進來比較快時，邊收邊送會越積越多，收完那一刻最多：收了 S，送出去 r_2 乘 τ_1，所以 Q_max 等於 S 減 r_2 乘 τ_1。出去比較快時，一開始就送會送到還沒收進來的資料，所以先只收 Δ 秒，Δ 等於 τ_1 減 τ_2，開始送那一刻最多，Q_max 等於 r_1 乘 Δ。一樣快時收多少送多少，Q_max 等於 0。右邊是這一包的量隨時間的變化，是一個三角形。');
  desc(s, '比較進來和出去的速率，算出這一包在節點最多暫存多少。');
  lines(s, ['r_1：進節點的速率　r_2：出節點的速率', '　τ_1 ＝ S ÷ r_1（收完）　τ_2 ＝ S ÷ r_2（送完）', '進來比較快（r_1 > r_2）：', '　Q_max ＝ S − r_2 · τ_1（收完時，扣掉已送出的）',
    '出去比較快（r_1 < r_2）：', '　Q_max ＝ r_1 · Δ，Δ ＝ τ_1 − τ_2（開始送前已收的）', '一樣快（r_1 ＝ r_2）：Q_max ＝ 0'], { w: 6.6, gap: 0.62, fs: 21 });
  const tri = (y0, title, pts, labs, col, fill) => {
    T(s, title, { x: 7.6, y: y0, w: 5.2, h: 0.35, fontSize: 17, bold: true, color: col });
    const A = axes(s, { x: 7.9, y: y0 + 0.5, w: 4.6, h: 1.25, t0: 0, t1: 10, v1: 3, ticks: [] });
    area(s, A, pts, fill, { lineColor: col }); pl(s, A, pts.concat([pts[0]]), { color: col, width: 2.5 });
    labs.forEach((lb, i) => T(s, lb, { x: A.X(pts[i][0]) - 0.9, y: (i === 1 ? A.Y(pts[i][1]) - 0.36 : A.Y(0) + 0.05), w: 1.8, h: 0.3, fontSize: 13, align: 'center' }));
  };
  tri(2.0, '進來比較快', [[2, 0], [4.5, 2.4], [8, 0]], ['開始收', '收完：Q_max', '送完'], C.GREEN, C.GREEN2);
  tri(4.3, '出去比較快', [[2, 0], [5.5, 2.4], [8, 0]], ['開始收', '開始送：Q_max', '送完'], C.ORANGE, C.ORANGE2);
}

// 4-2
{
  const s = pg('步驟 4-2：一定安全的時段先跳過', '這一包最多只有 Q_max，所以令 L 等於 M 減 Q_max。別人的佔用 O(t) 不超過 L 的時段一定安全；超過 L 的叫危險時段，可能不只一段。O(t) 是折線，轉折點依時間排成 t_0 到 t_n。每一小段 t_j 到 t_j+1，如果跨過 L，交點 c_j 等於 t_j 加上這段長度，乘上「L 減 O(t_j)」除以「這段升降多少」。往上跨過，c_j 就是第 k 段危險時段的開始 z_lo^k；往下跨過，就是結束 z_hi^k。全部危險時段合起來叫 D。邊界：一開始就在 L 上面，z_lo^1 取 t_0；到最後還在上面，z_hi^K 取 t_n。圖上 L 等於 16，有兩段：11 到 17，25 到 30。');
  desc(s, '別人的佔用不超過 L ＝ M − Q_max 的時段，一定安全。');
  const fx = (str, y, o) => T(s, str, Object.assign({ x: 0.9, y, w: 6.6, h: 0.45, fontSize: 20, valign: 'middle' }, o));
  fx('L ＝ M − Q_max', 1.95, { bold: true });
  fx('O(t) ≤ L → 安全　　O(t) ＞ L → 危險', 2.45);
  fx('c_j ＝ t_j ＋ (t_{j+1} − t_j) × [L − O(t_j)] ÷ [O(t_{j+1}) − O(t_j)]', 3.05, { fontSize: 17, bold: true });
  fx('O(t_j) ≤ L ＜ O(t_{j+1})　→　z_lo^k ＝ c_j', 3.6);
  fx('O(t_j) ＞ L ≥ O(t_{j+1})　→　z_hi^k ＝ c_j', 4.1);
  fx('D ＝ (z_lo^1, z_hi^1) ∪ … ∪ (z_lo^K, z_hi^K)', 4.7, { bold: true });
  T(s, 't_j：O(t) 第 j 個轉折點　k：第 k 段危險時段　∪：合起來', { x: 0.9, y: 5.3, w: 6.6, h: 0.35, fontSize: 15, color: C.GREY });
  T(s, '邊界：O(t_0) ＞ L → z_lo^1 ＝ t_0；O(t_n) ＞ L → z_hi^K ＝ t_n', { x: 0.9, y: 5.7, w: 6.6, h: 0.35, fontSize: 15, color: C.GREY });
  const A = axes(s, { x: 7.7, y: 2.3, w: 4.4, h: 2.9, t0: 6, t1: 34, v0: 12, v1: 21.5, ticks: [], vticks: [16, 20], xlabel: '時間' });
  [[11, 17], [25, 30]].forEach(z => rect(s, A.X(z[0]), A.Y(21.5), A.X(z[1]) - A.X(z[0]), A.Y(12) - A.Y(21.5), C.PINK));
  const P = [[6, 14], [10, 14], [12, 18], [16, 18], [18, 14], [24, 14], [26, 18], [29, 18], [31, 14], [34, 14]];
  area(s, A, [[6, 12]].concat(P, [[34, 12]]), C.LIGHT, { lineColor: C.GREY });
  pl(s, A, P, { color: C.GREY, width: 2 });
  T(s, 'O(t)', { x: A.X(20) - 0.3, y: A.Y(14) - 0.34, w: 0.8, h: 0.3, fontSize: 14, color: C.GREY, bold: true });
  hline(s, A, 20, {}, 'M'); hline(s, A, 16, { dashType: 'dash', width: 1.25 }, 'L');
  const dot = (t, v, col) => s.addShape(pres.shapes.OVAL, { x: A.X(t) - 0.07, y: A.Y(v) - 0.07, w: 0.14, h: 0.14, fill: { color: col }, line: { color: col } });
  dot(10, 14, C.BLUE); dot(12, 18, C.BLUE); [11, 17, 25, 30].forEach(t => dot(t, 16, C.RED));
  T(s, 't_j', { x: A.X(10) - 0.45, y: A.Y(12) + 0.05, w: 0.45, h: 0.28, fontSize: 14, bold: true, color: C.BLUE, align: 'right' });
  T(s, 't_{j+1}', { x: A.X(12) - 0.02, y: A.Y(12) + 0.05, w: 0.6, h: 0.28, fontSize: 14, bold: true, color: C.BLUE });
  line(s, A.X(10), A.Y(14), A.X(10), A.Y(12), { color: C.BLUE, width: 1, dashType: 'dash' });
  line(s, A.X(12), A.Y(18), A.X(12), A.Y(12), { color: C.BLUE, width: 1, dashType: 'dash' });
  T(s, 'c_j', { x: A.X(11) - 0.62, y: A.Y(16) - 0.3, w: 0.4, h: 0.26, fontSize: 13, bold: true, color: C.RED, align: 'right' });
  [['z_lo^1', 11], ['z_hi^1', 17], ['z_lo^2', 25], ['z_hi^2', 30]].forEach(r => T(s, r[0], { x: A.X(r[1]) - 0.3, y: A.Y(21.5) - 0.32, w: 0.6, h: 0.28, fontSize: 14, bold: true, color: C.RED, align: 'center' }));
  T(s, '例：L ＝ 20 − 4 ＝ 16 → D ＝ (11, 17) ∪ (25, 30)', { x: 7.4, y: 5.9, w: 5.6, h: 0.35, fontSize: 14, color: C.GREY });
}

// 4-3（1/3）頂點
{
  const s = pg('步驟 4-3（1/4）：頂點落在危險時段', '4-3 分四頁。第一頁看頂點。這一包最多的那一刻叫頂點，時間是出發時間 s 加 u_P；u_P 是頂點離出發時間多遠，進來比較快時是 τ_1，出去比較快時是 0。頂點那一刻這一包有 Q_max，如果這時落在危險時段，別人的佔用已經超過 M 減 Q_max，加起來一定超過 M。所以第 k 段危險時段的條件是 z_lo^k 小於 s 加 u_P 小於 z_hi^k，移項就是 z_lo^k 減 u_P 小於 s 小於 z_hi^k 減 u_P，這段出發時間不能用；有幾段危險時段就得到幾段。圖上 s 等於 10，頂點在第 14 秒，18 加 4 等於 22，超過 20。');
  desc(s, '頂點落在危險時段，一定超過上限。');
  lines(s, ['頂點時刻 ＝ s ＋ u_P', '　u_P：頂點離 s 多遠', '　進來比較快 ＝ τ_1；出去比較快 ＝ 0', '超過的條件：z_lo^k ＜ s ＋ u_P ＜ z_hi^k', '不能用：z_lo^k − u_P ＜ s ＜ z_hi^k − u_P', '　每段危險時段 k 各得一段'], { w: 6.7, fs: 22, gap: 0.7, y: 2.0 });
  const A = axes(s, { x: 7.7, y: 2.3, w: 4.2, h: 2.9, t0: 6, t1: 20, v0: 12, v1: 23, ticks: [], vticks: [20], xlabel: '時間' });
  rect(s, A.X(11), A.Y(23), A.X(17) - A.X(11), A.Y(12) - A.Y(23), C.PINK);
  area(s, A, [[6, 12], [6, 14], [10, 14], [12, 18], [16, 18], [18, 14], [20, 14], [20, 12]], C.LIGHT, { lineColor: C.GREY });
  area(s, A, [[10, 14], [12, 20], [14, 22], [16, 20], [18, 14], [16, 18], [12, 18]], C.GREEN2, { lineColor: C.GREEN });
  hline(s, A, 20, {}, 'M');
  s.addShape(pres.shapes.OVAL, { x: A.X(14) - 0.08, y: A.Y(22) - 0.08, w: 0.16, h: 0.16, fill: { color: C.RED }, line: { color: C.RED } });
  T(s, '頂點 ＞ M', { x: A.X(14) + 0.1, y: A.Y(22.6) - 0.1, w: 1.2, h: 0.28, fontSize: 13, bold: true, color: C.RED });
  T(s, 'z_lo^k', { x: A.X(11) - 0.3, y: A.Y(23) - 0.32, w: 0.6, h: 0.28, fontSize: 14, bold: true, color: C.RED, align: 'center' });
  T(s, 'z_hi^k', { x: A.X(17) - 0.3, y: A.Y(23) - 0.32, w: 0.6, h: 0.28, fontSize: 14, bold: true, color: C.RED, align: 'center' });
  [[10, 's'], [14, 's＋u_P']].forEach(([t, lab]) => {
    line(s, A.X(t), A.Y(12), A.X(t), A.Y(12) + 0.07, { color: C.INK, width: 1 });
    T(s, lab, { x: A.X(t) - 0.5, y: A.Y(12) + 0.08, w: 1.0, h: 0.28, fontSize: 13, align: 'center', color: C.GREEN, bold: true });
  });
  T(s, '綠色：這一包疊在別人上面', { x: 7.4, y: 5.9, w: 5.6, h: 0.35, fontSize: 14, color: C.GREY });
}

// 4-3（2/3）轉折點
{
  const s = pg('步驟 4-3（2/4）：危險時段裡的背景轉折點', '第二頁看危險時段裡別人的轉折點 x。那一刻剩下的空間 h 等於 M 減 O(x)。這一包在 x 那一刻的量 q(x) 如果比 h 多，就超過。q(x) 不是 Q_max，是那一刻實際的量。這一包的三角形從 s 加 u_L 開始收，到 s 加 u_R 送完；u_L、u_R 是開始收、送完離出發時間多遠。三角形高過 h 的那段時間，左端是 s 加 u_L 再往右 h 除以 Q_max 乘上升段長度，右端是 s 加 u_R 再往左 h 除以 Q_max 乘下降段長度；x 落在這段裡就超過，移項就得到不能用的出發時間。圖上 s 等於 7，頂點沒有超過，可是 x 等於 12 那一刻，別人 18，只剩 h 等於 2，這一包有 3，超過了。');
  desc(s, '危險時段裡的轉折點 x：剩下的空間不夠放，就超過上限。');
  lines(s, ['剩下的空間：h ＝ M − O(x)', '超過的條件：q(x) ＞ h', '　q(x)：這一包在 x 那一刻的量（不是 Q_max）', '不能用：'], { w: 6.9, fs: 22, gap: 0.68, y: 2.0 });
  T(s, 'x − u_R ＋ (h ÷ Q_max)(u_R − u_P)', { x: 1.3, y: 4.7, w: 6.0, h: 0.45, fontSize: 18, bold: true, valign: 'middle' });
  T(s, '＜ s ＜ x − u_L − (h ÷ Q_max)(u_P − u_L)', { x: 1.6, y: 5.15, w: 6.0, h: 0.45, fontSize: 18, bold: true, valign: 'middle' });
  T(s, 'u_L、u_R：開始收、送完離 s 多遠', { x: 1.3, y: 5.7, w: 6.0, h: 0.4, fontSize: 16, color: C.GREY });
  const A = axes(s, { x: 7.7, y: 2.3, w: 4.2, h: 2.9, t0: 6, t1: 20, v0: 12, v1: 23, ticks: [], vticks: [20], xlabel: '時間' });
  rect(s, A.X(11), A.Y(23), A.X(17) - A.X(11), A.Y(12) - A.Y(23), C.PINK);
  area(s, A, [[6, 12], [6, 14], [10, 14], [12, 18], [16, 18], [18, 14], [20, 14], [20, 12]], C.LIGHT, { lineColor: C.GREY });
  area(s, A, [[7, 14], [10, 17], [11, 20], [12, 21], [15, 18], [12, 18], [11, 16], [10, 14]], C.GREEN2, { lineColor: C.GREEN });
  hline(s, A, 20, {}, 'M');
  line(s, A.X(12), A.Y(12), A.X(12), A.Y(23), { color: C.GREY, width: 1, dashType: 'dash' });
  T(s, 'x', { x: A.X(12) - 0.2, y: A.Y(23) - 0.32, w: 0.4, h: 0.28, fontSize: 15, bold: true, align: 'center' });
  arrow(s, A.X(12) + 0.12, A.Y(18), A.X(12) + 0.12, A.Y(20), { color: C.RED, width: 1.5, beginArrowType: 'triangle' });
  T(s, 'h', { x: A.X(12) + 0.18, y: A.Y(19) - 0.15, w: 0.3, h: 0.3, fontSize: 15, bold: true, color: C.RED });
  arrow(s, A.X(12) - 0.12, A.Y(18), A.X(12) - 0.12, A.Y(21), { color: C.GREEN, width: 1.5, beginArrowType: 'triangle' });
  T(s, 'q(x)', { x: A.X(12) - 0.85, y: A.Y(19.5) - 0.15, w: 0.7, h: 0.3, fontSize: 14, bold: true, color: C.GREEN, align: 'right' });
  T(s, 'O(x)', { x: A.X(13.6) - 0.3, y: A.Y(18) + 0.03, w: 0.7, h: 0.28, fontSize: 13, color: C.GREY });
  T(s, 'q(x) ＞ h → 超過', { x: 7.4, y: 5.9, w: 5.6, h: 0.35, fontSize: 15, bold: true, color: C.RED });
}

// 4-3（3/4）合併
{
  const s = pg('步驟 4-3（3/4）：把不能用的段合併', '第三頁講怎麼合併。前兩頁，頂點算出一段不能用的出發時間，危險時段裡每個轉折點也各算出一段。每一段寫成開始和結尾。合併的做法跟排行程一樣：第一，照開始時間排好。第二，拿下一段的開始跟目前的結尾比，開始比結尾早，代表兩段重疊，就接起來，結尾取比較晚的那個。第三，如果沒有重疊，就另起一段。看例子：三段排好是 6 到 10、7 到 13、10 到 14。6 到 10 跟 7 到 13：7 比 10 早，重疊，接成 6 到 13。再跟 10 到 14：10 比 13 早，重疊，接成 6 到 14。所以合併完只剩一段，6 到 14。');
  desc(s, '每個檢查點各得一段（開始, 結尾），重疊的接起來。');
  lines(s, ['① 照開始時間排好', '② 下一段的開始 ＜ 目前的結尾', '　→ 重疊：接起來，結尾取比較晚的', '③ 沒有重疊 → 另起一段'], { w: 6.0, fs: 22, gap: 0.75, y: 2.0 });
  T(s, '例：排好 (6, 10)、(7, 13)、(10, 14)', { x: 0.9, y: 5.2, w: 6.2, h: 0.4, fontSize: 18, bold: true });
  T(s, '(6, 10) ＋ (7, 13)：7 ＜ 10 → (6, 13)', { x: 1.2, y: 5.65, w: 6.0, h: 0.4, fontSize: 18 });
  T(s, '(6, 13) ＋ (10, 14)：10 ＜ 13 → (6, 14)', { x: 1.2, y: 6.1, w: 6.0, h: 0.4, fontSize: 18 });
  const X = numline(s, { x: 7.5, y: 5.6, w: 5.0, t0: 0, t1: 20, ticks: [0, 6, 10, 14, 20], label: '出發時間 s' });
  const bar = (a, b, y, col, lab, lc) => { rect(s, X(a), y, X(b) - X(a), 0.24, col); T(s, lab, { x: X(b) + 0.1, y: y - 0.05, w: 2.6, h: 0.32, fontSize: 14, color: lc || C.GREY }); };
  T(s, '排好', { x: 7.4, y: 1.85, w: 2.0, h: 0.3, fontSize: 15, bold: true, color: C.GREY });
  bar(6, 10, 2.25, C.ORANGE, 'x ＝ 12：(6, 10)');
  bar(7, 13, 2.7, C.BLUE, '頂點：(7, 13)');
  bar(10, 14, 3.15, C.ORANGE, 'x ＝ 16：(10, 14)');
  T(s, '接起來', { x: 7.4, y: 3.65, w: 2.0, h: 0.3, fontSize: 15, bold: true, color: C.GREY });
  bar(6, 13, 4.05, C.PINK, '(6, 13)');
  bar(6, 14, 4.5, C.RED, '(6, 14)', C.RED);
  [6, 14].forEach(t => line(s, X(t), 2.2, X(t), 5.55, { color: C.EDGE, width: 0.75, dashType: 'dash' }));
}

// 4-3（4/4）刪除
{
  const s = pg('步驟 4-3（4/4）：從候選時間刪掉', '第四頁講怎麼刪。步驟 3 已經留下一段候選的出發時間。把合併好的每一段不能用的時間，從候選裡扣掉：在它開始之前的留下，在它結尾之後的留下。端點本身留著，因為在端點那一刻，加起來剛好等於上限 M，沒有超過，可以用。扣完以後候選可能斷成好幾段，每一段到步驟 5 各建一個 label。如果全部被扣光，這條 contact 就不能用，不建 label。例子：假設步驟 3 留下 2 到 18，扣掉 6 到 14，剩下 2 到 6 和 14 到 18。');
  desc(s, '步驟 3 的候選出發時間，扣掉合併好的段，剩下的才能用。');
  lines(s, ['每一段不能用的 (開始, 結尾)：', '　開始之前的留下、結尾之後的留下', '端點留著：那一刻剛好等於 M，沒超過', '剩下斷成幾段 → 每段各建一個 label', '全部扣光 → 這條 contact 不能用'], { w: 6.0, fs: 22, gap: 0.75, y: 2.0 });
  T(s, '例：[2, 18] 扣掉 (6, 14) → 剩 [2, 6] 和 [14, 18]', { x: 0.9, y: 5.85, w: 6.4, h: 0.4, fontSize: 18, bold: true });
  const X = numline(s, { x: 7.5, y: 5.6, w: 5.0, t0: 0, t1: 20, ticks: [0, 2, 6, 14, 18, 20], label: '出發時間 s' });
  const bar = (a, b, y, col, lab, lc) => { rect(s, X(a), y, X(b) - X(a), 0.26, col); if (lab) T(s, lab, { x: 7.4, y: y - 0.36, w: 5.2, h: 0.32, fontSize: 15, bold: true, color: lc || C.GREY }); };
  bar(2, 18, 2.35, C.BLUE2, '候選（步驟 3）：[2, 18]', C.BLUE);
  bar(6, 14, 3.45, C.RED, '扣掉（合併好的）：(6, 14)', C.RED);
  bar(2, 6, 4.55, C.GREEN, '剩下：[2, 6] 和 [14, 18]', C.GREEN);
  bar(14, 18, 4.55, C.GREEN);
  [6, 14].forEach(t => line(s, X(t), 2.3, X(t), 5.55, { color: C.EDGE, width: 0.75, dashType: 'dash' }));
}

// 4-4
{
  const s = pg('步驟 4-4：要在節點等待時', '如果封包要在節點等待，來源也算，因為封包從產生起就整包在來源等。什麼時候要等待？這一跳出發時間 s，比前一跳最晚出發 hi_1 加 d_1 加 Δ 還晚，前一跳已經不能更晚了，封包只能先收進來放著等。這時封包整包佔著，越晚送佔越久，越危險，所以可行的出發時間只有一個上限。算法：每個會超過的時刻 x，超出量等於 O(x) 加已收量減 M，要在 x 之前送掉，送出速率 r_2，所以最晚出發是 x 減超出量除以 r_2。所有 x 取最早的那個，就是 s_max，晚於 s_max 的全部刪掉。');
  desc(s, '要在節點等待（來源也算）：越晚送越危險，只算一個最晚出發時間。');
  lines(s, ['要等待：s ＞ hi_1 ＋ d_1 ＋ Δ', '　hi_1：前一跳最晚出發', '每個會超過的時刻 x：', '　最晚出發 ＝ x − 超出量 ÷ r_2', '　超出量 ＝ O(x) ＋ 已收量 − M', '全部取最早的 → s_max；晚於 s_max 刪掉'], { w: 6.6, gap: 0.62, fs: 22 });
  const A = axes(s, { x: 7.7, y: 2.2, w: 4.6, h: 2.8, t0: 0, t1: 12, v1: 12.5, ticks: [1, 3, 9, 11], vticks: [0, 10], xlabel: '時間' });
  area(s, A, [[4, 0], [6, 7], [8, 7], [10, 0]], C.LIGHT, { lineColor: C.GREY });
  area(s, A, [[1, 0], [3, 4], [4, 4], [6, 11], [8, 11], [9, 7.5], [10, 2], [11, 0], [10, 0], [9, 3.5], [8, 7], [6, 7], [4, 0], [3, 0]], C.ORANGE2, { lineColor: C.ORANGE });
  hline(s, A, 10, {}, 'M');
  line(s, A.X(9), A.Y(0), A.X(9), A.Y(11.5), { color: C.GREY, width: 1, dashType: 'dash' });
  T(s, '收', { x: A.X(2) - 0.4, y: A.Y(2.6), w: 0.5, h: 0.3, fontSize: 13, color: C.ORANGE, align: 'center' });
  T(s, '整包等待', { x: A.X(2.2) - 0.7, y: A.Y(4) - 0.34, w: 1.4, h: 0.3, fontSize: 13, color: C.ORANGE, align: 'center' });
  T(s, '開始送', { x: A.X(9) - 0.5, y: A.Y(12.4), w: 1.0, h: 0.3, fontSize: 13, color: C.GREY, align: 'center' });
  T(s, '超過 M', { x: A.X(7) - 0.6, y: A.Y(11) - 0.34, w: 1.2, h: 0.3, fontSize: 13, color: C.RED, align: 'center', bold: true });
  T(s, '別人', { x: A.X(7) - 0.5, y: A.Y(3), w: 1.0, h: 0.3, fontSize: 13, color: C.GREY, align: 'center' });
  T(s, '越晚開始送，平頂越長 → 越危險', { x: 7.6, y: 5.45, w: 5.2, h: 0.35, fontSize: 14, color: C.GREY });
}

// 步驟 5
{
  const s = pg('步驟 5：建立 label', '第五步，剩下可以用的時間建立 label。label 記三樣東西：哪條 contact、可出發時間 lo 到 hi、前一個 label 是誰，回推路徑時用。key 等於 lo 加 τ 加 d，就是最早抵達下一站的時間。放進清單之前做一次去重：同一條 contact、同一段出發時間，已經有 label，而且舊 label 經過的禁止節點，新 label 也都經過了，那這段時間就不重複放。禁止節點是第九步 DSSR 標記的節點。');
  desc(s, '剩下的時間建立 label，key 是最早抵達下一站的時間。');
  lines(s, ['label ＝（contact、可出發時間 [lo, hi]、前一個 label）', 'key ＝ lo ＋ τ ＋ d', '　最早出發 lo ＋ 送完 τ ＋ 傳播延遲 d ＝ 最早抵達下一站',
    '已經有 label 的時間不重複放進清單：', '　同一條 contact、同一段出發時間', '　而且舊 label 經過的禁止節點，新 label 也都經過了'], { gap: 0.68, fs: 22 });
}

// 步驟 6
{
  const s = pg('步驟 6：取 key 最小的 label', '第六步，從清單取 key 最小的 label，也就是最早能抵達下一站的那一個。');
  desc(s, '從清單取 key 最小的 label。');
  lines(s, ['清單依 key 由小到大排', '每次取最前面的：最早能抵達下一站的'], { fs: 24, gap: 0.8 });
}

// 步驟 7
{
  const s = pg('步驟 7：還沒到 hot spot，回到第 2 步', '第七步，如果取出來的 label 抵達的節點不是 hot spot，就到那個節點，回到第二步，重新列出對外的 contact、取時間、做 buffer 判定、建立 label。為什麼第一個到 hot spot 的就是最早？因為每多走一跳，時間只會變晚，清單裡其他 label 再怎麼走都不會更早。');
  desc(s, '還沒到 hot spot：到它抵達的節點，回到第 2 步。');
  lines(s, ['抵達的節點不是 hot spot → 在那個節點重複第 2～6 步', '　hot spot：目的地', '每多走一跳，時間只會變晚', '　→ 第一個到 hot spot 的就是最早'], { fs: 24, gap: 0.8 });
}

// 步驟 8
{
  const s = pg('步驟 8：到了 hot spot，回推出發時間', '第八步，到了 hot spot，由後往前推回每一跳的出發時間。最後一跳取最後一個 label 的最早出發 lo。往前每一跳，出發時間等於下一跳出發時間，減掉這一跳的傳播延遲 d_i，再減 Δ_i，讓封包剛好接上。如果算出來比這一跳 label 的最晚出發 hi_i 還晚，就取 hi_i，這時封包要在中繼節點等，步驟 4-4 已經檢查過。回推用的時間，就是 buffer 判定時假設的那組，所以排出來一定可行。');
  desc(s, '到了 hot spot：由後往前推回每一跳的出發時間。');
  lines(s, ['最後一跳：s_k ＝ 最後一個 label 的 lo', '往前每一跳：s_i ＝ s_{i+1} − d_i − Δ_i', '　比該跳 label 的 hi_i 晚 → 取 hi_i（在節點等待，4-4 已檢查）', '回推用的時間 ＝ buffer 判定時假設的時間 → 一定可行'], { fs: 23, gap: 0.8 });
}

// 步驟 9
{
  const s = pg('步驟 9：路徑重複經過節點 → DSSR', '第九步，如果找到的路徑重複經過同一個節點，就用 DSSR 處理，這是 Righini 和 Salani 2008 年提出的方法。把重複經過的節點加入 θ，θ 是不可重複經過的節點集合，然後重新搜尋。例如第一輪找到來源、A、B、A、H，A 經過兩次，把 A 加入 θ，第二輪找到來源、A、B、H。只要傳播延遲 d 至少有一個大於 0 的下限 d_min，每輪都會停；θ 每輪至少多一個節點，所以最多搜節點數加一輪。');
  desc(s, '路徑重複經過同一節點：用 DSSR 禁止重複，重新搜尋。');
  lines(s, ['重複經過的節點加入 θ，重新搜尋', '　θ：不可重複經過的節點集合', 'd ≥ d_min > 0 → 每輪都會停', '最多搜「節點數 ＋ 1」輪'], { fs: 24, gap: 0.75 });
  T(s, '例：第 1 輪 來源 → A → B → A → H（A 兩次）→ θ ＝ {A} → 第 2 輪 來源 → A → B → H', { x: 0.6, y: 5.2, w: 12.1, h: 0.45, fontSize: 18, color: C.GREY, align: 'center' });
  T(s, 'Righini & Salani 2008', { x: 0.6, y: 5.7, w: 12.1, h: 0.4, fontSize: 16, color: C.GREY, align: 'center' });
}

// 步驟 10
{
  const s = pg('步驟 10：寫入預約和 buffer 佔用', '第十步，寫入資源。寫入前先用另一支獨立程式把所有限制檢查一次。每一跳的 contact，把 s_i 到 s_i 加 τ_i 這段加入預約；每個經過的節點 n，把這一包在 n 的量加進背景曲線 O_n(t)。這樣下一包在第三步和第四步就會看到這些預約和佔用。然後換下一包，從第一步重新開始。');
  desc(s, '寫入預約和 buffer 佔用，換下一包。');
  lines(s, ['每一跳的 contact：預約加入 [s_i, s_i ＋ τ_i)', '每個經過的節點 n：O_n(t) 加上這一包在 n 的量', '　寫入前用獨立程式檢查全部限制', '下一包在步驟 3、4 就會看到 → 回到步驟 1'], { fs: 23, gap: 0.8 });
}

// 範例（10 步驟）
require('./example_block_v2_8')(L, pg, desc, lines);

// 待決
{
  const s = pg('想請老師決定的 6 件事', '最後有六件事想請老師幫我決定。第一，這個方法可以定案嗎？定案後就開始正式實驗。第二，傳播延遲 d 要怎麼設？Ring Road 原始資料是 0，可是 DSSR 要停需要 d 大於 0；可以依距離逐條算，或取固定值，例如 1,000 公里約 3.3 毫秒。第三，要不要實作 FEAP-CB 做比較。第四，被拒絕的封包怎麼處理，例如直接丟掉或之後再排。第五，抵達時間一樣時怎麼選，例如跳數少的優先。第六，想請老師看證明草稿，主要是去重的正確性和 DSSR 會停的論證。');
  lines(s, ['方法可以定案嗎？', '傳播延遲 d 怎麼設？（Ring Road 原始 d ＝ 0）', '要不要實作 FEAP-CB 做比較？', '被拒絕的封包怎麼處理？', '抵達時間相同時怎麼選？', '請老師審閱證明草稿'], { y: 1.4, fs: 24, gap: 0.8, x: 1.5 });
}

// 備用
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
