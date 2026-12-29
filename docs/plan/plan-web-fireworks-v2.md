# Claude 跨年作品計劃 v2：Web 互動滿天煙火（Sonnet 4.6 接手）

- 日期：2026-12-29（Asia/Taipei）
- 狀態：**歷史文件（起始計劃）**。實作已偏離，現況規格見 [`../spec/web-app-spec.md`](../spec/web-app-spec.md)（含差異表），待辦見 [`../tasks.md`](../tasks.md)。以下內文保留原樣。
- 原狀態：待使用者確認。本版取代 v1 影片版：作品是 **Web 互動頁**，不是影片。
- 投稿：Taipei Claude Meetup Year End Party 跨年作品，**2026-12-30 20:00 Asia/Taipei 截止**
  - 投稿頁：https://paul-learning.dev/claude-demo-day/submit.html
  - 填：作品名稱、暱稱、類型、作品網址（部署到 GitHub Pages／Vercel／Claude Artifact 皆可）
- 議會署名：Kiro acct2 Opus 5.5（技術規格，實耗 4.22 credits）、Neon gemini-4-neon-medium（創意/品管）、Codex gpt-6.3-astra（部署/備援）、本文件綜整
- 使用者糾正已納入：① Web 不是影片 ② **firework 加量、滿天** ③ **101 素材 bucket link 等下由使用者提供**，本計劃先留唯一 placeholder，不假造連結

## 0. 結論先講

作品：**「台北 101 跨年 9 觀賞點｜互動滿天煙火」**（Neon 推薦標題 B1）。
單檔 `index.html`、vanilla JS + Canvas 2D、無 build、無 CDN。開啟即滿天煙火，點夜空自己放，底部切換 9 個觀賞點，頂部有「預覽跨年 10 秒倒數」按鈕讓評審（12/30–31 看，離跨年 >1 天）看得到 finale。
Claude Code Sonnet 4.6 在 Bedrock sandbox（約剩 7 小時、僅 Code Editor 內可用；外部憑證 403 explicit deny 不要再試、憑證不寫檔）照本計劃逐時交付；**不等 bucket link 才開工**，零素材（程序繪製 101）版必須完整可投稿，素材到位只改一個字串。

## 1. 101 素材 bucket 接入（placeholder）

唯一替換點，集中在 `index.html` 的 `CONFIG` 最上方：

```js
const CONFIG = {
  ASSET_101_URL: "<101素材bucket-link-待使用者提供>",   // ← 使用者給 link 後只改這裡
  ASSET_SPOT_BG_URLS: ["","","","","","","","",""],     // 9 觀賞點背景，空字串=未提供
  WORK_TITLE: "台北 101 跨年 9 觀賞點｜互動滿天煙火",
  AUTHOR_NICK: "<待使用者確認>",
  TARGET_ISO: "2027-01-01T00:00:00+08:00",
  ASSET_TIMEOUT_MS: 5000,
  BUILD_ID: "20261229-v1"
};
```

規則（Kiro+Codex 共識）：
- 值非 `http`／`./` 開頭 = 未提供，**不送任何網路請求**，直接程序繪製 fallback。
- 素材載入逾時 5s／403／404／CORS／解碼失敗 → 本地素材 → 程序繪製 101，永不白屏、不阻塞互動；console 最多一行 warn、零 error。
- Bucket 需 HTTPS、匿名 GET；若走 manifest，格式 `{version, bucketBaseUrl:"", views:[{id,name,remote,local}×9], fallback:{renderer:"canvas",fireworks:true}}`，`bucketBaseUrl` 空白跳過遠端。
- 程序 101 fallback：底座 1 段＋主體 8 節斗狀（內縮 0.92）＋尖塔，填 `#1b2233`、邊 `#3a4766`、每節暖黃窗點、塔頂紅燈 1.2s 閃爍；畫面標「程式繪製剪影（待替換實景素材）／示意視角」，**不假裝實拍、不捏造座標距離**。
- 素材到位後更新標示為實景來源；9 觀賞點名稱以使用者素材/spec 為準（虎山、象山攝影平台、彩虹河濱、惠安、永春崗、景勤二號、寶家峰座標待核、福州山二號涼亭、松仁路253巷3弄），未核前不顯示精確座標。

## 2. 煙火加量規格（Kiro 參數，Neon 節奏）

### 前 3 秒鉤子（Neon）
- 0–1s：101 置中佔視窗高 52–58%，載入 0.2–0.5s 內 3–5 發齊射在空中爆開，首幀就滿天；右上「示意／模擬視角」標籤；0s 起可點。
- 1–2s：補 3–4 發中低空；底部 9 觀賞點列淡入；副標「9 個台北跨年視角 · 點擊夜空放煙火」；提示膠囊首次點擊或 5s 後淡出。
- 2–3s：銜接常態；工具列：高潮齊射、自動巡遊、音效（預設靜音）、預覽倒數。

### 6 種 must 型態（T0 基準：粒子數／初速／重力／阻力／壽命／拖尾）
| 型態 | 粒子 | 備註 |
|---|---|---|
| 球形 Sphere | 140 | 角度均分 ±2°、單色 |
| 牡丹 Peony | 200 | `max*sqrt(rand)` 填滿圓盤、主色80%+白20% |
| 柳 Willow | 160 | 壽命 3–4s、金 `#ffc860` 漸變 |
| 環形 Ring | 100 | 固定初速均分、y 扁率 0.3–1.0 |
| 心形 Heart | 120 | 參數式曲線、`#ff4d7a` 系 |
| 多重爆裂 Crossette | 母36+子216 | 二次爆裂 |
Should：瀑布 Waterfall（塔身 8 點銀白）、文字「2027」（離屏 canvas 取樣、僅 finale）。

### 密度分級（滿天，但不卡）
| Tier | 常態發射 | 每6s齊射 | 存活目標 | CAP上限 | 粒子縮放 |
|---|---|---|---|---|---|
| T0 桌機 | 3.5 彈/s | 5 | 3500–7000 | 15000 | 1.0 |
| T1 | 2.6 | 4 | 2500–4500 | 9000 | 0.8 |
| T2 手機 | 1.8 | 3 | 1500–2800 | 5000 | 0.55 |
| T3 低階 | 1.0 | 2 | 800–1500 | 2500 | 0.35 |
- 常態權重：牡丹30／球形20／柳15／環形12／多重13／心形10；間隔 ×(0.6+0.8rand)。
- 高潮（連點或按鈕，8s）：6–8 發/s（桌機）；Finale 末段 10–12 發/s、黃金雨色盤。
- **衝突裁決**：Neon 建議手機粒子池 ≤1500 較保守，Kiro T2 CAP 5000 為上限非目標；以 FPS 閘門為準——連續 2s <48 FPS 自動降一級（發射率/上限同步降），手機常態 <35 FPS 即 audit FAIL。寧可降載不卡頓。
- 效能鐵則：物件池 SoA TypedArray 開機配好、主迴圈禁 `new/push/splice`；雙層 canvas（`#bg` 靜態只在 resize/切點重畫、`#fx` 煙火層 `destination-out` 殘影＋`lighter`）；禁單粒子 `shadowBlur`/`filter`；DPR cap 桌機2/手機1.5；`dt` clamp、`visibilitychange` 暫停；`prefers-reduced-motion` 降至 0.5 發/s、關視差與高頻閃爍。

## 3. 互動規格

- **9 觀賞點切換**：底部 pill 列（≥44×44px、手機橫滑不換行、選中金框）、鍵盤 `1–9`／`←→`、左右滑；`?spot=n` 同步 URL 可分享；背景交叉淡化 600ms、煙火不清；每點 101 位置/大小/前景剪影（山稜/河岸倒影/屋頂/樹梢）/煙火高度不同，輕微視差 ±8px；自動巡遊每 8s、手動即暫停。
- **點擊發射**：Pointer Events 綁 `#fx`，爆點在觸控座標（y clamp 0.06–0.80H），型態輪替；節流桌機 ≥120ms／手機 ≥200ms；UI 區不誤觸、`touch-action:none`。
- **倒數**：目標 2027-01-01T00:00+08:00；>24h 顯示天數、≤10s 中央大數字、歸零 finale＋「2027 新年快樂」只觸發一次。**必加「▶ 預覽跨年 10 秒倒數」按鈕**（評審看得到 finale）。
- **Finale 58s**（Kiro 六波）：W1 環/球開場→W2 牡丹/多重展開→W3 金柳瀑布→W4 心形+「2027」→W5 12發/s+每秒六彈齊射高潮→W6 10 顆大柳收尾；期間可點（粒子×0.5）、觀賞點不鎖。
- 測試參數：`?t=N` 模擬倒數、`?finale=1`、`?tier=0..3`、`?spot=n`、`?debug=1`（FPS/live/CAP）、`?selftest=1`。

## 4. Sonnet 4.6 逐時交付（sandbox 7 小時）

| 時段 | 交付 | 驗收 |
|---|---|---|
| H0 | 骨架、雙 canvas、resize/DPR、rAF、物件池、debug overlay | FPS 顯示、console 0 error |
| H1 | 升空彈＋6 型態＋常態排程（滿天） | T0 live 3500–7000 |
| H2 | tier/自動降級/CAP/手機縮放 | `?tier=2` live≤5000、降級生效 |
| H3 | 9 點/程序101/按鈕/鍵盤/`?spot=`/placeholder fallback | 9 點可切、placeholder 0 網路請求 |
| H4 | 倒數/預覽按鈕/finale 六波 | `?t=5` 五秒觸發、58s 回常態 |
| H5 | 點擊/節流/防誤觸/提示；餘力做 should（瀑布→文字→長按） | 手機點放順暢 |
| H6 | selftest/README/部署或指令清單/投稿對照表 | URL 200、build meta 正確 |

落後 ≥30 分鐘砍 should；H6 凍結功能只修 bug 與部署。Cut 清單：音效（預設靜音可留開關）、WebGL、PWA、陀螺儀、影片輸出——**不要 `<video>`/MP4/GIF 代替煙火、不要外部 CDN/字型**。

## 5. 部署與投稿（Codex）

1. **GitHub Pages 優先**：公開 repo（建議 `taipei101-fireworks-2027`）、`index.html` 放 root、main/`/(root)`、`.nojekyll`、相對路徑；無痕＋手機行動網路驗匿名可開、無 404、無 console error。
2. **Vercel 備援**：Import 同 repo、Framework=Other、無 build command。
3. **Claude Artifact 最後保險**：自包含版分享連結，實測匿名存取（CSP 可能擋外部圖，程序 fallback 必須可用）。
4. 單檔 `index-standalone.html` 離線備援＋9 張截圖/30–60s 錄影現場備援。
5. 投稿四欄：名稱「台北 101 跨年 9 觀賞點｜互動滿天煙火」、暱稱待使用者確認、類型 Web 互動（不選影片）、網址=已驗證正式 URL；提交後存確認畫面與時間。投稿前實開投稿頁核對欄位選項。

## 6. 時程倒推（Asia/Taipei，截止 12/30 20:00）

- 12/29 下午–晚：sandbox 7 小時產出 index.html 並帶出；首次部署 Pages/Vercel
- 12/30 09:00–12:00：bucket 素材整合（link 到才換）、煙火/效能調校；**12:00 素材凍結**（未到用程序版）
- 12/30 12:00–15:00：跨裝置/慢網/fallback 測試；15:00–17:00 修阻斷問題
- **17:00 版本凍結**、18:00 內部硬截止完成投稿、19:00 前存成功證明；19:00–20:00 緊急備援

## 7. 驗證閘門（FAIL 就停，待使用者確認不預設 PASS）

| 閘門 | 條件 |
|---|---|
| G0 | console 0 error |
| G1 | 6 型態 spawn 數=規格（多重母36/子216） |
| G2 | maxLive≤CAP、物件池無洩漏（不准提高 CAP 掩蓋） |
| G3 | 滿天：T0 avgLive≥3500、T2≥1500；開場 1s 內滿天 |
| G4 | 效能：桌機常態≥55FPS、手機≥45、高潮≥35、無 >200ms 凍結 |
| G5 | 375×667/390×844/768×1024/1920×1080 無橫捲、按鈕≥44px、101 完整置中 |
| G6 | placeholder 0 網路請求；`grep https?://` 只在 CONFIG/註解；無 CDN |
| G7 | `?t=5` 準時觸發 finale、預覽按鈕可用 |
| G8 | 正式 URL 200、BUILD_ID 一致、手機實機可點放 |
| G9 | 地理誠實：示意標籤固定可見、無捏造座標、剪影/實景標示正確；投稿四欄對照 |

Neon audit 四類（效能/手機/無障礙/地理誠實）全勾才 PASS；手機常態 <35FPS、觸控失靈、假實拍任一即 FAIL。

## 8. 待使用者決定／提供

1. **101 素材 bucket link**（等下給；給了只改 CONFIG 一處）
2. 暱稱（投稿表單）
3. 標題用 B1「台北 101 跨年 9 觀賞點｜互動滿天煙火」或 A 組氛圍型
4. 9 觀賞點名稱/順序確認（寶家峰座標待核）
5. 部署 repo 由誰 push（sandbox 無權限時 Sonnet 交指令清單）
