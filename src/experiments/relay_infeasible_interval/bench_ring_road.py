"""Ring Road（學長論文設定）上比較三種中繼 Buffer 判定：切點法、禁止區間法、禁止區間法＋Q_max 粗算。"""
import os
import sys, json, time
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "dtn_validation"))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fractions import Fraction as Fr
import dtn.ours as ours
from dtn import validate as V
from dtn.model import Problem, arrival, Curve, lag, ramp
from run_ring_road import load_contacts, demands, HOT
from smart3 import smart_filter3

OLD = ours.buffer_filter_cut          # 切點法（2026-12-15 起主程式改用新方法，這裡明確指定舊方法）
PLAN = os.environ.get("RING_ROAD_PLAN", os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "tmp", "topology_sources", "RingRoad_16sats_Walker_6hotspots_simtime24hs_comrange1000km.txt"))

def make(method, st):
    def f(P, parts, L1, c2):
        t0 = time.perf_counter()
        if method == "old":
            r = OLD(P, parts, L1, c2)
        elif L1.c.v in P.free:
            r = sorted(parts)
        else:
            O = P.O.get(L1.c.v, Curve())
            c1 = L1.c; d1, d2 = P.S / c1.r, P.S / c2.r
            clamp = L1.hi + c1.d + lag(P, c1, c2)
            qU = P.S * (1 - min(c1.r, c2.r) / max(c1.r, c2.r))
            fast, slow = [], []
            for lo, hi in parts:
                q = qU if (method == "newq" and hi <= clamp) else P.S     # Q_max 粗算只用在沒被卡住的部分
                (fast if O.peak(L1.lo + c1.d, hi + d2) + q <= P.M else slow).append((lo, hi))
            st["slow"] += len(slow)
            r = sorted(fast + (smart_filter3(P, slow, L1, c2) if slow else []))
        st["fsec"] += time.perf_counter() - t0; st["calls"] += 1
        return r
    return f

def run(flows, seed, M, method):
    cs = load_contacts(PLAN, Fr(1, 10))
    P = Problem(cs, None, None, Fr(0), Fr(1), Fr(M), {}, Fr(86400), True, frozenset(HOT))
    st = dict(fsec=0.0, calls=0, slow=0)
    ours.buffer_filter = make(method, st)
    rows, t0 = [], time.perf_counter()
    for i, (u, v, g, S) in enumerate(demands(seed, flows, 38350)):
        P = P._replace(src=u, dst=frozenset(HOT), g=g, S=S)
        t = time.perf_counter(); sch = ours.plan(P); sec = time.perf_counter() - t
        ok = V.validate(P, sch) if sch else None
        if sch and ok:
            rows.append(dict(g=float(g), S=float(S), arr=float(arrival(P, sch)), hops=len(sch), sec=sec))
            P = V.commit(P, sch)
        else:
            rows.append(dict(g=float(g), S=float(S), arr=None, hops=None, sec=sec, bad=ok is False))
    ours.buffer_filter = OLD
    peak = max((float(cv.global_peak()[0]) for n, cv in P.O.items() if n not in HOT), default=0.0)
    return dict(flows=flows, seed=seed, M=M, method=method, wall=round(time.perf_counter() - t0, 3),
                fsec=round(st["fsec"], 3), calls=st["calls"], slow=st["slow"], peak=peak, rows=rows)

if __name__ == "__main__":
    a = sys.argv
    print(json.dumps(run(int(a[1]), int(a[2]), float(a[3]), a[4])), flush=True)
