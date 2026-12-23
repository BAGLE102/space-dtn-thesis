#!/usr/bin/env python3
"""Ring Road 2×2 對比：本方法 / SR-CGR（sr1、sr10） × 收完才轉（SF）/ 邊收邊送（CT）。

沿用 run_ring_road.py 的拓樸、需求與模型（hot spot 無上限、送到任一 hot spot 即送達）。
演算法不改；Ring Road 傳播延遲為 0，REPEAT_RULE 設為既有選項 "C2"，避免零權重迴圈不終止。
可中斷續跑：同一 (buffer, flows, seed, method, ct) 已在輸出檔中就略過。
"""
import argparse, json, os, sys, time
from fractions import Fraction as Fr
from multiprocessing import Pool
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import run_ring_road as rr
from dtn import ours

HERE = os.path.dirname(os.path.abspath(__file__))
PLAN = os.path.join(HERE, "../../../tmp/topology_sources/RingRoad_16sats_Walker_6hotspots_simtime24hs_comrange1000km.txt")


def job(a):
    M, n, seed, method, ct = a
    ours.REPEAT_RULE = "C2"
    cs = rr.load_contacts(PLAN, Fr(1, 10))
    t0 = time.perf_counter()
    rows, peaks = rr.run_job(cs, seed, n, Fr(M), method, ct, 38350, Fr(86400))
    return dict(buffer_mb=M, flows=n, seed=seed, method=method, ct=ct, repeat_rule="C2",
                wall=time.perf_counter() - t0, delivered=sum(r["arr"] is not None for r in rows),
                total=len(rows), rows=rows, node_peak_mb=peaks)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--buffers", type=int, nargs="+", default=[3])
    ap.add_argument("--flows", type=int, nargs="+", default=[175])
    ap.add_argument("--seeds", type=int, nargs="+", default=list(range(1, 11)))
    ap.add_argument("--methods", nargs="+", default=["ours", "sr10", "sr1"])
    ap.add_argument("--workers", type=int, default=2)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    key = lambda r: (r["buffer_mb"], r["flows"], r["seed"], r["method"], r["ct"])
    done = {key(json.loads(l)) for l in open(a.out)} if os.path.exists(a.out) else set()
    jobs = [(M, n, s, m, ct) for M in a.buffers for n in a.flows for s in a.seeds
            for m in a.methods for ct in (False, True) if (M, n, s, m, ct) not in done]
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    with open(a.out, "a") as fh, Pool(a.workers) as p:
        for r in p.imap_unordered(job, jobs):
            fh.write(json.dumps(r) + "\n"); fh.flush()
            print(r["buffer_mb"], r["flows"], r["seed"], r["method"], "CT" if r["ct"] else "SF",
                  "%d/%d %.1fs" % (r["delivered"], r["total"], r["wall"]), flush=True)
