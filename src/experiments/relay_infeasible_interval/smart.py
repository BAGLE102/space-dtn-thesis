"""不切點的做法：每個背景轉折點反解出一個禁止區間 ＋ 尖端一次水平集。
只處理前一段沒被卡住的部分（s ≤ hi1 + d1 + Δ）；被卡住的部分暫時交給現行程式。"""
import os
import sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "dtn_validation"))
from fractions import Fraction as Fr
from dtn.model import Curve, lag
from dtn.ours import buffer_filter_cut as buffer_filter, merge  # 對照組：切點法

def minus_open(parts, a, b):
    """閉區間集合扣掉開區間 (a, b)。"""
    out = []
    for lo, hi in parts:
        if b <= lo or a >= hi:
            out.append((lo, hi)); continue
        if lo <= a: out.append((lo, a))
        if b <= hi: out.append((b, hi))
    return [(x, y) for x, y in out if x <= y]

def smart_filter(P, parts, L1, c2, stat=None):
    c1 = L1.c
    if c1.v in P.free:
        return merge(parts)
    O = P.O.get(c1.v, Curve())
    S, M = P.S, P.M
    r1, r2, d1 = c1.r, c2.r, c1.d
    t1, t2 = S / r1, S / r2
    D = lag(P, c1, c2)
    clamp = L1.hi + d1 + D
    U = [(lo, min(hi, clamp)) for lo, hi in parts if lo <= clamp]
    K = [(max(lo, clamp), hi) for lo, hi in parts if hi > clamp]
    out = []
    if U:
        if r1 == r2:
            out += U                                    # 這一包的量恆為 0
        else:
            # 尖頂：左腳 ul、尖端 up（高 Qm）、右腳 ur，都是相對 s 的位置
            if r1 > r2: ul, up, ur, Qm = Fr(0), t1, t2, S * (1 - r2 / r1)
            else:       ul, up, ur, Qm = -D, Fr(0), t2, S * (1 - r1 / r2)
            thr = M - Qm
            n = 0
            # (1) 每個背景轉折點 x：尖頂高於剩餘空間 θ 的那段 → 一個禁止區間
            for x in O.ts:
                th = M - O.top(x)
                if th >= Qm:
                    continue
                uL = ul + th / Qm * (up - ul)
                uR = ur - th / Qm * (ur - up)
                U = minus_open(U, x - uR, x - uL); n += 1
            # (2) 尖端：背景高於 M − Qm 的時段，往左平移 up
            ts, ls, rs = O.ts, O.ls, O.rs
            if not ts and 0 > thr:                     # 沒有背景、但尖端本身就超過上限
                U = []
            for i in range(len(ts) - 1):
                x0, x1, y0, y1 = ts[i], ts[i + 1], rs[i], ls[i + 1]
                if max(y0, y1) <= thr:
                    continue
                a = x0 if y0 > thr else x0 + (thr - y0) * (x1 - x0) / (y1 - y0)
                b = x1 if y1 > thr else x0 + (thr - y0) * (x1 - x0) / (y1 - y0)
                U = minus_open(U, a - up, b - up); n += 1
            if ts and rs[-1] > thr:
                U = minus_open(U, ts[-1] - up, Fr(10**9)); n += 1
            if ts and ls[0] > thr:
                U = minus_open(U, Fr(-10**9), ts[0] - up); n += 1
            if stat is not None:
                stat["calc"] = stat.get("calc", 0) + n
            out += U
    if K:
        out += buffer_filter(P, K, L1, c2)
    return merge(out)
