# 水晶寶箱模擬器：開發預覽版

英文統一名稱：**Crystal Treasure Box**；正式路徑：`/GMSM-calculator/sim-crystal-treasure-box/`。

本目錄由開發分支完成驗收，正式網址為 `https://remus1224.github.io/GMSM-calculator/sim-crystal-treasure-box/`。首頁在光之聖所後方提供入口及 NEW 已讀標籤。請由網站根目錄啟動靜態 HTTP 伺服器，再開啟 `/sim-crystal-treasure-box/`。直接使用 file:// 無法執行模組與素材載入。

## 目前功能與驗收

以 R21 B 的完整流程為基準，P3/P7/P32/P8 使用原貼圖與 Canvas2D，Lucky 使用 compact 烘焙圖集，不需要 Unity WASM/data。Canvas2D 是來源參數的近似實作；P3 中心光已依玩家確認關閉。

保留單抽、Normal 10+1、Fever、Lucky 接回同輪動畫、發卡、翻卡、Flip All、確認與音效。下方提供抽取與物品分類統計、靜音、完整重設。統計與靜音設定只存於本頁記憶體；重新整理歸零，素材 HTTP 快取不會一併清除。舊版 crystalchest.player.v1 紀錄會移除。

玩家已完成 iPhone 16 Pro Max 多輪目視測試，最後回報無明顯問題、溫度維持溫溫且未飆高。這不代表已證明所有裝置都能持續滿幀。診斷曾有較長畫面回呼間隔，其中部分與捲動離開模擬器相符；未重現的 Script error 不列為已修復。

清理版桌面自動檢查涵蓋單抽、10+1、真正 Lucky 與 Fever 接續、靜音、刷新歸零、抽取中重設、手機尺寸與全螢幕退回；逐筆檢查 Normal/Fever 共 268 筆卡片素材，無缺檔回應。第一、二輪清理版均已由玩家在手機確認沒有缺圖或特效異常。

## 素材與維護限制

`runtime/src/static-atlas-manifest.mjs` 將 125 個原始 PNG 路徑對應到五張無損圖集、91 個去重裁片。素材必須經既有 resource-loader 載入；不能把這些已移除的原始路徑直接指定給瀏覽器。125 張裁片與保留原圖逐像素相同。來源 SHA 與原始身分證據維持在契約中，不因移除來源副本而改寫。

本輪移除 277 個未使用檔案：125 張已由圖集取代的原圖、138 張僅供工程比較的 04 動畫影格、兩張舊 Lucky 完整圖集、12 個未引用舊模組。保留實際播放器使用的 22 張 03 影格。入口固定 player / compact Lucky，已不支援被移除素材的工程後端。

JSON 中某些歷史來源路徑是證據資料，並非現行下載需求。不可僅依 diagnostic、fixture 等名稱刪檔；部分同名資產、來源契約與 SHA 驗證仍供正式流程使用。字型為既有 WOFF2 子集；來源字型 SHA 與 runtime SHA 分開保留。`runtime/** -text` 用來保護位元組與雜湊。

素材快取由實際 HTTP 主機決定；區域網路已驗證重複使用快取，尚未實測 GitHub Pages／各電信商條件。檔案數量減少不等於每次進站下載量等比例下降，也不代表動畫效能同比改善。

## 診斷與文件

在網址加上 `?phoneDiag=1` 啟用手機診斷並下載 JSON，預設關閉。勿將個別手機紀錄提交至產品目錄。本 README 是本目錄唯一維護交接文件，測試工具、歷史證據與清理清單另存研究工作區。

本機完整來源備份：`work/crystalchest_atlas_candidate_20261124/site/crystalchest/`；清理證據：`exports/CrystalChest_Cleanup_20261125/`。以上路徑相對於研究工作區，不是網站依賴。原基準及 Git 歷史保留，不進行歷史重寫。

本工具為非官方社群模擬器，與 NEXON／MapleStory M 無隸屬關係；抽取結果不代表遊戲伺服器結果，也不消耗遊戲道具。

## 現行減量版與驗收狀態

打包候選版目前為 194 個檔案、約 42.53 MiB。相較初始 475 個檔案，累計移除 289 個檔案；20 張未綁定位元組 SHA 的 PNG 經無損重編碼，Pillow 與瀏覽器解碼 RGBA 都與原檔相同。有 SHA 綁定的素材保留原檔。

保留現行 p28p4r2 Fever 契約，移除兩份舊版契約與五份未引用工程資料。ASSET_MANIFEST.json 仍供商店使用，不能刪除。另移除四張未引用的介面比對圖與已關閉的 P3 中心光貼圖；Fever 的 16 張影格由程式動態組成路徑載入，全部保留。

沒有減少動畫影格、修改解析度或降低影片畫質。第一、二輪已通過玩家手機驗收；第三輪僅移除未引用素材，功能與 268 筆卡片素材自動檢查報告存於研究工作區 exports/CrystalChest_Cleanup3_20261125。依網站既有 PR／CI／main 流程發布。

進一步合併圖集、改寫場景資料結構或精簡工程程式，均涉及執行路徑改動，應另作候選版與回歸驗證，不當作可直接刪除的檔案處理。

公開靜態網址沒有存取控制；noindex 只要求搜尋引擎不要收錄。原始來源契約的 CrystalChest schema 與歷史 localStorage 清理鍵保留，避免破壞相容性與驗證。發布已獲維護者授權；實際部署狀態以 GitHub Pages 為準。

## 首次使用與影片快取

本版已獲維護者授權依 PR／CI／Pages 流程部署，實際上線狀態以 GitHub Pages 為準。保留 Lucky 提早準備，三支原始 MP4（約 8 MiB）納入首次素材準備；全部就緒前不可抽取。每片以原契約 SHA-256 驗證，確認完整後才供播放，沒有降低畫質或改動抽樣、音畫與跳過流程。

HTTPS 可使用具名稱範圍的 Cache API，鍵包含原檔 SHA。重新開啟時驗證快取並建立當頁 Blob URL；播放不再向遠端 MP4 取片。版本改動或損壞只重抓對應檔案。沒有新增 Service Worker，不攔截其他網站或工具，不刪全站快取；統計重新整理歸零與素材保存分開。當頁離開時釋放 Blob，bfcache 暫存頁面保留。

HTTP 區網或拒絕儲存時，降級為當頁記憶體 Blob；同頁可重播，但不宣稱跨次保存。瀏覽器可清除儲存，私密模式結束通常不保留資料。跨次 iPhone 快取仍需正式 HTTPS 的一般瀏覽模式驗證。

移除每次啟動影片即顯示的提示，正常解碼不出字；等待超過 1.2 秒才提示可跳過，錯誤直接提示。診斷保留首次與最近影片、原始素材名稱、緩衝事件，以及快取來源、下載次數、命中、修復與容量。

桌面測試通過：首次下載三片、當頁離線 Blob 播放、重整三片命中且零下載、關閉重啟測試瀏覽器仍命中、損壞快取僅重抓一片、儲存拒絕降級、影片缺失阻擋啟動與重新載入恢復。全操作與 268 筆卡片素材檢查通過。安全來源測試以獨立 Edge 測試設定進行，不等於 iPhone HTTPS 實測。首次總下載多約 8 MiB，等待時間需實機確認。

## 首次載入打包候選版

打包版已獲維護者授權按 PR／CI／Pages 流程發布，實際部署狀態以 GitHub Pages 為準。播放器入口由 esbuild 0.28.2 生成 `runtime/src/player-<hash>.bundle.mjs` 並 modulepreload；原始模組保留，與商店共用原 resource-loader，資產、來源 SHA、影片快取與抽樣邏輯不變。保持 bundle 與原模組同在 src，維持 import.meta.url 資產相對路徑。

桌面 Edge 20Mbps／150ms 模擬限速、全新 context 各兩次：JS 請求 42→13，JS 傳輸約 252→228 KiB；全素材完成約 14.7→14.3 秒。這是小幅收益，不能套用成 iPhone 的 35 秒會縮短至 14 秒。兩頁並行圖集沒有穩定額外收益，已撤回。未降低圖片、影片畫質或改變穩態動畫。

建置工具不在瀏覽器執行。修改來源後執行：

```sh
npm install --prefix sim-crystal-treasure-box/tools --ignore-scripts --no-audit --no-fund
node sim-crystal-treasure-box/tools/build-player.cjs
node sim-crystal-treasure-box/tools/verify-build.cjs
```

生成入口以內容雜湊命名；建置會移除本 src 目錄過期的生成檔。CI 比對生成檔及所有打包來源雜湊，漏建置就失敗。原始碼與生成檔都保存於倉庫，因此增加約 0.52 MiB 的維護／部署容量，但瀏覽器不會同時下載原始 app 模組樹。測試與比較報告留在研究工作區 exports/CrystalTreasureBox_StartupBundle_20261125。

手機區網打包版測試完成 134 抽，包含兩次 Fever 10+1，統計一致、無錯誤與缺圖。正式 HTTPS 的首次載入收益與快取需另外驗證，不能由區網時間推定。

## 設定、入口與 Analytics 發布（2026-11-25）

模擬器 runtime 與打包檔保持封版。本地設定沿用 glass／standalone-tools 共通按鈕，移除四段重複說明，兩組統計同時顯示，單行小卡片，移除三個購買次數欄位，並採用玩家指定的短名稱。頂部接入 tool-shell 提醒的共通配色及文字寬度計算，手機兩行無標點。

首頁已開啟入口並沿用 NEW 已讀機制，布告欄日期 2026-11-25，內容僅「新增水晶寶箱模擬器」。設定與手機操作已由維護者目視驗收，並授權依 PR／CI／Pages 流程發布；實際部署狀態以 GitHub Pages 為準。

Analytics 僅由外層共通 loader 載入一次；追蹤開啟、首次實際抽取、載入品質與設定分類數量。分類數量只送增量，回商店空閒後合併傳送；本地／區網不送事件。詳見 `../docs/analytics/GA4-TOOL-TRACKING.md`。本次 runtime／bundle 雜湊未變，玩家已回報手機無卡頓。
