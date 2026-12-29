#!/usr/bin/env python3
"""把「預約怎麼擺」全部列出來：上一段、下一段的每一格都可以是空的或被預約（不挑例子、不抽樣）。

還沒開 ＝ 前面幾格不能用；提早關 ＝ 後面幾格不能用，所以同一個列舉都包含在內。
每一種擺法檢查：
1. 每個空檔剛好屬於一類：塞不下、接不上、整段剛好接上、跨過分界、整段會早到。
2. 主程式的可用時間 ＝ 每個 s、每個 p 逐一試的答案（不用公式）。
3. 只試「允許的 p 裡最晚的」就夠，不會漏。
"""
import collections, itertools, json, os, sys
from fractions import Fraction as Fr
from multiprocessing import Pool
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "../dtn_validation"))
from dtn import ours
from dtn.model import Contact, Curve, Problem

G, S, M, W1, W2 = 12, 2, 3, 5, 8                 # 每秒 12 格；上一段 5 秒、下一段 8 秒，每秒一格
BG = list(itertools.product((0, 2, 3), repeat=3))  # 別人的佔用：第 2、4、6 秒的值，中間直線
TOL = Fr(1, 10**9)


def blocks(bits):
    out, i = [], 0
    while i < len(bits):
        if bits[i]:
            j = i
            while j < len(bits) and bits[j]: j += 1
            out.append((Fr(i), Fr(j))); i = j
        else: i += 1
    return tuple(out)


def gaps(bits):
    return blocks([not b for b in bits])


def feasible(r1, r2, O):
    """ok[p][s]：p、s 這一組，逐時刻檢查 O ＋ 已收 − 已送 ≤ M。"""
    t1, t2 = G * S // r1, G * S // r2
    n1, n2 = W1 * G + 1, W2 * G + 1
    t = np.arange((W2 + 3) * G + 1)
    top = np.array([float(O.top(Fr(int(i), G))) for i in t])
    got = np.array([np.clip((t - p) * r1 / G, 0, S) for p in range(n1)])
    out = np.array([np.clip((t - s) * r2 / G, 0, S) for s in range(n2)])
    ok = np.zeros((n1, n2), bool)
    for p in range(n1):
        q = got[p] - out                               # 每個 s 一列
        ok[p] = (q >= -1e-9).all(1) & ((top + q <= M + 1e-9) | (q <= 1e-9)).all(1)
    return ok


def work(a):
    r1, r2, bg = a
    st = collections.Counter()
    v = [Fr(x) for x in (0,) + bg + (0,)]
    O = Curve([Fr(x) for x in (0, 2, 4, 6, 8)], v, list(v))
    ok = feasible(r1, r2, O)
    T1, T2 = Fr(S, r1), Fr(S, r2); D = max(Fr(0), T1 - T2)
    n1, n2 = ok.shape
    for u in itertools.product((0, 1), repeat=W1):
        ps = [(x, y - T1) for x, y in gaps(u) if y - x >= T1]        # 上一段每個塞得下的空檔 → 一個 label
        if not ps:
            st["上一段全滿"] += 2 ** W2; st["擺法"] += 2 ** W2; continue
        pm = np.zeros(n1, bool)
        for x, y in ps: pm[int(x * G):int(y * G) + 1] = True
        any_p = (ok & pm[:, None]).any(0)
        last = np.zeros(n2, bool)                                     # 只試最晚的 p
        for s in range(n2):
            c = [p for p in np.flatnonzero(pm) if p + int(D * G) <= s]
            if c: last[s] = ok[c[-1], s]
        for w in itertools.product((0, 1), repeat=W2):
            st["擺法"] += 1
            sm = np.zeros(n2, bool)
            for x, y in gaps(w):
                if y - x >= T2: sm[int(x * G):int((y - T2) * G) + 1] = True
            truth = any_p & sm
            c2 = Contact(2, "B", "C", Fr(0), Fr(W2), Fr(r2), Fr(0), blocks(w))
            got = np.zeros(n2, bool); kinds = set()
            for lo, hi in ps:
                c1 = Contact(1, "A", "B", Fr(0), Fr(W1), Fr(r1), Fr(0), blocks(u))
                P = Problem([c1, c2], "A", "C", Fr(0), Fr(S), Fr(M), {"B": O}, Fr(100), True, frozenset({"C"}))
                parts = ours.candidate_range(P, c2, lo + D)
                seg = ours.buffer_filter(P, parts, ours.Label(c1, lo, hi, None), c2) if parts else []
                for x, y in seg:
                    got[int(np.ceil(float(x * G) - 1e-7)):int(np.floor(float(y * G) + 1e-7)) + 1] = True
                L, H = lo + D, hi + D                                  # 分界
                exp = []
                for x, y in gaps(w):                                   # 每個空檔歸一類
                    e = y - T2
                    m = {"塞不下": y - x < T2}
                    fit = not m["塞不下"]; b = max(x, L)
                    m["接不上"] = fit and e < L
                    use = fit and e >= L
                    m["整段剛好接上"] = use and e <= H
                    m["跨過分界"] = use and b <= H < e
                    m["整段會早到"] = use and b > H
                    k = [z for z, t in m.items() if t]
                    st["空檔總數"] += 1; st["空檔屬於 %d 類" % len(k)] += 1; st["空檔｜" + k[0]] += 1; kinds.add(k[0])
                    if use: exp.append((b, e))
                st["步驟 3 不一致"] += sorted(exp) != sorted(parts)
            st["檢查的 s"] += int(sm.sum())
            st["放過但會爆"] += int((got & ~truth).sum()); st["刪掉但可用"] += int((truth & ~got).sum())
            st["只試最晚的 p 會漏"] += int((truth & ~(last & sm)).sum())
            st["下一段預約 %d 段" % len(blocks(w))] += 1
            st["同一條下一段同時有剛好接上和會早到"] += bool(kinds & {"跨過分界"} or {"整段剛好接上", "整段會早到"} <= kinds)
    return st


if __name__ == "__main__":
    tot = collections.Counter()
    with Pool(os.cpu_count()) as p:
        for st in p.imap_unordered(work, list(itertools.product((1, 2), (1, 2), BG))): tot.update(st)
    for k in sorted(tot): print("%-28s %d" % (k, tot[k]))
    json.dump(dict(tot), open(sys.argv[1], "w"), ensure_ascii=False, indent=1, sort_keys=True)
