# 2027 台北 101 跨年煙火

Canvas 互動滿天煙火頁面，依 [plan v2](docs/plan/plan-web-fireworks-v2.md) 規格開發。

## 功能

- 雙層 Canvas（`#bg` 靜態背景 + `#fx` 煙火層 lighter 合成）
- 6 種煙火型態：球形 Sphere、牡丹 Peony、柳 Willow、環形 Ring、心形 Heart、多重爆裂 Crossette
- 開場齊射（0-1s 3-5 發立即爆開）
- Finale 六波（58s：Ring→Peony→Willow→Heart→高潮→收尾）
- 效能分級 T0-T3（桌機/手機/低階）、FPS 閘門自動降載
- SoA TypedArray 物件池（主迴圈無 new/push/splice）
- 13 個視角：保留 v12 的九個選項（v7 主畫面、三個 3D 夜景、四個 Flow 夜景、v8 全景），另加國泰19F夜景、雨夜街景、世貿站4號出口、微風12F夜景示意。底部按鈕或鍵盤 1–9、0、A、B、C 切換，保持倒數與煙火狀態。載入失敗保留原畫面或顯示有標示的程序剪影。
- 點擊/觸控施放（Pointer Events、節流 120ms/200ms）
- 跨年倒數 → ≤10s 大數字 → 歸零 finale＋「新年快樂」
- 「▶ 預覽倒數」按鈕（評審可看 finale；再按一次「■ 結束預覽」或 finale 結束後自動回到真實倒數）
- 「高潮齊射」按鈕（8 秒高密度齊射，可連按延長，不會截斷 finale 高潮段）
- `prefers-reduced-motion` 支援
- URL 參數：`?debug=1`、`?tier=0..3`、`?t=N`（模擬倒數秒）、`?finale=1`、`?view=main|breeze|cathay|wtc|flow1|flow2|flow3|flow4|panorama|cathay-night|rain-night|wtc-exit4|breeze-night`

## 檔案結構

```
index.html          主頁面（無 inline script/style）
style.css           樣式
app.js              所有邏輯
assets/
  taipei101-v7-main.webp     原 v7 直式夜景（預設主畫面）
  taipei101.webp             保留 v8 橫式全景
  breeze-nanshan-11923.webp  v11 夜景正面
  cathay-19f-reference.webp  v11 夜景側面
  wtc-reference.webp         v11 夜景俯瞰
  flow-night-[1-4].webp      v12 Flow 夜景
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
- `assets/taipei101.webp`：保留 v8 的 `taipei101-skytower-fourseasons.png` 全景背景（1200×800 WebP）。
- 原 v11 三張夜景及 v12 四張 Flow 夜景資產不改動；原本日間照片在較早 Git 歷史中保留。
- v13 四張素材由使用者提供的 12410.jpg、12411.jpg、12412.jpg、12413.png 轉成寬 900px、quality 82 WebP（commit c36cc60）。無重畫、無地標移動；原附件保留。
- 世貿站4號出口的 101 被霧遮住，採保守天空遮罩，避免把四季酒店當成 101；不宣稱重建隱藏塔身或精確施放點。微風南山夜景標記為「夜景示意」。
- 原定 Earth Studio 九個觀賞地點與此 13 個素材視角是不同清單。
