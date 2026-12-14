# 檢查：前一跳受 hi1 限制時，可行集合 = D_K ∩ (-∞, s_max]，s_max = min(轉折點上界, P 第一次超過 M 的時刻)
import os, sys
D0 = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, D0)
from fsi import case, star
from smart3 import smart_filter3
from smart2 import level_set
from dtn.model import lag, ramp, Curve
from dtn.validate import relay_ok
from fractions import Fraction as Fr
from bisect import bisect_left, bisect_right

def k_upper(P, L1, c2, kLo, kHi):
    O = P.O.get(L1.c.v, Curve()); ts, ls, rs = O.ts, O.ls, O.rs
    S, M = P.S, P.M; t1, t2 = S / L1.c.r, S / c2.r
    Hk = L1.hi + L1.c.d; Ek = Hk + t1
    j0 = max(bisect_right(ts, min(Hk, kLo)) - 1, 0); j1 = min(bisect_left(ts, kHi + t2) + 1, len(ts))
    pts = sorted(set(ts[j0:j1]) | {Hk, Ek})
    Pl = [O.left(x) + ramp(x, Hk, Ek, S) for x in pts]; Pr = [O.right(x) + ramp(x, Hk, Ek, S) for x in pts]
    smax = None
    for x, a, b in zip(pts, Pl, Pr):
        if not (Hk <= x <= kHi + t2): continue
        need = max(a, b) - M
        if need > 0:
            v = x - t2 * need / S; smax = v if smax is None else min(smax, v)
    tail0 = ls[0] if ts else Fr(0); tail1 = rs[-1] if ts else Fr(0)
    for a, b in level_set(pts, Pl, Pr, M, tail0, tail1 + S):
        if b > Hk:   # 第一段 P > M（Hk 之前 P = O ≤ M）
            smax = a if smax is None else min(smax, a); break
    return smax

N = int(sys.argv[1]) if len(sys.argv) > 1 else 3000
cases = kc = mism = pts_n = bad = 0
for seed in range(N):
    cs = case(seed)
    if cs is None: continue
    P, L1, c2, parts = cs
    clamp = L1.hi + L1.c.d + lag(P, L1.c, c2)
    K = [(max(lo, clamp), hi) for lo, hi in parts if hi >= clamp]
    if not K: continue
    cases += 1
    ref = [iv for iv in smart_filter3(P, parts, L1, c2) if iv[1] >= clamp]
    ref = [(max(lo, clamp), hi) for lo, hi in ref if hi >= clamp and max(lo, clamp) <= hi]
    sm = k_upper(P, L1, c2, min(l for l, _ in K), max(h for _, h in K))
    alt = K if sm is None else [(lo, min(hi, sm)) for lo, hi in K if lo <= sm]
    norm = lambda xs: sorted(xs)
    if norm(alt) != norm(ref):
        # 端點 clamp 本身屬於 U，可能只差在 clamp 這一點；逐點比較真值
        pass
    grid = set()
    for lo, hi in K:
        for i in range(int((hi - lo) * 32) + 1): grid.add(lo + Fr(i, 32))
        grid.add(hi)
    ends = sorted({e for iv in alt + ref for e in iv}); grid |= set(ends) | {(x + y) / 2 for x, y in zip(ends, ends[1:])}
    bad_case = False
    for s in grid:
        if s <= clamp or not any(lo <= s <= hi for lo, hi in K): continue
        k = star(P, L1, c2, s); truth = k is not None and relay_ok(P, L1.c, k, c2, s)
        got = any(lo <= s <= hi for lo, hi in alt); pts_n += 1
        if truth != got: bad += 1; bad_case = True
    mism += bad_case
print("K cases", cases, "cases with any mismatch", mism, "points", pts_n, "bad points", bad)
