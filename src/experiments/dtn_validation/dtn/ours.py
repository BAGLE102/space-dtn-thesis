"""本方法：區間 Label。對應文件 Algorithm 2~6。

P.ct=False：store-and-forward（收完才送）；P.ct=True：cut-through（邊收邊送，送不能比收快）。

2026-12-15：
- Buffer 判定換成新方法（dtn/infeasible.py）：來源與前一跳受限的中繼用單一上界 s_max，
  前一跳不受限的中繼用不可行區間法；store-and-forward 與目的地仍用切點法。
  切點法保留為 source_filter_cut、buffer_filter_cut，供驗證對照。
- 方案 C／C2 保留為選項（REPEAT_RULE）。預設採舊版 DSSR（"OLD"），終止性依假設 d ≥ d_min > 0：
  每跳排序值至少增加 d_min（SPPRC 資源嚴格遞增前提，Irnich & Desaulniers 2005）。
  d = 0 的反例見 counterexamples/zero_delay_loop.py，需改用 "C"。
"""
import heapq
from collections import namedtuple
from fractions import Fraction as Fr
from .model import Curve, is_dst, lag, out_index, ramp
from .validate import destination_ok, relay_ok, source_ok
from . import infeasible

Label = namedtuple("Label", "c lo hi pred")
Repeat = namedtuple("Repeat", "nodes")       # 方案 C：取出的 Label 重複經過這些節點
# 重複經過節點時的處理：
#   "OLD"（預設，2026-12-15 使用者決定）＝標準 DSSR，抵達目的地後才檢查重複；
#        終止性依模型假設「所有 contact 傳播延遲 d ≥ d_min > 0」。
#   "C"＝取出就中斷重搜；"C2"＝只在重複段全為零權重弧時中斷（d=0 的情境才需要）。
REPEAT_RULE = "OLD"


def subtract_open(parts, x, y):
    """閉區間集合移除開區間 (x, y)。"""
    out = []
    for a, b in parts:
        if y <= a or x >= b:
            out.append((a, b))
            continue
        if a <= x:
            out.append((a, x))
        if y <= b:
            out.append((y, b))
    return out


def minus(parts, done):
    """閉區間集合移除已到過的部分，done 已排序且不重疊。"""
    out = []
    for a, b in parts:
        cur, closed = a, False
        for x, y in done:
            if y < cur:
                continue
            if x > b:
                break
            if x > cur:
                out.append((cur, x))
            cur, closed = max(cur, y), True
            if cur >= b:
                break
        if cur < b or (cur == b and not closed):
            out.append((cur, b))
    return out


def merge(parts):
    out = []
    for a, b in sorted(parts):
        if out and a <= out[-1][1]:
            out[-1] = (out[-1][0], max(out[-1][1], b))
        else:
            out.append((a, b))
    return out


def candidate_range(P, c, head):
    """Algorithm 3：contact 時段、期限、預約。"""
    d = P.S / c.r
    lo, hi = max(c.a, head), min(c.b - d, P.T - d - c.d)
    if lo > hi:
        return []
    parts = [(lo, hi)]
    for x, y in c.F:
        parts = subtract_open(parts, x - d, y)
    return parts


def lim(O, t, side):
    """段端點的內側極限。

    檢查時刻 t 隨 s 往後移動時：左端 p 取 s → p⁺，t 從右邊靠近，用右極限；
    右端 q 取 s → q⁻，t 從左邊靠近，用左極限。side = 1 表示左端，−1 表示右端。
    """
    return O.right(t) if side > 0 else O.left(t)


def solve_region(P, lo, hi, bps, feas, vals):
    """在 [lo, hi] 找出全部可行時間。

    bps 切開後，每一小段內 vals 的每個值都是線性的，可直接解不等式。
    """
    pts = sorted({lo, hi} | {b for b in bps if lo < b < hi})
    res = [(p, p) for p in pts if feas(p)]
    for p, q in zip(pts, pts[1:]):
        # m 只用來決定「哪些舊變化點落在停留期間」。切點已含停留期間兩端碰到變化點的時間，
        # 段內任一點看到的集合都相同，取中點只是方便，換成段內其他點結果不變。
        m = (p + q) / 2
        L, H, ok = p, q, True
        for va, vb in zip(vals(p, m, 1), vals(q, m, -1)):
            k = (vb - va) / (q - p)
            if k == 0:
                if va > P.M:
                    ok = False
                    break
            elif k > 0:
                H = min(H, p + (P.M - va) / k)
            else:
                L = max(L, p + (P.M - va) / k)
        if ok and L <= H:
            res.append((L, H))
    return merge(res)


def source_filter_cut(P, c, parts):
    """SourceBufferFilter（切點法，保留作驗證對照）：來源從 g 起持有整包，邊送邊釋放。"""
    if P.src in P.free:
        return parts
    O = P.O.get(P.src, Curve())
    d = P.S / c.r
    out = []
    for lo, hi in parts:
        if O.peak(P.g, hi + d) + P.S <= P.M:
            out.append((lo, hi))
            continue
        verts = O.between(P.g, hi + d)

        def vals(s, m, side):
            res = [O.right(P.g) + P.S, lim(O, s, side) + P.S]
            for x in O.between(P.g, m + d):
                res.append(O.top(x) + P.S - ramp(x, s, s + d, P.S))
            return res

        bps = [x for x in verts] + [x - d for x in verts]
        out += solve_region(P, lo, hi, bps, lambda s: source_ok(P, c, s), vals)
    return out


def destination_filter(P, c, parts):
    """DestinationFilter：目的地只收不送，整包收完時交付。"""
    if c.v in P.free:
        return parts
    O = P.O.get(c.v, Curve())
    if not O.ts:
        return parts if P.S <= P.M else []
    d = P.S / c.r
    out = []
    for lo, hi in parts:
        if O.peak(lo + c.d, hi + c.d + d) + P.S <= P.M:
            out.append((lo, hi))
            continue
        verts = O.between(lo + c.d, hi + c.d + d)

        def vals(s, m, side):
            h, A = s + c.d, s + c.d + d
            res = [lim(O, A, side) + P.S]
            for x in O.between(m + c.d, m + c.d + d):
                res.append(O.top(x) + ramp(x, h, A, P.S))
            return res

        bps = [x - c.d for x in verts] + [x - c.d - d for x in verts]
        out += solve_region(P, lo, hi, bps, lambda s: destination_ok(P, c, s), vals)
    return out


def buffer_filter_cut(P, parts, L1, c2):
    """Algorithm 4（切點法，保留作驗證對照）：中間節點 buffer。每個 s2 只測最晚的 s1*。

    s1* = min(L1.hi, s2 − dl − lag)；store-and-forward 時 lag = S/r1，
    cut-through 時 lag = max(0, S/r1 − S/r2)。
    """
    c1 = L1.c
    n = c1.v
    if n in P.free:                      # Buffer 無上限；時間條件已由 head 保證
        return merge(parts)
    O = P.O.get(n, Curve())
    d1, d2, dl = P.S / c1.r, P.S / c2.r, c1.d
    gap = lag(P, c1, c2)
    clamp = L1.hi + dl + gap
    out = []

    def star(s):
        u = s - dl - gap
        return None if u < L1.lo else min(L1.hi, u)

    def feas(s):
        k = star(s)
        return k is not None and relay_ok(P, c1, k, c2, s)

    for lo, hi in parts:
        if O.peak(L1.lo + dl, hi + d2) + P.S <= P.M:
            out.append((lo, hi))
            continue

        def vals(s, m, side):
            k = star(s)
            h, A, f = k + dl, k + dl + d1, s + d2
            own = lambda x: ramp(x, h, A, P.S) - ramp(x, s, f, P.S)
            hm = star(m) + dl
            moving = m - dl - gap < L1.hi          # 前一跳未卡住：A 隨 s 移動
            res = [(lim(O, A, side) if moving else O.top(A)) + own(A), lim(O, s, side) + own(s)]
            for x in O.between(hm, m + d2):
                res.append(O.top(x) + own(x))
            return res

        verts = O.between(L1.lo + dl, hi + d2)
        # 新包的轉折 h = s − gap、A = s − gap + d1、s、f = s + d2 碰到 O 的變化點 x
        # clamp 之後 h、A 固定；cut-through 時 s 越過固定的 A，own(A)、own(s) 會折彎
        bps = [clamp, L1.hi + dl + d1]
        for x in verts:
            bps += [x, x - d2, x + gap, x + gap - d1]
        out += solve_region(P, lo, hi, bps, feas, vals)
    return merge(out)


def source_filter(P, c, parts):
    """來源 Buffer 判定：單一上界 s_max（新方法）。

    新方法的推導以「背景合法」（O ≤ M）為前提；相關時間窗內背景超過 M 時（例如 11 月的人工背景測試），
    退回切點法，保持原行為。
    """
    if P.src in P.free or not parts:
        return parts
    O = P.O.get(P.src, Curve())
    if O.peak(P.g, max(hi for _, hi in parts) + P.S / c.r) > P.M:
        return source_filter_cut(P, c, parts)
    return infeasible.source_filter(P, c, parts)


def buffer_filter(P, parts, L1, c2):
    """中繼 Buffer 判定：cut-through 且相關時間窗內背景合法時用新方法；否則用切點法。"""
    if not P.ct or not parts or L1.c.v in P.free:
        return buffer_filter_cut(P, parts, L1, c2)
    O = P.O.get(L1.c.v, Curve())
    if O.peak(L1.lo + L1.c.d, max(hi for _, hi in parts) + P.S / c2.r) > P.M:
        return buffer_filter_cut(P, parts, L1, c2)
    return infeasible.relay_filter(P, parts, L1, c2)


def path_seq(P, L):
    """Label L 的節點序列（含來源，依路徑順序），用來檢查是否重複經過。"""
    seq = []
    while L is not None:
        seq.append(L.c.v)
        L = L.pred
    seq.append(P.src)
    return seq[::-1]


def path_chain(L):
    """Label L 的前驅鏈（第一跳在前）。"""
    ch = []
    while L is not None:
        ch.append(L)
        L = L.pred
    return ch[::-1]


def zero_weight_repeats(P, L):
    """方案 C2：重複經過的節點中，兩次造訪之間每條弧權重 w = d + lag 皆為 0 者。

    零權重迴圈才可能讓放寬搜尋無限延伸；含正權重弧的迴圈每繞一圈 lo 至少增加最小正權重。
    """
    ch = path_chain(L)
    nodes = [P.src] + [x.c.v for x in ch]          # nodes[k]：第 k 跳的終點（k = 0 為來源）
    last, out = {}, set()
    for k, n in enumerate(nodes):
        if n in last:
            i = last[n]
            # 第 i 次造訪到第 k 次造訪之間的弧：ch[m-1] → ch[m]，m = max(i, 1) .. k-1
            if all(ch[m - 1].c.d + lag(P, ch[m - 1].c, ch[m].c) == 0 for m in range(max(i, 1), k)):
                out.add(n)
        last[n] = k
    return out


def path_nodes(P, L):
    """Label L 這條路徑已經過的節點：來源，加上每一跳的終點。"""
    nodes = {P.src}
    while L is not None:
        nodes.add(L.c.v)
        L = L.pred
    return nodes


def search(P, theta=None):
    """Algorithm 2。回傳到目的地的 Label，找不到回傳 None；取出的 Label 重複經過節點時回傳 Repeat（方案 C）。

    theta：要求不重複經過的節點集合；None 代表全部節點（路徑完全不重複經過節點）。
    去重 reached 以（連線，已經過且屬於 theta 的節點）為單位：同一連線上，
    只有這組節點是新 Label 子集的舊 Label，才能扣掉新 Label 的區間
    （elementary SPPRC 的支配條件，Feillet et al. 2004）。
    """
    out = out_index(P.cs)
    Q, tick, reached = [], 0, {}

    def track(nodes):
        return frozenset(nodes if theta is None else nodes & theta)

    def insert(c, parts, pred):
        nonlocal tick
        seen = track(path_nodes(P, pred) | {c.v})
        book = reached.setdefault(c.id, {})
        done = merge([iv for vis, ivs in book.items() if vis <= seen for iv in ivs])
        new = merge(minus(parts, done))
        if not new:
            return
        book[seen] = merge(book.get(seen, []) + new)
        for a, b in new:
            tick += 1
            heapq.heappush(Q, (a + P.S / c.r + c.d, tick, Label(c, a, b, pred)))

    if P.S > P.M and P.src not in P.free:
        return None
    for c in out.get(P.src, []):
        parts = source_filter(P, c, candidate_range(P, c, P.g))
        if is_dst(P, c.v):
            parts = destination_filter(P, c, parts)
        insert(c, parts, None)
    while Q:
        _, _, L1 = heapq.heappop(Q)
        seq = path_seq(P, L1) if REPEAT_RULE != "OLD" else ()
        if REPEAT_RULE != "OLD" and len(seq) != len(set(seq)):    # 方案 C／C2
            if REPEAT_RULE == "C":
                return Repeat(frozenset(n for n in seq if seq.count(n) > 1))
            zero = zero_weight_repeats(P, L1)
            if zero:                     # 方案 C2：只在零權重迴圈中斷
                return Repeat(frozenset(zero))
        if is_dst(P, L1.c.v):
            return L1
        visited = track(path_nodes(P, L1))
        for c2 in out.get(L1.c.v, []):
            if c2.v in visited:          # 不重複經過 theta 中的節點
                continue
            head = L1.lo + L1.c.d + lag(P, L1.c, c2)
            parts = candidate_range(P, c2, head)
            if not parts:
                continue
            parts = buffer_filter(P, parts, L1, c2)
            if is_dst(P, c2.v):
                parts = destination_filter(P, c2, parts)
            insert(c2, parts, L1)
    return None


def backtrack(P, goal):
    """Algorithm 6：最後一跳取最早，往前每跳取不超過上限的最大值。"""
    L, s = goal, goal.lo
    sch = [(L.c, s)]
    while L.pred is not None:
        q = L.pred
        k = min(q.hi, s - q.c.d - lag(P, q.c, L.c))
        sch.insert(0, (q.c, k))
        L, s = q, k
    return sch


def plan(P):
    """路徑不重複經過節點（2026-11-23 使用者決定），以 decremental state space relaxation 求解
    （Righini & Salani 2008）：

    1. theta 從空集合開始：只對 theta 裡的節點禁止重複經過，其他節點暫時允許。
       允許重複經過時，重複經過的節點不計入自己先前的占用，所以這是原問題的放寬，
       找到的最早到達不會比原問題晚。
    2. 找到的路徑若沒有重複節點，它在原問題也可行，因此就是原問題的最早到達。
    3. 否則把重複的節點加入 theta 再搜尋。theta 最多加到全部節點，即完整的原問題。
    4. 方案 C（2026-12-15）：search 一取出重複經過節點的 Label 就中斷並回傳 Repeat，
       不等到目的地。每輪只延伸不重複的路徑，所以每輪有限；θ 每次嚴格增大，所以總輪數有限。
    """
    theta = set()
    while True:
        goal = search(P, frozenset(theta))
        if goal is None:
            return None
        if isinstance(goal, Repeat):      # 方案 C：本輪中斷，重複節點加入 θ 重搜
            new = set(goal.nodes) - theta
            assert new, "Repeat 節點應不在 θ 中"
            theta |= new
            continue
        sch = backtrack(P, goal)
        nodes = [P.src] + [c.v for c, _ in sch]
        dup = {n for n in nodes if nodes.count(n) > 1}
        if not dup:
            return sch
        theta |= dup
