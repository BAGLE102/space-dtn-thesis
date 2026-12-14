# 構造：兩節點 s、b 互連（d = 0、速率相同 → Δ = 0），背景線性上升、在 L 才掉回 0；目的地很晚才能到
import sys, heapq
import os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
from fractions import Fraction as Fr
from dtn.model import Contact, Problem, Curve
import dtn.ours as ours

M, S, L, b = Fr(10), Fr(1), Fr(50), Fr(1, 5)
O = lambda: Curve([Fr(0), L], [Fr(0), M], [Fr(0), Fr(0)])   # O(t) = 0.2 t，t = 50 掉回 0
cs = [Contact("c1", "s", "b", Fr(0), Fr(100), Fr(1), Fr(0), ()),
      Contact("c2", "b", "s", Fr(0), Fr(100), Fr(1), Fr(0), ()),
      Contact("c3", "b", "D", Fr(200), Fr(300), Fr(1), Fr(0), ())]
P = Problem(cs, "s", frozenset({"D"}), Fr(0), S, M, {"s": O(), "b": O()}, Fr(1000), True, frozenset({"D"}))

pops, his = [0], []
orig = heapq.heappop
def counted(q):
    pops[0] += 1
    item = orig(q)
    L1 = item[2]
    if L1.c.id == "c1": his.append(L1.hi)
    if pops[0] > int(sys.argv[1]): raise RuntimeError("stopped")
    return item
ours.heapq.heappop = counted
try:
    g = ours.search(P, frozenset())
    print("search finished after", pops[0], "pops; goal key", None if g is None else float(g.lo + 1))
except RuntimeError:
    print("NOT finished after", pops[0], "pops")
print("c1 Label 右端點（前 8 個、最後 3 個）:", [float(h) for h in his[:8]], "...", [float(h) for h in his[-3:]])
