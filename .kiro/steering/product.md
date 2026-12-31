---
inclusion: always
---
# 產品

2027 台北 101 跨年煙火：單頁靜態網站，Canvas 互動煙火 + 跨年倒數 + 8 個夜景視角 + 5 支內嵌 YouTube 影片。

## 文件優先順序
- 現況以 `docs/spec/web-app-spec.md` 為準。`docs/plan/` 與 `docs/spec/earth-101-fireworks-spec.md` 是歷史資料，不隨版本更新。
- 待辦與完成紀錄：`docs/tasks.md`。文件索引：`docs/README.md`。

## 不可破壞的行為
- 倒數最後 10 秒完全不施放煙火（自動、點擊、高潮按鈕、開場齊射、Crossette 二次爆裂、已升空火箭都擋）；0 秒後 1 秒內開始 finale。
- 「停止煙火」按鈕擋住所有施放路徑（含跨年 finale）；倒數與「新年快樂」照常。
- 每個視角的 101 塔身水平置中（`VIEWS[].anchorX`）。
- 地理誠實：101 沒入鏡或被遮住的畫面不要假裝是 101（世貿站 4 號出口只做天空遮罩）。
- 素材原存於私有 GCS bucket，不要改公開；要上網頁的素材先壓成 WebP 放進 `assets/`。憑證不寫檔、不進 repo。
- 不覆蓋或刪除既有素材圖片。
