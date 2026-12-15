import sys
sys.path.insert(0, "/home/claude/space-dtn-thesis/src/experiments/dtn_validation")
from fractions import Fraction as Fr
from dtn.model import Contact, Problem, Curve, arrival
from dtn import ours, validate as V, infeasible
import heapq as _hq

F = Fr
cs = [
  Contact("c1", "S", "A", F(0), F(20), F(2), F(1), ()),
  Contact("c2", "A", "H", F(2), F(20), F(1), F(1), ((F(11), F(13)),)),
  Contact("c3", "S", "B", F(0), F(20), F(1), F(1), ()),
  Contact("c4", "B", "H", F(10), F(20), F(2), F(1), ()),
]
O = {"S": Curve([F(7), F(20)], [F(0), F(8)], [F(8), F(0)]),
     "A": Curve([F(8), F(11)], [F(0), F(9)], [F(9), F(0)])}
P = Problem(cs, "S", frozenset({"H"}), F(0), F(4), F(10), O, F(30), True, frozenset({"H"}))

log = []
class HQ:
    def heappush(self, Q, item):
        log.append(("push", item[0], item[2].c.id, item[2].lo, item[2].hi, item[2].pred.c.id if item[2].pred else None)); _hq.heappush(Q, item)
    def heappop(self, Q):
        it = _hq.heappop(Q); log.append(("pop", it[0], it[2].c.id, it[2].lo, it[2].hi)); return it
ours.heapq = HQ()
of_src, of_rel, of_cand = ours.source_filter, ours.buffer_filter, ours.candidate_range
def cand(P, c, head):
    r = of_cand(P, c, head); log.append(("cand", c.id, head, r)); return r
def src(P, c, parts):
    r = of_src(P, c, parts); log.append(("src", c.id, parts, r)); return r
def rel(P, parts, L1, c2):
    r = of_rel(P, parts, L1, c2); log.append(("relay", L1.c.id, c2.id, parts, r)); return r
ours.candidate_range, ours.source_filter, ours.buffer_filter = cand, src, rel
sch = ours.plan(P)
fmt = lambda x: str(x) if not isinstance(x, list) else "[" + ", ".join("[%s,%s]" % (a, b) for a, b in x) + "]"
for e in log: print(*[fmt(x) for x in e])
print("schedule", [(c.id, str(s)) for c, s in sch], "arrival", arrival(P, sch), "valid", V.validate(P, sch))
