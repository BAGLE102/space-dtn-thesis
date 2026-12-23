# Ring Road 2×2 對比（2026-12-23）

本方法、SR-CGR（sr10、sr1）× 收完才轉（SF）、邊收邊送（CT）。

- 執行：`python3 run_2x2_ring_road.py --buffers 3 30 --flows 175 --out <檔案>`
- 拓樸：47 節點、3,172 條 contact；175 包、0.3～3 MB、0.1 MB/s；hot spot 無上限，送到任一 hot spot 即送達；seed 1～10
- `REPEAT_RULE = "C2"`（Ring Road 傳播延遲為 0）；演算法未改
- 延遲只算同一 seed 六種組合都送達的包；區間為 95% CI（t 分布，n = 10）
- sr1、sr10 是簡化版 SR-CGR，不是完整標準 CGR
- 兩個工作同時執行，`wall` 只供參考
