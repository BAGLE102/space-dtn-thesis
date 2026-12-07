"""2026-12-07：背景合法前提。

背景一開始每一刻都 ≤ M，之後只寫入驗證通過的排程，則背景永遠 ≤ M（歸納：own > 0 的時刻
已檢查 O + own ≤ M；own = 0 的時刻就是原本的背景）。這裡在 legal=True 的小案例上逐包確認。
"""
import unittest

from src.experiments.dtn_validation.dtn import ours, topology, validate as V


class LegalBackgroundTest(unittest.TestCase):
    def test_generator_is_legal(self):
        for seed in range(1, 3001):
            P, _ = topology.small_case(seed, legal=True)
            for n, cv in P.O.items():
                self.assertLessEqual(cv.global_peak()[0], P.M, (seed, n))

    def test_commits_keep_background_legal(self):
        for ct in (False, True):
            for seed in range(1, 501):
                P, bundles = topology.small_case(seed, legal=True)
                P = P._replace(ct=ct)
                for u, v, g in bundles:
                    P = P._replace(src=u, dst=v, g=g)
                    sch = ours.plan(P)
                    if sch and V.validate(P, sch):
                        P = V.commit(P, sch)
                        for n, cv in P.O.items():
                            with self.subTest(seed=seed, ct=ct, node=n):
                                self.assertLessEqual(cv.global_peak()[0], P.M)


if __name__ == "__main__":
    unittest.main()
