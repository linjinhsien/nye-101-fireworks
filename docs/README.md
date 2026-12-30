# 文件索引

最後更新：v27（iPad／各式平板／主流 iPhone／各品牌 Pro Max 與 Ultra RWD）。**現況以 `spec/web-app-spec.md` 為準**；其餘計劃文件保留作歷史對照。

## 現況（先讀）
- [`spec/web-app-spec.md`](spec/web-app-spec.md) — 網頁現況規格：需求、行為、驗收與對應測試
- [`tasks.md`](tasks.md) — 待辦與完成紀錄（對應 GitHub issues #7–#10 及已完成項目）
- 專案根目錄 `README.md` — 功能、檔案結構、部署、測試、版本紀錄

## 歷史／參考（不隨版本更新）
- [`plan/plan-web-fireworks-v2.md`](plan/plan-web-fireworks-v2.md) — 2026-12-29 起始計劃（單檔 index.html、9 觀賞點、逐時交付）。**實作已偏離**：改為 index.html + style.css + app.js 三檔、8 個夜景視角（非 9 個觀賞點）、部署用 Cloudflare Workers。差異見 spec 末段。
- [`plan/plan.md`](plan/plan.md) — v1 影片版，已被 v2 取代
- [`spec/earth-101-fireworks-spec.md`](spec/earth-101-fireworks-spec.md) — Earth Studio「101 跨年 9 觀賞點」影片規格（影片素材用，與網頁的 8 個視角是不同清單）
- [`calibration/101檢核表.md`](calibration/101檢核表.md)、[`calibration/pitfalls.md`](calibration/pitfalls.md) — 101 周邊位置檢核與影片製作踩坑

## 素材與規則
- 素材原存於私有 GCS bucket（原始專案夾說明，已不再逐項維護）：不要把 bucket 改公開；要上網頁的素材先下載、挑選、壓縮成 WebP 放進 `assets/`。
- 憑證不寫檔、不進 repo。
- 101 沒入鏡或被遮住的畫面不要假裝是 101（地理誠實）：世貿站 4 號出口視角只做天空遮罩。
- 投稿截止（2026-12-30 20:00，Taipei Claude Meetup Year End Party）與投稿欄位待辦見 `tasks.md`。
