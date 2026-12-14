"""check_edge.py 的主程式版本：以 dtn/infeasible.py 的 relay_filter 對照切點法與逐點真值。"""
"""第 2 關：邊界情況專測。每個案例：禁止區間法 vs 現行程式（完全相同），並逐點對照真值。"""
import os
import sys, random
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "dtn_validation"))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fractions import Fraction as Fr
from dtn.model import Contact, Curve, Problem, lag
from dtn.ours import Label, buffer_filter_cut as buffer_filter, candidate_range  # 對照組：切點法
from dtn.validate import relay_ok
from dtn.infeasible import relay_filter as smart_filter2  # 主程式版本（2026-12-15）

def truth_check(P, L1, c2, parts, out):
    c1 = L1.c
    pts = set()
    for lo, hi in parts:
        k = 64
        for i in range(int((hi - lo) * k) + 1): pts.add(lo + Fr(i, k))
        pts.add(hi)
    ends = sorted({e for iv in out for e in iv})
    eps = Fr(1, 4096)
    for e in ends: pts |= {e, e - eps, e + eps}
    pts |= {(x + y) / 2 for x, y in zip(ends, ends[1:])}
    bad = n = 0
    g = lag(P, c1, c2)
    for s in pts:
        if not any(lo <= s <= hi for lo, hi in parts): continue
        u = s - c1.d - g
        k = None if u < L1.lo else min(L1.hi, u)
        tr = k is not None and relay_ok(P, c1, k, c2, s)
        n += 1; bad += tr != any(lo <= s <= hi for lo, hi in out)
    return n, bad

def spike(t, w, h):            # 跳上去、平台、跳下來
    return Curve([t, t + w], [Fr(0), h], [h, Fr(0)])
def trap(t, r, w, h):          # 斜坡梯形
    return Curve([t, t + r, t + r + w, t + 2 * r + w], [Fr(0), h, h, Fr(0)], [Fr(0), h, h, Fr(0)])

def gen(seed):
    rng = random.Random("edge-%d" % seed)
    S = Fr(rng.choice([2, 3, 4]))
    r1 = Fr(rng.choice([1, 2, 4, 1])) / rng.choice([1, 2])
    r2 = r1 if rng.random() < .3 else Fr(rng.choice([1, 2, 4])) / rng.choice([1, 2])
    d1 = Fr(rng.choice([0, 0, 1, 2]), 2); d2 = Fr(rng.choice([0, 0, 1]), 2)
    M = rng.choice([S, S + 1, 2 * S, S + Fr(1, 2), S / 2])
    t1, t2 = S / r1, S / r2
    Qm = S * (1 - min(r1, r2) / max(r1, r2))
    lev = [M - Qm, M, M - Qm / 2, M - Qm + Fr(1, 8), M - Fr(1, 4), Fr(rng.randint(1, 8), 2)]
    lev = [x for x in lev if 0 < x <= M] or [M]
    cv = Curve()
    for _ in range(rng.randint(1, 4)):
        t = Fr(rng.randint(0, 40), 2); h = rng.choice(lev)
        f = spike(t, Fr(rng.randint(0, 6), 2) + Fr(1, 4), h) if rng.random() < .5 else trap(t, Fr(rng.randint(1, 4), 2), Fr(rng.randint(0, 6), 2), h)
        cv = cv.add(f)
    pk = cv.global_peak()[0]
    if pk > M:
        k = M / pk; cv = Curve(cv.ts, [x * k for x in cv.ls], [x * k for x in cv.rs])
    a1 = Fr(rng.randint(0, 8)); c1 = Contact("c1", 0, 1, a1, a1 + Fr(rng.randint(6, 30)), r1, d1, ())
    a2 = Fr(rng.randint(0, 12)); F2 = []
    for _ in range(rng.choice([0, 0, 1, 2])):
        x = a2 + Fr(rng.randint(1, 20)); F2.append((x, x + Fr(rng.randint(1, 6), 2)))
    c2 = Contact("c2", 1, 2, a2, a2 + Fr(rng.randint(6, 34)), r2, d2, tuple(F2))
    free = frozenset([1]) if rng.random() < .05 else frozenset()
    P = Problem([c1, c2], 0, 2, Fr(0), S, M, {1: cv}, Fr(80), True, free)
    lo1 = a1 + Fr(rng.randint(0, 6), 2)
    hi1 = lo1 if rng.random() < .25 else lo1 + Fr(rng.randint(0, 16), 2)
    hi1 = min(hi1, c1.b - t1)
    if hi1 < lo1: return None
    L1 = Label(c1, lo1, hi1, None)
    parts = candidate_range(P, c2, lo1 + d1 + lag(P, c1, c2))
    if not parts: return None
    return P, L1, c2, parts

def handmade():
    """刻意構造的情況。"""
    out = []
    S, M = Fr(3), Fr(20)
    c1 = Contact("AB", 0, 1, Fr(100), Fr(140), Fr(1), Fr(0), ())
    c2 = Contact("BC", 1, 2, Fr(100), Fr(140), Fr(1, 2), Fr(0), ())
    base = Curve([Fr(x) for x in [100, 110, 120, 125, 130]], [Fr(x) for x in [0, 15, 20, 15, 0]], [Fr(x) for x in [0, 15, 20, 15, 0]])
    mk = lambda O, L1, cc2=c2, MM=M: (Problem([c1, cc2], 0, 2, Fr(100), S, MM, {1: O}, Fr(1000), True), L1, cc2)
    out.append(("原範例", *mk(base, Label(c1, Fr(100), Fr(137), None))))
    out.append(("前一跳只有一點（全程被卡住）", *mk(base, Label(c1, Fr(105), Fr(105), None))))
    out.append(("前一跳範圍跨過分界", *mk(base, Label(c1, Fr(100), Fr(112), None))))
    out.append(("背景剛好等於 M − Q_max 的平台", *mk(Curve([Fr(110), Fr(120)], [Fr(0), Fr(37, 2)], [Fr(37, 2), Fr(0)]), Label(c1, Fr(100), Fr(137), None))))
    out.append(("背景剛好等於 M 的平台", *mk(Curve([Fr(110), Fr(120)], [Fr(0), M], [M, Fr(0)]), Label(c1, Fr(100), Fr(137), None))))
    out.append(("單點尖峰跳到 M", *mk(Curve([Fr(115), Fr(115) + Fr(1, 100)], [Fr(0), M], [M, Fr(0)]), Label(c1, Fr(100), Fr(137), None))))
    cEq = Contact("BC", 1, 2, Fr(100), Fr(140), Fr(1), Fr(0), ())
    out.append(("r1 ＝ r2，前一段沒被卡住", *mk(base, Label(c1, Fr(100), Fr(137), None), cEq)))
    out.append(("r1 ＝ r2，前一段被卡住", *mk(base, Label(c1, Fr(100), Fr(104), None), cEq)))
    cFast = Contact("BC", 1, 2, Fr(100), Fr(140), Fr(3), Fr(1), ())
    out.append(("r1 < r2，d2 > 0", *mk(base, Label(c1, Fr(100), Fr(137), None), cFast)))
    out.append(("r1 < r2，被卡住", *mk(base, Label(c1, Fr(100), Fr(108), None), cFast)))
    cRes = Contact("BC", 1, 2, Fr(100), Fr(140), Fr(1, 2), Fr(0), ((Fr(104), Fr(106)), (Fr(125), Fr(126))))
    out.append(("預約把候選區間切成多段", *mk(base, Label(c1, Fr(100), Fr(137), None), cRes)))
    out.append(("M < S（尖端本身就超過）", *mk(Curve(), Label(c1, Fr(100), Fr(137), None), c2, Fr(1))))
    # 孤立可行點：兩個高背景尖峰中間只剩一點
    iso = Curve([Fr(113), Fr(117), Fr(120), Fr(124)], [Fr(0), Fr(20), Fr(0), Fr(20)], [Fr(20), Fr(0), Fr(20), Fr(0)])
    out.append(("可能只剩單點", *mk(iso, Label(c1, Fr(100), Fr(137), None))))
    return out

if __name__ == "__main__":
    tot = mism = n_pts = bad_pts = 0
    print("== 刻意構造的情況")
    for name, P, L1, c2 in handmade():
        parts = candidate_range(P, c2, L1.lo + L1.c.d + lag(P, L1.c, c2))
        a = buffer_filter(P, parts, L1, c2); b = smart_filter2(P, parts, L1, c2)
        n, bad = truth_check(P, L1, c2, parts, b)
        tot += 1; mism += a != b; n_pts += n; bad_pts += bad
        print(" %-22s 現行=%s 新=%s 一致=%s 逐點錯=%d/%d" % (name, [(str(x), str(y)) for x, y in a], [(str(x), str(y)) for x, y in b], a == b, bad, n))
    N = int(sys.argv[1]) if len(sys.argv) > 1 else 5000
    c = 0
    cats = dict(eq=0, gt=0, lt=0, clampall=0, multi_part=0, free=0, iso=0, jumps=0, M_lt_S=0)
    for seed in range(N):
        g = gen(seed)
        if g is None: continue
        P, L1, c2, parts = g
        c += 1
        a = buffer_filter(P, parts, L1, c2); b = smart_filter2(P, parts, L1, c2)
        n, bad = truth_check(P, L1, c2, parts, b)
        mism += a != b; n_pts += n; bad_pts += bad
        if a != b and mism < 6: print("MISMATCH", seed, a, b)
        r1, r2 = L1.c.r, c2.r
        cats["eq" if r1 == r2 else "gt" if r1 > r2 else "lt"] += 1
        cats["clampall"] += L1.lo == L1.hi
        cats["multi_part"] += len(parts) > 1
        cats["free"] += bool(P.free)
        cats["iso"] += any(x == y for x, y in b)
        cats["jumps"] += any(l != r for l, r in zip(P.O[1].ls, P.O[1].rs))
        cats["M_lt_S"] += P.M < P.S
    print("== 邊界隨機案例", c, "| 與現行程式不一致（含構造案例）", mism, "| 逐點", n_pts, "錯", bad_pts)
    print(cats)
