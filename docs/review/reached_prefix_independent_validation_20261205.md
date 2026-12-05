# `reached[c]` 漏解：獨立小例驗證（2026-12-05）

基準 commit：`ab29b12f8b13616596130428f99791b18ddd9635`（本機與 `origin/main` 核對一致）。已核對 `AGENTS.md`、`docs/current_research_state_v01.md`、`docs/problem_formulation_current_20261123.md`、`docs/pseudocode_20261123.md` 與 `docs/review/reached_prefix_counterexample_20261203.md`。未修改現行搜尋規則。

## 重現命令與證據

在 repository 根目錄執行：

```powershell
python -m src.experiments.dtn_validation.diagnostics.reached_prefix_counterexample
python -m src.experiments.dtn_validation.diagnostics.reached_prefix_independent_reference
python -m unittest -v tests.test_reached_prefix_counterexample tests.test_reached_prefix_independent_reference
```

第二個命令產出 `docs/review/reached_prefix_reference_results_20261205.json`，保存六個完整輸入、所有簡單路徑、精確有理數起送區間、可行排程、Buffer 峰值、搜尋 trace 與 mismatch。第一個命令在 SF／CT 都輸出 `search=None, witness_valid=True, witness_arrival=8`。[TESTED]

## 獨立 reference 的範圍

`src/experiments/dtn_validation/diagnostics/reached_prefix_independent_reference.py` 的 reference 不匯入現行搜尋、區間篩選、`oracle.py` 或 `validate.py`；另立的 current-search adapter 僅建立相同輸入並以 `sys.settrace` 讀取現行 `insert()` 的局部變數。Reference 自行列舉全部不重訪節點的簡單路徑，使用 `Fraction` 表示連續起送時間。[TESTED]

本組案例所有 contact 以 1 MB/s 傳 1 MB、延遲 0；除 `B→C` 外，合法起送窗口均是單點。Reference 從 `[a,b−1]` 出發，以 SF 相鄰起送差至少 1、CT 起送差至少 0 傳播前後界；`B→C` 保留完整閉區間，沒有格點取樣。A 的背景與固定 A 收／發時間決定其 Buffer 可行性；其他節點沒有背景，等速且符合轉送順序使自身占用落在 `[0,1]`。另於事件左右極限、區間兩端和中點核對峰值。這是**案例族專用的精確 reference**，不是一般連續時間 oracle。[NOT PROVEN]

## 基本案例與完整 witness

- Bundle：`src=S, dst=D, g=0, S=1 MB, M=1 MB, T=8`。
- Contacts：`S→A [0,1]`、`A→B [1,2]`、`S→B [3,4]`、`B→C [2,5]`、`C→A [6,7]`、`A→D [7,8]`；各速率 1 MB/s、延遲 0、無預約。
- A 背景 Buffer 在 `[2,6)` 為 1 MB，其他時間與節點為 0。
- 簡單 `S→D` 路徑恰有兩條：`S→A→D` 因 A 等待時背景滿載而不可行；`S→B→C→A→D` 可行。`S→A→B→C→A→D` 重訪 A，不屬允許路徑。[TESTED]

兩種模式皆可用以下排程；本例傳播延遲 0，故「送完」即下游「收完」：

| Hop | Contact | 起送 | 送完／收完 | 預約區間 |
|---|---|---:|---:|---|
| 1 | `S→B` | 3 | 4 | `[3,4]` |
| 2 | `B→C` | 4 | 5 | `[4,5]` |
| 3 | `C→A` | 6 | 7 | `[6,7]` |
| 4 | `A→D` | 7 | 8 | `[7,8]` |

各節點總 Buffer 峰值：`S=1, B=1, C=1, A=1, D=1 MB`；A 開始接收時 `t=6`，背景已清空；抵達 D 為 `t=8`。[TESTED] SF 的 `B→C` 合法起送集合為 `{4}`；CT 為整段 `[3,4]`，其中 `@3` 可邊收邊轉，B 峰值為 0。[TESTED]

本案例唯一進入 D 的 contact 是 `A→D [7,8]`，傳輸需 1 秒，因此任何可行排程的抵達時間至少為 8；上表達成此下界。這只證明本案例的 earliest arrival。[TESTED]

## 搜尋 trace 與擾動

基本案例：SF 先以 prefix `S→A→B` 將 `B→C` 候選 `[2,4]` 插入 `reached[b_c]`；後續 `S→B` prefix 的候選 `[4,4]` 被全數扣除。CT 後續候選為 `[3,4]`，也被扣除。兩模式都回傳 `None`，獨立 reference 則有可行排程。trace 只讀取現行函式，沒有改動函式。[TESTED]

| 擾動（其餘同基本案例） | SF reference／搜尋 | CT reference／搜尋 | 解讀 |
|---|---|---|---|
| A 背景於 `5.5` 結束 | `8 / None` | `8 / None` | A 接收前清空，漏解維持 |
| A 背景延至 `6.5` 結束 | `None / None` | `None / None` | A 接收 `[6,7]` 時超量 |
| A 背景從 `0` 開始至 `6` | `8 / 8` | `8 / 8` | 早期 `S→A` prefix 被阻，未先佔用 `reached[b_c]` |
| `B→C` 窗口縮至 `[2,4]` | `None / None` | `8 / None` | SF 趕不上；CT 可在 `@3` 同時收送 |
| 移除 A 背景 | `8 / 8` | `8 / 8` | 直接路徑 `S→A→D` 可行，會掩蓋 `B→C` 被扣除 |

所有擾動均為 **[SYNTHETIC] [STRESS TEST]**，只用於定位機制，不代表實際衛星 contact plan。以上 mismatch 仍屬同一 `reached[c]` 問題，未發現不同機制的新反例。[TESTED]

## 結論界線

- **[TESTED]** 現行實作在基本案例及指定擾動有 feasibility false negative；跨 prefix 的 `reached[c]` 扣除是可觀察的直接原因。
- **[NOT PROVEN]** 保留 prefix 後的一般完整性、continuous-time global earliest-arrival optimality、端點規則全面正確性、逐包以外的整批最優性。此輪未試作替代搜尋，也未進行效能比較。
- 下一步由主研究決定候選修正；保留本案例作 regression，修正後再用不共用搜尋與 feasibility helper 的更廣泛小例 oracle 驗證。
