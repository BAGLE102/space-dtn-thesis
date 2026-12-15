const L = require('./lib');
const { pres, C, T, page, section, box, rbox, fbox, line, arrow, rect, tbl, items } = L;

section('第二部分', '整體流程', '大迴圈套小迴圈', '第二部分看整體流程。');

// 2-1 大迴圈
{
  const s = page('每一包的流程：大迴圈', '找到最早送達 → 檢查有沒有繞回 → 有就把那個節點列入禁止名單，重找',
    '每一包的處理是一個大迴圈。禁止名單 θ 一開始是空的。先用 Label 搜尋找出最早送達，回推出每一跳的出發時間，再檢查路徑有沒有重複經過節點。沒有，就用獨立程式驗證全部限制式，通過才寫入背景，換下一包。有，就把重複的節點加入 θ，重新搜尋。搜尋失敗代表沒有可行排程，拒絕這一包。這個大迴圈就是第五部分的 DSSR；藍框裡的 Label 搜尋本身是另一個小迴圈，下一頁展開。');
  const Y = 2.3, H = 1.1;
  rbox(s, '下一包\nθ ← ∅', 0.4, Y, 1.9, H);
  box(s, 'Label 搜尋\n（小迴圈）', 2.8, Y, 2.3, H, { line: { color: C.BLUE, width: 2.5 }, bold: true });
  box(s, '回推\n出發時間', 5.6, Y, 2.0, H);
  s.addText('有繞回？', { shape: pres.shapes.DIAMOND, x: 8.1, y: Y - 0.4, w: 2.0, h: 1.9, fontFace: L.F, fontSize: 20,
    align: 'center', valign: 'middle', line: { color: C.LINE, width: 1 }, fill: { color: 'FFFFFF' } });
  box(s, '驗證\n寫入背景', 10.7, Y, 2.1, H);
  arrow(s, 2.3, Y + H / 2, 2.8, Y + H / 2); arrow(s, 5.1, Y + H / 2, 5.6, Y + H / 2); arrow(s, 7.6, Y + H / 2, 8.1, Y + H / 2); arrow(s, 10.1, Y + H / 2, 10.7, Y + H / 2);
  T(s, '沒有', { x: 10.1, y: Y + 0.05, w: 0.7, h: 0.4, fontSize: 18 });
  line(s, 9.1, Y + 1.5, 9.1, 4.75, { color: C.INK, width: 1.5 });
  T(s, '有', { x: 9.2, y: Y + 1.6, w: 0.5, h: 0.4, fontSize: 18 });
  box(s, 'θ ← θ ∪ 重複的節點', 4.9, 4.4, 3.9, 0.7, { fill: { color: C.BLUE3 } });
  arrow(s, 9.1, 4.75, 8.8, 4.75); line(s, 4.9, 4.75, 3.95, 4.75, { color: C.INK, width: 1.5 }); arrow(s, 3.95, 4.75, 3.95, Y + H);
  T(s, '大迴圈（DSSR）', { x: 5.4, y: 5.15, w: 3, h: 0.4, fontSize: 20, bold: true, color: C.BLUE, align: 'center' });
  T(s, '搜尋失敗（佇列空了）→ 拒絕這一包；驗證失敗 → 不寫入並保存案例', { x: 0.8, y: 5.9, w: 11.7, h: 0.4, fontSize: 20, color: C.GREY });
  T(s, '通常第一圈就沒有繞回，大迴圈只走一次', { x: 0.8, y: 6.4, w: 11.7, h: 0.4, fontSize: 20, color: C.GREY });
}

// 2-2 小迴圈
{
  const s = page('Label 搜尋：小迴圈', '每次從佇列取出「最早送達」的 Label，往下一跳延伸，直到取到目的地',
    '小迴圈就是 Label 搜尋。佇列裡放著還沒處理的 Label，依排序值由小到大取出；排序值是從這條 contact 最早出發時，下一個節點收完的時間。取出的 Label 若已經到 hot spot，它就是最早送達，結束。否則往下一跳的每條 contact 延伸，經過三道篩選後產生新的 Label，放回佇列。佇列空了還沒到目的地，就是沒有可行排程。三道篩選在第三、四部分展開。');
  const cx = 1.2;
  box(s, '從佇列取出\n排序值最小的 Label', cx, 2.0, 3.2, 1.1, { line: { color: C.BLUE, width: 2 } });
  s.addText('到 hot spot\n了嗎？', { shape: pres.shapes.DIAMOND, x: cx + 4.0, y: 1.75, w: 2.4, h: 1.6, fontFace: L.F, fontSize: 18,
    align: 'center', valign: 'middle', line: { color: C.LINE, width: 1 }, fill: { color: 'FFFFFF' } });
  rbox(s, '結束：這就是\n最早送達', cx + 7.3, 2.0, 2.6, 1.1, { fill: { color: C.GREEN2 } });
  arrow(s, cx + 3.2, 2.55, cx + 4.0, 2.55); arrow(s, cx + 6.4, 2.55, cx + 7.3, 2.55);
  T(s, '到了', { x: cx + 6.5, y: 2.1, w: 0.8, h: 0.4, fontSize: 18 });
  arrow(s, cx + 5.2, 3.35, cx + 5.2, 3.9); T(s, '還沒', { x: cx + 5.3, y: 3.35, w: 0.8, h: 0.4, fontSize: 18 });
  box(s, '往下一跳延伸：①時間 → ②Buffer → ③去重', cx + 2.0, 3.9, 6.4, 0.9, { fill: { color: C.BLUE3 } });
  box(s, '新的 Label 放回佇列', cx + 2.0, 5.2, 6.4, 0.7);
  arrow(s, cx + 5.2, 4.8, cx + 5.2, 5.2);
  line(s, cx + 2.0, 5.55, cx + 1.6, 5.55, { color: C.INK, width: 1.5 }); arrow(s, cx + 1.6, 5.55, cx + 1.6, 3.1);
  T(s, '小迴圈', { x: cx - 0.2, y: 4.2, w: 1.6, h: 0.4, fontSize: 20, bold: true, color: C.BLUE, align: 'center' });
  T(s, '佇列空了還沒到 → 搜尋失敗', { x: cx + 7.3, y: 3.4, w: 3.8, h: 0.4, fontSize: 18, color: C.GREY });
  fbox(s, '排序值 key ＝ lo ＋ τ_c ＋ d_c（從最早出發時間出發，下一個節點收完的時間）', { y: 6.15, h: 0.8, fontSize: 22 });
}

// 2-3 虛擬碼
{
  const s = page('虛擬碼', '大迴圈 PLAN 套著小迴圈 SEARCH',
    'PLAN 是大迴圈，SEARCH 是小迴圈，INSERT 做去重並放入佇列。SOURCE、RELAY 是 Buffer 判定，CAND 是候選區間。θ 在 SEARCH 裡用到兩處：延伸時跳過 θ 中已經過的節點，去重時記錄已經過且在 θ 中的節點。');
  const code = [
    'PLAN(bundle):                                   ← 大迴圈（DSSR）',
    '  θ ← ∅',
    '  loop:',
    '    L ← SEARCH(θ);  若 L ＝ 無：拒絕',
    '    sch ← BACKTRACK(L);  R ← sch 中重複的節點',
    '    若 R ＝ ∅：VERIFY 通過才 COMMIT；回傳 sch',
    '    θ ← θ ∪ R',
    '',
    'SEARCH(θ):                                      ← 小迴圈（Label 搜尋）',
    '  對 src 出發的每條 c：INSERT(c, SOURCE(c, CAND(c, g)), 無)',
    '  while 佇列非空:',
    '    L_1 ← 取出 key 最小者;  若 v_{c1} ∈ H：回傳 L_1',
    '    對 v_{c1} 出發、v_{c2} ∉ (已經過 ∩ θ) 的每條 c_2:',
    '      parts ← RELAY(CAND(c_2, lo_1＋d_1＋Δ), L_1, c_2)',
    '      INSERT(c_2, parts, L_1)                     ← 去重後放入佇列',
    '  回傳 無'];
  T(s, code.join('\n'), { x: 0.8, y: 1.8, w: 11.8, h: 5.1, fontSize: 19, valign: 'top', fill: { color: C.LIGHT }, margin: 12, line: { color: C.EDGE, width: 1 } });
}
