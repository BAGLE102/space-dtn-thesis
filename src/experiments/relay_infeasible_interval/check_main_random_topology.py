"""2026-12-15 主程式換成新方法＋方案 C 後的回歸核對：每次 Buffer 判定同時算新方法與切點法逐次比對，並與既有結果逐包比對到達時間。"""
import os, sys, json, time
DV = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "dtn_validation")
RI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, DV)
from fractions import Fraction as Fr
import dtn.ours as ours
ours.REPEAT_RULE = os.environ.get("RULE", "OLD")
from dtn import topology, validate as V
from dtn.model import Problem, arrival
topo, N, M, seed = sys.argv[1], int(sys.argv[2]), float(sys.argv[3]), int(sys.argv[4])
cmp = dict(src=0, src_diff=0, relay=0, relay_diff=0, repeats=0)
ns, nr, npl = ours.source_filter, ours.buffer_filter, ours.search
def sw(P, c, parts):
    a = ns(P, c, parts); cmp["src"] += 1; cmp["src_diff"] += ours.merge(a) != ours.merge(ours.source_filter_cut(P, c, parts)); return a
def rw(P, parts, L1, c2):
    a = nr(P, parts, L1, c2); cmp["relay"] += 1; cmp["relay_diff"] += ours.merge(a) != ours.merge(ours.buffer_filter_cut(P, parts, L1, c2)); return a
def se(P, theta=None):
    g = npl(P, theta); cmp["repeats"] += isinstance(g, ours.Repeat); return g
ours.source_filter, ours.buffer_filter, ours.search = sw, rw, se
cfg = json.load(open(os.path.join(DV, "config.json")))["performance"]["topologies"][topo]
params = {k: cfg[k] for k in ("nodes", "contacts", "horizon", "min_len", "max_len", "rates", "delays")}
cs = topology.random_contacts(seed, **params)
bundles = topology.random_bundles(seed, N, cfg["nodes"], cfg["release"])
P = Problem(cs, None, None, Fr(0), Fr(1), Fr(M), {}, Fr(cfg["horizon"]), True)
arr, fail, t0 = [], 0, time.perf_counter()
for u, v, g in bundles:
    P = P._replace(src=u, dst=v, g=g)
    sch = ours.plan(P)
    if sch and not V.validate(P, sch): fail += 1; sch = None
    arr.append(float(arrival(P, sch)) if sch else None)
    if sch: P = V.commit(P, sch)
old = None
for line in open(os.path.join(RI, "results", "random_topology_cut_point.jsonl")):
    r = json.loads(line)
    if r["topo"] == topo and r["N"] == N and r["M"] == M and r["seed"] == seed: old = r["arr"]
print(json.dumps(dict(topo=topo, M=M, seed=seed, sec=round(time.perf_counter() - t0, 1), replay_fail=fail,
      same_arrivals=(old == arr), n_diff=None if old is None else sum(a != b for a, b in zip(old, arr)), **cmp)))
