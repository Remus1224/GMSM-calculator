# 維護與共通樣式

## 網站結構

網站只有一份正式程式來源：主頁、`tool-1204/`、`notice/`、`tool-will/`、`sim-craft/`、`sim-transcend/`、`sim-emblem-enhance/`、`sim-accessory-enhance/`、`calc-liberation/`、`hexa-progress/`、`hexa-sim/`、`hexa-reset/`、`hexa-lazy/`、`calc-ignore/`、`calc-hyper-stat/`、`calc-rune/`、`hexa-stat/`、`sim-light-sanctum-pray/`、`game-info/` 與 `sim-crystal-treasure-box/`。測試修改使用 Git 分支及本機預覽，不再維護 Beta 副本。

資訊入口、標題與資料檔由 `game-info/data/catalog.json` 管理；資料與計算定義見 [DATA-NOTES.md](DATA-NOTES.md)，GA4 事件定義見 [GA4-TOOL-TRACKING.md](analytics/GA4-TOOL-TRACKING.md)。

## 共通規則

- `assets/css/site-theme.css`、`glass.css`：主題與玻璃材質。
- `assets/js/site-theme.js`：各網站入口共用日夜切換、載入前還原、按鈕標籤與跨分頁同步，保留 `msm-theme` 儲存鍵。於 head 載入，工具不要另綁一次主題按鈕；遊戲畫面與模擬狀態不受此模組控制。
- `assets/css/sound-toggle.css`：獨立工具的音效按鈕基礎樣式，光之聖所與水晶寶箱共用；玻璃樣式與靜音狀態優先沿用 `site-components.css`，不要跨工具資料夾引用樣式。
- `site-components.css`：入口卡、控制項、數值卡、表格及手機分頁。工具專用 CSS 保留尺寸、欄位內容與斷點。
- `tool-shell.css` 與 `assets/js/tool-shell.js`：工具標題、版本與來源資訊、寬度、圖片儲存等工具外框。
- `assets/js/site-view-switch.js`：共通分頁切換；`site-notify.js`：共通提醒；`site-image-export.js`：圖片匯出支援。

新增入口使用 `site-menu-entry`。透明素材可透過 catalog 的 `iconStyle: "transparent"` 套用滿版底板，不另修改圖片。下拉選單、勾選與互動狀態優先採現有共通元件。狀態標籤共用 `app-status-badge` 及 `new`／`update` 樣式，集中於 `site-components.css`；資訊入口可在 catalog 設定 `badge.type` 與 `badge.version`，開啟該資訊後以版本分別記錄已讀。

表格分頁使用 `site-table-paged-scroll`、`site-table-pages`、`site-table-page`、`site-table-page-grid`；固定左欄使用 `site-table-paged-layout`。可調參數包括 `--site-table-page-gap`、`--site-table-page-width`、`--site-table-fixed-column-width` 與 `--site-table-page-columns`。

寵物食品手機每段占滿可視寬度；六轉固定等級欄並每次滑動兩個核心；海洛斯 A 區每頁兩張表、B/C 每頁一組；輔助武器採固定鍊成區間及完整欄位組定位。

數字對齊使用 `site-table-number-aligned` 的固定數字槽位；百分號使用 `site-table-number-unit`。不要只用等寬欄的中心距離判斷文字間距，仍需考慮實際數字寬度。

`GMSMToolShell.tableNumberSlots(root, selector, groupAttribute)` 統一量測每組數字的最大寬度，設定 `--site-table-number-width`，不補 `.0`。預設以 `data-site-number-group` 分組，輔助武器沿用原有欄位群組。需隨資料、字型與容器變動重測的表格使用 `tableNumbers(root)`，離頁時呼叫回傳的清理函式。極限屬性百分比與複合效果均採此共通功能。

下拉選單須明確呼叫 `GMSMGlass.decorateSelect`；只有 `site-field` 類別不會產生共通選單。卡片內文沿用 `site-table-frame-content` 內距，避免標籤貼邊或在不同卡片重複指定內距。

呼吸提醒使用 `site-note-breath` 等共通類別，並遵守減少動畫偏好。規則採選用方式，避免影響未套用的工具。

## 檢查與預覽

GitHub Actions 的 `Validate project` 在 main 的 push 與 Pull Request 執行 JavaScript 語法、必要檔案、入口路徑、共通模組及 README 政策連結檢查。入口檢查也可執行：

```sh
node .github/scripts/verify-formal-paths.cjs
```

本機祈禱預覽入口為 `sim-light-sanctum-pray/RUN_LOCAL_PREVIEW.cmd`，搭配同目錄的 `.ps1`。這兩個檔案供開發預覽，正式網站不載入。

靜態檢查不取代桌面/手機、圖片儲存與遊戲數值實際確認。

## 分支上傳與 CI 流程

1. 整理本機變更並執行現有檢查；交接、截圖、資料轉換與私人帳戶紀錄留在 `.local-docs/`，不納入提交。
2. 在功能分支提交並推送至 GitHub。單純推送功能分支不觸發目前的 CI，也不更新正式網站。
3. 建立以 main 為目標的 Pull Request，觸發 `.github/workflows/validate.yml` 的 `Validate project`。
4. 檢查 CI、程式差異、遊戲數值與電腦/手機操作；CI 失敗時修正並再次推送，PR 會重跑檢查。
5. 維護者確認後再合併。main 的 push 會再執行 CI，正式站由既有部署流程更新。

## 開發紀錄

資訊首頁與主選單共用 `site-home-category`、`home-menu-category` 和 `site-menu-grid` 結構。分類標題的直條、分隔線、數量標籤及手機規則集中在 `assets/css/site-components.css`；勿另外為分類標題加入玻璃裝飾層。

交接、階段性調查與私人 GA4 設定保留在不納入 Git 的 `.local-docs/`；該資料夾的 README 提供移動對照。歷史紀錄含舊版指示，現行程式與本文件優先。

## Crystal Treasure Box

正式路徑為 `sim-crystal-treasure-box/`，中文名為水晶寶箱模擬器。首頁入口在光之聖所之後，已啟用並提供 NEW 已讀標籤，納入主站 19 個工具。線上及本地 HTTP 預覽皆使用這一份 runtime；直接以 file:// 開啟不支援模組與素材載入。noindex 不代表存取控制。CI 包含全目錄 JS/MJS 語法、首頁可用入口與素材建置檢查；產品說明集中於該目錄 README。

## HEXA 屬性模擬器

正式路徑為 `hexa-stat/`，頁面、模擬邏輯與專屬樣式獨立維護，主站不再保留重複的 HEXA 畫面。基礎機率與費用由 `assets/js/hexa-rules.js` 共用，活動加成留在獨立頁。`verify-hexa-standalone.cjs` 驗證拆分與功能，`verify-pray-event.cjs` 驗證光之聖所活動機率與通訊。

## 符文計算機

`calc-rune/` 獨立管理頁面、計算、專屬樣式與共通元件組合，首頁只保留入口及舊 `?tab=rune` 轉址。使用原本的 `gmsm-rune-calculator-state-v1` 儲存鍵及資料格式，首頁匯出／匯入備份仍涵蓋該鍵。需求、費用與尚未開放區域維持原值；`verify-rune-standalone.cjs` 驗證舊資料還原、計算與路徑。

## 極限屬性計算機

`calc-hyper-stat/` 獨立管理頁面、打王／掛機配置、計算與專屬樣式；共通控制項仍使用 GMSMGlass，日夜模式使用 `site-theme.js`。保留 `gmsm-hyper-stat-calculator-v1` 儲存鍵、原本資料格式與首頁備份涵蓋範圍。公式、各項等級上限與費用沿用拆分前行為；`verify-hyper-standalone.cjs` 驗證資料還原、配置隔離、點數預算、MAX／歸零與重設。

無視防禦計算機由 `calc-ignore/` 獨立管理頁面、計算與專屬樣式，沿用共通主題及 GMSMGlass。保留 `gmsm-calculator-ignore-v1`、原有控制項 ID 與資料格式，首頁備份仍包含此資料；舊 `?tab=ignore` 入口會轉至獨立頁面。

`hexa-lazy/` 獨立管理 HEXA 懶人重製表頁面與隨機模擬，使用共通 `hexa-rules.js` 與 `hexa-decisions.css`，保留十萬次出現率及每組一萬五千次畢業率模擬、篩選和排序行為。此工具原本不儲存資料；舊 `?tab=hexa-lazy` 導向獨立入口。

`hexa-reset/` 獨立管理重置決策模擬，保留 OR／AND、三萬／百萬次模擬、結果分佈、清除行為與 `gmsm-calculator-hexa-reset-v1` 資料格式。共用 HEXA 基礎規則與決策工具樣式，首頁備份仍涵蓋此工具。

`hexa-sim/` 獨立管理目標機率模擬，保留十萬／百萬次運算、策略停損、碎片估算及 `gmsm-calculator-hexa-sim-v1` 格式，包含舊版第二附屬目標欄位的相容還原。首頁備份仍涵蓋此工具。

`hexa-progress/` 獨立管理六轉核心需求表、計算、呈現與專屬樣式。保留 `gmsm-calculator-hexa-prog-v1`、控制項 ID、隱藏核心狀態及首頁備份；舊 `?tab=hexa-prog` 導向獨立入口。

`calc-liberation/` 獨立管理創世解放、鍊成、鍊成石三分頁的計算、資料與呈現。保留 `gmsm-calculator-liberation-v1`、原欄位 ID、自訂獎勵及首頁備份；使用共通主題、控制項和 `site-view-switch.js`。

`sim-accessory-enhance/` 獨立管理飾品強化頁面、機率資料、狀態、音效及專屬樣式；鐵匠鋪與結果彈窗樣式共用 `assets/css/forge-*.css`，設定面板共用 `simulator-settings.js`。沿用原本重新整理即重置的行為，不新增儲存。

`sim-emblem-enhance/` 獨立管理紋章強化邏輯與專屬樣式。超越與紋章裝備清單集中在 `assets/js/forge-equipment.js`；其餘共用鐵匠鋪樣式與設定面板仍共用。維持原本重新整理即重置的行為。

`sim-transcend/` 獨立管理超越石、扣除卷軸、失敗加成、音效及統計邏輯；裝備清單、鐵匠鋪樣式與設定面板沿用共用來源，不新增持久化儲存。

`sim-craft/` 獨立管理製作階段、機率與失敗加成、統計、音效及特效播放程式。特效原始資料與圖集仍在 `assets/craft/effects/`；鐵匠鋪樣式、設定面板與通知沿用共用來源，不新增持久化儲存。

`tool-will/` 獨立管理二階練習的題庫、Canvas 遊戲、輸入、音樂及全螢幕行為，素材沿用 `assets/will/`；共用遊戲樣式與設定面板。離開頁面時停止音樂和更新，返回快取頁面時重新啟動更新。

`notice/` 獨立管理公告內容與專屬樣式，公告日期與已讀狀態共用 `assets/js/notice-state.js`；保留 `gmsm-notice-last-read`，返回首頁時同步 NEW 標記。

`calc-pet-food/` 獨立管理寵物食品需求與價格計算，需求表留在資訊頁，兩者共用 `game-info/data/pet-food.json`。舊計算機查詢網址會轉至獨立頁面，圖片匯出共用引擎。
`sim-*` 為模擬器、`calc-*` 為計算機、`tool-*` 為練習與產生器；HEXA、資訊與公告維持原名稱。舊新網址對照為 `docs/TOOL-ROUTES.json`，GitHub Pages 透過 `404.html` 將舊工具網址導向新網址並保留查詢參數與錨點。自架預覽伺服器須將找不到的路徑交由此頁處理；一般靜態伺服器若沒有自訂 404，請直接使用新網址。

根目錄樣式已歸位：基礎排版為 `assets/css/tool-layout.css` 與 `tool-layout-responsive.css`；鐵匠鋪共用樣式為 `forge-ui.css`、`forge-details.css`、`forge-responsive.css`、`forge-badges.css`。製作與威爾的專用介面分別放在各工具的 `game-ui.css` 與 `game-responsive.css`，先載入這些基礎規則，再載入工具既有 `style.css` 與網站共通樣式。
