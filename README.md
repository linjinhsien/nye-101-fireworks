# 2027 台北 101 跨年煙火

Canvas 互動滿天煙火頁面，依 [plan v2](docs/plan/plan-web-fireworks-v2.md) 起步，現況規格見 [`docs/spec/web-app-spec.md`](docs/spec/web-app-spec.md)，待辦與完成紀錄見 [`docs/tasks.md`](docs/tasks.md)。

## 功能

- 雙層 Canvas（`#bg` 靜態背景 + `#fx` 煙火層 lighter 合成）
- 6 種煙火型態：球形 Sphere、牡丹 Peony、柳 Willow、環形 Ring、心形 Heart、多重爆裂 Crossette
- 開場齊射（0-1s 3-5 發立即爆開）
- Finale 六波（58s：Ring→Peony→Willow→Heart→高潮→收尾）
- 效能分級 T0-T3（桌機/手機/低階）、FPS 閘門自動降載
- SoA TypedArray 物件池（主迴圈無 new/push/splice）
- 8 個獨立夜景視角：v7 原主畫面、三個 3D 夜景、微風12F夜景示意、國泰19F夜景、世貿站4號出口、雨夜街景。鍵盤 1–8 或底部按鈕切換；保留倒數與煙火狀態。載入失敗保留目前畫面或顯示有標示的程序剪影。
- 點擊/觸控施放（Pointer Events、節流 120ms/200ms，爆點高度限制在 0.06–0.80H）
- 跨年倒數 → ≤10s 大數字 → 歸零 finale＋「新年快樂」。**最後 10 秒完全不施放煙火**（自動、點擊、高潮按鈕、開場齊射都擋；殘留火花約 0.5 秒內淡出），0 秒後才開始 finale
- 每個視角都把 101 塔身放在畫面水平中央（`VIEWS[].anchorX`；空隙用模糊暗色背景補）
- 「▶ 預覽倒數」按鈕（評審可看 finale；再按一次「■ 結束預覽」或 finale 結束後自動回到真實倒數）
- 「高潮齊射」按鈕（8 秒高密度齊射，可連按延長，不會截斷 finale 高潮段）
- 「■ 停止煙火」按鈕：立刻清空並擋住所有施放（含跨年 finale），再按一次「▶ 恢復煙火」；倒數與「新年快樂」字樣照常
- 底部「相關影片」列：五支 YouTube 影片**在本頁彈窗直接播放**（`youtube-nocookie.com` 內嵌；開啟才載入、關閉即卸載；Esc／點背景／✕ 關閉；影片無法內嵌時可從彈窗下方連結到 YouTube）。連結保留真實 `href`，沒有 JS 時仍可在新分頁開啟
- 響應式：主流 iPhone（SE／mini／14–17／Pro）、各品牌 Pro Max 與 Ultra（iPhone Plus／Pro Max、Galaxy S24/S25 Ultra、Pixel 9/10 Pro XL、Xiaomi/vivo/OPPO Ultra）、iPad 全系列（mini／10.2"／Air 11"–13"／Pro 11"–13" M2–M4、Split View 與 Slide Over 320px，並偵測 iPadOS 桌面 UA 預設套用平板 T1 煙火密度）、各式 Android／Windows 平板（8"、Galaxy Tab S9/S10/Ultra、Pixel Tablet、Surface Pro）、電腦、21:9、摺疊機（iPhone Duo、Pixel 10 Pro Fold）；支援 `viewport-fit=cover` 與四邊動態島／Home Bar 安全區（`env(safe-area-inset-*)`）；**雙螢幕手機跨兩屏時**，場景在一屏、控制項與影片在另一屏（Chromium 系瀏覽器）
- `prefers-reduced-motion` 支援
- URL 參數：`?debug=1`、`?tier=0..3`、`?t=N`（模擬倒數秒）、`?finale=1`、`?view=main|breeze|cathay|wtc|breeze-night|cathay-night|wtc-exit4|rain-night`

## 檔案結構

```
index.html          主頁面（無 inline script/style）；含影片彈窗與底部連結列
style.css           樣式
app.js              所有邏輯（含視角、煙火、倒數、影片彈窗）
package.json        只有 `npm test`，無外部相依
tests/              node:test 黑箱測試（harness + 6 組測試 + 真瀏覽器版面檢查）
wrangler.jsonc      Cloudflare Workers 靜態資產設定
.github/workflows/deploy.yml  push 到 main 自動部署
assets/
  taipei101-v7-main.webp     原 v7 直式夜景（預設主畫面）
  taipei101.webp             白天全景（素材保留但不顯示）
  breeze-nanshan-11923.webp  v11 夜景正面
  cathay-19f-reference.webp  v11 夜景側面
  wtc-reference.webp         v11 夜景俯瞰
  flow-night-[1-4].webp      重複 Flow 夜景（素材保留但不顯示）
  v12-cathay-night-12410.webp  國泰19F夜景
  v12-rainy-street-night-12411.webp  雨夜街景
  v12-wtc-exit4-night-12412.webp  世貿站4號出口
  v12-breeze-night-12413.webp  微風12F夜景示意
docs/
  README.md         文件索引（哪些是現況、哪些是歷史）
  tasks.md          待辦／完成紀錄（對應 GitHub issues）
  plan/             計劃文件（v1 影片版、v2 Web 版；v2 為起始計劃，部分內容已被現況取代）
  spec/web-app-spec.md  現況規格（以此為準）
  spec/earth-101-fireworks-spec.md  Earth Studio 9 觀賞點規格（影片素材用，與本頁視角無關）
  calibration/      101 檢核表 + 踩坑血淚史
```

## 部署

push 到 `main` 後由 GitHub Actions 把 `index.html`、`style.css`、`app.js`、`assets/*.webp` 複製到暫存目錄，用 `wrangler deploy --assets` 部署到 Cloudflare Workers（`nye-101-fireworks`）。**新增執行期需要的檔案時，要同步更新 `deploy.yml` 的複製清單**。目前部署流程不會先跑測試。

## 本機預覽

```bash
python3 -m http.server 8888
```

開啟 http://localhost:8888/

## 素材來源

- `assets/taipei101-v7-main.webp`：從 commit 4c0f265 取回的原 v7 `assets/taipei101.webp`，位元完全一致，不覆蓋現有素材。
- `assets/taipei101.webp`：目前白天視角已依使用者要求退出選單，原素材不變。
- 原 v11 三張夜景及 v12 四張 Flow 夜景資產不改動；原本日間照片在較早 Git 歷史中保留。
- v13 四張素材由使用者提供的 12410.jpg、12411.jpg、12412.jpg、12413.png 轉成寬 900px、quality 82 WebP（commit c36cc60）。無重畫、無地標移動；原附件保留。
- 世貿站4號出口的 101 被霧遮住，採保守天空遮罩，避免把四季酒店當成 101；不宣稱重建隱藏塔身或精確施放點。微風南山夜景標記為「夜景示意」。
- 原定 Earth Studio 九個觀賞地點與此 13 個素材視角是不同清單。

## 版本紀錄（近期）

| 版本 | 內容 |
| --- | --- |
| v15 | 每個視角 101 置中；最後 10 秒倒數前不放煙火 |
| v16 | 倒數靜音補漏（Crossette 二次爆裂、已升空火箭）；火箭改 TypedArray 池；rAF 真正暫停；點擊高度 0.06–0.80H；備用剪影移除南山廣場 |
| v17 | 加入測試套件；進入最後 10 秒時殘留火花快速淡出 |
| v18 | 「停止煙火」按鈕 |
| v19–v21 | 底部影片連結列（四支，可橫向捲動） |
| v22 | 四支影片改為頁內彈窗直接播放 |
| v23 | 電腦版倒數移到左上、不蓋塔尖；按鈕沿用頁面字型；彈窗關閉鈕改 × |
| v24 | 21:9 與雙螢幕手機（Surface Duo 類）版面 |
| v25 | 摺疊手機（iPhone Duo、Pixel Fold）版面；手機工具列不再換行；真瀏覽器版面測試 |
| v26 | 新增第 5 支內嵌 YouTube 影片（台北101 白模28幀環繞 V8） |
| v27 | iPad 全系列（含 Split View／Slide Over 與桌面 UA T1 偵測）、各式平板、主流 iPhone、各品牌 Pro Max／Ultra RWD 與四邊安全區／橫向雙欄影片彈窗 |

## v14 視角合併

以實際縮圖與灰階 96×96 像素相關性比對確認四組重複（相關係數皆 ≥ 0.9997）：`flow1 → breeze-night`、`flow2 → cathay-night`、`flow3 → wtc-exit4`、`flow4 → rain-night`。保留使用者上傳版與霧中遮罩，舊連結繼續解析到對應夜景；白天 `panorama` 連結回到 v7 主畫面。未刪除、覆蓋任何圖片。

## 測試

```bash
npm test   # Node 20+，無外部相依
```

`tests/harness.js` 在 Node `vm` 裡執行 `app.js`，用假的 DOM、會記錄繪圖呼叫的 canvas、手動時鐘與固定亂數種子，以黑箱方式檢查：

- `tests/countdown.test.js`：最後 10 秒倒數不施放任何煙火（自動、點擊、高潮按鈕、開場齊射都算），殘留火花 1.5 秒內消失，0 秒後 1 秒內開始 finale；預覽倒數同樣規則。
- `tests/stop-button.test.js`：「停止煙火」按鈕清空畫面並擋住所有施放路徑（自動、點擊、高潮、預覽、跨年 finale），再按一次恢復。
- `tests/videos.test.js`：五支影片在頁內彈窗播放：每支都能開、切換分頁、Esc／✕／點背景關閉並卸載 iframe、焦點移入與返回、彈窗開啟時 1–8 視角快捷鍵停用、只允許白名單影片 id、開啟播放器不影響煙火與倒數。
- `tests/links.test.js`：底部連結列五支影片都在，且各只出現一次、`target=_blank` + `rel=noopener noreferrer`、無 `?si=` 追蹤參數。
- `tests/centering.test.js`：手機、平板、桌機、超寬螢幕下，每個看得到 101 的視角都把 101 放在畫面水平中央（誤差 ≤ 2% 寬度），以及圖片失敗時的備用剪影置中。塔位以 `TOWER_X` 表記錄（從素材目測），與 `app.js` 的 `anchorX` 分開維護。
- `tests/rwd-devices.test.js`：檢查 `viewport-fit=cover`、52 組 iPad／平板／主流 iPhone／各品牌 Pro Max 與 Ultra 視窗的 101 置中與接地、旋轉與 Split View 動態縮放，以及 iPadOS 桌面 UA／Android 平板（`T1`）、手機（`T2`）、桌機（`T0`）預設分級。

用 `APP_JS=路徑 npm test` 可以對別的版本的 `app.js` 跑同一組測試。

### 版面測試（真瀏覽器，選用）

```bash
npm i --no-save playwright && npx playwright install chromium   # 第一次（或指定 CHROME_PATH=/usr/bin/google-chrome）
npm run test:layout                                             # 70 種尺寸（含影片彈窗與塔尖遮擋檢查）
FONT_DIR=/path/to/noto-tc npm run test:layout                   # 機器沒有繁中字型時
```

`tests/layout/layout-check.js` 在 headless Chromium 開頁面，逐一檢查 70 種尺寸下倒數與工具列是否重疊、600px 以上倒數是否避開 101 塔尖、工具列與視角列／連結列是否重疊、工具列文字是否換行、元素與影片彈窗是否超出視窗或產生內部捲軸、是否有橫向捲軸。尺寸涵蓋主流 iPhone、各品牌 Pro Max／Ultra、iPad 全系列（含 Split View／Slide Over）、Android／Surface 平板、iPhone Duo、Pixel 10 Pro Fold、21:9 與桌機。
