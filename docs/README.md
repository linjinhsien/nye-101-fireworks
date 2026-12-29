# Claude 跨年作品 — 台北101煙火 Web 專案夾

建立：2026-12-29（Asia/Taipei）。用途：給 Claude Code（Bedrock Sonnet 4.6，workshop sandbox）接手開發的單一入口。Bucket 維持私有，勿改公開。

## 本夾內容
- `plan/plan-web-fireworks-v2.md` — 主計劃（Web 單檔 index.html、Canvas 煙火滿天、9 觀賞點、逐時交付、G0–G9 閘門）。**先讀這份。**
- `plan/plan.md` — v1（影片版，已被 v2 取代，留作對照）
- `spec/earth-101-fireworks-spec.md` — Earth Studio「101跨年9觀賞點」規格（9 站座標/運鏡；平滑版 render 連結在內，2027-01-06 到期）
- `calibration/101檢核表.md` — 101 周邊建築絕對位置/高度檢核表（品管憲法）
- `calibration/pitfalls.md` — 台北101血淚史/踩坑

## 101 素材（同 bucket 既有位置，未複製大檔，避免重複佔空間）
- `gs://crested-polygon-496111-v5-private-20261226/2026-12-21/taipei101/` — 101 主素材庫（本地約13.67GB，bucket 約3.14GB 起，續傳狀態以對帳為準）
- `gs://crested-polygon-496111-v5-private-20261226/2026-12-26/xinyi101-videos-20261226/` — 信義101影片成品（5 支 relay mp4 + storyboard + report.md）
- `gs://crested-polygon-496111-v5-private-20261226/2026-12-26/xinyi101-inventory-20261226/` — 信義101素材盤點報告
- `gs://crested-polygon-496111-v5-private-20261226/2026-12-29/claude-nye-plan-20261229/` — 計劃原始上傳位置（本夾 plan/ 為其副本）

## 接手規則（摘要，詳見 plan v2）
- 作品是 Web 互動頁，不是影片；單檔 index.html、無 build/CDN，部署 GitHub Pages 優先。
- 煙火要滿天：開場齊射、6 型態、finale 六波；手機降載、FPS 閘門。
- 101 背景素材唯一替換點 `CONFIG.ASSET_101_URL`；未提供先用程序剪影 fallback 並標「示意視角」。
- 投稿截止 2026-12-30 20:00（Taipei Claude Meetup Year End Party），17:00 版本凍結。
- 憑證不寫檔、不進 repo；bucket 私有，素材要上 web 先下載挑選壓縮，不要直接公開 bucket。
