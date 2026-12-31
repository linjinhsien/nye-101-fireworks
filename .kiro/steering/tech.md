---
inclusion: always
---
# 技術

- 純靜態：`index.html`（無 inline script/style）、`style.css`、`app.js`。無 bundler、無外部執行期相依。
- 主迴圈使用 SoA TypedArray 物件池，不要在迴圈內 `new`/`push`/`splice`。
- 雙層 Canvas：`#bg` 靜態背景、`#fx` 煙火層（lighter 合成）。效能分級 T0–T3，FPS 閘門自動降載。
- 支援 `prefers-reduced-motion`、`viewport-fit=cover` 與 `env(safe-area-inset-*)`。
- YouTube 只用 `youtube-nocookie.com`，只允許白名單影片 id，開啟才載入、關閉即卸載。連結用 `target=_blank` + `rel="noopener noreferrer"`，不帶 `?si=`。
- URL 參數：`?debug=1`、`?tier=0..3`、`?t=N`、`?finale=1`、`?view=...`。

## 指令
- `npm test`：Node >= 20，只用 `node:test`，在 `vm` 內以假 DOM 黑箱執行 `app.js`（`tests/harness.js`）。`APP_JS=路徑` 可測別的版本。
- `npm run test:layout`：真 Chromium 版面檢查（70 種尺寸），需先 `npm i --no-save playwright && npx playwright install chromium`。
- 本機預覽：`python3 -m http.server 8888`。

## 部署
- push 到 `main` 觸發 `.github/workflows/deploy.yml`，複製 `index.html`、`style.css`、`app.js`、`assets/*.webp` 到暫存目錄後以 wrangler 部署到 Cloudflare Workers。
- 新增執行期檔案時，必須同步更新 deploy.yml 的複製清單。
- 目前部署不先跑測試（待辦 T-5）。
