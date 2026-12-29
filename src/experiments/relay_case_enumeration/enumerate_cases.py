#!/usr/bin/env python3
"""把中繼節點可能遇到的狀況全部列出來，逐一和標準答案比對。

列舉（全部組合，不抽樣）：速率 4 × 延遲 2 × 上一跳可延多久 3 × 下一段開啟 4 × 關閉 2 × 期限 2 × 預約 6 × 背景 729。
檢查：
1. 分類：每個出發時間 s 是否剛好落在表的一列（沒有漏、沒有重複）。
2. 答案：主程式（ours.candidate_range + buffer_filter）與 truth.c 逐一試的結果是否相同。
"""
import collections, ctypes, itertools, json, os, subprocess, sys, tempfile
from fractions import Fraction as Fr
from multiprocessing import Pool
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "../dtn_validation"))
from dtn import ours
from dtn.model import Contact, Curve, Problem

G, NS, S, M = 12, 12 * 13 + 1, 2, 3
MUTANT = os.environ.get("MUTANT") == "open_means_triangle"   # 反向檢查：故意用「有開就是三角形」的錯誤規則
RES = {"無": (), "2~3": ((2, 3),), "3~5": ((3, 5),), "1~2、4~5": ((1, 2), (4, 5)), "6~8": ((6, 8),), "0~4": ((0, 4),)}
TIMES = [1, 3, 5, 7, 9]
V = (0, 2, 3)
BG = [(v, v[2]) for v in itertools.product(V, repeat=5)] + [(v, w) for v in itertools.product(V, repeat=5) for w in V if w != v[2]]


def curve(bg):
    v, w = bg                                     # 第 5 秒：左邊 v[2]、右邊 w（不同就是瞬間跳變）
    ts = [Fr(x) for x in [0] + TIMES + [11]]
    ls = [Fr(x) for x in (0,) + v + (0,)]
    rs = list(ls); rs[3] = Fr(w)
    return Curve(ts, ls, rs)


def lib():
    so = os.path.join(tempfile.gettempdir(), "truth_%d.so" % os.getpid())
    subprocess.check_call(["gcc", "-O3", "-march=native", "-shared", "-fPIC", os.path.join(HERE, "truth.c"), "-o", so, "-lm"])
    return ctypes.CDLL(so)


def row(s, lo_edge, hi_edge, early_end, r1, r2):
    """表的每一列各自判斷，回傳符合的列；正確的表應該剛好一列。"""
    fast, slow, same = r1 > r2, r1 < r2, r1 == r2
    ok = lo_edge <= s <= hi_edge
    t = {"接不上": s < lo_edge, "剛好接上，進來比較快": ok and fast, "剛好接上，出去比較快": ok and slow,
         "剛好接上，一樣快": ok and same, "會早到，還沒收完就送": hi_edge < s < early_end,
         "會早到，收完才送": s > hi_edge and s >= early_end}
    return [k for k, v in t.items() if v]


def work(tc):
    r1, r2, d1, hi, a, b, T, rk = tc
    F = RES[rk]
    t1, t2 = Fr(S, r1), Fr(S, r2)
    D = max(Fr(0), t1 - t2)
    st = collections.Counter()
    # 步驟 3 的條件：獨立寫一次，不呼叫主程式
    cand, reason = [], collections.Counter()
    first = None
    for i in range(NS):
        s = Fr(i, G)
        m = row(s, d1 + D, hi + d1 + D, hi + d1 + t1, r1, r2)
        st["s 總數"] += 1; st["s 落在 %d 列" % len(m)] += 1
        why = ("還沒開" if s < a else "關閉前送不完" if s + t2 > b else "超過期限" if s + t2 > T
               else "被預約" if any(s < y and s + t2 > x for x, y in F) else "接不上" if s < d1 + D else None)
        cand.append(why is None)
        if why is None:
            st["列：" + m[0]] += 1
            if first is None: first = s
    ready = d1 + D                                      # 最早趕得上的時間
    if first is None: cause = "整段不能用（關閉前送不完、超過期限或被預約滿）"
    elif first == ready: cause = "一到就能送"
    else:
        i = int(ready * G); s = Fr(i, G)
        cause = "還沒開" if s < a else "有開，但中間被預約"
        if s < a and first > a: cause = "還沒開，開了又被預約"
    reach = "" if first is None else ("上一跳延得到" if first <= hi + ready else "上一跳延不到")
    speed = "進來比較快" if r1 > r2 else "出去比較快" if r1 < r2 else "一樣快"
    if first is None:
        st["組合"] += len(BG); st[("狀況", cause, reach, speed, "不能用")] += len(BG)
        c2 = Contact(2, "B", "C", Fr(a), Fr(b), Fr(r2), Fr(0), tuple((Fr(x), Fr(y)) for x, y in F))
        c1 = Contact(1, "A", "B", Fr(0), Fr(hi) + t1, Fr(r1), Fr(d1), ())
        P = Problem([c1, c2], "A", "C", Fr(0), Fr(S), Fr(M), {}, Fr(T), True, frozenset({"C"}))
        parts = ours.candidate_range(P, c2, Fr(d1) + D)
        st["步驟 3 不一致"] += any(Fr(i, G) >= x and Fr(i, G) <= y for x, y in parts for i in range(NS))
        return st
    L = work.lib
    cb = (ctypes.c_ubyte * NS)(*cand)
    out = (ctypes.c_int * 9)()
    c1 = Contact(1, "A", "B", Fr(0), Fr(hi) + t1, Fr(r1), Fr(d1), ())
    c2 = Contact(2, "B", "C", Fr(a), Fr(b), Fr(r2), Fr(0), tuple((Fr(x), Fr(y)) for x, y in F))
    lab = ours.Label(c1, Fr(0), Fr(100) if MUTANT and a <= ready else Fr(hi), None)
    P0 = Problem([c1, c2], "A", "C", Fr(0), Fr(S), Fr(M), {}, Fr(T), True, frozenset({"C"}))
    parts = ours.candidate_range(P0, c2, Fr(d1) + D)
    for bg, (O, top) in zip(BG, work.bg):
        P = P0._replace(O={"B": O})
        seg = ours.buffer_filter(P, parts, lab, c2)
        flat = (ctypes.c_double * max(1, 2 * len(seg)))(*[float(x) for p in seg for x in p])
        L.check(G, NS, cb, top, ctypes.c_double(S), ctypes.c_double(M), hi * G, d1 * G, int(t1 * G), int(t2 * G), len(seg), flat, out)
        st["組合"] += 1
        st["放過但會爆"] += out[0]; st["刪掉但可用"] += out[1]; st["盡量晚送反而較差"] += out[2]
        st["檢查的出發時間"] += out[3] + out[6]
        for nm, i in (("剛好接上", 3), ("會早到", 6)):
            if out[i]:
                r = "全部可用" if out[i + 1] == out[i] else "全部不能用" if out[i + 1] == 0 else "部分可用"
                st[("buffer", nm, r)] += 1
        n = out[4] + out[7]
        st[("狀況", cause, reach, speed, "可用" if n else "buffer 擋掉")] += 1
    return st


def init():
    work.lib = lib()
    work.bg = []
    for bg in BG:
        O = curve(bg)
        n = NS + 3 * G
        work.bg.append((O, (ctypes.c_double * n)(*[float(O.top(Fr(i, G))) if i <= 11 * G else 0.0 for i in range(n)])))


if __name__ == "__main__":
    if MUTANT:
        BG[:] = [x for x in BG if x[0][2] == x[1]]
    TC = list(itertools.product((1, 2), (1, 2), (0, 1), (0, 1, 3), (0, 2, 4, 7), (8, 12), (100, 9), RES))
    if MUTANT:                                         # 只看「下一段已經開了」的時間組合
        TC = [t for t in TC if t[4] <= t[2] + max(Fr(0), Fr(S, t[0]) - Fr(S, t[1]))]
    tot = collections.Counter()
    with Pool(2, init) as p:
        for st in p.imap_unordered(work, TC, chunksize=4):
            tot.update(st)
    print("時間組合", len(TC), "背景", len(BG), "全部組合", tot["組合"])
    for k, v in sorted(((k, v) for k, v in tot.items() if isinstance(k, str)), key=lambda z: z[0]): print("%-24s %d" % (k, v))
    for k, v in sorted(((k, v) for k, v in tot.items() if not isinstance(k, str)), key=lambda z: z[0]): print("%s\t%d" % ("｜".join(k), v))
    json.dump({"｜".join(k) if not isinstance(k, str) else k: v for k, v in tot.items()}, open(sys.argv[1], "w"), ensure_ascii=False, indent=1)
