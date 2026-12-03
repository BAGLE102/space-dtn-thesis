# 現行模型 Claim／驗證盤點（2026-12-03）

基準：`docs/current_research_state_v01.md` 所指定的 11/23 連續時間、contact 傳輸預約、逐包 earliest arrival、Buffer 約束及禁止節點重訪模型。本文件是驗證審核，不修改方法。

## [COUNTEREXAMPLE FOUND] 優先處理

`docs/review/reached_prefix_counterexample_20261203.md` 的固定案例已由 `python -m src.experiments.dtn_validation.diagnostics.reached_prefix_counterexample` 重現：store-and-forward 與 cut-through 均 `search=None`，而可行排程 8 秒抵達。`tests/test_reached_prefix_counterexample.py` 另以不呼叫 `dtn.validate`、`oracle` 或搜尋 feasibility helpers 的算式核對 witness 的 contact window、轉送時序、無重訪及每節點 Buffer；兩個搜尋測試標為 expected failure，保留失敗證據。

最小輸入：`S=M=1, g=0, T=8`；`S→A [0,1]`、`A→B [1,2]`、`S→B [3,4]`、`B→C [2,5]`、`C→A [6,7]`、`A→D [7,8]`；各速率 1、傳播延遲 0、無預約；A 背景占用於 `[2,6)` 為 1，其餘為 0。可行 witness：`S→B @3, B→C @4, C→A @6, A→D @7`，抵達 8；搜尋實際回傳 `None`。重現命令與完整推理見前述反例檔。此案例直接否定現行實作的完整可行性判斷；在同模型修正及重驗前，停止把效能比較當作方法有效性的支持。

## Claim 對照表

| Claim | Required Evidence | Current Evidence（類別） | Enough? |
|---|---|---|---|
| 現行搜尋不漏掉可行排程 | 同模型反例消除、獨立 reference、狀態與 pruning 論證 | `reached[c]` 反例與本次獨立 witness 檢查（Regression Test） | **NO，已反證** |
| 輸出排程符合 contact、轉送與 Buffer 限制 | 不共用搜尋／validator 的獨立回放，含端點與背景擾動 | 11/24 回放 5,961 筆／模式，`replay_ok=False` 為 0；但回放與搜尋共用部分 helper（Empirical Validation） | **NO** |
| 單包 continuous-time earliest arrival | 完整性與 first-goal 證明，或適用於小例的獨立連續時間 exact oracle | 1/16 秒格點 oracle：各 3,000 cases；SF 有 `earlier=6`，CT 有 `earlier=5, later=1`（Exhaustive Small-Case Validation，僅格點） | **NO** |
| `reached[c]`／dominance 安全且有用 | 安全性證明或最小反例；修正後 ON/OFF ablation，計算時間與 Label 數 | 已有同模型 false negative（Regression Test）；舊 v04 dominance 證據屬不同模型 | **NO，安全性已反證** |
| 比 `sr1`／`sr10` 送達率高 | 同設定成對種子、相同模型與資源契約、獨立驗證後的統計比較 | 11/24 隨機拓樸 10 seeds 的成對比較（Performance Evaluation）；`sr1/sr10` 為簡化比較方法 | **NO，不能在已知漏解下作一般優越性 claim** |
| 可擴展 | 網路大小、contact 數、負載的 scaling；時間、峰值記憶體、Label 數與 timeout | 有 20／40 節點結果，但未構成充分 scaling 證據 | **NO** |
| 拓樸／參數具實際衛星代表性 | orbit-derived 或真實 contact plan、來源可追溯參數、敏感度分析 | 隨機拓樸與 Ring Road 等資料需逐項查 provenance；synthetic 不等於真實星座 | **NO** |

註：11/24 結果是指定設定下的 finite test evidence，不是 Formal Proof；逐包最早也不推出整批最優。舊 10 月 `src/validation/` 的 finite-grid／aggregate quota 結果不可移植。

## Shared-bug risk 與公平性

- `dtn/oracle.py` 自行枚舉格點與 visited state，但直接呼叫 `dtn.validate` 的 `hop_ok`、`source_ok`、`relay_ok`、`destination_ok`。搜尋也呼叫其中的 source／relay／destination helper；回放同屬 `validate.py`。因此 oracle 與搜尋不獨立於 feasibility／Buffer 語意，且格點不能排除非格點最優。
- 本次固定 witness 檢查與上述 helper 分離，但只驗一例；尚未建立一般用途的 independent oracle。
- `sr1`／`sr10` 只能稱 **simplified comparison methods**，不能稱完整 SABR 或文獻實作。比較前逐項核對：相同 problem model、contact plan／先驗資訊、Buffer、預約容量、排程與回放、fragmentation、objective、bundle 順序與期限。任一不同，需報為不同設定比較。

## 下一輪驗證設計（修正方法須由主研究確認）

### 1. 固定反例與擾動

- **Research Question：** 是否有可行排程被搜尋漏掉？哪些 prefix history／Buffer 邊界造成漏解？
- **Hypothesis：** 現行 `reached[c]` 在已訪問節點集合不同時會丟失必要 Label。
- **Independent Variable：** A 背景滿載區間、兩條 prefix 的時序、`T`、轉送模式；另加入等到達時間、窄可行區間、斷線案例。
- **Controlled Variables：** contact 速率／延遲、bundle 大小、同一模型的預約與節點 Buffer 契約。
- **Metrics：** feasible／missed、最早抵達差、獨立 replay 的 Buffer 峰值、Label 數。
- **Baselines：** 不跨 prefix 合併的簡單路徑枚舉 reference；僅作 correctness reference，不預設為新主演算法。
- **Number of Runs / Seeds：** 固定 witness 1 例 × 2 模式，擾動採完整列舉並記錄總數；無隨機 seed。
- **Expected Evidence：** 每例輸入、排程、預約、Buffer 峰值、搜尋 trace 與可重現命令；失敗例永久保留。
- **What It Cannot Prove：** 有限例通過不證明一般完整性或最優性。

### 2. Independent small-case oracle（設計，未實作）

- **Research Question：** 在小型現行模型實例中，搜尋是否回傳可行且最早的排程？
- **Hypothesis：** 修正後搜尋與獨立 reference 在所有列舉例一致。
- **Independent Variable：** topology、路徑歷史、預約碎片、Buffer 折點、contact 邊界、overlapping transmission、cut-through／store-and-forward。
- **Controlled Variables：** 精確有理數、同一 bundle 與期限、固定合法背景、禁止重訪。
- **Metrics：** feasible mismatch、arrival gap、獨立 replay failure；先於計算時間。
- **Baselines：** 不匯入 `ours.py`／`validate.py`／既有 candidate generator 的獨立 exact reference；先固定路徑及時間事件求解，再擴至小型簡單路徑。
- **Number of Runs / Seeds：** 先手工最小例與完整小範圍枚舉，明列覆蓋邊界；隨機種子僅作後續補充。
- **Expected Evidence：** 可重現的逐例比較與 mismatch witness。
- **What It Cannot Prove：** 即使小範圍全過，也不是一般連續時間 Formal Proof。

### 3. Ablation／performance（目前暫停）

只有同模型漏解處理並重驗後才執行：`reached` ON/OFF 的 Label／時間／記憶體 ablation；網路與負載 scaling；相同 seed 的 `sr1/sr10` 成對比較並報 only-proposed-feasible／only-baseline-feasible。結果必須各寫 **Shows、Does Not Show、Possible Explanation、Needs More Evidence**。10 個 seed 的 95% CI 只描述該 synthetic generator 與設定下的變異，不支持「真實星座全面較佳」。

## 參數與 topology 標籤

- 本反例：`S=M=1`、所有時間與速率均為 **[SYNTHETIC] [STRESS TEST]**；拓樸為 **toy topology**。
- 11/24 隨機拓樸：**synthetic random topology**；來源、分布及單位須從產生器／config 逐項核對後才能填 `[LITERATURE]`、`[REAL DATA]` 或 `[STANDARD]`，目前不作 realistic claim。
- Ring Road：需核對 contact plan provenance、orbit／星座推導方式與參數來源；在此之前不標為 real constellation。
