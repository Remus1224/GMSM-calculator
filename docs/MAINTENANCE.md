# 維護與共通樣式

## 網站結構

網站只有一份正式程式來源：主頁、`1204/`、`hexa-stat/`、`light-sanctum-pray/`、`game-info/` 與 `Crystal-Treasure-Box/`。測試修改使用 Git 分支及本機預覽，不再維護 Beta 副本。

資訊入口、標題與資料檔由 `game-info/data/catalog.json` 管理；資料與計算定義見 [DATA-NOTES.md](DATA-NOTES.md)，GA4 事件定義見 [GA4-TOOL-TRACKING.md](analytics/GA4-TOOL-TRACKING.md)。

## 共通規則

- `assets/css/site-theme.css`、`glass.css`：主題與玻璃材質。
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

本機祈禱預覽入口為 `light-sanctum-pray/RUN_LOCAL_PREVIEW.cmd`，搭配同目錄的 `.ps1`。這兩個檔案供開發預覽，正式網站不載入。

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

正式路徑為 `Crystal-Treasure-Box/`，中文名為水晶寶箱模擬器。首頁入口在光之聖所之後，已啟用並提供 NEW 已讀標籤，納入主站 19 個工具。線上及本地 HTTP 預覽皆使用這一份 runtime；直接以 file:// 開啟不支援模組與素材載入。noindex 不代表存取控制。CI 包含全目錄 JS/MJS 語法、首頁可用入口與素材建置檢查；產品說明集中於該目錄 README。

## HEXA 屬性模擬器

正式路徑為 `hexa-stat/`，頁面、模擬邏輯與專屬樣式獨立維護，主站不再保留重複的 HEXA 畫面。基礎機率與費用由 `assets/js/hexa-rules.js` 共用，活動加成留在獨立頁。`verify-hexa-standalone.cjs` 驗證拆分與功能，`verify-pray-event.cjs` 驗證光之聖所活動機率與通訊。
