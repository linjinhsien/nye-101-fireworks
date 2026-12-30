# 任務清單

最後更新：v27。狀態：✅ 完成、🔲 未做。編號 `#n` 是 GitHub issue／PR。

## 未做
| 編號 | 項目 | 來源 |
| --- | --- | --- |
| T-1 | 補齊觀賞點切換互動：`?spot=`、鍵盤 ←→、左右滑、600ms 淡化、自動巡遊（現在只有 `?view=` 與 1–8 鍵） | issue #7 |
| T-2 | Finale 補瀑布（Waterfall）與離屏 canvas「2027」文字煙火（Should） | issue #8 |
| T-3 | 離線備援單檔 `index-standalone.html` 與 `?selftest=1` | issue #9 |
| T-4 | 投稿欄位與 G4／G8／G9 驗證閘門（效能實機量測、正式網址、地理誠實核對） | issue #10 |
| T-5 | 部署流程先跑 `npm test`，通過才部署 | 本次對話提出，未建 issue |
| T-6 | 手機實機確認：影片彈窗與連結列排版。70 種尺寸＋5 組安全區（含 iPad mini/Air/Pro、各式 Android/Surface 平板、主流 iPhone、各品牌 Pro Max／Ultra、摺疊機）v27 已用 headless Chrome 自動檢查。**YouTube 在沙箱內回「請登入確認你不是機器人」，無法驗證實際播放**，需在一般瀏覽器確認各影片可內嵌；不行時使用者走彈窗內的 YouTube 連結 | 截圖檢查未納入部署 |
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
| v25 | 摺疊手機（iPhone Duo、Pixel 10 Pro Fold）版面：手機工具列文字不再擠成 3 行；寬 641px 以上倒數移到左上、不壓工具列；矮橫向倒數靠左；新增真瀏覽器版面測試 `npm run test:layout` | #18 |
| v26 | 新增第 5 支內嵌 YouTube 影片（台北101 白模28幀環繞 V8，`HL8GsZOqEZg`） | main |
| v27 | iPad（mini／10.2"／Air 11"–13"／Pro 11"–13"／Split View／Slide Over，含 iPadOS 桌面 UA 觸控偵測 T1）、各式平板（8"／Galaxy Tab S9–S10 Ultra／Pixel Tablet／Surface Pro）、主流 iPhone（SE／mini／14–17／Pro）與各品牌 Pro Max／Ultra（iPhone Pro Max、Galaxy S24/S25 Ultra、Pixel Pro XL、Xiaomi/vivo Ultra）RWD：`viewport-fit=cover` 四邊安全區、直向大平板倒數不蓋塔尖、橫向手機雙欄影片彈窗不擠壓不捲動、70 視窗真瀏覽器檢查＋`rwd-devices.test.js` | main |
| v23 | 電腦版（橫向、寬度 ≥900px）倒數移到左上，不再蓋住塔尖；按鈕沿用頁面字型；彈窗關閉鈕改用 ×（✕ 在部分字型缺字） | #16 |

## 維護規則
- 改行為先寫（或更新）測試，再改程式。改 CSS 版面先跑 `npm run test:layout`。
- 每個版本同步改 `index.html` 的 `?v=`、`app.js` 的 `BUILD_ID`。
- 新增執行期檔案要加進 `.github/workflows/deploy.yml` 的複製清單。
- 完成項目從「未做」搬到「已完成」，並更新 `docs/README.md` 的日期與 `spec/web-app-spec.md`。
