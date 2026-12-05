"""Regression checks for the fixture-specific continuous-time reference."""

import unittest
from fractions import Fraction as F

from src.experiments.dtn_validation.diagnostics.reached_prefix_independent_reference import (
    CASES, independent_reference, simple_paths,
)


class IndependentReferenceTest(unittest.TestCase):
    def test_all_simple_paths_and_continuous_intervals(self):
        base = CASES[0]
        self.assertEqual([[c.name for c in path] for path in simple_paths(base)],
                         [["s_a", "a_d"], ["s_b", "b_c", "c_a", "a_d"]])
        for mode, interval in ((False, ["4", "4"]), (True, ["3", "4"])):
            with self.subTest(cut_through=mode):
                result = independent_reference(base, mode)
                self.assertEqual(result["earliest_arrival"], "8")
                feasible = [r for r in result["routes"] if r["feasible"]]
                self.assertEqual(len(feasible), 1)
                self.assertEqual(feasible[0]["start_intervals"][1], interval)
                self.assertTrue(all(F(v) <= 1 for v in feasible[0]["buffer_peaks"].values()))

    def test_targeted_boundaries(self):
        expected = {
            "base": ("8", "8"),
            "background_ends_5_5": ("8", "8"),
            "background_ends_6_5": (None, None),
            "early_prefix_blocked": ("8", "8"),
            "b_c_window_ends_4": (None, "8"),
            "no_background": ("8", "8"),
        }
        for case in CASES:
            for mode, value in zip((False, True), expected[case.name]):
                with self.subTest(case=case.name, cut_through=mode):
                    self.assertEqual(independent_reference(case, mode)["earliest_arrival"], value)


if __name__ == "__main__":
    unittest.main()
