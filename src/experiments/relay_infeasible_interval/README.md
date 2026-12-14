# 中繼 Buffer 判定：不可行區間法（2026-12-09～12-14）

使用者 12/12 起把「禁止區間法」改稱「不可行區間法」；程式與 12/9 文件仍沿用舊名，兩者指同一方法。

**狀態（2026-12-15 更新）**：已換入主程式，正式版本在 `dtn_validation/dtn/infeasible.py`（無 BIG 時間上限；前一跳受限的中繼與來源都改用單一上界 s_max）。`ours.py` 的 `source_filter`、`buffer_filter` 在 cut-through 下呼叫新方法；切點法保留為 `source_filter_cut`、`buffer_filter_cut`，本資料夾的核對與計時腳本都明確以 `*_cut` 當舊方法。本資料夾的 `smart*.py` 為原型，保留作紀錄。

## 方法摘要

- 這一包在中繼的量 ＝ 已收 − 已送；前一跳未受 hi₁ 限制（s ≤ σ）時是固定的三角形，只隨 s 平移。
- Q_max ＝ S(1 − 慢的速率 / 快的速率)；危險時段 Z ＝ {t : O(t) > M − Q_max}。
- 不可行區間：背景轉折點 x（Ô(x) > M − Q_max）給 (x − u_R, x − u_L)；三角形最高點給 Z − u_p。
- 前一跳受 hi₁ 限制（s > σ）：P ＝ O ＋ 已收；P 的轉折點給上界 s ≤ x − τ₂·need/S；P > M 的時段不可開始送。
- 可行 ＝ 候選區間扣掉所有不可行區間。

## 檔案

| 檔案 | 內容 |
|---|---|
| `smart3.py` | 主要實作 `smart_filter3`（只看相關視窗，bisect） |
| `smart2.py` | 完整版 `smart_filter2`、`level_set` |
| `smart.py` | `minus_open`（扣開區間）與早期只含未受限情況的版本 |
| `fsi.py` | forbidden-start 事件法（12/8），也提供隨機案例產生器 `case`、`star` |
| `check_random.py N` | 隨機中繼案例：與 `buffer_filter` 及逐點 `relay_ok` 比對 |
| `check_edge.py N` | 13 個構造邊界案例＋N 個邊界隨機案例，逐點比對 |
| `check_end_to_end.py` | 3,000 個驗證情境、5,961 包，整個規劃流程只換中繼判定，對照現行結果與格點 oracle |
| `bench_random_topology.py topo N M seed old/new` | 隨機拓樸計時（config.json 的 performance 設定） |
| `bench_ring_road.py flows seed M old/new/newq` | Ring Road 計時；contact plan 路徑用環境變數 `RING_ROAD_PLAN`，預設 `tmp/topology_sources/`（原檔不提交） |
| `check_k_upper_bound.py N` | 前一跳受 hi₁ 限制時，以單一上界 s_max ＝ min(轉折點上界, z₁) 求可行集合，與逐點真值比對 |
| `check_main_validation.py` | 主程式換新方法後：驗證情境逐次比對新舊判定、逐包比對到達時間與 oracle |
| `check_main_random_topology.py topo N M seed` | 同上，隨機拓樸，與 12/9 切點法結果逐包比對（環境變數 RULE 可選 C／C2） |
| `check_main_ring_road.py flows seed M` | 同上，Ring Road |
| `check_edge_main.py N` | 主程式版本的邊界案例逐點核對 |
| `results/` | 12/9 的計時原始結果與摘要 |

## 驗證結果（12/9；12/14 在 repo 路徑重跑小規模皆通過）

- 隨機中繼案例：2,872 個案例 0 不一致；另 16,177 個 0 不一致；逐點約 126 萬點 0 錯。
- 邊界：13 個構造＋4,647 個邊界隨機案例，逐點約 418 萬點，0 不一致。
- 端到端：5,961 包到達時間與現行程式全部相同；對 1/16 秒格點 oracle：較晚 0、漏解 0、多解 0、較早 18；回放失敗 0。
- 計時：隨機拓樸 M = 3 MB 判定快 2.14～2.66 倍、30 MB 約 1.1 倍；Ring Road 3 MB 快 1.54～1.79 倍、30 MB 無差異。所有組到達時間完全相同。詳見 `docs/relay_two_methods_*_20261209.md`。

## 執行

```bash
python3 src/experiments/relay_infeasible_interval/check_random.py 3000
python3 src/experiments/relay_infeasible_interval/check_edge.py 5000
python3 src/experiments/relay_infeasible_interval/check_end_to_end.py
```
