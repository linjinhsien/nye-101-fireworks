# Claude 跨年作品計劃（Sonnet 4.6 接手細規劃）

- 日期：2026-12-29（Asia/Taipei），跨年檔期 2026-12-29 → 2027-01-01
- 狀態：**待使用者確認**，不自動上傳 YouTube、不自動發 Dcard
- 議會分工：Neon（創意/品管）、Codex gpt-6.3-astra（技術管線）、本文件綜整
- 註：Kiro acct2 Opus 5.5 已跑（1.15 credits）但其輸出未通過安全檢查，本計劃不採用該份內容

## 0. 結論先講

主打作品：**台北101跨年9觀賞點**——Earth Studio 34秒平滑版空拍 + 本人實照對照。
Claude Bedrock sandbox（約剩7小時，僅 Code Editor 內 Sonnet 4.6 可用；participant 憑證外部呼叫 403 explicit deny）只做一件事：**產出可帶回本機執行的腳本與文案包**，不剪成片、不碰憑證。
最高優先序：sandbox 產出落地 → 34秒 MP4 落地本機 → 證明幀閘門 → 成品 QC → GCS 備份 → 使用者確認後發布。

## 1. 已知事實與限制（不可假設）

| 項目 | 狀態 |
|---|---|
| Bedrock sandbox | 已 ready，8小時窗，約剩7小時；us-west-2 / us-east-1 |
| 實際可用模型 | Sonnet 4.6（global.anthropic.claude-sonnet-4-6）；Opus 4.6 / Haiku 4.5 僅設定檔釘選，participant role 無 Bedrock 權限，僅 Code Editor instance IAM role 可用 |
| 外部憑證 | 已實測 Opus/Sonnet 皆 403 explicit deny，不要再試、不要把憑證寫進檔案 |
| Earth Studio 成品 | 「101跨年9觀賞點-平滑中段」34秒、1920×1080、30fps，雲端算繪 Delivered；**本機 MP4 尚未落地**（下載按鈕工具抓不到，需使用者桌面 Chrome 手動下載） |
| 觀賞點 | 101開場 + 8點：虎山、象山攝影平台、彩虹河濱、惠安、永春崗、景勤二號、寶家峰（座標待核）、福州山二號涼亭、松仁路253巷3弄（實際清單以 spec.md 為準） |
| 鐵則 | 實照優先不AI假圖、滿版置中無黑邊黑角、zoom 一律 zoompan（crop w/h 不逐幀變化）、veryfast、字幕下方柔和淡入、地理方位正確、證明幀 FAIL 就停、每版待使用者確認 |

## 2. Claude Sonnet 4.6 接手：sandbox 7小時逐時任務

原則：每小時產出都要能**立刻下載帶出**；T+5h 後不開新工作，只做匯出與驗證。所有腳本憑證走環境變數，腳本內不寫死任何 key/token。

### H0–H1 專案骨架與時間軸
交付：`config.yaml`、`timeline.json`、`README.md`
- config：解析度 1920×1080 / 1080×1920、30fps、字幕安全區、輸出命名規則
- timeline：9觀賞點順序、每點秒數（總34秒）、地名繁中+英文、距離/方位欄位（寶家峰標 TODO 待核，不捏造座標）
給 Claude 的 prompt 要點：只產檔案不執行剪輯；座標缺漏標 null 不猜。

### H1–H3 剪輯腳本
交付：`render.sh`、`filters.py`、`make_shorts.sh`
- render：母版 16:9 疊地名字幕（下方1/4、淡入淡出）、保留 Earth Studio 歸屬標註不裁切
- make_shorts：9:16 版 zoompan 置中放大，起始倍率足以裁黑角；禁用 crop 動態 w/h
- 編碼寫死：H.264、-preset veryfast、yuv420p、faststart
- 實照插入點：timeline 標記可插入本人實照的秒數，沒實照的點只用空拍，不補AI圖

### H3–H4 QC 腳本
交付：`qc.py`
- ffprobe 規格檢查（解析度/fps/時長/完整解碼）
- 抽幀：首幀、每觀賞點中幀、中段3幀、末幀，輸出 contact sheet
- 四角黑角偵測、101 是否被推出畫面上方的人工檢核清單欄位
- OCR 檢查字幕地名（無錯字、無簡體、時間軸誤差 ≤0.2s）

### H4–H5 文案包
交付：`metadata.py`、`metadata.json`、`dcard-outline.md`
- YouTube 九語（zh-TW/en/ja/ko/de/fr/es/it/pt）標題+說明、恰20 tags、清單/地點/關聯欄位
- 核心詞保留 Taipei 101 / NYE 2027 / 9 Viewpoints，不直譯俚語
- Dcard 大綱：9機位攻略+實照+影片連結，文末 YT 連結克制（1–2支）

### H5–H6 備份與校驗腳本
交付：`backup.sh`、`checksum.sh`
- GCS 私有 bucket 上傳（-c checksum、-n 不覆寫）、排除憑證類檔案
- SHA256SUMS 產生與對帳；禁止公開、禁止刪除

### H6–H7 整合匯出（熔斷點）
交付：`run.sh`、原始碼 ZIP、交付清單
- 用假檔/小樣本跑通 render+qc 全流程
- **全部下載帶出 sandbox**；未帶出前不結束。帶不出就先傳 repo（video-raw-clips）再說

## 3. 本機管線（sandbox 外，Codex/Copilot/Kiro acct2 auto 執行固定腳本）

```
使用者桌面Chrome下載34秒MP4 → ffprobe驗證(G0/G1)
→ 證明幀閘門：1幀PNG+3秒預覽，置中/滿版/四角/塔尖（FAIL停）
→ render.sh 產16:9母版 + make_shorts.sh 產9:16
→ qc.py 抽幀+OCR+黑角 → Neon audit 複審
→ 封面1920×1080 <2MB（本人101實照優先、大字≤8字、塔尖不裁）
→ metadata 九語20標籤 → GCS備份對帳
→ 待使用者確認 → 使用者決定發布（不代發）
```

檔案命名（不覆寫、版號遞增）：
```
taipei101-nye-2027/
  raw/       TPE101_NYE2027_9POI_34s_raw_v01.mp4
  output/    TPE101_NYE2027_34s_master_v01.mp4 / _9x16_v01.mp4
  qc/        v01_frames/、v01_report.json
  metadata/  v01_9lang.json、v01_tags.txt
  scripts/   render.sh、qc.py、backup.sh
  manifest/  SHA256SUMS
```

## 4. 創意規格（Neon）

- 前3秒鉤子：0–1.5s 高空直推101塔尖滿版置中+實照閃切；1.5–3s 大字「2027跨年101哪裡拍最神？34秒飛完9個機位」
- 3–28s：9點平滑串飛每點2.5–3s，標地名+距離/視角；台灣實照對照，瑞士實照不混主線
- 28–34s：環繞拉升塔尖定格，CTA「今年你卡哪個點？留言編號」
- 標題A（攻略搜尋）：2027 台北101跨年煙火｜34秒空拍飛完9大隱藏機位，哪個視角最無敵？
- 標題B（視覺衝擊）：34秒飛遍台北101九大跨年觀賞點！實景對照＋無遮擋視角一次看
- Dcard：【跨年攻略】整理了9個台北101煙火機位，做了一支34秒模擬空拍＋實照對照（附視角分析）
- 誠實標示：3D地圖畫面為 Google Earth Studio 模擬，非實拍；實照段標明本人實拍

## 5. 驗證閘門（任一 FAIL 停，不進下一階段）

| 閘門 | 通過條件 |
|---|---|
| G0 素材 | MP4 落地本機、完整解碼 |
| G1 規格 | ffprobe 解析度/fps/時長符合 |
| G2 證明幀 | 置中滿版、無黑角、塔尖不裁、zoom 真的發生 |
| G3 地理 | 9點地名/方位/座標核對（寶家峰未核前不標座標）、中段無插值亂轉 |
| G4 人像/版權 | 無未授權清晰正臉；Earth Studio 歸屬保留；配樂僅 YT 音樂庫 |
| G5 字幕OCR | 地名無錯字簡體、避開 Shorts 介面遮擋、不壓塔身 |
| G6 備份 | GCS 私有上傳 size/checksum 對帳 |
| G7 發布 | 九語齊全、恰20標籤、**使用者確認** |

## 6. 逐日排程與發布節奏

- 12/29（今天）：sandbox 7小時產腳本包並帶出；使用者下載34秒MP4；證明幀
- 12/30 中午：Dcard 攻略文（待確認後）搶找機位搜尋潮；晚19:00–21:00 YT 主發布（待確認）
- 12/31 傍晚：社群補發實照短更二次推播；跨年前最終確認
- 1/1：瑞士/台灣實照「跨年實景對照」Shorts 續波（備援作品：2026回顧實照片45–60秒）

熔斷：12/30中午前 MP4 未落地 → 備援回顧片升主打；證明幀 FAIL → 只修該點不重算繪；sandbox T+5h 未帶出 → 停新工作先匯出；使用者未確認 → 不發布，延1/1。

## 7. 待使用者決定

1. 標題選 A 攻略型 / B 視覺型 / Both
2. 34秒 MP4 何時用桌面 Chrome 下載落地
3. 9觀賞點實照要插哪幾點（沒實照不補圖）
4. 發布時間照 12/30 晚，還是 12/31 卡位
