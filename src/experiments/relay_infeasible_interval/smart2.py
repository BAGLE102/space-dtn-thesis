"""不切點的完整做法：前一段沒被卡住（U）與被卡住（K）都處理，不再交給切點法。"""
import os
import sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "dtn_validation"))
from fractions import Fraction as Fr
from dtn.model import Curve, lag, ramp
from dtn.ours import merge
from smart import minus_open

BIG = Fr(10**9)   # 原型的時間上限（Unix 絕對時間會超過）；主程式版本 dtn/infeasible.py 以 None 表示無窮，無此限制

def level_set(ts, left, right, thr, tail_lo, tail_hi):
    """{t : f(t) > thr} 的開區間（f 為折線，left/right 為頂點左右極限，tail 為兩端常數）。"""
    out = []
    if not ts:
        return [(-BIG, BIG)] if tail_lo > thr else []
    if tail_lo > thr: out.append((-BIG, ts[0]))
    for i in range(len(ts) - 1):
        x0, x1, y0, y1 = ts[i], ts[i + 1], right[i], left[i + 1]
        if max(y0, y1) <= thr: continue
        a = x0 if y0 > thr else x0 + (thr - y0) * (x1 - x0) / (y1 - y0)
        b = x1 if y1 > thr else x0 + (thr - y0) * (x1 - x0) / (y1 - y0)
        out.append((a, b))
    if tail_hi > thr: out.append((ts[-1], BIG))
    return out

def smart_filter2(P, parts, L1, c2, stat=None, window=True):
    c1 = L1.c
    if c1.v in P.free:
        return merge(parts)
    O = P.O.get(c1.v, Curve())
    S, M = P.S, P.M
    r1, r2, d1 = c1.r, c2.r, c1.d
    t1, t2 = S / r1, S / r2
    D = lag(P, c1, c2)
    Hk = L1.hi + d1                 # 卡住時固定的開始收
    Ek = Hk + t1                    # 卡住時固定的收完
    clamp = Hk + D                  # U 與 K 的分界
    U = [(lo, min(hi, clamp)) for lo, hi in parts if lo <= clamp]
    K = [(max(lo, clamp), hi) for lo, hi in parts if hi >= clamp]
    n = 0
    tail0 = O.ls[0] if O.ts else Fr(0)
    tail1 = O.rs[-1] if O.ts else Fr(0)
    # ---------- U：尖頂平移 ----------
    if U and r1 != r2:
        if r1 > r2: ul, up, ur, Qm = Fr(0), t1, t2, S * (1 - r2 / r1)
        else:       ul, up, ur, Qm = -D, Fr(0), t2, S * (1 - r1 / r2)
        uLo = min(lo for lo, _ in U); uHi = max(hi for _, hi in U)
        for x in O.ts:                                   # 每個背景轉折點一個禁止區間
            if window and not (uLo + ul < x < uHi + ur): continue
            th = M - O.top(x)
            if th >= Qm: continue
            uL = ul + th / Qm * (up - ul)
            uR = ur - th / Qm * (ur - up)
            U = minus_open(U, x - uR, x - uL); n += 1
        for a, b in level_set(O.ts, O.ls, O.rs, M - Qm, tail0, tail1):   # 尖端
            if window and (b - up <= uLo or a - up >= uHi): continue
            U = minus_open(U, a - up, b - up); n += 1
    # ---------- K：已收固定，只有送出在動 ----------
    if K:
        Rk = lambda t: ramp(t, Hk, Ek, S)              # 固定的已收曲線
        pts = sorted(set(O.ts) | {Hk, Ek})
        Pl = [O.left(x) + Rk(x) for x in pts]
        Pr = [O.right(x) + Rk(x) for x in pts]
        sigma = BIG
        kHi = max(hi for _, hi in K)
        for x, a, b in zip(pts, Pl, Pr):               # 每個固定轉折點：s 的上界
            if window and not (Hk <= x <= kHi + t2): continue
            need = max(a, b) - M
            if need <= 0: continue
            sigma = min(sigma, x - t2 * need / S); n += 1
        K = [(lo, min(hi, sigma)) for lo, hi in K if lo <= sigma]
        kLo = min(lo for lo, _ in K) if K else Fr(0)
        for a, b in level_set(pts, Pl, Pr, M, tail0, tail1 + S):        # 開始送那一刻
            if window and K and (b <= kLo or a >= max(hi for _, hi in K)): continue
            K = minus_open(K, a, b); n += 1
    if stat is not None:
        stat["calc"] = stat.get("calc", 0) + n
    return merge(U + K)
