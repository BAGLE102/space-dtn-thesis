"""禁止區間法（加速版）：只用二分搜尋取出視窗內的背景轉折點，不掃整條背景。"""
import os
import sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "dtn_validation"))
from bisect import bisect_left, bisect_right
from fractions import Fraction as Fr
from dtn.model import Curve, lag, ramp
from dtn.ours import merge
from smart import minus_open
from smart2 import level_set, BIG

def smart_filter3(P, parts, L1, c2, stat=None):
    c1 = L1.c
    if c1.v in P.free:
        return merge(parts)
    O = P.O.get(c1.v, Curve())
    ts, ls, rs = O.ts, O.ls, O.rs
    S, M = P.S, P.M
    r1, r2, d1 = c1.r, c2.r, c1.d
    t1, t2 = S / r1, S / r2
    D = lag(P, c1, c2)
    Hk = L1.hi + d1; Ek = Hk + t1; clamp = Hk + D
    U = [(lo, min(hi, clamp)) for lo, hi in parts if lo <= clamp]
    K = [(max(lo, clamp), hi) for lo, hi in parts if hi >= clamp]
    n = 0
    tail0 = ls[0] if ts else Fr(0)
    tail1 = rs[-1] if ts else Fr(0)
    if U and r1 != r2:
        if r1 > r2: ul, up, ur, Qm = Fr(0), t1, t2, S * (1 - r2 / r1)
        else:       ul, up, ur, Qm = -D, Fr(0), t2, S * (1 - r1 / r2)
        uLo = min(lo for lo, _ in U); uHi = max(hi for _, hi in U)
        for x in O.between(uLo + ul, uHi + ur):          # 視窗內的背景轉折點
            th = M - O.top(x)
            if th >= Qm: continue
            uL = ul + th / Qm * (up - ul); uR = ur - th / Qm * (ur - up)
            U = minus_open(U, x - uR, x - uL); n += 1
        if not ts:
            if 0 > M - Qm: U = []
        else:                                            # 尖端：只看視窗內的線段
            i0 = max(bisect_right(ts, uLo + up) - 1, 0); i1 = min(bisect_left(ts, uHi + up) + 1, len(ts))
            for a, b in level_set(ts[i0:i1], ls[i0:i1], rs[i0:i1], M - Qm, tail0, tail1):
                if b - up <= uLo or a - up >= uHi: continue
                U = minus_open(U, a - up, b - up); n += 1
    if K:
        kLo = min(lo for lo, _ in K); kHi = max(hi for _, hi in K)
        Rk = lambda t: ramp(t, Hk, Ek, S)
        j0 = max(bisect_right(ts, min(Hk, kLo)) - 1, 0); j1 = min(bisect_left(ts, kHi + t2) + 1, len(ts))
        pts = sorted(set(ts[j0:j1]) | {Hk, Ek})
        Pl = [O.left(x) + Rk(x) for x in pts]
        Pr = [O.right(x) + Rk(x) for x in pts]
        sigma = BIG
        for x, a, b in zip(pts, Pl, Pr):
            if not (Hk <= x <= kHi + t2): continue
            need = max(a, b) - M
            if need <= 0: continue
            sigma = min(sigma, x - t2 * need / S); n += 1
        K = [(lo, min(hi, sigma)) for lo, hi in K if lo <= sigma]
        if K:
            for a, b in level_set(pts, Pl, Pr, M, tail0, tail1 + S):
                if b <= kLo or a >= kHi: continue
                K = minus_open(K, a, b); n += 1
    if stat is not None:
        stat["calc"] = stat.get("calc", 0) + n
    return merge(U + K)
