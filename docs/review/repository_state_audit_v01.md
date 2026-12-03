# Repository Research State Audit v01

稽核日期：2026-12-03（Asia/Taipei）。基準：`origin/main` `b3e0a238a59fe921c33ed78b8306258a42a3773a`，2026-12-03 17:50:46 +08:00，`docs: add repository naming convention and audit`。本文件是 **REVIEW_ONLY**，不宣告新的研究 canonical 版本；未修改演算法、模型、既有結果或檔名。

## Audit scope and conclusion

已讀 `AGENTS.md`、`README.md`、現行指向文件、11/23 問題定義、11/24 交接、12/02 Buffer 說明；核對 `dtn/ours.py`、`model.py`、`validate.py`、驗證入口、測試／結果索引、Git 歷史。`docs/review/repository_naming_audit_v01.md` 已有全 repository 路徑與命名第一輪盤點；本表只分類**研究版本判讀所需的重要檔案**。本機未提交的文件、程式、簡報及 `.local/` 未納入 canonical 判斷。

目前有兩套互斥的「現行」宣告。`AGENTS.md`／`README.md` 指定 finite-grid + aggregate quota v04；11/23–12/02 文件與最新 `dtn_validation` 程式是 continuous time + transmission reservation + interval Label。Git 歷史支持後者較晚實作，但 Git 時序不能代替主研究對話的正式 canonical 決定。建立 `current_research_state_v01.md` 前，需先處理下列衝突。

## Important-file classification

`Still Valid` 指**在所列用途及模型下**是否仍可使用，不表示可直接用於現行論文主張。`Replaced By` 表示可追溯的後繼或參照，不表示已批准搬移／刪除。

| File | Category | Purpose | Still Valid | Replaced By | Notes |
|---|---|---|---|---|---|
| `AGENTS.md` | CONFLICTING | 專案工作指示 | 流程有效；研究基準衝突 | 待決定 | 指向 v04／snapshot 為現行。 |
| `README.md` | CONFLICTING | 專案入口與執行說明 | 舊模型操作仍可參照；現況敘述過時 | 待決定 | 首段稱 finite-grid／aggregate quota 為目前進度。 |
| `PROGRESS.md` | CURRENT_SUPPORTING | 工作進度紀錄 | 是，按日期讀 | — | 12/03 已記 canonical 衝突；較早段落屬當時快照。 |
| `CHANGELOG.md` | CURRENT_SUPPORTING | 版本變更紀錄 | 是，按日期讀 | — | 12/02 記錄 `solve_region` 實作調整及核對。 |
| `docs/sequential_label_setting_v04.md` | HISTORICAL | finite-grid／aggregate quota 規格 | 是，僅限舊模型 | `docs/problem_formulation_current_20261123.md`（後繼模型，未正式裁定） | AGENTS 仍錯指現行。 |
| `docs/current_algorithm_snapshot_v01.md` | HISTORICAL | v04 凍結快照 | 是，僅限舊模型 | 待決定 | 標題的 Current 不代表 12 月現況。 |
| `docs/formal_problem_algorithm_definition_v01.md` | HISTORICAL | 舊模型正式定義 | 是，僅限舊模型 | `docs/problem_formulation_current_20261123.md`（後繼模型，未正式裁定） | 明列有限格點與 aggregate quota。 |
| `src/validation/proposed_v04.py` | HISTORICAL | 舊模型求解程式 | 是，僅限舊模型 | `src/experiments/dtn_validation/dtn/ours.py`（後繼實作） | 不可用其測試支持新模型。 |
| `docs/algorithm_validation_summary_v01.md` | HISTORICAL | 舊模型驗證整理 | 是，僅限舊模型 | 新模型驗證檔與 handover | 格點證據不可移植為連續時間證明。 |
| `docs/thesis_pseudocode_v01.md` | SUPERSEDED | 舊模型論文虛擬碼說明 | 是，作歷史資料 | `docs/thesis_pseudocode_20261124.tex`（新模型稿） | v01 並非較新的模型。 |
| `docs/store_forward_label_20261103.md` | HISTORICAL | 11/03 store-and-forward 區間候選 | 是，作當時紀錄 | 11/11 雙模式實作 | 文中稱候選且待老師確認。 |
| `docs/cut_through_coexist_20261111.md` | CURRENT_SUPPORTING | 雙模式加入及 11/23 禁止重訪紀錄 | 是，按日期／模型讀 | — | 較早實驗數字不可當最新重跑。 |
| `docs/problem_formulation_current_20261123.md` | CONFLICTING | 新模型問題定義 | 多數條款與程式相符；canonical 地位未定 | 待決定 | 與 AGENTS／README 衝突；第 8 節明列版本差異。 |
| `docs/pseudocode_20261123.md` | CURRENT_SUPPORTING | 新模型雙語虛擬碼 | 是，須對照 12/02 程式 | `docs/thesis_pseudocode_20261124.tex`（論文稿，部分後續修訂） | 不把 11/23 文本當最新實作逐行規格。 |
| `docs/thesis_pseudocode_20261124.tex` | CURRENT_SUPPORTING | 論文用新模型虛擬碼 | 是，須核對最新程式 | — | 12/02 程式端點實作已更新。 |
| `docs/relay_buffer_filter_20261202.md` | CURRENT_SUPPORTING | 任意中繼 Buffer 篩選說明 | 部分；端點規則待驗 | — | 明言開區段／切點獨立納入尚未實作。 |
| `docs/handover/HANDOVER_ATA100_20261124.md` | CURRENT_SUPPORTING | 新模型交接快照 | 是，需按日期更新狀態 | — | 正確標出舊基準；伺服器「執行中」是 11/24 快照，不能當今日狀態。 |
| `src/experiments/dtn_validation/dtn/model.py` | CURRENT_CANONICAL | 新模型資料結構與轉發模式 | 是，就目前實作 | — | `Problem.ct=False` 是程式預設，並不裁定論文主模式。 |
| `src/experiments/dtn_validation/dtn/ours.py` | CURRENT_CANONICAL | 新模型區間 Label 搜尋實作 | 是，就目前實作 | — | `reached[c.id]` 合併 prefix；有未證漏解風險。 |
| `src/experiments/dtn_validation/dtn/validate.py` | CURRENT_CANONICAL | 回放與資源更新實作 | 是，就目前實作 | — | `own=0` 時背景超量不檢查，與 formulation 字面有差。 |
| `src/algorithm/ours.py` | CURRENT_SUPPORTING | 註解版演算法程式 | 是，需與主程式同步 | 主程式為 `dtn_validation/dtn/ours.py` | 12/02 changelog 稱兩處同步；本輪未做完整 AST 比對。 |
| `src/experiments/dtn_validation/dtn/oracle.py` | CURRENT_SUPPORTING | 1/16 秒格點窮舉比較 | 是，作測試工具 | — | 不能證明連續時間全域最早。 |
| `src/experiments/dtn_validation/run_validation.py` | CURRENT_SUPPORTING | 驗證入口 | 是，作驗證工具 | — | `--cut-through` 才啟用 CT。 |
| `src/experiments/dtn_validation/results_server_20261124/val_sf.jsonl` | CURRENT_RESULT | 11/24 SF 驗證結果 | 是，限定設定 | — | 3,000 cases／5,961 rows；非一般證明。 |
| `src/experiments/dtn_validation/results_server_20261124/val_ct.jsonl` | CURRENT_RESULT | 11/24 CT 驗證結果 | 是，限定設定 | — | 3,000 cases／5,961 rows；有 case 2663 `later`。 |
| `src/experiments/dtn_validation/results_server_20261124/README.md` | CURRENT_RESULT | 伺服器結果 provenance | 是，為當時快照 | — | Step 4 當時未完成，不推定現在狀態。 |
| `src/experiments/dtn_validation/README.md` | CURRENT_SUPPORTING | 新模型驗證與實驗操作 | 是，按模型讀 | — | 明說 sr1／sr10 是簡化版。 |
| `docs/repository_naming_convention_v01.md` | CURRENT_SUPPORTING | 命名規範 | 是 | — | 不決定 canonical。 |
| `docs/review/repository_naming_audit_v01.md` | REVIEW_ONLY | 全路徑命名盤點與改名提案 | 是，作審查 | — | 未實際 rename。 |
| `docs/cut_through_audit_20261102.md` | REVIEW_ONLY | 11/02 CT 候選審查 | 是，作當日紀錄 | — | 工作樹已有使用者修改，本次未採納／提交。 |
| `docs/thesis_handoff_20261102_v2_zh_TW.md`、`docs/thesis_handoff_20261102_v2_ste_en.md` | UNKNOWN | 未追蹤交接稿 | 未確認 | — | 不納入 canonical 或本次 commit。 |

## Conflicts

### Conflict 1 — 哪個模型是正式現行基準

**Doc A:** `AGENTS.md` §研究基準、`README.md` §目前進度：v04／snapshot，finite-grid、aggregate quota、store-and-forward。

**Doc B:** `docs/problem_formulation_current_20261123.md` §1–8、11/24 handover §11-10-02：continuous time、transmission reservation、interval Label、雙轉送模式、禁止重訪。

**Code:** `dtn_validation/dtn/model.py` 有 `F`、`O`、`ct`；`ours.py` 搜尋區間 Label 並用 `visited`；`validate.py` 回放預約與 Buffer。

**Assessment:** Git 歷史顯示 11/03 新驗證套件、11/11 加入 CT、11/23 禁止重訪及新 formulation、12/02 更新 `solve_region`。新模型是較晚實作，但 repository instructions 尚未正式改口。Need Research Decision: **YES**。**[交給主研究對話]** 確認正式 canonical 模型與文件後，再建立 Single Source of Truth `docs/current_research_state_v01.md` 並修正入口。

### Conflict 2 — 每一刻 Buffer 限制的字面與程式

**Doc A:** `docs/problem_formulation_current_20261123.md` §5(8)：`O_n(t)+own_n(t)≤M`，每一刻均適用。

**Doc B:** 同文件 §9(4)、11/24 handover §40-50-00：已註明程式在 `own=0` 時略過背景上限檢查，case 2663 有差異。

**Code:** `dtn/validate.py::stay_ok` 僅在 `own>0` 時檢查相關上限；`ours.py` 的篩選依相同背景契約。

**Assessment:** 文件有自我揭露，規格尚未統一。不能以改文字或程式消除差異。Need Research Decision: **YES**。**[交給主研究對話]** 決定合法背景輸入契約與嚴格檢查範圍；**[需要實驗驗證對話處理]** 釐清 case 2663 與端點案例。

### Conflict 3 — CT 主模式與程式預設

**Doc A:** 本次使用者指定 cut-through 為主要模式、store-and-forward 為對照。

**Doc B:** 11/23 formulation §2(10)、§9(2) 寫 SF 預設，論文主模型待確認；11/24 handover 記錄老師要求 CT。

**Code:** `Problem.ct` 預設 `False`；run scripts 用 `--cut-through` 啟用 CT。

**Assessment:** 研究主模式與 CLI 預設是不同欄位。使用者本次指定可記為研究方向，但 repository 文字尚未同步；不自行改轉發規則或預設。Need Research Decision: **YES**。**[交給主研究對話]** 在正式 canonical 索引確認主模型及對照設定。

## Validation and claim boundaries

- 本輪直接讀取兩個 11/24 server JSONL：各 3,000 cases、5,961 rows、`replay_ok=False` 為 0。SF：both_none 3,724、same 2,231、earlier 6；CT：both_none 3,625、same 2,330、earlier 5、later 1。這些是格點窮舉與回放的 **testing evidence**，不是 general optimality proof。
- `reached[c.id]` 跨 prefix 去重，同時禁止 node revisit 依 `visited` 判斷，可能漏解；尚無全域 earliest-arrival guarantee。逐包規劃不保證整批 bundles global optimum。
- sr1／sr10 是 simplified comparison methods。任何 literature comparison 先核對 problem model、resource constraint、objective。較早 Ring Road／Iridium 數字需連同模型、日期與資料來源引用。
- `docs/relay_buffer_filter_20261202.md` 的端點處理要求尚未實作與完成合法背景驗證。**[需要實驗驗證對話處理]**

## Rename phase 1

本輪沿用 `docs/review/repository_naming_audit_v01.md` 的全庫改名候選；下表只列與研究狀態索引直接相關者。所有路徑均為提案，**未 `git mv`**。

| Current Path | Proposed Path | Reason | Confidence |
|---|---|---|---|
| `docs/problem_formulation_current_20261123.md` | 待 canonical 決定 | `current` 加日期且與 v04 指示衝突 | LOW |
| `docs/pseudocode_20261123.md` | 待 canonical 決定 | 日期稿與論文稿的角色需確認 | LOW |
| `docs/relay_buffer_filter_20261202.md` | 待定：`docs/relay_buffer_filter_v01.md` | 持續方法文件不宜以日期當版本；尚有待驗段落 | LOW |
| `docs/handover/HANDOVER_ATA100_20261124.md` | `docs/handover/handover_20261124.md` | handoff 用完整日期，內容編號保留 | MEDIUM |
| `docs/sequential_label_setting_v04.md` | 待定：`docs/archive/finite_grid/algorithm_finite_grid_v04.md` | 僅在正式確認歷史歸類後搬移 | LOW |

改名前須檢查 Markdown link、README、handoff、import、script、config、experiment path 與簡報內部引用；僅使用者明確說「執行整理」才執行。

## Pending decision and next audit gate

`docs/current_research_state_v01.md` 暫不建立為 Single Source of Truth，避免它與 `AGENTS.md` 同時宣稱不同研究基準。待主研究對話裁定 Conflict 1–3 後，應建立該文件，列 Current Problem／Model／Algorithm／Buffer／Forwarding／Validation／Experiments／Results／Limitations／Open Problems／Canonical Files，並同次修正入口與引用。下一輪核對 12/02 後程式與論文虛擬碼，以及 server 結果的完整 provenance。

## Decision after this audit（2026-12-03）

使用者已選擇 11 月研究模型作為現行基準；Conflict 1 已裁定，`docs/current_research_state_v01.md` 已建立，AGENTS.md／README.md 入口已同步。本稽核原有內容保留為決定前的審查紀錄。Conflict 2（`own=0` 背景檢查）與 Conflict 3（論文主轉送模式）仍待獨立決定；此處未改演算法。
