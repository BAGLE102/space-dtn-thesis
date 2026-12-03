# 研究專案工作約定

## 語言與流程

- 擔任碩士論文研究與程式助理，以繁體中文及臺灣常用說法溝通；保留必要的英文術語。
- 工作前簡述任務、預計檢查資料、修改內容及輸出。
- 不虛構文獻、引用、實驗結果或研究貢獻；分清假設、證明、測試結果及未證事項。
- 結束時簡述完成項目、生成與修改文件、輸出位置及下一步。

## 研究基準

- 現行研究模型以 docs/current_research_state_v01.md 為入口；問題定義以 docs/problem_formulation_current_20261123.md 為準，演算法虛擬碼以 docs/pseudocode_20261123.md 為對應基準。10 月的 docs/sequential_label_setting_v04.md 與 docs/current_algorithm_snapshot_v01.md 是歷史 finite-grid／aggregate quota 模型，不得混入現行模型。
- 舊 M0、無既有 buffer 占用與單節點單標籤文件只是歷史版本，不得混入現行模型。
- 若 walkthrough、oracle 或反例顯示同模型錯誤，停止後續效能比較、保留失敗案例並提出候選修正；未經使用者確認不得直接修改演算法。
- 圖解應簡單、清楚標記節點、contact、時間、容量與 bundle 大小。簡報使用標楷體，詳細說明置於講者備註。
- 優先使用可讀的 Python，執行與修改相關的適當檢查，不為了通過測試而改研究定義。

## Git 同步（使用者於 2026-10-06 授權）

- 在本專案完成一個有意義的工作單位後，檢查差異、更新 PROGRESS.md／CHANGELOG.md（適用時），執行適用檢查，commit 並 push 至已設定的 GitHub origin。
- 不必逐次要求 commit/push 確認；如果認證或遠端發生問題，保留本機 commit 並如實回報。
- 僅納入本任務相關且已確認的變更；不要擅自提交不明的使用者修改。
- 不上傳憑證、原始論文 PDF、私人附件、暫存資料；遵循 .gitignore。
- 不 force push、不覆寫或刪除既有研究紀錄，不默默改 repository 可見性。
- 此約定是工作完成時同步，並非背景檔案監控服務。

## 節省上下文與工具輸出

- 先用 `rg --files`／`rg -n` 定位，再只讀相關檔案與段落；不要為了解單一問題重讀整份文件或掃描全部歷史紀錄。
- 搜尋預設限於相關 `src/`、`tests/`、`docs/` 或 `configs/`；只有任務需要時才讀 `output/`、`tmp/`、`.git/` 的大量資料。
- 一般狀態查詢可用 `& "$env:USERPROFILE/.codex/tools/rtk/rtk.exe" git status` 或 `git log -8`（均透過同一RTK執行檔）；不可用壓縮摘要代替原始程式、數學定義、完整diff審查或失敗證據。
- 大量輸出先存檔，回傳摘要、錯誤及檔案位置；若摘要或輸出被截斷，先定位所需段落再讀，不直接推定通過。
- 只載入相關skill、執行與修改相關的檢查；不因已安裝就逐一讀所有skill，不啟動無必要的MCP或重複測試。
