// 演算法提案 v1.1（依審核意見修正）：逐包區間 Label 路由（開會用，舊版 DSSR，d ≥ d_min > 0）
const pptxgen = require('pptxgenjs');
const pres = new pptxgen();
pres.layout = 'LAYOUT_WIDE'; // 13.333 x 7.5
pres.title = '逐包區間 Label 路由：演算法提案';
pres.theme = { headFontFace: '標楷體', bodyFontFace: '標楷體' };

const F = '標楷體';
const INK = '000000', GREY = '595959', LINE = '7F7F7F', LIGHT = 'F2F2F2', EDGE = 'BFBFBF';
const BLUE = '1F4E79', RED = 'C00000', PINK = 'F8D7D7';

pres.defineSlideMaster({
  title: 'TITLE_ONLY', background: { color: 'FFFFFF' },
  objects: [{ placeholder: { options: { name: 'title', type: 'title', x: 0.5, y: 0.3, w: 12.3, h: 0.8,
    fontFace: F, fontSize: 30, bold: true, color: INK, valign: 'middle', align: 'left', margin: 0 }, text: '' } }],
  slideNumber: { x: 12.4, y: 7.0, w: 0.6, h: 0.3, fontFace: F, fontSize: 10, color: GREY },
});
pres.defineSlideMaster({ title: 'COVER', background: { color: 'FFFFFF' },
  slideNumber: { x: 12.4, y: 7.0, w: 0.6, h: 0.3, fontFace: F, fontSize: 10, color: GREY } });

// s_1、O_n 轉下標，^* 轉上標，\n 換行
function runs(str, base) {
  const out = [];
  const ls = str.split('\n');
  ls.forEach((ln, li) => {
    const re = /([_^])(\{[^}]*\}|[A-Za-z0-9*]+)/g;
    let last = 0, m;
    const push = (t, o) => { if (t) out.push({ text: t, options: Object.assign({}, base, o) }); };
    while ((m = re.exec(ln))) {
      push(ln.slice(last, m.index));
      push(m[2].replace(/^\{|\}$/g, ''), m[1] === '_' ? { subscript: true } : { superscript: true });
      last = re.lastIndex;
    }
    push(ln.slice(last));
    if (li < ls.length - 1) {
      if (out.length) out[out.length - 1].options.breakLine = true;
      else out.push({ text: '', options: Object.assign({ breakLine: true }, base) });
    }
  });
  return out;
}
const slide = (title, notes) => {
  const s = pres.addSlide({ masterName: 'TITLE_ONLY' });
  s.addText(runs(title, {}), { placeholder: 'title' });
  if (notes) s.addNotes(notes);
  return s;
};
const T = (s, str, o) => {
  const run = Object.assign({}, (o && o.run) || {}, (o && o.bold) ? { bold: true } : {});
  const opt = Object.assign({ fontFace: F, color: INK, isTextBox: true, margin: 0, valign: 'top', fontSize: 22 }, o);
  delete opt.run;
  return s.addText(runs(str, run), opt);
};
const box = (s, str, x, y, w, h, o) => s.addText(runs(str, (o && o.bold) ? { bold: true } : {}), Object.assign({ x, y, w, h,
  shape: pres.shapes.RECTANGLE, fontFace: F, fontSize: 20, color: INK, align: 'center', valign: 'middle',
  line: { color: LINE, width: 1 }, fill: { color: 'FFFFFF' }, margin: 4 }, o));
const rbox = (s, str, x, y, w, h, o) => box(s, str, x, y, w, h, Object.assign({ shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.08 }, o));
const line = (s, x1, y1, x2, y2, o) => s.addShape(pres.shapes.LINE, { x: Math.min(x1, x2), y: Math.min(y1, y2),
  w: Math.max(Math.abs(x2 - x1), 0.001), h: Math.max(Math.abs(y2 - y1), 0.001), flipH: x2 < x1, flipV: y2 < y1,
  line: Object.assign({ color: LINE, width: 1.25 }, o) });
const arrow = (s, x1, y1, x2, y2, o) => line(s, x1, y1, x2, y2, Object.assign({ endArrowType: 'triangle', color: INK, width: 1.5 }, o));
const tbl = (s, rows, o) => {
  const data = rows.map((r, i) => r.map((c, j) => ({ text: runs(String(c) || ' ', { fontFace: F, fontSize: o.fs || 20, color: INK, bold: i === 0 }),
    options: { fill: { color: i === 0 ? 'DCE6F2' : 'FFFFFF' }, valign: 'middle', align: (i > 0 && o.alignCol && o.alignCol[j]) || o.align || 'center', margin: [4, 8, 4, 8] } })));
  const opt = Object.assign({ border: { type: 'solid', pt: 0.75, color: LINE } }, o);
  delete opt.fs; delete opt.align; delete opt.alignCol;
  s.addTable(data, opt);
};
const section = (title, sub, notes) => {
  const s = pres.addSlide({ masterName: 'COVER' });
  T(s, title, { x: 0.8, y: 2.7, w: 11.7, h: 1.0, fontSize: 40, bold: true, align: 'center' });
  if (sub) T(s, sub, { x: 0.8, y: 3.9, w: 11.7, h: 0.6, fontSize: 24, align: 'center', color: GREY });
  if (notes) s.addNotes(notes);
  return s;
};
// 公式框：灰底，置中
const fbox = (s, str, x, y, w, h, o) => box(s, str, x, y, w, h, Object.assign({ fill: { color: LIGHT }, line: { color: EDGE, width: 1 }, fontSize: 26 }, o));
// 條列（自編號）
const items = (s, arr, o) => {
  const y0 = (o && o.y) || 1.5, gap = (o && o.gap) || 0.8, fs = (o && o.fs) || 24, x = (o && o.x) || 0.8, w = (o && o.w) || (12.5 - x);
  arr.forEach((t, i) => T(s, t, { x, y: y0 + i * gap, w, h: gap - 0.05, fontSize: fs, valign: 'middle', color: t.startsWith('（') ? GREY : INK }));
};
// 結論列：頁底粗體
const bottom = (s, str, o) => T(s, str, Object.assign({ x: 0.8, y: 6.35, w: 11.8, h: 0.6, fontSize: 24, bold: true, valign: 'middle', color: BLUE }, o));

// ======================= 1. 封面 =======================
{
  const s = pres.addSlide({ masterName: 'COVER' });
  T(s, '逐包區間 Label 路由', { x: 0.8, y: 2.0, w: 11.7, h: 1.0, fontSize: 44, bold: true, align: 'center' });
  T(s, '考量 Contact 預約與節點 Buffer 限制的最早送達：演算法提案', { x: 0.8, y: 3.1, w: 11.7, h: 0.7, fontSize: 26, align: 'center' });
  T(s, '中正大學 通訊工程研究所　指導教授：李詩偉 教授\n2026 年 12 月', { x: 0.8, y: 4.6, w: 11.7, h: 1.0, fontSize: 22, align: 'center', color: GREY });
  s.addNotes('這次報告把整個演算法正式整理成一份提案：問題定義、演算法架構、Buffer 判定、DSSR 與性質，最後是實驗規劃。目的是請老師確認方法定案，之後開始正式實驗。');
}

// ======================= 2. 本次目的 =======================
{
  const s = slide('本次報告的目的', '今天要請老師確認三件事。第一，整個演算法的定義，從問題到每一步的判定。第二，不重複經過節點的處理改回標準 DSSR，終止性改用「傳播延遲大於 0」這個模型假設，不再用上週的方案 C。第三，實驗怎麼做，包括情境、比較對象與指標。');
  const rows = [['1', '方法定案', '問題定義、區間 Label、Buffer 判定、DSSR'],
    ['2', '終止性的處理', '採標準 DSSR；假設傳播延遲 d ≥ d_min > 0'],
    ['3', '實驗規劃', '情境、比較對象、指標、實驗前待確認事項']];
  rows.forEach((r, i) => {
    const y = 1.6 + i * 1.5;
    box(s, r[0], 0.9, y, 1.0, 1.1, { fontSize: 32, bold: true, line: { color: BLUE, width: 2 } });
    T(s, r[1], { x: 2.2, y, w: 3.6, h: 1.1, fontSize: 28, bold: true, valign: 'middle' });
    T(s, r[2], { x: 5.8, y, w: 6.8, h: 1.1, fontSize: 22, valign: 'middle', color: GREY });
  });
}

// ======================= 一、問題 =======================
section('一、問題定義', '輸入、輸出、假設與限制式', '第一部分先定義問題。');

// 3. 輸入與輸出
{
  const s = slide('問題：對每一包找最早送達的路徑與出發時間',
    '輸入有三類：網路的 contact plan，每條 contact 有起點、終點、開放期間、速率、傳播延遲；先前已排定的 bundle 留下的背景，包括每條 contact 已預約的時段和每個節點的 Buffer 占用曲線；以及這一包的來源、產生時間、大小、期限。輸出是路徑和每一跳的出發時間，目標是送達時間最早；沒有可行排程就拒絕。bundle 依產生順序一包一包規劃，排定後寫入背景，後面的包看到的就是更新後的背景。');
  box(s, '輸入\n\ncontact c ＝ (u_c, v_c, a_c, b_c, r_c, d_c)\n已預約時段 F_c\n背景占用 O_n(t)\nbundle (src, g, S, T)\nhot spot 集合 H、Buffer 上限 M',
    0.6, 1.5, 6.3, 3.9, { align: 'left', valign: 'top', fontSize: 22, margin: 12 });
  arrow(s, 7.0, 3.45, 8.0, 3.45, { width: 2.5 });
  T(s, '逐包\n規劃', { x: 6.95, y: 2.45, w: 1.1, h: 0.9, fontSize: 20, align: 'center', color: GREY });
  box(s, '輸出\n\n路徑 c_1, …, c_k，v_k ∈ H\n每跳出發時間 s_1, …, s_k\n（無可行解則拒絕）',
    8.1, 1.5, 4.6, 3.9, { align: 'left', valign: 'top', fontSize: 22, margin: 12 });
  fbox(s, '目標：min A ＝ s_k ＋ τ_k ＋ d_k　（τ ＝ S / r）', 1.5, 5.75, 10.3, 0.8);
}

// 4. 模型假設
{
  const s = slide('模型假設',
    '六項假設。連續時間，不切時間槽。bundle 不可切割，一包走一條路。中繼邊收邊送，但任何時刻已送不能超過已收。來源、中繼在每一時刻都檢查 Buffer；hot spot 是目的地，Buffer 無上限，送到任一個就算送達，沿用黃文龍學長的設定。每條 contact 同一時間只傳一包。最後一項是這次新加的：每條 contact 的傳播延遲至少 d_min，d_min 大於 0。真實太空鏈路的傳播延遲一定大於 0，這一項是後面終止性的依據。');
  tbl(s, [['項目', '假設'],
    ['時間', '連續時間'],
    ['bundle', '不可切割，一包走一條路徑'],
    ['轉送', '邊收邊送：任何時刻已送 ≤ 已收'],
    ['Buffer', '來源、中繼每一時刻：背景 ＋ 這一包 ≤ M'],
    ['目的地', 'hot spot 集合 H，送到任一個即送達，Buffer 無上限'],
    ['contact', '同一時間只傳一包（已預約時段不重疊）'],
    ['傳播延遲', 'd_c ≥ d_min > 0（本次新增）']],
    { x: 0.8, y: 1.4, w: 11.7, colW: [2.4, 9.3], fs: 22, alignCol: ['center', 'left'] });
}

// 5. 這一包的占用
{
  const s = slide('這一包在各節點的占用 q_n(t)',
    '定義這一包在每個節點的占用。來源從產生時間 g 開始持有整包，出發後邊送邊減少。中繼是已收減已送：前一跳不受限制時收和送一起平移，形狀是三角形；前一跳受限時收完要先等一段才開始送，形狀是梯形。目的地只在收的期間占用，收完的瞬間交付，占用歸零。Buffer 限制就是每個節點、每一時刻，背景加上這一包不超過 M。ramp 是從 0 線性升到 1 的斜坡函數。');
  const rows = [['來源', 'q_src(t) ＝ S − S·ramp(t; s_1, s_1＋τ_1)，g ≤ t'],
    ['中繼', 'q_i(t) ＝ S·ramp(t; h_i, E_i) − S·ramp(t; s_{i+1}, s_{i+1}＋τ_{i+1})'],
    ['目的地', 'q_dst(t) ＝ S·ramp(t; h_k, E_k)，h_k ≤ t < E_k；E_k 起為 0']];
  rows.forEach((r, i) => {
    const y = 1.5 + i * 1.15;
    box(s, r[0], 0.7, y, 1.8, 0.9, { fontSize: 24, bold: true });
    T(s, r[1], { x: 2.8, y, w: 9.9, h: 0.9, fontSize: 24, valign: 'middle' });
  });
  T(s, 'h_i ＝ s_i ＋ d_i（開始收），E_i ＝ h_i ＋ τ_i（收完）', { x: 2.8, y: 4.95, w: 9.9, h: 0.5, fontSize: 20, color: GREY });
  fbox(s, 'Buffer：O_n(t) ＋ q_n(t) ≤ M，n ∉ H，每一時刻 t', 1.0, 5.7, 11.3, 0.85, { fontSize: 24 });
}

// 6. 限制式
{
  const s = slide('限制式',
    '七條限制式。第四條是邊收邊送的因果條件：中繼任何時刻已送不能超過已收，兩條斜坡都是線性的，可以化成下一跳出發時間的一個下界，Δ 是前後兩跳傳輸時間差的正部。第六條是 Buffer，每一時刻、跳變點兩側都要成立。第七條是不重複經過節點，這是 11 月決定的。');
  tbl(s, [['#', '限制式', '內容'],
    ['1', '產生時間', 's_1 ≥ g'],
    ['2', 'contact 開放', 'a_c ≤ s_i，s_i ＋ τ_i ≤ b_c'],
    ['3', '預約不重疊', '[s_i, s_i＋τ_i) 與 F_c 不相交'],
    ['4', '邊收邊送因果', 's_{i+1} ≥ h_i ＋ Δ，Δ ＝ max(0, τ_i − τ_{i+1})'],
    ['5', '期限', 's_k ＋ τ_k ＋ d_k ≤ T'],
    ['6', 'Buffer', 'O_n(t) ＋ q_n(t) ≤ M，n ∉ H，所有 t'],
    ['7', '不重複經過節點', 'src, v_1, …, v_k 兩兩相異；v_k ∈ H']],
    { x: 0.8, y: 1.4, w: 11.7, colW: [0.8, 3.2, 7.7], fs: 22, alignCol: ['center', 'left', 'left'] });
}

// 6b. 為什麼禁止繞回
{
  const s = slide('為什麼路徑不重複經過節點',
    '限制式第 7 條的理由。邊收邊送時，同一包會同時分布在好幾個節點：B 還在送，C 已經在收。路徑若繞回 B，回來時 B 可能還沒送完第一次的資料，B 上這一包的占用要兩段相加，Buffer 判定、去重、最早送達的證明都要重做。DTN 路由的慣例也是禁止繞回，FEAP-CB 原文寫明終點已走過的 contact 不考慮，to avoid loops。允許繞回的是 Jain 等 2004 的線性規劃：資料可以暫時離開節點、存到 storage 較多的鄰居再回來；那是流量模型，資料可切割、整包收完才送，同一份資料同一時間只在一個節點。禁止繞回會排除「暫放在鄰居」這類解，列為研究限制與未來工作。');
  items(s, ['邊收邊送：同一包同時分布在多個節點 → 繞回會和自己的占用重疊',
    'DTN 慣例：FEAP-CB 排除終點已走過的 contact（to avoid loops）',
    '允許繞回的是流量模型（Jain 等 2004）：同一份資料同一時間只在一個節點',
    '（代價：排除「暫放在鄰居」的解 → 列為研究限制與未來工作）'], { y: 1.6, gap: 1.0, fs: 24 });
}

// ======================= 二、演算法架構 =======================
section('二、演算法架構', 'DSSR 外層 ＋ 區間 Label 搜尋', '第二部分是演算法的整體架構。');

// 7. 整體流程
{
  const s = slide('每一包的處理流程',
    '每一包的流程。外層是 DSSR：禁止名單 θ 從空集合開始。內層是區間 Label 搜尋，依排序值取出，取到目的地就停。回推得到每一跳的出發時間，再檢查路徑有沒有重複經過節點。沒有重複，就用獨立程式驗證全部限制式，寫入背景，換下一包。有重複，把重複的節點加入 θ，重新搜尋。這就是 Righini 與 Salani 2008 的標準 DSSR，重複只在到達目的地之後才檢查。');
  const Y = 2.0, H = 1.0;
  rbox(s, '下一包\nθ ← ∅', 0.4, Y, 1.9, H, { fontSize: 20 });
  box(s, 'Label 搜尋\nSEARCH(θ)', 2.8, Y, 2.3, H, { fontSize: 20, line: { color: BLUE, width: 2 } });
  box(s, '回推\n出發時間', 5.6, Y, 2.0, H, { fontSize: 20 });
  s.addText('路徑\n重複？', { shape: pres.shapes.DIAMOND, x: 8.1, y: Y - 0.35, w: 2.0, h: 1.7, fontFace: F, fontSize: 20,
    align: 'center', valign: 'middle', line: { color: LINE, width: 1 }, fill: { color: 'FFFFFF' } });
  box(s, '驗證\n寫入背景', 10.7, Y, 2.1, H, { fontSize: 20 });
  arrow(s, 2.3, Y + H / 2, 2.8, Y + H / 2);
  arrow(s, 5.1, Y + H / 2, 5.6, Y + H / 2);
  arrow(s, 7.6, Y + H / 2, 8.1, Y + H / 2);
  arrow(s, 10.1, Y + H / 2, 10.7, Y + H / 2);
  T(s, '否', { x: 10.15, y: Y + 0.05, w: 0.5, h: 0.4, fontSize: 18 });
  // 是 → θ 加入
  line(s, 9.1, Y + 1.35, 9.1, 4.3, { color: INK, width: 1.5 });
  T(s, '是', { x: 9.2, y: Y + 1.5, w: 0.5, h: 0.4, fontSize: 18 });
  box(s, 'θ ← θ ∪ 重複節點', 5.0, 3.95, 3.6, 0.7, { fontSize: 20 });
  arrow(s, 9.1, 4.3, 8.6, 4.3);
  line(s, 5.0, 4.3, 3.95, 4.3, { color: INK, width: 1.5 });
  arrow(s, 3.95, 4.3, 3.95, Y + H);
  T(s, '搜尋失敗（佇列取空）→ 拒絕這一包', { x: 2.8, y: 5.1, w: 9, h: 0.5, fontSize: 20, color: GREY });
  bottom(s, '外層：標準 DSSR　　內層：區間 Label 搜尋（label setting）');
}

// 7b. 數值例子：早到不一定好
{
  const s = slide('例子：前一跳越早出發不一定越好',
    '一個小例子說明為什麼 Label 要記一段時間。A 經中繼 B 送到 C，bundle 5 MB，B 的 Buffer 上限 10 MB，兩條連線都是 1 MB/s，傳播延遲很小、圖中忽略。B 在 5 到 8 秒有其他 bundle 占 8 MB。下一跳 B→C 要到 10 秒才開放。如果前一跳取最早的 0 秒出發，B 在 0 到 5 秒收完，要等到 10 秒才能送，第 6 秒占用 8 加 5 等於 13，超過。如果前一跳取最晚的 10 秒出發，B 在 10 到 15 秒邊收邊送，等速時占用為 0，可行。只記最早出發的做法只會試 0 秒，會判定不可行而漏掉這個解；記區間 [0, 10] 就能取最晚的 10 秒。');
  T(s, 'S ＝ 5 MB，M ＝ 10 MB，速率皆 1 MB/s\nA→B 開放 [0, 15]，B→C 開放 [10, 20]\nB 的背景：5–8 秒占 8 MB', { x: 0.8, y: 1.4, w: 11.7, h: 1.4, fontSize: 22 });
  tbl(s, [['前一跳 A→B 出發', 'B 收的時段', '第 6 秒 B 的占用', '結果'],
    ['0 秒（最早）', '0–5 秒，等到 10 秒才送', '8 ＋ 5 ＝ 13 > 10', '超過'],
    ['10 秒（最晚）', '10–15 秒，邊收邊送', '8 ＋ 0 ＝ 8', '可行']],
    { x: 0.8, y: 3.1, w: 11.7, colW: [2.8, 3.9, 3.0, 2.0], fs: 22 });
  bottom(s, '只記最早出發會漏解 → Label 記一段可出發的時間 [lo, hi]');
}

// 8. 區間 Label
{
  const s = slide('區間 Label',
    'Label 記錄：最後一條 contact c、這條 contact 上一段可行的出發時間 [lo, hi]、前一個 Label。這一段裡的每一個出發時間，都已經通過到目前為止的所有檢查。排序值是從 lo 出發時，c 的終點收完的時間，佇列依排序值由小到大取出。為什麼記一段而不是一個時刻：Buffer 和預約讓「早到」不一定比較好。早一點出發可能讓這一包在下一個節點遇到 Buffer 快滿；晚一點出發反而可行。只記最早時刻會漏掉這些解。機器人路徑規劃的 SIPP 也有同樣的觀察。');
  fbox(s, 'L ＝ (c, [lo, hi], pred)　　key(L) ＝ lo ＋ τ_c ＋ d_c', 1.2, 1.5, 10.9, 0.95, { fontSize: 28 });
  // 時間軸示意
  const x0 = 1.5, x1 = 11.8, yb = 4.0;
  line(s, x0, yb, x1, yb, { color: INK, width: 1.5 });
  T(s, 't', { x: x1 + 0.1, y: yb - 0.2, w: 0.4, h: 0.4, fontSize: 20 });
  s.addShape(pres.shapes.RECTANGLE, { x: 2.0, y: yb - 0.5, w: 9.0, h: 0.5, fill: { color: LIGHT }, line: { color: EDGE } });
  T(s, 'contact c 開放 [a_c, b_c]', { x: 2.0, y: yb - 1.0, w: 5, h: 0.45, fontSize: 18, color: GREY });
  s.addShape(pres.shapes.RECTANGLE, { x: 4.2, y: yb - 0.5, w: 3.4, h: 0.5, fill: { color: BLUE }, line: { color: BLUE } });
  T(s, 'lo', { x: 4.0, y: yb + 0.05, w: 0.6, h: 0.4, fontSize: 20, align: 'center' });
  T(s, 'hi', { x: 7.4, y: yb + 0.05, w: 0.6, h: 0.4, fontSize: 20, align: 'center' });
  T(s, '這一段的每個出發時間都已通過所有檢查', { x: 3.4, y: yb + 0.5, w: 6.5, h: 0.45, fontSize: 20, align: 'center' });
  bottom(s, '記一段而非一點：早出發不一定較好（Buffer、預約），只記最早會漏解');
}

// 9. 延伸一跳
{
  const s = slide('延伸一跳：三道篩選',
    '從佇列取出 L₁，對下一條 contact c₂，先算候選區間 D：左端是邊收邊送的因果下界和 contact 開放，右端是 contact 結束前傳完、期限前送達，再扣掉會和已預約時段重疊的出發時間。接著做中繼節點的 Buffer 判定，最後去重。剩下的每一段建立新 Label。');
  fbox(s, 'head ＝ lo_1 ＋ d_1 ＋ Δ，　Δ ＝ max(0, τ_1 − τ_2)', 1.0, 1.45, 11.3, 0.8, { fontSize: 24 });
  fbox(s, 'D ＝ [max(a_{c2}, head), min(b_{c2} − τ_2, T − τ_2 − d_2)] − ∪_{[x,y)∈F} (x − τ_2, y)', 1.0, 2.4, 11.3, 0.8, { fontSize: 24 });
  const st = [['① 候選區間 D', '時間窗、期限、預約不重疊'], ['② Buffer 判定', '中繼節點 v_{c1} 的 Buffer（第三部分）'], ['③ 去重', '同一 contact 已建立過的區間扣掉']];
  st.forEach((r, i) => {
    const x = 0.8 + i * 4.05;
    box(s, r[0], x, 3.75, 3.6, 0.8, { fontSize: 24, bold: true, line: { color: BLUE, width: 1.5 } });
    T(s, r[1], { x, y: 4.65, w: 3.6, h: 0.9, fontSize: 18, align: 'center', color: GREY });
    if (i < 2) arrow(s, x + 3.6, 4.15, x + 4.05, 4.15);
  });
  bottom(s, '剩下的每一段 [α, β] → 新 Label (c_2, [α, β], L_1)');
}

// 10. 前一跳取最晚
{
  const s = slide('前一跳取「趕得上的最晚出發」',
    '判定下一跳出發 s 是否可行時，前一跳的出發時間取 a*(s)：不超過 hi₁，也不超過因果條件允許的最晚時間。理由：前一跳越晚出發，中繼每一刻已收的量越少，占用越小；再晚就違反因果條件。所以只要檢查 a*(s) 這一點就夠。回推時用的是同一個公式，所以回推出來的排程，就是 Buffer 判定時假設的那一組。');
  fbox(s, 'a^*(s) ＝ min(hi_1, s − d_1 − Δ)', 2.5, 1.6, 8.3, 1.0, { fontSize: 32 });
  items(s, ['前一跳越晚出發 → 中繼已收越少 → 占用逐點越小',
    '更晚就違反因果條件 → 只需檢查 a^*(s)（引理 5.4）',
    '回推用同一公式：s_k ＝ lo_k，s_i ＝ min(hi_i, s_{i+1} − d_i − Δ)'], { y: 3.1, gap: 0.85, fs: 24 });
  bottom(s, '回推得到的排程，就是 Buffer 判定時假設的那一組');
}

// 11. 去重
{
  const s = slide('去重：受限節點子集支配',
    '每條 contact 保留已經建立過的紀錄：受限節點集合 V 和區間。V 是 Label 已經過、且在 θ 裡的節點。新 Label 的集合是 V，若舊紀錄的 V′ 是 V 的子集，新 Label 就扣掉舊紀錄的區間。理由：舊 Label 在同一 contact、同一出發時間已經存在，受限的節點較少，之後能走的路不會比新 Label 少。這是 elementary SPPRC 常用的子集支配條件。注意：若兩個 Label 的受限集合互不包含，例如一個是 {A}、一個是 {B}，兩個都要保留，所以同一 contact、同一出發時間可能展開不只一次。扣除時保留端點，結果一律是閉區間，lo 就是實際可出發的最早時間；端點和舊紀錄重複只會多展開一點，不影響正確性。');
  fbox(s, '舊紀錄 (V′, I)，V′ ⊆ V　⇒　新 Label 扣掉 I', 2.0, 1.6, 9.3, 1.0, { fontSize: 30 });
  items(s, ['V ＝ Label 已經過、且在 θ 中的節點',
    '受限較少的舊 Label 能延伸的路不比新的少；V 互不包含時兩個都保留',
    '扣除後保留端點：[1, 10] − [3, 5] → [1, 3] ∪ [5, 10]（端點重複無害）',
    '依據：elementary SPPRC 的子集支配（Irnich & Desaulniers 2005）'], { y: 3.0, gap: 0.8, fs: 23 });
  bottom(s, '只扣掉受限節點集合被舊紀錄包含（V′ ⊆ V）的部分');
}

// ======================= 三、Buffer 判定 =======================
section('三、Buffer 判定', '依占用對出發時間是否單調分類', '第三部分是 Buffer 判定，依這一包的占用對出發時間 s 是否單調來分類。');

// 12. 分類
{
  const s = slide('Buffer 判定的分類',
    '分三類。第一類：來源，以及前一跳受 hi₁ 限制的中繼，這時收的時間固定，越早送出每一刻占用越小，可行集合有單一上界 s_max。第二類：前一跳不受限制的中繼，收和送一起隨 s 平移，占用是固定形狀的三角形在時間軸上平移，沒有單調性，可行集合可能是好幾段，要扣掉不可行區間。第三類：hot spot，Buffer 無上限，不判定。σ 是前一跳開始被 hi₁ 卡住的切換點。');
  tbl(s, [['類別', '節點與情況', '性質', '可行集合'],
    ['單調', '來源；中繼且 s > σ（前一跳受 hi_1 限制）', '越早送出，占用逐點越小', 'D ∩ (−∞, s_max]'],
    ['非單調', '中繼且 s ≤ σ（前一跳不受限）', '三角形平移', 'D − 不可行區間'],
    ['不判定', 'hot spot', 'Buffer 無上限', 'D']],
    { x: 0.6, y: 1.5, w: 12.1, colW: [1.6, 4.6, 3.2, 2.7], fs: 21 });
  fbox(s, 'σ ＝ hi_1 ＋ d_1 ＋ Δ　（前一跳開始被 hi_1 卡住的 s）', 1.5, 4.6, 10.3, 0.85, { fontSize: 24 });
  bottom(s, '共同原則：只檢查轉折點（引理 5.2）');
}

// 13. 單調：單一上界
{
  const s = slide('單調情況：單一上界 s_max',
    '來源與前一跳受限的中繼。收的部分固定，把背景加上已收記成 P(t)。條件是 P 減掉已送不超過 M。在 P 的每個轉折點 x，超過 M 的部分必須在 x 之前送完，送出速率是 r，所以出發時間不能晚於 x 減掉超量除以 r。另外 P 第一次超過 M 的時刻 z₁ 之後才出發也不行，因為那一刻還沒送出任何東西。兩者取最小就是 s_max。來源的 P 是背景加上整包 S。');
  fbox(s, 's_max ＝ min( min_{x: P̂(x) > M} ( x − (P̂(x) − M) / r ),　z_1 )', 0.9, 1.5, 11.5, 1.0, { fontSize: 28 });
  fbox(s, 'z_1 ＝ inf{ t : P(t) > M }（空集合時 ＋∞）　P̂(x) ＝ max(P(x⁻), P(x⁺))', 0.9, 2.65, 11.5, 0.8, { fontSize: 22 });
  tbl(s, [['節點', 'P(t)', 'r'],
    ['來源', 'O(t) ＋ S（t ≥ g）', 'r_1'],
    ['中繼（s > σ）', 'O(t) ＋ S·ramp(t; H_K, E_K)', 'r_2']],
    { x: 1.5, y: 3.7, w: 10.3, colW: [2.8, 5.5, 2.0], fs: 22 });
  T(s, 'H_K ＝ hi_1 ＋ d_1、E_K ＝ H_K ＋ τ_1：前一跳最晚出發時，中繼開始收、收完', { x: 1.5, y: 5.75, w: 10.3, h: 0.45, fontSize: 18, color: GREY });
  bottom(s, '可行集合 ＝ D ∩ (−∞, s_max]（定理 5.6）');
}

// 14. 非單調：三角形
{
  const s = slide('非單調情況：占用是平移的三角形',
    '前一跳不受限時，中繼開始收、收完、開始送、送完四個時刻一起隨 s 平移，所以這一包的占用是固定形狀 q(u) 在時間軸上平移，u 是相對於 s 的時間。q 是先升後降的三角形，高度 Q_max 由前後兩跳速率比決定；等速時收多少送多少，高度為 0，全部可行。背景高於 M − Q_max 的時段叫危險時段 Z，只有 Z 附近才可能超過 M。');
  // 左：三角形
  const ax = 0.9, ay = 4.9, aw = 5.2, ah = 2.6;
  line(s, ax, ay, ax + aw, ay, { color: INK, width: 1.25 });
  line(s, ax, ay, ax, ay - ah - 0.2, { color: INK, width: 1.25 });
  const X = u => ax + 0.6 + u * 3.8, Y = v => ay - v * ah;
  line(s, X(0), Y(0), X(0.4), Y(0.85), { color: BLUE, width: 3 });
  line(s, X(0.4), Y(0.85), X(1), Y(0), { color: BLUE, width: 3 });
  line(s, ax, Y(0.85), X(0.4), Y(0.85), { color: GREY, width: 1, dashType: 'dash' });
  T(s, 'Q_max', { x: ax - 0.95, y: Y(0.85) - 0.2, w: 0.9, h: 0.4, fontSize: 18, align: 'right' });
  T(s, 'u_l', { x: X(0) - 0.3, y: ay + 0.05, w: 0.6, h: 0.4, fontSize: 18, align: 'center' });
  T(s, 'u_p', { x: X(0.4) - 0.3, y: ay + 0.05, w: 0.6, h: 0.4, fontSize: 18, align: 'center' });
  T(s, 'u_r', { x: X(1) - 0.3, y: ay + 0.05, w: 0.6, h: 0.4, fontSize: 18, align: 'center' });
  T(s, 'q(u)：這一包在中繼的占用', { x: ax, y: 1.45, w: 5.5, h: 0.45, fontSize: 20, bold: true });
  // 右：背景與 Z
  const bx = 7.0, by = 4.9, bw = 5.6, bh = 2.6;
  line(s, bx, by, bx + bw, by, { color: INK, width: 1.25 });
  line(s, bx, by, bx, by - bh - 0.2, { color: INK, width: 1.25 });
  const BX = u => bx + u * bw, BY = v => by - v * bh;
  s.addShape(pres.shapes.RECTANGLE, { x: BX(0.38), y: BY(1), w: BX(0.62) - BX(0.38), h: bh, fill: { color: PINK }, line: { color: PINK } });
  const pts = [[0, 0.2], [0.25, 0.45], [0.5, 0.85], [0.75, 0.4], [1, 0.3]];
  pts.slice(1).forEach((p, i) => line(s, BX(pts[i][0]), BY(pts[i][1]), BX(p[0]), BY(p[1]), { color: INK, width: 2.5 }));
  line(s, bx, BY(1), bx + bw, BY(1), { color: RED, width: 1.5 });
  line(s, bx, BY(0.65), bx + bw, BY(0.65), { color: RED, width: 1.25, dashType: 'dash' });
  T(s, 'M', { x: bx - 0.5, y: BY(1) - 0.2, w: 0.45, h: 0.4, fontSize: 18, align: 'right', color: RED });
  T(s, 'M − Q_max', { x: bx - 1.45, y: BY(0.65) - 0.2, w: 1.4, h: 0.4, fontSize: 18, align: 'right', color: RED });
  T(s, 'Z', { x: BX(0.5) - 0.3, y: by + 0.05, w: 0.6, h: 0.4, fontSize: 20, bold: true, align: 'center', color: RED });
  T(s, 'O(t)：背景占用', { x: bx, y: 1.45, w: 5.5, h: 0.45, fontSize: 20, bold: true });
  fbox(s, 'Q_max ＝ S(1 − min(r_1, r_2) / max(r_1, r_2))　　Z ＝ { t : O(t) > M − Q_max }', 0.6, 5.45, 12.1, 0.8, { fontSize: 23 });
  T(s, 'r_1 ＝ r_2 時 Q_max ＝ 0：收多少送多少，這一支全部可行', { x: 0.6, y: 6.4, w: 12.1, h: 0.5, fontSize: 22, bold: true, color: BLUE });
}

// 15. 不可行區間
{
  const s = slide('不可行區間：只有兩個來源',
    '不可行的 s 只有兩個來源。第一，背景轉折點 x 落在危險時段：剩餘空間 θ_x 等於 M 減背景，三角形高於 θ_x 的部分是一個開區間 (u_L, u_R)，換回出發時間就是 x − u_R 到 x − u_L。第二，三角形的最高點落在 Z：把 Z 整段往前移 u_p。兩者聯集就是全部不可行的 s，定理 5.5。扣掉的都是開區間，剛好等於 M 的出發時間保留。');
  box(s, '① 背景轉折點 x（Ô(x) > M − Q_max；僅 Q_max > 0 時）', 0.6, 1.5, 12.1, 0.7, { fontSize: 24, bold: true, align: 'left', margin: 10, line: { color: BLUE, width: 1.5 } });
  T(s, 'θ_x ＝ M − Ô(x)\nu_L ＝ u_l ＋ (θ_x / Q_max)(u_p − u_l)，　u_R ＝ u_r − (θ_x / Q_max)(u_r − u_p)', { x: 0.9, y: 2.25, w: 11.8, h: 0.95, fontSize: 22 });
  T(s, '→ 不可行 s ∈ (x − u_R, x − u_L)', { x: 0.9, y: 3.2, w: 11.8, h: 0.5, fontSize: 24, bold: true });
  box(s, '② 三角形最高點落在 Z', 0.6, 4.0, 12.1, 0.7, { fontSize: 24, bold: true, align: 'left', margin: 10, line: { color: BLUE, width: 1.5 } });
  T(s, '→ 不可行 s ∈ (z_lo − u_p, z_hi − u_p)，對 Z 的每一段 (z_lo, z_hi)', { x: 0.9, y: 4.8, w: 11.8, h: 0.55, fontSize: 24, bold: true });
  bottom(s, '可行 ＝ (D ∩ {s ≤ σ}) − ①② 　∪　D ∩ {σ < s ≤ s_max}');
}

// ======================= 四、DSSR 與性質 =======================
section('四、DSSR 與性質', '終止性、正確性、計算量', '第四部分是外層 DSSR 和演算法的性質。');

// 16. DSSR
{
  const s = slide('外層：標準 DSSR',
    '不重複經過節點用 DSSR 處理。θ 從空集合開始，搜尋時只禁止重複經過 θ 裡的節點，其他節點暫時允許，這是原問題的放寬，所以找到的送達時間不會比原問題晚。找到的路徑若沒有重複節點，它在原問題也可行，就是原問題的最早送達。否則把重複的節點加入 θ 重搜。放寬的內容要寫清楚：θ 以外的節點可以重訪，重訪時不計這一包先前在該節點的占用，同一條 contact 也可以和自己的傳輸時段重疊。這些都只是拿掉限制，原問題的可行解全部保留。每一輪重新建立佇列與去重紀錄。重複的節點一定不在 θ 裡，所以 θ 至多增加 |N| 次，SEARCH 至多呼叫 |N| ＋ 1 次。');
  items(s, ['① θ ← ∅；只禁止重複經過 θ 中的節點（原問題的放寬）',
    '　放寬：重訪時不計自己先前的占用，同一 contact 可與自己的時段重疊',
    '② 搜尋到目的地 → 回推 → 檢查路徑是否重複經過節點',
    '③ 無重複 → 即原問題的最早送達；有重複 → θ ← θ ∪ 重複節點，重搜',
    '④ 每輪重新建立佇列與去重紀錄',
    '⑤ θ 至多增加 |N| 次 → SEARCH 至多 |N| ＋ 1 次'], { y: 1.45, gap: 0.8, fs: 23 });
  bottom(s, '依據：Righini & Salani (2008)，Networks 51(3)');
}

// 17. 終止性
{
  const s = slide('終止性：d ≥ d_min > 0',
    'SEARCH 至多呼叫 |N| ＋ 1 次，接著要說每一輪的搜尋有限。命題 5.7：子 Label 的排序值至少比父 Label 多下一跳的傳播延遲。在假設 d ≥ d_min > 0 下，每延伸一跳排序值至少加 d_min。排序值又不能超過期限 T，所以路徑深度至多 (T − g)/d_min，每次延伸只產生有限個區間，因此每一輪有限。這就是 SPPRC 的標準前提：資源沿每條弧嚴格遞增。d = 0 時這個前提不成立，我們有一個零延遲、等速迴圈的反例會讓放寬搜尋不終止；但真實太空鏈路傳播延遲一定大於 0，所以採用這個假設。上週的方案 C 保留在程式裡當選項，論文中列為 d = 0 時的延伸。');
  fbox(s, "key' ≥ key ＋ d_2 ≥ key ＋ d_min　（命題 5.7）", 2.0, 1.45, 9.3, 0.85, { fontSize: 28 });
  fbox(s, 'key ≤ T　⇒　路徑深度 ≤ (T − g) / d_min', 2.0, 2.5, 9.3, 0.85, { fontSize: 28 });
  items(s, ['每次延伸只產生有限個區間 → 每一輪有限；SEARCH 至多 |N| ＋ 1 次',
    'SPPRC 標準前提：資源沿弧嚴格遞增（Irnich & Desaulniers 2005）',
    '（d ＝ 0 且前後等速的迴圈可能不終止：已有反例；方案 C 保留為選項）'], { y: 3.65, gap: 0.8, fs: 23 });
  bottom(s, '真實鏈路 d > 0 → 採標準 DSSR，不需額外中斷規則');
}

// 18. 正確性總表
{
  const s = slide('正確性：已證與待審閱',
    '各性質的狀態。前一跳取最晚、因果條件、只檢查轉折點、背景合法性逐包保持、排序值不減、輸出可行，都已證明。不可行區間法和單一上界已證，請老師審閱。最早送達的正式證明稿已寫好，用 Label 前綴歸納和去重替代論證，請老師審閱。終止性改成 d ≥ d_min 的標準論證。');
  tbl(s, [['編號', '性質', '狀態'],
    ['5.1', '背景合法性逐包保持', '已證'],
    ['5.2', '只需檢查轉折點', '已證'],
    ['5.3', '邊收邊送因果條件 ⇔ s_{i+1} ≥ h_i ＋ Δ', '已證'],
    ['5.4', '前一跳取最晚出發', '已證'],
    ['5.5、5.6', '不可行區間法、單一上界', '證明完成，待審閱'],
    ['5.7、5.8', '排序值不減、輸出排程可行', '已證'],
    ['5.9', '找到的是最早送達（含去重、DSSR）', '證明稿 v1.1，待審閱'],
    ['終止', 'd ≥ d_min > 0：每輪有限、至多 |N|＋1 輪', '證明完成，待審閱']],
    { x: 0.6, y: 1.4, w: 12.1, colW: [1.6, 6.8, 3.7], fs: 21, alignCol: ['center', 'left', 'center'] });
  T(s, '實作另以獨立程式檢查每一份排程；小型拓樸與時間格點 oracle 比對（只驗證格點上的結果）', { x: 0.6, y: 6.8, w: 12.1, h: 0.45, fontSize: 18, color: GREY });
}

// 19. 虛擬碼
{
  const s = slide('虛擬碼',
    '虛擬碼。PLAN 是外層 DSSR，SEARCH 是區間 Label 搜尋，INSERT 做去重並放入佇列。和上週版本的差別：SEARCH 取出 Label 時不再檢查重複，重複只在 PLAN 回推後檢查。');
  const code = [
    'PLAN(bundle):',
    '  θ ← ∅',
    '  loop:',
    '    L ← SEARCH(θ);  若 L ＝ 無：拒絕',
    '    sch ← BACKTRACK(L);  R ← sch 中重複的節點',
    '    若 R ＝ ∅：若 VERIFY(sch) 通過則 COMMIT(sch)，否則不寫入並保存案例；回傳',
    '    θ ← θ ∪ R',
    '',
    'SEARCH(θ):',
    '  對 src 出發的每條 c：INSERT(c, SOURCE(c, CAND(c, g)), 無)',
    '  while Q 非空:',
    '    L_1 ← 取出 key 最小者;  若 v_{c1} 是目的地：回傳 L_1',
    '    對 v_{c1} 出發、v_{c2} ∉ (已經過 ∩ θ) 的每條 c_2:',
    '      parts ← RELAY(CAND(c_2, lo_1＋d_1＋Δ), L_1, c_2)',
    '      INSERT(c_2, parts, L_1)',
    '  回傳 無'];
  T(s, code.join('\n'), { x: 0.8, y: 1.35, w: 11.8, h: 5.6, fontSize: 19, fontFace: F, valign: 'top',
    fill: { color: LIGHT }, margin: 12, line: { color: EDGE, width: 1 } });
}

// 20. 計算量
{
  const s = slide('計算量',
    'm 是判定時相關時間窗內的背景頂點數。候選區間和已預約時段數成正比。不可行區間法每個頂點至多一個區間，加上排序合併，是 m log m。單一上界掃過視窗一次。寫入背景每包每個節點至多新增 4 個頂點，所以背景頂點數隨已排定的包數線性成長，後面的包判定成本較高。搜尋的狀態數：去重以受限節點子集為單位，受限集合至多 2 的 |θ| 次方種，最壞情況指數成長；這裡不主張問題本身的複雜度類別。DSSR 讓 θ 只包含真的重複經過的節點，以降低實際狀態數。實際成本會在實驗中以 Label 數和 DSSR 輪數呈現。');
  tbl(s, [['步驟', '計算量'],
    ['候選區間', 'O(|F_c|)'],
    ['中繼 s ≤ σ：不可行區間法', 'O(m log m)'],
    ['來源；中繼 s > σ：單一上界', 'O(log m ＋ m)'],
    ['去重', '與該 contact 既有紀錄逐筆比較（子集檢查＋區間差集）'],
    ['佇列', '每個 Label 一次 O(log |Q|)'],
    ['寫入背景', 'O(m)，每包每節點至多新增 4 個頂點']],
    { x: 1.2, y: 1.35, w: 10.9, colW: [4.6, 6.3], fs: 21 });
  items(s, ['受限節點集合至多 2^{|θ|} 種 → 最壞情況狀態數指數成長；SEARCH 至多 |N|＋1 次',
    '實驗中以 Label 數、DSSR 輪數呈現實際成本'], { y: 5.75, gap: 0.6, fs: 21 });
}

// ======================= 五、實驗規劃 =======================
section('五、實驗規劃', '情境、比較對象、指標、待確認事項', '最後一部分是實驗規劃，請老師給意見。');

// 21. 情境
{
  const s = slide('實驗情境：cross-linked Ring Road',
    '沿用黃文龍學長的情境：公開的 Walker Ring Road contact plan，Fraire 等 ICC 2017。47 個節點：6 個 hot spot、25 個 cold spot、16 顆衛星，3,172 條 contact，一天 86,400 秒。速率、Buffer 用學長論文的參數。需求：來源是 cold spot 或衛星，大小 300 到 3,000 KB 均勻，產生時間 0 到 38,350 秒均勻。要改的一項是傳播延遲：原檔的距離欄位全是 0，正式實驗要換成真實值，才符合 d > 0 的假設。怎麼算請老師給意見，下一頁列出選項。');
  tbl(s, [['項目', '設定'],
    ['拓樸', '47 節點（6 hot spot、25 cold spot、16 衛星），3,172 contacts'],
    ['時間範圍／期限', '86,400 秒（一天）；每包期限 T ＝ 86,400 秒'],
    ['速率／Buffer', '0.1 MB/s（全部等速）／ 30 MB（學長論文參數）'],
    ['需求', '來源 cold spot 或衛星；大小 300–3,000 KB；產生 0–38,350 秒'],
    ['負載', '50、100、175、300 包，各 10 組亂數'],
    ['傳播延遲', '原檔為 0 → 改用真實值（待定）']],
    { x: 0.6, y: 1.4, w: 12.1, colW: [2.6, 9.5], fs: 22, alignCol: ['center', 'left'] });
  bottom(s, '傳播延遲改為真實值，才符合終止性的假設 d ≥ d_min > 0');
}

// 21b. 實驗設計
{
  const s = slide('實驗設計：每組實驗要回答的問題',
    'Ring Road 全部等速，前後兩跳速率相同時三角形高度為 0，不可行區間法在這組實驗裡用不到，只有單一上界那一支有作用。所以要另外加速率不同的情境，才能驗證不可行區間法：隨機拓樸已經有速率 1、2、5 三種；Ring Road 也加一組異質速率的變體，例如衛星間與衛星對地面用不同速率。另外 SR-CGR 和本方法差了好幾項設計，比較結果分不出差距來自哪一項，所以加一組只改一項的版本：本方法只記最早出發時間，用來看區間 Label 的作用，這一組需要另外實作。');
  tbl(s, [['實驗', '要回答的問題', '狀態'],
    ['小型拓樸對照 oracle、反例回歸', '結果正確嗎？', '已建立，正式前重跑'],
    ['Ring Road 原設定（等速）', '和學長情境比，表現如何？', '可執行'],
    ['異質速率：隨機拓樸（1、2、5）、Ring Road 變體', '不可行區間法實際有作用嗎？', '隨機拓樸可執行；變體待設定'],
    ['Buffer 容量、負載', 'Buffer 多緊時差距變大？', '可執行'],
    ['邊收邊送 vs 收完才送', '邊收邊送帶來多少差距？', '可執行'],
    ['本方法只記最早出發', '區間 Label 的作用多大？', '待實作'],
    ['不同傳播延遲', '延遲對搜尋成本的影響？', '可執行']],
    { x: 0.5, y: 1.35, w: 12.3, colW: [5.0, 4.4, 2.9], fs: 19, alignCol: ['left', 'left', 'center'] });
  bottom(s, 'Ring Road 全部等速 → Q_max ＝ 0 → 必須加異質速率情境', { y: 6.5, h: 0.5, fontSize: 22 });
}

// 22. 比較對象
{
  const s = slide('比較對象',
    '比較對象。本方法分邊收邊送和收完才送兩種，看邊收邊送帶來多少差距。SR-CGR 是來源一次算完整路徑、每跳盡早送、選路不看 Buffer 的簡化版，k = 1 和 k = 10 都已實作。FEAP-CB 是文獻上最接近的方法：逐包、有 contact 預約和中繼 Buffer，但收完才送；目前還沒實作，要不要納入請老師決定。');
  tbl(s, [['方法', '說明', '狀態'],
    ['本方法（邊收邊送）', '本提案', '已實作'],
    ['本方法（收完才送）', '同架構，store-and-forward', '已實作'],
    ['SR-CGR（k＝1、10）', '來源算完整路徑，選路不看 Buffer', '已實作'],
    ['FEAP-CB', 'Alhajj & Corlay：逐包＋預約＋中繼 Buffer（來源、目的地不檢查），收完才送', '待實作（請老師決定）']],
    { x: 0.6, y: 1.4, w: 12.1, colW: [3.4, 6.1, 2.6], fs: 21, alignCol: ['left', 'left', 'center'] });
  items(s, ['邊收邊送 vs 收完才送 → 邊收邊送帶來的差距', '本方法 vs SR-CGR → 選路時考慮 Buffer 與預約帶來的差距'], { y: 5.3, gap: 0.75, fs: 22 });
}

// 23. 指標
{
  const s = slide('評估指標',
    '指標分兩類。網路效能：排程接受率（規劃階段排定成功的比例，不是實際傳送模擬）、平均送達延遲、Buffer 使用峰值。計算成本：每包的計算時間、Label 數、DSSR 輪數。每組結果都用獨立程式重新驗證排程的全部限制式。');
  tbl(s, [['類別', '指標', '說明'],
    ['網路效能', '排程接受率', '排定成功的包數 ／ 總包數'],
    ['', '平均送達延遲', '送達時間 − 產生時間'],
    ['', 'Buffer 使用峰值', '各節點占用的最大值'],
    ['計算成本', '每包計算時間', '含 DSSR 重搜'],
    ['', 'Label 數、DSSR 輪數', '反映搜尋規模']],
    { x: 0.8, y: 1.4, w: 11.7, colW: [2.4, 3.8, 5.5], fs: 22, alignCol: ['center', 'left', 'left'] });
  bottom(s, '每組排程以獨立程式重新驗證全部限制式');
}

// 24. 待確認
{
  const s = slide('實驗前請老師確認',
    '開始正式實驗前，想請老師確認五件事。一，傳播延遲怎麼設：依衛星與地面站的距離逐條計算，或取一個固定值，例如通訊距離上限 1,000 公里對應約 3.3 毫秒。二，FEAP-CB 要不要實作當比較對象。三，被拒絕的包目前視為沒有產生，不占來源 Buffer，是否合理。四，同樣最早送達的多條路徑，目前依放入佇列的先後選，是否需要第二目標。五，請審閱定理 5.5、5.6 和命題 5.9 的證明。');
  items(s, ['① 傳播延遲：依距離逐條計算，或取固定值（1,000 km ≈ 3.3 ms）？',
    '② FEAP-CB 是否實作為比較對象？',
    '③ 被拒絕的包：目前不寫入、不占來源 Buffer，是否合理？',
    '④ 同樣最早送達時的取捨：維持佇列順序，或加第二目標？',
    '⑤ 審閱定理 5.5、5.6 與命題 5.9 的證明稿'], { y: 1.5, gap: 0.95, fs: 24 });
}

pres.writeFile({ fileName: '/home/claude/algo/演算法提案_v1.1.pptx' }).then(f => console.log('wrote', f));
