"""2026-12-07：plan 的 decremental state space relaxation 與 Buffer 無上限節點。

1. plan（theta 逐步加大）與 search(P)（一開始就記全部節點）的最早到達相同。
2. 註解版 src/algorithm 與實驗版 dtn 的結果相同。
3. 目的地在 free 裡時，目的地的 Buffer 不再限制；格點 oracle 用同一組 validate 規則對照。
4. 目的地為節點集合時，到達任一節點即算送達（hot spot）：不晚於各別指定目的地的最早者，
   且不晚於格點 oracle。路徑碰到第一個目的地就結束，目的地不當中繼；
   目的地 Buffer 無上限時（hot spot 的實際設定），不晚於各別指定目的地的最早者。
"""
import unittest
from fractions import Fraction as Fr

from src.algorithm import ours as annotated
from src.experiments.dtn_validation.dtn import oracle, ours, topology, validate as V
from src.experiments.dtn_validation.dtn.model import Contact, Curve, Problem, arrival, is_dst


def cases(n, ct):
    for seed in range(1, n + 1):
        P, bundles = topology.small_case(seed)
        P = P._replace(ct=ct)
        for u, v, g in bundles:
            P = P._replace(src=u, dst=v, g=g)
            yield seed, P
            sch = ours.plan(P)
            if sch and V.validate(P, sch):
                P = V.commit(P, sch)


class DssrTest(unittest.TestCase):
    def test_plan_matches_full_search(self):
        for ct in (False, True):
            for seed, P in cases(400, ct):
                with self.subTest(seed=seed, ct=ct):
                    sch = ours.plan(P)
                    goal = ours.search(P)
                    full = ours.backtrack(P, goal) if goal else None
                    self.assertEqual(sch is None, full is None)
                    if sch:
                        self.assertTrue(V.validate(P, sch))
                        self.assertEqual(arrival(P, sch), arrival(P, full))

    def test_annotated_copy_matches(self):
        for ct in (False, True):
            for seed, P in cases(200, ct):
                with self.subTest(seed=seed, ct=ct):
                    a, b = ours.plan(P), annotated.plan(P)
                    self.assertEqual(a, b)


class FreeNodeTest(unittest.TestCase):
    def problem(self, free):
        # S → D 一條連線；D 的背景占用已滿，有上限時送不進去
        cs = [Contact("s_d", "S", "D", Fr(0), Fr(10), Fr(1), Fr(0), ())]
        O = {"D": Curve([Fr(0), Fr(20)], [Fr(0), Fr(5)], [Fr(5), Fr(0)])}
        return Problem(cs, "S", "D", Fr(0), Fr(2), Fr(5), O, Fr(30), True, frozenset(free))

    def test_destination_limit_blocks(self):
        self.assertIsNone(ours.plan(self.problem(())))

    def test_free_destination(self):
        P = self.problem({"D"})
        sch = ours.plan(P)
        self.assertIsNotNone(sch)
        self.assertTrue(V.validate(P, sch))
        self.assertEqual(arrival(P, sch), oracle.earliest(P))

    def test_free_destination_random(self):
        for ct in (False, True):
            for seed, P in cases(300, ct):
                P = P._replace(free=frozenset({P.dst}))
                with self.subTest(seed=seed, ct=ct):
                    sch = ours.plan(P)
                    o = oracle.earliest(P)
                    if sch is None:
                        self.assertIsNone(o)
                        continue
                    self.assertTrue(V.validate(P, sch))
                    self.assertTrue(o is None or arrival(P, sch) <= o)


class AnycastTest(unittest.TestCase):
    def test_any_target(self):
        for ct in (False, True):
            for free in (False, True):
                for seed, P in cases(300, ct):
                    others = sorted({c.v for c in P.cs} - {P.src, P.dst})
                    if not others:
                        continue
                    targets = frozenset({P.dst, others[seed % len(others)]})
                    Q = P._replace(dst=targets, free=targets if free else frozenset())
                    with self.subTest(seed=seed, ct=ct, free=free):
                        sch = ours.plan(Q)
                        o = oracle.earliest(Q)
                        singles = []
                        for t in targets:
                            one = ours.plan(Q._replace(dst=t))
                            if one:
                                singles.append(arrival(Q, one))
                        if sch is None:
                            self.assertIsNone(o)
                            self.assertEqual(singles, [])
                            continue
                        self.assertTrue(V.validate(Q, sch))
                        self.assertIn(sch[-1][0].v, targets)
                        a = arrival(Q, sch)
                        self.assertTrue(o is None or a <= o)
                        self.assertTrue(all(not is_dst(Q, c.u) for c, _ in sch))
                        if free:
                            self.assertTrue(singles and a <= min(singles))
                        self.assertEqual(sch, annotated.plan(Q))


if __name__ == "__main__":
    unittest.main()
