---
inclusion: always
---
# 開發流程

- 改行為先寫或更新測試，再改程式。改 CSS 版面先跑 `npm run test:layout`。
- 每個版本同步更新：`index.html` 的 `?v=`、`app.js` 的 `BUILD_ID`。
- 完成項目從 `docs/tasks.md` 的「未做」搬到「已完成」，並更新 `docs/README.md` 的日期、`docs/spec/web-app-spec.md` 與根目錄 `README.md` 的版本紀錄。
- 測試用的塔位 `TOWER_X`（`tests/centering.test.js`）與 `app.js` 的 `anchorX` 分開維護；改視角時兩邊都要檢查。
- 新增或更換視角圖片後，同步更新 `README.md` 的檔案結構與素材來源。
- commit 訊息沿用現有風格，例如 `feat(rwd): ...`、`fix: ...`，並在結尾標示版本如 `(v28)`。
- 文件與使用者介面文字用繁體中文；程式識別字用英文。
- 不直接 commit 到 `main`；走分支與 PR。
