# `reached[c]` 與禁止重訪：同模型漏解案例（2026-12-03）

基準：`docs/current_research_state_v01.md`、`docs/problem_formulation_current_20261123.md`、`docs/pseudocode_20261123.md`；實作為 `src/experiments/dtn_validation/dtn/ours.py`。本文件是診斷及候選修正，**不變更 current method**。

## Problem / Why It Happens

[IMPLEMENTED] `insert()` 先以 `reached[c.id]` 扣除已入隊的出發時間，不區分 predecessor；`search()` 延伸時卻按整條 prefix 的 visited nodes 禁止重訪。同一 contact、同一出發時間的兩條 prefix 因 visited 集合不同，後續可走的 contact 可能不同。

## 反例與可重現結果

[TESTED] `python -m src.experiments.dtn_validation.diagnostics.reached_prefix_counterexample` 在 store-and-forward 和 cut-through 均得到 `search=None`、`witness_valid=True`、`witness_arrival=8`。兩種模式此例傳輸時段恰好無重疊，故結果相同。這是同模型的 feasibility false negative，不只是尚未證明最優。

- Bundle：`src=S, dst=D, g=0, S=1, M=1, T=8`。每個 contact 速率 1、傳播延遲 0、沒有既有傳輸預約。
- Contacts（括號為開放時段）：`S→A [0,1]`、`A→B [1,2]`、`S→B [3,4]`、`B→C [2,5]`、`C→A [6,7]`、`A→D [7,8]`。
- A 的背景 Buffer：`t<2` 為 0、`2≤t<6` 為 1、`t≥6` 為 0；其餘節點為 0。各時刻背景占用均不超過 M。
- 可行 witness：`S→B @3`、`B→C @4`、`C→A @6`、`A→D @7`，8 抵達。各 contact 恰傳 1 秒；每個中繼節點收完才送；在 A 收包時背景已降為 0；路徑無重訪。

搜尋流程：`S→A→B` 先在 `B→C` 插入 `[2,4]`，使 `reached[b_c]=[2,4]`。該 prefix 已訪問 A，走到 C 時不能延伸 `C→A`。稍後 `S→B` 在 `B→C` 的候選只有 `[4,4]`，被 `reached[b_c]` 全部扣掉。直接走 `S→A→D` 也不可行：bundle 在 A 須等待至 7，與 A 在 `[2,6)` 的滿載背景衝突。由此案例沒有其他可行簡單路徑。

## Current Method / Concern

[IMPLEMENTED] state 為 `(c, [lo,hi], pred)`，visited nodes 從 `pred` 回溯；candidate generation、extension、transmission 與 Buffer 篩選後才經全域 `reached[c]` 去重；Q 依最早到達排序；第一個目的地 Label 回推後以 `validate()` 檢查並 commit。[TESTED] 本例在去重時丟失唯一可行路徑。[NOT PROVEN] 現行搜尋的 completeness 與 global earliest-arrival optimality；通過其他案例或格點 oracle 不能修復此反例。

## [PROPOSED CHANGE]

**Current:** `reached[c]` 對所有 prefix 共用。

**Proposed:** 搜尋時暫停跨 prefix 的 `reached[c]` 扣除，保留各 prefix 所產生的可行區間 Label；先以此作 correctness baseline，再研究經證明安全的去重。Label 必須可追蹤 visited nodes，至少不能把未訪問 A 與已訪問 A 的狀態合併。這只是候選設計，**尚未授權改寫 current method**。

**Reason:** 後續允許的 contact 依 path history 而變；contact 和 departure interval 不構成充分 state。

**Benefit:** 可避免本例因跨 prefix 去重而漏解，並提供對照 baseline。

**Risk:** Label 數量可能隨簡單路徑數呈指數成長；去掉此剪枝後也不能直接宣稱完整性或最優性，因區間延伸、Buffer 切點、回推及提早終止仍須各自核查。同 visited set 也未必足以合併不同 predecessor 的時序／Buffer 條件。

**What Must Be Re-Proven:** state 與 Label 的 schedule 表示能力；candidate generation、extension、temporal/transmission/Buffer feasibility 的 soundness 與 coverage；新 dominance/pruning 的 continuation safety；Q search completeness、first-goal optimality、termination、backtracking/validation。Commit 規則未變，但要確認回推排程可安全提交。

## Consequence

[DERIVED] 若每條路徑不重訪節點且 contact 與 Buffer 折點有限，拓樸路徑數有限，但最壞情況仍可能指數成長；精確的 interval-piece 上界尚未建立。[NOT PROVEN] 不應把 `reached[(c, visited-set)]` 直接視為安全修正，因同 visited set 仍可能對應不同 predecessor 時序及 Buffer 可行域。實驗應先加入此反例及獨立 reference，再量測 Label 數量與時間，暫停後續效能結論。

## [RED-TEAM REQUEST]

**Claim:** 現行 `reached[c]` 在禁止 node revisit 的模型下可造成 feasibility false negative。

**Assumptions:** 本文件六條 contact、單包、連續時間、固定預約與背景 Buffer、`S=M=1`、`T=8`；雙轉送模式分別檢查。

**What I Want Attacked:** witness 是否滿足每刻 Buffer 約束；是否存在被忽略的其他可行路徑；反例是否依賴程式端點寬鬆規則；以及不跨 prefix 去重是否還有其他 completeness 障礙。

## [VALIDATION REQUEST]

**Hypothesis:** 保留 prefix 後，此案例能找到 8 抵達的排程，且不會引入無效排程。

**Required Test:** 由獨立對話實作或使用不共用搜尋 helper 的小型連續時間 reference，核對本例及其時段、背景占用擾動；另量測簡單路徑與 Label 數量。

**Expected Evidence:** 明確的 schedule、每節點 Buffer 峰值、contact 預約與到達時間、程式 trace，以及任何不一致的最小案例。


## 2026-12-07 後續

使用者確認後已修正：同一連線上只被「已經過節點是新 Label 子集」的舊紀錄扣除。理由、驗證與效能影響見 [reached_visited_fix_20261207.md](reached_visited_fix_20261207.md)。本文件以上內容保留為原始紀錄。
