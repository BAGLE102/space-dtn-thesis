import sys
sys.path.insert(0, "/home/claude/space-dtn-thesis/src/experiments/dtn_validation")
from fractions import Fraction as F
from dtn.model import Contact, Problem, Curve, arrival
from dtn import ours, validate as V
cs = [
  Contact("c1", "S", "A", F(0), F(40), F(1), F(1), ()),
  Contact("c2", "A", "B", F(0), F(40), F(1), F(1), ()),
  Contact("c3", "B", "A", F(0), F(40), F(1), F(1), ()),
  Contact("c4", "A", "H", F(20), F(40), F(1), F(1), ()),
  Contact("c5", "B", "H", F(25), F(40), F(1), F(1), ()),
]
O = {"S": Curve([F(5), F(40)], [F(0), F(8)], [F(8), F(0)]),
     "A": Curve([F(3), F(40)], [F(0), F(8)], [F(8), F(0)])}
P = Problem(cs, "S", frozenset({"H"}), F(0), F(4), F(10), O, F(50), True, frozenset({"H"}))
r1 = ours.search(P, frozenset())
L, path = r1, []
while L: path.insert(0, (L.c.id, str(L.lo), str(L.hi))); L = L.pred
print("round1 (θ=∅):", path, "key", r1.lo + P.S/r1.c.r + r1.c.d)
print("backtrack:", [(c.id, str(s)) for c, s in ours.backtrack(P, r1)])
r2 = ours.search(P, frozenset({"A"}))
L, path = r2, []
while L: path.insert(0, (L.c.id, str(L.lo), str(L.hi))); L = L.pred
print("round2 (θ={A}):", path)
sch = ours.plan(P)
print("plan:", [(c.id, str(s)) for c, s in sch], "arrival", arrival(P, sch), "valid", V.validate(P, sch))
# direct S->A->H feasible?
import itertools
ok = any(V.validate(P, [(cs[0], F(a,4)), (cs[3], F(b,4))]) for a in range(0, 13) for b in range(80, 100))
print("direct S-A-H feasible for some times:", ok)
