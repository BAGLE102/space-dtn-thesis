import os
import sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fsi import case, star
from smart3 import smart_filter3 as smart_filter2  # 不可行區間法（視窗版）
from dtn.ours import buffer_filter_cut as buffer_filter  # 對照組：切點法
from dtn.validate import relay_ok
from dtn.model import lag
from fractions import Fraction as Fr
N = int(sys.argv[1]) if len(sys.argv) > 1 else 3000
st = {}; cases = mism = Kc = 0; pts_n = bad_pts = 0; ta = tb = 0
for seed in range(N):
    cs = case(seed)
    if cs is None: continue
    P, L1, c2, parts = cs
    cases += 1
    if any(hi > L1.hi + L1.c.d + lag(P, L1.c, c2) for lo, hi in parts): Kc += 1
    t = time.perf_counter(); a = buffer_filter(P, parts, L1, c2); ta += time.perf_counter() - t
    t = time.perf_counter(); b = smart_filter2(P, parts, L1, c2, st); tb += time.perf_counter() - t
    if a != b:
        mism += 1
        if mism <= 5: print("MISMATCH", seed, a, b)
    # 逐點對照真值
    grid = set()
    for lo, hi in parts:
        for i in range(int((hi - lo) * 32) + 1): grid.add(lo + Fr(i, 32))
        grid.add(hi)
    ends = sorted({e for iv in a + b for e in iv})
    grid |= set(ends) | {(x + y) / 2 for x, y in zip(ends, ends[1:])}
    for s in grid:
        if not any(lo <= s <= hi for lo, hi in parts): continue
        k = star(P, L1, c2, s)
        truth = k is not None and relay_ok(P, L1.c, k, c2, s)
        pts_n += 1
        bad_pts += truth != any(lo <= s <= hi for lo, hi in b)
print("cases", cases, "含被卡住部分", Kc, "與現行程式不一致", mism, "逐點檢查點", pts_n, "逐點不一致", bad_pts, st,
      "time old %.2fs new %.2fs" % (ta, tb))
