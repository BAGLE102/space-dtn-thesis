"""2026-12-15 主程式換成新方法＋方案 C 後的回歸核對：每次 Buffer 判定同時算新方法與切點法逐次比對，並與既有結果逐包比對到達時間。"""
import os, sys, json, time
DV = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "dtn_validation")
sys.path.insert(0, DV)
import dtn.ours as ours
ours.REPEAT_RULE = os.environ.get("RULE", "OLD")
from dtn import topology, validate as V
from dtn.model import arrival
cmp = dict(src_calls=0, src_diff=0, relay_calls=0, relay_diff=0)
new_src, new_rel = ours.source_filter, ours.buffer_filter
def src_w(P, c, parts):
    a = new_src(P, c, parts); b = ours.merge(ours.source_filter_cut(P, c, parts))
    cmp["src_calls"] += 1; cmp["src_diff"] += ours.merge(a) != b
    return a
def rel_w(P, parts, L1, c2):
    a = new_rel(P, parts, L1, c2); b = ours.merge(ours.buffer_filter_cut(P, parts, L1, c2))
    cmp["relay_calls"] += 1; cmp["relay_diff"] += ours.merge(a) != b
    if ours.merge(a) != b and cmp["relay_diff"] <= 3: print("RELAY DIFF", a, b)
    return a
ours.source_filter, ours.buffer_filter = src_w, rel_w
ref = {}
for line in open(os.path.join(DV, "results_20261207_legal", "val_ct.jsonl")):
    r = json.loads(line); ref[(r["case"], r["bundle"])] = r
cfg = json.load(open(os.path.join(DV, "config.json")))["validation"]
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
print(st, cmp, "sec %.1f" % (time.perf_counter() - t))
