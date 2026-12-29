# 2027 台北 101 跨年煙火

Canvas 互動滿天煙火頁面，依 [plan v2](docs/plan/plan-web-fireworks-v2.md) 規格開發。

## 功能

- 雙層 Canvas（`#bg` 靜態背景 + `#fx` 煙火層 lighter 合成）
- 6 種煙火型態：球形 Sphere、牡丹 Peony、柳 Willow、環形 Ring、心形 Heart、多重爆裂 Crossette
- 開場齊射（0-1s 3-5 發立即爆開）
- Finale 六波（58s：Ring→Peony→Willow→Heart→高潮→收尾）
- 效能分級 T0-T3（桌機/手機/低階）、FPS 閘門自動降載
- SoA TypedArray 物件池（主迴圈無 new/push/splice）
- 四個指定觀賞視角：原 v7 主畫面、微風南山12樓、國泰置地19樓、世貿街景；另保留 v8 新版全景（共5個選項）。底部按鈕或鍵盤 1–5 切換，保留倒數和煙火狀態。暫未完成原定九觀賞點。載入失敗保留原畫面或顯示有標示的程序剪影。
- 點擊/觸控施放（Pointer Events、節流 120ms/200ms）
- 跨年倒數 → ≤10s 大數字 → 歸零 finale＋「新年快樂」
- 「▶ 預覽倒數」按鈕（評審可看 finale；再按一次「■ 結束預覽」或 finale 結束後自動回到真實倒數）
- 「高潮齊射」按鈕（8 秒高密度齊射，可連按延長，不會截斷 finale 高潮段）
- `prefers-reduced-motion` 支援
- URL 參數：`?debug=1`、`?tier=0..3`、`?t=N`（模擬倒數秒）、`?finale=1`、`?view=main|breeze|cathay|wtc|panorama`

## 檔案結構

```
index.html          主頁面（無 inline script/style）
style.css           樣式
app.js              所有邏輯
assets/
  taipei101-v7-main.webp     原 v7 直式夜景（預設主畫面）
  taipei101.webp             保留 v8 橫式全景
  breeze-nanshan-11923.webp  微風南山12樓白天實拍
  cathay-19f-reference.webp  國泰置地19樓校對標註照
  wtc-reference.webp         世貿雨天街景實拍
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
- `assets/breeze-nanshan-11923.webp`：既有 `docs/breeze-nanshan-11923.webp`，內容完全相同。
- `assets/cathay-19f-reference.webp`：使用者 2026-12-29 上傳的 `12137.jpg`，保留建築校對標註，轉 WebP 去除 EXIF。
- `assets/wtc-reference.webp`：使用者 2026-12-29 上傳的世貿街景照片，轉 WebP 去除 EXIF。
- 兩個白天照片及雨天街景保留來源時間/遮擋，顯示為實照上的模擬煙火；以顯示層輕微暗化，不生成或修改建築。原定九觀賞點尚待素材。
