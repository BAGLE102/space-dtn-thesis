# Repository Naming Audit v01

日期：2026-12-03。第一輪唯讀盤點；**未執行 rename**。以遠端 `origin/main` 的 1,796 個追蹤路徑及本機 17 個既有未追蹤路徑為範圍，含 `output/`、`figures/`、`configs/`、`src/`、`tests/`。PDF、ZIP、`.git/`、忽略檔案與未追蹤 `.local/` 內部不做內容或命名結論。程式／文件引用搜尋限可讀的文字檔；二進位簡報內部的連結尚未查。基準中 `docs/` 92、`src/` 179、`configs/` 68、`output/` 1,406 個追蹤路徑；`output/presentations/` 有 85 個追蹤路徑。此計數不含本次新建的兩份文件。

## Naming Problems Summary

1. `docs/` 混合 specification、review、handoff、PPT 修改紀錄，且有日期前綴（`1013`、`1021`、`1103`）、持續文件的 dated copy（`problem_formulation_current_20261123.md`）與 `new`。
2. `output/presentations/` 的中文檔名、`新版`、`v1.x`、只有 `1021.pptx` 的名稱難以判斷模型和用途；root 還有 12 個未追蹤的簡報／圖片／講稿路徑。這些都是使用者工作檔，不可擅自提交、改名或合併。
3. 少數研究腳本以 `rr_run2.py`、`an3.py` 這類序號或縮寫命名；`results_no_revisit/` 等資料夾按暫時設定命名，需先核對模型與產生腳本。
4. `update`、`latest` 等字串有語意上的合法用法，例如 `test_sequential_bundle_update.py` 是測試更新行為；不能只靠關鍵字批量改名。
5. `AGENTS.md` 指定 `sequential_label_setting_v04.md` 與 `current_algorithm_snapshot_v01.md` 為現行基準；11 月的 `problem_formulation_current_20261123.md` 與新交接手冊卻描述另一個「現行」模型。先解決研究狀態衝突，再建立 `current_research_state_v01.md` 或重排 canonical 文件。此稽核不判定哪個模型應取代哪個。

## Proposed Naming Convention

新整理檔案用小寫 `snake_case`，規格用 `vNN`，事件／run 才用 `YYYYMMDD`；檔名描述用途和模型，review 放 `docs/review/`，已確認的歷史模型放 `docs/archive/<model>/`。完整規則見 `docs/repository_naming_convention_v01.md`。

## Rename Candidates

`Proposed Path` 是提案，未建立目錄或移動檔案。`— [RENAME NEEDS CONFIRMATION]` 表示不能安全指定目的地。信心指**命名與語意判斷**，不代表改名已獲准。

| Current Path | Problem | Proposed Path | Reason | Confidence |
|---|---|---|---|---|
| `docs/research_reality_audit_v01.md` | review 與 spec 混放 | `docs/review/research_reality_audit_v01.md` | 內容是研究合理性與證據審查。 | HIGH |
| `docs/ai_safe_interval_review_20261021.md` | review 與 spec 混放 | `docs/review/ai_safe_interval_review_20261021.md` | 明言是外部 AI 方法審查，日期為審查事件。 | HIGH |
| `docs/ai_safe_interval_revision_review_20261021.md` | review 與 spec 混放 | `docs/review/ai_safe_interval_revision_review_20261021.md` | 是修訂審查；保留事件日期。 | HIGH |
| `docs/contact_splitting_method_audit_20261102.md` | audit 與 spec 混放 | `docs/review/contact_splitting_method_audit_20261102.md` | 內容是方法查核與待決定事項。 | HIGH |
| `docs/cut_through_audit_20261102.md` | audit 與 spec 混放；工作樹已有修改 | `docs/review/cut_through_audit_20261102.md` | 內容是模型／案例查核；執行前須先審查使用者修改。 | MEDIUM |
| `docs/research_background_objectives_ste_review_20261025.md` | review 與寫作稿混放 | `docs/review/research_background_objectives_ste_review_20261025.md` | 是寫作與事實檢查，不是背景規格。 | HIGH |
| `docs/dominance_correctness_review_v01.md` | review 與 spec 混放 | `docs/review/dominance_correctness_review_v01.md` | 對 dominance 作正確性審查。 | HIGH |
| `docs/extension_correctness_review_v01.md` | review 與 spec 混放 | `docs/review/extension_correctness_review_v01.md` | 對 extension 作正確性審查。 | HIGH |
| `docs/search_completeness_review_v01.md` | review 與 spec 混放 | `docs/review/search_completeness_review_v01.md` | 對完整性作審查。 | HIGH |
| `docs/transmission_time_claim_review_v01.md` | review 與 spec 混放 | `docs/review/transmission_time_claim_review_v01.md` | 檢查主張，而非規格。 | HIGH |
| `docs/previous_ppt_review_v01.md` | review 與 spec 混放 | `docs/review/previous_ppt_review_v01.md` | 是舊 PPT 的逐頁審查。 | HIGH |
| `docs/reviewer_assessment_v02.md` | review 與 spec 混放 | `docs/review/reviewer_assessment_v02.md` | 評估文件；需核對是否為外部 reviewer 意見。 | MEDIUM |
| `docs/new_ppt_outline_v02.md` | `new` 依賴當時語境 | `docs/archive/presentation_drafts/meeting_ppt_outline_v02.md` | 文件明言是待確認的 meeting PPT 草稿，且後續 storyline 已覆蓋。 | MEDIUM |
| `docs/1013_store_forward_ppt_revision_20261103.md` | 不完整日期前綴 | `docs/archive/presentation_revisions/store_and_forward_ppt_revision_20261103.md` | 內容是 1013 到 1103 的簡報修改紀錄；原簡報關聯須保留於正文。 | MEDIUM |
| `docs/1021_concrete_start_intervals_ppt_20261021.md` | 不完整日期前綴 | `docs/archive/presentation_revisions/concrete_start_intervals_ppt_revision_20261021.md` | 內容是當日簡報修訂紀錄。 | MEDIUM |
| `docs/1103_store_forward_slide_notes_20261103.md` | 不完整日期前綴 | `docs/archive/presentation_revisions/store_and_forward_slide_notes_20261103.md` | 內容是 1103 簡報逐頁備註；須和簡報版本對應。 | MEDIUM |
| `docs/algorithm_design_v02.md` | 名稱看似現行，內容為舊 M0 | `docs/archive/m0/algorithm_design_v02.md` | 舊模型必須與現行研究定義分隔。 | HIGH |
| `docs/algorithm_design_v03.md` | 名稱看似現行，內容為無既有占用模型 | `docs/archive/no_existing_occupancy/algorithm_design_v03.md` | `current_algorithm_snapshot_v01.md` 已明列其假設不適用 v04。 | HIGH |
| `docs/buffer_model_v03.md` | 同上 | `docs/archive/no_existing_occupancy/buffer_model_v03.md` | 與 `algorithm_design_v03.md` 同模型。 | HIGH |
| `docs/problem_formulation_v02.md` | 名稱看似現行，內容為舊 M0 | `docs/archive/m0/problem_formulation_v02.md` | 文件開頭明定 M0。 | HIGH |
| `docs/algorithm_pseudocode_v02.md` | 名稱看似現行，內容含 M0-Lex | `docs/archive/m0/algorithm_pseudocode_v02.md` | README 已警告不能取代 v04。 | MEDIUM |
| `docs/phase1_deliverables_v02.md` | 舊研究階段文件混於現行 docs | `docs/archive/phase1/phase1_deliverables_v02.md` | 內容整理 Phase 1 交付與過時模型。 | MEDIUM |
| `docs/thesis_progress_handoff_20261102.md` | handoff 命名不一致 | `docs/archive/handover/handover_20261102.md` | 內容是 11/02 交接快照；與同日其他 handoff 是否重複須先比對。 | LOW |
| `docs/problem_formulation_current_20261123.md` | `current` 加日期，且 canonical 衝突 | — `[RENAME NEEDS CONFIRMATION]` | 須確認 11 月模型是正式後繼、候選稿還是歷史快照。 | LOW |
| `docs/pseudocode_20261123.md` | 日期取代版本，且模型有差異 | — `[RENAME NEEDS CONFIRMATION]` | 須確認與 v04 及 `algorithm_pseudocode_v01.md` 的系列關係。 | LOW |
| `docs/relay_buffer_filter_20261202.md` | 方法文件以日期命名 | — `[RENAME NEEDS CONFIRMATION]` | 須確認是持續修訂的 method specification，還是 12/02 的研究快照。 | LOW |
| `docs/thesis_pseudocode_20261124.tex` | 論文虛擬碼以日期命名 | — `[RENAME NEEDS CONFIRMATION]` | 須確認與 `thesis_pseudocode_v01.tex` 的模型和版本關係。 | LOW |
| `docs/handover/HANDOVER_ATA100_20261124.md` | 大寫與 handover 慣例不一致 | `docs/handover/handover_20261124.md` | 明確是 11/24 交接手冊；內部文件編號 SDTN-HO-001 應保留。 | MEDIUM |
| `docs/interval_label_pseudocode_20261102.md` | 日期取代版本 | — `[RENAME NEEDS CONFIRMATION]` | 須確認是正式 variant、候選方法或簡報用稿。 | LOW |
| `docs/store_forward_label_20261103.md` | model 名稱縮寫、日期與版本用途未明 | — `[RENAME NEEDS CONFIRMATION]` | 內容有虛擬碼與初步驗證；需確定是否正式模型定義。 | LOW |
| `output/presentations/1021.pptx` | 只看檔名無法知道內容 | — `[RENAME NEEDS CONFIRMATION]` | 須比對同日數份簡報的主題、順序及內容。 | LOW |
| `output/presentations/1103_新版演算法完整流程_v1.1.pptx` 至 `..._v1.26.pptx` | `新版`、中文與 `v1.x` | — `[RENAME NEEDS CONFIRMATION]` | 26 份歷史修訂；須逐份核對版本、是否重複及引用，不能自動轉 `vNN`。 | LOW |
| `output/presentations/On占用曲線講解_v1.0.pptx` 至 `..._v1.16.pptx` | 中文與 `v1.x` | — `[RENAME NEEDS CONFIRMATION]` | 17 份序列需先確認原始圖、修訂及引用。 | LOW |
| `src/experiments/store_forward/rr_run2.py`、`rr_run3.py`、`an3.py` | 序號／縮寫無法表示目的 | — `[RENAME NEEDS CONFIRMATION]` | `README.md` 稱 `rr_run2.py` 為舊執行器；須確認各腳本的實驗角色與 import。 | LOW |
| `src/experiments/dtn_validation/results_no_revisit/` | 用排除條件命名，可能是正式模型差異 | — `[RENAME NEEDS CONFIRMATION]` | 需核對 no-revisit 的實驗設定、結果 provenance；不能假稱 ablation。 | LOW |
| `src/experiments/dtn_validation/results_server_20261124/` | 以執行環境命名 | — `[RENAME NEEDS CONFIRMATION]` | 日期表示 run snapshot 合理；須確認各檔是否屬同一實驗、是否可搬入 `results/expNN/...`。 | LOW |
| `configs/experiments_v01/03_buffer_B_8.json` | 大寫字母與序號缺少實驗 ID | — `[RENAME NEEDS CONFIRMATION]` | 須先核對 manifest 與數值單位；整組設定檔應一併命名。 | LOW |
| `Space_DTN_Problem_Definition_Label_Setting_v01.pptx`（未追蹤） | 大寫混用 | — `[RENAME NEEDS CONFIRMATION]` | 須確認簡報內容與歸檔位置；屬使用者未追蹤工作檔。 | LOW |
| `方法報告_精簡版.pptx`、`方法報告_詳細版.pptx`（未追蹤） | 中文、以長短區分 | — `[RENAME NEEDS CONFIRMATION]` | 須確認是否同一簡報的兩種受眾版本或草稿。 | LOW |
| `流程圖1_整體流程.png` 至 `流程圖3_回推.png`（未追蹤） | 中文與不一致編號 | — `[RENAME NEEDS CONFIRMATION]` | 須確認對應的模型、簡報與圖組順序。 | LOW |

其餘 `docs/` 日期前綴（`1021_*`、`ppt_1007_*`）、`output/presentations/` 中文／`v1.x` 系列、root 未追蹤簡報，以及 `output/` 的 run 產物列為**批次待審**：目前只完成檔名盤點，沒有逐一核對內容或宣稱可安全改名。`src/experiments/latest_predecessor_check.py` 的 `latest` 是被檢查的規則，`tests/test_sequential_bundle_update.py` 的 `update` 是行為，暫不列改名；`figures/algorithm_walkthrough/step_06_resource_update.png` 也是操作名稱。

## Ambiguous Files

- `problem_formulation_current_20261123.md`、`pseudocode_20261123.md`、`relay_buffer_filter_20261202.md`、`thesis_pseudocode_20261124.tex`：需使用者確認正式研究狀態與模型先後；不能把 11–12 月內容直接覆蓋或搬進 v04 系列。
- 同日 11/02 多份 handoff（含目前未追蹤的中／英文 v2）：需比較內容與用途後再選歸檔名稱，避免撞名。
- `1021.pptx`、1103 與 `On` 系列及 root 未追蹤簡報：需查簡報內文和是否為同一稿的修訂。
- `rr_run2.py`、`rr_run3.py`、`an3.py`、`results_no_revisit/`：需確定腳本依賴、結果模型和是否仍在使用。

## Reference Risks

下表為 rename 前的**文字引用初查**（README、docs、src、tests、configs、`.github`、進度紀錄）；實施時仍須重跑完整搜尋，並查相對路徑、圖檔、二進位簡報及執行命令。表中 `—` 只代表本次文字搜尋未找到。

| File to Rename | Referenced By |
|---|---|
| `docs/research_reality_audit_v01.md` | `README.md`, `PROGRESS.md`, `docs/formal_problem_algorithm_definition_v01.md` |
| `docs/ai_safe_interval_review_20261021.md` | `PROGRESS.md`, `docs/ai_safe_interval_revision_review_20261021.md` |
| `docs/cut_through_audit_20261102.md` | `PROGRESS.md`, 未追蹤的兩份 `docs/thesis_handoff_20261102_v2_*` |
| `docs/contact_splitting_method_audit_20261102.md` | `PROGRESS.md`, 未追蹤的兩份 `docs/thesis_handoff_20261102_v2_*` |
| `docs/new_ppt_outline_v02.md` | `docs/phase1_deliverables_v02.md`, `docs/ppt_storyline_revision_v03.md` |
| `docs/algorithm_design_v02.md` | `docs/new_ppt_outline_v02.md`, `docs/phase1_deliverables_v02.md` |
| `docs/algorithm_design_v03.md` | `docs/phase1_deliverables_v02.md`, `docs/ppt_storyline_revision_v03.md`, `docs/research_scope_v03.md` |
| `docs/buffer_model_v03.md` | `docs/algorithm_design_v03.md`, `docs/phase1_deliverables_v02.md`, `docs/ppt_storyline_revision_v03.md`, `docs/research_scope_v03.md` |
| `docs/problem_formulation_current_20261123.md` | `CHANGELOG.md`；其正文反向引用 v04 與 `pseudocode_20261123.md` |
| `docs/pseudocode_20261123.md` | `CHANGELOG.md`, `docs/problem_formulation_current_20261123.md` |
| `docs/relay_buffer_filter_20261202.md` | `PROGRESS.md`, `CHANGELOG.md` |
| `docs/thesis_pseudocode_20261124.tex` | `CHANGELOG.md` |
| `docs/handover/HANDOVER_ATA100_20261124.md` | `README.md`, `CHANGELOG.md`, 文件自身的路徑索引 |
| `docs/interval_label_pseudocode_20261102.md` | `PROGRESS.md`, 未追蹤的兩份 `docs/thesis_handoff_20261102_v2_*` |
| `docs/store_forward_label_20261103.md` | `CHANGELOG.md`, `PROGRESS.md`, `docs/1013_store_forward_ppt_revision_20261103.md`, `docs/1103_store_forward_slide_notes_20261103.md`, `src/presentations/build_1013_store_forward_20261103.mjs` |
| `docs/thesis_progress_handoff_20261102.md` | `PROGRESS.md`, `docs/contact_splitting_flowchart_20261102.md`, 未追蹤的兩份 `docs/thesis_handoff_20261102_v2_*` |
| `output/presentations/1021.pptx` | `PROGRESS.md`, `docs/1021_concrete_start_intervals_ppt_20261021.md`, `docs/1021_ppt_interval_revision_20261021.md`, `docs/thesis_progress_handoff_20261102.md` |
| `src/experiments/store_forward/rr_run2.py` | `src/experiments/store_forward/README.md`；`rr_exp.py`、`topo.py` 的 import 與相對執行目錄須另查 |
| `src/experiments/dtn_validation/results_no_revisit/` | `CHANGELOG.md`, `docs/cut_through_coexist_20261111.md` |

高風險：`README.md`、`AGENTS.md`、`src/validation/build_report.py` 明確引用 v04／snapshot 的現行路徑；任何 canonical 文件搬移均需先取得研究定義決策。`output/presentations/` 的 deck 可能由 `src/presentations/` 生成，改名時需同步輸入／輸出常數與圖檔路徑。

## Recommended Rename Order

1. 確認 canonical 研究狀態與模型分界；列出不能改動的正式入口。
2. 確認每份 review、舊 M0／無既有占用文件及 handoff 的歸屬；先處理高信心的文件分類。
3. 核對簡報、圖與生成腳本的版本／引用，整理 `output/presentations/`；再核對實驗設定、程式和結果 provenance。
4. 每一批正式執行前檢查撞名及完整引用，用 `git mv` 搬移，更新文字與程式引用，跑適用檢查並審查 diff。

本輪沒有移動、刪除、覆蓋任何原檔。上述 proposed path 均需在「執行重新命名」獲明確指示後才可套用。

## Canonical decision after this audit（2026-12-03）

使用者已確認採用 11 月研究模型；正式入口見 `docs/current_research_state_v01.md`。上表對 `problem_formulation_current_20261123.md`、`pseudocode_20261123.md` 的「canonical 衝突／需確認模型」判斷已解決，但兩者的**改名目的路徑仍未批准**，且論文主轉送模式等其他待決事項不因本決定自動解決。稽核原表保留當時判讀；本輪仍未執行 rename。
