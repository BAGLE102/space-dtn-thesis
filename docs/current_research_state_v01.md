# Current Research State v01

更新日期：2026-12-15（主程式改用新 Buffer 判定與方案 C，見文末〈2026-12-15 更新〉）；以下原文為 2026-12-07。使用者確認採用 **2026-11-23 的研究模型**作為現行基準。此索引只釐清文件權威性與已知驗證狀態，不修改模型、演算法、實驗結果或檔名。

## Canonical files

| 角色 | 現行入口 | 範圍 |
|---|---|---|
| Problem formulation | [problem_formulation_current_20261123.md](problem_formulation_current_20261123.md) | 連續時間、contact 傳輸時段預約、逐包規劃、節點 Buffer 約束、禁止重訪 |
| Algorithm pseudocode | [pseudocode_20261123.md](pseudocode_20261123.md) | 與 11/23 模型對應的中英文區間 Label 虛擬碼；不是最新程式的逐行說明 |
| 論文虛擬碼稿 | [thesis_pseudocode_20261124.tex](thesis_pseudocode_20261124.tex) | 11/24 後的論文排版稿；修改前仍須與主程式及問題定義核對 |
| 主程式 | [ours.py](../src/experiments/dtn_validation/dtn/ours.py)、[model.py](../src/experiments/dtn_validation/dtn/model.py)、[validate.py](../src/experiments/dtn_validation/dtn/validate.py) | 現有實作及回放；程式行為與文字規格的差異見下方 |
| Buffer 方法說明 | [relay_buffer_filter_20261202.md](relay_buffer_filter_20261202.md) | 後續方法說明；端點規則仍待驗證，不視為已完成的保證 |
| 研究演進 | [research_history_v01.md](research_history_v01.md) | 舊模型與目前模型的關係 |

## Current model

- Bundle 不可分割；依產生時間逐包規劃，已接受的前包排程固定。
- 時間為連續時間；每條 contact 使用已預約傳輸時段 `F_c` 檢查獨占，不再以 v04 的 aggregate quota `R_c` 作主模型限制。
- 各節點 Buffer 有上限；接收增加、送出釋放，占用為分段線性。來源與目的地也計入。
- 路徑不重複經過節點。搜尋使用 contact 的可出發區間 Label，目標是單包 earliest arrival；找不到可行路徑則拒絕。
- 文件定義 store-and-forward 與 cut-through 兩種轉送方式。**論文主模式為 cut-through（2026-12-07 使用者決定）**。2026-12-08 使用者決定：論文與簡報只呈現 cut-through，不再做與 store-and-forward 的比較；程式中的 store-and-forward 選項保留但不使用。程式參數預設仍是 store-and-forward，執行時需加 `--cut-through`。
- Hot spot 的 Buffer 無上限（2026-12-07 使用者決定，採黃文龍學長的設定）：`Problem.free` 記錄這些節點，Ring Road 實驗預設 hot spot 1–6 屬於 free。
- 送到任一 hot spot 即算送達（2026-12-07 使用者決定，採黃文龍學長的設定）：`Problem.dst` 可為節點集合；路徑碰到第一個目的地就結束，目的地不當中繼。Ring Road 預設如此，`--fixed-hot` 可還原指定 hot spot。
- 規劃採 decremental state space relaxation：先只禁止重複經過集合 θ 的節點，找到的路徑有重複節點才把它們加入 θ 重搜（2026-12-07）。

## Historical model boundary

[sequential_label_setting_v04.md](sequential_label_setting_v04.md)、[current_algorithm_snapshot_v01.md](current_algorithm_snapshot_v01.md)、[formal_problem_algorithm_definition_v01.md](formal_problem_algorithm_definition_v01.md) 及 `src/validation/` 是 10 月 finite-grid／aggregate quota 模型的研究紀錄。保留原文與驗證結果；不得用其正確性或效能結果直接支持 11 月模型。README 中的舊簡報與 `python -m src.experiments` 操作範例亦屬該模型。

## Validation status and open decisions

- **（2026-12-07 已修正，見 [reached_visited_fix_20261207.md](review/reached_visited_fix_20261207.md)）** 原紀錄：**已確認同模型漏解**：[固定反例](review/reached_prefix_counterexample_20261203.md)中，store-and-forward 與 cut-through 搜尋皆回傳 `None`，但有 8 秒抵達的可行排程；[獨立 witness 檢查與 claim 盤點](review/validation_claim_audit_20261203.md)已保存。`reached[c.id]` 跨 prefix 合併，與依 prefix 禁止重訪的規則不相容。這是現行實作的 feasibility false negative，不只是未證明最優。
- 修正後：固定反例通過；驗證 3,000 案例 × 2 模式與 11/24 伺服器結果逐筆相同；效能 seed 1 的 16 組中 15 組到達時間相同，計算時間在 40 節點增加 3.6–8.2 倍。11/24 效能結果的計算時間屬修正前，需以修正後程式重跑。原紀錄：同模型漏解處理並重新驗證前，**暫停以後續效能比較支持一般方法 claim**。既有格點 oracle 比對與回放屬指定設定下的測試證據，不能推成搜尋完整性或連續時間全域最優保證；不得直接修改演算法，候選修正交由主研究對話決定。
- 11/23 formulation 要求每刻 `O_n(t) + own_n(t) ≤ M`，現有程式在 `own=0` 時略過背景超量檢查。實驗中背景由空開始、只寫入驗證通過的排程，所以背景永遠 ≤ M，略過不影響結果；只有驗證用小案例的人工背景會超過 M（3,000 案例中 1,320 個，含 2663）。（2026-12-07 決定）以「背景合法」為前提（問題定義第 5 節，含歸納證明），驗證產生器預設改為合法背景，`--overfull-background` 可重現 11 月的人工背景。
- 12/02 Buffer 說明中的開區段／切點端點規則尚待驗證。發現同模型反例時，依 AGENTS.md 停止後續效能比較並保存案例。
- 主模式（cut-through）、hot spot Buffer 無上限、送到任一 hot spot 即算送達，均於 2026-12-07 決定。
- 11/24 伺服器驗證結果是指定設定下的測試證據；不宣稱一般正確性、連續時間最優或多包聯合最優。


## 2026-12-15 更新

- 主程式 `ours.py`：cut-through 下的來源與中繼 Buffer 判定改用 `dtn/infeasible.py`（來源與前一跳受限的中繼：單一上界 s_max；前一跳不受限的中繼：不可行區間法）。切點法保留為 `source_filter_cut`、`buffer_filter_cut`。
- 搜尋加入方案 C（取出重複經過節點的 Label 即中斷、加入 θ 重搜），修正零延遲等速迴圈下 SEARCH 可能不終止的問題；`REPEAT_RULE = "C2"` 為只在零權重迴圈中斷的候選規則（較快，待審閱）。
- 方法全文：[method_description_20261214.md](method_description_20261214.md)；命題 5.9 正式證明稿：[proposition_5_9_20261214_v1.1.md](proposition_5_9_20261214_v1.1.md)；C2：[review/scheme_C2_zero_weight_interrupt_20261215.md](review/scheme_C2_zero_weight_interrupt_20261215.md)。

## 2026-12-15 上午更新：採標準 DSSR

- 使用者決定採標準 DSSR（回推後才檢查重複），終止性依模型假設 d ≥ d_min > 0；主程式預設 `REPEAT_RULE = "OLD"`，方案 C／C2 為 d = 0 時的選項。
- Ring Road 原檔傳播延遲為 0，正式實驗前需改為真實值。
