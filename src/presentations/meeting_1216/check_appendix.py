"""附錄每一頁的例子，用主程式核對：最早 s 是多少；buffer 上限剛好等於圖上最高點時可用、少一點就不可用。"""
import os, sys
from fractions import Fraction as F
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../experiments/dtn_validation"))
from dtn import ours
from dtn.model import Contact, Curve, Problem
# 名稱, S, r1, r2, 上一跳最晚 hi, 下一段開, 關, 預約, 期限, 圖上的 s（None＝不能用）, 圖上最高點
C = [("1", 5, 1, 1, 15, 10, 20, (), 99, 10, 0), ("2左", 5, 1, 1, 15, 13, 20, (), 99, 13, 0), ("2右", 5, 1, 1, 12, 13, 20, (), 99, 13, 1),
     ("3左", 5, 1, 1, 15, 10, 20, ((12, 13),), 99, 13, 0), ("3右", 5, 1, 1, 12, 10, 20, ((12, 13),), 99, 13, 1),
     ("4左", 5, 1, 1, 15, 11, 20, ((12, 13),), 99, 13, 0), ("4右", 5, 1, 1, 12, 11, 20, ((12, 13),), 99, 13, 1),
     ("5關閉", 5, 1, 1, 15, 10, 14, (), 99, None, 0), ("5期限", 5, 1, 1, 15, 10, 20, (), 14, None, 0), ("5預約", 5, 1, 1, 15, 10, 20, ((13, 16),), 99, None, 0),
     ("7", 4, 1, 2, 10, 0, 40, (), 99, 12, 2), ("8", 4, 2, 1, 10, 0, 40, (), 99, 10, 2), ("9", 4, 1, 2, 10, 0, 40, (), 99, 12, 2),
     ("10", 4, 1, 1, 10, 0, 40, (), 99, 10, 0), ("11", 4, 1, 1, 10, 12, 40, (), 99, 12, 2), ("12", 4, 1, 1, 10, 16, 40, (), 99, 16, 4)]
for n, S, r1, r2, hi, a, b, R, T, s, top in C:
    t1, t2 = F(S, r1), F(S, r2); D = max(F(0), t1 - t2)
    c1 = Contact(1, "A", "B", F(10), F(hi) + t1, F(r1), F(0), ())
    c2 = Contact(2, "B", "C", F(a), F(b), F(r2), F(0), tuple((F(x), F(y)) for x, y in R))
    O = {"B": Curve([F(0), F(60)], [F(0), F(0)], [F(0), F(0)])}
    def go(M):
        P = Problem([c1, c2], "A", "C", F(0), F(S), F(M), O, F(T), True, frozenset({"C"}))
        parts = ours.candidate_range(P, c2, F(10) + D)
        return parts, ours.buffer_filter(P, parts, ours.Label(c1, F(10), F(hi), None), c2) if parts else []
    has = lambda seg: any(x <= s <= y for x, y in seg)
    if s is None:
        assert not go(100)[0], n; print(n, "不能用"); continue
    parts, ok = go(top); assert parts[0][0] == s, (n, parts); assert has(ok), (n, ok)
    if top: assert not has(go(F(top) - F(1, 100))[1]), n
    print(n, "最早 s", s, "最高", top)
print("全部一致")
