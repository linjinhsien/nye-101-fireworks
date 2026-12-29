# 網頁現況規格（v22）

本文件描述**目前網站的行為**與驗收方式。起始計劃是 [plan v2](../plan/plan-web-fireworks-v2.md)，兩者不同時以本文件為準。
「測試」欄指向 `tests/` 下已自動驗證的項目；標「手動」者沒有自動測試，需在瀏覽器確認。

## 1. 範圍

單頁靜態網站（`index.html` + `style.css` + `app.js` + `assets/*.webp`），無 build、無外部 CDN／字型。唯一的外部網路請求是使用者按下影片連結後載入的 YouTube 內嵌播放器。

## 2. 需求與驗收

### R1 倒數與跨年
| # | 需求 | 測試 |
|---|---|---|
| R1.1 | 目標時間 `2027-01-01T00:00:00+08:00`；≤10 秒顯示中央大數字 10→1 | countdown |
| R1.2 | **最後 10 秒不施放任何煙火**：自動、點擊、「高潮齊射」、開場齊射、二次爆裂、已升空火箭一律擋下；殘留火花在進入最後 10 秒後約 0.5 秒內淡出 | countdown |
| R1.3 | 歸零後 1 秒內開始 finale（58 秒六波），並顯示「2027 新年快樂」；之後至少 30 秒不出現 5 秒以上的空窗 | countdown |
| R1.4 | 「▶ 預覽倒數」：清空畫面、安靜 10 秒、播放 finale；再按一次結束並回到真實倒數 | countdown |
| R1.5 | `?t=N` 模擬 N 秒後跨年；`?finale=1` 直接播 finale | countdown（`?t=`）、手動（`?finale=1`） |

### R2 視角與置中
| # | 需求 | 測試 |
|---|---|---|
| R2.1 | 8 個視角（按鈕或鍵盤 1–8，`?view=` 同步 URL）；舊 `flow1–4`、`panorama` 連結仍可用 | 手動 |
| R2.2 | 每個看得到 101 的視角，101 塔身水平置中（誤差 ≤2% 視窗寬度），於 390×844、768×1024、1440×900、2560×1080 皆成立 | centering |
| R2.3 | 照片底邊貼齊視窗底部；比例不合的空隙用模糊暗色背景補，邊緣羽化 | centering（底邊）、手動（外觀） |
| R2.4 | 圖片載入失敗：保留目前畫面，或顯示標示「程式繪製剪影／示意視角」的置中剪影（不畫南山廣場等其他建築） | centering（剪影置中） |
| R2.5 | 世貿站 4 號出口：101 被霧遮住，煙火只出現在保守天空遮罩內，不把四季酒店當 101 | 手動 |
| R2.6 | `VIEWS[].anchorX` = 101 塔身在圖片寬度的比例：breeze-night 0.355、cathay 0.51、cathay-night 0.54、rain-night 0.19，其餘 0.5（預設）。數值是從素材目測，換素材要重新量 | centering（`TOWER_X`，與 `anchorX` 分開維護） |

### R3 煙火與效能
| # | 需求 | 測試 |
|---|---|---|
| R3.1 | 6 種型態、開場齊射、finale 六波、點擊施放（節流桌機 120ms／手機 200ms，爆點高度 0.06–0.80H） | 手動 |
| R3.2 | 效能分級 T0–T3、FPS 連續 2 秒 <48 自動降一級；粒子與火箭用 TypedArray 池，主迴圈不 `new/push/splice` | 手動 |
| R3.3 | 分頁隱藏時真正暫停 rAF，回來後恢復 | 手動 |
| R3.4 | `prefers-reduced-motion`：降低發射率、關閉動態效果 | 手動 |

### R4 停止煙火
| # | 需求 | 測試 |
|---|---|---|
| R4.1 | 「■ 停止煙火」立刻清空畫面並擋住所有施放（自動、點擊、高潮、預覽、跨年 finale） | stop-button |
| R4.2 | 停止期間倒數、大數字、「新年快樂」字樣照常；再按（「▶ 恢復煙火」）恢復 | stop-button |
| R4.3 | 停止後不會因先前排好的計時器而再出現煙火 | stop-button |

### R5 影片
| # | 需求 | 測試 |
|---|---|---|
| R5.1 | 底部「相關影片」列有 4 個連結；各保留真實 `https://youtu.be/<id>` href、`target=_blank`、`rel=noopener noreferrer`；窄螢幕可橫向捲動 | links、videos |
| R5.2 | 點擊連結：不離開頁面，開啟彈窗並以 `https://www.youtube-nocookie.com/embed/<id>?autoplay=1&rel=0&playsinline=1` 播放 | videos |
| R5.3 | 頁面載入時 **不載入任何 YouTube 資源**（iframe 無 `src`，內嵌網址只在 JS 內組出） | videos |
| R5.4 | 影片 id 只能來自 `app.js` 的 `VIDEOS` 白名單；DOM 上被竄改的值不會被播放 | videos |
| R5.5 | 彈窗內可切換 4 支（目前者 `aria-current="true"`）；有「在 YouTube 開啟」備用連結 | videos |
| R5.6 | 關閉（✕、Esc、點背景）會移除 iframe `src`（停止播放與連線）；點彈窗內部不關閉 | videos |
| R5.7 | 開啟時焦點移到 ✕，關閉後回到原連結；彈窗開啟期間 1–8 視角快捷鍵停用 | videos |
| R5.8 | 開啟彈窗不暫停煙火與倒數 | videos |
| R5.9 | 手機與橫向小螢幕版面（彈窗不超出視窗、分頁 2×2） | 手動 |

影片清單（顯示順序）：

| id | 彈窗標題 | 連結列文字 |
| --- | --- | --- |
| `UX3xr3rY6v4` | 台北101 天空塔 四季酒店夜景 | 台北101 天空塔 四季酒店夜景 |
| `wziGuHAZyeQ` | 台北101 環狀飛行 象山到虎山 | 環狀飛行 象山到虎山 |
| `BtuUaZfaWv8` | 虎山看台北101夜景 | 虎山看台北101夜景 |
| `F8d3zBT_fsU` | 台北101 連續合成 16:9 | 台北101 連續合成 16:9 |

新增或更換影片要同步改三處：`index.html` 的連結與分頁、`app.js` 的 `VIDEOS`、`tests/videos.test.js` 與 `tests/harness.js` 的 id 清單。

## 3. 建置、測試、部署
- 測試：`npm test`（Node 20+、無相依）。黑箱 harness 在 `vm` 裡跑 `app.js`，用假 DOM、手動時鐘、固定亂數種子，不是真瀏覽器。
- 部署：push `main` → GitHub Actions → Cloudflare Workers。複製清單只含 `index.html style.css app.js assets/*.webp`。**目前部署前不會跑測試。**
- 快取：`index.html` 內 `style.css?v=…`、`app.js?v=…` 與 `app.js` 的 `BUILD_ID` 每個版本一起改。

## 4. 與起始計劃（plan v2）的差異
| plan v2 | 現況 |
| --- | --- |
| 單檔 `index.html` | `index.html` + `style.css` + `app.js` |
| 9 個觀賞點（`?spot=`、←→、滑動、600ms 淡化、自動巡遊） | 8 個夜景視角（`?view=`、鍵 1–8、按鈕）；其餘互動未做，見 tasks T-1 |
| GitHub Pages／Vercel | Cloudflare Workers（GitHub Actions） |
| 「■ 停止煙火」、影片播放、置中、倒數靜音 | 計劃中沒有，皆為後來新增 |
| 煙火文字「2027」、瀑布（Should）、`?selftest=1`、離線單檔 | 未做，見 tasks T-2、T-3 |
| 音效（預設靜音） | 未做 |
| 倒數最後 60 秒加速發射 | 最後 60→10 秒仍會加速；最後 10 秒靜音 |
