# 2027 台北 101 跨年煙火

Canvas 互動滿天煙火頁面，依 [plan v2](docs/plan/plan-web-fireworks-v2.md) 規格開發。

## 功能

- 雙層 Canvas（`#bg` 靜態背景 + `#fx` 煙火層 lighter 合成）
- 6 種煙火型態：球形 Sphere、牡丹 Peony、柳 Willow、環形 Ring、心形 Heart、多重爆裂 Crossette
- 開場齊射（0-1s 3-5 發立即爆開）
- Finale 六波（58s：Ring→Peony→Willow→Heart→高潮→收尾）
- 效能分級 T0-T3（桌機/手機/低階）、FPS 閘門自動降載
- SoA TypedArray 物件池（主迴圈無 new/push/splice）
- `CONFIG.ASSET_101_URL` 唯一替換點：載入實景圖或 fallback 程序剪影（標「示意視角」）
- 點擊/觸控施放（Pointer Events、節流 120ms/200ms）
- 跨年倒數 → ≤10s 大數字 → 歸零 finale＋「新年快樂」
- 「▶ 預覽倒數」按鈕（評審可看 finale；再按一次「■ 結束預覽」或 finale 結束後自動回到真實倒數）
- 「高潮齊射」按鈕（8 秒高密度齊射，可連按延長，不會截斷 finale 高潮段）
- `prefers-reduced-motion` 支援
- URL 參數：`?debug=1`、`?tier=0..3`、`?t=N`（模擬倒數秒）、`?finale=1`

## 檔案結構

```
index.html          主頁面（無 inline script/style）
style.css           樣式
app.js              所有邏輯
assets/
  taipei101.webp    台北 101 夜景背景（228 KB，keyframe-sky.png 壓縮）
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

- `assets/taipei101.webp`：來自 `gs://crested-polygon-496111-v5-private-20261226/2026-12-21/taipei101/keyframe-sky.png`，以 Pillow 壓縮為 WebP（quality 82、941×1672、228 KB）
