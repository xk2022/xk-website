# P0-03｜Modern 首頁精簡與設計理念

2026-12-03；基準 main `971ff2c9465b8a05c7467cd7c0679ad50f3e7ddf`，P0-02 已合併與公開部署。依使用者確認，Modern 首頁只留下 Header、Hero、核心服務、設計理念、Footer。非 OW-007，其他兩套及獨立內頁不刪除。

## 修改與相容性

- 僅 Modern 首頁 Header sticky 置頂並留出 hash 導覽的 scroll-padding；保留 mobile disclosure、Footer、既有導覽與詢價。
- 主內容三個 Section 依序為 Hero、三類核心服務、設計理念。精選案例、技術能力、Why XK、解決方案、聯絡 CTA 不再各自佔據首頁 Section。
- 設計理念使用萬花筒品牌意象，呈現以人為本、整合思維、持續演進。既有 `#about`／`#brand`／`#why-xk` 保留；`#technologies`、`#solutions`、`#featured-websites` 轉為可見的內頁連結，`#contact` 對應 Hero 現有洽詢區，其他 service hash 不變。無新增外站或 redirect。
- 更新 Modern 專用驗收契約，其他兩套及 Portfolio、Solutions 原檢查不降低。保留 50 路由、SEO 與 index gate，不修改 DNS、Showcase、發布設定。

## 本機驗收（實際 exit 0）

| 項目 | 結果 |
| --- | --- |
| next typegen／TypeScript／ESLint／單元測試 | PASS，478 項單元測試 |
| normal build、Pages build 靜態驗證 | PASS |
| Pages HTTP smoke | 4398 PASS、0 FAIL、0 N/A |
| 三套 × Home、Portfolio、Solutions × 320/375/768/1440/1920 | Chromium 45/45 PASS，0 console/page errors |
| Modern 首頁五寬 | 僅三 Section、三卡、所有舊 hash、內頁連結、Header 在 services/philosophy/footer 捲動時保持頂端、鍵盤 Portfolio 導覽 PASS |
| axe | 90 次掃描 0 violations；49 次其他頁面存在 incomplete，保留人工判讀。Modern 首頁 10 次掃描均 0 incomplete，不宣稱完整 WCAG |
| 1440／375 實際畫面 | 捲至設計理念，Header top=0；人工檢視通過 |

沿用前次鎖定安裝，依賴及 lockfile 不變。原始執行資料位於 `/tmp/xk-modern-home-scope/`，quality log SHA256 `84e7365e00996bc0ea1aaff3d8b3c3a03ab8f745d8167b9d92a1fd67992d62f5`，smoke/browser log SHA256 `063df65948808c8ae01017bcfd7e5ef37e5d4a1d08fd29870357cd29ee3898f7`。最後 browser-only executable option 由獨立 ESLint exit 0 及完整矩陣驗證。

截圖記錄：375 全頁截圖受原有 offscreen content-visibility 影響未完整顯示下方區塊，另以原實頁捲動取得 viewport；獨立工具行程無法連線到第一個本機 server（ERR_CONNECTION_REFUSED），同一行程另啟靜態 server 後兩寬截圖 exit 0。未將該初次錯誤視為應用程式失敗或偽造截圖。

一般 production server 瀏覽器、真人 AT、新正式效能與公開部署未執行。PR CI、merge、main CI、部署待本輪獨立授權；不沿用 PR #59 合併授權。Rollback：未發布則關閉 PR，發布後另行核准 revert。
