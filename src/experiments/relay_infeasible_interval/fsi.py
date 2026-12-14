"""Forbidden-start interval 方法（中繼 B），與 ours.buffer_filter 及 relay_ok 逐點比對。

一般式：對每個 regime（U / K1 / K2），Q_s 的頂點位置與值都是 s 的一次式，
每段斜率固定。違反只可能發生在「Q 頂點落在 O 的某段」或「O 頂點落在 Q 的某段」，
每個事件給出一個 forbidden s 區間（嚴格不等式），候選區間扣掉聯集即為可行。
"""
import random
import os
import sys
from fractions import Fraction as Fr

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "dtn_validation"))
from dtn.model import Contact, Curve, Problem, lag, ramp  # noqa: E402
from dtn.ours import Label, buffer_filter_cut as buffer_filter, candidate_range  # noqa: E402  對照組：切點法
from dtn.validate import relay_ok  # noqa: E402

INF = None  # 無界端點


# ---------- 區間集合（含開閉端點） ----------
# 區間 (a, ac, b, bc)：a/b 可為 None 表示 −∞/+∞；ac/bc 表示是否含端點
def contains(iv, s):
    a, ac, b, bc = iv
    if a is not None and (s < a or (s == a and not ac)):
        return False
    if b is not None and (s > b or (s == b and not bc)):
        return False
    return True


def in_set(ivs, s):
    return any(contains(iv, s) for iv in ivs)


def subtract(ivs, f):
    """ivs − f，f 為單一區間。"""
    fa, fac, fb, fbc = f
    out = []
    for a, ac, b, bc in ivs:
        # 左側剩餘：[a, fa) 或 [a, fa]
        if fa is not None:
            if b is not None and b < fa:
                lb, lbc = b, bc
            elif b is not None and b == fa:
                lb, lbc = fa, bc and not fac
            else:
                lb, lbc = fa, not fac
            if a is None or a < lb or (a == lb and ac and lbc):
                out.append((a, ac, lb, lbc))
        # 右側剩餘
        if fb is not None:
            if a is not None and a > fb:
                ra, rac = a, ac
            elif a is not None and a == fb:
                ra, rac = fb, ac and not fbc
            else:
                ra, rac = fb, not fbc
            if b is None or ra < b or (ra == b and rac and bc):
                out.append((ra, rac, b, bc))
    return out


def lin_le(c0, c1):
    """{s : c0 + c1 s ≤ 0} 以 (lo, hi) 表示（閉；None 為無界）；空集合回傳 False。"""
    if c1 == 0:
        return (None, None) if c0 <= 0 else False
    r = -c0 / c1
    return (None, r) if c1 > 0 else (r, None)


def clip(dom, lo, hi):
    a, b = dom
    a = lo if a is None else (a if lo is None else max(a, lo))
    b = hi if b is None else (b if hi is None else min(b, hi))
    if a is not None and b is not None and a > b:
        return False
    return (a, b)


def forbidden(dom, c0, c1):
    """dom 內 c0 + c1 s > 0 的部分。"""
    a, b = dom
    if c1 == 0:
        return [(a, True, b, True)] if c0 > 0 else []
    r = -c0 / c1
    if c1 > 0:   # s > r
        if b is not None and b <= r:
            return []
        if a is not None and a > r:
            return [(a, True, b, True)]
        return [(r, False, b, True)]
    if a is not None and a >= r:
        return []
    if b is not None and b < r:
        return [(a, True, b, True)]
    return [(a, True, r, False)]


# ---------- 背景 O 的分段 ----------
def o_pieces(O):
    """回傳 [(x0, x1, y0, m)]：t ∈ [x0, x1] 上 O(t) = y0 + m (t − x0)（x0/x1 可為 None）。"""
    ts, ls, rs = O.ts, O.ls, O.rs
    if not ts:
        return [(None, None, Fr(0), Fr(0))]
    out = [(None, ts[0], ls[0], Fr(0))]
    for i in range(len(ts) - 1):
        m = (ls[i + 1] - rs[i]) / (ts[i + 1] - ts[i])
        out.append((ts[i], ts[i + 1], rs[i], m))
    out.append((ts[-1], None, rs[-1], Fr(0)))
    return out


# ---------- 中繼 forbidden-start ----------
def relay_fsi(P, parts, L1, c2):
    c1 = L1.c
    O = P.O.get(c1.v, Curve())
    S, M = P.S, P.M
    r1, r2, d1 = c1.r, c2.r, c1.d
    t1, t2 = S / r1, S / r2
    D = lag(P, c1, c2)
    Hb = L1.hi + d1          # 前一跳被卡住時固定的開始收
    Ab = Hb + t1             # 前一跳被卡住時固定的收完
    sU = Hb + D              # U 與 K 的分界：s − d1 − Δ = hi1

    # 每個 regime：(s 下界, s 上界, 頂點列表, 段斜率列表)
    # 頂點 = (pos0, pos1, val0, val1)：pos = pos0 + pos1·s，val = val0 + val1·s
    regs = []
    # U：a* = s − d1 − Δ，四個時刻一起平移
    us = sorted({-D: 0, t1 - D: 0, Fr(0): 0, t2: 0}.keys())
    prof = lambda u: ramp(u, -D, t1 - D, S) - ramp(u, Fr(0), t2, S)
    vU = [(u, Fr(1), prof(u), Fr(0)) for u in us]
    regs.append((None, sU, vU))
    # K1：a* = hi1，h、A 固定；s ∈ [sU, Ab]
    vK1 = [(Hb, Fr(0), Fr(0), Fr(0)),
           (Fr(0), Fr(1), -r1 * Hb, r1),                 # 開始送 s，值 r1 (s − Hb)
           (Ab, Fr(0), S - r2 * Ab, r2),                 # 收完 Ab，值 S − r2 (Ab − s)
           (t2, Fr(1), Fr(0), Fr(0))]                    # 送完 f
    regs.append((sU, Ab, vK1))
    # K2：s ≥ Ab，收完後滿載等待
    vK2 = [(Hb, Fr(0), Fr(0), Fr(0)), (Ab, Fr(0), S, Fr(0)),
           (Fr(0), Fr(1), S, Fr(0)), (t2, Fr(1), Fr(0), Fr(0))]
    regs.append((Ab, None, vK2))

    cand = [(a, True, b, True) for a, b in parts]
    feas = []
    for lo, hi, V in regs:
        if lo is not None and hi is not None and lo > hi:
            continue
        reg = []
        for a, _, b, _ in cand:
            d = clip((a, b), lo, hi)
            if d:
                reg.append((d[0], True, d[1], True))
        if not reg:
            continue
        # 段斜率：相鄰頂點在本 regime 內的值差 / 位置差，對 s 為常數
        pieces = []
        for (p0, p1, v0, v1), (q0, q1, w0, w1) in zip(V, V[1:]):
            dp0, dp1, dv0, dv1 = q0 - p0, q1 - p1, w0 - v0, w1 - v1
            if dp1 == 0 and dp0 == 0:
                continue
            # 長度與值差都是 s 的一次式；斜率必須為常數（dv = k·dp）
            k = dv1 / dp1 if dp1 != 0 else dv0 / dp0
            assert dv0 == k * dp0 and dv1 == k * dp1, "slope not constant"
            pieces.append(((p0, p1, v0, v1), (q0, q1), k))
        evs = []
        # 事件 1：Q 頂點落在 O 的某段
        for p0, p1, v0, v1 in V:
            for x0, x1, y0, m in o_pieces(O):
                dom = (lo, hi)
                # x0 ≤ p0 + p1 s ≤ x1
                if x0 is not None:
                    t = lin_le(x0 - p0, -p1)
                    dom = t and clip(dom, *t)
                if dom and x1 is not None:
                    t = lin_le(p0 - x1, p1)
                    dom = t and clip(dom, *t)
                if not dom:
                    continue
                base = Fr(0) if x0 is None else x0
                # O(pos) + val − M
                c0 = y0 + m * (p0 - base) + v0 - M
                c1_ = m * p1 + v1
                evs += forbidden(dom, c0, c1_)
        # 事件 2：O 頂點落在 Q 的某段
        for x in O.ts:
            top = O.top(x)
            for (p0, p1, v0, v1), (q0, q1), k in pieces:
                dom = (lo, hi)
                t = lin_le(p0 - x, p1)           # pos_k(s) ≤ x
                dom = t and clip(dom, *t)
                if dom:
                    t = lin_le(x - q0, -q1)      # x ≤ pos_{k+1}(s)
                    dom = t and clip(dom, *t)
                if not dom:
                    continue
                # top + val_k(s) + k (x − pos_k(s)) − M
                c0 = top + v0 + k * (x - p0) - M
                c1_ = v1 - k * p1
                evs += forbidden(dom, c0, c1_)
        for f in evs:
            reg = subtract(reg, f)
        feas += reg
    return feas


# ---------- 隨機比對 ----------
def rand_curve(rng, M):
    cv = Curve()
    for _ in range(rng.randint(0, 3)):
        t = Fr(rng.randint(0, 40), 2)
        size = Fr(rng.randint(1, 8))
        rise, hold = Fr(rng.choice([0, 1, 2, 3]), 2), Fr(rng.randint(0, 8), 2)
        if rise == 0:
            c = Curve([t, t + hold + Fr(1, 2)], [Fr(0), size], [size, Fr(0)])
        else:
            c = Curve([t, t + rise, t + rise + hold, t + 2 * rise + hold],
                      [Fr(0), size, size, Fr(0)], [Fr(0), size, size, Fr(0)])
        cv = cv.add(c)
    peak = cv.global_peak()[0] if cv.ts else Fr(0)
    if peak and peak > M:
        k = M / peak * Fr(rng.choice([1, 1, 9]), 10 if rng.random() < .3 else 1) if False else M / peak
        cv = Curve(cv.ts, [x * k for x in cv.ls], [x * k for x in cv.rs])
    return cv


def case(seed):
    rng = random.Random(seed)
    S = Fr(rng.choice([1, 2, 3, 4, 6]))
    M = S + Fr(rng.choice([-1, 0, 1, 2, 4, 8])) if rng.random() < .9 else S
    M = max(M, Fr(1))
    r1 = Fr(rng.choice([1, 2, 3, 4]), rng.choice([1, 2]))
    r2 = r1 if rng.random() < .25 else Fr(rng.choice([1, 2, 3, 4]), rng.choice([1, 2]))
    d1 = Fr(rng.choice([0, 0, 1, 2, 3]), 2)
    d2 = Fr(rng.choice([0, 1, 2]), 2)
    a1 = Fr(rng.randint(0, 10))
    c1 = Contact("c1", 0, 1, a1, a1 + Fr(rng.randint(8, 30)), r1, d1, ())
    a2 = Fr(rng.randint(0, 16))
    F2 = ()
    if rng.random() < .3:
        x = a2 + Fr(rng.randint(2, 12))
        F2 = ((x, x + Fr(rng.randint(1, 4))),)
    c2 = Contact("c2", 1, 2, a2, a2 + Fr(rng.randint(8, 30)), r2, d2, F2)
    O = {1: rand_curve(rng, M)}
    P = Problem([c1, c2], 0, 2, Fr(0), S, M, O, Fr(60), True)
    lo1 = a1 + Fr(rng.randint(0, 6), 2)
    hi1 = lo1 + Fr(rng.randint(0, 16), 2)
    hi1 = min(hi1, c1.b - S / r1)
    if hi1 < lo1:
        return None
    L1 = Label(c1, lo1, hi1, None)
    head = lo1 + d1 + lag(P, c1, c2)
    parts = candidate_range(P, c2, head)
    if not parts:
        return None
    return P, L1, c2, parts


def star(P, L1, c2, s):
    u = s - L1.c.d - lag(P, L1.c, c2)
    return None if u < L1.lo else min(L1.hi, u)


def main(n=3000):
    stats = dict(cases=0, points=0, fsi_vs_truth=0, code_vs_truth=0, fsi_vs_code=0)
    bad = []
    for seed in range(n):
        cs = case(seed)
        if cs is None:
            continue
        P, L1, c2, parts = cs
        A = relay_fsi(P, parts, L1, c2)
        B = buffer_filter(P, parts, L1, c2)
        stats["cases"] += 1
        r1, r2 = L1.c.r, c2.r
        key = "r1>r2" if r1 > r2 else ("r1=r2" if r1 == r2 else "r1<r2")
        stats[key] = stats.get(key, 0) + 1
        clampb = L1.hi + L1.c.d + lag(P, L1.c, c2)
        if any(b > clampb for a, b in parts):
            stats["hits_K"] = stats.get("hits_K", 0) + 1
        if B != [tuple(p) for p in parts] and B != parts:
            stats["some_cut"] = stats.get("some_cut", 0) + 1
        if len(B) > len(parts):
            stats["multi_piece"] = stats.get("multi_piece", 0) + 1
        pts = set()
        for a, b in parts:
            k = 64
            for i in range(int((b - a) * k) + 1):
                pts.add(a + Fr(i, k))
            pts.add(b)
        ends = sorted({e for iv in A for e in (iv[0], iv[2]) if e is not None}
                      | {e for iv in B for e in iv})
        pts |= set(ends)
        pts |= {(x + y) / 2 for x, y in zip(ends, ends[1:])}
        for s in pts:
            if not any(a <= s <= b for a, b in parts):
                continue
            k = star(P, L1, c2, s)
            truth = k is not None and relay_ok(P, L1.c, k, c2, s)
            fa = in_set(A, s)
            fb = any(a <= s <= b for a, b in B)
            stats["points"] += 1
            stats["fsi_vs_truth"] += fa != truth
            stats["code_vs_truth"] += fb != truth
            stats["fsi_vs_code"] += fa != fb
            if fa != truth and len(bad) < 5:
                bad.append((seed, s, fa, truth))
    print(stats)
    print(bad)


if __name__ == "__main__":
    main(int(sys.argv[1]) if len(sys.argv) > 1 else 3000)
