"""兩種中繼 Buffer 判定在較大隨機拓樸上的比較（同一批拓樸、同一批 bundle、逐包提交）。"""
import os
import sys, json, time
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "dtn_validation"))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fractions import Fraction as Fr
import dtn.ours as ours
from dtn import topology, validate as V
from dtn.model import Problem, arrival, Curve, lag
from smart3 import smart_filter3 as smart_filter2  # 不可行區間法（視窗版）

OLD = ours.buffer_filter_cut          # 切點法（2026-12-15 起主程式改用新方法，這裡明確指定舊方法）
cfg = json.load(open(os.path.join(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "dtn_validation"), "config.json")))["performance"]

def make_new(stat):
    def f(P, parts, L1, c2):
        t0 = time.perf_counter()
        if L1.c.v in P.free:
            stat["filter_sec"] += time.perf_counter() - t0
            return sorted(parts)
        O = P.O.get(L1.c.v, Curve())
        d2 = P.S / c2.r
        fast = [(lo, hi) for lo, hi in parts if O.peak(L1.lo + L1.c.d, hi + d2) + P.S <= P.M]
        slow = [(lo, hi) for lo, hi in parts if (lo, hi) not in fast]
        stat["slow_parts"] += len(slow)
        st = {}
        res = smart_filter2(P, slow, L1, c2, st) if slow else []
        stat["filter_sec"] += time.perf_counter() - t0
        stat["work"] += st.get("calc", 0)
        return sorted(fast + res)
    return f

def make_old(stat):
    def f(P, parts, L1, c2):
        O = P.O.get(L1.c.v, Curve())
        d1, d2, dl = P.S / L1.c.r, P.S / c2.r, L1.c.d
        gap = lag(P, L1.c, c2)
        tc0 = time.perf_counter()
        for lo, hi in parts:                       # 只計數，不影響結果
            if L1.c.v in P.free or O.peak(L1.lo + dl, hi + d2) + P.S <= P.M:
                continue
            stat["slow_parts"] += 1
            verts = O.between(L1.lo + dl, hi + d2)
            b = {L1.hi + dl + gap, L1.hi + dl + d1}
            for x in verts: b |= {x, x - d2, x + gap, x + gap - d1}
            stat["work"] += len({v for v in b if lo < v < hi} | {lo, hi})
        stat["count_sec"] += time.perf_counter() - tc0
        t = time.perf_counter(); r = OLD(P, parts, L1, c2); stat["filter_sec"] += time.perf_counter() - t
        return r
    return f

def timed(fn, stat):
    def g(*a):
        stat["calls"] += 1
        return fn(*a)
    return g

def run(topo, N, M, seed, method):
    tc = cfg["topologies"][topo]
    params = {k: tc[k] for k in ("nodes", "contacts", "horizon", "min_len", "max_len", "rates", "delays")}
    cs = topology.random_contacts(seed, **params)
    bundles = topology.random_bundles(seed, N, tc["nodes"], tc["release"])
    P = Problem(cs, None, None, Fr(0), Fr(1), Fr(M), {}, Fr(tc["horizon"]), True)
    stat = dict(calls=0, slow_parts=0, work=0, filter_sec=0.0, count_sec=0.0)
    inner = make_old(stat) if method == "old" else make_new(stat)
    ours.buffer_filter = timed(inner, stat)
    arr, t0, fail, maxv = [], time.perf_counter(), 0, 0
    for u, v, g in bundles:
        P = P._replace(src=u, dst=v, g=g)
        sch = ours.plan(P)
        if sch and not V.validate(P, sch): fail += 1; sch = None
        arr.append(float(arrival(P, sch)) if sch else None)
        if sch: P = V.commit(P, sch)
    ours.buffer_filter = OLD
    maxv = max((len(c.ts) for c in P.O.values()), default=0)
    return dict(topo=topo, N=N, M=M, seed=seed, method=method, total_sec=round(time.perf_counter() - t0 - stat["count_sec"], 3),
                filter_sec=round(stat["filter_sec"], 3), calls=stat["calls"], slow_parts=stat["slow_parts"],
                work=stat["work"], delivered=sum(a is not None for a in arr), replay_fail=fail,
                max_bg_vertices=maxv, arr=arr)

if __name__ == "__main__":
    topo, N, M, seed, method = sys.argv[1], int(sys.argv[2]), float(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
    r = run(topo, N, M, seed, method)
    print(json.dumps(r))
