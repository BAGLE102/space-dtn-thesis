"""Reproduce the current reached[c] / no-node-revisit false negative.

This is a diagnostic, not a replacement search algorithm or an optimality proof.
Run: python -m src.experiments.dtn_validation.diagnostics.reached_prefix_counterexample
"""
from fractions import Fraction as F

from ..dtn.model import Contact, Curve, Problem, arrival
from ..dtn.ours import plan
from ..dtn.validate import validate


def problem(cut_through):
    def contact(name, u, v, start, end):
        return Contact(name, u, v, F(start), F(end), F(1), F(0), ())

    contacts = [
        contact("s_a", "S", "A", 0, 1),
        contact("a_b", "A", "B", 1, 2),
        contact("s_b", "S", "B", 3, 4),
        contact("b_c", "B", "C", 2, 5),
        contact("c_a", "C", "A", 6, 7),
        contact("a_d", "A", "D", 7, 8),
    ]
    # A is full during [2, 6), so the early S-A prefix cannot wait for A-D.
    occupancy = {"A": Curve([F(2), F(6)], [F(0), F(1)], [F(1), F(0)])}
    return Problem(contacts, "S", "D", F(0), F(1), F(1), occupancy, F(8), cut_through)


def main():
    for cut_through in (False, True):
        instance = problem(cut_through)
        by_id = {contact.id: contact for contact in instance.cs}
        witness = [(by_id[name], F(start)) for name, start in
                   [("s_b", 3), ("b_c", 4), ("c_a", 6), ("a_d", 7)]]
        found = plan(instance)
        valid = validate(instance, witness)
        print(f"cut_through={cut_through} search={found} "
              f"witness_valid={valid} witness_arrival={arrival(instance, witness)}")
        assert found is None and valid and arrival(instance, witness) == 8


if __name__ == "__main__":
    main()
