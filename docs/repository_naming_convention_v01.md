# Repository Naming Convention v01

本規範適用於**新建或經批准整理**的研究檔案。既有檔案先列入 `docs/review/repository_naming_audit_v01.md`；未確認用途、模型與引用前，不因檔名不合規就直接改名。命名規範不決定演算法或論文的 canonical 版本。

## 1. General rules

- 使用 ASCII 小寫 `snake_case`，以檔名描述用途、研究模型與必要的 variant：`<topic>[_<scope>]_vNN.<ext>`。
- 同一類檔案用同一組術語，例如 `store_and_forward`、`cut_through`、`finite_grid`；不要只用「新版」、「沒有 XX」或數字序號區分模型。
- 路徑提供分類：`docs/review/` 放審查，`docs/archive/<model>/` 放已確認的歷史模型，`output/` 放產物，`tests/` 放測試。
- `README.md`、`AGENTS.md`、`PROGRESS.md`、`CHANGELOG.md`、`HANDOVER_CURRENT.md` 等固定入口，以及語言／工具要求的檔名（如 `__init__.py`、`Makefile`）保留慣例名稱。
- 命名只表達角色，是否 canonical 以 `docs/current_research_state_v01.md` 及專案約定為準；不得由檔名中的 `current`、`latest` 或日期自行判定。

## 2. Version rules

- 一般研究規格與迭代文件使用 `v01`、`v02`、`v03`，同一系列依序遞增。
- 不使用 `v1`、`v1.2`、`V03`、`rev2` 或在版本後再加 `final`。既有簡報的 `v1.x` 是歷史修訂序列，不能機械轉成 `vNN`；須先核對順序、內容與引用。
- 程式模組與測試通常不加版本，讓 Git 管理修訂；若版本是受控實驗設計的一部分，須在文件說明。

## 3. Date rules

- 持續演化的 specification 不加日期，以版本區分。真正的會議、交接、快照和實驗 run 使用 `YYYYMMDD`，例如 `advisor_meeting_20261124.md`、`run_20261124/`。
- 日期置於描述用途的主題後；不以 `1021`、`1103` 當作完整日期。日期與版本同時存在時，文件應說明兩者各代表什麼。

## 4. Document naming

- 例：`problem_formulation_v01.md`、`label_definition_v01.md`、`buffer_model_v01.md`、`validation_method_v01.md`。
- Review 置於 `docs/review/`，如 `algorithm_review_v01.md`；它不因路徑或檔名被視為正式 specification。
- 歷史 handover 使用 `handover_YYYYMMDD.md`；固定入口可使用 `HANDOVER_CURRENT.md`。

## 5. Algorithm naming

- 角色：`algorithm_design_vNN.md`、`algorithm_pseudocode_vNN.md`、`algorithm_walkthrough_vNN.md`、`algorithm_correctness_vNN.md`。
- 正式模型 variant：`algorithm_cut_through_vNN.md`、`algorithm_store_and_forward_vNN.md`、`algorithm_finite_grid_vNN.md`。
- 只有確實用來移除某項因素作對照實驗時，才用 `algorithm_buffer_ablation_vNN.md` 等 `ablation` 名稱；不能用它替代正式模型名稱。

## 6. Experiment naming

- 實驗識別碼在程式、設定、分析及圖表一致使用 `expNN`：`exp01_correctness_validation.py`、`exp01_correctness_config.json`、`exp01_correctness_analysis_v01.md`。
- `expNN` 只分配給已定義研究目的的實驗；一次性診斷工具可用清楚的動作與對象名稱，不強加實驗編號。

## 7. Result naming

- 結果表例：`exp01_correctness_results_v01.csv`。同一 run 的多種原始輸出可放在 `results/exp01_correctness/run_YYYYMMDD/`，並保留 manifest 記錄模型、參數與來源。
- 已有結果資料夾的模型語意與產生方式未核對前，不能以 `final`、`new` 或新名稱覆蓋、合併或刪除。

## 8. Test naming

- 測試檔名指出行為，如 `test_buffer_feasibility.py`、`test_label_extension.py`、`test_path_reconstruction.py`。
- `test1.py`、`test_new.py`、`test_algorithm2.py` 等不合規。

## 9. Figure naming

- 圖名描述圖的內容與實驗關聯：`exp01_arrival_time_v01.pdf`、`buffer_occupancy_timeline_v01.png`。
- 分步圖可用 `step_01_source_label.png`；整組須有 README 或 manifest 說明案例、順序與對應模型。

## 10. Historical naming

- 確認模型後置於 `docs/archive/<model>/`，例如 `docs/archive/finite_grid/algorithm_finite_grid_v04.md`。
- `archive/` 表示研究階段，不表示內容錯誤；舊路徑的引用需同步修正。`old/`、`old2/`、`backup/` 不作分類名稱。

## 11. Examples

| 角色 | 建議名稱 |
|---|---|
| 問題定義 | `problem_formulation_v03.md` |
| 排程容量模型 | `contact_capacity_model_v01.md` |
| 正式對照模型 | `algorithm_store_and_forward_v01.md` |
| Buffer ablation | `algorithm_buffer_ablation_v01.md` |
| 會議紀錄 | `advisor_meeting_20261124.md` |
| 交接快照 | `handover_20261124.md` |

## 12. Forbidden patterns and rename procedure

- 待稽核詞：`final`、`final2`、`latest`、`new`、`new2`、`update`、`updated`、`modified`、`copy`、`backup`、`old`、`old2`、`temp`、`tmp`、`test1`、`test2`、`版本`、`新版`、`舊版`、`最終版`、`最新版`、`沒有XX`、`有XX`。出現即檢查語意；例如 `test_sequential_bundle_update.py` 的 `update` 是測試行為，不是版本標記。
- 提案先檢查目的路徑是否存在、是否撞名或同內容，再搜尋 Markdown、README、handover、程式 import、shell、config、結果引用。不能確定就標 `[RENAME NEEDS CONFIRMATION]`。
- 只有使用者明確指示「執行重新命名」後，才用 `git mv` 改名並同步更新引用；不得以 copy/delete、覆蓋或 `*_new` 解決撞名。
