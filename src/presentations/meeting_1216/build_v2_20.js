// 開會 v2.20：回應 12/16 會議（模型假設、剩餘空間、兩種情況、三角形推導、α/β/T1/T2）
const L = require('./lib');
const { pres, C, T, line, arrow, rect, tbl, axes, pl, area, hline, numline } = L;
const OUT = process.argv[2] || '/home/claude/m16/1216_Buffer判定與演算法說明_v2.20.pptx';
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
  T(s, '演算法步驟（回應上次的問題）', { x: 0.8, y: 3.6, w: 11.7, h: 0.6, fontSize: 28, align: 'center' });
  T(s, '報告人：况旻諭　　指導教授：李詩偉 教授', { x: 0.8, y: 4.7, w: 11.7, h: 0.5, fontSize: 22, align: 'center' });
  T(s, 'v2.20', { x: 0.8, y: 5.3, w: 11.7, h: 0.5, fontSize: 22, align: 'center', color: C.GREY });
  s.addNotes('老師好。老師上次問，不同時間進來，佔用會不會不一樣。我回去確認，會：進來得越早，佔用越高。所以這次我先講模型假設，再講兩種情況，說明在什麼條件下三角形是精確的，最後給出可以出發的區間 T1、T2 的式子。');
}

// 上次的問題
{
  const s = pg('上次的問題與這次的回答', '上次老師問了四個問題，我先列出來，每一個在後面哪一頁回答。第一，出口不只一條，為什麼只看 r_2？因為別人往所有出口的進出，都已經在背景佔用 O(t) 裡；r_2 只用來算這一包自己的量。第二，封包到 B，B 的 buffer 有沒有檢查？有，每個節點都會檢查，在封包離開那個節點的時候檢查，因為佔多久要看什麼時候離開。第三，進來的時間不同，Q_max 會不會變？會，早到就會變大；剛好接上的時候最小，就是 Q_max；早到的情況走 4-4。第四，不能用的區間 T1、T2 怎麼算？T1 等於 x 減 β，T2 等於 x 減 α，在 4-3 推。');
  tbl(s, [['上次的問題', '這次的回答', '在哪裡'],
    ['出口不只一條，為什麼只看 r_2？', '別人往所有出口的進出，都在 O(t)；r_2 只算這一包自己的量', '步驟 4'],
    ['封包到 B，B 的 buffer 有檢查嗎？', '有。每個節點都在封包「離開」時檢查', '步驟 4'],
    ['進來的時間不同，Q_max 會變嗎？', '會。剛好接上時最小 ＝ Q_max；會早到的走 4-4', '步驟 4、4-1'],
    ['不能用的區間 T1、T2 怎麼算？', 'T1 ＝ x − β，T2 ＝ x − α', '步驟 4-3']],
    { x: 0.6, y: 1.4, w: 12.1, colW: [4.0, 6.3, 1.8], fs: 18, rowH: 0.7, alignCol: ['left', 'left', 'center'] });
}

// 模型假設
{
  const s = pg('模型假設', '老師，在講步驟之前，我先講模型假設。後面所有的判定都建立在這四點上，上次的誤會也大多是因為這一頁沒先講。\n\n第一，一條 contact 同一時間只傳一包，而且這一包用整條的速率 r，不跟別人分；也不能被搶占，開始傳就一定傳到完。【指右圖 A→B】這是 A 到 B 的時間表，灰色是別人預約的時段，綠色是這一包，兩段不重疊，所以這一包在自己的時段裡，進來的速率就是 r_1。【指 B→C】B 到 C 也一樣，這條 contact 在其他時間會送別人的包，但這一包在自己的時段裡，送出的速率就是 r_2，不會變。\n\n這就是上次老師說「甲有時候在搬別人的貨」的情況。在這個模型下，甲搬別人的貨發生在灰色時段，會影響節點的總佔用，但不會影響這一包自己的速率。所以這一包的量只看 r_1、r_2，後面才畫得出固定形狀的三角形。\n\n第二，先前排好的封包，時間都已經固定，寫進預約和背景佔用。所以別人的佔用是一條已知的曲線，不會再變。\n\n第三，現在這一包每一跳的出發時間，是一段範圍，不是一個點。為什麼不直接取最早？因為如果上一跳太早送，封包會太早到下一個節點，在那裡多佔 buffer，本來可行的路線可能就被判定會爆。所以我先保留整段可以出發的時間，等後面那一跳決定什麼時候送，再讓上一跳配合往後挪，剛好接上，佔用最小。最早送達時間是用範圍裡最早的那個算的，所以留範圍不會變慢，只是多保留選擇。整條路找完，回推的時候才固定。\n\n第四，節點的 buffer 是所有封包共用的，上限是 M；目的地 hot spot 不限。所以檢查 buffer 時，一定是別人加上這一包一起比。\n\n這四點裡，第一點最關鍵。如果老師認為一條 contact 應該可以同時讓好幾包分速率，那三角形就不成立，方法要改。想先請老師確認，這個假設可以嗎？\n\n（老師若問範圍有什麼差：翻到第 12 頁，同一個 s，剛好接上時峰值 4，早到 2 秒峰值變 6。）');
  desc(s, 'contact 預約：同一時間一條 contact 只傳一包。');
  lines(s, ['一條 contact 同一時間只傳一包，用整條速率 r', '　不搶占：開始傳就傳到完', '先前的封包：時間已固定（寫入預約和背景佔用）', '現在這一包：出發時間是一段範圍，找完路才固定', '節點 buffer：所有封包共用，上限 M', '　hot spot：不限'], { w: 6.6, fs: 20, gap: 0.7, y: 2.0 });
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
  T(s, '同一時間只有一包，速率整條給它', { x: x0, y: 5.5, w: 5.4, h: 0.35, fontSize: 15, color: C.GREY });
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
  const s = pg('步驟 3：取能傳送的時間', '第三步，每條 contact 取出能傳送的時間。這裡的 s 是未知數，是這一跳的出發時間；左邊每一條都是關於 s 的不等式，把它們全部同時成立的 s 找出來，就是候選出發時間。逐條看：送完要 τ 等於 S 除以 r。contact 開著、送得完：s 至少是 a，s 加 τ 不超過 b，也就是 s 不超過 b 減 τ。接得上前一跳：s 至少是 lo_1 加 d_1 加 Δ；邊收邊送時不用等整包收完，只有出去比較快時要多等 Δ。截止前送到：s 加 τ 加 d 不超過 T，也就是 s 不超過 T 減 τ 減 d。合起來：兩個「s 至少」取比較晚的當下限，兩個「s 不超過」取比較早的當上限。再看預約：別人預約了 x 到 y，這一包佔用 s 到 s 加 τ，兩段重疊的條件是 s 小於 y 而且 s 加 τ 大於 x，也就是 x 減 τ 小於 s 小於 y，這段刪掉，兩個端點可以用。來源沒有上一跳，下限改成 a 和產生時間 g 取比較晚的；如果下限比上限還晚，這條 contact 就不能用。另外，在速率固定、一條 contact 同一時間只傳一包、不搶占的假設下，容量限制已經包含在這一步：每一段連續的空檔要夠長才送得完，兩段各 3 秒的空檔加起來 6 MB，還是送不了 4 MB 的包。右邊是範例 A 到 H：下限 2、上限 16，扣掉預約造成的 7 到 13，剩下 2 到 7 和 13 到 16，接著交給步驟 4 用 buffer 繼續刪。');
  desc(s, '每個條件都是關於 s 的不等式，全部同時成立的 s 就是候選出發時間。');
  lines(s, ['送完要的時間：τ ＝ S ÷ r（s：這一跳的出發時間）', '開著、送得完：a ≤ s，s ＋ τ ≤ b', '接得上前一跳：s ≥ lo_1 ＋ d_1 ＋ Δ', '　lo_1：前一跳最早出發　d_1：前一跳傳播延遲　Δ：見步驟 4-1', '截止前送到：s ＋ τ ＋ d ≤ T', '不撞到預約 [x, y)：s 不落在 (x − τ, y)'], { w: 7.0, fs: 19, gap: 0.5, y: 1.85 });
  T(s, '合起來：', { x: 0.6, y: 4.95, w: 2, h: 0.4, fontSize: 19, bold: true, color: C.BLUE, valign: 'middle' });
  T(s, '下限 ＝ max{ a, lo_1 ＋ d_1 ＋ Δ }', { x: 0.9, y: 5.32, w: 6.6, h: 0.4, fontSize: 18, bold: true, valign: 'middle' });
  T(s, '上限 ＝ min{ b − τ, T − τ − d }', { x: 0.9, y: 5.7, w: 6.6, h: 0.4, fontSize: 18, bold: true, valign: 'middle' });
  T(s, '候選 ＝ [下限, 上限] 扣掉每個預約的 (x − τ, y)', { x: 0.9, y: 6.08, w: 6.6, h: 0.4, fontSize: 18, bold: true, color: C.RED, valign: 'middle' });
  T(s, '來源：下限用 max{ a, g }；下限 ＞ 上限 → 這條 contact 不能用', { x: 0.9, y: 6.5, w: 6.6, h: 0.35, fontSize: 15, color: C.GREY });
  const X = numline(s, { x: 8.0, y: 5.15, w: 4.6, t0: 0, t1: 20, ticks: [0, 2, 7, 13, 16, 20], label: '出發時間 s' });
  const bar = (a, b, y, col, lab, lc) => { rect(s, X(a), y, X(b) - X(a), 0.26, col); if (lab) T(s, lab, { x: 7.9, y: y - 0.36, w: 5.2, h: 0.32, fontSize: 14, bold: true, color: lc || C.GREY }); };
  bar(2, 16, 2.3, C.BLUE2, '下限 2、上限 16 → [2, 16]', C.BLUE);
  bar(7, 13, 3.25, C.RED, '預約 [11, 13) → 扣掉 (7, 13)', C.RED);
  bar(2, 7, 4.2, C.GREEN, '剩 [2, 7] 和 [13, 16]', C.GREEN);
  bar(13, 16, 4.2, C.GREEN);
  [2, 7, 13, 16].forEach(t => line(s, X(t), 2.25, X(t), 5.1, { color: C.EDGE, width: 0.75, dashType: 'dash' }));
  T(s, '例：A → H，a ＝ 2、b ＝ 20、τ ＝ 4、lo_1 ＝ 0', { x: 7.8, y: 5.75, w: 5.4, h: 0.3, fontSize: 13, color: C.GREY });
  T(s, 'd_1 ＝ 1、Δ ＝ 0、d ＝ 1、T ＝ 30', { x: 7.8, y: 6.05, w: 5.4, h: 0.3, fontSize: 13, color: C.GREY });
}

// 步驟 4 總覽
{
  const s = pg('步驟 4：用 buffer 刪掉會超過上限的時間', '第四步，用 buffer 刪掉會讓 buffer 超過上限的出發時間。要找的是 s：哪些出發時間，能讓這一包在節點的每一刻都不超過上限。O(t) 是別人的佔用，往 C、往 D、往所有出口的封包都在裡面，時間都已固定，是一條已知的曲線。q_s(t) 是出發時間為 s 時，這一包在 t 這一刻的量，寫成 q_s 就是提醒它會跟著 s 動。檢查的時間不是某一個點，而是這一包在節點的整段時間：從 s 加 u_L 開始收，到 s 加 u_R 送完，每一刻都要符合。所以未知數是 s，t 只是拿來檢查的時刻。什麼時候檢查？選好下一條 contact 之後，因為這一包在 B 佔多久，要看它什麼時候、以多快的速率離開。某個出口不行，仍要看其他出口；所有出口都不行，A 到 B 的 label 就延伸不出去，自然被淘汰。右圖藍色是剩下的空間，綠色是放在某個 s 的這一包；s 改變，綠色就左右移動，我們要找的就是綠色放上去不會超過 M 的那些 s。');
  desc(s, '找出所有出發時間 s，讓這一包在節點的每一刻都不超過上限。');
  T(s, '找出所有 s，使得', { x: 0.6, y: 1.85, w: 6.9, h: 0.4, fontSize: 19, bold: true, color: C.BLUE, valign: 'middle' });
  T(s, 'O(t) ＋ q_s(t) ≤ M', { x: 0.9, y: 2.25, w: 6.6, h: 0.55, fontSize: 26, bold: true, valign: 'middle' });
  T(s, '對 s ＋ u_L ≤ t ≤ s ＋ u_R 的每一刻都成立', { x: 0.9, y: 2.8, w: 6.6, h: 0.45, fontSize: 20, bold: true, valign: 'middle' });
  lines(s, ['O(t)：別人的佔用（往所有出口的都在裡面，已固定）', 'q_s(t)：出發時間為 s 時，這一包在 t 的量', 's ＋ u_L ～ s ＋ u_R：這一包在節點的整段時間', '　開始收 → 送完', '未知數是 s；t 只是拿來檢查的時刻', '選好出口才檢查：佔多久要看何時離開', '　A → B 的 label 只是候選；B 放不下就延伸不出去'], { w: 6.9, fs: 18, gap: 0.47, y: 3.35 });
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
  [[15, 's＋u_L'], [19, 's＋u_R']].forEach(r => { line(s, A.X(r[0]), A.Y(8), A.X(r[0]), A.Y(0), { color: C.GREEN, width: 1, dashType: 'dash' }); T(s, r[1], { x: A.X(r[0]) - 0.5, y: A.Y(0) + 0.06, w: 1.0, h: 0.3, fontSize: 13, align: 'center', color: C.GREEN }); });
}

// 步驟 4：背景怎麼來
{
  const s = pg('步驟 4：背景 O(t) 怎麼來（多個出口）', '老師上次舉銀行兩個行員的例子，這一頁直接算給老師看。O(t) 就是別人的每一包在 B 的量加起來；每一包的量跟這一包一樣，是它的已收減已送，而且它們的時間都已經固定。例子：B 裡面有兩包別人的，X 4 MB 要往 C，Y 6 MB 要往 D，兩條 contact 同時、各以每秒 1 MB 送。X 的量是 4 減 t，第 4 秒送完；Y 的量是 6 減 t，第 6 秒送完。加起來：0 到 4 秒是 10 減 2t，兩個出口一起拉，每秒降 2；第 4 秒 X 送完，只剩往 D，變成 6 減 t，每秒降 1；第 6 秒以後是 0。所以 O(t) 的斜率，就是這一刻正在收的速率總和減正在送的速率總和，往 C、往 D 都算進去了；轉折點就是每一包開始或結束收、送的時刻，像第 4 秒是因為 X 送完。新的一包只要拿自己的量，放到這條線上比。');
  desc(s, 'O(t) ＝ 每一包別人的量加起來；往 C、往 D 一起把它往下拉。');
  lines(s, ['O(t) ＝ q_X(t) ＋ q_Y(t) ＋ …', '　每一包別人的量 ＝ 它的已收 − 已送（時間已固定）', 'O(t) 的斜率 ＝ 正在收的速率總和 − 正在送的速率總和', '　出去：往 C、往 D…每條 contact 都算', 'O(t) 的轉折點 ＝ 每一包開始或結束收、送的時刻', '例：q_X(t) ＝ 4 − t（0～4 秒）', '　q_Y(t) ＝ 6 − t（0～6 秒）', '　O(t) ＝ 10 − 2t（0～4 秒）→ 6 − t（4～6 秒）→ 0'], { w: 7.1, fs: 18, gap: 0.55, y: 1.9 });
  const A = axes(s, { x: 8.3, y: 2.1, w: 4.0, h: 3.4, t0: 0, t1: 8, v0: 0, v1: 11, ticks: [0, 4, 6], vticks: [4, 6, 10], xlabel: '時間' });
  area(s, A, [[0, 0], [0, 10], [4, 2], [6, 0]], C.LIGHT, { lineColor: C.GREY });
  pl(s, A, [[0, 10], [4, 2], [6, 0], [8, 0]], { color: C.GREY, width: 3 });
  pl(s, A, [[0, 4], [4, 0]], { color: C.ORANGE, width: 2, dashType: 'dash' });
  pl(s, A, [[0, 6], [6, 0]], { color: C.BLUE, width: 2, dashType: 'dash' });
  T(s, 'O(t) ＝ q_X ＋ q_Y', { x: A.X(0.35), y: A.Y(10.4) - 0.15, w: 2.2, h: 0.3, fontSize: 14, bold: true, color: C.INK });
  T(s, 'q_Y（往 D）', { x: A.X(0.5), y: A.Y(4.6) - 0.15, w: 1.5, h: 0.3, fontSize: 13, bold: true, color: C.BLUE });
  T(s, 'q_X（往 C）', { x: A.X(0.9), y: A.Y(2.6), w: 1.5, h: 0.3, fontSize: 13, bold: true, color: C.ORANGE });
  line(s, A.X(4), A.Y(2), A.X(4), A.Y(9), { color: C.RED, width: 1, dashType: 'dash' });
  T(s, 'X 送完 → 轉彎', { x: A.X(4) + 0.05, y: A.Y(9) - 0.1, w: 1.8, h: 0.3, fontSize: 13, bold: true, color: C.RED });
  T(s, '例：X 4 MB 往 C、Y 6 MB 往 D，各以 1 MB/s 送', { x: 7.6, y: 6.25, w: 5.6, h: 0.32, fontSize: 14, color: C.GREY });
}

// 步驟 4：兩種情況
{
  const s = pg('步驟 4：先分兩種情況', '在算這一包的量之前，先分兩種情況，關鍵是上一跳實際什麼時候出發。上一跳的出發時間 p 可以在 lo_1 到 hi_1 之間選。對這一跳的出發時間 s，如果 s 不超過 hi_1 加 d_1 加 Δ，上一跳取 p 等於 s 減 d_1 減 Δ，封包剛好接上，不早到，這一包的量是一個形狀固定的三角形，跟著 s 平移，用 4-1 到 4-3 判定。如果 s 比這還晚，上一跳只能取最晚的 hi_1，接收時間就固定了，封包會早到；可能邊收邊送，也可能收完再等，最多整包 S，用 4-4 判定。來源也算這一種，因為封包一產生就整包在來源。');
  desc(s, '上一跳實際什麼時候出發，決定這一包的形狀。');
  lines(s, ['上一跳出發 p 可在 [lo_1, hi_1] 選，實際取：'], { w: 12, fs: 21, gap: 0.6, y: 1.9 });
  T(s, 'p ＝ s − d_1 − Δ，當 s ≤ hi_1 ＋ d_1 ＋ Δ（剛好接上）', { x: 1.4, y: 2.5, w: 11, h: 0.45, fontSize: 20, bold: true, valign: 'middle' });
  T(s, 'p ＝ hi_1，　　　　當 s ＞ hi_1 ＋ d_1 ＋ Δ（上一跳已最晚 → 會早到）', { x: 1.4, y: 2.95, w: 11, h: 0.45, fontSize: 20, bold: true, valign: 'middle' });
  T(s, 'hi_1：上一跳最晚出發　d_1：上一跳傳播延遲', { x: 1.4, y: 3.42, w: 11, h: 0.35, fontSize: 16, color: C.GREY });
  tbl(s, [['情況', '條件', '這一包的量', '判定'],
    ['剛好接上', 's ≤ hi_1 ＋ d_1 ＋ Δ', '三角形（形狀固定，跟著 s 平移）', '4-1～4-3'],
    ['會早到（含來源）', 's ＞ hi_1 ＋ d_1 ＋ Δ', '接收固定；可能邊收邊送，最多 S', '4-4']],
    { x: 0.8, y: 3.95, w: 11.7, colW: [2.5, 2.8, 4.9, 1.5], fs: 19, rowH: 0.55, alignCol: ['center', 'center', 'left', 'center'] });
  const x0 = 2.0, w = 9.5;
  arrow(s, x0, 6.55, x0 + w + 0.2, 6.55, { color: C.INK, width: 1.25 });
  rect(s, x0 + 0.5, 6.3, 5.2, 0.25, C.GREEN);
  rect(s, x0 + 5.7, 6.3, 3.3, 0.25, C.ORANGE);
  T(s, '剛好接上', { x: x0 + 0.5, y: 5.95, w: 5.2, h: 0.32, fontSize: 15, bold: true, color: C.GREEN, align: 'center' });
  T(s, '會早到', { x: x0 + 5.7, y: 5.95, w: 3.3, h: 0.32, fontSize: 15, bold: true, color: C.ORANGE, align: 'center' });
  line(s, x0 + 5.7, 6.25, x0 + 5.7, 6.65, { color: C.INK, width: 1.25 });
  T(s, 'hi_1 ＋ d_1 ＋ Δ', { x: x0 + 4.7, y: 6.65, w: 2.0, h: 0.3, fontSize: 14, align: 'center' });
  T(s, '出發時間 s', { x: x0 + w - 1.6, y: 6.65, w: 1.8, h: 0.3, fontSize: 14, align: 'right', color: C.GREY });
}

// 4-1（1/2）三角形
{
  const s = pg('步驟 4-1（1/2）：三角形怎麼來', '這一包在節點上的量，等於已經收到的減掉已經送出的。剛好接上時，從 s 減 Δ 開始以 r_1 收，從 s 開始以 r_2 送。因為 contact 是獨佔的，這兩個速率在傳送期間都不變，所以已收、已送都是從 0 直線增加到 S 再持平，相減就是三角形。兩種情況分開看。左邊進來比較快：每秒收 2、送 1，Δ 是 0，收和送同時從 s 開始；前兩秒每秒多存 1，在 s 加 τ_1 收完時最高，Q_max 等於 S 減 r_2 乘 τ_1 等於 2，之後再花兩秒送完，在 s 加 τ_2 歸零。右邊出去比較快：每秒收 1、送 2；如果一收到就送，送的會追上收的，所以要先只收 Δ 等於 2 秒，從 s 減 Δ 開始收、從 s 開始送；開始送那一刻最高，Q_max 等於 r_1 乘 Δ 等於 2；上圖可以看到，送的線比較陡，剛好在 s 加 τ_2 追上收的線，這時歸零。一樣快時兩條線重合，佔用一直是 0。三個角離 s 多遠，記成 u_L、u_P、u_R：左邊是 0、τ_1、τ_2，右邊是負 Δ、0、τ_2，後面 4-3 會用。');
  desc(s, '這一包的量 ＝ 已收 − 已送，兩條直線相減。');
  T(s, 'q(t) ＝ 已收(t) − 已送(t)；已收從 s − Δ 起（速率 r_1），已送從 s 起（速率 r_2）', { x: 0.6, y: 1.85, w: 12.2, h: 0.42, fontSize: 19, bold: true, valign: 'middle' });
  T(s, 'Δ ＝ τ_1 − τ_2（進來比較快取 0）；contact 獨佔，速率不變；u_L、u_P、u_R：三個角離 s 多遠', { x: 0.6, y: 2.27, w: 12.2, h: 0.38, fontSize: 16, color: C.GREY, valign: 'middle' });
  const panel = (x0, title, col, corners, rec, snd, tri, qAt, qLab, ticks, cap) => {
    T(s, title, { x: x0, y: 2.75, w: 5.6, h: 0.38, fontSize: 18, bold: true, color: col, valign: 'middle' });
    T(s, corners, { x: x0, y: 3.12, w: 5.8, h: 0.34, fontSize: 14, valign: 'middle' });
    const A = axes(s, { x: x0 + 0.5, y: 3.6, w: 4.6, h: 1.25, t0: -2.6, t1: 5.4, v0: 0, v1: 4.8, ticks: [], vticks: [4], xlabel: '' });
    pl(s, A, rec, { color: C.BLUE, width: 2.5 });
    pl(s, A, snd, { color: C.ORANGE, width: 2.5 });
    arrow(s, A.X(qAt[0]), A.Y(qAt[1]), A.X(qAt[0]), A.Y(qAt[2]), { color: C.GREEN, width: 1.5, beginArrowType: 'triangle' });
    T(s, 'q', { x: A.X(qAt[0]) + 0.04, y: A.Y((qAt[1] + qAt[2]) / 2) - 0.15, w: 0.3, h: 0.3, fontSize: 13, bold: true, color: C.GREEN });
    T(s, '已收', { x: A.X((rec[0][0] + rec[1][0]) / 2) - 0.9, y: A.Y(2.6) - 0.15, w: 0.8, h: 0.28, fontSize: 12, color: C.BLUE, align: 'right' });
    T(s, '已送', { x: A.X(snd[1][0] - 0.2), y: A.Y(1.4), w: 0.8, h: 0.28, fontSize: 12, color: C.ORANGE });
    const B = axes(s, { x: x0 + 0.5, y: 5.15, w: 4.6, h: 0.95, t0: -2.6, t1: 5.4, v0: 0, v1: 2.8, ticks: [], vticks: [], xlabel: '' });
    area(s, B, tri, C.GREEN2, { lineColor: C.GREEN });
    pl(s, B, tri, { color: C.GREEN, width: 2.5 });
    T(s, qLab, { x: B.X(tri[1][0]) - 1.2, y: B.Y(2) - 0.42, w: 2.4, h: 0.28, fontSize: 12, bold: true, color: C.GREEN, align: 'center' });
    ticks.forEach(r => { line(s, B.X(r[0]), B.Y(0), B.X(r[0]), B.Y(0) + 0.07, { color: C.INK, width: 1 }); T(s, r[1], { x: B.X(r[0]) - 0.5, y: B.Y(0) + 0.06, w: 1.0, h: 0.28, fontSize: 13, align: 'center' }); });
    T(s, cap, { x: x0, y: 6.5, w: 5.8, h: 0.3, fontSize: 13, color: C.GREY });
  };
  panel(0.6, '進來比較快（r_1 ＞ r_2）：收完那一刻最高', C.BLUE, '(s, 0)、(s ＋ τ_1, Q_max)、(s ＋ τ_2, 0)',
    [[0, 0], [2, 4], [5.2, 4]], [[0, 0], [4, 4], [5.2, 4]], [[0, 0], [2, 2], [4, 0]], [2, 2, 4], 'Q_max ＝ S − r_2 τ_1 ＝ 2',
    [[0, 's'], [2, 's＋τ_1'], [4, 's＋τ_2']], '例：S ＝ 4、r_1 ＝ 2、r_2 ＝ 1');
  panel(6.95, '出去比較快（r_1 ＜ r_2）：開始送那一刻最高', C.ORANGE, '(s − Δ, 0)、(s, Q_max)、(s ＋ τ_2, 0)',
    [[-2, 0], [2, 4], [5.2, 4]], [[0, 0], [2, 4], [5.2, 4]], [[-2, 0], [0, 2], [2, 0]], [0, 0, 2], 'Q_max ＝ r_1 Δ ＝ 2',
    [[-2, 's−Δ'], [0, 's'], [2, 's＋τ_2']], '例：S ＝ 4、r_1 ＝ 1、r_2 ＝ 2（Δ ＝ 2）');
}

// 4-1（2/2）Q_max 與進來時間
{
  const s = pg('步驟 4-1（2/2）：Q_max 與進來的時間', 'Q_max 就是三角形的最高點。老師上次問，進來的時間不同，Q_max 會不會變？會。設 w 是比剛好接上早到多久。早到 w，進來比較快時，最高點變成 Q_max 加 r_2 乘 w；出去比較快時，變成 Q_max 加 r_1 乘 w，最多到整包 S。因為送出時間一樣，進來越早，每一刻已收的越多，佔用每一刻都不會比較少。所以 w 等於 0 的時候最小，就是 Q_max。方法裡上一跳取 p 等於 s 減 d_1 減 Δ，w 就等於 0，所以 Q_max 是實際的最高點，不是估計。做不到 w 等於 0 的，就是 s 比 hi_1 加 d_1 加 Δ 還晚，交給 4-4。右圖例子：S 等於 8、r_1 等於 2、r_2 等於 1，剛好接上最高 4，早到 2 秒最高 6。');
  desc(s, '剛好接上時最小，就是 Q_max；早到就變大。');
  lines(s, ['Q_max ＝ 三角形最高點', '　進來比較快：S − r_2 · τ_1　出去比較快：r_1 · Δ　一樣快：0', '早到 w（比剛好接上早多久）：', '　進來比較快：Q_max ＋ r_2 · w', '　出去比較快：Q_max ＋ r_1 · w（最多 S）', '上一跳取 p ＝ s − d_1 − Δ → w ＝ 0 → 最高點 ＝ Q_max', '做不到（s ＞ hi_1 ＋ d_1 ＋ Δ）→ 4-4'], { w: 6.9, fs: 19, gap: 0.62, y: 1.95 });
  const A = axes(s, { x: 8.2, y: 2.2, w: 4.0, h: 3.0, t0: -3, t1: 9, v0: 0, v1: 7.5, ticks: [], vticks: [4, 6], xlabel: '時間' });
  area(s, A, [[0, 0], [4, 4], [8, 0]], C.GREEN2, { lineColor: C.GREEN });
  pl(s, A, [[0, 0], [4, 4], [8, 0]], { color: C.GREEN, width: 2.5 });
  pl(s, A, [[-2, 0], [0, 4], [2, 6], [8, 0]], { color: C.ORANGE, width: 2.5, dashType: 'dash' });
  T(s, '剛好接上：Q_max ＝ 4', { x: A.X(4) - 1.1, y: A.Y(1.3), w: 2.2, align: 'center', h: 0.3, fontSize: 13, bold: true, color: C.GREEN });
  T(s, '早到 w ＝ 2：最高 6', { x: A.X(2) - 0.9, y: A.Y(6) - 0.35, w: 2.2, h: 0.3, fontSize: 13, bold: true, color: C.ORANGE });
  [[0, 's'], [-2, 's − w']].forEach(r => { line(s, A.X(r[0]), A.Y(0), A.X(r[0]), A.Y(0) + 0.07, { color: C.INK, width: 1 }); T(s, r[1], { x: A.X(r[0]) - 0.45, y: A.Y(0) + 0.08, w: 0.9, h: 0.3, fontSize: 13, align: 'center' }); });
  T(s, '例：S ＝ 8、r_1 ＝ 2、r_2 ＝ 1', { x: 7.6, y: 5.95, w: 5.5, h: 0.32, fontSize: 15, color: C.GREY });
}

// 4-2
{
  const s = pg('步驟 4-2：一定安全的時段先跳過', '這一包最多只佔 Q_max，所以別人的佔用 O(t) 不超過 M 減 Q_max 的時段，就算三角形的頂點落在這裡也不會超過，一定安全。超過的時段叫危險時段，可能有好幾段，每一段都要檢查；而且只需要看三角形可能蓋到的那段時間。危險時段的邊界，是 O(t) 穿過 M 減 Q_max 的時刻：在斜線上用左邊這條式子內插求交點；如果 O(t) 在某一刻直接跳過去，交點就是跳的那一刻。為什麼要內插？因為我們只存轉折點，邊界通常落在兩個轉折點中間，不內插就只能整段刪，會多刪能用的時間。圖上 M 是 20，Q_max 是 4，門檻 16，危險時段是 11 到 17。一樣快時 Q_max 是 0，只要背景本身沒超過 M，就全部保留。');
  desc(s, '別人的佔用不超過「上限 − Q_max」的時段，一定安全。');
  lines(s, ['O(t) ≤ M − Q_max → 安全', 'O(t) ＞ M − Q_max → 危險時段 (z_lo, z_hi)', 'z_lo、z_hi ＝ O(t) 穿過 M − Q_max 的時刻：'], { w: 6.7, fs: 21, gap: 0.7, y: 2.0 });
  T(s, 't_a ＋ (t_b − t_a) × [M − Q_max − O(t_a)] ÷ [O(t_b) − O(t_a)]', { x: 1.3, y: 4.15, w: 6.2, h: 0.5, fontSize: 17, bold: true, valign: 'middle' });
  T(s, 't_a、t_b：穿過的那一段的頭和尾', { x: 1.3, y: 4.7, w: 6.0, h: 0.4, fontSize: 16, color: C.GREY });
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
  T(s, '例：Q_max ＝ 4、M ＝ 20 → z_lo ＝ 11、z_hi ＝ 17', { x: 7.4, y: 5.9, w: 5.6, h: 0.35, fontSize: 14, color: C.GREY });
}

// 4-3（1/3）頂點
{
  const s = pg('步驟 4-3（1/4）：頂點落在危險時段', '4-3 分四頁。第一頁看頂點。這一包最多的那一刻叫頂點，時間是出發時間 s 加 u_P；u_P 是頂點離出發時間多遠，進來比較快時是 τ_1，出去比較快時是 0。頂點那一刻這一包有 Q_max，如果這時落在危險時段，別人的佔用已經超過 M 減 Q_max，加起來一定超過 M。所以條件是 z_lo 小於 s 加 u_P 小於 z_hi，移項就是 z_lo 減 u_P 小於 s 小於 z_hi 減 u_P，這段出發時間不能用。圖上 s 等於 10，頂點在第 14 秒，18 加 4 等於 22，超過 20。');
  desc(s, '頂點落在危險時段，一定超過上限。');
  lines(s, ['頂點時刻 ＝ s ＋ u_P', '　u_P：頂點離 s 多遠（進來比較快 τ_1；出去比較快 0）', '超過的條件：z_lo ＜ s ＋ u_P ＜ z_hi', '不能用：z_lo − u_P ＜ s ＜ z_hi − u_P'], { w: 6.7, fs: 22, gap: 0.8, y: 2.0 });
  const A = axes(s, { x: 7.7, y: 2.3, w: 4.2, h: 2.9, t0: 6, t1: 20, v0: 12, v1: 23, ticks: [], vticks: [20], xlabel: '時間' });
  rect(s, A.X(11), A.Y(23), A.X(17) - A.X(11), A.Y(12) - A.Y(23), C.PINK);
  area(s, A, [[6, 12], [6, 14], [10, 14], [12, 18], [16, 18], [18, 14], [20, 14], [20, 12]], C.LIGHT, { lineColor: C.GREY });
  area(s, A, [[10, 14], [12, 20], [14, 22], [16, 20], [18, 14], [16, 18], [12, 18]], C.GREEN2, { lineColor: C.GREEN });
  hline(s, A, 20, {}, 'M');
  s.addShape(pres.shapes.OVAL, { x: A.X(14) - 0.08, y: A.Y(22) - 0.08, w: 0.16, h: 0.16, fill: { color: C.RED }, line: { color: C.RED } });
  T(s, '頂點 ＞ M', { x: A.X(14) + 0.1, y: A.Y(22.6) - 0.1, w: 1.2, h: 0.28, fontSize: 13, bold: true, color: C.RED });
  T(s, 'z_lo', { x: A.X(11) - 0.3, y: A.Y(23) - 0.32, w: 0.6, h: 0.28, fontSize: 14, bold: true, color: C.RED, align: 'center' });
  T(s, 'z_hi', { x: A.X(17) - 0.3, y: A.Y(23) - 0.32, w: 0.6, h: 0.28, fontSize: 14, bold: true, color: C.RED, align: 'center' });
  [[10, 's'], [14, 's＋u_P']].forEach(([t, lab]) => {
    line(s, A.X(t), A.Y(12), A.X(t), A.Y(12) + 0.07, { color: C.INK, width: 1 });
    T(s, lab, { x: A.X(t) - 0.5, y: A.Y(12) + 0.08, w: 1.0, h: 0.28, fontSize: 13, align: 'center', color: C.GREEN, bold: true });
  });
  T(s, '綠色：這一包疊在別人上面', { x: 7.4, y: 5.9, w: 5.6, h: 0.35, fontSize: 14, color: C.GREY });
}

// 4-3（2/4）轉折點
{
  const s = pg('步驟 4-3（2/4）：危險時段裡的背景轉折點', '第二頁看危險時段裡別人的轉折點 x。那一刻剩下的空間 h 等於 M 減 O(x)；如果背景在 x 跳變，取左右兩側較高的那個值。三角形高度剛好等於 h 的兩個時刻離 s 多遠，記成 α 和 β：α 從左腳往右量，β 從右腳往左量，都用 h 除以 Q_max 的比例。α 和 β 是離 s 多遠，不是絕對時間。x 落在 s 加 α 和 s 加 β 之間，這一包在 x 就比 h 高，超過上限；移項得到 T1 等於 x 減 β，T2 等於 x 減 α，s 在中間就不能用。T1、T2 本身可以用，因為那一刻剛好等於 M。圖上 s 等於 7、h 等於 2，α 是 2、β 是 6，刪掉 6 到 10；如果 h 改成 3，α 變 3、β 變 5，只刪 7 到 9。');
  desc(s, '危險時段裡的轉折點 x：三角形高過剩下的空間 h，就超過。');
  lines(s, ['h ＝ M − O(x)（x 那一刻剩下的空間）', '三角形高度 ＝ h 的兩個時刻（離 s 多遠）：'], { w: 7.0, fs: 21, gap: 0.65, y: 2.0 });
  T(s, 'α ＝ u_L ＋ (h ÷ Q_max)(u_P − u_L)', { x: 1.3, y: 3.3, w: 6.2, h: 0.45, fontSize: 19, bold: true, valign: 'middle' });
  T(s, 'β ＝ u_R − (h ÷ Q_max)(u_R − u_P)', { x: 1.3, y: 3.78, w: 6.2, h: 0.45, fontSize: 19, bold: true, valign: 'middle' });
  lines(s, ['超過：s ＋ α ＜ x ＜ s ＋ β'], { w: 7.0, fs: 21, gap: 0.65, y: 4.35 });
  T(s, '不能用：T1 ＝ x − β ＜ s ＜ x − α ＝ T2', { x: 0.9, y: 5.05, w: 6.8, h: 0.5, fontSize: 21, bold: true, color: C.RED, valign: 'middle' });
  T(s, 'α、β 是離 s 多遠，不是絕對時間', { x: 1.3, y: 5.6, w: 6.0, h: 0.35, fontSize: 16, color: C.GREY });
  T(s, 'T1、T2 本身可以用（那一刻剛好等於 M）', { x: 1.3, y: 5.95, w: 6.0, h: 0.35, fontSize: 16, color: C.GREY });
  T(s, '背景在 x 跳變：O(x) 取左右兩側較大的值', { x: 1.3, y: 6.3, w: 6.0, h: 0.35, fontSize: 16, color: C.GREY });
  const A = axes(s, { x: 7.9, y: 2.3, w: 4.4, h: 2.7, t0: 6, t1: 16.5, v0: 0, v1: 5, ticks: [], vticks: [], xlabel: '時間' });
  area(s, A, [[7, 0], [11, 4], [15, 0]], C.GREEN2, { lineColor: C.GREEN });
  pl(s, A, [[7, 0], [11, 4], [15, 0]], { color: C.GREEN, width: 2.5 });
  line(s, A.X(6), A.Y(2), A.X(16.5), A.Y(2), { color: C.RED, width: 1.5, dashType: 'dash' });
  T(s, 'h', { x: A.X(16.5) + 0.05, y: A.Y(2) - 0.17, w: 0.4, h: 0.34, fontSize: 16, bold: true, color: C.RED });
  T(s, 'Q_max', { x: A.X(11) - 0.5, y: A.Y(4) - 0.34, w: 1.0, h: 0.3, fontSize: 14, bold: true, color: C.GREEN, align: 'center' });
  const dot = (t, v, col) => s.addShape(pres.shapes.OVAL, { x: A.X(t) - 0.07, y: A.Y(v) - 0.07, w: 0.14, h: 0.14, fill: { color: col }, line: { color: col } });
  dot(9, 2, C.RED); dot(13, 2, C.RED);
  [9, 13].forEach(t => line(s, A.X(t), A.Y(2), A.X(t), A.Y(0), { color: C.RED, width: 1, dashType: 'dash' }));
  rect(s, A.X(9), A.Y(0) - 0.06, A.X(13) - A.X(9), 0.06, C.RED);
  line(s, A.X(12), A.Y(4.6), A.X(12), A.Y(0), { color: C.INK, width: 1.25 });
  T(s, 'x', { x: A.X(12) - 0.2, y: A.Y(4.6) - 0.3, w: 0.4, h: 0.28, fontSize: 15, bold: true, align: 'center' });
  [[7, 's'], [9, 's＋α'], [13, 's＋β'], [15, 's＋u_R']].forEach(r => T(s, r[1], { x: A.X(r[0]) - 0.45, y: A.Y(0) + 0.06, w: 0.9, h: 0.3, fontSize: 13, align: 'center', color: (r[0] === 9 || r[0] === 13) ? C.RED : C.INK }));
  T(s, 's＋u_P', { x: A.X(11) - 0.45, y: A.Y(0) + 0.06, w: 0.9, h: 0.3, fontSize: 13, align: 'center', color: C.GREY });
  T(s, '例：s ＝ 7、h ＝ 2 → α ＝ 2、β ＝ 6', { x: 7.5, y: 5.75, w: 5.7, h: 0.32, fontSize: 15, color: C.GREY });
  T(s, 'x ＝ 12 在 9～13 → 不能用 6 ＜ s ＜ 10', { x: 7.5, y: 6.1, w: 5.7, h: 0.32, fontSize: 15, color: C.GREY });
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
  const s = pg('步驟 4-4：會早到時（含來源）', '這一頁是會早到的情況，來源也算，因為封包一產生就整包在來源。s 比上一跳最晚出發 hi_1 加 d_1 加 Δ 還晚時，上一跳只能取 hi_1，接收時間就固定了；越晚開始送，收進來的東西放越久，佔用只會變大或一樣，所以只算一個最晚出發時間。注意不一定是整包等：s 只晚一點時，收和送可能還有重疊，所以用的是那一刻的已收量；右圖只是收完才送的例子。想像暫時都不送，背景加上已收量一旦超過 M，在那之前就必須開始送，所以第一次超過的時刻 z_1 是一個上限。再看每個超過的轉折點 x：超出量除以 r_2，就是至少要提早多少秒開始送，所以最晚出發等於 x 減超出量除以 r_2；背景在 x 跳變時，取左右兩側較大的值。全部取最早的，就是 s_max；如果從頭到尾都沒超過，就不用刪。最後再跟步驟 3 的候選區間取交集。');
  desc(s, '接收時間固定：越晚送越危險，只算一個最晚出發時間。');
  lines(s, ['會早到：s ＞ hi_1 ＋ d_1 ＋ Δ（上一跳取 hi_1）', '檢查點 x：O(x) ＋ 已收量 ＞ M 的轉折點', '　再加上第一次超過的時刻 z_1（超出量 ＝ 0）', '每個 x：最晚出發 ＝ x − 超出量 ÷ r_2', '　超出量 ＝ O(x) ＋ 已收量 − M', '　背景在 x 跳變：取左右兩側較大的值', '全部取最早的 → s_max；晚於 s_max 刪掉'], { w: 6.8, gap: 0.58, fs: 21 });
  const A = axes(s, { x: 7.7, y: 2.2, w: 4.6, h: 2.8, t0: 0, t1: 12, v1: 12.5, ticks: [1, 3, 9, 11], vticks: [0, 10], xlabel: '時間' });
  area(s, A, [[4, 0], [6, 7], [8, 7], [10, 0]], C.LIGHT, { lineColor: C.GREY });
  area(s, A, [[1, 0], [3, 4], [4, 4], [6, 11], [8, 11], [9, 7.5], [10, 2], [11, 0], [10, 0], [9, 3.5], [8, 7], [6, 7], [4, 0], [3, 0]], C.ORANGE2, { lineColor: C.ORANGE });
  hline(s, A, 10, {}, 'M');
  line(s, A.X(9), A.Y(0), A.X(9), A.Y(11.5), { color: C.GREY, width: 1, dashType: 'dash' });
  T(s, '收', { x: A.X(2) - 0.4, y: A.Y(2.6), w: 0.5, h: 0.3, fontSize: 13, color: C.ORANGE, align: 'center' });
  T(s, '收完等送', { x: A.X(2.2) - 0.7, y: A.Y(4) - 0.34, w: 1.4, h: 0.3, fontSize: 13, color: C.ORANGE, align: 'center' });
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
require('./example_block_v2_18')(L, pg, desc, lines);

// 待決
{
  const s = pg('想請老師決定的 7 件事', '最後有七件事想請老師幫我決定。第一，模型假設：一條 contact 同一時間只傳一包，用整條速率，不搶占，老師同意嗎？如果老師希望出口的速率可以分給好幾包同時用，那是方法層級的改變，我需要重新設計。第二，這個方法可以定案嗎？定案後就開始正式實驗。第三，傳播延遲 d 要怎麼設？Ring Road 原始資料是 0，可是 DSSR 要停需要 d 大於 0；可以依距離逐條算，或取固定值。第四，要不要實作 FEAP-CB 做比較。第五，被拒絕的封包怎麼處理。第六，抵達時間一樣時怎麼選。第七，想請老師看證明草稿。');
  lines(s, ['contact 同一時間只傳一包（預約、不搶占），老師同意這個假設嗎？', '方法可以定案嗎？', '傳播延遲 d 怎麼設？（Ring Road 原始 d ＝ 0）', '要不要實作 FEAP-CB 做比較？', '被拒絕的封包怎麼處理？', '抵達時間相同時怎麼選？', '請老師審閱證明草稿'], { y: 1.4, fs: 24, gap: 0.75, x: 1.2 });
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
