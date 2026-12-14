"""Buffer 判定（新方法，2026-12-15 換入主程式）。

依「這一包的占用對出發時間 s 是否單調」分兩類：
- 累積接收量固定（來源；中繼且前一跳受 hi₁ 限制，s > σ）：越早送出占用越小，
  可行集合 = 候選 ∩ (−∞, s_max]，
  s_max = min( min_{x: P̂(x) > M} (x − (P̂(x) − M)/r),  z₁ ),  z₁ = inf{t : P(t) > M}。
- 接收隨 s 平移（中繼且前一跳不受限制，s ≤ σ）：這一包的占用是固定三角形平移，
  可行集合 = 候選 − 不可行區間（背景轉折點各一段，三角形最高點給 Z − u_p）。
只適用 cut-through 且背景合法（相關時間窗內 O ≤ M）；其他情況由 ours.py 退回切點法。時間無上限常數（無窮以 None 表示）。
證明見 docs/relay_infeasible_interval_proof_v1.0.md、docs/proposition_5_9_20261214_v1.1.md。
"""
from bisect import bisect_left, bisect_right
from fractions import Fraction as Fr
from .model import Curve, lag, ramp


def merge(parts):
    out = []
    for a, b in sorted(parts):
        if out and a <= out[-1][1]:
            out[-1] = (out[-1][0], max(out[-1][1], b))
        else:
            out.append((a, b))
    return out


def level_set(ts, left, right, thr, tail_lo, tail_hi):
    """{t : f(t) > thr} 的開區間 (a, b)；a 為 None 表 −∞，b 為 None 表 +∞。

    f 為折線，left/right 為頂點左右極限，tail_lo/tail_hi 為兩端外側的常數值。
    """
    out = []
    if not ts:
        return [(None, None)] if tail_lo > thr else []
    if tail_lo > thr:
        out.append((None, ts[0]))
    for i in range(len(ts) - 1):
        x0, x1, y0, y1 = ts[i], ts[i + 1], right[i], left[i + 1]
        if max(y0, y1) <= thr:
            continue
        cross = None if y1 == y0 else x0 + (thr - y0) * (x1 - x0) / (y1 - y0)
        a = x0 if y0 > thr else cross
        b = x1 if y1 > thr else cross
        out.append((a, b))
    if tail_hi > thr:
        out.append((ts[-1], None))
    return out


def minus_open(parts, a, b):
    """閉區間集合扣掉開區間 (a, b)；a、b 為 None 表示 −∞、+∞。"""
    out = []
    for lo, hi in parts:
        if (b is not None and b <= lo) or (a is not None and a >= hi):
            out.append((lo, hi))
            continue
        if a is not None and lo <= a:
            out.append((lo, a))
        if b is not None and b <= hi:
            out.append((b, hi))
    return [(x, y) for x, y in out if x <= y]


def _cap(parts, smax):
    """可行集合 = parts ∩ (−∞, smax]；smax 為 None 表無上界。"""
    if smax is None:
        return merge(parts)
    return merge([(lo, min(hi, smax)) for lo, hi in parts if lo <= smax])


def _upper_bound(pts, Pl, Pr, M, r, S, lo_t, hi_t, tail_lo, tail_hi):
    """單一上界 s_max：pts 為 P 的頂點（含移動頂點），Pl/Pr 為左右極限。

    只看 [lo_t, hi_t] 內的頂點（之外的限制不會約束候選）；z₁ 取 {P > M} 第一段的左端（下確界）。
    """
    smax = None
    for x, a, b in zip(pts, Pl, Pr):
        if not (lo_t <= x <= hi_t):
            continue
        need = max(a, b) - M
        if need > 0:
            v = x - need / r
            smax = v if smax is None or v < smax else smax
    for a, b in level_set(pts, Pl, Pr, M, tail_lo, tail_hi):
        if b is not None and b <= lo_t:
            continue
        z = lo_t if a is None or a < lo_t else a
        smax = z if smax is None or z < smax else smax
        break
    return smax


def source_filter(P, c, parts):
    """來源：從 g 起持有整包，邊送邊釋放。P_A(t) = O(t) + S（t ≥ g）。"""
    if P.src in P.free or not parts:
        return merge(parts)
    O = P.O.get(P.src, Curve())
    S, M, r = P.S, P.M, c.r
    tau = S / r
    g = P.g
    hi_t = max(hi for _, hi in parts) + tau
    ts = O.ts
    i, k = bisect_right(ts, g), bisect_right(ts, hi_t)
    pts = [g] + list(ts[i:k]) + ([ts[k]] if k < len(ts) else [])   # 多放視窗外的下一個頂點，讓最後一段正確
    Pl = [(O.right(x) if x == g else O.left(x)) + S for x in pts]   # g 之前沒有占用：g 只看右側
    Pr = [O.right(x) + S for x in pts]
    tail_hi = (O.rs[-1] if O.ts else Fr(0)) + S
    smax = _upper_bound(pts, Pl, Pr, M, r, S, g, hi_t, M, tail_hi)
    return _cap(parts, smax)


def relay_filter(P, parts, L1, c2, stat=None):
    """中繼（cut-through）：s ≤ σ 用不可行區間法；s > σ 用單一上界。"""
    c1 = L1.c
    if c1.v in P.free:
        return merge(parts)
    O = P.O.get(c1.v, Curve())
    ts, ls, rs = O.ts, O.ls, O.rs
    S, M = P.S, P.M
    r1, r2, d1 = c1.r, c2.r, c1.d
    t1, t2 = S / r1, S / r2
    D = lag(P, c1, c2)
    Hk = L1.hi + d1
    Ek = Hk + t1
    sigma = Hk + D                                       # 狀態切換點
    U = [(lo, min(hi, sigma)) for lo, hi in parts if lo <= sigma]
    K = [(max(lo, sigma), hi) for lo, hi in parts if hi >= sigma]
    tail0 = ls[0] if ts else Fr(0)
    tail1 = rs[-1] if ts else Fr(0)
    n = 0
    # ---- 前一跳不受 hi₁ 限制：三角形平移 ----
    if U and r1 != r2:
        if r1 > r2:
            ul, up, ur, Qm = Fr(0), t1, t2, S * (1 - r2 / r1)
        else:
            ul, up, ur, Qm = -D, Fr(0), t2, S * (1 - r1 / r2)
        uLo = min(lo for lo, _ in U)
        uHi = max(hi for _, hi in U)
        for x in O.between(uLo + ul, uHi + ur):          # 背景轉折點
            th = M - O.top(x)
            if th >= Qm:
                continue
            uL = ul + th / Qm * (up - ul)
            uR = ur - th / Qm * (ur - up)
            U = minus_open(U, x - uR, x - uL)
            n += 1
        if not ts:
            if 0 > M - Qm:
                U = []
        else:                                            # 三角形最高點：Z − u_p
            i0 = max(bisect_right(ts, uLo + up) - 1, 0)
            i1 = min(bisect_left(ts, uHi + up) + 1, len(ts))
            for a, b in level_set(ts[i0:i1], ls[i0:i1], rs[i0:i1], M - Qm, tail0, tail1):
                a2 = None if a is None else a - up
                b2 = None if b is None else b - up
                if (b2 is not None and b2 <= uLo) or (a2 is not None and a2 >= uHi):
                    continue
                U = minus_open(U, a2, b2)
                n += 1
    # ---- 前一跳受 hi₁ 限制：已收固定，單一上界 ----
    if K:
        kLo = min(lo for lo, _ in K)
        kHi = max(hi for _, hi in K)
        j0 = max(bisect_right(ts, min(Hk, kLo)) - 1, 0)
        j1 = min(bisect_left(ts, kHi + t2) + 1, len(ts))
        pts = sorted(set(ts[j0:j1]) | {Hk, Ek})
        Pl = [O.left(x) + ramp(x, Hk, Ek, S) for x in pts]
        Pr = [O.right(x) + ramp(x, Hk, Ek, S) for x in pts]
        smax = _upper_bound(pts, Pl, Pr, M, r2, S, Hk, kHi + t2, tail0, tail1 + S)
        K = _cap(K, smax)
        n += 1
    if stat is not None:
        stat["calc"] = stat.get("calc", 0) + n
    return merge(U + K)
