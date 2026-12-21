"""Replay chapter 5 against the project planner. Run with Python 3."""
import sys
from fractions import Fraction as F
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'src/experiments/dtn_validation'))
from dtn import ours, validate
from dtn.model import Contact, Curve, Problem, arrival


def link(u, v, start, end, rate, reserved=()):
    return Contact(u+v, u, v, F(start), F(end), F(rate), F(1), reserved)


def block(a, b, height):
    return Curve([F(a), F(b)], [F(0), F(height)], [F(height), F(0)])


def check(p, schedule, expected, time, simple=True):
    actual = [(c.id, s) for c, s in schedule]
    print(actual, 'arrival', arrival(p, schedule))
    assert actual == expected and arrival(p, schedule) == time
    assert validate.validate(p, schedule) == simple


hot = frozenset('H')
assert ours.REPEAT_RULE == 'OLD'
sa, ah, sb, bh = (link('S','A',0,20,2), link('A','H',2,20,1,((F(11),F(13)),)),
                  link('S','B',0,20,1), link('B','H',10,20,2))
p = Problem([sa, ah, sb, bh], 'S', hot, F(0), F(4), F(10),
            {'S': block(7,31,8), 'A': block(8,11,9)}, F(30), True, hot)
for first, second, head, expected in [(sa,ah,2,[(2,5)]),(sb,bh,3,[(10,18)])]:
    starts = ours.source_filter(p, first, ours.candidate_range(p,first,p.g))
    label = ours.Label(first,*starts[0],None)
    possible = ours.candidate_range(p,second,F(head))
    filtered = ours.buffer_filter(p,possible,label,second)
    print(first.id,starts,possible,filtered)
    assert filtered == expected
plan = ours.plan(p)
check(p,plan,[('SA',1),('AH',2)],7)
p2 = validate.commit(p,plan)._replace(g=F(1))
check(p2,ours.plan(p2),[('SB',5),('BH',10)],13)

# A full buffer at A forces the relaxed path to leave and come back.
cs = [link('S','A',0,1,1),link('A','B',1,2,1),link('B','A',4,5,1),
      link('A','H',5,6,1),link('S','H',8,9,1)]
q = Problem(cs,'S',hot,F(0),F(1),F(1),{'A':block(3,4,1)},F(12),True,hot)
relaxed = ours.backtrack(q,ours.search(q,frozenset()))
check(q,relaxed,[('SA',0),('AB',1),('BA',4),('AH',5)],7,False)
check(q,ours.plan(q),[('SH',8)],10)
