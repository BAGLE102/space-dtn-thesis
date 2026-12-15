"""反例：零傳播延遲、等速迴圈（2026-12-14）。

方案 C 之前（commit bc03774 以前的 ours.py），search(P, θ = ∅) 不會停止：
s→b 上 Label 的右端點依序為 45、46.44、47.3616、…，以 49 − 4(16/25)^j 逼近 49。
此例 d = 0，違反主程式假設 d ≥ d_min > 0（2026-12-15 起預設 REPEAT_RULE = "OLD"）。
本腳本強制使用方案 C：取出重複經過節點的 Label 就中斷並把節點加入 θ，plan 正確回傳拒絕。
用法：python3 zero_delay_loop.py
"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
from fractions import Fraction as Fr
from dtn.model import Contact, Problem, Curve
import dtn.ours as ours
ours.REPEAT_RULE = "C"   # d = 0 的情境必須用方案 C

M, S, L = Fr(10), Fr(1), Fr(50)
O = lambda: Curve([Fr(0), L], [Fr(0), M], [Fr(0), Fr(0)])   # O(t) = 0.2 t，t = 50 掉回 0
cs = [Contact("c1", "s", "b", Fr(0), Fr(100), Fr(1), Fr(0), ()),
      Contact("c2", "b", "s", Fr(0), Fr(100), Fr(1), Fr(0), ()),
      Contact("c3", "b", "D", Fr(200), Fr(300), Fr(1), Fr(0), ())]
P = Problem(cs, "s", frozenset({"D"}), Fr(0), S, M, {"s": O(), "b": O()}, Fr(1000), True, frozenset({"D"}))

first = ours.search(P, frozenset())
print("search(θ = ∅) 回傳：", first)
print("plan 回傳：", ours.plan(P), "（正確答案：拒絕，即 None）")
