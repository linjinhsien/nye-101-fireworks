# 網頁現況規格（v27）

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
| R2.2 | 每個看得到 101 的視角，101 塔身水平置中（誤差 ≤2% 視窗寬度），於手機、iPad／各式平板、電腦、21:9 皆成立 | centering、rwd-devices |
| R2.3 | 照片底邊貼齊視窗底部；比例不合的空隙用模糊暗色背景補，邊緣羽化 | centering（底邊）、rwd-devices、手動（外觀） |
| R2.4 | 圖片載入失敗：保留目前畫面，或顯示標示「程式繪製剪影／示意視角」的置中剪影（不畫南山廣場等其他建築） | centering（剪影置中） |
| R2.5 | 世貿站 4 號出口：101 被霧遮住，煙火只出現在保守天空遮罩內，不把四季酒店當 101 | 手動 |
| R2.6 | `VIEWS[].anchorX` = 101 塔身在圖片寬度的比例：breeze-night 0.355、cathay 0.51、cathay-night 0.54、rain-night 0.19，其餘 0.5（預設）。數值是從素材目測，換素材要重新量 | centering（`TOWER_X`，與 `anchorX` 分開維護） |

### R3 煙火與效能
| # | 需求 | 測試 |
|---|---|---|
| R3.1 | 6 種型態、開場齊射、finale 六波、點擊施放（節流桌機 120ms／手機與平板 200ms，爆點高度 0.06–0.80H） | 手動 |
| R3.2 | 效能分級：桌機預設 `T0`、iPad（含 iPadOS 13+ `Macintosh` UA + `maxTouchPoints > 1`）與 Android 平板預設 `T1`、手機預設 `T2`（DPR 上限 1.5）；FPS 連續 2 秒 <48 自動降一級；粒子與火箭用 TypedArray 池，主迴圈不 `new/push/splice` | rwd-devices（分級／DPR）、手動（FPS） |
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
| R5.1 | 底部「相關影片」列有 5 個連結；各保留真實 `https://youtu.be/<id>` href、`target=_blank`、`rel=noopener noreferrer`；窄螢幕可橫向捲動；高度計入 `env(safe-area-inset-bottom)` 不被 Home Bar 壓扁 | links、videos、layout |
| R5.2 | 點擊連結：不離開頁面，開啟彈窗並以 `https://www.youtube-nocookie.com/embed/<id>?autoplay=1&rel=0&playsinline=1` 播放 | videos |
| R5.3 | 頁面載入時 **不載入任何 YouTube 資源**（iframe 無 `src`，內嵌網址只在 JS 內組出） | videos |
| R5.4 | 影片 id 只能來自 `app.js` 的 `VIDEOS` 白名單；DOM 上被竄改的值不會被播放 | videos |
| R5.5 | 彈窗內可切換 5 支（目前者 `aria-current="true"`）；有「在 YouTube 開啟」備用連結 | videos |
| R5.6 | 關閉（✕、Esc、點背景）會移除 iframe `src`（停止播放與連線）；點彈窗內部不關閉 | videos |
| R5.7 | 開啟時焦點移到 ✕，關閉後回到原連結；彈窗開啟期間 1–8 視角快捷鍵停用 | videos |
| R5.8 | 開啟彈窗不暫停煙火與倒數 | videos |
| R5.9 | 響應式彈窗：直向手機分頁 2 欄；橫向矮螢幕（高 ≤500px）改為左右雙欄 Grid（左 16:9 影片、右標題＋關閉鈕＋2 欄分頁＋外部連結），不超出視窗、無內部捲軸 | layout（70 視窗） |

### R6 平板、手機與電腦版版面（RWD）
| # | 需求 | 測試 |
| --- | --- | --- |
| R6.1 | 寬 ≥600px（8" 平板、iPad mini／Air／Pro 11"–13" 直橫向、Galaxy Tab S9–S10 Ultra、Surface Pro、摺疊機展開、電腦）：倒數靠左上且字級自適應，**不跨越畫面中線壓到 101 塔尖**；工具列在右上 | layout |
| R6.2 | 無橫向捲軸；`<meta name="viewport" content="..., viewport-fit=cover">` 搭配四邊 `env(safe-area-inset-*)` 避開動態島、瀏海、圓角與 Home Bar | rwd-devices、layout |
| R6.4 | 21:9 螢幕（2560×1080、3440×1440）：101 置中、無橫向捲軸、兩側模糊背景補滿 | centering（置中）、layout |
| R6.5 | 手機橫向（高 ≤500px，含 iPhone SE／15–17／Pro Max、Galaxy／Pixel／Xiaomi Ultra、21:9 手機 960×411）：視角按鈕縮成單排 8 個、隱藏說明列與倒數副標，倒數與工具列不重疊 | layout |
| R6.6 | 直向大手機（寬 412–599px，如 iPhone Plus／Pro Max 428–440px、各品牌 Ultra 412–480px）放大按鈕與字級；超窄視窗（≤359px，如 iPad Slide Over 320×1080）工具列緊湊單行不換行 | layout |
| R6.3 | 視窗高度很矮（如 1440×600）時，底部視角列與連結列會蓋住照片下半部，塔尖與塔身上半仍可見 | 已知限制 |

影片清單（顯示順序）：

| id | 彈窗標題 | 連結列文字 |
| --- | --- | --- |
| `UX3xr3rY6v4` | 台北101 天空塔 四季酒店夜景 | 台北101 天空塔 四季酒店夜景 |
| `wziGuHAZyeQ` | 台北101 環狀飛行 象山到虎山 | 環狀飛行 象山到虎山 |
| `BtuUaZfaWv8` | 虎山看台北101夜景 | 虎山看台北101夜景 |
| `F8d3zBT_fsU` | 台北101 連續合成 16:9 | 台北101 連續合成 16:9 |
| `HL8GsZOqEZg` | 台北101 白模28幀環繞 V8 | 台北101 白模28幀環繞 V8 |

新增或更換影片要同步改三處：`index.html` 的連結與分頁、`app.js` 的 `VIDEOS`、`tests/videos.test.js` 與 `tests/harness.js` 的 id 清單。

## 3. 建置、測試、部署
- 測試：`npm test`（Node 20+、無相依）。黑箱 harness 在 `vm` 裡跑 `app.js`，用假 DOM、手動時鐘、固定亂數種子，不是真瀏覽器。
- 版面測試：`npm run test:layout`，用真的 headless Chromium 量元素位置。需先 `npm i --no-save playwright && npx playwright install chromium`；機器沒有繁中字型時設 `FONT_DIR` 指到 Noto Sans TC 字型資料夾，否則中文字寬不準。不在部署流程內。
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

## 5. 摺疊手機（iPhone Duo、Pixel Fold）

iPhone Duo（Apple 2026 年的書本式摺疊機）與 Pixel 10 Pro Fold 展開後是**一整塊連續螢幕**，不是兩塊分開的螢幕，所以走一般寬度斷點，不走第 6 節的雙螢幕版面。Safari 27.1 的 Viewport Segments 只在開發者旗標後面，一般使用者偵測不到摺疊狀態，因此**只依寬度排版，不偵測機型**。

| 狀態 | Safari／Chrome 視窗（CSS px） | 版面 |
| --- | --- | --- |
| iPhone Duo 闔起、直拿 | 382×618 | 手機版；工具列置中、單行 |
| iPhone Duo 展開、左右分割兩個視窗（每個） | 385×609 | 手機版 |
| iPhone Duo 闔起、橫拿 | 594×406 | 矮橫向精簡版；倒數靠左上 |
| iPhone Duo 展開、直拿 | 669×902 | 641px 以上：倒數靠左上，工具列右上 |
| iPhone Duo 展開、橫拿 | 951×620 | 電腦版 |
| Pixel 10 Pro Fold 闔起／展開／展開橫拿 | 412×901／755×783／783×755 | 手機版／641px 以上版面 |

iPhone Duo 數字取自 WebKit 為 Safari 27.1 公布、經 [Harvv 整理](https://harvv.com/iphone-duo-viewport-size)的值（2026-12-19）；Pixel 取自 Chrome DevTools 預設與 [breakpane](https://breakpane.com/aparelhos/pixel-10-pro-fold-open)。Apple 未公布邏輯解析度，其他網站有用硬體解析度除以 3 估出 466×678／890×626 的版本，與 WebKit 數字不同，以 WebKit 為準。

| # | 需求 | 測試 |
| --- | --- | --- |
| R8.1 | 上表每個尺寸 101 都置中、照片貼齊底部 | centering |
| R8.2 | 展開／闔起不重新載入：視窗尺寸改變後 101 重新置中 | centering（fold/unfold） |
| R8.3 | 上表每個尺寸：倒數不壓到工具列、工具列不壓到視角列、工具列文字不換行、沒有東西超出視窗、無橫向捲軸 | layout（`npm run test:layout`，需另裝 Playwright） |

「Pixel Duo」目前只是網路上的概念設計（前面小螢幕＋電子紙），不是 Google 的產品，沒有可用的尺寸可測。

## 6. 雙螢幕手機（Surface Duo 類，兩塊實體螢幕跨屏展開時）
偵測用 CSS 媒體查詢 `horizontal-viewport-segments: 2`（左右兩屏）或 `vertical-viewport-segments: 2`（上下兩屏）。**只對 Chromium 系瀏覽器（Edge／Chrome）有效**；Safari／Firefox 不支援，會當成一般大螢幕。單一螢幕使用（540×720 或 720×540）不觸發，就是一般手機版面。

| # | 需求 | 測試 |
| --- | --- | --- |
| R7.1 | 左右兩屏：左屏放場景（煙火、101、倒數），右屏放按鈕、視角列、影片連結與影片彈窗；鉸鏈縫不畫東西 | 手動（Chromium `displayFeature` 模擬截圖） |
| R7.2 | 上下兩屏：上屏放場景，下屏放控制項與影片彈窗 | 手動（同上） |
| R7.3 | 場景的寬（或高）取自探針元素 `#seg-probe`（`env(viewport-segment-*)`），`W`／`H` 因此等於場景螢幕尺寸；101 置中於場景螢幕 | centering |
| R7.4 | 煙火與點擊爆點不超出場景螢幕（誤差 60px 或 40px 的爆開半徑） | centering |
| R7.5 | 影片可在右屏（或下屏）播放，同時左屏煙火繼續 | 手動（截圖） |

已知限制：沒有在真實 Surface Duo 或 Duo 模擬器上測過，只用 headless Chromium 的 `displayFeature` 模擬；Duo 2、Galaxy Fold 等裝置的鉸鏈與螢幕尺寸沒有逐一驗證。
