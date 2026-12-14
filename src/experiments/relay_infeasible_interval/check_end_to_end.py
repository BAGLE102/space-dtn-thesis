"""第 3 關：整個規劃流程換成禁止區間法，和既有結果（現行 solver 與 1/16 格點 oracle）逐包比對。"""
import os
import sys, json, time
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "dtn_validation"))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fractions import Fraction as Fr
import dtn.ours as ours
from dtn import topology, validate as V
from dtn.model import arrival
from smart3 import smart_filter3 as smart_filter2  # 不可行區間法（視窗版）
ours.buffer_filter = smart_filter2            # 只換中繼的 Buffer 判定，其餘完全不動
ref = {}
for line in open(os.path.join(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "dtn_validation"), "results_20261207_legal", "val_ct.jsonl")):
    r = json.loads(line); ref[(r["case"], r["bundle"])] = r
cfg = json.load(open(os.path.join(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "dtn_validation"), "config.json")))["validation"]
st = dict(bundles=0, same_as_old=0, diff_old=0, later=0, earlier=0, same_oracle=0, missed=0, extra=0, both_none=0, replay_fail=0)
t = time.perf_counter()
for seed in range(cfg["first_seed"], cfg["first_seed"] + cfg["cases"]):
    P, bundles = topology.small_case(seed, legal=True)
    P = P._replace(ct=True)
    for idx, (u, v, g) in enumerate(bundles):
        P = P._replace(src=u, dst=v, g=g)
        sch = ours.plan(P)
        a = float(arrival(P, sch)) if sch else None
        ok = V.validate(P, sch) if sch else None
        r = ref[(seed, idx)]
        st["bundles"] += 1
        st["same_as_old" if a == r["ours"] else "diff_old"] += 1
        o = r["oracle"]
        if a is None and o is None: st["both_none"] += 1
        elif a is None: st["missed"] += 1
        elif o is None: st["extra"] += 1
        elif a > o + 1e-9: st["later"] += 1
        elif a < o - 1e-9: st["earlier"] += 1
        else: st["same_oracle"] += 1
        if ok is False: st["replay_fail"] += 1
        if sch and ok: P = V.commit(P, sch)
print(st, "sec %.1f" % (time.perf_counter() - t), "cases", cfg["cases"])
