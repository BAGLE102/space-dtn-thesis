# Research History v01

本文件只記錄有檔案與 Git 歷史可追溯的版本演進；2026-12-03 使用者已選 11 月模型為現行基準，正式入口見 `docs/current_research_state_v01.md`。歷史版本保留，不以日期或版本號推定其最佳性。

| 階段 | 做了什麼 | 為何轉向／限制 | 後繼或對照 | 證據 |
|---|---|---|---|---|
| 舊 M0／v03 | 早期單節點 Label、簡化 Buffer 或無既有占用。 | 不能直接處理現行逐包預約與路徑資源狀態。 | v04 有背景占用與多 Label。 | `docs/current_algorithm_snapshot_v01.md` §文件差異；`docs/research_reality_audit_v01.md`。 |
| v04 finite-grid／aggregate quota（10 月） | 有限時間格點、逐包處理、aggregate contact quota、完整接收後轉送。 | aggregate quota 可能允許已接受傳輸在同一 contact 時段重疊；不能聲稱完整可執行鏈路排程或連續時間最優。 | 11 月 continuous-time／transmission reservation 原型。 | `docs/sequential_label_setting_v04.md`；`docs/formal_problem_algorithm_definition_v01.md`；`docs/research_reality_audit_v01.md`。 |
| 11/03 store-and-forward 區間候選 | 改用 departure-time interval Label 與 transmission reservation。 | 當時是候選，文件寫明尚待老師確認；舊實驗未含完整目的地 Buffer。 | 11/03 新驗證套件、11/11 雙模式實作。 | `docs/store_forward_label_20261103.md`；Git `fefccb2`。 |
| 11/11 cut-through 共存 | 同一套模型加入 CT 與 SF 兩個模式，SF 為程式預設。 | CT 當時的實驗結果不能推成全域最佳證明；有自我重疊與路徑規則待處理。 | 11/23 禁止 node revisit。 | `docs/cut_through_coexist_20261111.md`；Git `1b3121f`、`5938e65`。 |
| 11/23 禁止重訪與新 formulation | 搜尋、validator、oracle 共同加入 no-revisit；新問題定義採 continuous time、F_c reservation、O_n(t) 分段線性 Buffer、Earliest Arrival。 | `reached[c]` 與 visited history 的關係尚未證明安全；`own=0` 背景契約仍有分歧。 | 11/24 論文虛擬碼、12/02 endpoint 實作整理。 | Git `197b27d`、`d962056`；`docs/problem_formulation_current_20261123.md`。 |
| 11/24–12/02 驗證及方法整理 | server 重跑 3,000 cases／5,961 bundles、兩模式回放；論文虛擬碼更新；12/02 `solve_region` 用端點單側極限。 | 格點比較與回放是 testing evidence；端點切點要求尚待驗證；不保證一般最優或多包 global optimum。 | 現行實作審查中。 | `results_server_20261124/README.md`、`val_sf.jsonl`、`val_ct.jsonl`；`docs/relay_buffer_filter_20261202.md`；Git `b450a79`。 |

`src/experiments/dtn_validation/results_server_20261124/` 的結果以各自模型與執行日解讀；早期 aggregate quota 或禁止重訪之前的實驗不可與它們當作同模型效果比較。sr1／sr10 只代表 repo 內的 simplified comparison methods。
