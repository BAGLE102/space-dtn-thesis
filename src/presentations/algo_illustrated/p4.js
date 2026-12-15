const L = require('./lib');
const { pres, C, T, page, section, box, rbox, fbox, line, arrow, rect, polygon, tbl, items, axes, pl, area, hline, vmark, gantt, gbar, node, edge, numline, seg, legend } = L;

section('第四部分', 'Buffer 判定', '延伸時最難的一關', '第四部分是 Buffer 判定：給一段候選出發時間，算出哪些出發時間不會讓節點的 Buffer 超過上限。');

// 4-1 分類
{
  const s = page('Buffer 判定：先分類', '先問：出發時間 s 往後移，這一包的占用會怎麼變？',
    'Buffer 判定依「這一包的占用隨出發時間 s 怎麼變」分成三類。hot spot 沒有上限，不檢查。來源，以及前一跳被 hi₁ 卡住的中繼：收的時間是固定的，只有送的時間跟著 s 移動，越早送出每一刻越空，所以可行的 s 只有一個上界。前一跳不受限的中繼：收和送一起跟著 s 移動，占用是同一個形狀在時間軸上滑動，滑到背景高的地方就會超過，可行的 s 可能是好幾段，要扣掉不可行區間。σ 就是第三部分講的分界點。');
  box(s, '這個節點是 hot spot？', 4.4, 1.9, 4.5, 0.75, { bold: true, line: { color: C.BLUE, width: 1.5 } });
  arrow(s, 8.9, 2.27, 10.0, 2.27); T(s, '是', { x: 9.2, y: 1.85, w: 0.5, h: 0.4, fontSize: 18 });
  rbox(s, '不檢查', 10.0, 1.95, 2.6, 0.65, { fill: { color: C.GREEN2 } });
  arrow(s, 6.65, 2.65, 6.65, 3.2); T(s, '否', { x: 6.75, y: 2.7, w: 0.5, h: 0.4, fontSize: 18 });
  box(s, '收的時間會跟著 s 移動嗎？', 4.4, 3.2, 4.5, 0.75, { bold: true, line: { color: C.BLUE, width: 1.5 } });
  line(s, 4.4, 3.57, 2.9, 3.57, { color: C.INK, width: 1.5 }); arrow(s, 2.9, 3.57, 2.9, 4.4);
  line(s, 8.9, 3.57, 10.4, 3.57, { color: C.INK, width: 1.5 }); arrow(s, 10.4, 3.57, 10.4, 4.4);
  T(s, '不會', { x: 3.0, y: 3.65, w: 1, h: 0.4, fontSize: 18 }); T(s, '會', { x: 10.5, y: 3.65, w: 1, h: 0.4, fontSize: 18 });
  box(s, '來源；中繼且 s > σ\n越早送越空 → 單一上界 s_max', 0.6, 4.4, 4.6, 1.1, { fill: { color: C.BLUE3 } });
  box(s, '中繼且 s ≤ σ\n形狀滑動 → 扣掉不可行區間', 8.1, 4.4, 4.6, 1.1, { fill: { color: C.ORANGE2 } });
  fbox(s, 'σ ＝ hi_1 ＋ d_1 ＋ Δ（前一跳開始被 hi_1 卡住的 s）', { y: 5.95, fontSize: 24, h: 0.8 });
}

// 4-2 快速檢查
{
  const s = page('快速檢查：背景加整包都不超過，就直接通過', '相關時段內，背景最高點 ＋ S ≤ M → 整段候選區間直接可行',
    '細算之前先做一個快速檢查：這一包在節點上最多就是整包 S。如果相關時段內背景的最高點加上 S 都不超過 M，不管怎麼出發都不會超過，整段直接通過。例子裡 B 沒有背景，0＋4 ≤ 10，所以 c4 的候選區間 [10, 18] 直接通過。只有過不了快速檢查時，才進入後面的細算。另外，整個判定只需要檢查轉折點，因為背景和占用都是折線，最大值一定出現在轉折點上（引理 5.2）。');
  const A = axes(s, { x: 1.3, y: 2.1, w: 6.0, h: 2.6, t0: 0, t1: 20, v1: 12, vticks: [0, 4, 10], ticks: [] });
  area(s, A, [[3, 0], [3, 3], [9, 3], [9, 1], [15, 1], [15, 0]], C.LIGHT, { lineColor: C.GREY });
  hline(s, A, 10, {}, 'M');
  hline(s, A, 7, { color: C.BLUE, dashType: 'dash' }, '背景最高 ＋ S');
  T(s, '背景最高點 3', { x: A.X(3.5), y: A.Y(3) - 0.4, w: 2.2, h: 0.35, fontSize: 16, color: C.GREY });
  T(s, '例子：B 沒有背景\n0 ＋ 4 ≤ 10\n→ c_4 的 [10, 18]\n　直接通過', { x: 9.4, y: 2.3, w: 3.7, h: 2.0, fontSize: 22, color: C.BLUE });
  fbox(s, 'max 背景 ＋ S ≤ M ⇒ 整段通過；否則細算（只看轉折點，引理 5.2）', { y: 5.7, fontSize: 24 });
}

// 4-3 單調：一般
{
  const s = page('單調情況：只有一個上界 s_max', '收的部分固定時，越早開始送，每一刻都越空',
    '來源，或前一跳被卡住的中繼：把背景加上這一包已收的量記成 P(t)，P 和 s 無關。超過 M 的部分 P − M（下圖紅色）必須在那之前送出去。送出量是一條從 s 開始、斜率 r 的斜線。在每個 P 超過 M 的轉折點 x，斜線要在 x 之前爬到 P̂(x) − M，所以 s ≤ x − (P̂(x) − M)/r。另外 P 第一次超過 M 的時刻 z₁ 之後才開始送也不行，因為那一刻還沒送出任何東西。全部取最小就是 s_max。');
  const A = axes(s, { x: 1.3, y: 2.0, w: 7.0, h: 2.8, t0: 0, t1: 12, v1: 4, ticks: [], ylabel: '量（MB）' });
  area(s, A, [[6, 0], [6, 2], [12, 2], [12, 0]], C.PINK, { lineColor: C.RED });
  T(s, '必須先送出的量 P − M', { x: A.X(7.5), y: A.Y(1.3), w: 3.2, h: 0.35, fontSize: 16, color: C.RED });
  pl(s, A, [[4, 0], [6, 2], [8, 4]], { color: C.BLUE, width: 3 });
  T(s, '已送（斜率 r）', { x: A.X(2.0), y: A.Y(2.3), w: 2.6, h: 0.35, fontSize: 16, color: C.BLUE });
  [[4, 's_max'], [6, 'x']].forEach(([t, l]) => { line(s, A.X(t), A.Y(0), A.X(t), A.Y(0) + 0.12, { color: C.INK }); T(s, l, { x: A.X(t) - 0.6, y: A.Y(0) + 0.12, w: 1.2, h: 0.35, fontSize: 18, align: 'center' }); });
  line(s, A.X(6), A.Y(2), A.X(6), A.Y(0), { color: C.GREY, dashType: 'dash', width: 1 });
  T(s, '在 x 之前要送出 P̂(x) − M\n→ 最晚 x − (P̂(x) − M)/r 開始送', { x: 8.7, y: 2.2, w: 4.4, h: 1.2, fontSize: 19 });
  T(s, '更晚出發 → 斜線來不及 → 超過', { x: 8.7, y: 3.6, w: 4.4, h: 0.5, fontSize: 19, color: C.RED });
  fbox(s, 's_max ＝ min( min_{x: P̂(x) > M} ( x − (P̂(x) − M) / r ),　z_1 )，　z_1 ＝ inf{ t : P(t) > M }', { y: 5.35, fontSize: 22 });
  T(s, 'P̂(x) ＝ max(P(x⁻), P(x⁺))；z_1 不存在時為 ＋∞；可行 ＝ D ∩ (−∞, s_max]', { x: 0.8, y: 6.4, w: 11.7, h: 0.45, fontSize: 18, color: C.GREY });
}

// 4-4 單調：例子（來源 S）
{
  const s = page('例子：來源 S 的上界', 'S 在 7 秒多了 8 MB 背景：7 秒前要先送出 2 MB',
    '來源 S：這一包從 0 秒起整包 4 MB 在 S 上，所以 P(t) ＝ 背景＋4。7 秒前 P ＝ 4，7 秒起 P ＝ 12，超過 10 MB 的 2 MB 要在 7 秒前送出。往 A 的 c1 速率 2 MB/s，送 2 MB 要 1 秒，所以最晚 6 秒開始送。往 B 的 c3 速率 1 MB/s，要 2 秒，最晚 5 秒。z₁ ＝ 7 比這兩個都晚，不影響。這就是第三部分 c1 的 Label 是 [0, 6]、c3 是 [0, 5] 的原因。');
  const A = axes(s, { x: 1.3, y: 2.1, w: 6.4, h: 2.6, t0: 0, t1: 10, v1: 4, vticks: [0, 2], ticks: [0, 5, 6, 7, 10], ylabel: '量（MB）' });
  area(s, A, [[7, 0], [7, 2], [10, 2], [10, 0]], C.PINK, { lineColor: C.RED });
  T(s, 'P − M ＝ 2', { x: A.X(7.6), y: A.Y(1.3), w: 1.6, h: 0.35, fontSize: 16, color: C.RED });
  pl(s, A, [[6, 0], [7, 2]], { color: C.BLUE, width: 3 });
  pl(s, A, [[5, 0], [7, 2]], { color: C.ORANGE, width: 3 });
  legend(s, [[C.BLUE, 'c_1：2 MB/s，6 秒開始送'], [C.ORANGE, 'c_3：1 MB/s，5 秒開始送']], 8.3, 4.5, { w: 4.4, fs: 17 });
  tbl(s, [['contact', '速率', 's_max'],
    ['c_1：S→A', '2 MB/s', '7 − 2/2 ＝ 6'],
    ['c_3：S→B', '1 MB/s', '7 − 2/1 ＝ 5']],
    { x: 8.3, y: 2.2, w: 4.7, colW: [1.6, 1.2, 1.9], fs: 18 });
  T(s, 'z_1 ＝ 7（不影響）', { x: 8.3, y: 4.0, w: 4.7, h: 0.4, fontSize: 18, color: C.GREY });
  fbox(s, 'c_1 的 Label：[0, 18] ∩ (−∞, 6] ＝ [0, 6]；c_3：[0, 16] ∩ (−∞, 5] ＝ [0, 5]', { y: 5.6, fontSize: 22 });
}

// 4-5 非單調：三角形滑動
{
  const s = page('非單調情況：占用是滑動的三角形', '前一跳不受限時，收和送一起往後移；三角形在時間軸上滑動',
    '前一跳不受限時，前一跳取 a* ＝ s − d₁ − Δ，中繼開始收、收完、開始送、送完四個時刻都和 s 一起移動，所以這一包的占用是同一個三角形，跟著 s 在時間軸上滑動。滑到背景低的地方，疊起來不超過 M，可行；滑到背景高的地方就超過。可行的 s 因此可能斷成好幾段，不是一個上界能描述的。');
  const A = axes(s, { x: 1.3, y: 2.1, w: 10.5, h: 2.8, t0: 0, t1: 20, v1: 11.5, vticks: [0, 10], ticks: [] });
  area(s, A, [[0, 2], [8, 2], [8, 8], [12, 8], [12, 2], [20, 2], [20, 0], [0, 0]], C.LIGHT, { lineColor: C.GREY });
  hline(s, A, 10, {}, 'M');
  area(s, A, [[2, 2], [4, 5], [6, 2]], C.GREEN2, { lineColor: C.GREEN });
  area(s, A, [[8, 8], [10, 11], [12, 8]], C.PINK, { lineColor: C.RED });
  T(s, '可行', { x: A.X(3) - 0.2, y: A.Y(5.8), w: 1.2, h: 0.35, fontSize: 18, bold: true, color: C.GREEN });
  T(s, '超過', { x: A.X(10.4), y: A.Y(11.4) - 0.1, w: 1.2, h: 0.35, fontSize: 18, bold: true, color: C.RED });
  T(s, '背景', { x: A.X(14), y: A.Y(1.6), w: 1.2, h: 0.35, fontSize: 16, color: C.GREY });
  arrow(s, A.X(4.6), A.Y(6.0), A.X(8.8), A.Y(9.6), { color: C.GREY, dashType: 'dash', width: 1.25 });
  T(s, 's 往後移', { x: A.X(5.8), y: A.Y(8.8), w: 1.6, h: 0.35, fontSize: 16, color: C.GREY });
  fbox(s, '占用 ＝ q(t − s)：形狀 q 固定，只隨 s 平移', { y: 5.7 });
}

// 4-6 Q_max 與 Z
{
  const s = page('三角形高度 Q_max 與危險時段 Z', '背景高於 M − Q_max 的時段，才可能被三角形頂破',
    '三角形的高度 Q_max 由前後兩跳的速率決定，r₁ ＝ r₂ 時是 0，收多少送多少，這一支全部可行。三角形最多只有 Q_max 高，所以背景低於 M − Q_max 的地方，怎麼疊都不會超過。背景高於 M − Q_max 的時段叫危險時段 Z，不可行的出發時間只會來自 Z 附近：背景的轉折點，以及三角形的頂點。下兩頁分別看這兩個來源。');
  const A1 = axes(s, { x: 1.0, y: 2.2, w: 4.6, h: 2.4, t0: 0, t1: 6, v1: 3, ticks: [] });
  area(s, A1, [[0.5, 0], [2.5, 2], [4.5, 0]], C.BLUE3, { lineColor: C.BLUE });
  pl(s, A1, [[0.5, 0], [2.5, 2], [4.5, 0]], { color: C.BLUE, width: 2.5 });
  line(s, A1.X(0), A1.Y(2), A1.X(2.5), A1.Y(2), { color: C.GREY, dashType: 'dash', width: 1 });
  T(s, 'Q_max', { x: A1.X(0) - 0.95, y: A1.Y(2) - 0.18, w: 0.9, h: 0.36, fontSize: 18, align: 'right' });
  [[0.5, 'u_l'], [2.5, 'u_p'], [4.5, 'u_r']].forEach(([t, l]) => T(s, l, { x: A1.X(t) - 0.4, y: A1.Y(0) + 0.08, w: 0.8, h: 0.35, fontSize: 18, align: 'center' }));
  T(s, 'q(u)：這一包的三角形（u ＝ t − s）', { x: 1.0, y: 1.75, w: 5.5, h: 0.4, fontSize: 18, bold: true });
  const A2 = axes(s, { x: 7.2, y: 2.2, w: 5.0, h: 2.4, t0: 0, t1: 10, v1: 11, ticks: [] });
  rect(s, A2.X(4), A2.Y(10), A2.X(7) - A2.X(4), A2.Y(0) - A2.Y(10), C.PINK);
  area(s, A2, [[0, 0], [0, 3], [4, 3], [4, 9], [7, 9], [7, 3], [10, 3], [10, 0]], C.LIGHT, { lineColor: C.GREY, tr: 20 });
  hline(s, A2, 10, {}, 'M'); hline(s, A2, 8, { dashType: 'dash', width: 1.25 }, 'M − Q_max');
  T(s, 'Z', { x: A2.X(5.5) - 0.3, y: A2.Y(0) + 0.08, w: 0.6, h: 0.35, fontSize: 20, bold: true, color: C.RED, align: 'center' });
  T(s, 'O(t)：背景', { x: 7.2, y: 1.75, w: 5, h: 0.4, fontSize: 18, bold: true });
  fbox(s, 'Q_max ＝ S(1 − min(r_1, r_2) / max(r_1, r_2))　　Z ＝ { t : O(t) > M − Q_max }', { y: 5.4, fontSize: 23 });
  T(s, 'r_1 ＝ r_2 時 Q_max ＝ 0 → 這一支全部可行', { x: 0.8, y: 6.45, w: 11.7, h: 0.4, fontSize: 20, bold: true, color: C.BLUE });
}

// 4-7 不可行來源①
{
  const s = page('不可行來源①：背景轉折點', '轉折點 x 只剩 θ_x 的空間；三角形高過 θ_x 的那一段不能蓋到 x',
    '在背景的轉折點 x，剩下的空間是 θ_x ＝ M − 背景。三角形高過 θ_x 的部分是一段 (u_L, u_R)，用相似三角形算出來。這一段只要蓋到 x 就超過，也就是 x 落在 (s＋u_L, s＋u_R) 裡，換成出發時間就是 s 在 (x − u_R, x − u_L) 裡不可行。只有背景高於 M − Q_max 的轉折點，θ_x 才會小於 Q_max，才會產生不可行區間。');
  const A = axes(s, { x: 1.3, y: 2.0, w: 6.5, h: 2.8, t0: 0, t1: 6, v1: 3, ticks: [] });
  area(s, A, [[0.5, 0], [2.5, 2], [4.5, 0]], C.BLUE3, { lineColor: C.BLUE });
  area(s, A, [[1.25, 0.75], [2.5, 2], [3.75, 0.75]], C.PINK, { lineColor: C.RED });
  line(s, A.X(0), A.Y(0.75), A.X(6), A.Y(0.75), { color: C.RED, width: 1.5, dashType: 'dash' });
  T(s, 'θ_x', { x: A.X(0) - 0.8, y: A.Y(0.75) - 0.18, w: 0.75, h: 0.36, fontSize: 18, align: 'right', color: C.RED });
  [[1.25, 'u_L'], [3.75, 'u_R']].forEach(([t, l]) => { line(s, A.X(t), A.Y(0.75), A.X(t), A.Y(0), { color: C.RED, width: 1, dashType: 'dash' }); T(s, l, { x: A.X(t) - 0.4, y: A.Y(0) + 0.08, w: 0.8, h: 0.35, fontSize: 18, align: 'center', color: C.RED }); });
  T(s, '高過 θ_x 的部分', { x: A.X(2.5) - 1.2, y: A.Y(2.5) - 0.2, w: 2.4, h: 0.35, fontSize: 16, color: C.RED, align: 'center' });
  T(s, 'θ_x ＝ M − Ô(x)\n（x 剩下的空間）', { x: 8.3, y: 2.1, w: 4.6, h: 0.9, fontSize: 20 });
  T(s, '這段蓋到 x 就超過\n→ s ∈ (x − u_R, x − u_L) 不可行', { x: 8.3, y: 3.3, w: 4.6, h: 0.9, fontSize: 20, color: C.RED });
  fbox(s, 'u_L ＝ u_l ＋ (θ_x / Q_max)(u_p − u_l)，　u_R ＝ u_r − (θ_x / Q_max)(u_r − u_p)', { y: 5.4, fontSize: 22 });
  T(s, '只對 Ô(x) > M − Q_max 的轉折點（θ_x < Q_max）', { x: 0.8, y: 6.45, w: 11.7, h: 0.4, fontSize: 18, color: C.GREY });
}

// 4-8 不可行來源②
{
  const s = page('不可行來源②：三角形頂點', '三角形的頂點落在危險時段 Z，就超過',
    '另一個轉折點是三角形自己的頂點，在 s＋u_p。頂點的高度是 Q_max，背景在 Z 裡高於 M − Q_max，所以頂點落在 Z 裡就超過。換成出發時間，就是把 Z 的每一段整段往前移 u_p。兩個來源的聯集就是全部不可行的出發時間（定理 5.5）。扣掉的都是開區間，剛好等於 M 的出發時間保留。');
  const A = axes(s, { x: 1.3, y: 2.0, w: 9.5, h: 2.8, t0: 0, t1: 14, v1: 11, ticks: [] });
  rect(s, A.X(6), A.Y(10.6), A.X(9) - A.X(6), A.Y(0) - A.Y(10.6), C.PINK);
  hline(s, A, 10, {}, 'M'); hline(s, A, 8, { dashType: 'dash', width: 1.25 }, 'M − Q_max');
  area(s, A, [[0, 0], [0, 3], [6, 3], [6, 8.5], [9, 8.5], [9, 3], [14, 3], [14, 0]], C.LIGHT, { lineColor: C.GREY, tr: 20 });
  area(s, A, [[6, 8.5], [7.5, 10.5], [9, 8.5]], C.BLUE3, { lineColor: C.BLUE, tr: 20 });
  T(s, '頂點在 Z 裡', { x: A.X(7.5) - 1, y: A.Y(10.9) - 0.3, w: 2, h: 0.35, fontSize: 16, color: C.RED, align: 'center' });
  [[6, 'z_lo'], [9, 'z_hi']].forEach(([t, l]) => T(s, l, { x: A.X(t) - 0.5, y: A.Y(0) + 0.08, w: 1.0, h: 0.35, fontSize: 18, align: 'center', color: C.RED }));
  fbox(s, '頂點 s ＋ u_p ∈ Z ⇒ s ∈ (z_lo − u_p, z_hi − u_p) 不可行', { y: 5.4, fontSize: 26 });
  T(s, '不可行 ＝ ① 的區間 ∪ ② 的區間（定理 5.5）；開區間，等於 M 可以', { x: 0.8, y: 6.45, w: 11.7, h: 0.4, fontSize: 18, color: C.GREY });
}

// 4-9 例子：中繼 A
{
  const s = page('例子：中繼 A（c_1 → c_2）', '[2, 7] 扣掉不可行的 (5, 10)，剩 [2, 5]',
    '例子中 A 是中繼，前一跳 c1 是 2 MB/s、τ₁ ＝ 2，下一跳 c2 是 1 MB/s、τ₂ ＝ 4。三角形：u_l ＝ 0、u_p ＝ 2、u_r ＝ 4，高度 Q_max ＝ 4(1 − 1/2) ＝ 2。A 的背景在 8 到 11 秒是 9 MB，高於 M − Q_max ＝ 8，所以 Z ＝ (8, 11)。轉折點 8 和 11 的剩餘空間都是 1，u_L ＝ 1、u_R ＝ 3，得到 (5, 7) 和 (8, 10)。頂點來源：Z 往前移 2，得到 (6, 9)。三段聯集是 (5, 10)。候選區間中 s ≤ σ ＝ 7 的部分是 [2, 7]，扣掉 (5, 10) 剩 [2, 5]。');
  tbl(s, [['項目', '算式', '值'],
    ['三角形', 'u_l ＝ 0，u_p ＝ τ_1 ＝ 2，u_r ＝ τ_2 ＝ 4', 'Q_max ＝ 4(1 − 1/2) ＝ 2'],
    ['危險時段', 'O_A ＝ 9 > M − Q_max ＝ 8', 'Z ＝ (8, 11)'],
    ['① x ＝ 8、11', 'θ ＝ 1 → u_L ＝ 1，u_R ＝ 3', '(5, 7)、(8, 10)'],
    ['② 頂點', 'Z 往前移 u_p ＝ 2', '(6, 9)']],
    { x: 0.5, y: 1.75, w: 12.3, colW: [2.4, 5.9, 4.0], fs: 18, alignCol: ['center', 'left', 'center'] });
  const X = L.numline(s, { x: 1.2, y: 5.35, w: 10.5, t0: 0, t1: 12, ticks: [0, 2, 5, 6, 7, 8, 9, 10, 12], label: 'c_2 出發時間 s' });
  seg(s, X, 2, 5, 5.35, C.BLUE);
  rect(s, X(5), 5.35 - 0.15, X(7) - X(5), 0.3, C.PINK, { lineColor: C.RED });
  [[5, 7, 4.95], [6, 9, 4.75], [8, 10, 4.95]].forEach(([a, b, y]) => { line(s, X(a), y, X(b), y, { color: C.RED, width: 2.5 }); });
  T(s, '不可行：(5, 7) ∪ (6, 9) ∪ (8, 10) ＝ (5, 10)', { x: X(7.5) - 2.6, y: 4.3, w: 5.2, h: 0.35, fontSize: 16, color: C.RED, align: 'center' });
  T(s, '可行 [2, 5]', { x: X(3.5) - 1, y: 4.75, w: 2, h: 0.35, fontSize: 16, color: C.BLUE, align: 'center', bold: true });
  fbox(s, '[2, 7] − (5, 10) ＝ [2, 5]', { y: 6.2, h: 0.7 });
}

// 4-10 前一跳被卡住：一般
{
  const s = page('前一跳被卡住（s > σ）：回到單一上界', 's 太晚時，前一跳最晚只能在 hi_1 出發；收的時間固定，又變成單調',
    's 超過 σ 時，前一跳最晚只能在 hi₁ 出發，中繼在 H_K 開始收、E_K 收完，收的時間固定了，只有送的時間跟著 s 移動。這時又回到單調情況：把背景加上已收記成 P(t)，用和來源同一個公式算 s_max，速率換成下一跳的 r₂。H_K、E_K 是前一跳在 hi₁ 出發時，中繼開始收和收完的時間。');
  const A = axes(s, { x: 1.3, y: 2.0, w: 9.5, h: 2.6, t0: 0, t1: 14, v1: 4.8, ticks: [] });
  pl(s, A, [[0, 0], [2, 0], [4, 4], [14, 4]], { color: C.BLUE, width: 3 });
  pl(s, A, [[7, 0], [11, 4]], { color: C.ORANGE, width: 3 });
  pl(s, A, [[9, 0], [13, 4]], { color: C.ORANGE, width: 1.75, dashType: 'dash' });
  T(s, '已收（固定）', { x: A.X(4.3), y: A.Y(4.6), w: 2.4, h: 0.35, fontSize: 16, color: C.BLUE });
  T(s, '已送（隨 s 移動）', { x: A.X(10.4), y: A.Y(2.0), w: 2.6, h: 0.35, fontSize: 16, color: C.ORANGE });
  [[2, 'H_K'], [4, 'E_K'], [7, 's'], [9, "s'"]].forEach(([t, l]) => T(s, l, { x: A.X(t) - 0.5, y: A.Y(0) + 0.08, w: 1.0, h: 0.35, fontSize: 18, align: 'center' }));
  fbox(s, 'P(t) ＝ O(t) ＋ S·ramp(t; H_K, E_K)，用同一個 s_max 公式（r ＝ r_2）', { y: 5.25, fontSize: 23 });
  T(s, 'H_K ＝ hi_1 ＋ d_1、E_K ＝ H_K ＋ τ_1：前一跳在 hi_1 出發時，中繼開始收、收完', { x: 0.8, y: 6.3, w: 11.7, h: 0.4, fontSize: 18, color: C.GREY });
}

// 4-11 例子：s > σ
{
  const s = page('例子：c_2 的 [13, 16]', '前一跳最晚 6 秒出發，A 在 9 秒就收滿，撐不到 13 秒 → 全部不可行',
    's 在 [13, 16]，超過 σ ＝ 7，前一跳卡在 hi₁ ＝ 6：A 在 7 秒開始收，9 秒收完，H_K ＝ 7、E_K ＝ 9。P(t) 是 A 的背景加上已收：8 秒跳到 9＋2 ＝ 11，9 秒到 13，一直到 11 秒背景離開。三個轉折點的上界：8 秒要先送出 1 MB，最晚 7；9 秒要送出 3 MB，最晚 6；11 秒要送出 3 MB，最晚 8。z₁ ＝ 8。最小是 6，所以 s 要不超過 6，[13, 16] 全部不可行。');
  const A = axes(s, { x: 1.3, y: 2.0, w: 6.2, h: 2.9, t0: 6, t1: 13, v1: 14, vticks: [0, 4, 10, 13], ticks: [6, 7, 8, 9, 11, 13], ylabel: 'P(t)（MB）' });
  pl(s, A, [[6, 0], [7, 0], [8, 2], [8, 11], [9, 13], [11, 13], [11, 4], [13, 4]], { color: C.BLUE, width: 3 });
  hline(s, A, 10, {}, 'M');
  tbl(s, [['轉折點 x', '要先送出', '最晚出發'],
    ['8', '11 − 10 ＝ 1', '8 − 1 ＝ 7'],
    ['9', '13 − 10 ＝ 3', '9 − 3 ＝ 6'],
    ['11', '13 − 10 ＝ 3', '11 − 3 ＝ 8'],
    ['z_1', '—', '8']],
    { x: 8.6, y: 1.9, w: 4.5, colW: [1.2, 1.7, 1.6], fs: 16, hl: [2] });
  fbox(s, 's_max ＝ 6 < 13 → [13, 16] 全部不可行', { y: 5.65, fontSize: 26 });
}

// 4-12 合併
{
  const s = page('合併：兩部分加起來就是可行出發時間', 'c_2 的可行出發時間 ＝ [2, 5] ∪ 空集合 ＝ [2, 5]',
    '把兩部分合起來：s 不超過 σ 的部分扣掉不可行區間，s 超過 σ 的部分取不超過 s_max 的，兩者聯集就是可行出發時間。扣掉的都是開區間，所以結果是閉區間的聯集。例子中 c2 得到 [2, 5]，建立 Label (c2, [2, 5], c1 的 Label)，排序值 2＋4＋1 ＝ 7，就是第三部分搜尋過程第二步放進佇列的那個 Label。');
  box(s, 's ≤ σ 的部分\n候選區間 − 不可行區間', 0.8, 2.0, 5.2, 1.1, { fill: { color: C.ORANGE2 } });
  box(s, 's > σ 的部分\n候選區間 ∩ (σ, s_max]', 7.3, 2.0, 5.2, 1.1, { fill: { color: C.BLUE3 } });
  T(s, '∪', { x: 6.0, y: 2.1, w: 1.3, h: 0.9, fontSize: 40, align: 'center', valign: 'middle' });
  T(s, '例子：[2, 7] − (5, 10) ＝ [2, 5]', { x: 0.8, y: 3.3, w: 5.2, h: 0.4, fontSize: 20, align: 'center', color: C.BLUE });
  T(s, '例子：[13, 16] ∩ (7, 6] ＝ 空', { x: 7.3, y: 3.3, w: 5.2, h: 0.4, fontSize: 20, align: 'center', color: C.BLUE });
  arrow(s, 6.65, 3.9, 6.65, 4.4);
  rbox(s, 'c_2 的 Label：(c_2, [2, 5], L_{c1})，key ＝ 2 ＋ 4 ＋ 1 ＝ 7', 2.3, 4.4, 8.7, 0.8, { fill: { color: C.GREEN2 }, fontSize: 22 });
  fbox(s, '可行 ＝ [(D ∩ {s ≤ σ}) − 不可行區間] ∪ [D ∩ {σ < s ≤ s_max}]', { y: 5.75, fontSize: 24 });
}
