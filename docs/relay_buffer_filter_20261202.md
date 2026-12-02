# 中繼節點分段線性 Buffer 篩選（2026-12-02）

本文件整理本次討論確認的通式與流程，可套用於任意中繼節點。研究目前以方法提出為主，既有實驗數字暫不作為本方案的依據。

基準實作為 `108c7e2` 的 `src/experiments/dtn_validation/dtn/ours.py`、`validate.py`，問題模型見 `problem_formulation_current_20261123.md`。舊 v04／finite-grid／aggregate quota 文件屬歷史版本。

本次更新為方法說明。下述「開區段求解、切點獨立納入」是待核對的端點處理要求，尚未實作，也未確認合法背景下已有端點反例。

## 符號

| 符號 | 意義 |
|---|---|
| \(v_{i-1},v_i,v_{i+1}\) | 前一個、目前中繼、下一個節點 |
| \(c_{\mathrm{in}},c_{\mathrm{out}}\) | 進入與離開目前節點的 contact |
| \(L_{\mathrm{in}}\) | 前一跳 Label，含可起送區間及前驅 |
| \([lo_{\mathrm{in}},hi_{\mathrm{in}}]\) | 前一跳可起送區間 |
| \([a,b]\) | 下一跳 contact 開放時間 |
| \(r_{\mathrm{in}},r_{\mathrm{out}}\) | 接收、傳送速率 |
| \(d_{\mathrm{in}},d_{\mathrm{out}}\) | 前後兩跳傳播延遲 |
| \(s_{\mathrm{in}},s\) | 前後兩跳起送時間 |
| \(S,M\) | Bundle 大小、各節點共同 Buffer 上限 |
| \(O_v(t)\) | 目前節點既有占用，分段線性且可跳變 |
| \(F_{\mathrm{out}},T\) | 下一跳預約集合、送達期限 |
| \(h,A,f\) | 開始接收、收完、送完時間 |
| \([lo,hi]\) | 下一跳候選起送區間 |

假設既有背景合法，即 \(0\le O_v(t)\le M\)，且前一跳 Label 的每個時間都有可行前綴。採 Cut-through、固定 contact 速率、不可分割 bundle、連續時間與禁止重訪節點。

## 通用流程

### 1. 候選起送時間

\[
\tau_{\mathrm{in}}=S/r_{\mathrm{in}},\quad
\tau_{\mathrm{out}}=S/r_{\mathrm{out}},\quad
\Delta=\max(0,\tau_{\mathrm{in}}-\tau_{\mathrm{out}}).
\]

\[
lo=\max(a,lo_{\mathrm{in}}+d_{\mathrm{in}}+\Delta),\quad
hi=\min(b-\tau_{\mathrm{out}},T-\tau_{\mathrm{out}}-d_{\mathrm{out}}).
\]

若 lo > hi，回傳空集合。否則

\[
P=[lo,hi]\setminus\bigcup_{(x,y)\in F_{\mathrm{out}}}(x-\tau_{\mathrm{out}},y).
\]

逐一處理 P 的每個候選區間 \([p,q]\)。

### 2. 粗篩

\[
W=[lo_{\mathrm{in}}+d_{\mathrm{in}},q+\tau_{\mathrm{out}}].
\]

若 W 內舊占用上確界加 S 不超過 M，保留整段。跳變處包含左右極限。粗篩失敗則進入細篩。

### 3. 建立前後跳時間關係

\[
s_{\mathrm{in}}^*(s)=\min(hi_{\mathrm{in}},s-d_{\mathrm{in}}-\Delta).
\]

要求此值不小於 lo_in。固定 s 時，較晚接收使新包在目前節點的占用逐點不增，因此選最晚仍可銜接的前一跳時間。

\[
h(s)=s_{\mathrm{in}}^*(s)+d_{\mathrm{in}},\quad
A(s)=h(s)+\tau_{\mathrm{in}},\quad f(s)=s+\tau_{\mathrm{out}}.
\]

\(\kappa=hi_{\mathrm{in}}+d_{\mathrm{in}}+\Delta\)。當 s ≤ κ，h=s−Δ；當 s > κ，h=hi_in+d_in 固定。這些是隨 s 變動的關係，實際排程在搜尋到目的地後回推。

### 4. 占用函數

\[
R(t;x,r)=\min(S,\max(0,r(t-x))),
\]
\[
B_{\mathrm{new}}(t;s)=R(t;h(s),r_{\mathrm{in}})-R(t;s,r_{\mathrm{out}}).
\]

要求停留期間總占用 \(O_v(t)+B_{\mathrm{new}}(t;s)\le M\)。時間事件之間的總斜率為舊占用斜率加接收速率、減傳送速率，未收／未送時對應速率為零。

### 5. 切開候選區間

令 X 為 W 內的舊占用變化點。切點為

\[
K=\{p,q,\kappa,hi_{\mathrm{in}}+d_{\mathrm{in}}+\tau_{\mathrm{in}}\}
\cup\bigcup_{x\in X}\{x+\Delta,x+\Delta-\tau_{\mathrm{in}},x,x-\tau_{\mathrm{out}}\}.
\]

只保留 [p,q] 內的切點並排序。最後一個固定接收完成時間切點不可省略。這些切點可能包含多餘切分。

### 6. 各開區段解不等式

對相鄰切點形成的開區段 \((k_j,k_{j+1})\)，考慮收完 A(s)、開始送 s、停留期間的舊變化點。因背景合法且新包在 h、f 的占用為零，這兩個時刻可省略。

令 \(O_v^{\mathrm{top}}(t)=\max(O_v(t^-),O_v(t^+))\)。對每個檢查事件 t_i(s)，建立

\[
V_i(s)=O_v^{\mathrm{top}}(t_i(s))+B_{\mathrm{new}}(t_i(s);s)
=\alpha_i s+\beta_i.
\]

論文以區段端點的內側極限求直線；現行程式用段內 1/3、2/3 兩點求係數，中點僅用於辨識相關舊變化點。兩者等價以該段 V_i 確為一次函數為前提。α_i 是對起送時間 s 的斜率，應與對物理時間 t 的占用變化率區分。

| 條件 | 保留時間 |
|---|---|
| α_i > 0 | s ≤ (M−β_i)/α_i |
| α_i < 0 | s ≥ (M−β_i)/α_i |
| α_i = 0 且 β_i ≤ M | 此式不縮小區間 |
| α_i = 0 且 β_i > M | 排除整個開區段 |

全部限制取交集

\[
I_j=(k_j,k_{j+1})\cap\bigcap_i\{s:V_i(s)\le M\}.
\]

每個原始切點另外直接依 Buffer 規則檢查，通過才納入。合併時保留端點是否包含的資訊。

### 7. 回傳區間與搜尋銜接

合併粗篩保留區間、各 I_j 與通過的切點。若到目的地，繼續目的地 Buffer 篩選。搜尋再扣除 reached[c_out] 已涵蓋的部分，對剩餘區間建立 Label，其 key 為 lo+τ_out+d_out。禁止重訪的檢查在展開下一跳前進行。

現行 Label 僅表示閉區間。若上述規則得到開端點，須先確認模型下是否可能發生，再決定區間表示與取最早時間的處理。此項仍待核對，未直接修改實作。

## 流程圖

```mermaid
flowchart TD
    A[前一跳 Label 與下一跳 contact] --> B[計算候選區間並扣除預約]
    B --> C{候選集合為空？}
    C -- 是 --> Z[回傳空集合]
    C -- 否 --> D[逐一處理候選區間]
    D --> E{舊占用最高值加 S 不超過 M？}
    E -- 是 --> F[保留整段]
    E -- 否 --> G[建立前後跳時間關係與新包占用函數]
    G --> H[依事件相遇與前一跳受限位置切段]
    H --> I[各開區段建立所有檢查值的線性不等式]
    I --> J[取交集並另行檢查切點]
    J --> K[合併可行時間並保留端點資訊]
    F --> K
    K --> L[回傳至搜尋進行後續篩選與去重]
```

## 與現行實作的界線

- 已實作：候選區間、粗篩、最晚前一跳、切點、段內兩點求直線、線性限制取交集。
- 待核對調整：`solve_region` 目前先檢查切點，後續仍直接加入閉區間 `[L,H]`。本文件要求開區段結果與切點分開納入；尚未確認兩者在合法背景下是否產生差異。
- 回放 `stay_ok` 在新包占用為零時跳過檢查，通式以背景本身合法為前提。
- 切點完整性、端點表示與 reached[c] 合併不同路徑歷史的安全性尚需論證。本文不主張搜尋保證全域最早抵達，也不主張逐包規劃達成整批最優。
- 本次僅更新文件，未執行研究實驗或修改搜尋、Buffer、轉發程式。
