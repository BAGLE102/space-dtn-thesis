const L = require('./lib');
const { pres, C, T, page, section, box, rbox, fbox, line, arrow, rect, polygon, tbl, items, axes, pl, area, hline, vmark, gantt, gbar, node, edge, legend } = L;

// ===== 封面 =====
{
  const s = pres.addSlide({ masterName: 'COVER' });
  T(s, '逐包區間 Label 路由', { x: 0.8, y: 2.0, w: 11.7, h: 1.0, fontSize: 44, bold: true, align: 'center' });
  T(s, '演算法圖解：考量 Contact 預約與節點 Buffer 限制的最早送達', { x: 0.8, y: 3.1, w: 11.7, h: 0.7, fontSize: 26, align: 'center' });
  T(s, '中正大學 通訊工程研究所　指導教授：李詩偉 教授\n2026 年 12 月', { x: 0.8, y: 4.6, w: 11.7, h: 1.0, fontSize: 22, align: 'center', color: C.GREY });
  s.addNotes('這份簡報把整個演算法用圖一步一步講清楚。每一頁上方是一句白話結論，中間是圖，下方是公式。每個概念先講一般式，再用同一個小網路示範。');
}

// ===== 全份地圖 =====
{
  const s = page('全份地圖：六個部分', '先定義問題，再看流程，然後拆開流程裡的每一塊',
    '整份分六個部分。第一部分定義問題：輸入什麼、要決定什麼、有哪些限制。第二部分是整體流程，分大迴圈和小迴圈。第三、四部分拆開小迴圈：Label 怎麼延伸，以及延伸時最難的 Buffer 判定。第五部分是大迴圈 DSSR，處理路徑不重複。第六部分是性質和實驗規劃。');
  const parts = [['一', '問題與占用', '要決定什麼、有哪些限制'], ['二', '整體流程', '大迴圈、小迴圈'], ['三', 'Label 與延伸', '小迴圈怎麼往前走'],
    ['四', 'Buffer 判定', '延伸時最難的一關'], ['五', 'DSSR', '大迴圈：保證不繞回'], ['六', '性質與實驗', '正確性、計算量、實驗規劃']];
  parts.forEach((p, i) => {
    const col = i % 3, row = Math.floor(i / 3), x = 0.7 + col * 4.1, y = 2.0 + row * 2.3;
    rbox(s, '', x, y, 3.7, 1.9, { line: { color: C.BLUE, width: 1.5 } });
    T(s, p[0] + '、' + p[1], { x: x + 0.2, y: y + 0.25, w: 3.3, h: 0.6, fontSize: 26, bold: true, align: 'center' });
    T(s, p[2], { x: x + 0.2, y: y + 1.0, w: 3.3, h: 0.6, fontSize: 20, align: 'center', color: C.GREY });
  });
}

// ===== 第一部分 =====
section('第一部分', '問題與占用', '要決定什麼、有哪些限制', '第一部分定義問題。');

// 1-1 contact
{
  const s = page('contact 是什麼', 'contact ＝ 兩個節點之間、事先知道的一段可以傳資料的時間',
    'contact 是 DTN 的基本單位：從節點 u 到節點 v，在 a_c 到 b_c 這段時間可以傳資料，速率 r_c，傳播延遲 d_c，全部事先由 contact plan 給定。一個大小 S 的 bundle 在 c 上從 s 開始傳，要花 τ ＝ S/r 才傳完。終點晚 d 開始收，收的期間是 s＋d 到 s＋d＋τ。整個傳輸必須落在 contact 開放期間內。');
  const G = gantt(s, { x: 0.6, y: 2.0, lw: 2.6, w: 9.6, rh: 1.0, t0: 0, t1: 20, rows: [{ name: 'contact c 開放', win: [2, 18] }, { name: 'u 送出', win: null }, { name: 'v 收到', win: null }], ticks: [] });
  gbar(s, G, 1, 6, 11, C.BLUE, '傳 S');
  gbar(s, G, 2, 7.2, 12.2, C.BLUE2, '收 S', { tc: C.INK });
  const yb = G.yb;
  [[2, 'a_c'], [18, 'b_c'], [6, 's'], [11, 's＋τ'], [7.2, 's＋d'], [12.2, 's＋d＋τ']].forEach(([t, l], i) => {
    line(s, G.X(t), G.RY(0) + 0.15, G.X(t), yb, { color: C.GREY, width: 0.75, dashType: 'dash' });
    T(s, l, { x: G.X(t) - 0.7, y: yb + 0.08 + (i >= 4 ? 0.32 : 0), w: 1.4, h: 0.3, fontSize: 16, align: 'center' });
  });
  fbox(s, 'c ＝ (u_c, v_c, a_c, b_c, r_c, d_c)，　τ ＝ S / r_c', { y: 6.0 });
}

// 1-2 每一包要決定的事
{
  const s = page('每一包要決定的事', '選一條路到 hot spot，並決定每一跳幾點出發',
    '每一包的輸入是來源、產生時間 g、大小 S、期限 T。要決定兩件事：走哪些 contact，以及每一跳的出發時間。送到 hot spot 集合 H 裡任一個節點就算送達。目標是送達時間最早，也就是最後一跳收完的時間。bundle 依產生順序一包一包規劃，排好的包會成為後面的包的背景。');
  const P = { S: [1.6, 3.3], A: [5.6, 3.3], H: [9.6, 3.3] };
  edge(s, P.S, P.A, '出發 s_1', { fs: 20, w: 2.6 });
  edge(s, P.A, P.H, '出發 s_2', { fs: 20, w: 2.6 });
  node(s, '來源', ...P.S, { fontSize: 18 }); node(s, '中繼', ...P.A, { fontSize: 18 }); node(s, 'H', ...P.H, { fill: { color: C.GREEN2 } });
  T(s, 'hot spot', { x: 9.0, y: 3.8, w: 1.2, h: 0.4, fontSize: 16, align: 'center', color: C.GREEN });
  box(s, '輸入：來源 src、產生時間 g、大小 S、期限 T', 0.8, 4.4, 5.6, 0.7, { fontSize: 20, align: 'left', margin: 10 });
  box(s, '輸出：路徑 c_1…c_k、出發時間 s_1…s_k\n（沒有可行排程 → 拒絕）', 6.8, 4.4, 5.7, 0.9, { fontSize: 20, align: 'left', margin: 10 });
  fbox(s, '目標：min 送達時間 A ＝ s_k ＋ τ_k ＋ d_k，　v_k ∈ H', { y: 5.9 });
}

// 1-3 例子網路
const NET = { S: [1.5, 3.6], A: [4.6, 2.2], B: [4.6, 5.0], H: [7.7, 3.6] };
function exNet(s, o) {
  o = o || {};
  const hl = o.hl || [];
  const st = id => hl.includes(id) ? { line: { color: C.BLUE, width: 3.5 }, color: C.BLUE } : {};
  edge(s, NET.S, NET.A, o.lab ? 'c_1' : 'c_1', Object.assign({ off: [-0.35, -0.3], w: 1.0, fs: 18 }, st('c1')));
  edge(s, NET.A, NET.H, 'c_2', Object.assign({ off: [0.35, -0.3], w: 1.0, fs: 18 }, st('c2')));
  edge(s, NET.S, NET.B, 'c_3', Object.assign({ off: [-0.35, 0.3], w: 1.0, fs: 18 }, st('c3')));
  edge(s, NET.B, NET.H, 'c_4', Object.assign({ off: [0.35, 0.3], w: 1.0, fs: 18 }, st('c4')));
  node(s, 'S', ...NET.S); node(s, 'A', ...NET.A); node(s, 'B', ...NET.B); node(s, 'H', ...NET.H, { fill: { color: C.GREEN2 } });
}
module.exports.exNet = exNet;
{
  const s = page('貫穿例子：一個 4 節點小網路', '後面每一步都用這個網路示範',
    '例子網路：S 是來源，A、B 是中繼，H 是 hot spot。bundle 4 MB，產生時間 0，期限 30 秒，Buffer 上限 10 MB。四條 contact 的開放時間、速率、傳輸時間 τ 列在右表，傳播延遲都是 1 秒。注意 S→A 是 2 MB/s、A→H 是 1 MB/s，前後速率不同，所以 A 上的占用不會是 0，後面 Buffer 判定才看得出作用。所有數字都用程式跑過確認。');
  exNet(s);
  tbl(s, [['contact', '開放', 'MB/s', 'τ', 'd'],
    ['c_1：S→A', '[0, 20]', '2', '2', '1'],
    ['c_2：A→H', '[2, 20]', '1', '4', '1'],
    ['c_3：S→B', '[0, 20]', '1', '4', '1'],
    ['c_4：B→H', '[10, 20]', '2', '2', '1']],
    { x: 8.45, y: 1.9, w: 4.65, colW: [1.55, 1.1, 0.8, 0.6, 0.6], fs: 16 });
  T(s, 'τ、d 單位：秒', { x: 8.45, y: 4.6, w: 4.6, h: 0.35, fontSize: 15, color: C.GREY });
  fbox(s, 'bundle 4 MB，g ＝ 0，期限 T ＝ 30 s，Buffer 上限 M ＝ 10 MB，H 是 hot spot', { y: 6.0, fontSize: 22 });
}

// 1-4 背景
{
  const s = page('背景：前面的包已經排好的東西', '前面的包占掉一些連線時段，也占著節點的 Buffer',
    '這一包規劃之前，前面的包已經排定。它們留下兩種背景：第一，每條 contact 的已預約時段 F_c，例子中 A→H 在 11 到 13 秒已有別的包在傳。第二，每個節點的 Buffer 占用曲線 O_n(t)，例子中 S 從 7 秒起有 8 MB，A 在 8 到 11 秒有 9 MB。注意背景是整段時間的曲線，不是某一刻的快照。這一包必須避開預約時段，而且在每個節點、每一時刻，背景加上這一包不能超過 10 MB。');
  const G = gantt(s, { x: 0.4, y: 1.9, lw: 1.6, w: 4.4, rh: 0.75, t0: 0, t1: 20, rows: [{ name: 'c_1', win: [0, 20] }, { name: 'c_2', win: [2, 20] }, { name: 'c_3', win: [0, 20] }, { name: 'c_4', win: [10, 20] }], ticks: [0, 5, 10, 15, 20] });
  gbar(s, G, 1, 11, 13, C.ORANGE, '', {});
  T(s, '已預約 [11, 13)', { x: G.X(11) - 0.9, y: G.RY(1) - 0.25, w: 2.2, h: 0.3, fontSize: 14, color: C.ORANGE, align: 'center' });
  T(s, '已預約時段 F_c', { x: 0.6, y: 1.65, w: 4, h: 0.3, fontSize: 18, bold: true });
  // O_S
  const A1 = axes(s, { x: 7.3, y: 2.0, w: 5.0, h: 1.4, t0: 0, t1: 20, v1: 12, vticks: [0, 10], ticks: [0, 7, 20], tfs: 13 });
  area(s, A1, [[7, 0], [7, 8], [20, 8], [20, 0]], C.LIGHT, { lineColor: C.GREY });
  hline(s, A1, 10, { width: 1.25 }, 'M');
  T(s, 'O_S(t)：S 的背景（8 MB）', { x: 7.3, y: 1.6, w: 5, h: 0.3, fontSize: 18, bold: true });
  const A2 = axes(s, { x: 7.3, y: 4.3, w: 5.0, h: 1.4, t0: 0, t1: 20, v1: 12, vticks: [0, 10], ticks: [0, 8, 11, 20], tfs: 13 });
  area(s, A2, [[8, 0], [8, 9], [11, 9], [11, 0]], C.LIGHT, { lineColor: C.GREY });
  hline(s, A2, 10, { width: 1.25 }, 'M');
  T(s, 'O_A(t)：A 的背景（9 MB）', { x: 7.3, y: 3.9, w: 5, h: 0.3, fontSize: 18, bold: true });
  fbox(s, '已預約時段 F_c　　背景占用 O_n(t)（整段時間的曲線）', { y: 6.15, h: 0.8 });
}

// 1-5 邊收邊送
{
  const s = page('邊收邊送：送出去的不能比收到的多', '中繼一邊收一邊轉送；下一跳傳得比較短時，要晚一點才開始送',
    '邊收邊送的規則：任何時刻，中繼已送出的量不能超過已收到的量。兩條線都是斜直線。左圖是下一跳的傳輸時間 τ_2 不比 τ_1 短，收一開始就能送，送的線一直在收的線下方。右圖是下一跳的傳輸時間比較短，如果收一開始就送，送的線會超過收的線，所以要晚 Δ 才開始，Δ 是兩邊傳輸時間的差。兩種情況合寫成下一跳出發時間的下界。兩條線中間的差，就是這一包在中繼的占用。');
  const panel = (x, title, tr, ts, sd) => {
    const A = axes(s, { x, y: 2.2, w: 5.0, h: 2.6, t0: 0, t1: 10, v1: 4.6, ticks: [], noV: false });
    T(s, title, { x, y: 1.75, w: 5.5, h: 0.35, fontSize: 20, bold: true });
    hline(s, A, 4, { color: C.GREY, dashType: 'dash', width: 1 }, 'S');
    area(s, A, [[1, 0], [1 + tr, 4], [sd + ts, 4], [sd, 0]], C.BLUE3, { lineColor: C.BLUE3, tr: 0 });
    pl(s, A, [[0, 0], [1, 0], [1 + tr, 4], [10, 4]], { color: C.BLUE, width: 3 });
    pl(s, A, [[sd, 0], [sd + ts, 4]], { color: C.ORANGE, width: 3 });
    T(s, '已收', { x: A.X(1 + tr * 0.45) - 1.1, y: A.Y(2.4) - 0.2, w: 1.0, h: 0.35, fontSize: 16, color: C.BLUE, bold: true, align: 'right' });
    T(s, '已送', { x: A.X(sd + ts * 0.6) + 0.1, y: A.Y(2.0) - 0.1, w: 1.0, h: 0.35, fontSize: 16, color: C.ORANGE, bold: true });
    line(s, A.X(1), A.Y(0), A.X(1), A.Y(0) + 0.15, { color: C.INK }); T(s, 'h', { x: A.X(1) - 0.3, y: A.Y(0) + 0.12, w: 0.6, h: 0.3, fontSize: 16, align: 'center' });
    T(s, 's_2', { x: A.X(sd) - 0.3, y: A.Y(0) + 0.38, w: 0.6, h: 0.3, fontSize: 16, align: 'center', color: C.ORANGE });
    line(s, A.X(sd), A.Y(0), A.X(sd), A.Y(0) + 0.4, { color: C.ORANGE, width: 1 });
    return A;
  };
  panel(0.9, 'τ_2 ≥ τ_1：收一開始就能送（Δ ＝ 0）', 3, 6, 1);
  const A = panel(7.2, 'τ_2 < τ_1：要晚 Δ 才開始送', 6, 3, 4);
  T(s, '藍色區域 ＝ 這一包在中繼的占用', { x: 0.9, y: 5.25, w: 11, h: 0.4, fontSize: 18, color: C.BLUE });
  fbox(s, 's_{i+1} ≥ h_i ＋ Δ，　Δ ＝ max(0, τ_i − τ_{i+1})，　h_i ＝ s_i ＋ d_i（中繼開始收）', { y: 5.85, fontSize: 24 });
}

// 1-6 來源占用
{
  const s = page('這一包在來源的占用', '從產生起整包在手上，開始送之後才慢慢減少',
    '來源從產生時間 g 開始就持有整包 S，一直到第一跳出發 s_1。開始送之後，已送出的部分就不占 Buffer，所以占用從 S 線性降到 0，在 s_1＋τ_1 送完。出發越晚，整包占著的時間越長。');
  const A = axes(s, { x: 1.5, y: 2.0, w: 9.5, h: 3.0, t0: 0, t1: 10, v1: 5, ticks: [], xlabel: '時間' });
  area(s, A, [[1, 0], [1, 4], [5, 4], [8, 0]], C.BLUE3, { lineColor: C.BLUE3 });
  pl(s, A, [[0, 0], [1, 0], [1, 4], [5, 4], [8, 0], [10, 0]], { color: C.BLUE, width: 3 });
  [[1, 'g'], [5, 's_1'], [8, 's_1＋τ_1']].forEach(([t, l]) => { line(s, A.X(t), A.Y(0), A.X(t), A.Y(0) + 0.12, { color: C.INK }); T(s, l, { x: A.X(t) - 0.8, y: A.Y(0) + 0.12, w: 1.6, h: 0.35, fontSize: 18, align: 'center' }); });
  T(s, 'S', { x: A.X(0) - 0.6, y: A.Y(4) - 0.18, w: 0.5, h: 0.36, fontSize: 18, align: 'right' }); line(s, A.X(0), A.Y(4), A.X(1), A.Y(4), { color: C.GREY, dashType: 'dash', width: 1 });
  T(s, '整包等著', { x: A.X(1.6), y: A.Y(4) + 0.2, w: 2.6, h: 0.4, fontSize: 18, color: C.BLUE });
  T(s, '邊送邊減少', { x: A.X(6.3), y: A.Y(2.6), w: 2.0, h: 0.4, fontSize: 18, color: C.BLUE });
  fbox(s, 'q_src(t) ＝ S − S·ramp(t; s_1, s_1＋τ_1)，　t ≥ g', { y: 5.95 });
}

// 1-7 中繼占用
{
  const s = page('這一包在中繼的占用', '占用 ＝ 已收 − 已送；接著送是三角形，收完要等就是梯形',
    '中繼的占用是已收減已送。左圖：前一跳出發得夠晚，中繼收的同時就能送，兩條斜線之間是一個三角形，高度由前後速率決定，等速時高度是 0。右圖：前一跳出發太早，中繼收完之後要等下一跳的 contact 開放，中間整包停著，形狀是梯形。這兩種情況在第四部分的 Buffer 判定裡會分開處理。');
  const pnl = (x, title, pts, recv, send, lab) => {
    const A = axes(s, { x, y: 2.3, w: 5.0, h: 2.4, t0: 0, t1: 10, v1: 4.6, ticks: [] });
    T(s, title, { x, y: 1.8, w: 5.6, h: 0.4, fontSize: 20, bold: true });
    area(s, A, pts, C.BLUE3, { lineColor: C.BLUE });
    pl(s, A, pts.concat([pts[0]]), { color: C.BLUE, width: 2.5 });
    T(s, lab, { x: A.X(5) - 2.3, y: A.Y(0) + 0.15, w: 4.6, h: 0.35, fontSize: 15, align: 'center', color: C.GREY });
  };
  pnl(0.9, '接著送：三角形', [[1, 0], [3, 2], [5, 0]], 0, 0, '收 1–3，送 1–5（τ_1 ＝ 2、τ_2 ＝ 4）');
  pnl(7.2, '收完要等：梯形', [[1, 0], [3, 4], [6, 4], [10, 0]], 0, 0, '收 1–3，等到 6 才送，送 6–10');
  fbox(s, 'q_i(t) ＝ S·ramp(t; h_i, E_i) − S·ramp(t; s_{i+1}, s_{i+1}＋τ_{i+1})，　E_i ＝ h_i ＋ τ_i（收完）', { y: 5.6, fontSize: 22, h: 0.8 });
  T(s, '三角形高度 ＝ S(1 − min(r_1, r_2) / max(r_1, r_2))；r_1 ＝ r_2 時為 0', { x: 0.8, y: 6.55, w: 11.7, h: 0.4, fontSize: 18, color: C.GREY });
}

// 1-8 目的地
{
  const s = page('這一包在目的地的占用', '目的地是 hot spot：收完就交付，Buffer 不設上限，不用檢查',
    '目的地只收不送，收的期間占用從 0 升到 S，收完的瞬間交付，占用歸零。本研究沿用黃文龍學長的設定，目的地是 hot spot，Buffer 沒有上限，所以目的地不做 Buffer 檢查，只檢查時間。');
  const A = axes(s, { x: 1.5, y: 2.0, w: 9.5, h: 2.8, t0: 0, t1: 10, v1: 5, ticks: [] });
  area(s, A, [[3, 0], [7, 4], [7, 0]], C.GREEN2, { lineColor: C.GREEN });
  pl(s, A, [[0, 0], [3, 0], [7, 4]], { color: C.GREEN, width: 3 });
  line(s, A.X(7), A.Y(4), A.X(7), A.Y(0), { color: C.GREEN, width: 3, dashType: 'dash' });
  [[3, 'h_k'], [7, 'E_k']].forEach(([t, l]) => T(s, l, { x: A.X(t) - 0.6, y: A.Y(0) + 0.12, w: 1.2, h: 0.35, fontSize: 18, align: 'center' }));
  T(s, '收完交付，歸零', { x: A.X(7.2), y: A.Y(3.2), w: 2.6, h: 0.4, fontSize: 18, color: C.GREEN });
  fbox(s, 'q_dst(t) ＝ S·ramp(t; h_k, E_k)，h_k ≤ t < E_k；　v_k ∈ H 不檢查 Buffer', { y: 5.8 });
}

// 1-9 限制式總表
{
  const s = page('限制式總表與目標', '七條限制全部成立，才是可行排程；目標是最早送達',
    '前面講的整理成七條限制式。第 4 條是邊收邊送的因果條件。第 6 條是 Buffer：來源與中繼，每一時刻背景加這一包不超過 M，跳變點兩側都要成立。第 7 條是路徑不重複經過節點，下一頁說明理由。');
  tbl(s, [['#', '限制', '式子'],
    ['1', '產生後才能送', 's_1 ≥ g'],
    ['2', 'contact 開放期間內傳完', 'a_c ≤ s_i，s_i ＋ τ_i ≤ b_c'],
    ['3', '不撞到已預約時段', '[s_i, s_i＋τ_i) 與 F_c 不相交'],
    ['4', '邊收邊送因果', 's_{i+1} ≥ h_i ＋ Δ'],
    ['5', '期限前送達', 's_k ＋ τ_k ＋ d_k ≤ T'],
    ['6', 'Buffer', 'O_n(t) ＋ q_n(t) ≤ M，n ∉ H，所有 t'],
    ['7', '路徑不重複經過節點', 'src, v_1, …, v_k 兩兩相異；v_k ∈ H']],
    { x: 0.8, y: 1.8, w: 11.7, colW: [0.7, 4.2, 6.8], fs: 19, alignCol: ['center', 'left', 'left'] });
  fbox(s, '目標：min A ＝ s_k ＋ τ_k ＋ d_k', { y: 6.3, h: 0.7 });
}

// 1-10 為什麼不重複
{
  const s = page('為什麼路徑不重複經過節點', '邊收邊送時，同一包同時分布在好幾個節點；繞回來會和自己疊在一起',
    '邊收邊送下，同一包會同時在好幾個節點上：B 還在送，C 已經在收。路徑若繞回 B，回來時 B 可能還沒送完第一次的資料，B 上這一包的占用要兩段相加，現在的判定一次只算一段，去重和證明也都要重做。DTN 路由的慣例是禁止繞回，FEAP-CB 原文寫明終點已走過的 contact 不考慮，理由是 to avoid loops。允許繞回的是 Jain 等 2004 的線性規劃：資料可以先存到 storage 較多的鄰居再回來；那是流量模型，整包收完才送，同一份資料同一時間只在一個節點。禁止繞回的代價是排除「暫放在鄰居」這類解，列為研究限制與未來工作。');
  const A = axes(s, { x: 1.0, y: 2.1, w: 6.0, h: 2.4, t0: 0, t1: 12, v1: 4.6, ticks: [], xlabel: 'B 上的時間' });
  area(s, A, [[1, 0], [3, 2], [5, 0]], C.BLUE3, { lineColor: C.BLUE });
  area(s, A, [[3.5, 0], [5.5, 2], [7.5, 0]], C.ORANGE2, { lineColor: C.ORANGE, tr: 30 });
  T(s, '第一次經過 B', { x: A.X(0.3), y: A.Y(2.9), w: 2.2, h: 0.35, fontSize: 16, color: C.BLUE });
  T(s, '繞回 B', { x: A.X(5.4), y: A.Y(2.9), w: 1.6, h: 0.35, fontSize: 16, color: C.ORANGE });
  T(s, '重疊', { x: A.X(4.1), y: A.Y(0.9), w: 0.8, h: 0.35, fontSize: 16, bold: true, color: C.RED });
  items(s, ['FEAP-CB：終點已走過的 contact 不考慮（to avoid loops）', '允許繞回的是流量模型（Jain 等 2004）：同一份資料同一時間只在一個節點', '（代價：排除「暫放在鄰居」的解 → 列為研究限制）'],
    { x: 7.4, y: 2.0, gap: 1.05, fs: 20, w: 5.5 });
  fbox(s, '限制式 7：src, v_1, …, v_k 兩兩相異', { y: 5.9 });
}
