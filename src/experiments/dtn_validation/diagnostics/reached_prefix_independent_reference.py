"""Exact, fixture-specific reference for the reached[c] counterexample.

No search, candidate, oracle, or validate helper is imported by the reference.
All contacts last one second at rate one. Except B->C, each start window is a
singleton. This lets the reference represent every possible B->C start as a
closed rational interval; it is not a general continuous-time oracle.

Run: python -m src.experiments.dtn_validation.diagnostics.reached_prefix_independent_reference
"""

import argparse
import inspect
import json
import sys
from dataclasses import dataclass
from fractions import Fraction as F
from pathlib import Path
from typing import Optional


def q(value):
    return str(value)


@dataclass(frozen=True)
class Contact:
    name: str
    u: str
    v: str
    a: F
    b: F


@dataclass(frozen=True)
class Case:
    name: str
    contacts: tuple
    background_start: Optional[F]
    background_end: Optional[F]
    deadline: F = F(8)


def make_case(name, background_start=F(2), background_end=F(6), bc_end=F(5)):
    def c(label, u, v, a, b):
        return Contact(label, u, v, F(a), F(b))
    return Case(name, (
        c("s_a", "S", "A", 0, 1),
        c("a_b", "A", "B", 1, 2),
        c("s_b", "S", "B", 3, 4),
        c("b_c", "B", "C", 2, bc_end),
        c("c_a", "C", "A", 6, 7),
        c("a_d", "A", "D", 7, 8),
    ), background_start, background_end)


CASES = (
    make_case("base"),
    make_case("background_ends_5_5", background_end=F(11, 2)),
    make_case("background_ends_6_5", background_end=F(13, 2)),
    make_case("early_prefix_blocked", background_start=F(0)),
    make_case("b_c_window_ends_4", bc_end=F(4)),
    make_case("no_background", background_start=None, background_end=None),
)


def simple_paths(case):
    out = []

    def visit(node, seen, path):
        if node == "D":
            out.append(tuple(path))
            return
        for contact in case.contacts:
            if contact.u == node and contact.v not in seen:
                visit(contact.v, seen | {contact.v}, path + [contact])

    visit("S", {"S"}, [])
    return out


def ramp(t, start):
    return min(F(1), max(F(0), t - start))


def occupancy(case, route, starts, node, t, side):
    """Return background + own at an event's left/right limit."""
    background = F(0)
    if node == "A" and case.background_start is not None:
        left = t > case.background_start and t <= case.background_end
        right = t >= case.background_start and t < case.background_end
        background = F(1) if (left if side == "left" else right) else F(0)

    if node == "S":
        active = t > 0 or (t == 0 and side == "right")
        own = F(1) - ramp(t, starts[0]) if active and t <= starts[0] + 1 else F(0)
    elif node == "D":
        arrival = starts[-1] + 1
        active = t < arrival or (t == arrival and side == "left")
        own = ramp(t, starts[-1]) if active else F(0)
    else:
        incoming = next(starts[i] for i, c in enumerate(route) if c.v == node)
        outgoing = next(starts[i] for i, c in enumerate(route) if c.u == node)
        own = ramp(t, incoming) - ramp(t, outgoing)
    return background + own


def buffer_peaks(case, route, starts):
    knots = {F(0), case.deadline}
    for s in starts:
        knots.update((s, s + 1))
    if case.background_start is not None:
        knots.update((case.background_start, case.background_end))
    nodes = {"S", "D"} | {c.u for c in route} | {c.v for c in route}
    peaks = {}
    for node in sorted(nodes):
        values = [occupancy(case, route, starts, node, t, side)
                  for t in knots for side in ("left", "right")]
        peaks[node] = max(values)
    return peaks


def reference_route(case, route, cut_through):
    # Continuous start domains: contact [a,b] and duration 1 give [a,b-1].
    lo = [c.a for c in route]
    hi = [c.b - 1 for c in route]
    lag = F(0) if cut_through else F(1)
    for i in range(1, len(route)):
        lo[i] = max(lo[i], lo[i - 1] + lag)
    for i in range(len(route) - 2, -1, -1):
        hi[i] = min(hi[i], hi[i + 1] - lag)
    if any(a > b for a, b in zip(lo, hi)):
        return {"path": [c.name for c in route], "feasible": False,
                "reason": "contact/forwarding timing"}

    # The only free variable in this fixture is B->C. The remaining starts
    # are pinned, including both A hops. Equal rates and forwarding precedence
    # keep own occupancy in [0,1] at every other node for every free start.
    assert all(lo[i] == hi[i] for i, c in enumerate(route) if c.name != "b_c")
    starts = lo
    checkpoints = [lo, hi, [(a + b) / 2 for a, b in zip(lo, hi)]]
    checked_peaks = [buffer_peaks(case, route, point) for point in checkpoints]
    peaks = checked_peaks[0]
    if any(value > 1 or value < 0 for node_peaks in checked_peaks
           for value in node_peaks.values()):
        return {"path": [c.name for c in route], "feasible": False,
                "reason": "buffer", "peak_at_lower_start": {n: q(v) for n, v in peaks.items()}}
    arrival = starts[-1] + 1
    if arrival > case.deadline:
        return {"path": [c.name for c in route], "feasible": False, "reason": "deadline"}
    return {
        "path": [c.name for c in route], "feasible": True,
        "start_intervals": [[q(a), q(b)] for a, b in zip(lo, hi)],
        "witness": [{"contact": c.name, "from": c.u, "to": c.v,
                     "start": q(s), "send_done": q(s + 1), "receive_done": q(s + 1)}
                    for c, s in zip(route, starts)],
        "buffer_peaks": {n: q(v) for n, v in peaks.items()},
        "arrival": q(arrival),
    }


def independent_reference(case, cut_through):
    routes = [reference_route(case, path, cut_through) for path in simple_paths(case)]
    feasible = [r for r in routes if r["feasible"]]
    best = min((F(r["arrival"]) for r in feasible), default=None)
    return {"simple_path_count": len(routes), "routes": routes,
            "earliest_arrival": q(best) if best is not None else None}


def current_search_with_trace(case, cut_through):
    # Adapter only. The independent reference above never imports these modules.
    from ..dtn import ours
    from ..dtn.model import Contact as CurrentContact, Curve, Problem

    contacts = [CurrentContact(c.name, c.u, c.v, c.a, c.b, F(1), F(0), ())
                for c in case.contacts]
    occupancy = {}
    if case.background_start is not None:
        occupancy["A"] = Curve([case.background_start, case.background_end],
                               [F(0), F(1)], [F(1), F(0)])
    p = Problem(contacts, "S", "D", F(0), F(1), F(1), occupancy,
                case.deadline, cut_through)

    source, first_line = inspect.getsourcelines(ours.search)
    checkpoint = first_line + next(i for i, line in enumerate(source)
                                   if "if not new:" in line)
    events = []

    def trace(frame, event, arg):
        if frame.f_code.co_filename == ours.__file__ and event == "line" and frame.f_lineno == checkpoint:
            state = frame.f_locals
            c = state.get("c")
            if c is not None and c.id == "b_c":
                pred = state.get("pred")
                prefix = []
                while pred is not None:
                    prefix.append(pred.c.id)
                    pred = pred.pred
                events.append({"contact": c.id, "prefix": list(reversed(prefix)),
                               "candidate": [[q(a), q(b)] for a, b in state["parts"]],
                               "reached_before": [[q(a), q(b)] for a, b in state["done"]],
                               "inserted": [[q(a), q(b)] for a, b in state["new"]]})
        return trace

    previous = sys.gettrace()
    try:
        sys.settrace(trace)
        schedule = ours.plan(p)
    finally:
        sys.settrace(previous)
    return {"found": schedule is not None,
            "arrival": q(schedule[-1][1] + 1) if schedule else None,
            "b_c_insert_trace": events}


def serial_case(case):
    return {"name": case.name, "bundle": {"src": "S", "dst": "D", "g": "0",
            "size": "1", "buffer_limit": "1", "deadline": q(case.deadline)},
            "contacts": [{"id": c.name, "u": c.u, "v": c.v, "a": q(c.a),
                          "b": q(c.b), "rate": "1", "delay": "0", "reservations": []}
                         for c in case.contacts],
            "A_background_full": [q(case.background_start), q(case.background_end)]
            if case.background_start is not None else None}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", type=Path,
                        default=Path("docs/review/reached_prefix_reference_results_20261205.json"))
    args = parser.parse_args()
    results = []
    for case in CASES:
        modes = {}
        for cut_through in (False, True):
            mode = "cut_through" if cut_through else "store_and_forward"
            reference = independent_reference(case, cut_through)
            current = current_search_with_trace(case, cut_through)
            modes[mode] = {"reference": reference, "current": current,
                           "feasibility_mismatch": (reference["earliest_arrival"] is not None)
                                                    != current["found"]}
            print(case.name, mode, "reference", reference["earliest_arrival"],
                  "search", current["arrival"])
        results.append({"input": serial_case(case), "modes": modes})
    args.out.parent.mkdir(parents=True, exist_ok=True)
    with args.out.open("w", encoding="utf-8", newline="\n") as stream:
        json.dump({"scope": "fixture-specific exact continuous intervals", "cases": results},
                  stream, ensure_ascii=False, indent=2)
        stream.write("\n")
    print("saved", args.out)


if __name__ == "__main__":
    main()
