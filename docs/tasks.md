# 任務清單

最後更新：v26。狀態：✅ 完成、🔲 未做。編號 `#n` 是 GitHub issue／PR。

## 未做
| 編號 | 項目 | 來源 |
| --- | --- | --- |
| T-1 | 補齊觀賞點切換互動：`?spot=`、鍵盤 ←→、左右滑、600ms 淡化、自動巡遊（現在只有 `?view=` 與 1–8 鍵） | issue #7 |
| T-2 | Finale 補瀑布（Waterfall）與離屏 canvas「2027」文字煙火（Should） | issue #8 |
| T-3 | 離線備援單檔 `index-standalone.html` 與 `?selftest=1` | issue #9 |
| T-4 | 投稿欄位與 G4／G8／G9 驗證閘門（效能實機量測、正式網址、地理誠實核對） | issue #10 |
| T-5 | 部署流程先跑 `npm test`，通過才部署 | 本次對話提出，未建 issue |
| T-6 | 手機實機確認：影片彈窗與連結列排版。電腦版（1024×768 至 2560×1080）v23 已用 headless Chromium 截圖檢查。**YouTube 在沙箱內回「請登入確認你不是機器人」，無法驗證實際播放**，需在一般瀏覽器確認各影片可內嵌；不行時使用者走彈窗內的 YouTube 連結 | 截圖檢查未納入自動測試 |
| T-8 | 在真實 Surface Duo（或 Edge 的 Duo 模擬器）確認雙螢幕版面 | v24 只用 headless Chromium 模擬 |
| T-9 | 在真實 iPhone Duo（或 Xcode 27.1 的 iPhone Duo 模擬器）與 Pixel Fold 上確認，尤其展開／闔起時不重新載入的轉換 | v25 只用 headless Chromium 量測 WebKit 公布的尺寸 |
| T-7 | 測試用的 101 塔位（`TOWER_X`）改成自動從圖片量測，或加入 `anchorX` 一致性檢查 | 本次對話提出，未建 issue |

## 已完成
| 版本 | 項目 | 參考 |
| --- | --- | --- |
| v7 | 背景版面修正：微風照片轉正、移除假裙樓、補兩側接縫 | #1 |
| v14 | 8 視角合併（重複 Flow 視角去重） | README |
| v15 | 101 置中（`anchorX`）；最後 10 秒不放煙火 | #2 |
| v16 | 倒數靜音補漏；火箭 TypedArray 池與 rAF 暫停；點擊高度 0.06–0.80H；備用剪影移除南山廣場 | #3 #4 #5 #6 |
| v17 | 測試套件（countdown、centering）；最後 10 秒殘留火花快速淡出 | #11 |
| v18 | 「■ 停止煙火」按鈕 | #12 |
| v19–v21 | 底部影片連結列（4 支、橫向可捲動） | #13 #14 |
| v22 | 四支影片頁內彈窗播放；README／spec／tasks 更新 | #15 |
| v24 | 21:9（含手機橫向 960×411）與雙螢幕手機（左右／上下兩屏）版面 | #17 |
| v25 | 摺疊手機（iPhone Duo、Pixel 10 Pro Fold）版面：手機工具列文字不再擠成 3 行；寬 641px 以上倒數移到左上、不壓工具列；矮橫向倒數靠左；新增真瀏覽器版面測試 `npm run test:layout` | 本 PR |
| v26 | 新增第 5 支內嵌 YouTube 影片（台北101 白模28幀環繞 V8，`HL8GsZOqEZg`） | main |
| v23 | 電腦版（橫向、寬度 ≥900px）倒數移到左上，不再蓋住塔尖；按鈕沿用頁面字型；彈窗關閉鈕改用 ×（✕ 在部分字型缺字） | 本 PR |

## 維護規則
- 改行為先寫（或更新）測試，再改程式。改 CSS 版面先跑 `npm run test:layout`。
- 每個版本同步改 `index.html` 的 `?v=`、`app.js` 的 `BUILD_ID`。
- 新增執行期檔案要加進 `.github/workflows/deploy.yml` 的複製清單。
- 完成項目從「未做」搬到「已完成」，並更新 `docs/README.md` 的日期與 `spec/web-app-spec.md`。
