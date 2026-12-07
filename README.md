# Space DTN 碩士論文研究

以區間 Label 搜尋不可分割 bundle 的最早到達路由，納入 contact 傳輸時段預約與逐步 Buffer 占用。

## 目前進度

**現行研究基準是 2026-11-23 的連續時間／contact 傳輸時段預約模型。** 每次處理一個 bundle；接受後更新資源，再處理下一包。已有區間 Label 實作與指定設定下的測試；尚無一般連續時間最優或多包聯合最優保證。詳見[現行研究狀態索引](docs/current_research_state_v01.md)。

**驗證警示（2026-12-03；2026-12-07 已修正，去重改以（連線, 已經過節點）判斷，見 [修正紀錄](docs/review/reached_visited_fix_20261207.md)；11/24 效能結果的計算時間需重跑）：** 已保存同模型 `reached[c]` 漏解反例：兩種轉送模式的搜尋均回傳無解，但存在可行排程。處理並重驗之前，暫停以效能比較支持一般方法 claim。詳見[反例](docs/review/reached_prefix_counterexample_20261203.md)與[驗證盤點](docs/review/validation_claim_audit_20261203.md)。

- **[交接手冊（ATA 100 格式，2026-11-24）：其他 AI 接手請先讀](docs/handover/HANDOVER_ATA100_20261124.md)**
- [現行研究狀態與文件入口](docs/current_research_state_v01.md)
- [現行 Problem Formulation](docs/problem_formulation_current_20261123.md)
- [對應 Algorithm Pseudocode](docs/pseudocode_20261123.md)
- [進度與下一步](PROGRESS.md)
- [10 月舊模型正式定義](docs/formal_problem_algorithm_definition_v01.md)
- [研究合理性與風險審查（含兩包傳輸重疊反例）](docs/research_reality_audit_v01.md)
- [更新紀錄](CHANGELOG.md)
- [集中式 DTN 架構與研究假設](docs/centralized_dtn_architecture_v01.md)
- [10 月 v04 演算法（歷史）](docs/sequential_label_setting_v04.md)
- [v04 模型快照（歷史）](docs/current_algorithm_snapshot_v01.md)
- [v04 正確性驗證總結（歷史）](docs/algorithm_validation_summary_v01.md)
- [v04 符號與公式（歷史）](docs/algorithm_symbols_and_equations_v01.md)
- [v04 逐步搜尋說明（歷史）](docs/algorithm_walkthrough_v01.md)
- [v04 中文程式註解導讀、架構圖與流程圖（歷史）](docs/code_reading_guide_v01.md)

## 舊模型簡報與圖解

- [問題、參數與演算法定義簡報（20 頁，舊模型）](output/presentations/整包路由_問題參數與演算法定義_v01.pptx)
- [20 頁圖解簡報（舊模型，含中央架構與 Q／U 觀察）](output/presentations/整包路由_Label_Setting_圖解版_v02_中央架構與Q-U觀察.pptx)
- [17 頁圖解簡報（舊版）](output/presentations/整包路由_Label_Setting_圖解版_v01.pptx)
- [逐步詳解簡報](output/presentations/整包路由_Label_Setting_逐步詳解_v02.pptx)
- [17 張逐頁圖片](output/presentations/圖解版逐頁圖/)

![等待造成 buffer 超量](output/presentations/圖解版逐頁圖/diagram_11.png)

## 舊模型執行驗證

### 可替換拓樸的實驗入口

新增[拓樸／Bundle需求／演算法拆分架構](docs/modular_routing_v01.md)，範例設定為 `configs/ppt_modular/experiment.json`，可用 `--algorithm` 替換同模型演算法；[PPT 案例本次結果](output/experiments/ppt_modular_20261012/report/report.md)。

不必修改搜尋程式；改 JSON 的 nodes、bundles、時間格點，或 CSV 的 contacts 即可：

```sh
python -m src.experiments --config configs/walkthrough.json
```

小案例可加 `--oracle` 與獨立完整搜尋比對；加 `--validate-only` 可先檢查設定。預設建立新的輸出資料夾，保存路徑、每跳時間、Label與Q事件紀錄。

- [操作說明與欄位定義](docs/experiment_framework_v01.md)
- [PPT兩包案例設定](configs/walkthrough.json)及[contact表](configs/walkthrough_contacts.csv)
- [中文節點與半秒格點範例](configs/minimal.json)

本節命令使用舊 finite-grid／aggregate quota 搜尋核心，不屬於現行 11 月模型；現行實作與驗證入口見 [dtn_validation 說明](src/experiments/dtn_validation/README.md)。

PPT拓樸的[執行報告](output/experiments/ppt_topology_run_20261006/report/report.md)提供兩包路徑、每跳時間與buffer檢查。可在路由完成後，用`python -m src.experiments.report --run 執行結果資料夾`做排程重播與輸出路徑圖；這是事後檢查，不改搜尋規則。

### 單元測試

從專案根目錄執行（已在 Python 3.12 驗證；核心搜尋與單元測試使用標準函式庫）：

```sh
python -m unittest discover -s tests -v
```

保存的驗證結果在 [output/validation](output/validation/)。繪圖程式另需 matplotlib、numpy、Pillow 與適用中文字型；它們不是執行核心測試的必要套件。

## 版本注意事項

以 [現行研究狀態索引](docs/current_research_state_v01.md) 判定文件角色。11 月 Problem Formulation 與對應 pseudocode 是目前基準；v04、M0 及其測試／簡報只作歷史模型資料。檔名版本號只在同一文件系列內有意義。

## 資料夾

| 路徑 | 內容 |
|---|---|
| docs/ | 研究筆記、定義、正確性論證、歷史版本 |
| src/validation/ | v04 舊模型搜尋原型與驗證工具 |
| src/experiments/dtn_validation/ | 11 月模型的實作、驗證及實驗入口 |
| src/experiments/ | 其他實驗及舊模型工具；依子資料夾文件辨識模型 |
| configs/ | 可替換的JSON／CSV拓樸與bundle設定 |
| tests/ | 單元測試 |
| output/validation/ | 已保存的測試資料、結果與反例 |
| output/experiments/ | 每次案例執行的輸入、路徑、Label與資源紀錄 |
| output/presentations/ | 簡報及逐頁圖片 |
| figures/ | 研究圖解 |

原始論文 PDF、暫存檔、憑證與重複 ZIP 不納入 Git。簡報與圖片納入版本紀錄。

## 更新方式

每次完成研究或程式工作後，更新相關文件與進度、執行適用檢查，再 commit 與 push。Git 紀錄以有意義的工作單位保存；本專案未設定背景檔案監控或定時自動上傳。


小型實驗套件與重現方式：[small_experiment_suite_v01.md](docs/small_experiment_suite_v01.md)。


桌面實驗GUI：`python -m src.experiments.gui`，或使用 `launch_experiment_gui.pyw`。操作說明見 [desktop_gui_v01.md](docs/desktop_gui_v01.md)。

Ring Road初步實驗：[結果報告](output/experiments/ring_road_study_v01_20261011/report.md)、[完整一天摘要](output/experiments/ring_road_study_v01_20261011/full_day_summary.csv)、[實驗方法與重現](docs/ring_road_experiment_protocol_v01.md)。完整一天12組壓力設定有11組完成、1組逾時；隨機單包兩組仍逾時。這不是完整論文效能比較，且aggregate模型的同Contact傳送重疊尚未修正。
