# 2027 台北 101 跨年煙火

Canvas 互動滿天煙火頁面，依 [plan v2](docs/plan/plan-web-fireworks-v2.md) 規格開發。

## 功能

- 雙層 Canvas（`#bg` 靜態背景 + `#fx` 煙火層 lighter 合成）
- 6 種煙火型態：球形 Sphere、牡丹 Peony、柳 Willow、環形 Ring、心形 Heart、多重爆裂 Crossette
- 開場齊射（0-1s 3-5 發立即爆開）
- Finale 六波（58s：Ring→Peony→Willow→Heart→高潮→收尾）
- 效能分級 T0-T3（桌機/手機/低階）、FPS 閘門自動降載
- SoA TypedArray 物件池（主迴圈無 new/push/splice）
- 8 個獨立夜景視角：v7 原主畫面、三個 3D 夜景、微風12F夜景示意、國泰19F夜景、世貿站4號出口、雨夜街景。鍵盤 1–8 或底部按鈕切換；保留倒數與煙火狀態。載入失敗保留目前畫面或顯示有標示的程序剪影。
- 點擊/觸控施放（Pointer Events、節流 120ms/200ms）
- 跨年倒數 → ≤10s 大數字 → 歸零 finale＋「新年快樂」
- 「▶ 預覽倒數」按鈕（評審可看 finale；再按一次「■ 結束預覽」或 finale 結束後自動回到真實倒數）
- 「高潮齊射」按鈕（8 秒高密度齊射，可連按延長，不會截斷 finale 高潮段）
- `prefers-reduced-motion` 支援
- URL 參數：`?debug=1`、`?tier=0..3`、`?t=N`（模擬倒數秒）、`?finale=1`、`?view=main|breeze|cathay|wtc|breeze-night|cathay-night|wtc-exit4|rain-night`

## 檔案結構

```
index.html          主頁面（無 inline script/style）
style.css           樣式
app.js              所有邏輯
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
  README.md         GCS 專案夾說明
  plan/             計劃文件（v1 影片版 + v2 Web 版）
  spec/             Earth Studio 9 觀賞點規格
  calibration/      101 檢核表 + 踩坑血淚史
```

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

## v14 視角合併

以實際縮圖與灰階 96×96 像素相關性比對確認四組重複（相關係數皆 ≥ 0.9997）：`flow1 → breeze-night`、`flow2 → cathay-night`、`flow3 → wtc-exit4`、`flow4 → rain-night`。保留使用者上傳版與霧中遮罩，舊連結繼續解析到對應夜景；白天 `panorama` 連結回到 v7 主畫面。未刪除、覆蓋任何圖片。

## 測試

```bash
npm test   # Node 20+，無外部相依
```

`tests/harness.js` 在 Node `vm` 裡執行 `app.js`，用假的 DOM、會記錄繪圖呼叫的 canvas、手動時鐘與固定亂數種子，以黑箱方式檢查：

- `tests/countdown.test.js`：最後 10 秒倒數不施放任何煙火（自動、點擊、高潮按鈕、開場齊射都算），殘留火花 1.5 秒內消失，0 秒後 1 秒內開始 finale；預覽倒數同樣規則。
- `tests/stop-button.test.js`：「停止煙火」按鈕清空畫面並擋住所有施放路徑（自動、點擊、高潮、預覽、跨年 finale），再按一次恢復。
- `tests/centering.test.js`：手機、平板、桌機、超寬螢幕下，每個看得到 101 的視角都把 101 放在畫面水平中央（誤差 ≤ 2% 寬度），以及圖片失敗時的備用剪影置中。塔位以 `TOWER_X` 表記錄（從素材目測），與 `app.js` 的 `anchorX` 分開維護。

用 `APP_JS=路徑 npm test` 可以對別的版本的 `app.js` 跑同一組測試。
