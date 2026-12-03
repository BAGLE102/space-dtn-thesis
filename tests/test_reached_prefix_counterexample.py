"""Independent checks for the known reached[c] / no-revisit counterexample.

The witness check deliberately does not call dtn.validate or the search's
feasibility helpers. It covers this fixed case, not general correctness.
"""

from fractions import Fraction as F
import unittest

from src.experiments.dtn_validation.diagnostics.reached_prefix_counterexample import problem
from src.experiments.dtn_validation.dtn.ours import plan


def check_independent_witness(cut_through):
    p = problem(cut_through)
    contacts = {c.id: c for c in p.cs}
    route = [(contacts[name], F(start)) for name, start in
             [("s_b", 3), ("b_c", 4), ("c_a", 6), ("a_d", 7)]]

    nodes = ["S"] + [c.v for c, _ in route]
    assert len(nodes) == len(set(nodes))
    assert nodes[-1] == "D"
    assert all(c.u == nodes[i] for i, (c, _) in enumerate(route))
    assert all(c.a <= s and s + p.S / c.r <= c.b for c, s in route)
    assert all(not c.F for c, _ in route)

    # All hops have rate 1, delay 0, and duration 1. Each relay starts
    # transmitting at or after it has received the complete bundle.
    assert all(route[i][1] >= route[i - 1][1] + 1
               for i in range(1, len(route)))
    assert route[-1][1] + 1 == p.T == 8

    def ramp(t, start):
        return min(F(1), max(F(0), t - start))

    def own(node, t):
        if node == "S":
            return F(1) - ramp(t, 3) if 0 <= t <= 4 else F(0)
        if node == "D":
            return ramp(t, 7) if 7 <= t < 8 else F(0)
        incoming = next(s for c, s in route if c.v == node)
        outgoing = next(s for c, s in route if c.u == node)
        return ramp(t, incoming) - ramp(t, outgoing) if incoming <= t <= outgoing + 1 else F(0)

    # Check every linear segment and both sides of each discontinuity.
    knots = [F(i) for i in range(9)]
    samples = knots + [(a + b) / 2 for a, b in zip(knots, knots[1:])]
    for node in nodes:
        for t in samples:
            background = F(1) if node == "A" and 2 <= t < 6 else F(0)
            assert 0 <= own(node, t)
            assert background + own(node, t) <= p.M


class ReachedPrefixCounterexampleTest(unittest.TestCase):
    def test_independent_witness_is_feasible(self):
        for cut_through in (False, True):
            with self.subTest(cut_through=cut_through):
                check_independent_witness(cut_through)

    @unittest.expectedFailure
    def test_search_finds_witness_store_and_forward(self):
        self.assertIsNotNone(plan(problem(False)))

    @unittest.expectedFailure
    def test_search_finds_witness_cut_through(self):
        self.assertIsNotNone(plan(problem(True)))


if __name__ == "__main__":
    unittest.main()
