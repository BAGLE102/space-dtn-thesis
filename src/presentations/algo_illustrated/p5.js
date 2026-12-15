const L = require('./lib');
const { pres, C, T, page, section, box, rbox, fbox, line, arrow, rect, polygon, tbl, items, axes, pl, area, hline, vmark, gantt, gbar, node, edge, numline, seg, legend } = L;

section('第五部分', 'DSSR', '大迴圈：保證路徑不繞回', '第五部分是大迴圈 DSSR，全名 Decremental State Space Relaxation，處理「路徑不重複經過節點」。');

// 5-1 問題
{
  const s = page('問題：怎麼保證路徑不繞回？', '最直接的做法：每個 Label 記走過哪些節點；但組合太多',
    '要精確保證路徑不重複經過節點，最直接的做法是每個 Label 都記錄走過哪些節點，去重時只有走過的節點是子集的舊 Label 才能取代新的。問題是節點集合的組合數是 2 的 N 次方：4 個節點 16 種，47 個節點約 1.4 乘以 10 的 14 次方。同一條 contact 上可能留下大量互相不能取代的 Label，搜尋會很慢。');
  tbl(s, [['節點數 N', '走過的節點組合最多'],
    ['4（例子網路）', '2^4 ＝ 16'],
    ['10', '2^{10} ＝ 1,024'],
    ['20', '2^{20} ≈ 100 萬'],
    ['47（Ring Road）', '2^{47} ≈ 1.4 × 10^{14}']],
    { x: 2.2, y: 1.9, w: 8.9, colW: [4.2, 4.7], fs: 22, hl: [4] });
  fbox(s, '每個 Label 都記走過的節點 → 狀態最多 2^{|N|} 種', { y: 5.4 });
}

// 5-2 想法
{
  const s = page('DSSR 的想法：先不管，出錯再管', '先允許繞回去找；找到的路真的繞回了，才把那個節點列入禁止名單 θ',
    'DSSR 來自車輛路徑問題（Righini & Salani 2008）。做法是先放寬：禁止名單 θ 一開始是空的，搜尋時不管繞回，Label 也不用記走過的節點，所以很快。找到最早送達後檢查路徑：沒有繞回，就是答案；繞回了，只把重複的那幾個節點加進 θ，重新搜尋，這次只記這幾個節點有沒有走過。θ 每輪至少多一個節點，所以最多 |N|＋1 輪。實際上通常只有少數節點會被加進 θ，所以只需要記很少的節點。名稱的意思：State Space 是 Label 記的狀態，Relaxation 是先不記，Decremental 是放寬的程度一輪一輪減少。');
  const Y = 2.2;
  rbox(s, 'θ ← ∅\n（先不管繞回）', 0.5, Y, 2.4, 1.1, { fill: { color: C.BLUE3 } });
  box(s, '找最早送達\n（Label 搜尋）', 3.4, Y, 2.5, 1.1);
  s.addText('繞回了？', { shape: pres.shapes.DIAMOND, x: 6.4, y: Y - 0.35, w: 2.1, h: 1.8, fontFace: L.F, fontSize: 20, align: 'center', valign: 'middle', line: { color: C.LINE, width: 1 }, fill: { color: 'FFFFFF' } });
  rbox(s, '答案', 9.3, Y + 0.2, 2.2, 0.7, { fill: { color: C.GREEN2 } });
  arrow(s, 2.9, Y + 0.55, 3.4, Y + 0.55); arrow(s, 5.9, Y + 0.55, 6.4, Y + 0.55); arrow(s, 8.5, Y + 0.55, 9.3, Y + 0.55);
  T(s, '沒有', { x: 8.55, y: Y + 0.1, w: 0.8, h: 0.4, fontSize: 18 });
  arrow(s, 7.45, Y + 1.45, 7.45, 3.9); T(s, '有', { x: 7.55, y: Y + 1.5, w: 0.5, h: 0.4, fontSize: 18 });
  box(s, '只把重複的節點加入 θ', 5.5, 3.9, 3.9, 0.7, { fill: { color: C.ORANGE2 } });
  line(s, 5.5, 4.25, 4.65, 4.25, { color: C.INK, width: 1.5 }); arrow(s, 4.65, 4.25, 4.65, Y + 1.1);
  T(s, 'Decremental（逐輪減少）＋ State Space（Label 記的狀態）＋ Relaxation（放寬）', { x: 0.8, y: 4.95, w: 11.7, h: 0.4, fontSize: 18, color: C.GREY });
  fbox(s, '搜尋時只禁止重複經過 θ 中的節點；θ 每輪變大，最多 |N| ＋ 1 輪', { y: 5.7, fontSize: 24 });
}

// DSSR 例子網路
const DN = { S: [1.3, 3.4], A: [4.0, 3.4], B: [6.7, 3.4], H: [9.4, 3.4] };
function dnet(s, o) {
  o = o || {};
  const hl = o.hl || [], col = o.col || C.BLUE;
  const st = id => hl.includes(id) ? { line: { color: col, width: 3.5 }, color: col } : {};
  edge(s, DN.S, DN.A, 'c_1', Object.assign({ off: [0, -0.32], w: 0.8 }, st('c1')));
  edge(s, DN.A, DN.B, 'c_2', Object.assign({ shift: -0.18, off: [0, -0.45], w: 0.8 }, st('c2')));
  edge(s, DN.B, DN.A, 'c_3', Object.assign({ shift: -0.18, off: [0, 0.45], w: 0.8 }, st('c3')));
  // A→H：上方弧（用折線）
  const ah = hl.includes('c4') ? { color: col, width: 3.5 } : { color: C.INK, width: 1.75 };
  line(s, DN.A[0] + 0.2, DN.A[1] - 0.38, DN.A[0] + 0.6, DN.A[1] - 1.25, ah); line(s, DN.A[0] + 0.6, DN.A[1] - 1.25, DN.H[0] - 0.6, DN.H[1] - 1.25, ah);
  arrow(s, DN.H[0] - 0.6, DN.H[1] - 1.25, DN.H[0] - 0.2, DN.H[1] - 0.38, ah);
  T(s, 'c_4', { x: 6.3, y: DN.A[1] - 1.7, w: 0.8, h: 0.4, fontSize: 16, align: 'center', color: hl.includes('c4') ? col : C.INK });
  edge(s, DN.B, DN.H, 'c_5', Object.assign({ off: [0, 0.35], w: 0.8 }, st('c5')));
  node(s, 'S', ...DN.S); node(s, 'A', ...DN.A); node(s, 'B', ...DN.B); node(s, 'H', ...DN.H, { fill: { color: C.GREEN2 } });
}

// 5-3 DSSR 例子
{
  const s = page('DSSR 例子：另一個小網路', 'A 一直很擠，包不能在 A 久留；A→H 要 20 秒才開',
    '用另一個小網路示範 DSSR。S 從 5 秒起有 8 MB 背景，所以這一包要早點離開 S；A 從 3 秒起有 8 MB 背景，包在 A 上不能整包停留。A→H 要 20 秒才開，B→H 要 25 秒才開。A 和 B 之間有來回兩條 contact。所有 contact 都是 1 MB/s、傳播延遲 1 秒，bundle 4 MB，上限 10 MB。');
  dnet(s);
  tbl(s, [['contact', '開放'],
    ['c_1：S→A', '[0, 40]'], ['c_2：A→B', '[0, 40]'], ['c_3：B→A', '[0, 40]'], ['c_4：A→H', '[20, 40]'], ['c_5：B→H', '[25, 40]']],
    { x: 10.4, y: 1.8, w: 2.7, colW: [1.5, 1.2], fs: 16 });
  T(s, '背景：S 從 5 秒起 8 MB；A 從 3 秒起 8 MB', { x: 0.8, y: 4.9, w: 9, h: 0.4, fontSize: 20 });
  fbox(s, '速率皆 1 MB/s、d ＝ 1 s，bundle 4 MB，M ＝ 10 MB', { y: 5.8, fontSize: 24 });
}

// 5-4 第一輪
{
  const s = page('第一輪（θ ＝ ∅）：找到一條繞回 A 的路', '先把包寄放在 B，再回 A 送往 H：25 秒到；但 A 經過兩次',
    '第一輪 θ 是空的，允許繞回。程式找到的最早送達是 S→A→B→A→H：S 在 3 秒出發，A 收到馬上轉給 B（6 秒出發），包在 B 等，19 秒從 B 送回 A，A 在 20 秒送往 H，25 秒送達。直接 S→A→H 不行，因為包要在 A 等到 20 秒，A 撐不住。回推後檢查：A 出現兩次，繞回了，所以把 A 加入 θ。');
  dnet(s, { hl: ['c1', 'c2', 'c3', 'c4'] });
  tbl(s, [['跳', '出發'], ['S→A', '3'], ['A→B', '6'], ['B→A', '19'], ['A→H', '20'], ['送達', '25']],
    { x: 10.4, y: 1.8, w: 2.7, colW: [1.4, 1.3], fs: 17 });
  T(s, '路徑 S → A → B → A → H：A 出現兩次', { x: 0.8, y: 4.9, w: 9.5, h: 0.4, fontSize: 22, bold: true, color: C.RED });
  fbox(s, '有繞回 → θ ← {A}，重新搜尋', { y: 5.8 });
}

// 5-5 第二輪
{
  const s = page('第二輪（θ ＝ {A}）：不能再回 A', '只能從 B 直接送 H：30 秒到，沒有繞回 → 答案',
    '第二輪 θ ＝ {A}，搜尋時記錄有沒有走過 A，走過就不能再回 A。最早送達變成 S→A→B→H：S 在 3 秒、A 在 6 秒出發，包在 B 等到 25 秒送往 H，30 秒送達。路徑沒有重複，這就是答案。注意第一輪那條 25 秒的路，是把包暫放在鄰居 B 再回來，本研究因為限制式 7 不允許，這就是第一部分說的代價。');
  dnet(s, { hl: ['c1', 'c2', 'c5'], col: C.GREEN });
  tbl(s, [['跳', '出發'], ['S→A', '3'], ['A→B', '6'], ['B→H', '25'], ['送達', '30']],
    { x: 10.4, y: 1.8, w: 2.7, colW: [1.4, 1.3], fs: 17 });
  T(s, '路徑 S → A → B → H：沒有重複', { x: 0.8, y: 4.9, w: 9.5, h: 0.4, fontSize: 22, bold: true, color: C.GREEN });
  fbox(s, '沒有繞回 → 答案：30 秒送達（第一輪 25 秒的路不符合限制式 7）', { y: 5.8, fontSize: 24 });
}

// 5-6 為什麼還是最早
{
  const s = page('為什麼這樣找到的還是最早？', '放寬只會多出路可走；放寬的答案若剛好沒繞回，就是真正的答案',
    '允許繞回時，可以走的路只會比原問題多，所以放寬後找到的送達時間，不會比原問題的最早送達晚。放寬後找到的最佳路徑如果剛好沒有繞回，它本身也是原問題的可行解。一個可行解的送達時間不晚於原問題的最早，那它就是原問題的最早。這是命題 5.9 的第 4 點。');
  s.addShape(pres.shapes.OVAL, { x: 1.0, y: 1.9, w: 7.0, h: 3.4, fill: { color: C.BLUE3 }, line: { color: C.BLUE, width: 1.5 } });
  s.addShape(pres.shapes.OVAL, { x: 3.4, y: 2.7, w: 3.9, h: 2.2, fill: { color: C.GREEN2 }, line: { color: C.GREEN, width: 1.5 } });
  T(s, '放寬：θ 以外可以繞回', { x: 2.4, y: 2.25, w: 4.2, h: 0.4, fontSize: 18, bold: true, color: C.BLUE, align: 'center' });
  T(s, '原問題：\n不繞回', { x: 3.8, y: 3.3, w: 3.1, h: 1.0, fontSize: 20, bold: true, color: C.GREEN, align: 'center' });
  items(s, ['放寬的最早 ≤ 原問題的最早', '放寬的答案沒繞回 → 它在原問題裡', '→ 它就是原問題的最早'], { x: 8.4, y: 2.1, gap: 0.9, fs: 22, w: 4.6 });
  fbox(s, '放寬：重訪時不計自己先前的占用，同一 contact 可和自己的時段重疊（只拿掉限制）', { y: 5.65, fontSize: 21 });
}

// 5-7 為什麼會停
{
  const s = page('為什麼一定會停？', '每走一跳時間至少多 d_min，期限前走不了無限多跳；θ 最多變大 |N| 次',
    '兩層都要停。小迴圈：每延伸一跳，排序值至少增加下一跳的傳播延遲（命題 5.7），在 d ≥ d_min > 0 的假設下至少加 d_min。排序值不能超過期限 T，所以路徑最多 (T − g)/d_min 跳，每次延伸只產生有限個區間，每一輪有限。大迴圈：重複的節點一定不在 θ 裡，所以 θ 每輪至少多一個節點，SEARCH 最多 |N|＋1 次。真實太空鏈路的傳播延遲一定大於 0。d ＝ 0 且前後等速時，我們有反例會讓小迴圈不停；這種情況程式保留方案 C 當選項。');
  const A = axes(s, { x: 1.3, y: 2.0, w: 5.8, h: 2.9, t0: 0, t1: 6, v1: 6, ticks: [], ylabel: '排序值 key', xlabel: '跳數' });
  const st = [[0, 0.6], [1, 1.5], [2, 2.2], [3, 3.3], [4, 4.1], [5, 4.9]];
  st.forEach(([i, v]) => rect(s, A.X(i + 0.15), A.Y(v), A.X(i + 0.85) - A.X(i + 0.15), A.Y(0) - A.Y(v), C.BLUE2, { lineColor: C.BLUE }));
  hline(s, A, 5.5, {}, '期限 T');
  T(s, '每跳至少 ＋d_min', { x: A.X(1.1), y: A.Y(3.4), w: 2.6, h: 0.35, fontSize: 16, color: C.BLUE });
  items(s, ['小迴圈：最多 (T − g)/d_min 跳 → 有限', '大迴圈：θ 每輪多一個節點 → 最多 |N|＋1 輪', '（d ＝ 0 且等速：有不停的反例；程式保留方案 C）'], { x: 8.6, y: 2.0, gap: 1.05, fs: 19, w: 4.5 });
  fbox(s, "key' ≥ key ＋ d_min（命題 5.7）　⇒　路徑深度 ≤ (T − g) / d_min", { y: 5.6, fontSize: 24 });
  T(s, '依據：SPPRC 要求資源沿每條弧嚴格遞增（Irnich & Desaulniers 2005）', { x: 0.8, y: 6.6, w: 11.7, h: 0.4, fontSize: 18, color: C.GREY });
}

// 5-8 在流程中的位置
{
  const s = page('DSSR 在演算法裡的位置', 'DSSR 就是大迴圈；θ 在小迴圈裡用到兩個地方',
    'DSSR 就是第二部分的大迴圈，也就是程式的 plan()、文件 4.10 節。θ 在小迴圈裡用到兩處：延伸時，下一跳的終點若已經走過而且在 θ 裡，就不延伸；去重時，Label 記的節點集合 V 只算已經走過而且在 θ 裡的節點。θ 是空集合時，這兩處都不起作用，小迴圈就是單純的區間 Label 搜尋。');
  box(s, '大迴圈（DSSR）：PLAN', 0.8, 1.9, 11.7, 0.75, { bold: true, fill: { color: C.BLUE3 }, line: { color: C.BLUE, width: 1.5 } });
  box(s, '小迴圈（Label 搜尋）：SEARCH(θ)', 1.6, 2.95, 10.9, 0.75, { bold: true });
  box(s, '用處①　延伸時：v_{c2} ∈ 已經過 ∩ θ → 不延伸', 2.4, 4.0, 10.1, 0.7, { align: 'left', margin: 12, fill: { color: C.ORANGE2 } });
  box(s, '用處②　去重時：V ＝ 已經過 ∩ θ', 2.4, 4.85, 10.1, 0.7, { align: 'left', margin: 12, fill: { color: C.ORANGE2 } });
  T(s, '程式：ours.py 的 plan()　文件：方法說明 4.10 節　出處：Righini & Salani 2008', { x: 0.8, y: 5.9, w: 11.7, h: 0.4, fontSize: 18, color: C.GREY });
  T(s, 'θ ＝ ∅ 時兩處都不起作用', { x: 0.8, y: 6.4, w: 11.7, h: 0.4, fontSize: 20, bold: true, color: C.BLUE });
}
