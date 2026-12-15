import sys
sys.path.insert(0, "/home/claude/space-dtn-thesis/src/experiments/dtn_validation")
from fractions import Fraction as F
from dtn.model import Contact, Problem, Curve, arrival
from dtn import ours, validate as V
cs = [Contact("c1", "A", "B", F(0), F(15), F(1), F(1), ()),
      Contact("c2", "B", "C", F(10), F(20), F(1), F(1), ())]
O = {"B": Curve([F(5), F(8)], [F(0), F(8)], [F(8), F(0)])}
P = Problem(cs, "A", frozenset({"C"}), F(0), F(5), F(10), O, F(40), True, frozenset({"C"}))
print("a=0,s=10:", V.validate(P, [(cs[0], F(0)), (cs[1], F(10))]))
print("a=9,s=10:", V.validate(P, [(cs[0], F(9)), (cs[1], F(10))]))
sch = ours.plan(P); print([(c.id, str(s)) for c, s in sch], arrival(P, sch))
# which a are feasible with s=10
print([a for a in range(0, 11) if V.validate(P, [(cs[0], F(a)), (cs[1], F(10))])])
