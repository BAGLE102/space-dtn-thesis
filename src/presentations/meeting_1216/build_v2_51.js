// 開會 v2.51（全部頁面比照步驟 3 簡化）：回應 12/16 會議（模型假設、剩餘空間、兩種情況、三角形推導、α/β）
const L = require('./lib');
const { pres, C, T, line, arrow, rect, tbl, axes, pl, area, hline, numline } = L;
const OUT = process.argv[2] || '/home/claude/m16/1230_Buffer判定與演算法說明_v2.51.pptx';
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

// 整頁：左式子、右一句話；half：左半頁，說明放在式子下面，右邊留給圖
const rows = (s, arr, o) => { o = o || {}; const gap = o.gap || 0.72, y0 = o.y || 2.05, cx = o.cx || 6.2;
  arr.forEach((r, i) => {
    T(s, r[0], { x: 1.2, y: y0 + i * gap, w: cx - 1.4, h: 0.55, fontSize: 24, valign: 'middle' });
    if (r[1]) T(s, r[1], { x: cx, y: y0 + i * gap, w: 12.7 - cx, h: 0.55, fontSize: 22, color: C.GREY, valign: 'middle' });
  }); };
const half = (s, arr, o) => { o = o || {}; const gap = o.gap || 1.15, y0 = o.y || 2.05;
  arr.forEach((r, i) => {
    T(s, r[0], { x: 0.9, y: y0 + i * gap, w: 6.3, h: 0.5, fontSize: o.fs || 23, valign: 'middle' });
    if (r[1]) T(s, r[1], { x: 0.9, y: y0 + 0.5 + i * gap, w: 6.3, h: 0.38, fontSize: 18, color: C.GREY, valign: 'middle' });
  }); };
const result = (s, str, o) => T(s, str, Object.assign({ x: 0.6, y: 5.95, w: 12.1, h: 0.65, fontSize: 27, bold: true, color: C.RED, align: 'center', valign: 'middle' }, o));

const tag = (s, str) => T(s, str, { x: 9.9, y: 0.38, w: 2.8, h: 0.5, fontSize: 20, bold: true, color: C.GREY, align: 'right', valign: 'middle' });

// 1 封面
{
  const s = pres.addSlide({ masterName: 'COVER' });
  T(s, '考量 Contact 預約與節點 Buffer 限制之\nDTN 逐包最早抵達路由與排程', { x: 0.8, y: 1.6, w: 11.7, h: 1.8, fontSize: 40, bold: true, align: 'center', valign: 'middle' });
  T(s, '演算法步驟', { x: 0.8, y: 3.6, w: 11.7, h: 0.6, fontSize: 28, align: 'center' });
  T(s, '報告人：况旻諭　　指導教授：李詩偉 教授', { x: 0.8, y: 4.7, w: 11.7, h: 0.5, fontSize: 22, align: 'center' });
  T(s, 'v2.51', { x: 0.8, y: 5.3, w: 11.7, h: 0.5, fontSize: 22, align: 'center', color: C.GREY });
  s.addNotes('老師好。老師上次要我先把所有狀況列出來，再講怎麼算。所以這次我先講要決定哪兩個時間，再列出所有狀況，每一種是什麼條件、怎麼算，最後再進到細節。');
}

// 模型假設
{
  const s = pg('模型假設', '老師，在講步驟之前，我先講模型假設。後面所有的判定都建立在這四點上，上次的誤會也大多是因為這一頁沒先講。\n\n第一，一條 contact 同一時間只傳一包，而且這一包用整條的速率 r，不跟別人分；也不能被搶占，開始傳就一定傳到完。【指右圖 A→B】這是 A 到 B 的時間表，灰色是別人預約的時段，綠色是這一包，兩段不重疊，所以這一包在自己的時段裡，進來的速率就是 r_1。【指 B→C】B 到 C 也一樣，這條 contact 在其他時間會送別人的包，但這一包在自己的時段裡，送出的速率就是 r_2，不會變。\n\n這就是上次老師說「甲有時候在搬別人的貨」的情況。在這個模型下，甲搬別人的貨發生在灰色時段，會影響節點的總佔用，但不會影響這一包自己的速率。所以這一包的量只看 r_1、r_2，後面才畫得出固定形狀的三角形。\n\n第二，先前排好的封包，時間都已經固定，寫進預約和背景佔用。所以別人的佔用是一條已知的曲線，不會再變。\n\n第三，現在這一包每一跳的出發時間，是一段範圍，不是一個點。為什麼不直接取最早？因為如果上一跳太早送，封包會太早到下一個節點，在那裡多佔 buffer，本來可行的路線可能就被判定會爆。所以我先保留整段可以出發的時間，等後面那一跳決定什麼時候送，再讓上一跳配合往後挪，剛好接上，佔用最小。最早送達時間是用範圍裡最早的那個算的，所以留範圍不會變慢，只是多保留選擇。整條路找完，回推的時候才固定。\n\n第四，節點的 buffer 是所有封包共用的，上限是 M；目的地 hot spot 不限。所以檢查 buffer 時，一定是別人加上這一包一起比。\n\n這四點裡，第一點最關鍵。如果老師認為一條 contact 應該可以同時讓好幾包分速率，那三角形就不成立，方法要改。想先請老師確認，這個假設可以嗎？\n\n（老師若問範圍有什麼差：翻到第 52 頁，同一個 s，剛好接上時峰值 4，早到 2 秒峰值變 6。）');
  const x0 = 7.9, w = 4.7, t0 = 0, t1 = 16, X = t => x0 + (t - t0) / (t1 - t0) * w;
  const row = (y, lab, blocks) => {
    T(s, lab, { x: x0, y: y - 0.45, w: 4, h: 0.35, fontSize: 16, bold: true });
    line(s, X(t0), y + 0.45, X(t1), y + 0.45, { color: C.EDGE, width: 1 });
    blocks.forEach(b => { rect(s, X(b[0]), y, X(b[1]) - X(b[0]), 0.45, b[2]); T(s, b[3], { x: X(b[0]), y: y + 0.02, w: X(b[1]) - X(b[0]), h: 0.41, fontSize: 13, align: 'center', valign: 'middle', color: b[4] || C.INK }); });
  };
  row(2.6, 'contact A → B（速率 r_1）', [[1, 4, C.EDGE, '別人'], [7, 9, C.GREEN, '這一包', 'FFFFFF']]);
  row(4.0, 'contact B → C（速率 r_2）', [[2, 5, C.EDGE, '別人'], [7, 11, C.GREEN, '這一包', 'FFFFFF'], [12, 15, C.EDGE, '別人']]);
  arrow(s, X(0), 5.0, X(16) + 0.2, 5.0, { color: C.INK, width: 1.25 });
  T(s, '時間', { x: X(16) - 1.2, y: 5.08, w: 1.4, h: 0.3, fontSize: 14, align: 'right', color: C.GREY });
  desc(s, '一條 contact 同一時間只傳一包。');
  half(s, [['contact：一次只傳一包', '用整條速率，不搶占'], ['先前的封包：時間已固定', ''], ['現在這一包：出發時間是一段範圍', ''], ['節點 buffer：共用，上限 M', 'hot spot 不限']], { gap: 1.0 });
}

// 2 總覽
{
  const s = pg('演算法 10 個步驟', '這是整個演算法的十個步驟。第一步封包在來源產生。第二步列出目前節點對外的 contact。第三步把每條 contact 切出可以出發的候選區間。第四步用 buffer 刪掉會超過上限的時間。第五步剩下的時間建立 label。第六步從清單取 key 最小的 label。第七步如果還沒到 hot spot，就到它抵達的節點，回到第二步。第八步到了 hot spot，由後往前推回每一跳的出發時間。第九步如果路徑重複經過同一節點，用 DSSR 重新搜尋。第十步寫入預約和 buffer 佔用，換下一包。第二到第七步是一個迴圈。');
  const st = ['封包在來源產生，從來源開始找路', '列出目前節點對外的 contact', '每條 contact 切出候選區間', '用 buffer 刪掉會超過上限的時間', '剩下的時間建立 label',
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
  rows(s, [['S', '封包大小'], ['g', '產生時間'], ['T', '期限：T 之前要送到 hot spot']], { cx: 3.0, gap: 0.9 });
}

// 步驟 2
{
  const s = pg('步驟 2：列出 contact', '第二步，列出目前所在節點對外的 contact。每條 contact 有四個資料：開始時間 a、結束時間 b、速率 r、傳播延遲 d。');
  desc(s, '列出目前節點對外的 contact。');
  rows(s, [['a、b', '開始時間、結束時間'], ['r', '速率'], ['d', '傳播延遲']], { cx: 3.0, gap: 0.9 });
}

// 步驟 3
{
  const s = pg('步驟 3：切出候選區間', '第三步只看時間，把下一段 contact 切成可以出發的候選區間，分三個動作。\n\n三條用同一個時間軸，藍色可用，紅色已預約，灰色不可用。\n\n【指第一條】第一，扣掉別人的預約。整條 contact 從 a 到 b，扣掉紅色以後，剩下一個一個空檔，第 i 個空檔叫 a_i 到 b_i。\n\n【指第二條】第二，看送不送得完。空檔長度要大於等於 τ_2，τ_2 就是 S 除以 r_2，把整包送完要的時間。灰色這個不夠長，刪掉。\n\n【指第三條】第三，看接不接得上、來不來得及。左邊虛線是上一跳最早送、最早接得上的時間，lo_1 加 d_1 加 Δ。右邊虛線是期限之前最晚要出發的時間，T 減 τ_2 減 d_2。\n\n剩下的藍色就是可以出發的時間，叫做候選區間。第一個空檔太早，接不上，整個變灰。每個空檔的最後一段也變灰，因為太晚出發，空檔結束前送不完。\n\n【指紅字】寫成式子，每個空檔的最早，取開始時間和接得上時間比較晚的；最晚，取關閉前送完和期限前送到比較早的。最早大於最晚，就刪掉。\n\n這些候選區間，交給步驟 4 一段一段檢查 buffer。\n\n（老師若問 Δ：Δ 等於 max{0, τ_1 − τ_2}。出去比較快的時候，要先收一段再送，不然會送出還沒收到的資料。）\n\n（老師若問來源：沒有上一跳，接得上的時間改成產生時間 g。）\n\n（老師若問不同順序結果會不會變：不會，三個條件都要符合，先後不影響。）');
  const X = t => 5.35 + t * 0.18, H = 0.5, R = [[5, 7], [20, 23], [26, 28]];
  const RED = ['E99A9A', C.RED], BLU = [C.BLUE2, C.BLUE], GRY = ['D9D9D9', C.GREY];
  const cell = (y, a, b, c, str) => { rect(s, X(a), y, X(b) - X(a), H, c[0], { lineColor: c[1] });
    if (str) T(s, str, { x: X((a + b) / 2) - 1, y, w: 2, h: H, fontSize: 17, bold: true, color: c[1], align: 'center', valign: 'middle' }); };
  const row = (y, a, b, cells) => { T(s, a, { x: 0.7, y: y - 0.18, w: 4.4, h: 0.42, fontSize: 22, bold: true, color: C.BLUE, valign: 'middle' }); T(s, b, { x: 1.05, y: y + 0.26, w: 4.1, h: 0.42, fontSize: 20, valign: 'middle' });
    cells.forEach(g => cell(y, g[0], g[1], g[2], g[3])); R.forEach(r => cell(y, r[0], r[1], RED)); };
  [[BLU, '可用'], [RED, '已預約'], [GRY, '不可用']].forEach((c, i) => { rect(s, 8.6 + i * 1.45, 1.18, 0.32, 0.2, c[0][0], { lineColor: c[0][1] }); T(s, c[1], { x: 9.0 + i * 1.45, y: 1.1, w: 1.05, h: 0.36, fontSize: 16, color: C.GREY, valign: 'middle' }); });
  row(1.65, '1. 扣掉預約', '[a, b] 切成空檔 [a_i, b_i]', [[0, 5, BLU], [7, 20, BLU, '[a_i, b_i]'], [23, 26, BLU], [28, 40, BLU]]);
  row(2.7, '2. 送得完', 'b_i − a_i ≥ τ_2', [[0, 5, BLU], [7, 20, BLU], [23, 26, GRY], [28, 40, BLU]]);
  row(4.1, '3. 接得上、來得及', '藍色 ＝ 可以出發的時間', [[0, 5, GRY], [7, 9, GRY], [9, 16, BLU, '候選區間'], [16, 20, GRY], [23, 26, GRY], [28, 34, BLU, '候選區間'], [34, 40, GRY]]);
  [[9, 'lo_1 ＋ d_1 ＋ Δ'], [34, 'T − τ_2 − d_2']].forEach(v => { line(s, X(v[0]), 3.85, X(v[0]), 4.1 + H, { color: C.INK, width: 1.75, dashType: 'dash' });
    T(s, v[1], { x: X(v[0]) - 1.3, y: 3.42, w: 2.6, h: 0.4, fontSize: 18, bold: true, align: 'center', valign: 'middle' }); });
  arrow(s, X(0), 4.82, X(40) + 0.25, 4.82, { width: 1.25 }); T(s, '時間', { x: X(40) - 0.7, y: 4.87, w: 0.95, h: 0.3, fontSize: 15, color: C.GREY, align: 'right' });
  T(s, 'max{ a_i, lo_1 ＋ d_1 ＋ Δ } ≤ s ≤ min{ b_i − τ_2, T − τ_2 − d_2 }', { x: 0.6, y: 5.45, w: 12.1, h: 0.65, fontSize: 27, bold: true, color: C.RED, align: 'center', valign: 'middle' });
  T(s, '左邊大於右邊，刪掉', { x: 0.6, y: 6.12, w: 12.1, h: 0.42, fontSize: 20, color: C.GREY, align: 'center', valign: 'middle' });
}

// 所有狀況：圖＋怎麼處理
const caseRows = (s, col, fill, list, o) => {
  const X = t => 4.35 + (t - 10) * 0.2, y0 = 1.95, rh = o.rh;
  T(s, '怎麼處理', { x: 8.95, y: 1.35, w: 3.8, h: 0.42, fontSize: 20, bold: true, color: C.GREY, valign: 'middle' });
  [[fill, col, '可用'], ['E99A9A', C.RED, '已預約'], [C.LIGHT, C.LINE, '送不完']].slice(0, o.leg).forEach((c, i) => {
    rect(s, 4.35 + i * 1.35, 1.48, 0.32, 0.2, c[0], { lineColor: c[1] }); T(s, c[2], { x: 4.75 + i * 1.35, y: 1.4, w: 0.95, h: 0.36, fontSize: 16, color: C.GREY, valign: 'middle' }); });
  list.forEach((r, i) => {
    const y = y0 + i * rh, by = y + (rh - 0.42) / 2;
    line(s, 0.7, y, 12.75, y, { color: C.EDGE, width: 0.75 });
    T(s, r[0], { x: 0.8, y, w: 3.4, h: rh, fontSize: 22, bold: true, valign: 'middle' });
    const [a, b] = r[1]; rect(s, X(a), by, X(b) - X(a), 0.42, C.LIGHT, { lineColor: C.LINE });
    let t = a; r[2].concat([[b, b]]).forEach(q => { if (q[0] - t >= 5) rect(s, X(t), by, X(q[0]) - X(t), 0.42, fill, { lineColor: col }); t = q[1]; });
    r[2].forEach(q => rect(s, X(q[0]), by, X(q[1]) - X(q[0]), 0.42, 'E99A9A', { lineColor: C.RED }));
    T(s, r[3], { x: 8.95, y, w: 3.85, h: rh, fontSize: 20, valign: 'middle' });
  });
  line(s, 0.7, y0 + list.length * rh, 12.75, y0 + list.length * rh, { color: C.EDGE, width: 0.75 });
};
{
  const s = pg('步驟 3：下一段 B → C 的狀況', '這一頁把下一段可能遇到的狀況列出來，每一種都是用上一頁的動作切。左邊是狀況，中間是圖，右邊是怎麼處理。【指左上】怎麼判斷可不可以用？空檔長度大於等於 τ_2，就是把整包送完要的時間。藍色可以用，紅色是別人的預約，灰色送不完。這裡只看 contact 有沒有空，buffer 後面才檢查。\n\n第一種，沒有預約，整段都可以出發。\n\n第二種，還沒開，從開啟的時間開始算。\n\n第三種，中間有預約，前面送得完，前面和後面兩段都留下來，各算一次。\n\n第四種，中間有預約，前面送不完，只留後面那段。10 到 20 秒裡面 12 到 13 被排走，就是這一種。\n\n第五種，兩段以上的預約，每個空檔各看一次，送不完的刪掉，剩下的各算一次。\n\n第六種，每個空檔都送不完，這條 contact 就不能用，換下一條。\n\n（圖上的例子是這一包要傳 5 秒。）\n\n（老師若問三段、四段預約：跟第五種一樣，每個空檔各看一次。）');
  T(s, '空檔長度 ≥ τ_2 就可用', { x: 0.8, y: 1.35, w: 3.45, h: 0.42, fontSize: 20, bold: true, color: C.BLUE, valign: 'middle' });
  caseRows(s, C.BLUE, C.BLUE2, [
    ['沒有預約', [10, 30], [], '整段都可以出發'],
    ['還沒開', [16, 30], [], '從開啟時間開始'],
    ['有預約，前面送得完', [10, 30], [[16, 18]], '前、後兩段都留，各算一次'],
    ['有預約，前面送不完', [10, 30], [[12, 13]], '只留後面那段'],
    ['兩段以上預約', [10, 30], [[12, 13], [20, 22]], '送不完的刪掉，其他各算一次'],
    ['空檔都送不完', [10, 30], [[13, 16], [20, 22], [26, 28]], '這條 contact 不能用']], { rh: 0.78, leg: 3 });
}
// 步驟 4 總覽
{
  const s = pg('步驟 4：用 buffer 刪掉會超過上限的時間', '第四步，用 buffer 刪掉會讓 buffer 超過上限的出發時間。要找的是 s：哪些出發時間，能讓這一包在節點的每一刻都不超過上限。O(t) 是別人的佔用，往 C、往 D、往所有出口的封包都在裡面，時間都已固定，是一條已知的曲線。q_s(t) 是出發時間為 s 時，這一包在 t 這一刻的量，寫成 q_s 就是提醒它會跟著 s 動。檢查的時間不是某一個點，而是這一包在節點的整段時間：從開始收到送完，每一刻都要符合。所以未知數是 s，t 只是拿來檢查的時刻。什麼時候檢查？選好下一條 contact 之後，因為這一包在 B 佔多久，要看它什麼時候、以多快的速率離開。某個出口不行，仍要看其他出口；所有出口都不行，A 到 B 的 label 就延伸不出去，自然被淘汰。右圖藍色是剩下的空間，綠色是放在某個 s 的這一包；s 改變，綠色就左右移動，我們要找的就是綠色放上去不會超過 M 的那些 s。');
  const A = axes(s, { x: 7.8, y: 2.2, w: 4.4, h: 3.0, t0: 0, t1: 20, v0: 0, v1: 23, ticks: [], vticks: [], xlabel: '時間' });
  const O = [[0, 6], [4, 6], [6, 13], [12, 13], [14, 8], [20, 8]];
  area(s, A, [[0, 20]].concat([[20, 20]], O.slice().reverse()), C.BLUE3, { lineColor: C.BLUE3 });
  area(s, A, [[0, 0]].concat(O, [[20, 0]]), C.LIGHT, { lineColor: C.GREY });
  area(s, A, [[15, 8], [17, 13], [19, 8]], C.GREEN2, { lineColor: C.GREEN });
  pl(s, A, O, { color: C.GREY, width: 2 });
  pl(s, A, [[15, 8], [17, 13], [19, 8]], { color: C.GREEN, width: 2 });
  hline(s, A, 20, {}, 'M');
  T(s, '剩下的空間 M − O(t)', { x: A.X(5) - 1.2, y: A.Y(17) - 0.18, w: 2.6, h: 0.35, fontSize: 15, bold: true, color: C.BLUE, align: 'center' });
  T(s, 'O(t)', { x: A.X(8) - 0.4, y: A.Y(8), w: 0.8, h: 0.3, fontSize: 15, bold: true, color: C.GREY, align: 'center' });
  T(s, 'q_s(t)', { x: A.X(17) - 0.5, y: A.Y(13) - 0.34, w: 1.0, h: 0.3, fontSize: 14, bold: true, color: C.GREEN, align: 'center' });
  arrow(s, A.X(15.2), A.Y(15.5), A.X(18.8), A.Y(15.5), { color: C.GREEN, width: 1.5, beginArrowType: 'triangle' });
  T(s, '跟著 s 移動', { x: A.X(17) - 0.7, y: A.Y(15.5) - 0.34, w: 1.4, h: 0.3, fontSize: 13, color: C.GREEN, align: 'center' });
  desc(s, '別人的佔用加上這一包，不能超過上限。');
  half(s, [['O(t)', '別人的佔用（往所有出口的都算）'], ['q_s(t)', 's 出發時，這一包在 t 的量'], ['M', 'buffer 上限']]);
  result(s, '找出 s，使 O(t) ＋ q_s(t) ≤ M 每一刻都成立');
}

// 步驟 4 的流程
{
  const s = pg('步驟 4 的流程', '這一頁是步驟 4 的判斷順序，後面每一頁都照這個順序講。\n\n【指第一格】步驟 3 已經切出候選區間，都送得完、也接得上。一次拿一個。\n\n【指第二格】先看上一跳延不延得到。\n\n【指左邊】延得到，就是剛好接上，B 的佔用是三角形，用 4-1 到 4-3。\n\n【指右邊】延不到，就要在 B 等，佔用是梯形，用 4-4。\n\n一個候選區間如果前半延得到、後半延不到，就切開，兩邊各算。\n\n【指第三格】再加上別人的佔用 O(t)，超過 M 的時間刪掉。\n\n【指最後一格】最後，剩下的每一段，各建立一個 label。\n\n（老師若問兩段一樣快：延得到的時候佔用是 0，不用查。）\n\n（老師若問來源：來源沒有上一跳，整包一開始就在裡面，直接走右邊，用 4-4。）');
  const box = (x, y, w, h, f, c, str, o) => { rect(s, x, y, w, h, f, { lineColor: c }); T(s, str, Object.assign({ x, y, w, h, fontSize: 21, align: 'center', valign: 'middle' }, o)); };
  const cx = 6.67;
  box(3.37, 1.2, 6.6, 0.72, C.BLUE3, C.BLUE, '拿一個候選區間（步驟 3 切好的）', { bold: true });
  arrow(s, cx, 1.92, cx, 2.27);
  box(3.37, 2.27, 6.6, 0.72, 'FFFFFF', C.INK, '上一跳延得到嗎？', { bold: true });
  [[3.4, '延得到', C.GREEN2, C.GREEN, '剛好接上　三角形\n4-1～4-3'], [9.94, '延不到', C.ORANGE2, C.ORANGE, '在 B 等　梯形\n4-4']].forEach((b, i) => {
    const ex = i ? 9.97 : 3.37, bx = b[0] - 1.0 + (i ? 1.0 : -1.0) * 0.6;
    const mx = i ? 10.9 : 2.44;
    line(s, ex, 2.63, mx, 2.63, { color: C.INK, width: 1.5 }); arrow(s, mx, 2.63, mx, 3.45);
    T(s, b[1], { x: i ? 11.0 : 1.2, y: 2.83, w: 1.15, h: 0.42, fontSize: 21, bold: true, color: b[3], align: i ? 'left' : 'right', valign: 'middle' });
    box(mx - 1.75, 3.45, 3.5, 1.05, b[2], b[3], b[4]);
    line(s, mx, 4.5, mx, 5.24, { color: C.INK, width: 1.5 }); arrow(s, mx, 5.24, i ? 9.97 : 3.37, 5.24);
  });
  T(s, '跨過去：切開，兩邊各算', { x: 4.3, y: 3.72, w: 4.74, h: 0.5, fontSize: 20, color: C.GREY, align: 'center', valign: 'middle' });
  box(3.37, 4.88, 6.6, 0.72, C.LIGHT, C.INK, '加上 O(t)，超過 M 的時間刪掉', { bold: true });
  arrow(s, cx, 5.6, cx, 5.95);
  box(3.37, 5.95, 6.6, 0.72, C.BLUE3, C.BLUE, '剩下的每一段，建立一個 label', { bold: true });
}

// 步驟 4：背景怎麼來
{
  const s = pg('步驟 4：背景 O(t) 怎麼來（多個出口）', '老師上次舉銀行兩個行員的例子，這一頁直接算給老師看。O(t) 就是別人的每一包在 B 的量加起來；每一包的量跟這一包一樣，是它的已收減已送，而且它們的時間都已經固定。例子：B 裡面有兩包別人的，X 4 MB 要往 C，Y 6 MB 要往 D，兩條 contact 同時、各以每秒 1 MB 送。X 的量是 4 減 t，第 4 秒送完；Y 的量是 6 減 t，第 6 秒送完。加起來：0 到 4 秒是 10 減 2t，兩個出口一起拉，每秒降 2；第 4 秒 X 送完，只剩往 D，變成 6 減 t，每秒降 1；第 6 秒以後是 0。所以 O(t) 的斜率，就是這一刻正在收的速率總和減正在送的速率總和，往 C、往 D 都算進去了；轉折點就是每一包開始或結束收、送的時刻，像第 4 秒是因為 X 送完。新的一包只要拿自己的量，放到這條線上比。');
  const A = axes(s, { x: 8.3, y: 2.1, w: 4.0, h: 3.4, t0: 0, t1: 8, v0: 0, v1: 11, ticks: [0, 4, 6], vticks: [4, 6, 10], xlabel: '時間' });
  area(s, A, [[0, 0], [0, 10], [4, 2], [6, 0]], C.LIGHT, { lineColor: C.GREY });
  pl(s, A, [[0, 10], [4, 2], [6, 0], [8, 0]], { color: C.GREY, width: 3 });
  pl(s, A, [[0, 4], [4, 0]], { color: C.ORANGE, width: 2, dashType: 'dash' });
  pl(s, A, [[0, 6], [6, 0]], { color: C.BLUE, width: 2, dashType: 'dash' });
  T(s, 'O(t) ＝ q_X ＋ q_Y', { x: A.X(0.35), y: A.Y(10.4) - 0.15, w: 2.2, h: 0.3, fontSize: 14, bold: true, color: C.INK });
  T(s, 'q_Y', { x: A.X(0.55), y: A.Y(6.5) - 0.15, w: 1.5, h: 0.3, fontSize: 13, bold: true, color: C.BLUE });
  T(s, 'q_X', { x: A.X(0.2), y: A.Y(1.5), w: 1.5, h: 0.3, fontSize: 13, bold: true, color: C.ORANGE });
  line(s, A.X(4), A.Y(2), A.X(4), A.Y(9), { color: C.RED, width: 1, dashType: 'dash' });
  T(s, 'X 送完 → 轉彎', { x: A.X(4) + 0.05, y: A.Y(9) - 0.1, w: 1.8, h: 0.3, fontSize: 13, bold: true, color: C.RED });
  desc(s, '別人的每一包加起來。');
  half(s, [['O(t) ＝ q_X(t) ＋ q_Y(t) ＋ …', '每一包的量 ＝ 已收 − 已送'], ['斜率 ＝ 收的速率 − 送的速率', '所有出口都算進去']]);
  T(s, '例：X 往 C、Y 往 D，各 1 MB/s', { x: 0.9, y: 4.6, w: 6.3, h: 0.4, fontSize: 18, color: C.GREY });
  result(s, '往 C、往 D 的封包，都已經在 O(t) 裡');
}

// 兩個要決定的時間
{
  const s = pg('步驟 4：兩個要決定的時間 p 和 s', '在算 buffer 之前，先講清楚要決定什麼。\n\n【指左邊箭頭】這一包從 A 送到 B，A 什麼時候開始送，叫 p。上一個 label 給的不是一個時間，是一段區間，p 可以在 lo_1 到 hi_1 之間選。\n\n【指右邊箭頭】再從 B 送到 C，B 什麼時候開始送，叫 s。\n\n老師上次說，這兩個時間是互相影響的。對，p 要先到 B，s 才能送，所以要符合 p 加 d_1 加 Δ 不能晚於 s。而且 p 不一樣，這一包在 B 佔多久也不一樣，所以要一起決定。\n\n下一頁說明，怎麼把兩個未知數變成一個。\n\n（老師若問 Δ：出去比較快的時候，要先收一段再開始送，不然會追上，Δ 就是要先收多久，等於 τ_1 減 τ_2；進來比較快或一樣快，Δ 是 0。）');
  desc(s, '前面什麼時候送進來，後面什麼時候送出去。');
  const nd = (x, str) => { s.addShape(pres.shapes.OVAL, { x, y: 2.2, w: 1.0, h: 1.0, fill: { color: C.LIGHT }, line: { color: C.INK, width: 1.5 } });
    T(s, str, { x, y: 2.2, w: 1.0, h: 1.0, fontSize: 28, bold: true, align: 'center', valign: 'middle' }); };
  nd(1.8, 'A'); nd(6.15, 'B'); nd(10.5, 'C');
  arrow(s, 2.9, 2.7, 6.05, 2.7, { color: C.ORANGE, width: 3 }); arrow(s, 7.25, 2.7, 10.4, 2.7, { color: C.BLUE, width: 3 });
  T(s, 'p', { x: 3.9, y: 2.05, w: 1.1, h: 0.55, fontSize: 28, bold: true, color: C.ORANGE, align: 'center', valign: 'middle' });
  T(s, 's', { x: 8.25, y: 2.05, w: 1.1, h: 0.55, fontSize: 28, bold: true, color: C.BLUE, align: 'center', valign: 'middle' });
  T(s, '上一段：r_1、d_1', { x: 2.9, y: 2.82, w: 3.1, h: 0.4, fontSize: 18, color: C.GREY, align: 'center' });
  T(s, '下一段：r_2', { x: 7.25, y: 2.82, w: 3.1, h: 0.4, fontSize: 18, color: C.GREY, align: 'center' });
  rows(s, [['p', 'A 開始送給 B 的時間，lo_1 ≤ p ≤ hi_1'], ['s', 'B 開始送給 C 的時間'], ['p ＋ d_1 ＋ Δ ≤ s', '先收到，才能送']], { cx: 5.0, y: 3.65, gap: 0.68 });
  result(s, 'p 和 s 互相影響，要一起決定', { y: 6.0 });
}

// 時間軸共用：上一段、下一段、預約
const twoRows = (s, x0, k, o) => {
  const X = t => x0 + (t - 9) * k, H = 0.42;
  const seg = (a, b, y, f, c, str) => { rect(s, X(a), y, X(b) - X(a), H, f, { lineColor: c });
    if (str) T(s, str, { x: X(a), y, w: X(b) - X(a), h: H, fontSize: 16, bold: true, color: c, align: 'center', valign: 'middle' }); };
  const lab = (str, y) => T(s, str, { x: x0, y, w: 4.5, h: 0.32, fontSize: 16, bold: true });
  lab('上一段 A → B', o.y); seg(10, o.end1, o.y + 0.34, C.LIGHT, C.LINE); seg(o.p, o.p + 5, o.y + 0.34, C.ORANGE2, C.ORANGE, '進來');
  lab('下一段 B → C', o.y + 0.92); seg(10, 20, o.y + 1.26, C.LIGHT, C.LINE); seg(12, 13, o.y + 1.26, C.PINK, C.RED); seg(13, 18, o.y + 1.26, C.BLUE3, C.BLUE, '出去');
  return X;
};
const axisT = (s, X, y0, ticks) => { arrow(s, X(9), y0, X(21), y0, { color: C.INK, width: 1.25 });
  ticks.forEach(t => { line(s, X(t), y0, X(t), y0 + 0.08, { color: C.INK, width: 1.25 }); T(s, String(t), { x: X(t) - 0.3, y: y0 + 0.08, w: 0.6, h: 0.3, fontSize: 15, align: 'center' }); }); };

// 為什麼盡量晚送
{
  const s = pg('步驟 4：上一跳為什麼盡量晚送', '【指上面兩條】A 到 B 和 B 到 C，10 到 20 秒都有開。可是 B 到 C 的 12 到 13 被別人預約，這一包要傳 5 秒。\n\n【指 B 到 C】預約前面只有 2 秒，送不完。後面有 7 秒，送得完。所以 B 最早第 13 秒才能送，下面兩邊的 s 都是 13。\n\n【指左邊】A 如果第 10 秒就送，封包先到 B 等，第 13 秒才送出去，B 最多要存 3 秒的量。\n\n【指右邊】A 如果延到第 13 秒才送，一到就送出去，B 的佔用是 0。\n\n兩種都是第 18 秒送完，抵達時間一樣，可是右邊完全不佔 buffer。\n\n【指紅字】所以 s 固定的時候，上一跳盡量晚送。最晚不能超過 hi_1，也要趕得上 s，兩個取較早的。這樣 p 就由 s 決定，只剩 s 一個未知數。\n\n（圖上兩段一樣快，傳播延遲先當 0。）\n\n（老師若問速率不同：延得到的時候是三角形，後面 4-1 會講。）\n\n（老師若問怎麼證明：出去的時間一樣，已送就一樣；越晚進來，每一刻已收的都比較少或一樣，所以佔用也比較少或一樣。）\n\n（老師若問 A 晚送，A 的 buffer 會不會超過：lo_1 到 hi_1 是檢查完 A 之後留下來的，裡面每個時間都放得下。）\n\n（老師若問能不能先進來等：可以，放得下就可以，只是不會比較早送到，佔用又比較多，所以不用另外算。）');
  tag(s, '這一包傳 5 秒');
  const seg = (X, a, b, y, h, f, c, str, o) => { rect(s, X(a), y, X(b) - X(a), h, f, { lineColor: c });
    T(s, str, Object.assign({ x: X(a), y, w: X(b) - X(a), h, fontSize: 18, bold: true, color: c, align: 'center', valign: 'middle' }, o)); };
  const ax = (X, y0, t0, t1, ticks) => { arrow(s, X(t0), y0, X(t1) + 0.25, y0, { width: 1.25 });
    ticks.forEach(t => { line(s, X(t), y0, X(t), y0 + 0.07, { color: C.INK, width: 1.25 }); T(s, String(t), { x: X(t) - 0.3, y: y0 + 0.07, w: 0.6, h: 0.3, fontSize: 16, align: 'center' }); }); };
  const X = t => 2.3 + (t - 10) * 1.0;
  T(s, 'A → B', { x: 0.8, y: 1.2, w: 1.4, h: 0.46, fontSize: 21, bold: true, color: C.ORANGE, valign: 'middle' });
  T(s, 'B → C', { x: 0.8, y: 1.78, w: 1.4, h: 0.46, fontSize: 21, bold: true, color: C.BLUE, valign: 'middle' });
  seg(X, 10, 20, 1.2, 0.46, C.ORANGE2, C.ORANGE, '可用');
  seg(X, 10, 12, 1.78, 0.46, C.LIGHT, C.GREY, '2 秒，送不完'); seg(X, 12, 13, 1.78, 0.46, 'E99A9A', C.RED, '預約'); seg(X, 13, 20, 1.78, 0.46, C.BLUE2, C.BLUE, '7 秒，送得完');
  ax(X, 2.36, 10, 20, [10, 12, 13, 20]);
  [[0.8, 10, 'A 第 10 秒送：B 要存', C.ORANGE], [7.0, 13, 'A 延到第 13 秒送：B 不用存', C.GREEN]].forEach(v => {
    const x0 = v[0], p = v[1], Z = t => x0 + (t - 10) * 0.53, y0 = 5.65;
    T(s, v[2], { x: x0, y: 2.95, w: 5.7, h: 0.42, fontSize: 21, bold: true, color: v[3], valign: 'middle' });
    seg(Z, p, p + 5, 3.45, 0.42, C.ORANGE2, C.ORANGE, '進來'); seg(Z, 13, 18, 3.95, 0.42, C.BLUE3, C.BLUE, '出去');
    if (p < 13) { area(s, { X: Z, Y: q => y0 - q * 0.33 }, [[10, 0], [13, 3], [15, 3], [18, 0]], C.ORANGE2, { lineColor: C.ORANGE });
      T(s, 'B 最多存 3', { x: Z(14) - 1, y: y0 - 0.62, w: 2, h: 0.38, fontSize: 18, bold: true, color: C.ORANGE, align: 'center', valign: 'middle' }); }
    else { line(s, Z(13), y0, Z(18), y0, { color: C.GREEN, width: 5 }); T(s, 'B 的佔用 0', { x: Z(15.5) - 1.2, y: y0 - 0.5, w: 2.4, h: 0.38, fontSize: 18, bold: true, color: C.GREEN, align: 'center', valign: 'middle' }); }
    ax(Z, y0, 10, 20, p < 13 ? [10, 13, 15, 18, 20] : [10, 13, 18, 20]);
  });
  result(s, 'p ＝ min{ hi_1, s − d_1 − Δ }', { y: 6.2 });
}

{
  const s = pg('步驟 4：上一段 A → B 的狀況', '接著看上一段什麼時候可以送進來。橘色可以用，紅色不能用。\n\n第一種，沒有預約，上一跳可以往後延，延到剛好接上下一段。\n\n第二種，比較早關，最晚只能延到 hi_1。如果還是比下一段早到，就要在 B 等。\n\n第三種，中間被預約，可以送進來的時間變成兩段，每一段各建一個 label，分開算。\n\n第四種，A 的 buffer 有一段時間放不下，那段時間在算 A 的時候就已經刪掉，剩下的一樣各建一個 label。\n\n所以算到 B 的時候，每個 label 的 lo_1 到 hi_1 一定是連續的一段。\n\n（老師若問能不能先送進來等：可以，放得下就可以。但是上一跳能晚一點送，就晚一點送，B 的佔用比較少，抵達時間一樣。）');
  caseRows(s, C.ORANGE, C.ORANGE2, [
    ['沒有預約', [10, 30], [], '往後延到剛好接上'],
    ['比較早關', [10, 17], [], '延不到，就在 B 等'],
    ['中間被預約', [10, 30], [[17, 19]], '分成兩段，各建一個 label'],
    ['A 的 buffer 放不下', [10, 30], [[17, 21]], '刪掉那段，其他各建 label']], { rh: 1.0, leg: 2 });
}
{
  const s = pg('步驟 4：每個候選區間怎麼算', '步驟 3 切出來的每個候選區間，都送得完、也接得上。現在只看一件事，上一跳延不延得到。\n\n【指虛線】這條是上一跳最晚送，剛好接得上的時間，hi_1 加 d_1 加 Δ。\n\n【指 ①】整段都在左邊，上一跳延得到，剛好接上，佔用是三角形，用 4-1 到 4-3。\n\n【指 ②】跨過這條線，就從這條線切開，前半是三角形，後半是梯形，分別算。\n\n【指 ③】整段都在右邊，上一跳延不到，要在 B 等，佔用是梯形，用 4-4。\n\n（老師若問快慢：三角形再分進來比較快、出去比較快，一樣快的時候佔用是 0，第 15 頁開始講。）\n\n（老師若問來源和目的地：來源整包一開始就在裡面，用 4-4。目的地假設 buffer 沒有上限，不用查。）\n\n（老師若問還沒收完就送：一樣用 4-4，只是最高不到整包。）');
  const X = t => 1.0 + t * 0.283, y = 2.12, h = 0.5;
  [[3, 11, C.GREEN2, C.GREEN, '①'], [15, 21, C.GREEN2, C.GREEN, ''], [21, 27, C.ORANGE2, C.ORANGE, ''], [31, 38, C.ORANGE2, C.ORANGE, '③']].forEach(g => {
    rect(s, X(g[0]), y, X(g[1]) - X(g[0]), h, g[2], { lineColor: g[3] });
    if (g[4]) T(s, g[4], { x: X((g[0] + g[1]) / 2) - 0.3, y: y + h + 0.08, w: 0.6, h: 0.4, fontSize: 22, bold: true, align: 'center' });
  });
  T(s, '②', { x: X(21) - 0.3, y: y + h + 0.08, w: 0.6, h: 0.4, fontSize: 22, bold: true, align: 'center' });
  arrow(s, X(0), y + h, X(40), y + h, { width: 1.25 });
  line(s, X(21), 1.8, X(21), y + h, { color: C.INK, width: 2, dashType: 'dash' });
  T(s, 'hi_1 ＋ d_1 ＋ Δ', { x: X(21) - 1.6, y: 1.32, w: 3.2, h: 0.44, fontSize: 21, bold: true, align: 'center', valign: 'middle' });
  tbl(s, [['候選區間', '條件', '佔用', '怎麼算'],
    ['① 剛好接上', '最晚 s ≤ hi_1 ＋ d_1 ＋ Δ', '三角形', '4-1～4-3'],
    ['② 跨過去', '最早 s ≤ hi_1 ＋ d_1 ＋ Δ ＜ 最晚 s', '前三角形、後梯形', '切開，前後分別算'],
    ['③ 會早到', '最早 s ＞ hi_1 ＋ d_1 ＋ Δ', '梯形', '4-4']],
    { x: 0.6, y: 3.6, w: 12.1, colW: [2.2, 4.7, 2.6, 2.6], fs: 19, rowH: 0.62, alignCol: ['left', 'left', 'center', 'center'] });
}

// 4-1（1/2）三角形
{
  const s = pg('步驟 4-1：三角形怎麼來', '這一頁只看這一包自己，還沒有加上別人。三角形的最高點叫 Q_max，式子寫在下面，就是這一包自己最多佔多少。所以這裡的最高點是這一包自己的最高點，不是 buffer 總量的最高點；別人的佔用不一定是平的，總量哪裡最高，後面 4-3 會用別人的轉折點檢查。\n\n這一包在節點上的量，等於已經收到的減掉已經送出的。剛好接上時，從 s 減 Δ 開始以 r_1 收，從 s 開始以 r_2 送。因為 contact 是獨佔的，這兩個速率在傳送期間都不變，所以已收、已送都是從 0 直線增加到 S 再持平，相減就是三角形。兩種情況分開看。左邊進來比較快：每秒收 2、送 1，Δ 是 0，收和送同時從 s 開始；前兩秒每秒多存 1，在 s 加 τ_1 收完時最高，Q_max 等於 S 減 r_2 乘 τ_1 等於 2，之後再花兩秒送完，在 s 加 τ_2 歸零。右邊出去比較快：每秒收 1、送 2；如果一收到就送，送的會追上收的，所以要先只收 Δ 等於 2 秒，從 s 減 Δ 開始收、從 s 開始送；開始送那一刻最高，Q_max 等於 r_1 乘 Δ 等於 2；上圖可以看到，送的線比較陡，剛好在 s 加 τ_2 追上收的線，這時歸零。一樣快時兩條線重合，佔用一直是 0。');
  tag(s, '剛好接上');
  desc(s, '只看這一包自己：q(t) ＝ 已收 − 已送，是三角形。');
  const panel = (x0, title, col, corners, rec, snd, tri, qAt, qLab, ticks, cap) => {
    T(s, title, { x: x0, y: 1.95, w: 5.8, h: 0.45, fontSize: 21, bold: true, color: col, valign: 'middle' });
    const A = axes(s, { x: x0 + 0.5, y: 2.75, w: 4.6, h: 1.45, t0: -2.6, t1: 5.4, v0: 0, v1: 4.8, ticks: [], vticks: [], xlabel: '' });
    pl(s, A, rec, { color: C.BLUE, width: 2.5 });
    pl(s, A, snd, { color: C.ORANGE, width: 2.5 });
    arrow(s, A.X(qAt[0]), A.Y(qAt[1]), A.X(qAt[0]), A.Y(qAt[2]), { color: C.GREEN, width: 1.5, beginArrowType: 'triangle' });
    T(s, 'q', { x: A.X(qAt[0]) + 0.04, y: A.Y((qAt[1] + qAt[2]) / 2) - 0.15, w: 0.3, h: 0.3, fontSize: 15, bold: true, color: C.GREEN });
    T(s, '已收', { x: A.X((rec[0][0] + rec[1][0]) / 2) - 0.9, y: A.Y(2.6) - 0.15, w: 0.8, h: 0.28, fontSize: 15, color: C.BLUE, align: 'right' });
    T(s, '已送', { x: A.X(snd[1][0] - 0.2), y: A.Y(1.4), w: 0.8, h: 0.28, fontSize: 15, color: C.ORANGE });
    const B = axes(s, { x: x0 + 0.5, y: 4.75, w: 4.6, h: 1.1, t0: -2.6, t1: 5.4, v0: 0, v1: 2.8, ticks: [], vticks: [], xlabel: '' });
    area(s, B, tri, C.GREEN2, { lineColor: C.GREEN });
    pl(s, B, tri, { color: C.GREEN, width: 2.5 });
    T(s, qLab, { x: B.X(tri[1][0]) - 1.2, y: B.Y(2) - 0.42, w: 2.4, h: 0.28, fontSize: 15, bold: true, color: C.GREEN, align: 'center' });
    ticks.forEach(r => { line(s, B.X(r[0]), B.Y(0), B.X(r[0]), B.Y(0) + 0.07, { color: C.INK, width: 1 }); T(s, r[1], { x: B.X(r[0]) - 0.5, y: B.Y(0) + 0.06, w: 1.0, h: 0.28, fontSize: 15, align: 'center' }); });
    T(s, cap, { x: x0, y: 6.35, w: 5.8, h: 0.4, fontSize: 18, color: C.GREY });
  };
  panel(0.6, '進來比較快：收完時最高', C.BLUE, '(s, 0)、(s ＋ τ_1, Q_max)、(s ＋ τ_2, 0)',
    [[0, 0], [2, 4], [5.2, 4]], [[0, 0], [4, 4], [5.2, 4]], [[0, 0], [2, 2], [4, 0]], [2, 2, 4], 'Q_max',
    [[0, 's'], [2, 's＋τ_1'], [4, 's＋τ_2']], 'Q_max ＝ S − r_2 · τ_1');
  panel(6.95, '出去比較快：開始送時最高', C.ORANGE, '(s − Δ, 0)、(s, Q_max)、(s ＋ τ_2, 0)',
    [[-2, 0], [2, 4], [5.2, 4]], [[0, 0], [2, 4], [5.2, 4]], [[-2, 0], [0, 2], [2, 0]], [0, 0, 2], 'Q_max',
    [[-2, 's−Δ'], [0, 's'], [2, 's＋τ_2']], 'Q_max ＝ r_1 · Δ，Δ ＝ τ_1 − τ_2');
}

// 4-2
{
  const s = pg('步驟 4-2：一定安全的時段先跳過', '這一包最多只佔 Q_max，所以別人的佔用 O(t) 不超過 M 減 Q_max 的時段，就算三角形的頂點落在這裡也不會超過，一定安全。超過的時段叫危險時段，可能有好幾段，每一段都要檢查；而且只需要看三角形可能蓋到的那段時間。危險時段的邊界，是 O(t) 穿過 M 減 Q_max 的時刻：在斜線上用下面紅色這條式子內插求交點；如果 O(t) 在某一刻直接跳過去，交點就是跳的那一刻。為什麼要內插？因為我們只存轉折點，邊界通常落在兩個轉折點中間，不內插就只能整段刪，會多刪能用的時間。圖上 M 是 20，Q_max 是 4，門檻 16，危險時段是 11 到 17。一樣快時 Q_max 是 0，只要背景本身沒超過 M，就全部保留。');
  const A = axes(s, { x: 7.7, y: 2.3, w: 4.2, h: 2.9, t0: 6, t1: 20, v0: 12, v1: 21.5, ticks: [], vticks: [16, 20], xlabel: '時間' });
  rect(s, A.X(11), A.Y(21.5), A.X(17) - A.X(11), A.Y(12) - A.Y(21.5), C.PINK);
  area(s, A, [[6, 12], [6, 14], [10, 14], [12, 18], [16, 18], [18, 14], [20, 14], [20, 12]], C.LIGHT, { lineColor: C.GREY });
  pl(s, A, [[6, 14], [10, 14], [12, 18], [16, 18], [18, 14], [20, 14]], { color: C.GREY, width: 2 });
  T(s, 'O(t)', { x: A.X(18.6) - 0.3, y: A.Y(14) - 0.36, w: 0.8, h: 0.3, fontSize: 14, color: C.GREY, bold: true });
  hline(s, A, 20, {}, 'M'); hline(s, A, 16, { dashType: 'dash', width: 1.25 }, 'M − Q_max');
  const dot = (t, v, col) => s.addShape(pres.shapes.OVAL, { x: A.X(t) - 0.07, y: A.Y(v) - 0.07, w: 0.14, h: 0.14, fill: { color: col }, line: { color: col } });
  dot(10, 14, C.BLUE); dot(12, 18, C.BLUE); dot(11, 16, C.RED); dot(17, 16, C.RED);
  T(s, 't_a', { x: A.X(10) - 0.45, y: A.Y(12) + 0.05, w: 0.5, h: 0.28, fontSize: 14, bold: true, color: C.BLUE, align: 'right' });
  T(s, 't_b', { x: A.X(12) - 0.05, y: A.Y(12) + 0.05, w: 0.5, h: 0.28, fontSize: 14, bold: true, color: C.BLUE });
  line(s, A.X(10), A.Y(14), A.X(10), A.Y(12), { color: C.BLUE, width: 1, dashType: 'dash' });
  line(s, A.X(12), A.Y(18), A.X(12), A.Y(12), { color: C.BLUE, width: 1, dashType: 'dash' });
  T(s, 'z_lo', { x: A.X(11) - 0.3, y: A.Y(21.5) - 0.32, w: 0.6, h: 0.28, fontSize: 14, bold: true, color: C.RED, align: 'center' });
  T(s, 'z_hi', { x: A.X(17) - 0.3, y: A.Y(21.5) - 0.32, w: 0.6, h: 0.28, fontSize: 14, bold: true, color: C.RED, align: 'center' });
  tag(s, '剛好接上');
  desc(s, '剩下的空間放得下 Q_max，就一定安全。');
  half(s, [['O(t) ≤ M − Q_max', '安全，跳過'], ['O(t) ＞ M − Q_max', '危險時段 (z_lo, z_hi)'], ['z_lo、z_hi：O(t) 穿過 M − Q_max 的時刻', 't_a、t_b：穿過的那一段的頭和尾']], { fs: 22 });
  result(s, 'z ＝ t_a ＋ (t_b − t_a) × [M − Q_max − O(t_a)] ÷ [O(t_b) − O(t_a)]', { fontSize: 23 });
}

// 4-3（1/3）頂點
{
  const s = pg('步驟 4-3（1/3）：最高點落在危險時段', '4-3 分三頁，第一頁看這一包的最高點。最高點那一刻，這一包有 Q_max；如果這時落在危險時段，別人已經超過 M 減 Q_max，加起來一定超過 M。所以只要問：最高點是什麼時候？\n\n【指左圖】進來比較快：收完那一刻最高，時間是 s 加 τ_1。它落在 z_lo 和 z_hi 中間就超過，移項得到 s 在 z_lo 減 τ_1 和 z_hi 減 τ_1 中間不能用。\n\n【指右圖】出去比較快：開始送那一刻最高，時間就是 s。所以 s 直接落在 z_lo 和 z_hi 中間就不能用，不用再減。\n\n兩個端點可以用，因為那一刻剛好等於 M。危險時段有好幾段的話，每一段各算一次。\n\n（例子：危險時段 11 到 17。進來比較快 τ_1 是 4，不能用 7 到 13；出去比較快，不能用 11 到 17。）');
  tag(s, '剛好接上');
  desc(s, '這一包自己的最高點，落在危險時段 (z_lo, z_hi)，一定超過。');
  const panel = (x0, title, col, f1, f2, ticks) => {
    T(s, title, { x: x0, y: 1.9, w: 5.6, h: 0.42, fontSize: 21, bold: true, color: col, valign: 'middle' });
    T(s, f1, { x: x0, y: 2.35, w: 5.6, h: 0.42, fontSize: 21, valign: 'middle' });
    const A = axes(s, { x: x0 + 0.1, y: 3.25, w: 5.0, h: 2.0, t0: 7, t1: 21, v0: 12, v1: 23, ticks: [], vticks: [], xlabel: '' });
    rect(s, A.X(11), A.Y(23), A.X(17) - A.X(11), A.Y(12) - A.Y(23), C.PINK);
    area(s, A, [[7, 12], [7, 14], [10, 14], [12, 18], [16, 18], [18, 14], [21, 14], [21, 12]], C.LIGHT, { lineColor: C.GREY });
    area(s, A, [[10, 14], [12, 20], [14, 22], [16, 20], [18, 14], [16, 18], [12, 18]], C.GREEN2, { lineColor: C.GREEN });
    hline(s, A, 20, {}, 'M');
    line(s, A.X(14), A.Y(22), A.X(14), A.Y(12), { color: C.GREEN, width: 1.25, dashType: 'dash' });
    s.addShape(pres.shapes.OVAL, { x: A.X(14) - 0.08, y: A.Y(22) - 0.08, w: 0.16, h: 0.16, fill: { color: C.RED }, line: { color: C.RED } });
    [[11, 'z_lo'], [17, 'z_hi']].forEach(r => T(s, r[1], { x: A.X(r[0]) - 0.4, y: A.Y(23) - 0.34, w: 0.8, h: 0.3, fontSize: 16, bold: true, color: C.RED, align: 'center' }));
    ticks.forEach(r => { line(s, A.X(r[0]), A.Y(12), A.X(r[0]), A.Y(12) + 0.07, { color: C.INK, width: 1 }); T(s, r[1], { x: A.X(r[0]) - 0.6, y: A.Y(12) + 0.08, w: 1.2, h: 0.32, fontSize: 16, align: 'center', bold: true, color: C.GREEN }); });
    T(s, f2, { x: x0 - 0.1, y: 5.9, w: 5.9, h: 0.5, fontSize: 22, bold: true, color: C.RED, align: 'center', valign: 'middle' });
  };
  panel(0.6, '進來比較快', C.BLUE, '最高點 ＝ s ＋ τ_1（收完時）', '不能用：z_lo − τ_1 ＜ s ＜ z_hi − τ_1', [[10, 's'], [14, 's ＋ τ_1']]);
  panel(6.95, '出去比較快', C.ORANGE, '最高點 ＝ s（開始送時）', '不能用：z_lo ＜ s ＜ z_hi', [[10, 's − Δ'], [14, 's']]);
}

// 4-3（2/4）轉折點
{
  const s = pg('步驟 4-3（2/3）：別人的轉折點', '第一頁檢查自己的最高點，這一頁檢查別人的轉折點，只看危險時段裡的。\n\n【指圖】這個 s，最高點那一刻加起來剛好到 M，沒有超過。可是往右一點，到了 x，別人又升高了，剩下的空間變成 h，等於 M 減 O(x)；這一包在 x 那一刻的量比 h 高，就超過了。\n\n所以條件是：這一包在 x 的量大於 h。h 只是 x 這一刻的空間，每個轉折點都要各算一個 h。\n\n為什麼只看轉折點？因為兩條線都是直線段，加起來的最高點一定在某一個轉折點上：不是自己的，就是別人的。\n\n（圖上的數字：M 等於 20，x 等於 12，別人佔 18，h 等於 2；這一包在 x 的量是 3，加起來 21，超過。兩種速率情況的判斷都一樣。）\n\n（背景在 x 突然跳的話，O(x) 取左右兩側較大的值。）');
  tag(s, '剛好接上');
  desc(s, '自己的最高點沒超過，別人的轉折點 x 還是可能超過。');
  half(s, [['h ＝ M − O(x)', 'x 那一刻剩下的空間'], ['q_s(x)', 'x 那一刻，這一包的量']], { gap: 1.3, y: 2.3 });
  const A = axes(s, { x: 6.9, y: 2.2, w: 5.4, h: 3.1, t0: 5, t1: 20, v0: 12, v1: 22, ticks: [], vticks: [], xlabel: '時間' });
  area(s, A, [[5, 12], [5, 14], [10, 14], [12, 18], [16, 18], [18, 14], [20, 14], [20, 12]], C.LIGHT, { lineColor: C.GREY });
  area(s, A, [[7, 14], [10, 17], [11, 20], [12, 21], [15, 18], [12, 18], [10, 14]], C.GREEN2, { lineColor: C.GREEN });
  hline(s, A, 20, {}, 'M');
  line(s, A.X(12), A.Y(18), A.X(12), A.Y(12), { color: C.INK, width: 1.25, dashType: 'dash' });
  const dot = (t, v, col) => s.addShape(pres.shapes.OVAL, { x: A.X(t) - 0.08, y: A.Y(v) - 0.08, w: 0.16, h: 0.16, fill: { color: col }, line: { color: col } });
  dot(11, 20, C.GREEN); dot(12, 21, C.RED);
  arrow(s, A.X(12) - 0.0, A.Y(18), A.X(12), A.Y(21) + 0.08, { color: C.GREEN, width: 2, beginArrowType: 'triangle' });
  arrow(s, A.X(13.1), A.Y(18), A.X(13.1), A.Y(20), { color: C.RED, width: 2, beginArrowType: 'triangle' });
  T(s, 'h', { x: A.X(13.1) + 0.07, y: A.Y(19) - 0.17, w: 0.3, h: 0.34, fontSize: 18, bold: true, color: C.RED, valign: 'middle' });
  T(s, 'q_s(x)', { x: A.X(12) + 0.12, y: A.Y(21) - 0.4, w: 1.0, h: 0.34, fontSize: 17, bold: true, color: C.GREEN });
  T(s, '這一包的最高點', { x: A.X(11) - 2.05, y: A.Y(20) - 0.4, w: 1.95, h: 0.32, fontSize: 16, bold: true, color: C.GREEN, align: 'right' });
  T(s, '別人 O(t)', { x: A.X(14.5) - 0.8, y: A.Y(15) - 0.17, w: 1.6, h: 0.34, fontSize: 16, bold: true, color: C.GREY, align: 'center' });
  [[7, '開始收'], [12, 'x']].forEach(q => { line(s, A.X(q[0]), A.Y(12), A.X(q[0]), A.Y(12) + 0.07, { color: C.INK, width: 1 }); T(s, q[1], { x: A.X(q[0]) - 0.5, y: A.Y(12) + 0.08, w: 1.0, h: 0.32, fontSize: 16, align: 'center', bold: q[1] === 'x' }); });
  result(s, 'q_s(x) ＞ h → 超過');
}

// 4-3（3/4）換成 s
{
  const s = pg('步驟 4-3（3/3）：換成不能用的 s', '上一頁知道這一包在 x 的量比 h 高就超過，這一頁換算成哪些 s 不能用。\n\n先找這一包的高度剛好等於 h 的兩個時刻，離 s 多遠，記成 α 和 β。紅色這段時間，這一包的量都比 h 高。算法就是高度除以斜率等於時間。\n\n【指左圖】進來比較快：上升時邊收邊送，每秒多 r_1 減 r_2，所以 α 等於 h 除以 r_1 減 r_2；下降時只剩送，每秒少 r_2，從右腳往回走 h 除以 r_2，所以 β 等於 τ_2 減 h 除以 r_2。\n\n【指右圖】出去比較快：先只收 Δ 這麼久，上升時每秒多 r_1，從左腳負 Δ 開始，所以 α 等於負 Δ 加 h 除以 r_1；下降時邊收邊送，每秒少 r_2 減 r_1，所以 β 等於 τ_2 減 h 除以 r_2 減 r_1。這裡 α 可能是負的，意思是還沒開始送，高度就到 h 了。\n\nx 落在 s 加 α 和 s 加 β 中間，就超過；移項就是最下面這條，兩種情況都一樣。兩個端點可以用，因為那一刻剛好等於 M。\n\n算出來如果有好幾段，重疊的先接起來，再從候選區間扣掉，剩下的每一段各建一個 label。\n\n（例子：S 等於 8、h 等於 2、x 等於 12。進來比較快 r_1 是 2、r_2 是 1，α 是 2、β 是 6，不能用 6 到 10；出去比較快 r_1 是 1、r_2 是 2，α 是負 2、β 是 2，不能用 10 到 14。）');
  tag(s, '剛好接上');
  desc(s, 'x 落在紅色這段時間裡，就超過。');
  T(s, 'α、β：這一包的量剛好等於 h 時，離 s 多遠', { x: 0.6, y: 1.75, w: 12.1, h: 0.4, fontSize: 19, color: C.GREY, valign: 'middle' });
  const panel = (x0, title, col, fa, fb, tri, al, be, xx, ticks) => {
    T(s, title, { x: x0, y: 2.25, w: 5.6, h: 0.42, fontSize: 21, bold: true, color: col, valign: 'middle' });
    T(s, fa, { x: x0, y: 2.68, w: 5.6, h: 0.42, fontSize: 21, valign: 'middle' });
    T(s, fb, { x: x0, y: 3.1, w: 5.6, h: 0.42, fontSize: 21, valign: 'middle' });
    const A = axes(s, { x: x0 + 0.1, y: 3.85, w: 5.0, h: 1.55, t0: tri[0][0] - 1, t1: tri[2][0] + 1, v0: 0, v1: 4.4, ticks: [], vticks: [], xlabel: '' });
    area(s, A, tri, C.GREEN2, { lineColor: C.GREEN });
    pl(s, A, tri, { color: C.GREEN, width: 2.5 });
    line(s, A.X(A.g.t0), A.Y(2), A.X(A.g.t1), A.Y(2), { color: C.RED, width: 1.5, dashType: 'dash' });
    T(s, '量 ＝ h', { x: A.X(A.g.t1) - 0.55, y: A.Y(2) - 0.4, w: 1.1, h: 0.34, fontSize: 17, bold: true, color: C.RED });
    [al, be].forEach(t => { line(s, A.X(t), A.Y(2), A.X(t), A.Y(0), { color: C.RED, width: 1, dashType: 'dash' });
      s.addShape(pres.shapes.OVAL, { x: A.X(t) - 0.07, y: A.Y(2) - 0.07, w: 0.14, h: 0.14, fill: { color: C.RED }, line: { color: C.RED } }); });
    rect(s, A.X(al), A.Y(0) - 0.06, A.X(be) - A.X(al), 0.06, C.RED);
    line(s, A.X(xx), A.Y(4.4), A.X(xx), A.Y(0), { color: C.INK, width: 1.25 });
    T(s, 'x', { x: A.X(xx) + 0.06, y: A.Y(4.4) - 0.1, w: 0.3, h: 0.3, fontSize: 17, bold: true });
    ticks.forEach(r => T(s, r[1], { x: A.X(r[0]) - 0.5, y: A.Y(0) + 0.06, w: 1.0, h: 0.32, fontSize: 15, align: 'center', color: r[2] ? C.RED : C.INK }));
  };
  panel(0.6, '進來比較快', C.BLUE, 'α ＝ h ÷ (r_1 − r_2)', 'β ＝ τ_2 − h ÷ r_2', [[0, 0], [4, 4], [8, 0]], 2, 6, 5, [[0, 's'], [2, 's＋α', 1], [6, 's＋β', 1], [8, 's＋τ_2']]);
  panel(6.95, '出去比較快', C.ORANGE, 'α ＝ −Δ ＋ h ÷ r_1', 'β ＝ τ_2 − h ÷ (r_2 − r_1)', [[-4, 0], [0, 4], [4, 0]], -2, 2, 1, [[-4, 's−Δ'], [-2, 's＋α', 1], [0, 's'], [2, 's＋β', 1], [4, 's＋τ_2']]);
  result(s, '不能用：x − β ＜ s ＜ x − α');
}

// 4-4（1/2）形狀
{
  const s = pg('步驟 4-4（1/3）：會早到時，佔用是梯形', '前面剛好接上的時候，這一包的佔用是三角形。這一頁是會早到的情況，形狀會變成梯形。\n\n為什麼會早到？因為下一段還沒開，或是被別人的預約擋住，上一跳就算取最晚的 hi_1 出發，到了還是要等。不管原因是哪一個，都只看 s 有沒有比 hi_1 加 d_1 加 Δ 晚。\n\n【指左邊斜邊】上一跳已經取最晚，不能再往後，所以收的時間是固定的，從 hi_1 加 d_1 開始，收 τ_1 這麼久。\n\n【指中間平的】收完就在節點裡等，佔滿 S。\n\n【指右邊斜邊】到了 s 開始送，慢慢降下來。\n\n【指虛線】s 往後移，左邊不會動，只有中間等的時間變長。\n\nR(t) 就是到 t 為止已經收進來的量，跟 s 沒有關係。\n\n（老師若問來源：來源也用這個算法，只是封包一開始就整包在裡面，沒有左邊的斜邊，R(t) 一直等於 S。）\n\n（老師若問還沒收完就開始送呢：那最高點會不到 S，但後面的算法一樣，因為都是用已收減已送。）\n\n（老師若問跟剛好接上差在哪：剛好接上時，上一跳還可以往後調，整個三角形會跟著 s 一起移動；這裡上一跳已經調到最晚，收就停在原地。）');
  tag(s, '會早到、來源');
  desc(s, '收的時間固定，s 越晚，只有「等」變長。');
  half(s, [['s ＞ hi_1 ＋ d_1 ＋ Δ', '下一段還沒開，或被預約擋住，上一跳最晚送也會早到'], ['收：從 hi_1 ＋ d_1 開始，收 τ_1 秒', '不能再往後，跟 s 無關'], ['R(t) ＝ min{ S, r_1(t − hi_1 − d_1) }', '到 t 為止已收的量；來源 R(t) ＝ S']], { fs: 24 });
  const A = axes(s, { x: 7.5, y: 2.25, w: 4.8, h: 2.3, t0: 0, t1: 16, v0: 0, v1: 7.2, ticks: [], vticks: [], xlabel: '' });
  area(s, A, [[1, 0], [4, 6], [8, 6], [12, 0]], C.ORANGE2, { lineColor: C.ORANGE, lw: 1.75 });
  line(s, A.X(8), A.Y(6), A.X(11), A.Y(6), { color: C.ORANGE, width: 1.75, dashType: 'dash' });
  line(s, A.X(11), A.Y(6), A.X(15), A.Y(0), { color: C.ORANGE, width: 1.75, dashType: 'dash' });
  const mid = (str, t, v) => T(s, str, { x: A.X(t) - 0.4, y: A.Y(v) - 0.2, w: 0.8, h: 0.4, fontSize: 20, bold: true, color: C.ORANGE, align: 'center', valign: 'middle' });
  mid('收', 3.1, 2.2); mid('等', 6, 3.6); mid('送', 9, 2.2);
  T(s, 'S', { x: 7.05, y: A.Y(6) - 0.18, w: 0.36, h: 0.36, fontSize: 17, bold: true, align: 'right', valign: 'middle' });
  line(s, A.X(0), A.Y(6), A.X(4), A.Y(6), { color: C.GREY, width: 1, dashType: 'dash' });
  line(s, A.X(8), A.Y(6), A.X(8), A.Y(0), { color: C.BLUE, width: 1.25, dashType: 'dash' });
  const y0 = A.Y(0);
  T(s, 'hi_1 ＋ d_1', { x: A.X(1) - 0.75, y: y0 + 0.08, w: 1.5, h: 0.34, fontSize: 16, bold: true, align: 'center' });
  T(s, 's', { x: A.X(8) - 0.3, y: y0 + 0.08, w: 0.6, h: 0.34, fontSize: 18, bold: true, color: C.BLUE, align: 'center' });
  arrow(s, A.X(8.6), y0 + 0.27, A.X(11), y0 + 0.27, { color: C.BLUE, width: 2 });
  T(s, '往後', { x: A.X(11.2), y: y0 + 0.1, w: 0.9, h: 0.34, fontSize: 16, color: C.BLUE });
  T(s, '時間', { x: A.X(16) - 0.6, y: y0 + 0.1, w: 0.8, h: 0.3, fontSize: 14, color: C.GREY, align: 'right' });
  rect(s, A.X(7), y0 + 0.6, A.X(16) - A.X(7), 0.38, C.BLUE3, { lineColor: C.BLUE });
  T(s, '下一段可以送的時間', { x: A.X(7), y: y0 + 0.6, w: A.X(16) - A.X(7), h: 0.38, fontSize: 16, bold: true, color: C.BLUE, align: 'center', valign: 'middle' });
  result(s, 's 越晚，等越久 → 要找出最晚能等到什麼時候', { y: 6.15 });
}

// 4-4（2/3）最晚出發時間
{
  const s = pg('步驟 4-4（2/3）：最晚什麼時候開始送', '這一頁算最晚什麼時候要開始送，叫 s_max。\n\n先假設都不送。\n\n【指灰色】灰色 O(t) 是別人的佔用。\n\n【指橘色】橘色 R(t) 是這一包已經收的量，疊在別人上面。\n\n【指紅色粗線】疊起來超過 M 的部分就是 E(t)，是在那一刻之前一定要先送掉的量。\n\n【指藍色箭頭】每秒送 r_2，所以送掉它要花 E(t) 除以 r_2 這麼久，從那一刻往前推這麼久，就是最晚開始送的時間。\n\n【指 s_max】從 s_max 開始送，到了 t 剛好等於 M，不會超過。再晚一點就會超過。\n\n如果後面有好幾個地方會超過，每個都往前推，取最早的。\n\n（圖上的數字：M 等於 10，這一包 6，r_2 是每秒 0.5。第 14 秒別人是 8，8 加 6 減 10，多出 4，送掉要 8 秒，所以最晚第 6 秒開始送。）\n\n（老師若問式子怎麼來：每一刻，已經送掉的量不能少於多出來的量，也就是 r_2 乘 t 減 s，要大於等於 E(t)，移項就得到 s 不能晚於 t 減 E(t) 除以 r_2。）\n\n（老師若問要算幾個時刻：E(t) 是直線段組成的，只要算大於 0 的區段兩端，和中間的轉折點，每個只做一次減法和除法。第一次開始超過 M 的時刻加 τ_2 之後，這一包一定送完了，後面不用算。）\n\n（老師若問為什麼不能等到開始超過才送：那一刻剛好全滿，如果我送得比總量漲得慢，後面還是會超過。可以翻到最後的備用頁。）\n\n（老師若問不知道 s 怎麼算 E(t)：E(t) 只看 O(t) 和 R(t)，別人的佔用在表裡，收的時間是固定的，都跟 s 無關。）');
  tag(s, '會早到、來源');
  desc(s, '多出來的量，要在超過之前先送掉。');
  half(s, [['E(t) ＝ O(t) ＋ R(t) − M', '都不送的話，多出來的量'], ['E(t) ÷ r_2', '送掉它要花的時間'], ['t − E(t) ÷ r_2', '從那一刻往前推，最晚要開始送的時間']], { fs: 26, y: 2.1, gap: 1.2 });
  const A = axes(s, { x: 7.0, y: 2.05, w: 5.0, h: 2.85, t0: 0, t1: 18.5, v0: 0, v1: 15, ticks: [], vticks: [], xlabel: '' });
  area(s, A, [[1, 0], [3, 6], [6, 6], [14, 14], [18, 6], [18, 0], [14, 8], [6, 0]], C.ORANGE2, { lineColor: C.ORANGE });
  area(s, A, [[6, 0], [14, 8], [18, 0]], C.LIGHT, { lineColor: C.GREY });
  hline(s, A, 10, {}, 'M');
  T(s, 'R(t)', { x: A.X(4.3) - 0.5, y: A.Y(3) - 0.18, w: 1.0, h: 0.36, fontSize: 19, bold: true, color: C.ORANGE, align: 'center' });
  T(s, 'O(t)', { x: A.X(12.2) - 0.5, y: A.Y(2.6) - 0.18, w: 1.0, h: 0.36, fontSize: 19, bold: true, color: C.GREY, align: 'center' });
  const y0 = A.Y(0);
  line(s, A.X(14), A.Y(10), A.X(14), y0 + 0.42, { color: C.GREY, width: 1.25, dashType: 'dash' });
  line(s, A.X(14), A.Y(14), A.X(14), A.Y(10), { color: C.RED, width: 5 });
  T(s, 'E(t)', { x: A.X(14) + 0.55, y: A.Y(13) - 0.18, w: 0.8, h: 0.36, fontSize: 19, bold: true, color: C.RED });
  line(s, A.X(6), y0, A.X(6), y0 + 0.42, { color: C.BLUE, width: 1.75 });
  arrow(s, A.X(14), y0 + 0.24, A.X(6), y0 + 0.24, { color: C.BLUE, width: 2.5 });
  T(s, 'E(t) ÷ r_2', { x: A.X(10) - 0.8, y: y0 + 0.3, w: 1.6, h: 0.36, fontSize: 17, bold: true, color: C.BLUE, align: 'center' });
  T(s, 's_max', { x: A.X(6) - 0.6, y: y0 + 0.44, w: 1.0, h: 0.36, fontSize: 19, bold: true, color: C.BLUE, align: 'center' });
  T(s, 't', { x: A.X(14) - 0.3, y: y0 + 0.44, w: 0.6, h: 0.36, fontSize: 19, bold: true, align: 'center' });
  T(s, '時間', { x: A.X(18.5) - 0.5, y: y0 + 0.1, w: 0.75, h: 0.3, fontSize: 14, color: C.GREY, align: 'right' });
  result(s, 's_max ＝ min_t { t − E(t) ÷ r_2 }', { y: 5.9 });
  T(s, '只看 E(t) ＞ 0 的時候；都沒有，就不用刪', { x: 0.6, y: 6.55, w: 12.1, h: 0.36, fontSize: 18, color: C.GREY, align: 'center' });
}

// 4-4（3/3）可用區間
{
  const s = pg('步驟 4-4（3/3）：可用區間', '上一頁算出 s_max，這一頁把可以出發的區間寫完整。\n\n【指左邊】下界有兩個，都要滿足，所以取較晚的。a_i 是這個空檔開始的時間，預約在步驟 3 已經扣掉了。hi_1 加 d_1 加 Δ 是會早到的起點，比它早就是剛好接上，前面 4-1 到 4-3 處理過了。\n\n【指右邊】上界有三個，都要滿足，所以取較早的。s_max 是 buffer 不能超過；b_i 減 τ_2 是空檔結束前要送完；T 減 τ_2 減 d_2 是期限前要到。\n\n【指圖】中間綠色就是可以出發的時間。s_max 之後全部刪掉，因為這一包已經在裡面，越晚送佔越久，只會更糟。\n\n如果下界比上界還大，這一段就不能用。\n\n（老師若問來源：來源沒有上一跳，下界改成 a_i 和 g 取較晚的，g 是封包產生的時間。）\n\n（老師若問 4-3 為什麼會切成很多段：那邊收會跟著 s 往後移，可以等高峰過了才進來，所以是挖掉中間；這裡收不會動，越晚送只會佔越久，所以只刪掉後面。）');
  tag(s, '會早到、來源');
  desc(s, '從可以送的時候開始，到 s_max 為止。');
  const col = (x, cx, title, arr) => { T(s, title, { x, y: 1.95, w: 5.5, h: 0.45, fontSize: 22, bold: true });
    arr.forEach((r, i) => { T(s, r[0], { x, y: 2.5 + i * 0.58, w: cx - x, h: 0.5, fontSize: 23, valign: 'middle' });
      T(s, r[1], { x: cx, y: 2.5 + i * 0.58, w: 3.2, h: 0.5, fontSize: 19, color: C.GREY, valign: 'middle' }); }); };
  col(0.9, 3.5, '最早：取較晚的', [['a_i', '空檔開始'], ['hi_1 ＋ d_1 ＋ Δ', '會早到的起點']]);
  col(7.1, 9.2, '最晚：取較早的', [['s_max', 'buffer 不超過'], ['b_i − τ_2', '空檔結束前送完'], ['T − τ_2 − d_2', '期限前送到']]);
  const y = 4.65, X = t => 1.3 + t * 0.62;
  const bar = (a, b, f, c, str) => { rect(s, X(a), y, X(b) - X(a), 0.42, f, { lineColor: c });
    T(s, str, { x: X(a), y, w: X(b) - X(a), h: 0.42, fontSize: 18, bold: true, color: c, align: 'center', valign: 'middle' }); };
  bar(4.5, 9.5, C.GREEN2, C.GREEN, '可用'); bar(9.5, 14, C.PINK, C.RED, '刪掉');
  arrow(s, X(0), y + 0.42, X(17), y + 0.42, { color: C.INK, width: 1.25 });
  [[1.8, 'hi_1 ＋ d_1 ＋ Δ', C.INK], [4.5, 'a_i', C.INK], [9.5, 's_max', C.RED], [14, 'b_i − τ_2', C.INK]].forEach(([t, str, c]) => {
    line(s, X(t), y + 0.42, X(t), y + 0.54, { color: c, width: 1.5 });
    T(s, str, { x: X(t) - 1.1, y: y + 0.56, w: 2.2, h: 0.36, fontSize: 18, bold: true, color: c, align: 'center' }); });
  T(s, '時間', { x: X(17) - 0.6, y: y + 0.56, w: 0.8, h: 0.3, fontSize: 14, color: C.GREY, align: 'right' });
  result(s, 'max{ a_i, hi_1 ＋ d_1 ＋ Δ } ≤ s ≤ min{ s_max, b_i − τ_2, T − τ_2 − d_2 }', { y: 5.9, fontSize: 25 });
  T(s, '來源的最早時間是 max{ a_i, g }', { x: 0.6, y: 6.55, w: 12.1, h: 0.36, fontSize: 18, color: C.GREY, align: 'center' });
}

// 步驟 4 總整理
{
  const s = pg('步驟 4：實際怎麼算', '前面的圖是觀念，程式實際上照這四步算，不用畫圖。\n\n【指第 1 列】先拿步驟 3 切好的候選區間，用 hi_1 加 d_1 加 Δ 切成兩半。前半是剛好接上，後半是會早到。來源沒有上一跳，整段都算後半。\n\n【指第 2 列】前半，掃轉折點表，找出別人佔用超過 M 減 Q_max 的每一段，就是 z_lo 到 z_hi。每一段算出不能用的 s，全部扣掉。兩段速率一樣的話，這一包佔用是 0，前半不用查。\n\n【指第 3 列】後半，也是掃轉折點表，每個超過 M 的時刻往前推，取最早的，就是 s_max。只留 s_max 以前的。\n\n【指第 4 列】兩半剩下的合起來，每一段各建立一個新的 label。如果都沒有剩，這條 contact 就不能用。\n\n【指紅字】背景有好幾個高峰也是一樣做，掃到幾段就處理幾段，不用另外的算法。\n\n（老師若問 z_lo、z_hi 怎麼算：相鄰兩個轉折點，一個沒超過、一個超過，中間是直線，用內插，在 4-2。）\n\n（老師若問要不要每個時間都查：不用，轉折點中間都是直線，最嚴的一定在兩端。）\n\n（老師若問後半要查到哪裡：第一次開始超過的時刻，再加 τ_2。那時候這一包一定送完了，後面不用查。）');
  desc(s, '切開 → 前半 → 後半 → 合起來');
  tbl(s, [['', '做什麼', '得到什麼', '頁'],
    ['1　切開', '候選區間用 hi_1 ＋ d_1 ＋ Δ 切成兩半', '前：剛好接上，後：會早到', '14'],
    ['2　前半', '掃轉折點表，找每一段 (z_lo, z_hi)', '扣掉不能用的 s', '16～19'],
    ['3　後半', '掃轉折點表，t − E(t) ÷ r_2 取最早', '只留 s ≤ s_max', '20～22'],
    ['4　合起來', '兩半剩下的時間合起來', '每一段建立一個 label', '24']],
    { x: 0.6, y: 1.95, w: 12.1, colW: [1.8, 4.9, 3.7, 1.7], fs: 19, rowH: 0.72, alignCol: ['left', 'left', 'left', 'center'] });
  result(s, '背景有好幾個高峰也一樣，掃到幾段就處理幾段', { y: 6.1 });
}

// 步驟 5
{
  const s = pg('步驟 5：建立 label', '第五步，剩下可以用的時間建立 label。label 記三樣東西：哪條 contact、可出發時間 lo 到 hi、前一個 label 是誰，回推路徑時用。key 等於 lo 加 τ 加 d，就是最早抵達下一站的時間。放進清單之前做一次去重：同一條 contact、同一段出發時間，已經有 label，而且舊 label 經過的禁止節點，新 label 也都經過了，那這段時間就不重複放。禁止節點是第九步 DSSR 標記的節點。');
  desc(s, '剩下的每一段時間，建立一個 label。');
  rows(s, [['contact', '走哪一條'], ['[lo, hi]', '可出發時間'], ['前一個 label', '回推路徑用']], { cx: 4.6, gap: 0.85 });
  T(s, '重複的 label 不放進清單', { x: 1.2, y: 4.7, w: 11, h: 0.45, fontSize: 20, color: C.GREY });
  result(s, 'key ＝ lo ＋ τ ＋ d（最早抵達下一站）', { y: 5.45 });
}

// 步驟 6
{
  const s = pg('步驟 6：取 key 最小的 label', '第六步，從清單取 key 最小的 label，也就是最早能抵達下一站的那一個。');
  desc(s, '從清單取 key 最小的 label。');
  result(s, 'key 最小 ＝ 最早抵達下一站', { y: 3.0 });
}

// 步驟 7
{
  const s = pg('步驟 7：還沒到 hot spot，回到第 2 步', '第七步，如果取出來的 label 抵達的節點不是 hot spot，就到那個節點，回到第二步，重新列出對外的 contact、取時間、做 buffer 判定、建立 label。為什麼第一個到 hot spot 的就是最早？因為每多走一跳，時間只會變晚，清單裡其他 label 再怎麼走都不會更早。');
  desc(s, '看取出的 label 到了哪裡。');
  rows(s, [['還沒到 hot spot', '到那個節點，回到第 2 步'], ['到了 hot spot', '進入第 8 步']], { cx: 5.0, gap: 0.95 });
  result(s, '每多走一跳只會更晚 → 第一個到的就是最早', { y: 4.6 });
}

// 步驟 8
{
  const s = pg('步驟 8：到了 hot spot，回推出發時間', '第八步，到了 hot spot，由後往前推回每一跳的出發時間。最後一跳取最後一個 label 的最早出發 lo。往前每一跳，出發時間等於下一跳出發時間，減掉這一跳的傳播延遲 d_i，再減 Δ_i，讓封包剛好接上。如果算出來比這一跳 label 的最晚出發 hi_i 還晚，就取 hi_i，這時封包要在中繼節點等，步驟 4-4 已經檢查過。回推用的時間，就是 buffer 判定時假設的那組，所以排出來一定可行。');
  desc(s, '由後往前，推回每一跳的出發時間。');
  rows(s, [['s_k ＝ lo_k', '最後一跳：取最早'], ['s_i ＝ s_{i+1} − d_i − Δ_i', '往前一跳：剛好接上'], ['比 hi_i 晚 → 取 hi_i', '會早到，4-4 已檢查']], { cx: 6.2, gap: 0.95 });
}

// 步驟 9
{
  const s = pg('步驟 9：路徑重複經過節點 → DSSR', '第九步，如果找到的路徑重複經過同一個節點，就用 DSSR 處理，這是 Righini 和 Salani 2008 年提出的方法。把重複經過的節點加入 θ，θ 是不可重複經過的節點集合，然後重新搜尋。例如第一輪找到來源、A、B、A、H，A 經過兩次，把 A 加入 θ，第二輪找到來源、A、B、H。只要傳播延遲 d 至少有一個大於 0 的下限 d_min，每輪都會停；θ 每輪至少多一個節點，所以最多搜節點數加一輪。');
  desc(s, '路徑重複經過同一個節點，就禁止它重複，再搜一次。');
  rows(s, [['1. 重複的節點加入 θ', 'θ：不可重複經過的節點'], ['2. 重新搜尋', ''], ['3. 沒有重複就停', '最多「節點數 ＋ 1」輪']], { cx: 6.2, gap: 0.95 });
  T(s, 'Righini & Salani 2008', { x: 1.2, y: 5.3, w: 11, h: 0.4, fontSize: 18, color: C.GREY });
}

// 步驟 10
{
  const s = pg('步驟 10：寫入預約和 buffer 佔用', '第十步，寫入資源。寫入前先用另一支獨立程式把所有限制檢查一次。每一跳的 contact，把 s_i 到 s_i 加 τ_i 這段加入預約；每個經過的節點 n，把這一包在 n 的量加進背景曲線 O_n(t)。這樣下一包在第三步和第四步就會看到這些預約和佔用。然後換下一包，從第一步重新開始。');
  desc(s, '寫入資源，換下一包。');
  rows(s, [['每一跳的 contact', '預約 [s_i, s_i ＋ τ_i)'], ['每個經過的節點', 'O(t) 加上這一包的量'], ['下一包', '回到步驟 1']], { cx: 5.2, gap: 0.95 });
}

// 範例（10 步驟）
require('./example_block_v2_22')(L, pg, desc, lines);

// 備用：4-4 為什麼要提早送
{
  const s = pg('備用｜4-4：為什麼不能只看第一次碰到 M', '最直覺的想法是，等到碰到 M 的那一刻才開始送。這一頁說明為什麼這樣不一定夠。\n\n圖上的灰色虛線是都不送的總量，藍線是有送的總量。\n\n【指左圖】如果我送得比總量漲得快，碰到 M 才開始送，藍線馬上往下，不會超過，這樣就可以。\n\n【指右圖藍線】如果我送得比總量漲得慢，雖然開始送了，別人還是一直進來，藍線會繼續往上，還是超過 M。\n\n【指右圖綠線】所以要提早開始送，讓最高的地方剛好到 M。\n\n要提早多少，就要看後面最高會超出多少，也就是步驟 4-4 第二頁的 E(t)。\n\n（圖上的數字：M 等於 10，這一包 6，總量每秒漲 1。左圖每秒送 2，右圖每秒送 0.5。右圖第 10 秒碰到 M，第 14 秒最高，都不送會到 14，超出 4，所以要提早到第 6 秒開始送。）');
  desc(s, '碰到 M 才開始送，可能來不及。');
  const pan = (x, title, slow) => {
    T(s, title, { x: x - 0.1, y: 1.95, w: 5.6, h: 0.45, fontSize: 21, bold: true });
    const A = axes(s, { x, y: 2.75, w: 4.7, h: 2.3, t0: 0, t1: 18, v0: 0, v1: 14.5, ticks: [], vticks: [], xlabel: '' });
    hline(s, A, 10, {}, 'M');
    pl(s, A, [[10, 10], [14, 14], [18, 6]], { color: C.LINE, width: 1.5, dashType: 'dash' });
    if (slow) {
      area(s, A, [[10, 10], [14, 12], [14.8, 10]], C.PINK, { lineColor: C.PINK });
      pl(s, A, [[6, 6], [14, 10], [18, 0]], { color: C.GREEN });
    }
    pl(s, A, slow ? [[1, 0], [3, 6], [6, 6], [10, 10], [14, 12], [18, 2]] : [[1, 0], [3, 6], [6, 6], [10, 10], [13, 7], [14, 8], [18, 0]], { color: C.BLUE });
    const y0 = A.Y(0);
    const mk = (t, v, str, c, w) => { line(s, A.X(t), A.Y(v), A.X(t), y0 + 0.08, { color: c, width: 1.25, dashType: 'dash' });
      T(s, str, { x: A.X(t) - w / 2, y: y0 + 0.1, w, h: 0.34, fontSize: 16, bold: true, color: c, align: 'center' }); };
    mk(10, 10, '碰到 M', C.BLUE, 1.2); if (slow) mk(6, 6, '提早送', C.GREEN, 1.0);
    T(s, '都不送', { x: A.X(14) - 0.45, y: A.Y(14) - 0.36, w: 0.9, h: 0.3, fontSize: 14, color: C.GREY, align: 'center' });
    T(s, slow ? '碰到 M 才送，還是超過' : '碰到 M 才送，來得及', { x: x - 0.1, y: 5.55, w: 4.9, h: 0.4, fontSize: 19, bold: true, color: slow ? C.RED : C.BLUE, align: 'center' });
  };
  pan(0.9, '送得比總量漲得快', false); pan(7.2, '送得比總量漲得慢', true);
  result(s, '要提早多少？看後面最高會超出多少', { y: 6.15 });
}

// 待決
{
  const s = pg('想請老師決定的 7 件事', '最後有七件事想請老師幫我決定。第一，模型假設：一條 contact 同一時間只傳一包，用整條速率，不搶占，老師同意嗎？如果老師希望出口的速率可以分給好幾包同時用，那是方法層級的改變，我需要重新設計。第二，這個方法可以定案嗎？定案後就開始正式實驗。第三，傳播延遲 d 要怎麼設？Ring Road 原始資料是 0，可是 DSSR 要停需要 d 大於 0；可以依距離逐條算，或取固定值。第四，要不要實作 FEAP-CB 做比較。第五，被拒絕的封包怎麼處理。第六，抵達時間一樣時怎麼選。第七，想請老師看證明草稿。');
  lines(s, ['一條 contact 一次只傳一包，老師同意嗎？', '方法可以定案嗎？', '傳播延遲 d 怎麼設？', '要不要跟 FEAP-CB 比較？', '被拒絕的封包怎麼處理？', '抵達時間相同時怎麼選？', '請老師審閱證明草稿'], { y: 1.4, fs: 24, gap: 0.75, x: 1.2 });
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

// 上次的問題
{
  const s = pg('上次的問題與這次的回答', '上次老師主要問了五個問題，我先列出來，每一個在後面哪一頁回答。\n\n第一，前面什麼時候送進來、後面什麼時候送出去，兩個互相影響，怎麼決定？兩個都要決定。後面的時間固定以後，前面盡量晚送，佔用最少，所以前面的時間由後面決定。\n\n第二，下一段中間被別人預約，還是三角形嗎？上次我說下一段有開就是三角形，這個說法不對。應該看上一跳能不能延到剛好趕上，延得到才是三角形，延不到就要等。\n\n第三，所有狀況有沒有列完？我把上一段、下一段的預約可能怎麼擺，全部列出來。\n\n第四，最高點一定在收完的時候嗎？我上次說的是這一包自己的最高點，不是整個 buffer 的最高點。別人的高峰會另外檢查。\n\n第五，圖只是觀念，實際上怎麼算？第 23 頁把整個步驟 4 從頭到尾串起來。');
  tbl(s, [['上次的問題', '這次的回答', '頁'],
    ['進來、出去的時間怎麼決定？', '兩個都要決定，上一跳盡量晚送', '11、12'],
    ['中間被預約，還是三角形嗎？', '上一跳延得到才是，延不到要等', '12、13'],
    ['所有狀況有列完嗎？', '依預約的位置全部列出', '6、7、13、14'],
    ['最高點一定在收完時嗎？', '那是這一包自己的，別人另外檢查', '15、18'],
    ['實際上怎麼算？', '掃轉折點表，從頭到尾四步', '23']],
    { x: 0.7, y: 1.5, w: 11.9, colW: [4.6, 5.4, 1.9], fs: 22, rowH: 0.8, alignCol: ['left', 'left', 'center'] });
}

// 步驟 4：O(t) 怎麼存
{
  const s = pg('備用：背景 O(t) 怎麼存', '這一頁講 O(t) 實際怎麼存。\n\n收和送的速率都固定，所以兩個轉折點中間一定是直線，不用每一秒都存，只存轉折點就好。每個轉折點記兩個數字：時間、那一刻的佔用量。上一頁的例子就是三個點：第 0 秒 10、第 4 秒 2、第 6 秒 0。中間的時間要用時，拿前後兩個點算就知道。\n\n【指右圖】排定新的一包以後，把它的轉折點加進來。例如新的一包走另一個出口，第 2 秒開始收，第 4 秒最多佔 2，第 6 秒送完。先把兩邊的時間合在一起，變成 0、2、4、6，再把每個時間的佔用量相加：第 2 秒原本是 6，加 0 還是 6；第 4 秒原本是 2，加 2 變成 4。所以更新後是四個點。\n\n（老師若說不用存、用算的就好：這些點就是從已排好的收送時間算出來的，存起來是為了不用每次重算，兩種做法結果一樣。）\n\n（老師若問會不會突然跳：會，例如封包在來源產生，整包一次出現。這時同一個時間存兩個值，跳之前和跳之後。）');
  desc(s, '只存轉折點，中間是直線，用算的就知道。');
  half(s, [['一個轉折點 ＝ (時間, 佔用量)', ''], ['原本：(0, 10)、(4, 2)、(6, 0)', ''], ['新的一包：(2, 0)、(4, 2)、(6, 0)', ''], ['時間合在一起，佔用量相加', '']], { gap: 0.9, y: 2.1 });
  const A = axes(s, { x: 8.3, y: 2.1, w: 4.0, h: 3.2, t0: 0, t1: 8, v0: 0, v1: 11, ticks: [0, 2, 4, 6], vticks: [2, 4, 6, 10], xlabel: '時間' });
  pl(s, A, [[2, 0], [4, 2], [6, 0]], { color: C.GREEN, width: 2.5 });
  pl(s, A, [[2, 6], [4, 2], [6, 0]], { color: C.LINE, width: 2, dashType: 'dash' });
  pl(s, A, [[0, 10], [2, 6], [4, 4], [6, 0]], { color: C.RED, width: 3 });
  [[0, 10], [2, 6], [4, 4], [6, 0]].forEach(q => s.addShape(pres.shapes.OVAL, { x: A.X(q[0]) - 0.08, y: A.Y(q[1]) - 0.08, w: 0.16, h: 0.16, fill: { color: C.RED }, line: { color: C.RED } }));
  T(s, '更新後', { x: A.X(4) + 0.15, y: A.Y(4) - 0.32, w: 1.2, h: 0.3, fontSize: 15, bold: true, color: C.RED });
  T(s, '原本', { x: A.X(2.1) - 0.25, y: A.Y(3.6), w: 0.7, h: 0.3, fontSize: 15, bold: true, color: C.GREY });
  T(s, '新的一包', { x: A.X(0.2), y: A.Y(1.5), w: 1.1, h: 0.3, fontSize: 15, bold: true, color: C.GREEN });
  result(s, '更新後：(0, 10)、(2, 6)、(4, 4)、(6, 0)');
}

// 步驟 4：O(t) 怎麼更新
{
  const s = pg('備用：背景 O(t) 怎麼更新', '這一頁講上一頁的更新是怎麼算出來的，分三步。\n\n第一步，把兩邊的時間合在一起。原本有 0、4、6，新的一包有 2、4、6，合起來是 0、2、4、6。\n\n第二步，每個時間，兩邊各查一個值。【指第 2 秒那列】原本的表沒有第 2 秒，就用前後兩個點算：第 0 秒是 10，第 4 秒是 2，中間是直線，所以第 2 秒是 10 加上負 8 乘 2 除以 4，等於 6。新的一包在開始收之前、送完之後都是 0。\n\n第三步，兩個值相加，存回去，就是最右邊這一欄。\n\n什麼時候更新？這一包整條路找完、出發時間固定以後，也就是步驟 10 才更新。找路的時候只是拿來比對，不會改這張表。每個經過的節點各有一張自己的表，各更新一次。\n\n（老師若問表會不會越來越長：相加後如果某個點剛好在前後兩點的直線上，就不是轉折點，可以刪掉。）');
  desc(s, '時間合在一起，缺的值用算的補，再相加。');
  tbl(s, [['時間', '原本', '新的一包', '更新後'], ['0', '10', '0', '10'], ['2', '6（用算的）', '0', '6'], ['4', '2', '2', '4'], ['6', '0', '0', '0']],
    { x: 1.6, y: 1.95, w: 10.1, colW: [1.9, 3.0, 2.6, 2.6], fs: 23, rowH: 0.62, hl: [2] });
  T(s, '第 2 秒：10 ＋ (2 − 10) × (2 − 0) ÷ (4 − 0) ＝ 6', { x: 0.6, y: 5.25, w: 12.1, h: 0.5, fontSize: 21, color: C.GREY, align: 'center', valign: 'middle' });
  result(s, 'O(t) ＝ O(t_a) ＋ [O(t_b) − O(t_a)] × (t − t_a) ÷ (t_b − t_a)', { y: 5.85, fontSize: 25 });
  T(s, 't_a、t_b：t 前後的兩個轉折點', { x: 0.6, y: 6.5, w: 12.1, h: 0.4, fontSize: 18, color: C.GREY, align: 'center' });
}

// 延不到
{
  const s = pg('備用：上一跳延不到，才會早到', '同一個例子，只把上一段改成第 17 秒就結束。\n\n下一跳一樣最早第 13 秒出發。\n\n【指上一段橘色】可是上一跳要在第 17 秒前傳完，最晚第 12 秒就要出發，延不到 13。所以封包早到 1 秒，要在 B 等，這就是會早到，用 4-4。\n\n這裡第 13 秒開始送的時候，前面還沒收完，所以最高只有 1 秒的量，不到整包。\n\n所以會不會變成等待，不是看有沒有被預約，也不是看下一段開了沒，只看 s 有沒有超過 hi_1 加 d_1 加 Δ。\n\n（老師若問擋更久會怎樣：如果預約是 12 到 18，下一跳要第 18 秒才能送，前面第 17 秒就收完了，會先整包等 1 秒，變成梯形，算法一樣。）\n\n（這個例子和前面的例子都在主程式跑過，結果一樣。）');
  tag(s, '會早到');
  desc(s, '上一跳已經最晚，還是早到，才需要等。');
  half(s, [['s ＝ 13', '7 ＜ s ＜ 13 會撞到預約，最早第 13 秒'], ['hi_1 ＝ 17 − 5 ＝ 12', '上一段比較早結束，最晚第 12 秒出發'], ['p ＝ min{ hi_1, s − d_1 − Δ } ＝ 12', '延不到 13，早到 1 秒']], { fs: 24, y: 1.95, gap: 1.2 });
  const X = twoRows(s, 7.2, 0.42, { y: 1.95, end1: 17, p: 12 });
  T(s, 'B 的佔用', { x: 7.2, y: 3.75, w: 2.0, h: 0.32, fontSize: 16, bold: true });
  const y0 = 4.95, Y = v => y0 - v * 0.4;
  area(s, { X, Y }, [[12, 0], [13, 1], [17, 1], [18, 0]], C.ORANGE2, { lineColor: C.ORANGE });
  axisT(s, X, y0, [10, 12, 13, 17, 18, 20]);
  T(s, '佔 1 秒的量', { x: X(15) - 1.2, y: Y(1) - 0.38, w: 2.4, h: 0.34, fontSize: 16, bold: true, color: C.ORANGE, align: 'center' });
  result(s, '13 ＞ 12 → 會早到，用 4-4', { y: 5.75 });
  T(s, '傳 5 秒，兩段速率一樣，d_1 ＝ 0，所以 Δ ＝ 0', { x: 0.6, y: 6.4, w: 12.1, h: 0.4, fontSize: 18, color: C.GREY, align: 'center' });
}

// 通式
{
  const s = pg('備用：這一包佔用的通式', '不管是剛好接上還是會早到，這一包在 B 的佔用都是同一條式子：已收減已送。\n\n【指第一行】已收：從 p 加 d_1 開始收，每秒收 r_1，收到 S 就停。\n\n【指第二行】已送：從 s 開始送，每秒送 r_2，送到 S 就停。\n\n還沒開始收、還沒開始送的時候，就是 0。\n\n【指第三行】p 就是前面講的，上一跳盡量晚送。剛好接上時，p 等於 s 減 d_1 減 Δ，會跟著 s 一起動，所以形狀固定，整個平移。會早到時，p 停在 hi_1，不會動，所以 s 越晚，等越久。\n\n【指紅字】要檢查的只有一件事，別人的佔用加上這一包，每一刻都不能超過 M。\n\n接下來 4-1 到 4-3 講剛好接上，4-4 講會早到和來源。\n\n（老師若問來源：來源沒有上一跳，已收一直是 S，其他一樣。）');
  desc(s, '剛好接上、會早到，都用同一條式子，只差在 p。');
  T(s, 'q_s(t) ＝ 已收 − 已送', { x: 0.6, y: 1.95, w: 12.1, h: 0.6, fontSize: 30, bold: true, align: 'center', valign: 'middle' });
  rows(s, [['已收', 'min{ S, r_1(t − p − d_1) }'], ['已送', 'min{ S, r_2(t − s) }'], ['p', 'min{ hi_1, s − d_1 − Δ }']].map(z => [z[0], '']), { y: 2.85, gap: 0.78 });
  ['min{ S, r_1(t − p − d_1) }', 'min{ S, r_2(t − s) }', 'min{ hi_1, s − d_1 − Δ }'].forEach((str, i) => {
    T(s, str, { x: 2.6, y: 2.85 + i * 0.78, w: 5.2, h: 0.55, fontSize: 25, valign: 'middle' });
    T(s, ['還沒開始收是 0；來源一直是 S', '還沒開始送是 0', '上一跳盡量晚送'][i], { x: 7.9, y: 2.85 + i * 0.78, w: 4.9, h: 0.55, fontSize: 20, color: C.GREY, valign: 'middle' }); });
  result(s, 'O(t) ＋ q_s(t) ≤ M，每一刻都要成立', { y: 5.6 });
}

// 4-1（2/2）Q_max 與進來時間
{
  const s = pg('備用：Q_max 與進來的時間', 'Q_max 就是三角形的最高點。老師上次問，進來的時間不同，Q_max 會不會變？會。設 w 是比剛好接上早到多久。早到 w，進來比較快時，最高點變成 Q_max 加 r_2 乘 w；出去比較快時，變成 Q_max 加 r_1 乘 w，最多到整包 S。因為送出時間一樣，進來越早，每一刻已收的越多，佔用每一刻都不會比較少。所以 w 等於 0 的時候最小，就是 Q_max。方法裡上一跳取 p 等於 s 減 d_1 減 Δ，w 就等於 0，所以 Q_max 是實際的最高點，不是估計。做不到 w 等於 0 的，就是 s 比 hi_1 加 d_1 加 Δ 還晚，交給 4-4。右圖例子：S 等於 8、r_1 等於 2、r_2 等於 1，剛好接上最高 4，早到 2 秒最高 6。');
  const A = axes(s, { x: 8.2, y: 2.2, w: 4.0, h: 3.0, t0: -3, t1: 9, v0: 0, v1: 7.5, ticks: [], vticks: [4, 6], xlabel: '時間' });
  area(s, A, [[0, 0], [4, 4], [8, 0]], C.GREEN2, { lineColor: C.GREEN });
  pl(s, A, [[0, 0], [4, 4], [8, 0]], { color: C.GREEN, width: 2.5 });
  pl(s, A, [[-2, 0], [0, 4], [2, 6], [8, 0]], { color: C.ORANGE, width: 2.5, dashType: 'dash' });
  T(s, '剛好接上：Q_max ＝ 4', { x: A.X(4) - 1.1, y: A.Y(1.3), w: 2.2, align: 'center', h: 0.3, fontSize: 13, bold: true, color: C.GREEN });
  T(s, '早到 w ＝ 2：最高 6', { x: A.X(2) - 0.9, y: A.Y(6) - 0.35, w: 2.2, h: 0.3, fontSize: 13, bold: true, color: C.ORANGE });
  [[0, 's'], [-2, 's − w']].forEach(r => { line(s, A.X(r[0]), A.Y(0), A.X(r[0]), A.Y(0) + 0.07, { color: C.INK, width: 1 }); T(s, r[1], { x: A.X(r[0]) - 0.45, y: A.Y(0) + 0.08, w: 0.9, h: 0.3, fontSize: 13, align: 'center' }); });
  tag(s, '剛好接上');
  desc(s, 'Q_max：剛好接上時，這一包自己最多佔多少（還沒加別人）。');
  half(s, [['進來比較快：Q_max ＝ S − r_2 · τ_1', ''], ['出去比較快：Q_max ＝ r_1 · Δ', ''], ['一樣快：Q_max ＝ 0', '']], { gap: 0.95, y: 2.3 });
  result(s, '早到，最高點就會變大 → 改用 4-4');
}

// 4-3（3/3）合併、刪除
{
  const s = pg('備用：不能用的段合併後刪掉', '第四頁講合併和刪除。先講合併。前兩頁，頂點算出一段不能用的出發時間，危險時段裡每個轉折點也各算出一段。每一段寫成開始和結尾。合併的做法跟排行程一樣：第一，照開始時間排好。第二，拿下一段的開始跟目前的結尾比，開始比結尾早，代表兩段重疊，就接起來，結尾取比較晚的那個。第三，如果沒有重疊，就另起一段。看例子：三段排好是 6 到 10、7 到 13、10 到 14。6 到 10 跟 7 到 13：7 比 10 早，重疊，接成 6 到 13。再跟 10 到 14：10 比 13 早，重疊，接成 6 到 14。所以合併完只剩一段，6 到 14。\n\n再來是刪除。步驟 3 已經留下一段候選的出發時間。把合併好的每一段不能用的時間，從候選裡扣掉：在它開始之前的留下，在它結尾之後的留下。端點本身留著，因為在端點那一刻，加起來剛好等於上限 M，沒有超過，可以用。扣完以後候選可能斷成好幾段，每一段到步驟 5 各建一個 label。如果全部被扣光，這條 contact 就不能用，不建 label。例子：假設步驟 3 留下 2 到 18，扣掉 6 到 14，剩下 2 到 6 和 14 到 18。');
  tag(s, '剛好接上');
  desc(s, '不能用的段接起來，從候選區間扣掉。');
  half(s, [['1. 重疊的段接起來', ''], ['2. 從候選區間扣掉', ''], ['3. 剩下的每一段，各建一個 label', '']], { gap: 0.95, y: 2.3 });
  const X = numline(s, { x: 7.7, y: 5.1, w: 4.6, t0: 0, t1: 20, ticks: [2, 6, 14, 18], label: '出發時間 s' });
  const bar = (a, b, y, col) => rect(s, X(a), y, X(b) - X(a), 0.24, col);
  const lab = (y, t, col) => T(s, t, { x: 7.7, y, w: 5, h: 0.3, fontSize: 15, bold: true, color: col });
  lab(1.9, '不能用的段', C.ORANGE); bar(6, 10, 2.25, C.ORANGE); bar(7, 13, 2.52, C.ORANGE); bar(10, 14, 2.79, C.ORANGE);
  lab(3.12, '接起來', C.RED); bar(6, 14, 3.45, C.RED);
  lab(3.95, '候選區間，扣掉後剩下', C.GREEN); bar(2, 6, 4.3, C.GREEN); bar(14, 18, 4.3, C.GREEN);
  result(s, '能出發的時間 ＝ 候選區間 − 不能用的段');
}

// 第 44～53 頁：備用，全部隱藏
for (let n = 44; n <= 53; n++) pres.slides[n - 1].hidden = true;

// 附錄：接在最後，全部設成隱藏（放映時跳過）
{
  global.APPEND = true;
  const n0 = pres.slides.length;
  require('./build_appendix_v1_0');
  pres.slides.slice(n0).forEach(x => { x.hidden = true; });
}

pres.writeFile({ fileName: OUT }).then(f => console.log('wrote', f));
