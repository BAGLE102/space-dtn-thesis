"""統計 DSSR 需要第二輪以上（第一輪放寬搜尋找到的路徑有重複節點）的包數。用法：
python3 count_dssr_rounds.py validation
python3 count_dssr_rounds.py ring FLOWS SEED M
python3 count_dssr_rounds.py random TOPO N M SEED
"""
import os, sys, json, time
DV = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "dtn_validation")
RI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, DV)
from fractions import Fraction as Fr
import dtn.ours as ours
from dtn import validate as V, topology
from dtn.model import Problem
calls = [0]
_search = ours.search
def se(P, theta=None):
    calls[0] += 1
    return _search(P, theta)
ours.search = se
st = dict(bundles=0, accepted=0, rounds_gt1=0, max_rounds=0)
def run(P):
    calls[0] = 0
    sch = ours.plan(P)
    st["bundles"] += 1
    st["rounds_gt1"] += calls[0] > 1
    st["max_rounds"] = max(st["max_rounds"], calls[0])
    if sch and V.validate(P, sch):
        st["accepted"] += 1
        return V.commit(P, sch)
    return P
t0 = time.perf_counter()
mode = sys.argv[1]
if mode == "validation":
    cfg = json.load(open(os.path.join(DV, "config.json")))["validation"]
    for seed in range(cfg["first_seed"], cfg["first_seed"] + cfg["cases"]):
        P, bundles = topology.small_case(seed, legal=True)
        P = P._replace(ct=True)
        for u, v, g in bundles:
            P = run(P._replace(src=u, dst=v, g=g))
    st.update(case="validation")
elif mode == "ring":
    from run_ring_road import load_contacts, demands, HOT
    flows, seed, M = int(sys.argv[2]), int(sys.argv[3]), float(sys.argv[4])
    cs = load_contacts(os.path.join(RI, "..", "..", "..", "tmp", "topology_sources", "RingRoad_16sats_Walker_6hotspots_simtime24hs_comrange1000km.txt"), Fr(1, 10))
    P = Problem(cs, None, None, Fr(0), Fr(1), Fr(M), {}, Fr(86400), True, frozenset(HOT))
    for u, v, g, S in demands(seed, flows, 38350):
        P = run(P._replace(src=u, dst=frozenset(HOT), g=g, S=S))
    st.update(case="ring", flows=flows, seed=seed, M=M)
else:
    topo, N, M, seed = sys.argv[2], int(sys.argv[3]), float(sys.argv[4]), int(sys.argv[5])
    cfg = json.load(open(os.path.join(DV, "config.json")))["performance"]["topologies"][topo]
    params = {k: cfg[k] for k in ("nodes", "contacts", "horizon", "min_len", "max_len", "rates", "delays")}
    cs = topology.random_contacts(seed, **params)
    P = Problem(cs, None, None, Fr(0), Fr(1), Fr(M), {}, Fr(cfg["horizon"]), True)
    for u, v, g in topology.random_bundles(seed, N, cfg["nodes"], cfg["release"]):
        P = run(P._replace(src=u, dst=v, g=g))
    st.update(case="random", topo=topo, M=M, seed=seed)
st["sec"] = round(time.perf_counter() - t0, 1)
print(json.dumps(st))
