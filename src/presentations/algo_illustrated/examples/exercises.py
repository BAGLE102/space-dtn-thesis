import sys
sys.path.insert(0, "/home/claude/space-dtn-thesis/src/experiments/dtn_validation")
from fractions import Fraction as F
from dtn.model import Contact, Problem, Curve, arrival, ramp
from dtn import ours, validate as V

# E1-1: τ1=4 (r=1), τ2=2 (r=2), S=4, h=10 -> earliest s2 such that sent<=received
S=F(4); h=F(10)
def ok(s2):
    for k in range(0, 2001):
        t = F(k, 100)
        if S*0 + ramp(t, s2, s2+2, S) > ramp(t, h, h+4, S): return False
    return True
print("E1-1 earliest s2:", [x/F(4) for x in range(40, 56) if ok(x/F(4))][0])
# E1-2: r1=2 (τ1=2), r2=1 (τ2=4), s2=h=0 -> peak
occ = [(ramp(F(k,100),0,2,S)-ramp(F(k,100),0,4,S), F(k,100)) for k in range(0,401)]
print("E1-2 peak:", max(occ))
# E3-1: source, background 9 from t=10, S=4, M=10, r=1
cs=[Contact("c1","S","H",F(0),F(40),F(1),F(1),())]
P=Problem(cs,"S",frozenset({"H"}),F(0),F(4),F(10),{"S":Curve([F(10),F(40)],[F(0),F(9)],[F(9),F(0)])},F(60),True,frozenset({"H"}))
print("E3-1 source filter:", ours.source_filter(P, cs[0], ours.candidate_range(P, cs[0], F(0))))
# E3-2: relay B, c1 A->B r=1 (τ1=4), c2 B->C r=2 (τ2=2), d=1; B background 9 in [10,20]
cs=[Contact("c1","A","B",F(0),F(40),F(1),F(1),()), Contact("c2","B","C",F(0),F(40),F(2),F(1),())]
P=Problem(cs,"A",frozenset({"C"}),F(0),F(4),F(10),{"B":Curve([F(10),F(20)],[F(0),F(9)],[F(9),F(0)])},F(80),True,frozenset({"C"}))
L1 = ours.Label(cs[0], F(0), F(30), None)   # hi1=30 -> sigma = 30+1+2=33, so s<=33 unclamped
parts = ours.candidate_range(P, cs[1], L1.lo + 1 + ours.lag(P, cs[0], cs[1]))
print("E3-2 cand:", parts, " relay:", ours.buffer_filter(P, parts, L1, cs[1]))
bad=[]
for k in range(3*4, 33*4+1):
    s=F(k,4); a=min(F(30), s-1-2)
    if a<0: continue
    bad.append((float(s), V.validate(P, [(cs[0], a), (cs[1], s)])))
cur=None
for s_,o in bad:
    if cur is None or cur[2]!=o:
        if cur: print(" ", cur)
        cur=[s_,s_,o]
    else: cur[1]=s_
print(" ", cur)
