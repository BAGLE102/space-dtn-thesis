const L = require('./lib');
const { pres, C, T, page, section, box, rbox, fbox, line, arrow, rect, polygon, tbl, items, axes, pl, area, hline, vmark, gantt, gbar, node, edge, numline, seg, legend } = L;
const { exNet } = require('./p1');

section('第三部分', 'Label 與延伸一跳', '小迴圈怎麼往前走', '第三部分拆開小迴圈：Label 是什麼、怎麼延伸一跳。');

// 3-1 為什麼記一段時間
{
  const s = page('為什麼 Label 要記一段時間？', '前一跳越早出發，不一定越好',
    '先看一個小例子。A 經中繼 B 送到 C，bundle 5 MB，B 的 Buffer 上限 10 MB，兩條連線都是 1 MB/s，傳播延遲 1 秒。B 在 5 到 8 秒有別的包占 8 MB，B→C 到 10 秒才開放。前一跳在 0 秒出發：B 在 1 到 6 秒收完整包，要等到 10 秒才能送，第 6 秒占用 8 加 5 等於 13，超過。前一跳在 9 秒出發：B 在 10 到 15 秒邊收邊送，等速時占用 0，可行。程式確認：前一跳在 5 到 9 秒出發都可行。只記最早出發時間的做法只會試 0 秒，會判定不可行而漏掉這個解。');
  const G = gantt(s, { x: 0.5, y: 1.9, lw: 3.2, w: 8.8, rh: 0.72, t0: 0, t1: 20, ticks: [0, 1, 5, 6, 8, 10, 15, 20],
    rows: [{ name: 'B 的背景' }, { name: 'B→C 開放', win: [10, 20] }, { name: 'A 在 0 秒出發：B 收' }, { name: 'A 在 9 秒出發：B 收' }] });
  gbar(s, G, 0, 5, 8, C.GREY, '8 MB');
  gbar(s, G, 2, 1, 6, C.RED, '收 5 MB');
  rect(s, G.X(6), G.RY(2) + G.rh * 0.38, G.X(10) - G.X(6), G.rh * 0.24, C.PINK, { lineColor: C.RED, dash: 'dash' });
  T(s, '整包等到 10', { x: G.X(6), y: G.RY(2) - 0.12, w: G.X(10) - G.X(6), h: 0.3, fontSize: 13, align: 'center', color: C.RED });
  gbar(s, G, 3, 10, 15, C.GREEN, '邊收邊送');
  T(s, '第 6 秒：8＋5＝13 > 10　超過', { x: G.X(10) + 0.15, y: G.RY(2) + 0.12, w: 4.4, h: 0.5, fontSize: 18, bold: true, color: C.RED });
  T(s, '占用 0　可行', { x: G.X(15) + 0.15, y: G.RY(3) + 0.12, w: 2.4, h: 0.5, fontSize: 18, bold: true, color: C.GREEN });
  T(s, 'S ＝ 5 MB，M ＝ 10 MB，速率皆 1 MB/s，d ＝ 1 s', { x: 0.8, y: 5.35, w: 11.7, h: 0.4, fontSize: 18, color: C.GREY });
  fbox(s, '只記最早出發（0 秒）會漏解 → Label 記一段可以出發的時間', { y: 5.95, h: 0.85 });
}

// 3-2 Label 定義
{
  const s = page('Label 的定義', 'Label ＝ 走到某條 contact 時，這條 contact 上「所有能出發的時間」',
    'Label 記三樣東西：最後走到的 contact c、在 c 上一段可以出發的時間 [lo, hi]、以及前一個 Label，用來回推路徑。這一段裡的每一個出發時間，都已經通過到目前為止的所有檢查。排序值 key 是在 lo 出發時，c 的終點收完的時間，也就是這個 Label 最早能讓下一個節點收完的時間。佇列依 key 由小到大取出。');
  const x0 = 1.2, x1 = 11.8, yb = 3.6;
  arrow(s, x0, yb, x1, yb, { color: C.INK, width: 1.5 });
  T(s, '時間', { x: x1 - 0.2, y: yb + 0.1, w: 0.8, h: 0.35, fontSize: 16, color: C.GREY });
  rect(s, 1.8, yb - 0.6, 8.6, 0.6, C.LIGHT, { lineColor: C.EDGE });
  T(s, 'contact c 開放', { x: 1.8, y: yb - 1.05, w: 3, h: 0.4, fontSize: 18, color: C.GREY });
  rect(s, 3.6, yb - 0.6, 3.2, 0.6, C.BLUE);
  T(s, '可以出發的時間', { x: 3.6, y: yb - 0.6, w: 3.2, h: 0.6, fontSize: 18, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle' });
  T(s, 'lo', { x: 3.3, y: yb + 0.05, w: 0.6, h: 0.4, fontSize: 22, align: 'center' });
  T(s, 'hi', { x: 6.5, y: yb + 0.05, w: 0.6, h: 0.4, fontSize: 22, align: 'center' });
  // key
  rect(s, 3.6 + 0.9, yb + 0.7, 2.4, 0.4, C.BLUE2);
  T(s, '在 lo 出發 → 收完', { x: 4.5, y: yb + 0.7, w: 2.4, h: 0.4, fontSize: 15, align: 'center', valign: 'middle' });
  line(s, 3.6, yb + 0.9, 4.5, yb + 0.9, { color: C.GREY, dashType: 'dash', width: 1 });
  T(s, 'key', { x: 6.9, y: yb + 0.7, w: 0.8, h: 0.4, fontSize: 20, bold: true, color: C.BLUE, valign: 'middle' });
  fbox(s, 'L ＝ (c, [lo, hi], pred)　　key(L) ＝ lo ＋ τ_c ＋ d_c', { y: 5.75, fontSize: 28 });
}

// 3-3 例子：從 S 出發
{
  const s = page('例子：從 S 出發的第一批 Label', 'S 有兩條路，各建一個 Label，放進佇列',
    '例子從 S 出發。S 往 A 的 c1 可以在 0 到 6 秒出發，往 B 的 c3 可以在 0 到 5 秒出發。為什麼右端是 6 和 5，是來源的 Buffer 算出來的：S 從 7 秒起有 8 MB 背景，這一包如果太晚才送，會在 S 上和背景疊在一起超過 10 MB，第四部分會算。排序值：c1 是 0＋2＋1＝3，c3 是 0＋4＋1＝5。佇列先取出排序值 3 的 c1。');
  exNet(s, { hl: ['c1', 'c3'] });
  tbl(s, [['Label', '可出發時間', '排序值 key'],
    ['(c_1, [0, 6], 無)', '[0, 6]', '0＋2＋1 ＝ 3'],
    ['(c_3, [0, 5], 無)', '[0, 5]', '0＋4＋1 ＝ 5']],
    { x: 8.3, y: 2.0, w: 4.8, colW: [2.0, 1.2, 1.6], fs: 16 });
  T(s, '右端 6、5 來自來源 S 的 Buffer\n（第四部分計算）', { x: 8.3, y: 4.5, w: 4.8, h: 0.9, fontSize: 18, color: C.GREY });
  fbox(s, '佇列：key 3（c_1）、key 5（c_3）→ 先取 c_1', { y: 6.0, h: 0.8 });
}

// 3-4 三道篩選
{
  const s = page('延伸一跳：三道篩選', '從取出的 Label 往下一條 contact 走，要過三關',
    '從佇列取出 L₁，對下一個節點出發的每條 contact c₂，要決定 c₂ 上哪些出發時間可以用。第一關只看時間：contact 開著、期限前送到、不撞到已預約時段、而且符合邊收邊送的因果條件。第二關看中繼節點的 Buffer，這是最難的一關，第四部分專門講。第三關去重，已經有別的 Label 涵蓋的部分扣掉。剩下的每一段建成新的 Label。');
  const st = [['① 時間', 'contact 開著\n期限前送到\n不撞預約'], ['② Buffer', '中繼節點\n不超過 M\n（第四部分）'], ['③ 去重', '別的 Label\n已涵蓋的\n扣掉']];
  box(s, '取出 L_1\n（在 c_1 上）', 0.4, 2.4, 2.0, 1.3, { line: { color: C.BLUE, width: 2 } });
  st.forEach((r, i) => {
    const x = 2.9 + i * 2.9;
    box(s, r[0], x, 2.4, 2.4, 0.7, { bold: true, fontSize: 24, fill: { color: C.BLUE3 }, line: { color: C.BLUE, width: 1.5 } });
    T(s, r[1], { x, y: 3.2, w: 2.4, h: 1.3, fontSize: 18, align: 'center', color: C.GREY });
    arrow(s, x - 0.5, 2.75, x, 2.75);
  });
  arrow(s, 11.1, 2.75, 11.4, 2.75);
  box(s, '新 Label\n放回佇列', 11.4, 2.4, 1.6, 1.3, { fill: { color: C.GREEN2 } });
  fbox(s, '剩下的每一段 [α, β] → 新 Label (c_2, [α, β], L_1)', { y: 5.6 });
}

// 3-5 篩選①：一般
{
  const s = page('篩選①：時間', '先看時間：要在前一跳之後、contact 開著、期限前送到、不撞到預約',
    '候選區間 D 的左端 head 是因果條件：前一跳最早在 lo₁ 出發，中繼在 lo₁＋d₁ 開始收，再加上 Δ。也不能早於 contact 開放的 a。右端是 contact 結束前要傳完，也就是 b − τ₂，以及期限前要送到，也就是 T − τ₂ − d₂。最後，已預約時段 [x, y) 會擋掉 (x − τ₂, y) 這些出發時間，因為在那裡出發，傳輸期間會和別人重疊。');
  const X = L.numline(s, { x: 1.2, y: 3.6, w: 10.5, t0: 0, t1: 20, ticks: [], label: '出發時間 s' });
  rect(s, X(2), 2.55, X(18) - X(2), 0.35, C.LIGHT, { lineColor: C.EDGE }); T(s, 'contact 開放 [a, b]', { x: X(2), y: 2.1, w: 4, h: 0.35, fontSize: 16, color: C.GREY });
  rect(s, X(11), 2.55, X(13) - X(11), 0.35, C.ORANGE); T(s, '已預約 [x, y)', { x: X(10.2), y: 2.1, w: 2.4, h: 0.35, fontSize: 16, color: C.ORANGE });
  seg(s, X, 3, 7, 3.6, C.BLUE, { h: 0.32 }); seg(s, X, 13, 15, 3.6, C.BLUE, { h: 0.32 });
  rect(s, X(7), 3.6 - 0.16, X(13) - X(7), 0.32, 'FFFFFF', { lineColor: C.RED, dash: 'dash' });
  T(s, '(x − τ_2, y)：會重疊', { x: X(7), y: 3.95, w: X(13) - X(7), h: 0.35, fontSize: 16, color: C.RED, align: 'center' });
  [[3, 'head'], [7, 'x − τ_2'], [13, 'y'], [15, 'b − τ_2']].forEach(([t, l]) => T(s, l, { x: X(t) - 0.8, y: 4.3, w: 1.6, h: 0.35, fontSize: 16, align: 'center' }));
  T(s, '藍色 ＝ 候選區間 D', { x: 1.2, y: 4.85, w: 4, h: 0.35, fontSize: 18, color: C.BLUE, bold: true });
  fbox(s, 'D ＝ [max(a, head), min(b − τ_2, T − τ_2 − d_2)] − ∪ (x − τ_2, y)\nhead ＝ lo_1 ＋ d_1 ＋ Δ', { y: 5.45, h: 1.2, fontSize: 22 });
}

// 3-6 篩選①：例子
{
  const s = page('例子：A→H（c_2）的候選區間', 'c_2 可用的出發時間：[2, 7] ∪ [13, 16]',
    '從 c1 的 Label [0, 6] 延伸到 c2。head ＝ 0＋1＋0 ＝ 1，Δ 是 0，因為 c2 的傳輸時間 4 秒比 c1 的 2 秒長。c2 在 2 秒開放，所以左端是 2。右端：20 − 4 ＝ 16，期限 30 − 4 − 1 ＝ 25，取 16。已預約 [11, 13) 擋掉 (7, 13)。結果是 [2, 7] 和 [13, 16] 兩段。');
  tbl(s, [['項目', '算式', '值'],
    ['head', 'lo_1 ＋ d_1 ＋ Δ ＝ 0 ＋ 1 ＋ max(0, 2 − 4)', '1'],
    ['左端', 'max(a ＝ 2, head ＝ 1)', '2'],
    ['右端', 'min(20 − 4, 30 − 4 − 1)', '16'],
    ['擋掉', '已預約 [11, 13) → (11 − 4, 13)', '(7, 13)']],
    { x: 0.8, y: 1.85, w: 11.7, colW: [1.6, 7.6, 2.5], fs: 20, alignCol: ['center', 'left', 'center'] });
  const X = L.numline(s, { x: 1.2, y: 5.1, w: 10.5, t0: 0, t1: 20, ticks: [0, 2, 7, 13, 16, 20], label: 'c_2 出發時間' });
  seg(s, X, 2, 7, 5.1, C.BLUE, { lab: '[2, 7]', tc: C.BLUE }); seg(s, X, 13, 16, 5.1, C.BLUE, { lab: '[13, 16]', tc: C.BLUE });
  rect(s, X(7), 5.1 - 0.15, X(13) - X(7), 0.3, 'FFFFFF', { lineColor: C.RED, dash: 'dash' });
  fbox(s, 'D ＝ [2, 7] ∪ [13, 16]', { y: 6.05, h: 0.8 });
}

// 3-7 前一跳取最晚：一般
{
  const s = page('前一跳取「趕得上的最晚出發」', '下一跳在 s 出發時，前一跳越晚出發，中繼越不擠',
    '判定下一跳出發時間 s 能不能用時，前一跳的出發時間有一段可以選。前一跳越早出發，中繼越早收到，要在中繼停越久，占用越大，像左圖的梯形。前一跳越晚，中繼收到就能送，占用最小，像右圖的三角形。但前一跳不能晚於 hi₁，也不能晚到違反因果條件 s ≥ a＋d₁＋Δ。所以取 a* ＝ min(hi₁, s − d₁ − Δ)。只要 a* 不行，前一跳任何出發時間都不行（引理 5.4），所以只檢查這一點。');
  const pnl = (x, title, pts, col, fill) => {
    const A = axes(s, { x, y: 2.3, w: 5.0, h: 2.2, t0: 0, t1: 10, v1: 4.6, ticks: [] });
    T(s, title, { x, y: 1.8, w: 5.6, h: 0.4, fontSize: 20, bold: true, color: col });
    area(s, A, pts, fill, { lineColor: col });
    pl(s, A, pts.concat([pts[0]]), { color: col, width: 2.5 });
    vmark(s, A, 6, 's');
    return A;
  };
  pnl(0.9, '前一跳早出發：等很久', [[1, 0], [5, 4], [6, 4], [8, 0]], C.RED, C.PINK);
  pnl(7.2, '前一跳取最晚：接著送', [[4, 0], [6, 2], [8, 0]], C.GREEN, C.GREEN2);
  T(s, '中繼占用（同一個下一跳出發 s）', { x: 0.9, y: 4.95, w: 8, h: 0.4, fontSize: 18, color: C.GREY });
  fbox(s, 'a^*(s) ＝ min(hi_1, s − d_1 − Δ)', { y: 5.55, fontSize: 30 });
  T(s, '更晚會違反因果條件；a^* 不行 → 前一跳怎麼選都不行（引理 5.4）', { x: 0.8, y: 6.55, w: 11.7, h: 0.4, fontSize: 18, color: C.GREY });
}

// 3-8 前一跳取最晚：例子
{
  const s = page('例子：c_2 上的兩個出發時間', 's 不大時，前一跳跟著 s 走；s 太晚時，前一跳卡在 hi_1',
    '用 c2 的兩個候選出發時間看 a* 怎麼取。s ＝ 2：a* ＝ min(6, 2 − 1 − 0) ＝ 1，S 在 1 秒出發，A 在 2 到 4 秒收，同時 2 到 6 秒往 H 送，收送接著。s ＝ 13：a* ＝ min(6, 12) ＝ 6，前一跳最晚只能在 6 秒出發，A 在 7 到 9 秒收完，要等到 13 秒才送。分界點 σ ＝ hi₁ ＋ d₁ ＋ Δ ＝ 7：s 不超過 7 時前一跳不受限，超過 7 就被 hi₁ 卡住。這個分界點在第四部分決定用哪一種 Buffer 判定。');
  const G = gantt(s, { x: 0.4, y: 1.9, lw: 3.0, w: 9.4, rh: 0.7, t0: 0, t1: 20, ticks: [0, 1, 2, 4, 6, 7, 9, 13, 17, 20],
    rows: [{ name: 's＝2：S→A 送' }, { name: 's＝2：A→H 送' }, { name: 's＝13：S→A 送' }, { name: 's＝13：A→H 送' }] });
  gbar(s, G, 0, 1, 2, C.BLUE, '');
  gbar(s, G, 1, 2, 6, C.ORANGE, '');
  gbar(s, G, 2, 6, 7, C.BLUE, '');
  gbar(s, G, 3, 13, 17, C.ORANGE, '');
  T(s, 'a^* ＝ 1', { x: G.X(2) + 0.1, y: G.RY(0) + 0.1, w: 2, h: 0.5, fontSize: 18, valign: 'middle' });
  T(s, 'a^* ＝ 6（卡在 hi_1）', { x: G.X(7) + 0.1, y: G.RY(2) + 0.1, w: 3.5, h: 0.5, fontSize: 18, valign: 'middle', color: C.RED });
  T(s, 'A 收 7–9，等到 13', { x: G.X(7) + 0.1, y: G.RY(3) + 0.1, w: 3.0, h: 0.5, fontSize: 16, valign: 'middle', color: C.GREY });
  fbox(s, 'σ ＝ hi_1 ＋ d_1 ＋ Δ ＝ 6 ＋ 1 ＋ 0 ＝ 7：s ≤ σ 前一跳不受限；s > σ 卡在 hi_1', { y: 5.75, fontSize: 22 });
}

// 3-9 去重
{
  const s = page('篩選③：去重', '同一條 contact、同一段時間，已經有限制更少的 Label 走過，就不用再走',
    '每條 contact 記錄已經建立過的 Label：它的時間區間，以及它經過、而且在禁止名單 θ 裡的節點集合 V。新 Label 要建立時，若某筆舊紀錄的集合 V′ 是新集合 V 的子集，舊 Label 受的限制比較少，之後能走的路不會比新的少，所以把舊紀錄的區間從新 Label 扣掉。若兩個集合互不包含，例如一個是 {A}、一個是 {B}，兩個都要保留。扣除時保留端點，結果一律是閉區間。θ 是空集合時 V 都是空的，去重就是單純扣掉已經走過的時間；例子網路每條 contact 只有一個 Label，不會用到去重。');
  const row = (y, title, oldI, newI, res, oldV, newV) => {
    T(s, title, { x: 0.6, y: y - 0.05, w: 4.4, h: 0.4, fontSize: 20, bold: true });
    const X = t => 1.2 + t / 20 * 6.0;
    rect(s, X(oldI[0]), y + 0.45, X(oldI[1]) - X(oldI[0]), 0.35, C.GREY); T(s, '舊 ' + oldV, { x: X(oldI[1]) + 0.1, y: y + 0.45, w: 1.6, h: 0.35, fontSize: 16, valign: 'middle' });
    rect(s, X(newI[0]), y + 0.95, X(newI[1]) - X(newI[0]), 0.35, C.BLUE2); T(s, '新 ' + newV, { x: X(newI[1]) + 0.1, y: y + 0.95, w: 1.8, h: 0.35, fontSize: 16, valign: 'middle' });
    T(s, res, { x: 8.3, y: y + 0.45, w: 4.6, h: 0.85, fontSize: 18, valign: 'middle', color: C.BLUE });
  };
  row(1.85, '情況一：V′ ⊆ V', [0, 8], [4, 12], '{A} ⊆ {A, B}\n→ 新 Label 只留 [8, 12]', 'V′ ＝ {A}', 'V ＝ {A, B}');
  row(3.45, '情況二：互不包含', [0, 8], [4, 12], '{A}、{B} 互不包含\n→ 兩個都保留', 'V′ ＝ {A}', 'V ＝ {B}');
  fbox(s, '舊紀錄 (V′, I)，V′ ⊆ V ⇒ 新 Label 扣掉 I（保留端點）；V ＝ 已經過 ∩ θ', { y: 5.45, fontSize: 22 });
  T(s, '依據：elementary SPPRC 的子集支配（Irnich & Desaulniers 2005）', { x: 0.8, y: 6.5, w: 11.7, h: 0.4, fontSize: 18, color: C.GREY });
}

// 3-10 回推
{
  const s = page('回推：得到每一跳的出發時間', '到目的地後倒著推：最後一跳取最早，前面每一跳取趕得上的最晚',
    '取到目的地的 Label 後，從最後一跳往前推。最後一跳取 lo，也就是最早出發。往前每一跳都用和 Buffer 判定同一個公式 a*，取趕得上的最晚出發。所以回推出來的排程，就是 Buffer 判定時假設的那一組，一定可行。例子：c2 取 lo ＝ 2，c1 取 min(6, 2 − 1 − 0) ＝ 1，送達時間 2＋4＋1 ＝ 7。');
  const P = { S: [1.6, 2.9], A: [5.6, 2.9], H: [9.6, 2.9] };
  edge(s, P.S, P.A, 'c_1：s_1 ＝ 1', { fs: 20, w: 3, line: { color: C.BLUE, width: 3 }, color: C.BLUE });
  edge(s, P.A, P.H, 'c_2：s_2 ＝ 2', { fs: 20, w: 3, line: { color: C.BLUE, width: 3 }, color: C.BLUE });
  node(s, 'S', ...P.S); node(s, 'A', ...P.A); node(s, 'H', ...P.H, { fill: { color: C.GREEN2 } });
  arrow(s, 9.0, 3.85, 2.2, 3.85, { color: C.ORANGE, width: 2.5 });
  T(s, '倒著推', { x: 5.0, y: 3.95, w: 1.4, h: 0.4, fontSize: 18, color: C.ORANGE, align: 'center' });
  T(s, '例子：s_2 ＝ lo ＝ 2 → s_1 ＝ min(6, 2 − 1 − 0) ＝ 1 → 送達 2＋4＋1 ＝ 7', { x: 0.8, y: 4.6, w: 11.7, h: 0.45, fontSize: 22 });
  fbox(s, 's_k ＝ lo_k，　s_i ＝ min(hi_i, s_{i+1} − d_i − Δ)（i ＝ k−1, …, 1）', { y: 5.6, fontSize: 26 });
}

// 3-11 例子：整個搜尋過程
{
  const s = page('例子：整個搜尋過程', '佇列每次取最早的；第一個取到 hot spot 的 Label 就是答案',
    '把例子的小迴圈整個跑一次。第一步從 S 建立兩個 Label。第二步取出 key 3 的 c1，延伸到 c2，經過時間篩選和 A 的 Buffer 判定，剩下 [2, 5]，key 7。第三步取出 key 5 的 c3，延伸到 c4，得到 [10, 18]，key 13。第四步取出 key 7 的 c2，H 是 hot spot，結束。回推得到 S 在 1 秒、A 在 2 秒出發，7 秒送達。路徑沒有重複節點，大迴圈一圈就結束。c4 那個 Label 不用再處理，因為它的 key 13 比 7 晚。c2 的 [2, 5] 是怎麼從 [2, 7] ∪ [13, 16] 變來的，是第四部分的 Buffer 判定。');
  tbl(s, [['步', '取出（key）', '做了什麼', '放入佇列（key）'],
    ['1', '—', '從 S 建立', '(c_1, [0, 6])（3）、(c_3, [0, 5])（5）'],
    ['2', '(c_1, [0, 6])（3）', '延伸到 c_2：時間 → Buffer', '(c_2, [2, 5])（7）'],
    ['3', '(c_3, [0, 5])（5）', '延伸到 c_4', '(c_4, [10, 18])（13）'],
    ['4', '(c_2, [2, 5])（7）', 'H 是 hot spot → 結束', '—']],
    { x: 0.5, y: 1.85, w: 12.3, colW: [0.6, 3.0, 4.3, 4.4], fs: 19, hl: [4] });
  fbox(s, '答案：S →(1 秒) A →(2 秒) H，7 秒送達；路徑不重複 → 大迴圈結束', { y: 5.4, fontSize: 24 });
  T(s, '[2, 7] ∪ [13, 16] → [2, 5] 是 A 的 Buffer 判定的結果（第四部分）', { x: 0.8, y: 6.5, w: 11.7, h: 0.4, fontSize: 18, color: C.GREY });
}
