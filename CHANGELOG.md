# 更新紀錄

## 2026-12-22　Buffer 判定會議簡報 v2.17

- 新增 `output/presentations/1230_Buffer判定與演算法說明_v2.51.pptx`（腳本 `build_v2_51.js`）：步驟 3 三條圖統一時間軸與顏色；步驟 4 由 22 頁減為 16 頁，6 頁移到最後當備用；第 44 頁以後全部隱藏，放映頁碼連續。演算法未改。
- 新增 `output/presentations/1230_Buffer判定與演算法說明_v2.50.pptx`（腳本 `build_v2_50.js`）：步驟 3 改為切出候選區間（扣預約、送得完、接得上與來得及），「下一段的狀況」移到第 8 頁；步驟 4 改為逐一檢查候選區間，第 17 頁只留三種；第 26、29、30 頁用詞與符號對齊。演算法未改。
- 新增 `output/presentations/1230_Buffer判定與演算法說明_v2.49.pptx`（腳本 `build_v2_49.js`）：統一用詞，「送得完」只指時間（空檔長度 ≥ τ₂），「放得下」只指 buffer；第 9、14、15、17 頁與備忘稿。
- 新增 `output/presentations/1230_Buffer判定與演算法說明_v2.48.pptx`（腳本 `build_v2_48.js`，67 頁）：新增第 9 頁「步驟 4 的流程」；第 14 頁改為預約例子（空檔長度與兩種進來時間）；第 15 頁加上可用的判斷條件；第 9 頁以後頁碼加 1。
- 新增 `output/presentations/1230_Buffer判定與演算法說明_v2.47.pptx`（腳本 `build_v2_47.js`）：第 14、15 頁改為下一段、上一段的狀況與處理方式，第 16 頁為每個空檔怎麼算；移除窮舉測試頁；第 2、50、51 頁隱藏；移除畫面上的說明性文字。
- 新增 `output/presentations/1230_Buffer判定與演算法說明_v2.46.pptx`（腳本 `build_v2_46.js`，檔名日期改為 1230）：第 14 頁改為「預約可能怎麼擺」（下一段 6 種、上一段 4 種），第 15 頁改為「每個空檔怎麼算」（五種），第 16 頁加入預約擺法窮舉。
- 新增 `src/experiments/relay_case_enumeration/enumerate_reservations.py`：上一段 5 格、下一段 8 格的預約擺法全部列舉，884,736 種組合，與逐一試的答案 0 不一致。演算法未改。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v2.45.pptx`（腳本 `build_v2_45.js`）：只改第 14 頁備忘稿「指紅字那列」→「指藍底那列」與封面版本號。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v2.44.pptx`（腳本 `build_v2_44.js`，66 頁）：把各種狀況圖解附錄 14 頁接在最後（第 53～66 頁），全部設為隱藏；前 52 頁只改封面版本號。
- 新增附錄草稿 `output/presentations/1216_附錄_各種狀況圖解_v1.0.pptx`（腳本 `build_appendix_v1_0.js`，14 頁）：第 14、15 頁表格的每一列各畫一頁；例子用 `check_appendix.py` 和主程式核對，全部一致。尚未併入主簡報。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v2.43.pptx`（腳本 `build_v2_43.js`，52 頁）：新增第 14 頁「所有狀況」（依下一段的原因列）與第 16 頁「怎麼確認沒有漏」（窮舉測試）；原總表改為第 15 頁「每種狀況怎麼算」；頁碼全部更新。
- 新增 `src/experiments/relay_case_enumeration/`：中繼狀況窮舉測試，1,679,616 種組合，主程式與獨立逐一試的標準答案全部一致；反向檢查可抓到「有開就是三角形」的錯誤。演算法未改。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v2.42.pptx`（腳本 `build_v2_42.js`，50 頁）：第 2 頁換成 12/23 的五個問題與對應頁碼；新增第 27 頁「步驟 4：實際怎麼算」四步總整理。演算法未改。
- 新增 `docs/advisor_meeting_log.md`：會議紀錄（11 月初、12 月初、12/9、12/16、12/23），每次列出老師的問題、檢討、要修什麼、改了什麼與狀態。只記技術內容，不含錄音與逐字稿。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v2.41.pptx`（腳本 `build_v2_41.js`）：步驟 4 開頭改為五頁——兩個要決定的時間 p、s；上一跳為什麼盡量晚送；所有狀況（去掉代號，寫「目的地」）；上一跳延不到才會早到；佔用通式 q_s(t)。4-1～4-4 右上角改標「剛好接上」「會早到、來源」。演算法未改。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v2.40.pptx`（腳本 `build_v2_40.js`）：回應 12/23 會議——新增「所有狀況」頁（A、B1～B3、C1～C2、D、E）、老師例子兩頁（12～13 被預約，延得到／延不到），4-1～4-4 右上角標示狀況，三角形最高點註明只看這一包自己，會早到的原因補上被預約擋住。演算法未改。
- 新增 Ring Road 2×2 對比（`src/experiments/dtn_validation/run_2x2_ring_road.py`、`results_2x2_ring_road/`）：本方法與 SR-CGR × 收完才轉／邊收邊送，3 MB 與 30 MB、10 seeds。演算法未改。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v2.39.pptx`（腳本 `build_v2_39.js`）：4-4（2/3）的圖改為 O(t)、R(t) 疊圖，標出 E(t)、E(t)÷r_2、t、s_max，與左側式子一一對應。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v2.38.pptx`（腳本 `build_v2_38.js`）：4-4 拆成三頁——（1/3）梯形、（2/3）最晚出發時間 s_max（圖改回總量與 M）、（3/3）可用區間；D(t) 移到備忘稿，結果不變。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v2.37.pptx`（腳本 `build_v2_37.js`）：4-4 改用等價寫法「已經送掉 D(t) ≥ 必須送掉 E(t)」，s_max ＝ min_t{ t − E(t)÷r_2 }，取代 x_1、x_2 與停止點的正文說明；結果不變。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v2.36.pptx`（腳本 `build_v2_36.js`）：4-4 可用區間補上完整上下界 max{a, hi_1＋d_1＋Δ} ≤ s ≤ min{s_max, b−τ, T−τ−d}；來源下界 max{a, g}。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v2.35.pptx`（腳本 `build_v2_35.js`）：4-4 停止點由 s_max＋τ_2 改為固定已知的 x_1＋τ_2，避免循環寫法；`check_44_early_stop.py` 同步更新，20000 組結果一致。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v2.34.pptx`（腳本 `build_v2_34.js`）：4-4 可用區間頁改為 x_1／x_2、x_3… 分列，並加入停止條件 x ≥ s_max＋τ_2 即停（使用者提出，結果不變只減少檢查）；x_1 定義更正為「開始超過 M」，只碰到 M 不算。`check_44_early_stop.py` 隨機 20000 組驗證，與全掃描及逐點檢查一致。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v2.33.pptx`（腳本 `build_v2_33.js`）：4-4 正文改為兩頁，「為什麼要提早送」移到最後備用頁；演算法不變。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v2.32.pptx`（腳本 `build_v2_32.js`）：4-4 改為三頁——（1/3）佔用是梯形、（2/3）為什麼要提早送（送得快／慢兩圖）、（3/3）x、E(x)、s_max 與可用區間。圖例數值已逐點驗證（s_max＝6）。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v2.31.pptx`（腳本 `build_v2_31.js`）：4-4 拆成兩頁——（1/2）上一跳取最晚 hi_1 仍早到，收的時間固定；（2/2）s_max，圖下標出可用與不能用的 s。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v2.30.pptx`（腳本 `build_v2_30.js`）：4-4 改用數學式表示——R(t)（累積已收量）、E(x)（超出量）、s ≤ x−E(x)÷r_2、s_max。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v2.29.pptx`（腳本 `build_v2_29.js`）：4-4 簡化為「超出」「要提早」兩條式子，圖改為還沒送時的疊圖並標出 x、超出、s_max（圖例 s_max＝4 以逐點模擬核對），推導移到講稿。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v2.28.pptx`（腳本 `build_v2_28.js`）：4-3 背景轉折點拆成兩頁——（2/4）疊圖標出 x 那一刻的 h 與 q_s(x)，（3/4）換算成不能用的 s；修正原圖把 h 畫成整段時間的空間；共 42 頁。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v2.27.pptx`（腳本 `build_v2_27.js`）：4-3（1/3）改為進來比較快／出去比較快兩張圖，條件各自寫出；全份投影片不再使用 u_L、u_P、u_R。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v2.26.pptx`（腳本 `build_v2_26.js`）：4-4 補回完整式子（已收、條件、移項、s_max），圖例 s_max＝5.5 以逐點模擬核對；移除 T1、T2 符號，第 2 頁改為「可以出發的區間怎麼算」。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v2.25.pptx`（腳本 `build_v2_25.js`）：4-3（2/3）改為進來比較快／出去比較快兩張圖，α、β 改寫成「高度 ÷ 斜率」（與原 u_L、u_P、u_R 式以隨機數值核對一致）。
- 新增 `output/presentations/三角形隨s平移_v1.2.html`：三角形三個角標上 s＋u_L、s＋u_P、s＋u_R，圖下列出兩種情況的值。
- 新增 `output/presentations/三角形隨s平移_v1.1.html`：數值移到圖表下方並固定欄寬，拖動時版面不再抖動。
- 新增 `output/presentations/三角形隨s平移_v1.0.html`：可拖動 s 的單檔互動圖，展示剛好接上時三角形只平移、Q_max 不變，並標出不能用的 s。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v2.24.pptx`（腳本 `build_v2_24.js`）：第 10 頁後新增「背景 O(t) 怎麼更新」（四列更新表與內插式）；共 41 頁。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v2.23.pptx`（腳本 `build_v2_23.js`）：第 9 頁後新增「背景 O(t) 怎麼存」（只存轉折點、加入新的一包的更新例），第 9 頁圖上標籤改短避免壓線；共 40 頁。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v2.22.pptx`（腳本 `build_v2_22.js`、`example_block_v2_22.js`）：全部頁面比照步驟 3 簡化為「幾條式子＋一行紅字結論」，保留圖，細節留在講稿；4-3 合併與刪除併成一頁（共 39 頁）。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v2.21.pptx`（腳本 `build_v2_21.js`）：第 7 頁依手寫稿簡化為五個條件加一行候選範圍，拿掉數線與範例，細節移到講稿。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v2.20.pptx`（腳本 `build_v2_20.js`；新增 `fix_notes.py` 把備註換行拆成段落）：第 7 頁補候選範圍式子（下限、上限、扣預約、來源用 g）與範例數線；第 8 頁改為「找出所有 s，使 O(t)＋q_s(t) ≤ M 對 s＋u_L～s＋u_R 每一刻成立」，圖加放在某個 s 的三角形；第 9 頁改為 O(t)＝q_X＋q_Y，畫出各包與總和；第 11 頁並列進來比較快與出去比較快兩組圖。四頁講稿同步更新。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v2.19.pptx`（腳本 `build_v2_19.js`，備註段落於輸出後拆成獨立段落）：第 3 頁「模型假設」換上完整講稿，補「為什麼出發時間取一段範圍」。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v2.18.pptx`（腳本 `build_v2_18.js`、`example_block_v2_18.js`）：以 v2.17 為底，併入「多出口圖解版」的優點——4-4 與 4-3（2/4）補背景跳變取左右兩側較大值、4-3 註明 T1、T2 端點保留、多出口頁改為分段式 O(t)、第 3、4、4-1、4-2、4-3、4-4 與範例 A 頁講稿補細節（含為什麼要內插）；修正範例回推頁「抵達 A」為「抵達 H」。未採用 σ、Q₀、Q_peak、min/max 寫法，用詞維持「剛好接上／會早到」。
- 沿用 v2.16 版面，新增[多出口背景佔用圖與判定說明](output/presentations/1216_Buffer判定與演算法說明_v2.17_多出口圖解版.pptx)。修正 B 範例為接收固定、峰值 4 MB，更新公式和講者備註。PowerPoint 匯出 40 頁並核對圖表數值，未修改演算法。

## Buffer 判定會議簡報 v3.0

- 新增 `output/presentations/1216_Buffer判定與演算法說明_v2.17.pptx`（腳本 `build_v2_17.js`、`example_block_v2_17.js`）：依外部審閱修正——步驟 4 改為「選好下一條 contact 後檢查開始收到送完的整段時間」；新增「背景 O(t) 怎麼來（多個出口）」數值例；兩種情況改名「剛好接上／會早到」並列出 p＝s−d_1−Δ 或 hi_1；4-4 補第一次超過時刻 z_1、改正「整包等待」說法；範例 B 那頁改用 4-4（5+1+2＝8＜10，最多整包 4）；⟺ 改為文字（標楷體顯示成方框）。
- 新增 [雙出口與可行出發區間](output/presentations/Buffer判定_雙出口與可行出發區間_v3.0.pptx)，共 16 頁，含 6 張可編輯曲線圖及逐頁講者備註。以前段雙出口案例與後段節點 A 範例說明背景、分界與區間扣除。已在 PowerPoint 檢查顯示及圖表編輯，未更動演算法。

## 2026-12-21　逐包區間 Label 路由審閱稿

- 新增 [七章 LaTeX 原稿](docs/interval_routing_guide/guide.tex) 與 [第五章回放腳本](docs/interval_routing_guide/verify_examples.py)。採用 8e28b70 的 cut-through、無上限 hot spot 與標準 DSSR，未改演算法。
- 驗算 A 的可行出發區間 [2,5]，兩包分別於第 7、13 秒送達。獨立教學情境中，重訪 A 的放寬路徑第 7 秒抵達，重搜後直達第 10 秒。以上僅為指定案例的主程式回放。
- XeLaTeX 編譯兩次得 47 頁，需標楷體（DFKai-SB）。依 .gitignore 保留 PDF 於本機。

## 2026-12-15（演算法教學版簡報 v1.0）

- 新增 `output/presentations/1216_Buffer判定與演算法說明_v2.16.pptx`（腳本 `build_v2_16.js`，以 v2.14 為底）：回應 12/16 會議——新增「上次的問題與這次的回答」「模型假設（contact 獨佔、不搶占、先前封包已固定）」；步驟 4 改為剩餘空間 M−O(t)、O(t) 含所有出口、在離開時檢查；新增「先分兩種情況」（s ≤ hi_1+d_1+Δ 三角形／否則 4-4）；4-1 拆成三角形推導（已收−已送）與 Q_max 與進來時間（早到 w：Q_max＋r·w）；4-3（2/4）改用 α、β 與 T1＝x−β、T2＝x−α；待決新增模型假設確認。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v2.15.pptx`（腳本 `build_v2_15.js`）：4-2 改成式子表示、支援多段危險時段——L＝M−Q_max；每小段 [t_j,t_{j+1}] 的交點 c_j；往上跨 z_lo^k＝c_j、往下跨 z_hi^k＝c_j；D＝∪(z_lo^k,z_hi^k)；邊界 t_0、t_n；右圖改為兩段危險時段 (11,17)、(25,30)。4-3（1/4）頂點條件加上 k。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v2.14.pptx`（腳本 `build_v2_14.js`）：4-3 改為四頁；原（3/3）拆成（3/4）合併——照開始時間排好、下一段開始＜目前結尾就接起來（結尾取較晚）、否則另起一段，附 (6,10)(7,13)(10,14)→(6,14) 逐步例子；（4/4）刪除——候選出發時間扣掉合併段、端點保留（剛好等於 M）、剩下每段各建 label、扣光則該 contact 不能用，例 [2,18] 扣 (6,14) 剩 [2,6] 和 [14,18]。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v2.13.pptx`（腳本 `build_v2_13.js`）：4-2、4-3 照其他頁的版型整理——每頁一句重點＋3～4 條式子＋一張圖；4-2 只留危險時段定義與交點式；4-3 拆成三頁：（1/3）頂點、（2/3）危險時段裡的背景轉折點、（3/3）全部合起來刪掉，每頁的圖只標該頁用到的符號。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v2.12.pptx`（腳本 `build_v2_12.js`）：4-2 右圖補上左邊所有符號——O(t)、t_a ＝ 10、t_b ＝ 12、O(t_a) ＝ 14、O(t_b) ＝ 18、z_lo ＝ 11、z_hi ＝ 17、M、M − Q_max（Q_max ＝ 4）。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v2.11.pptx`（腳本 `build_v2_11.js`）：4-2 交點式的 O_a、O_b（標楷體下看起來像 0_a、0_b）改寫成 O(t_a)、O(t_b)，並說明是這一段兩端的背景佔用；式子拆兩行、例子拆四行避免換行。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v2.10.pptx`（腳本 `build_v2_10.js`）：4-2 左側補上 z_lo、z_hi 的通用算式：背景段 (t_a, O_a)→(t_b, O_b) 穿過 M − Q_max 時，交點 ＝ t_a ＋ (M − Q_max − O_a) ÷ (O_b − O_a) × (t_b − t_a)；往上穿過為 z_lo、往下為 z_hi；右側例子改為代入此式。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v2.9.pptx`（腳本 `build_v2_9.js`）：4-2 定義危險時段 (z_lo, z_hi)＝O(t) 與 M − Q_max 的交點，圖上標 z_lo ＝ 11、z_hi ＝ 17 並附直線方程式解法；說明 z_lo、z_hi 給 4-3 頂點檢查用，背景轉折點只看在不在危險時段裡。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v2.8.pptx`（腳本 `build_v2_8.js`＋`example_block_v2_8.js`）：在步驟 10 之後、待決問題之前加入 14 頁範例，照 10 個步驟走完來源、A、B、H 例子（L1～L4、A 的 4-1～4-3 解不等式得 [2,5]、4-4 s_max ＝ 6、回推 1／2 秒、7 秒抵達、寫入預約與佔用）。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v2.7.pptx`（腳本 `build_v2_7.js`）：4-3 右圖標上左邊式子的符號——z_lo、z_hi、x、h、O(x)、Q_max、s、s＋u_P、s＋u_R；數線各段標 ①②③。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v2.6.pptx`（腳本 `build_v2_6.js`）：4-3 左側改成通用式——三角形 (s＋u_L,0)(s＋u_P,Q_max)(s＋u_R,0)；頂點：z_lo − u_P ＜ s ＜ z_hi − u_P；轉折點 x：x − u_R ＋ (h/Q_max)(u_R − u_P) ＜ s ＜ x − u_L − (h/Q_max)(u_P − u_L)，h ＝ M − O(x)；整數例子只留在右側圖。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v2.5.pptx`（腳本 `build_v2_5.js`）：4-2、4-3 改用整數例子（封包 8、進 2 出 1、Q_max 4、上限 20、危險時段 11～17）；4-3 每個檢查點解一個不等式得到不能用的出發時間（頂點 7～13、轉折點 12 秒 6～10、16 秒 10～14），合併刪掉 6～14，並以 s＝7 示範「頂點沒事、轉折點爆」。已逐點暴力驗證不可行範圍為 (6, 14)。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v2.4.pptx`（腳本 `build_v2_4.js`）：步驟 7 的「∉ H」改成白話「抵達的節點不是 hot spot」。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v2.3.pptx`（腳本 `build_v2_3.js`）：4-2 與 4-3 用同一條背景曲線串起來——4-2 找出危險時段（O ＞ M − Q_max）交給 4-3；4-3 只檢查危險時段裡的頂點與背景轉折點，危險時段外的轉折點標「不用檢查」。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v2.2.pptx`（腳本 `build_v2_2.js`）：4-2、4-3、4-4 的圖改成斜線（收、送都要時間，不再直上直下）；4-3 標出轉折點 x 的相加值 9 ＋ 1.3 > 10，這一包疊在別人上面畫。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v2.1.pptx`（18 頁，腳本 `build_v2_1.js`）：照使用者定稿的 10 個通用步驟逐頁講（步驟 4 分 4-1 算 Q_max、4-2 上限 − Q_max 先篩、4-3 轉折點相加檢查、4-4 等待時只算 s_max），每頁一句白話＋式子；不用例子串場，不用 Z、σ 符號。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v2.0.pptx`（20 頁，腳本 `build_v2_0.js`）：依使用者描述重排——不講題目，第 2 頁直接畫流程（①列出對外 contact ②取能傳送的時間 ③用 buffer 切割 ④建立 label ⑤取 key 最小），之後用來源、A、B、H 例子照流程走完（L1～L4、清單排序、7 秒到 H、回推與寫入），每頁上方流程條標出目前步驟；補充頁放記一段時間的理由、去重與 DSSR。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v1.7.pptx`（腳本 `build_v1_7.js`、講稿 `notes_v1_7.json`）：最乾淨版，18 頁，畫面只放重點式子與圖（無副標、無文字框），完整說明在講稿（取自 v1.6；第 12 頁取自 v1.5）。第 14 頁新增去重示意圖、第 16 頁新增回推時間軸。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v1.6.pptx`（腳本 `build_v1_6.js`，以 v1.4 為底）：第 4 頁重做——副標定義 i ＝ 第 i 跳；加「前一個節點 →c_i→ 中繼節點 n →c_{i+1}→ 下一個節點」示意圖；contact 參數改用 a_i、b_i、r_i、d_i、F_i 並逐一說明；抵達寫成 A ＝ s_k ＋ τ_k ＋ d_k。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v1.5.pptx`（腳本 `build_v1_5.js`）：依使用者要求全份拿掉標題下的副標、文字不加框（流程圖節點保留框）；第 12 頁改成「6 秒開始送 vs 7 秒開始送」兩張堆疊圖；第 6、10、11、16 頁把原副標的重點移回內文。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v1.4.pptx`（腳本 `build_v1_4.js`）：依外部審閱修訂——封面填報告人；第 8 頁標明來源 → A → H、補 16 ＝ 20 − τ；第 9 頁改以「這一跳從哪裡出發」分流，hot spot 改為終點不檢查的備註；第 13 頁補 s_max ＝ 6 的算法。審閱稱 s_max 應為 5 不成立（第 8 秒只收到 2，不是 4），保留 6。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v1.3.pptx`（17 頁＋1 頁備用，腳本 `src/presentations/meeting_1216/build_v1_3.js`）：改以演算法設計為主軸——問題、符號、限制、導航式想法、label 與記一段時間的理由、5 步驟、算能送的時間、buffer 判定分流、Q_max 兩種情況、三角形、等待與來源 s_max、中繼 A 完整例子、label 去重、DSSR、回推與更新、6 個待決問題；12/9 澄清移到備用頁。每頁附逐字講稿。
- 新增 `output/presentations/1216_Buffer判定與演算法說明_v1.2.pptx`（10 頁，腳本 `src/presentations/meeting_1216/build_v1_2.js`）：依使用者指定順序——封面、釐清 12/9 r₂ 誤會、問題定義與符號表、5 個限制條件、演算法 5 步驟（明列建立 label）、Q_max 兩種情況分開列式（不合併 min/max）、要等待與來源的 s_max、Label 去重與 DSSR 區分、回推與資源更新、6 個待決問題；每頁附逐字講稿。
- 新增 `output/presentations/演算法教學_v1.0.pptx`（93 頁，自學用）：六章（問題定義、Label 與搜尋、Buffer 判定、DSSR 與終止、為什麼是對的、總複習），每個概念依「為什麼需要 → 直覺 → 推導 → 例子 → 小結」；新增推導頁（因果條件三頁、a* 兩頁、單一上界與 z₁、三角形三種情況、相似三角形、只有兩個來源、d = 0 不終止的直覺、5.1／5.8／5.9 證明想法）與例子逐步四頁。
- 每章 2–3 題練習與答案；數值題以 `src/presentations/algo_illustrated/examples/exercises.py` 驗證（因果條件 12 秒、三角形高 2 MB、來源 s_max = 7、異質速率中繼不可行 (9, 21)）。

## 2026-12-15（演算法圖解簡報 v2.0）

- 新增 `output/presentations/演算法圖解_v2.0.pptx`（58 頁，開會用）：每頁「白話一句 → 圖 → 公式」，六部分（問題與占用、整體流程、Label 與延伸、Buffer 判定、DSSR、性質與實驗）；每個概念先一般式，再用同一個 4 節點例子示範。
- 例子數字全部以主程式驗證（`src/presentations/algo_illustrated/examples/`）：貫穿例子 S→A→H 於 7 秒送達（c₂ 候選 [2,7]∪[13,16] → Buffer 判定後 [2,5]，逐點暴力檢查一致）；「早出發不一定好」例子前一跳 5–9 秒可行；DSSR 例子第一輪 S→A→B→A→H（25 秒）→ θ={A} → 第二輪 S→A→B→H（30 秒）。

## 2026-12-15（演算法提案簡報 v1.1）

- 依外部審核意見修正 `output/presentations/演算法提案_v1.1.pptx`（32 頁）：去重措辭（受限集合互不包含時兩個都保留；扣除後保留端點）、刪除「ESPPRC 為 NP-hard」推論改為狀態數上界 2^|θ|、中繼占用受限時為梯形、補 v_k ∈ H、n ∉ H、q_dst 期間、P̂／H_K／E_K／z₁ 定義、Q_max = 0 特例、SEARCH 至多 |N|+1 次、VERIFY 失敗不寫入、期限 T、「送達率」改「排程接受率」。
- 新增三頁：為什麼路徑不重複經過節點（FEAP-CB、Jain 2004 原文已查證）、數值例子（前一跳最早出發不可行、最晚出發可行）、實驗設計（Ring Road 全部等速 → Q_max = 0，需加異質速率情境；只記最早出發的對照版本待實作）。
- 審核意見中「區間相減產生開區間」不成立：`minus()` 保留端點，結果一律為閉區間。

## 2026-12-15（上午，採標準 DSSR；演算法提案簡報）

- 使用者決定：不重複經過節點採標準 DSSR（回推後才檢查重複），終止性改以模型假設「所有 contact 傳播延遲 d ≥ d_min > 0」保證（命題 5.7：每跳 key 至少增加 d_min；SPPRC 資源嚴格遞增前提，Irnich & Desaulniers 2005）。
- `ours.py`：新增 `REPEAT_RULE = "OLD"` 並設為預設；"C"、"C2" 保留為選項。`check_main_*.py` 的 RULE 預設改為 OLD。`counterexamples/zero_delay_loop.py`（d = 0）改為明確使用方案 C。
- 核對：`tests/` 87 項通過；`check_main_validation.py`（RULE=OLD）5,961 包到達時間與既有結果全同、對 oracle 較晚 0、漏解 0、回放失敗 0；來源 12,475 次、中繼 10,181 次判定新舊逐次相同。
- 注意：Ring Road 原檔傳播延遲為 0，不符合 d > 0 假設；正式實驗前需改用真實傳播延遲（待與指導教授確認算法）。
- 文件：`docs/method_description_20261214.md` 改為標準 DSSR（4.1、4.7、4.10、4.11、5.10、5.11、7.1）；claude.ai 版尚未同步。
- 簡報：`output/presentations/演算法提案_v1.0.pptx`（開會用，29 頁：問題定義、演算法架構、Buffer 判定、DSSR 與性質、實驗規劃），產生程式 `src/presentations/algo_proposal/build_v1_0.js`。

## 2026-12-15（主程式改用新 Buffer 判定與方案 C）

**程式**
- 新增 `src/experiments/dtn_validation/dtn/infeasible.py`：來源與前一跳受 hi₁ 限制的中繼用單一上界 s_max ＝ min(轉折點上界, z₁)，z₁ ＝ inf{t : P(t) > M}；前一跳不受限的中繼用不可行區間法。無窮以 None 表示，沒有 BIG 時間上限。
- `ours.py`：`source_filter`、`buffer_filter`（cut-through）改呼叫新方法；切點法改名 `source_filter_cut`、`buffer_filter_cut` 保留作驗證對照；store-and-forward 與目的地仍用切點法。
- `ours.py`：搜尋加入方案 C（取出重複經過節點的 Label 即回傳 `Repeat`，`plan` 加入 θ 重搜），修正零延遲等速迴圈下 SEARCH 可能不終止的問題。另加候選規則 `REPEAT_RULE = "C2"`（只在零權重迴圈中斷），預設仍為 "C"。
- 新方法以背景合法（O ≤ M）為前提：相關時間窗內背景超過 M 時（例如 11 月的人工背景測試，`topology.small_case` 預設 legal=False），`source_filter`、`buffer_filter` 退回切點法，保持原行為。未加此退回時，`tests/test_dssr_and_free_nodes.py` 有 32 項失敗（例：seed 86，新來源判定把這一包離開後的背景超量也當成限制而誤拒）；加入後 `tests/` 全部 87 項通過。
- 核對與計時腳本改以 `*_cut` 明確指定舊方法；`counterexamples/zero_delay_loop.py` 改為示範新程式正確拒絕。新增回歸腳本 `check_main_validation.py`、`check_main_random_topology.py`、`check_main_ring_road.py`、`check_edge_main.py`。

**核對（結果全部與既有結果相同）**
- 驗證情境 3,000 個、5,961 包（方案 C 與 C2 各一次）：每次來源、中繼判定新舊逐次相同；到達時間與舊程式全同；對格點 oracle 較晚 0、漏解 0；回放失敗 0。
- 隨機拓樸 random_20n／40n、M = 3／30 MB、seed 1～3、各 300 包，C2：12 組到達時間全部與 12/9 結果相同（20 節點另逐次比對新舊判定，全同）。方案 C 有 2 組各差 1～2 包：同一背景下逐包比較，方案 C 與舊 DSSR 的到達時間全同，只有一包選了同時送達的另一組出發時間，後續背景因此不同。
- Ring Road 15 組（C2，等同方案 C）：到達時間全部與 12/9 結果相同；每次判定新舊逐次相同。
- 邊界案例（構造＋2,806 個邊界隨機）逐點約 254 萬點，主程式版本 0 錯。

**速度（同一環境、單核、不含逐次比對）**
- random_20n、M = 3、seed 1：舊 DSSR 17.0 秒、方案 C 74.8 秒、C2 17.6 秒。
- Ring Road、3 MB、175 包、seed 1：舊 DSSR 19.5 秒、C2（＝方案 C）49.7 秒。Ring Road 所有弧權重為 0，C2 不會比 C 快；附錄 D 已證明此設定不中斷也會終止。

**文件**：方法說明（claude.ai 與 `docs/method_description_20261214.md`）更新 4.5（依單調性分類、來源與受限中繼的單一上界）、4.7、4.10、4.11、5.6、5.9、5.10、新增 5.11、6.1、6.3、7.1、7.2 與流程圖；新增 `docs/review/scheme_C2_zero_weight_interrupt_20261215.md`；更新 `docs/current_research_state_v01.md`、交接 prompt。

## 2026-12-14（命題 5.9 審閱稿）

- 新增 [命題 5.9 v1.1](docs/proposition_5_9_20261214_v1.1.md)，區分現行 SEARCH 的條件式保證與候選方案 C。含反例及 Ring Road 設定分析。僅更新文件，未修改演算法。

## 2026-12-14（深夜，終止性反例）

- 重現另一個模型指出的問題：d = 0 且等速的迴圈下，DSSR 放寬搜尋的單輪 SEARCH 可能不終止（Label 右端點幾何逼近上限）。保存反例 `src/experiments/dtn_validation/counterexamples/zero_delay_loop.py` 與說明 `docs/review/nontermination_zero_delay_loop_20261214.md`，列出三個候選修正，待使用者決定；未修改演算法。

## 2026-12-14（夜，技術意見交叉檢視）

- 新增 `docs/method_description_20261214.md`：由 claude.ai 方法說明文件匯出（模型、方法、正確性分析、計算量）。
- 新增 `docs/contribution_and_cross_review_20261214.md`：研究貢獻「一主兩配角」、去重正確性的替代論證與四個條件、Buffer 判定依單調性的統一分類與 s_max（z₁ 取下確界）、BIG 限制、第二目標暫緩、優先順序。
- 新增 `src/experiments/relay_infeasible_interval/check_k_upper_bound.py`：前一跳受限時以單一上界求可行集合，與逐點真值比對；未修改 `ours.py`。

## 2026-12-14（晚，12/9 疑問重新解讀）

- 重讀 12/9 會議逐字稿：老師把 rate out 理解成節點總送出速率，並以為判斷只看進來那一刻的快照；式子本身正確，問題是符號不精準。「各連線速率獨立或共用」是先前的過度解讀，不再列為待確認事項。
- 改寫 `docs/advisor_multi_neighbor_rate_20261214.md`；更新交接 prompt、PROGRESS。新增 `output/presentations/1214_中繼Buffer判定_開會報告_v1.1.pptx`：第 2～4 頁改為老師的理解、總占用分解 O_B(t) ＋ q_b(t)、背景不是快照；Q_max 改寫為 S(1 − min(r₁, r₂)/max(r₁, r₂))。

## 2026-12-14（補上 12/9～12/14 的工作）

- 新增 `src/experiments/relay_infeasible_interval/`：中繼 Buffer 判定的不可行區間法（12/9 稱禁止區間法）獨立實作、三關驗證腳本、隨機拓樸與 Ring Road 計時腳本及 12/9 原始結果。絕對路徑改為相對路徑；Ring Road contact plan 改由 `RING_ROAD_PLAN` 或 `tmp/topology_sources/` 讀取（原檔不提交）。`ours.py` 未修改。
- 12/14 在 repo 路徑重跑：隨機中繼 383 案例、邊界 281 案例皆 0 不一致；端到端 5,961 包與現行程式全部相同，較晚 0、漏解 0、回放失敗 0。
- 新增文件：`docs/relay_forbidden_start_general_v1.0.md`（12/8 forbidden-start 一般式）、`docs/relay_infeasible_interval_proof_v1.0.md`（證明與驗證，未經老師審閱）、`docs/relay_two_methods_random_topology_20261209.md`、`docs/relay_two_methods_ring_road_20261209.md`、`docs/advisor_multi_neighbor_rate_20261214.md`（老師 12/9 多鄰居速率問題與待確認假設）、`docs/handoff_20261214.md`（AI 交接 prompt）。
- `output/presentations/` 加入 12/7～12/14 簡報 30 份：方法可行性報告、Buffer 判定 SOP、切點斜率法、危險區法、禁止區間法、新方法提案、簡易提案、1212 不可行區間法完整介紹、1214 開會報告、口試簡報初稿 v0.1（只有背景、文獻、方法），以及禁止區間法前 12 頁講稿。

## 2026-12-08

- 使用者決定：只採用 cut-through，論文與簡報不再呈現與 store-and-forward 的比較（`current_research_state_v01.md`）。

## 2026-12-07（晚，數值依據盤點）

- 新增 `docs/review/parameter_basis_audit_20261207.md`：演算法內已無沒有依據的取值；段內代表點 m 換成 1/7、6/7 處結果完全相同（1,500 案例 × 2 模式）。列出同分取捨、驗證工具與實驗參數中尚無依據或與黃文龍學長設定不同之處。
- 虛擬碼 md（中英）演算法 5 改為現行寫法（兩端內側極限），移除殘留的 1/3、2/3；`solve_region` 加註 m 的作用。演算法行為未改。

## 2026-12-07（晚，背景合法）

- 使用者決定：以「背景合法」（規劃前每一刻 O_n ≤ M）為前提。問題定義第 5 節加入前提與歸納證明：只寫入驗證通過的排程時背景保持合法，所以只檢查 own > 0 的時刻是精確的。
- `topology.small_case(seed, legal=True)`：超過 M 的背景等比例縮到最高點為 M，亂數順序不變。`run_validation.py` 預設合法背景，`--overfull-background` 重現 11 月設定，每列加 `legal_background`。
- 新增 `tests/test_legal_background.py`；驗證 3,000 案例 × 2 模式結果存於 `results_20261207_legal/`：較晚 0、漏解 0、回放失敗 0，案例 2663 不再出現。

## 2026-12-07（晚，續）

- 使用者決定：送到任一 hot spot 即算送達（同黃文龍學長模型）。`Problem.dst` 可為節點集合（`model.is_dst`）；搜尋、目的地篩選、`validate`、`commit`、格點 oracle、SR-CGR 對照組都改以實際到達的節點處理。路徑碰到第一個目的地即結束，`validate` 拒絕以目的地當中繼的路徑。
- `run_ring_road.py` 預設送到任一 hot spot，`--fixed-hot` 還原 11 月設定；結果新增 `to`（實際送達的 hot spot），續跑鍵加入 `anycast`。
- 測試新增目的地集合案例（300 案例 × 2 模式 × 有無上限）：不晚於格點 oracle；hot spot 無上限時不晚於各別指定目的地的最早者；註解版結果相同。單一目的地的前 800 驗證案例 × 2 模式與 11/24 結果逐筆相同。

## 2026-12-07（晚）

- 使用者決定：論文主模式為 cut-through；採黃文龍學長拓樸設定，hot spot Buffer 無上限。
- `Problem` 新增 `free`（Buffer 無上限節點）；`validate` 的來源／中繼／目的地檢查與 `ours` 的三個篩選對 free 節點直接通過（中繼仍檢查轉送時間）。`run_ring_road.py` 預設 hot spot 1–6 為 free，新增 `--hot-limited` 還原 11 月設定，續跑鍵加入 `hot_unlimited`。
- 加速：`plan` 改用 decremental state space relaxation（θ 逐步加大）。效能 seed 1 的 16 組到達時間與修正版完全相同，總計算時間 966 → 416 秒（修正前 245 秒）。先試的 Feillet 不可達節點做法在隨機拓樸反而變慢，未採用。
- 新增 `tests/test_dssr_and_free_nodes.py`；驗證 3,000 案例 × 2 模式重跑，與 11/24 結果逐筆相同。註解版 `src/algorithm` 同步。
- 問題定義、虛擬碼（md 中英、tex）、現行研究狀態、交接手冊同步更新。

## 2026-12-07

- 經使用者確認，修正 `reached` 去重漏解：`insert()` 改以（連線, 已經過節點）記錄，新 Label 只被已經過節點為其子集的舊紀錄扣除（elementary SPPRC 支配條件）。`dtn/ours.py` 與註解版 `src/algorithm/ours.py` 同步；`tests/test_reached_prefix_counterexample.py` 移除 expected failure。
- 固定反例 6 組 × 2 模式與獨立 reference 一致；驗證 3,000 案例 × 2 模式與 `results_server_20261124` 逐筆相同。效能 seed 1：16 組中 15 組到達時間相同，40 節點計算時間增加 3.6–8.2 倍。詳見 `docs/review/reached_visited_fix_20261207.md`。
- 虛擬碼（md 中英、tex）、交接手冊、現行研究狀態、README 警示同步更新。

## 2026-12-05

- 新增 `reached[c]` 案例專用獨立 reference、六組精確區間驗證結果、搜尋 trace、回歸測試與審核報告；SF／CT 基本案例均確認 8 秒可行排程被漏掉。現行演算法與搜尋規則未修改。

- 將已確認的 `reached[c]` 同模型漏解與效能 claim 暫停狀態同步至現行研究狀態索引及 README。重跑固定反例與 3 個針對性測試（2 個 expected failure）；未修改演算法、模型或實驗結果。

## 2026-12-03

- 新增現行模型 claim／evidence 審核 `docs/review/validation_claim_audit_20261203.md` 與 `tests/test_reached_prefix_counterexample.py`。固定反例的獨立 witness 檢查通過，搜尋在 SF／CT 兩模式均維持 expected failure；未修改核心演算法或既有結果。

- 使用者選定 11 月研究模型為現行基準；新增 `docs/current_research_state_v01.md`，同步 AGENTS.md、README.md、交接手冊及稽核／歷史文件的狀態註記。保留 v04 原文作歷史紀錄；未執行 rename 或改動演算法。

- 完成研究狀態 Repository Audit：新增重要檔案分類與衝突審查 `docs/review/repository_state_audit_v01.md`，以及版本演進 `docs/research_history_v01.md`。保留現行基準衝突待主研究對話裁定；未修改演算法、模型、結果或檔名。

- 完成 repository naming audit 第一輪：新增命名規範與稽核表，涵蓋追蹤／未追蹤路徑、候選改名、待確認語意及引用風險。未執行 rename，未更動演算法或既有結果。

## 2026-12-02

- 依使用者要求，`solve_region` 移除段內 1/3、2/3 取樣，改為直接取兩端的內側極限求直線（新增 `lim`：左端用右極限、右端用左極限；固定時刻維持左右較大值），與論文寫法一致。`src/experiments/dtn_validation/dtn/ours.py` 與註解版 `src/algorithm/ours.py` 同步修改。
- 改前改後逐一比對：隨機 6,000 組的來源、中繼、目的地篩選與完整 plan 結果全部相同；驗證 60 個案例（收完才轉、邊收邊轉）的本方法結果與 `results_server_20261124` 逐筆相同；隨機暴力比對 0 個不一致。搜尋規則、Buffer 模型、轉發規則都沒有改。
- 交接手冊、`relay_buffer_filter_20261202.md`、論文虛擬碼同步移除 1/3、2/3 的說明。

- 新增 `docs/relay_buffer_filter_20261202.md`，整理任意中繼節點的分段線性 Buffer 篩選通式、lo／hi 符號與流程圖。
- 明確區分現行實作與待核對的開區段／切點獨立納入要求；尚未確認合法背景下有端點反例，未修改演算法程式。
- 研究以方法提出為主，既有實驗數字暫不作為本方案依據。

## 2026-11-24

- 依使用者決定，論文虛擬碼演算法 5 改為「以分段兩端點的值求直線」，端點取靠段內一側的極限值以處理瞬間跳變；交接手冊同步說明程式以段內兩點求同一條直線，兩者結果相同。

- 論文虛擬碼演算法 5 改為直接寫成一次函數 v(s)=a+k·s 解不等式，移除「段內 1/3、2/3 取點求斜率」：那是程式實作細節，先前誤寫進論文虛擬碼，導致其他 AI 當成方法的一部分。交接手冊同步註明。

- 論文虛擬碼補上完整符號表（網路與 bundle、時間與占用、搜尋、演算法 5 內部），程式變數 own 改為數學符號 $x_n(t)$ 並加定義。

- 新增論文用虛擬碼 `docs/thesis_pseudocode_20261124.tex`（algorithmicx，7 個演算法 + 三種節點 Buffer 檢查表），對應現行 `ours.py`。依使用者要求不使用自創詞彙：`lag` 以符號 Δ(c₁,c₂)=max(0,τ₁−τ₂) 加白話說明，只保留一條轉送規則，收完才轉僅列為對照方法。以 XeLaTeX 編譯預覽無錯誤。

- 交接手冊 11-20-00 新增 WARNING：不得自創詞彙，只用有來源的術語或白話描述；程式變數名（如 `lag`）不得直接當論文用語。

- 新增交接手冊 `docs/handover/HANDOVER_ATA100_20261124.md`（ATA 100 編排：章-節-主題、頁段、WARNING／CAUTION／NOTE），README 加入連結。標明 AGENTS.md／README 指向的 v04 基準為舊模型，現行以 `dtn_validation/dtn/` 為準。

- 實驗室伺服器重跑（`results_server_20261124/`）：步驟 1–3 完成，與雲端結果重疊部分逐筆一致；隨機拓樸 10 個種子補齊。3 MB 時本方法比 sr10 多 4.1～13.2 個百分點（成對 95% CI 皆不含 0），30 MB 三種方法皆接近 100%。步驟 4（Ring Road 3 MB）仍在伺服器執行。

- 使用者要求立即執行：已上傳 ZIP、核對 SHA256、完成伺服器試跑並啟動正式四組批次（PID 205037）。確認 flock 阻擋第二份、SSH 連線結束後背景仍跑；尚未完成全部模擬。

- 第三次執行流程補強：三個 runner 檢查包編號是否完整且不重複；驗證案例同時檢查 replay 與 result，已知 later 仍需明確允許。舊的完整筆數但失敗／重複資料不再被誤判完成。
- 效能與 ring road 在首個 VALIDATION_FAILED bundle 當下拋出流程例外，入口立即記錄 `<out>.failed.jsonl` 並停止，不再等整組跑完；不改搜尋或容量／Buffer 規則。
- 已跑 15 個回歸測試與 11 個故障／入口情境，包含真實案例 2663 的未允許停止及明確允許通過；原有 val_sf／val_ct 各 3,000 案例完整性檢查通過，檔案雜湊未變。
- 更新桌面 `dtn_sim.zip`，僅三個 runner entry 改動，其餘演算法／拓樸／套件項目保持原樣。測試摘要見 `output/script_resume_checks_20261124/summary.json`；原包備份在私有 build 目錄。
- 限制：未重跑正式效能實驗；本機無可用 Linux，flock 僅靜態核對。續跑時 incomplete／time_limit 的效能組會整組重跑；建議啟動記錄採 `>> run_server.log` 避免第二次啟動先清空日誌。

- 執行流程修正（不影響演算法與既有結果）：新增 `dtn/runio.py`，三個執行腳本共用。
  - 驗證失敗即停：本方法排程回放失敗時，`run_performance.py`、`run_ring_road.py` 立刻停止；`run_validation.py` 遇回放失敗、missed、extra 立刻停止，跑完後若有未列在 `--known-later` 的 later 案例也以錯誤結束。
  - 續跑：結果檔最後一行不完整時，連同同一組已寫入的行一起截掉並整組重跑；`run_validation.py` 改為一個案例整批寫入。已測試：截斷後續跑的結果與不中斷時相同（不含計時欄位）。
  - 第二次修正（依外部檢查）：
    - 完整性改為逐組判斷：驗證案例要有該案例全部包的紀錄才算完成（包數由 `small_case` 重新產生，舊檔也適用）；不完整的組在啟動時從主檔移除並重跑。
    - 驗證失敗的組不寫入主檔，改寫到 `<out>.failed.jsonl`，不算完成；主檔中若有帶失敗的組也會被移除。
    - 未列在 `--known-later` 的 later 改為發現當下就停止。
    - 已測試：案例中途停在完整行尾、失敗組續跑、未知 later 三種情境；既有 `results_no_revisit/val_ct.jsonl` 3,000 個案例全部判定為完成，未被改動。

- 新增 `src/experiments/dtn_validation/run_ring_road.py`：在黃文龍學長的 cross-linked ring road 拓樸上比較本方法、sr1、sr10。
  - 拓樸：公開 Walker 檔，SHA-256 核對一致；去掉 Server 節點後為 47 節點、3,172 條連線。
  - 設定：速率依學長論文 100 KB/s，Buffer 30 MB，延遲 0。
  - 需求：來源為 cold spot 或衛星，目的地為 hot spot，大小 300～3,000 KB，產生時間 0～38,350 秒。
  - 原檔放在 `tmp/`，依 .gitignore 不提交。
  - 試跑：學長原設定（Buffer 30 MB）下三種方法均全部送達。加壓試探（Buffer 3 MB、300 筆、1 個種子）：本方法 137、sr10 126、sr1 97。
  - 學長原設定，10 個種子（`results_ring_road/huang_*.jsonl`）：
    - 50／100／175 筆、兩種轉送下，三種方法皆 100% 送達。
    - 節點最高占用 28.1 MB，未達上限。
    - 平均延遲約 7,800～7,900 秒，方法間差異小於 10 秒。
  - Buffer 3 MB 加壓組，10 個種子（`results_ring_road/b3_*.jsonl`），送達率 %，平均 ± 95% 信賴區間（t 分布）：

    | 轉送 | 筆數 | 本方法 | sr10 | sr1 | 本方法 − sr10（成對） |
    |---|---|---|---|---|---|
    | 收完才轉 | 175 | 61.9 ± 2.0 | 50.6 ± 2.4 | 40.8 ± 2.9 | +11.3 ± 1.6 |
    | 收完才轉 | 300 | 47.8 ± 1.6 | 39.6 ± 2.1 | 31.6 ± 1.8 | +8.2 ± 1.9 |
    | 邊收邊轉 | 175 | 61.8 ± 2.6 | 51.5 ± 2.6 | 41.4 ± 2.7 | +10.3 ± 1.6 |
    | 邊收邊轉 | 300 | 48.9 ± 1.4 | 40.0 ± 1.9 | 31.9 ± 1.8 | +8.9 ± 1.9 |

    - 每個種子本方法都多於 sr10（最小差 +3.7 個百分點）與 sr1；回放驗證失敗 0 次。
    - 中途因背景執行時限中斷一次，依檔案續跑完成，未重算已完成的組。

## 2026-11-23

- 新增 `docs/problem_formulation_current_20261123.md`：依目前程式整理的現行 Problem Formulation。
  - 內容：系統假設、輸入、決策變數、限制式 (1)～(8)、目標、狀態更新。
  - 附與舊定義（v04）的差異：連續時間、連線獨占、不重複經過、兩種轉送方式、區間 Label。
  - 附尚未定案事項。
  - 舊文件未修改。
- 新增 `docs/pseudocode_20261123.md`：演算法中英文虛擬碼。
  - 涵蓋：依序規劃、搜尋、候選區間、三種 Buffer 篩選、細緻檢查、回推、寫入、規則。
  - 已含不重複經過節點的修改。
- 依使用者決定，路徑不重複經過同一節點，收完才轉與邊收邊轉都適用。
  - 原因：處理邊收邊轉的自我重疊問題。
  - 修改範圍：
    - `dtn/ours.py`：搜尋展開時跳過已在路徑上的節點。
    - `dtn/validate.py`：`validate` 拒絕重複節點。
    - `dtn/oracle.py`：狀態帶已經過的節點集合。
    - 同步修改 `src/algorithm/`（註解版，邏輯仍與原版相同）、`src/algorithm_c/`、`src/practice/` 說明。
  - 驗證：C 與 Python 重新比對 2,362 包，不同 0。
  - 已知限制：去重 reached 仍以連線為單位，可能漏掉少數可行路徑。
  - 與窮舉比對（3,000 案例 × 兩種模式）：收完才轉較晚 0；邊收邊轉較晚 1（原本的案例 2663）；回放失敗 0。
  - 隨機 20 節點、3 個種子，本方法 300 包送達率：
    - 收完才轉 62.7% → 63.2%。
    - 邊收邊轉 63.6% → 63.8%。
    - 100 包不變；SR-CGR 不變。
  - 結果在 `results_no_revisit/`，說明見 `docs/cut_through_coexist_20261111.md`。
- 新增 `src/algorithm_c/`：演算法的完整 C 版，加上中文註解，支援收完才轉與邊收邊轉。
  - 精確分數：64 位元分子與分母，中間運算用 128 位元，溢位時報錯。
  - 與 Python 版逐包比對，排程完全相同：
    - 小案例 5,961 包 × 兩種模式，不同 0。
    - random_20n 300 包 × 兩種模式，不同 0。
  - 速度約為 Python 的 50 倍。
  - 40 節點、300 包無溢位；AddressSanitizer 與 UBSan 無錯誤。
- 新增 `src/practice/`：重寫練習。
  - `my_dtn.py` 為 8 關函式空殼，附說明與例子。
  - `check.py` 用教材例子、隨機小案例、原版程式與窮舉檢查。
  - 以正確解測過 8 關全部通過，約 1 分鐘。
- 新增 `src/algorithm/`：只含本方法演算法的註解版程式。
  - 檔案：`model.py`、`validate.py`、`ours.py`，以及可執行的 `example.py`（教材第 4、9 章例子）。
  - 邏輯與 `src/experiments/dtn_validation/dtn/` 相同：去掉註解後語法樹一致。
  - 例子輸出：收完才轉 115／125 出發、135 到 C；邊收邊轉 110／110 出發、120 到 C。

## 2026-11-16

- 新增 `docs/handoff_20261116.md`：給其他 AI 的交接說明。內容包括：
  - 使用者目前的需求與老師的兩個重點（cut-through、Buffer 斜率）；
  - 解釋方式要求（先列已知、寫公式、代數字、對應程式）；
  - 11-11 之後完成的事：入門教材、模擬考；
  - 使用者卡住的第 4 章例子與標準算法；
  - 待決定事項：新增目的地模型與黃文龍不同（hot spot 不受 Buffer 上限、任一 hot spot 即送達）；
  - 模擬考解答。

## 2026-11-11

- 重讀兩本學長論文（黃文龍：衛星 DTN 時間槽 LP；吳峻至：SVC 視訊會議 LR），新增 `docs/senior_theses_review_20261111.md`：模型、實驗設定與數值、與本研究的對照與可借用做法。原始 PDF 未納入。
- cut-through 效能比較：隨機 20 節點（3 MB、3 種子）本方法送達率 100 包 92.0% → 92.0%、300 包 62.7% → 63.6%；Iridium 500 包 M=2 本方法 100% → 100%、平均延遲 24.9 → 23.2 秒。改善小，結果存於 `results_cut_through/` 與 `walker/results/`。
- 依老師要求與使用者決定，新增 cut-through 模式，與 store-and-forward 共存（`Problem.ct`，各執行程式加 `--cut-through`）。起送條件 s₂ ≥ max(h, A − S/r₂)；修改 `dtn/model.py`、`validate.py`、`ours.py`、`srcgr.py`。驗證：store-and-forward 新舊程式 596 包排程 0 差異；store-and-forward 對窮舉 3,000 案例 0 問題；cut-through 對窮舉 3,000 案例相同 2,352、較早 6、較晚 1（案例 2663，窮舉排程在背景超過 M 的瞬間開始進入節點，屬驗證器起點寬鬆處理，待決定是否收緊）；cut-through 第一包較 store-and-forward 早 289 包、較晚 0。說明見 `docs/cut_through_coexist_20261111.md`。
- 新增 `On占用曲線講解_v1.16.pptx`（22 頁）：第 13 頁「每段解與合併」簡化為每段一列的關鍵條件與結果，並只示範 [112, 116] 如何解出 s₂ ≥ 114；原本每段每個檢查點的完整數值表移到附錄「演示——每段完整計算」。
- 新增 `On占用曲線講解_v1.15.pptx`：第 9、12 頁把「O 在視窗內的變化點 x → 加入 x − tx、x、x + tx」改寫為「x = O 的 ts 中落在視窗內的時刻；切點 = 每個 x 的 x − tx、x、x + tx 與 clamp」，演示寫明 ts = [100, 104, 112, 116] → x = 104、112、116。
- 新增 `On占用曲線講解_v1.14.pptx`（21 頁）：移除所有挑選的 s₂ 樣本，改為程式的標準流程。第 9 頁列出四步（切點 x − tx、x、x + tx 與 clamp → 切點 relay_ok → 每段 1/3、2/3 取兩點解不等式 → 合併）；演示改為兩頁：切點計算與切點檢查（104/108/112 ✗、116/120/130/136 ✓），以及每段各檢查點在 e、g 的合計、斜率、解出與段結果（數值取自 solve_region 執行紀錄），合併為 [114, 136]。第 8 頁對照圖改用 s₂ = 104（lo）與 114（解出的邊界）。
- 新增 `On占用曲線講解_v1.13.pptx`：第 12 頁「演示：細緻檢查」原本用手選的 s₂ 樣本（104、110、113、114、120），改為程式實際的 6 段（切點 108、112、116、120、130）與各段可行部分（無、無、[114,116]、全部、全部、全部；最後一段 s₁* 被 L1.hi = 126 卡住），各段以程式逐一檢查 s₂ 驗證。
- 新增 `On占用曲線講解_v1.12.pptx`：第 9 頁「細緻檢查：怎麼算」改為逐一檢查 O_B 變化點的表（t = 104 → s₂ ≥ 106；t = 112 → s₂ ≤ 110 或 ≥ 114；t = 116 → 全部；t = s₂ → s₂ ≥ 114；交集 [114, 136]），配 O_B 圖標出變化點；各列可行範圍以程式逐一檢查 s₂（1/4 秒格點）驗證。
- 新增 `On占用曲線講解_v1.11.pptx`（20 頁）：細緻檢查主線由 3 頁簡化為 2 頁——「在做什麼」（出發時間移動、占用曲線跟著移動；演示 B 在 s₂ = 110 合計 8 ✗ 與 s₂ = 114 合計 6 ✓ 的對照圖）與「怎麼算」（切段 → 每段直接解 → 合起來，附演示數字）；原變數／切點／斜率解法 3 頁移到附錄。
- 新增 `On占用曲線講解_v1.10.pptx`：第 6 頁範例改為五步驟表（c1 區間 → c2 區間 → 視窗 → peak 各點 top → 判斷），列出每一步的算式與結果；程式變數名對照移到表頭。
- 新增 `On占用曲線講解_v1.9.pptx`：第 6 頁「快速檢查：怎麼做」改寫，寫明 peak(a, b) 的 a、b 是新包最早到節點／最晚離開節點的時間，由候選出發區間 lo、hi 算出；三種節點的起點、終點與程式呼叫分欄列出，加上演示 B 的代入（100 + 0 = 100、136 + 4 = 140 → peak = 4），並註明程式變數名對照。
- 新增 `On占用曲線講解_v1.8.pptx`（18 頁，依使用者確認的大綱）：O_n 與檢查位置、own(t)、存與查、stay_ok、兩段式檢查總覽；快速檢查 2 頁（三種節點的視窗、為什麼安全）；細緻檢查 3 頁（變數與 s₁*、切點、每段解不等式與合併）；演示 5 頁（設定、快速檢查、細緻檢查、回溯／重檢／寫入、三種規則比較）；附錄 3 頁。用詞統一為「快速檢查」「細緻檢查」。v1.7 為未定稿草稿。腳本 `src/presentations/build_on_curve_v1_8.py`。
- 新增 `On占用曲線講解_v1.7.pptx`（18 頁）：聚焦 Buffer 檢查。主線 15 頁（O_n 與檢查位置、own(t)、三個清單、兩種查詢、stay_ok、搜尋篩選、7 頁檢查流程演示），附錄 3 頁（模型假設、每包曲線寫入、來源節點例子）；刪除形狀／直線／只存變化點／延續／疊加／連線預約 F 等頁。腳本 `src/presentations/build_on_curve_v1_7.py`。
- 新增 `On占用曲線講解_v1.6.pptx`（25 頁）：以 7 頁「Buffer 檢查流程演示」取代原 A→B→C 例子。設定 S=4 MB、M=6 MB、B 已有占用 ts [100,104,112,116]／值 [0,4,4,0]；逐步顯示 candidate_range、source_filter、快速判斷（peak=4，8>6）、各 s₂ 的 relay_ok 檢查、solve_region 切點 108/112/116/120/130 與結果 [114,136]、backtrack（c1 110、c2 114，第 118 秒到）、validate、commit 後 O_B，以及三種規則比較（舊規則 124、整包預留 122、逐步使用 118；後兩者為依規則掃描整數 s₂ 算出）。數值皆由 `src/presentations/on_curve_buffer_flow_demo.py`（在 `src/experiments/dtn_validation` 下執行）輸出。
- 新增 `On占用曲線講解_v1.5.pptx`：A→B→C 範例改為整數（每包 4 MB、1 MB/s、M = 4 MB，排程不變：第 1 包 15／20 出發、第 2 包 20／25 出發），第 5、6、12、16、17 頁數值與圖改用 MB；數值經程式重跑核對（B 上合計 3、3、3、3、4、0；整包預留 3 + 4 = 7 > 4）。腳本 `src/presentations/build_on_curve_v1_5.py`。
- 新增 `On占用曲線講解_v1.4.pptx`（20 頁）：重排順序為 在哪裡用 → 一包的占用與模型假設 → 怎麼存 → 怎麼寫入 → 怎麼查 → 怎麼檢查 → 搜尋時篩選 → 例子；合併重複頁（慢慢收進來併入「兩點之間是直線」、peak 兩頁合一、快速判斷併入搜尋篩選頁）；連線預約 F 與連線不能同時傳兩包移到附錄。腳本 `src/presentations/build_on_curve_v1_4.py`。
- 新增 `On占用曲線講解_v1.3.pptx`：第 8 頁補範例 ts／ls／rs 與 bisect_left 求 i 的過程（查 18 秒、查 20 秒），數值經程式核對。腳本 `src/presentations/build_on_curve_v1_3.py`。
- 新增 `On占用曲線講解_v1.2.pptx`：依使用者決定，「轉角」全部改稱「變化點」（breakpoint），第 2 頁加定義：O_n(t) 斜率改變或發生跳躍的時刻，即 ts 中的時刻。腳本 `src/presentations/build_on_curve_v1_2.py`。
- 新增 `docs/handoff_20261111.md`：給其他 AI 的交接說明（協作規則、問題設定、演算法流程、O_n 實作、SR-CGR 對照組、隨機拓樸與 Iridium 結果、待驗證事項、檔案位置）。
- 新增 `On占用曲線講解_v1.1.pptx`（23 頁）：在 v1.0 加入 9 頁——兩點之間是直線不是 0（8 MB、2 MB/s 例）、慢慢收進來 vs 突然冒出、為什麼只存轉角（與每秒存比較、_prune）、最後一點之後的值會延續、peak 逐步算、連線預約 F 與 Buffer O_n、同一條連線為什麼不能同時傳兩包、快速判斷與細算、例子（上一包 3 MB 占 105～115，M=3／4）。例子數字皆為程式輸出。腳本 `src/presentations/build_on_curve_v1_1.py`。
- 新增 `output/presentations/On占用曲線講解_v1.0.pptx`（14 頁）：O_n 的資料結構（ts／ls／rs）、查詢（left／right／top、between、peak）、每包 own(t)、commit 寫入與 add／_prune、stay_ok 檢查、搜尋時的快速判斷與 solve_region、程式實際例子（A→B→C、M=1，第 2 包在 B 逐步使用，數字為程式輸出）、模型假設。腳本 `src/presentations/build_on_curve_v1.py`，例子 `src/presentations/on_curve_demo.py`（需在 `src/experiments/dtn_validation` 下執行）。
- Iridium 實驗結果 `src/experiments/walker/results/iridium_nb500_1000.*`（ns-2 Iridium 設計參數、土魯斯→台北、每包 1 MB、2,000 秒內等間隔產生）。Nb=500：本方法在 M=2/5/10 皆 100%；SR-CGR k=1 為 91.2%/95.6%/99.0%，k=10 為 93.2%/99.4%/100%。Nb=1000 只完成本方法 M=2（100%，平均延遲 715 秒，計算 5,990 秒）；其餘組合與 Nb=2000 因背景執行時間上限中止，未有結果。注意：各方法提交歷史不同，共同送達包的延遲不能直接當作路徑好壞比較。

## 2026-11-10

- 新增同狀態比較 `src/experiments/dtn_validation/diagnostics/same_state/`：照本方法提交順序重放，每包在相同狀態下跑本方法、SR-CGR k=1、k=10 與不限 Buffer 下限（3 MB seed 1–3、30 MB seed 1–2，共 4,000 包）。結果：兩邊都可行時本方法從未較晚；k=1 可行時與本方法完全相同；k=10 有 6～78 包較晚（平均晚 27～74 秒）；不限 Buffer 時 100% 有路。
- 新增 `回覆老師三個問題_v1.3.pptx`（22 頁）：問題二新增 5 頁 Yen 演算法說明與逐步示範（第二包拓樸 A→D，四條路徑 c6→c7=5、c3→c2=8、c4→c5=12、c3→c5=12，已用 `dtn/srcgr.py` 的 k_routes 核對順序），以及 k=1／k=10 在例子中的差別。腳本 `src/presentations/build_three_questions_v1_3_yen.py`。
- 新增 `回覆老師三個問題_v1.2.pptx` 與 `1103_新版演算法完整流程_v1.26.pptx`：依 DTN 文獻慣例改以送達率表述，問題一與第 33 頁標題改為「送達率為什麼低」，「拒絕率」只保留為未送達原因的說明；第 37 頁待決事項改為「負載多少合理」。腳本 `src/presentations/build_delivery_wording_rename.py`。
- 新增 `回覆老師三個問題_v1.1.pptx`：所有藍、綠、紅色文字改為黑色（圖形線條與底色不變）。腳本 `src/presentations/build_three_questions_v1_1_black.py`（以 v1.0 為輸入）。
- 新增 `output/presentations/回覆老師三個問題_v1.0.pptx`（17 頁）：問題一 3 MB 拒絕率診斷（不限 Buffer 的堆積、只改一項、Buffer 掃描）；問題二 SR-CGR 原理、流程、k=1/k=10/本方法比較、與文獻版差異；問題三沿用 Buffer 逐步使用說明。腳本 `src/presentations/build_three_questions_v1.py`。
- 新增 `output/presentations/Buffer逐步使用修改說明_v1.0.pptx`（9 頁）：說明 Buffer 檢查由「有占用就整段停用」改為「O_n(t)+own(t) ≤ M 逐步使用」的理由、三層條件包含關係、逐 byte 例子、搜尋與提交流程、修改對照與正確性檢查。腳本 `src/presentations/build_buffer_update_v1.py`（以 v1.25 樣板產生）。
- 新增 `1103_新版演算法完整流程_v1.25.pptx`：「碰撞率」全部改稱「拒絕率」（第 33、37 頁與講稿），第 33 頁講稿補定義：前面已接受的包占走 contact 時段或 Buffer 後找不到可行排程而被拒絕的比例。腳本 `src/presentations/build_1103_v125_rename.py`。
- 新增 `output/presentations/1103_新版演算法完整流程_v1.24.pptx`（46 頁）：補文獻版 SR-CGR 會重試、實驗全送達比延遲（第 30、35、38 頁）；新增「3 MB 碰撞率為什麼高」（第 33 頁，使用 `diagnostics/collision_3mb_results.txt` 既有數據）；第 32 頁加註對照組盡早送的影響（k=1 改盡晚送 +2～8 點）；第 35 頁補 15 MB 絕對送達率約 17～72%；第 34 頁講稿計算時間改為 3 MB 數字；第 37 頁新增兩項待決事項；第 29 頁寫明均勻隨機抽 contact；第 8、9、15、17、24 頁文字修正；SearchBundle 拆兩頁放大；刪除重複的 c8 備用頁。圖表字型（標楷體）尚未更新。
- 修改腳本：`src/presentations/build_1103_v124_edits.py`（以 v1.23 為輸入）。

## 2026-11-05

- 分析 3 MB 下 SR-CGR 碰撞率：獨立重算占用未發現超限；k=1 拒絕率 8.6%～52.7%。主因是所有 Bundle 集中在前 600 秒、Buffer 只能放 3 包、來源從產生時間起占用；產生時間放寬到 0～3000 秒後，k=1 送達率升到 80.0%～100%。腳本與結果放在 `src/experiments/dtn_validation/diagnostics/`。

## 2026-11-04

- 討論簡報 v1.23：第 20、27 頁說明 c3→c2 先被預約排除，就算沒有預約也會超限。

- 討論簡報 v1.22：第 20、21 頁改寫標題與說明，明確指出被擋的是 c3 的下一跳。

- 討論簡報 v1.21：第 15、24 頁改列回溯、抵達、等待與占用的公式和代入。

- 討論簡報 v1.20：第 15、24 頁補上包在中繼節點等待並占用 Buffer 的說明。

- 討論簡報 v1.19：第 15、24 頁改成先寫最終選擇，再用表格列出每跳的區間、選法與起送時間；第 24 頁補時間軸。

- 討論簡報 v1.18：第 14、18、19、22 頁把區間算法改成右側小表，時間軸縮短；移除頁面上的「Q 內依 key 由小到大」，改寫在第 9 頁。

- 討論簡報 v1.17：SR-CGR 出處改為 Alhajj、Corlay §II-E、§V，並標明本研究對照組沒有中繼節點重新選路。

- 討論簡報 v1.16：新增 contact 較吃緊實驗（240 次，`config_tight.json`）。15 MB 對 k=10 為 33／4／3（勝／平／敗），150 MB 為 6／31／3；Buffer 寬鬆時幾乎沒有送達率優勢。Q 內改用分號分隔；第 17 頁說明展開順序由 key 決定。

- 討論簡報 v1.15：補各 Label 區間算法與 c8 拒絕原因；第 10 頁補 Buffer Detour 拓樸並重算（22、30 秒）；補限制與參考文獻；調整頁序與命名；統一用詞；占用圖改用 matplotlib；清理講稿。contact 吃緊實驗尚未放入。

- 討論簡報 v1.14：刪除原第 8 頁，兩條限制式移到第 4 頁；改寫單包驗證頁並列出限制；拿掉篩選的不合法排程數（來源 79、中繼 27、目的地 32，前 250 案例）已用目前程式重跑確認；刪除講稿的「一句重點」與第 12 頁的 c7 配額說明。

- 討論簡報 v1.13：第 16、25 頁用三步寫清楚回溯，箭頭改為 pred 方向；新增第 26 頁，以 A→B 區間 [0,3] 示範回溯。

- 討論簡報 v1.12：結果前新增「模擬環境」「做了哪些實驗」兩頁；多包結果改用 matplotlib 圖並分成送達率、延遲與計算時間兩頁。新增 `make_ppt_figures.py`。延遲差改為先取每個 seed 的平均，範圍更新為對 k=10 −16.7～+1.4 秒、對 k=1 +0.1～+15.5 秒。

- 討論簡報 v1.11、逐步講解 v1.3：「前驅」統一改為 pred。

- 討論簡報 v1.10：刪除所有講者備忘稿的來源、檔案路徑與固定聲明。

- 討論簡報 v1.9：第 14 頁補上 c1 區間 [2,2] 的 Head、Tail 算法。

- 討論簡報 v1.8：第 13 頁刪除表格下方兩行備註，投影片備忘稿不變。

- 討論簡報 v1.7：第 7 頁改用最簡單的 A、B、C、D 拓樸說明區間，A→B 區間 [0,3]，接 D 只能第 0 秒起送，接 C 只能第 3 秒起送；該頁移除驗證內容。

- 簡報 v1.6：第 6 頁改寫 Label 定義，只列三個欄位，並以 L4 為例說明 key。

- 簡報 v1.5：第 9 頁列出預約切區間的公式與代入過程。

## 2026-11-03

- 簡報 v1.4：驗證頁更新為 4,701 案例、9,311 次查詢；新增第 30 頁多包對照，放入 240 組實驗的 3 MB 送達率與延遲、計算時間摘要。

- 逐步講解簡報 v1.2：第 9 頁補上 duration、delay、Head、Tail 的計算，新增第 10 頁講解區間怎麼取，共 34 頁。

- 逐步講解簡報 v1.1：有符號的頁面加上符號小註解，例子與內容不變。

- 新增逐步講解簡報 v1.0（中正大學模板，33 頁，無實驗數據、無動畫）：沿用兩包案例，加區間與 Buffer Detour 獨立小例，4 個演算法放備用頁。

- 另存簡報 v1.3：恢復隱藏頁，新增研究問題、方法變更、主迴圈、為什麼存區間、Loop、限制、請老師決定，虛擬碼改為 4 個演算法移至備用頁。新版對照：區間版有解 2,256 次中，只存最早時間 90 次誤判無路徑、30 次較晚；6 次較早案例以 1/48 秒格點重算一致。

- 簡報 v1.2 同步 67db7a2 的目的地篩選與所有節點 Commit，修正記法及結果限制；新增簡報來源核對腳本與 6 個格點差異細化結果，保留 v1.1。未修改研究演算法。

- 簡報新版採 v1.x 命名，另存 v1.1；3 張原生 Buffer 圖明設 smooth=false，保留資料點與其他內容，改以分段直線呈現。

- 新增 `src/experiments/dtn_validation/`：本方法、格點窮舉、簡化版 SR-CGR、隨機拓樸、Excel 與圖片輸出。補上 `DestinationFilter`，`Commit` 納入來源與目的地；假設 bundle 收完即離開目的地。完整效能實驗待使用者執行。

- 另存 1103 完整 Label 簡報：逐步 Q 顯示 `(c,I,pred)`、key 另列；補齊 Label 定義、前驅保留與回溯記法，保留原版折線和案例數值，未改演算法。

- 另存 1103 原版折線稿，恢復 1013 拓樸連線的轉折與分離樣式，保留新版配色及全部研究內容；更新排版程式與來源幾何資料，未修改演算法或重跑實驗。
- 依 1013 原版型另製 32 頁 store-and-forward 區間 Label 完整流程簡報，新增逐頁講稿、修改清單、排版原始碼與兩包可重現核對。取消舊 c7 獨立配額後第二包改走 c6→c7、5 秒抵達；標明原型 endpoint 缺口，不修改演算法或宣稱一般證明。

- 依使用者決定，候選方法改為 store-and-forward，移除 RELAX／TRACK 與自我重疊處理；舊 cut-through 程式保留。新增 `src/experiments/store_forward/`、`docs/store_forward_label_20261103.md` 與 `output/store_forward_20261103/`。
- 補上原型缺少的來源端 Buffer 檢查；3,000 例與 1/16 秒格點窮舉一致。初步多包實驗：Buffer 吃緊時送達率高於簡化版 SR-CGR，延遲沒有一致優勢。目的地 Buffer 與完整 `Commit` 未完成，數字尚非正式結果。未修改 v04。

## 2026-11-02

- 新增 `web/interval-label/` 互動網頁：瀏覽器內精確分數求解、拓譜編輯、逐步執行；與 Python 原型 506 案例結果相同。候選方法，RELAX 模式。

- 確認 11/4 老師討論、2027/8 暫定口試與兩種轉送方法並列保留；新增 cut-through 一手來源初查與老師討論稿，區分模型差異、協定能力、既有測試限制及 baseline 公平性。未修改演算法或執行新實驗。

- 新增區間 Label 候選虛擬碼、連續時間原型與驗證；1,864 次查詢未發現漏解或不可行排程，RELAX 有 2 次自我重疊，TRACK 未實作。未修改 v04、PPT 或正式路由程式。

- 新增 cut-through 單包查核原型與文件（老師方向）：起送條件、固定案例、規則對照；確認「每段取最早」不成立，區間 Label 僅為候選。未修改 v04、PPT 或路由程式。

- 新增單包 contact splitting 查核原型與文件：PPT 兩包核對、映射反例、暴力 oracle 對照；於 Label 延伸時判定 J。未修改 v04、PPT 或路由程式；P 端點與多包提交未測。

- 補記使用者的搜尋當下局部判定核心，標示原流程圖的全圖buffer預切步驟與意圖不符；對照原文搜尋內edge pruning，不再由共通限制直接推定核心程序相同。保留舊圖供追溯，未改程式。

- 新增可獨立閱讀的論文進度handoff，保留最新方法、歷史／凍結版本差異、已驗證與未驗證範圍、課程論文需求及續作步驟；核對路徑與既存數值，不改算法或新增實驗。

- 新增contact splitting總流程與兩個細部流程圖，說明切割生命週期、等待／支配、資源提交與失敗狀態；保留切割映射及完整搜尋待驗證聲明，不修改演算法實作。

## 2026-10-25

- 新增依STE原則整理的研究背景／動機／目的／進度英文稿與逐段中文翻譯，附術語、事實來源及檢查紀錄；68句長度與兩語段落核對通過，完整字典合規未驗證。
- 沿用已保存的10月21日數值，保留既有方法重疊與候選貢獻未確認等限制；未改研究模型、PPT或執行新實驗。

## 2026-10-21

- 完成按需區間元件隔離pilot：新增精確Fraction求解／四策略、5項測試、方法／結果文件、原始輸入／196筆計時／trace／圖表。稀疏查詢有省工，全面查詢無穩定優勢；未改路由或宣稱超越原論文。
- 核對2410.15546v3的§VIII／IX，整理成本與traffic-level等延伸選擇，明確區分作者已有HP／LP構想與待研究問題。

- 新增研究突破口評估：優先按需區間查詢與局部更新，列逐byte及有限重排的成立條件與風險；查核論文擴展性限制與既有計算資源研究，不宣稱新穎性或效能改善。

- 整理研究驗證路線圖：模型與既有方法對齊、最小案例、獨立 oracle／validator、候選實作責任、實驗指標與決策門檻；不修改研究模型或執行實驗。

- 比對2410.15546v3與目前起送時段候選，記錄contact切割／buffer預測／銜接剪枝的高度重疊及逐byte、walk、quota等待核對差異；不改PPT或執行效能比較。

- 依1013另存32頁起送時段候選簡報，採A3b＋P，恢復具體Label、修正Q圖解、加入容量支配／事件／結果標記與英文虛擬碼；保留原稿，不修改路由實作。

- 審查外部AI第二版，新增Rule B與先釋放再接納的數值差異證據，保存返回值與切片／commit定義缺口；不修改正式演算法或簡報。

- 新增外部AI可行起送切片／可持有時段方案審查、SIPP來源對照、精確有理數固定排程核對與獨立quota支配反例；未採用候選演算法或修改簡報。

- 依1013格式另製32頁長Contact拓譜簡報，重算區間、Q、排程及資源曲線，保留候選方法聲明；保存9組固定排程核對，不執行路由搜尋或改動演算法。

- 新增原PPT拓譜的長contact輸入（10～17秒）、容量對照版本、可重建腳本與拓譜／時間軸圖，只驗證輸入，不執行路由或修改原簡報。

- 將使用者1013簡報修訂為1021區間候選方法版，保留32頁與原拓譜，替換逐秒枚舉／支配示例，加入J/W/K、區間Label、等待銜接、回溯、Q結束與資源提交；保留待驗證聲明，不修改路由程式。

## 2026-10-20

- 依追加授權安裝token-efficient-workflow skill（固定來源commit），檢查完整指引及UI設定、通過格式驗證；只在本機安裝，文件記錄位置與觸發方式。

- 完成Codex效率工具查核與本機RTK OSS安裝、工具歷史輸出預算設定及AGENTS局部讀檔規則；記錄位元組小測試與回復方式，不修改模型、研究演算法或既有插件狀態。

## 2026-10-14

- 新增12節點／32 contacts／5 bundles人工診斷拓譜、12個可手算隔離案例、26項情境清單及可重現入口；18次查詢完整列舉核對一致、17項回歸測試通過。保存圖、輸入、逐包路徑與失敗原因；未改演算法或實作動態contact，未比較效能。

## 2026-10-13

- 新增單Label貪婪對照與小案例獨立核對，整理一萬包比較規劃；22項測試通過。對照非完整CGR／SABR，尚未執行一萬包，未改待測搜尋。

- 擴充Ring Road為14組／330包診斷測試，206包完成獨立核對、124包未完成；9組完整、5組驗證超時。保存完整與部分結果、設定及完成狀態圖，不改待測搜尋；20項測試通過。

- 完成Ring Road五包短時窗功能測試：47節點、10個活動contacts、100KB需求，5包皆成功且與完整列舉一致；保存排程與曲線。新增獨立時間順序列舉與可替換核對器，待測搜尋不變，18項測試通過。

- 依確認修改PPT驗證版以支援循環及contact重用，沿pred核對累計容量、同步完整列舉深度界；新增繞圈／容量不足案例及英文虛擬碼，16項相關測試通過，保留既有結果。

- 依使用者選擇準備學長Ring Road情境的47節點／3,172 contacts輸入，明列速率換算、Buffer及零延遲假設，保留循環與短contact；新增可重建轉換程式與2項測試，不修改路由演算法或執行新版實驗。

- 新增PPT無支配驗證版與完整排程核對，加入發送時段／接收時間篩選；跑完兩包及五包案例，7次查詢均與完整列舉一致。保存CSV／JSON／報告／曲線，11項相關測試通過，不改frozen v04或網站。

- 新增33頁接收可行時間圖解PPT，第11～14頁接入前段c4流程，呈現contact／bundle／B占用曲線的輸入及{7,8}起送時間輸出；保留原內容，不修改演算法程式。

- 新增29頁接收端判斷與符號補充PPT，包含符號／單位、整段接收Buffer公式與例子、候選開始時間篩選；保留原25頁文字，不修改演算法程式。

- 新增英文虛擬碼簡短註解版，修正網站展示的目的地回溯／驗證／預約控制流程與亮行，不更改 frozen v04。

## 2026-10-12

- 新增現行演算法待釐清問題清單；分開列出 dominance／可用開始時間的驗證、既有模型邊界與後續比較需求，不修改演算法。

- 新增 GitHub Pages 逐步圖解網站、經獨立排程檢查的 trace 匯出器及部署 workflow。
- 同步呈現拓樸、Q、Label、時間枚舉、Buffer 與支配結果；預設 PPT 兩包及人工後段可行案例，不修改研究演算法。
- 新增網站資料／狀態檢查與使用說明；52 項 Python 測試通過，三個查詢完成瀏覽器逐步重播。

- 為既有37個Python檔案與網頁重播JavaScript補上中文註解，保留程式語法樹與演算法行為。
- 新增三張標楷體架構／流程圖、SVG／PNG／Mermaid原稿及程式閱讀導引，未進行大型實驗。

- 新增 schema v2 拆分輸入及可替換演算法介面，保留既有設定／GUI／實驗呼叫相容性；共用驗證與預約，不改 frozen v04。
- 重現 PPT 兩包路徑與抵達時間，輸出每個嘗試起送時間的判別結果；人工後段可行案例通過獨立完整搜尋比對。
- 50項測試通過；新增架構操作說明，區分負載數量、不同種子重複與參數掃描，未執行大型實驗。

- 新增論文格式英文虛擬碼 LaTeX 與中文說明，包含有限格點單包 Label Setting、依序預約、前驅回溯及完整判別式。
- 使用四欄位 Label 與獨立 Contact ID；路徑用量明列為前驅鏈衍生量，未修改 frozen v04、內部快取、時間枚舉或 dominance。
- 內建 LaTeX 編譯因平台目錄錯誤未成功；已保留原始檔並標記 PDF 版面未驗證。

## 2026-10-06

- 新增 20 頁「問題、參數與演算法定義」簡報，沿用中正大學模板與標楷體。
- 簡報包含可編輯符號表、單跳時間軸、逐 byte buffer 圖、Label／U、Extension、Dominance、Queue、逐包預約流程與 aggregate quota 反例；每頁附繁體中文講稿。
- PPTX 結構、版面、字型、原生表格與重新匯入檢查皆通過；逐頁渲染後未偵測文字溢出。

- 新增現行研究問題、參數與演算法正式定義，作為論文方法章與後續簡報的統一入口。
- 統一 aggregate quota、buffer 占用、label、extension、dominance、objective、queue、termination 及 sequential reservation 的語意。
- 明確標記 transmission calendar 為尚未實作的模型邊界；未修改 v04 演算法、驗證程式或 PPT。

- 新增全面研究 audit，包含模型、正確性、外部效度、baseline 公平性、文獻版本、參數、PPT 與程式一致性。
- 保存唯讀盤點與 PPT 文字／備註證據，以及兩包重複占用同一 contact 時段的最小重現案例。
- 本輪僅執行該案例的兩次單包搜尋，未修改研究演算法／程式／PPT，未重跑整套測試或進行大型實驗。

- 更新圖解簡報為 20 頁 v02，新增集中式規劃架構、現行研究範圍及 Q／U 讀法。
- Walkthrough 各步驟的 Q 改為顯示完整 label，包含節點、完整到達時間與候選路徑用量 U。
- 新增集中式 Space DTN 架構與研究假設文件，區分標準、NASA 實作資料與本研究假設。
- 釐清中央端負責路由計算、傳送排程與資源預約；節點負責依局部指令實際轉送。
- 釐清原始 contact plan 與可變動資源預約狀態應分開保存，並記錄現行 v04 與 transmission calendar 的界線。
- 本次只整理論文背景與系統模型，不修改現行演算法或驗證結果。
- 建立 Git 版本管理，彙整既有研究文件、驗證程式、結果與圖解簡報。
- 新增 README、進度表、檔案排除規則與後續 commit/push 工作約定。
- 明確標示 v04 為現行定義，舊 M0 文件仍保留供研究歷程查閱。
- 本次不修改研究演算法或既有驗證結果。
- 建立版本庫前重新執行 18 項單元測試，全部通過；保留既有檔案原始換行，避免改變凍結資料的 SHA-256。

## 2026-10-05（納入 Git 前的成果）

- 保存現行演算法的條件式論證、完整搜尋比對、單元測試與反例。
- 完成研究進度簡報、逐步詳解簡報及 17 頁圖解版。

## 2026-10-06：1007報告簡報更新

- 新增21頁 `1007_定義更新版_v02_20261006.pptx`，保留使用者簡報模板與標楷體。
- 更新contact-based label、Q、前驅回溯、R的資源狀態語意、格點條件與contact參數。
- 新增表示對應與修改紀錄，保留v04的容量、buffer與支配語意，未修改演算法實作。

## 2026-10-06：可設定拓樸與參數的實驗入口

- 新增JSON scenario與CSV contact匯入，提供節點、buffer、bundle順序及時間參數設定。
- 新增可重複執行的CLI與結果輸出，保留前驅、Q紀錄及逐包資源狀態。
- 新增輸入錯誤、精確小數、完整搜尋比對、獨立排程／提交核對、失敗保存與舊輸出保護測試。
- 原有18項及新增16項測試通過；保留v04核心，未擅自新增calendar或替換演算法。

## 2026-10-06：PPT拓樸路由與排程重播

- 保存PPT拓樸的實際執行結果、完整搜尋比對、兩包路徑CSV與每跳時間。
- 新增重播模組、事件左右極限及buffer峰值表、同contact時段重疊診斷、路徑與buffer PNG／SVG。
- 新增4項重播測試，包含交付瞬間釋放、已知重疊診斷及錯誤排程保存；未修改路由搜尋核心。


## Buffer 圖時間軸調整（2026-10-07）

- 依提供圖片重繪，時間軸改為 0–12 秒，使用標楷體。
- 保留 t≥2 的原圖曲線，未推測 0–2 秒數值；不修改演算法或模擬結果。
- 輸出：`output/figures/buffer_chart_axis_zero_20261007/`（PNG、SVG）；已目視檢查。


## 早到候選 Buffer 圖補齊（2026-10-07）

- 補畫第二包於 1–2 秒接收的曲線；第一包於 2–3 秒接收，紅線是兩包合計。
- 圖示為不可行的 c3→c5 候選，不是已接受排程；不修改演算法。
- 核對折點相加與圖片；輸出 `output/figures/buffer_early_arrival_full_timeline_v02_20261007/`，舊圖保留。


## 小型實驗套件（2026-10-11）

- 新增可設定的9案例批次入口：8組參數／順序檢查，加1組aggregate模型重疊示例，共18包。
- 全部與獨立完整搜尋及預期抵達一致；獨立排程與資源更新通過。09保留同contact時段衝突1筆，不宣稱實體可執行。
- 保留時間枚舉與舊內部usage cache，未改路由核心、未使用SimPy或做效能比較。
- 新增失敗即停與證據保留的批次測試；全套40項測試通過。
- 說明：`docs/small_experiment_suite_v01.md`；結果：`output/experiments/small_suite_v01_20261011/`。


## 演算法互動過程（2026-10-11）

- 新增9案例搜尋與已接受排程的互動重播，展示Contact延伸、枚舉、拒絕原因、Dominance、Q及Buffer即時占用。
- 直接讀取既有v04紀錄，未改演算法；持續標示內部usage cache與非SimPy界線。
- 瀏覽器核對9案例／18查詢／179步、播放、事件峰值與釋放，以及320px寬度；保存截圖與browser_checks.json。
- 說明：`docs/process_visualization_v01.md`；產生器：`src/experiments/process_view.py`。


## 桌面實驗 GUI（2026-10-11）

- 新增Tkinter桌面GUI、雙擊啟動入口、既有結果載入與JSON案例執行。
- 支援搜尋步驟／排程播放、Label與Q表、Contact與剩餘容量、Buffer即時占用。
- 以獨立子程序執行原路由，中止保留部分資料與標記；未改凍結v04核心，內部usage cache仍保留。
- 179步GUI操作、播放、背景執行／載入、中止與Buffer事件檢查通過；40項回歸測試通過。
- 共用載入器重構前後的瀏覽器資料完全一致；已檢查Windows DPI畫面。
- 說明：`docs/desktop_gui_v01.md`；檢查與截圖：`output/visualizations/desktop_gui_v01_20261011/`。

## 2026-10-11：公開 Ring Road Contact Plan 搜尋

- 保存公開來源、下載連結、SHA-256、節點與 Contact 盤點及論文對照。
- 明列額外 Server、速率單位差異、零 range 與尚未確認事項；不重新發布來源資料。

## 2026-10-11：Ring Road 實驗與資料收集

- 新增公開Contact Plan轉換、固定矩陣、獨立程序時間上限、搜尋量測、部分查詢保存及結果彙整工具。
- 新增同判別式的compact執行轉接版；原路由模組不變，保留時間枚舉與內部usage cache。比對原版36次查詢的路徑、抵達時間、統計、事件及Q大小。
- 完整一天12組壓力設定：11組完成、1組300秒逾時；短窗口12組全部完成；隨機單包兩組120秒仍逾時。
- 保存路徑、各跳時間、等待／傳輸分解、Label與剪枝統計、Buffer曲線、最後一跳下界及Contact重疊診斷。逾時不計成拒絕，未宣稱優於CGR／opt。
- 45項測試通過；24組、109筆完整查詢的輸出一致性檢查通過。生成PNG／SVG圖表與單一結果入口，保留所有早期嘗試。
- 原始下載檔、全量輸入與詳細trace僅存Git忽略的tmp；Git只保存本次程式、方法、衍生摘要及圖表。

## 2026-10-13：1007 簡報補充

- 另存傳送時段與流程更新版，保留原拓樸及枚舉。新增4頁補充與修改紀錄，修正Q說明與回溯框座標。

## 2026-10-13：五包人工拓樸

- 新增可拆換的 topology.json、contacts.csv、bundles.json、legacy設定與表格說明。只驗證輸入，不改演算法或產生效能結果。

## 2026-12-03：`reached[c]` 漏解反例

- 新增 11/23 現行模型的可重現診斷案例與研究說明；雙轉送模式的搜尋皆漏掉可行排程。
- 更新 `PROGRESS.md`；演算法、問題定義與虛擬碼未改。候選修正保留為 proposal，等待獨立審查。
