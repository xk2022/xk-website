# Modern Services｜九區塊服務優化

基準：2026-12-03，main `2094d1fcf15f1578dc5cf8d645d84697591ab351`（PR #61）。依 Owner 圖片指示，Modern Services 保持現有 /services/ URL，Website 為主要商業服務；保留五大共用服務分類、原三個建置方案、價格指南、詢價與案例連結。

| 順序 | 內容 |
| --- | --- |
| 01 | Hero：SERVICES 品牌定位、五分類快速導覽、試算與聯絡 |
| 02 | Website Design & Development：主力服務、企業／品牌／一頁式／客製網站；建置方案與價格指南整合在此區塊 |
| 03 | Java Enterprise Development：企業營運與可維護後端 |
| 04 | System Integration & Database：API、資料與系統串接 |
| 05 | AI & Automation：重複工作、資訊處理與流程整合 |
| 06 | Cloud & Infrastructure：部署、交付與維護 |
| 07 | Our Process：原五個合作步驟 |
| 08 | Why XK：工程導向、跨技術整合、清楚交付，以及原服務組合示例 |
| 09 | CTA：聯絡 XK、試算方案及既有入口 |

五個服務區塊新增問題／商業價值，不新增未證實的價格、客戶、成效或交付承諾。保留全部十二個既有語意 anchor（含 main-content），Web 區塊內保留三方案及 pricing-guide。沿用 Modern 的共享元件、字體及色彩；不更改 Heritage/Luxury 版型，Services 共用 SEO title / description 同步更新，原 canonical／robots noindex 與法律保護不變。不改 Showcase、DNS、依賴或部署政策；不是 OW-007。

## 本機驗收

| ID | 結果 |
| --- | --- |
| SRV-01 | locked npm ci exit 0 |
| SRV-02 | next typegen、TypeScript、Lint、478 unit、一般 build、Pages build、artifact validation exit 0 |
| SRV-03 | Pages 實際 HTTP smoke 4398 PASS、0 FAIL、0 N/A |
| SRV-04 | Chromium 五寬 320/375/768/1440/1920：九主區塊、12 anchors、3 方案、5 流程步驟，零水平溢出、零 page errors，35 次鍵盤實際導航 |
| SRV-05 | Services 五次 axe 自動掃描零 violations；各有 color-contrast incomplete，未宣稱完整 WCAG 或真人 AT |
| SRV-06 | Modern About 五寬回歸、零 page errors、零 overflow；axe 零 violations、五次 color-contrast incomplete |
| SRV-07 | 三套 Home／Portfolio／Solutions × 五寬 45/45 PASS，90 次 axe 零 violations、50 次 incomplete；外站導航測試使用受控目的地，非公開跨站驗收 |

375/1440 viewport Hero 及 Web 主區塊實際截圖人工檢視，確認排版與品牌一致、主要商業服務清楚。新增 `frontend/scripts/test-modern-services-browser.mjs` 並納入既有 PR Pages 瀏覽器檢查；不修改正式部署條件。

首次獨立 HTTP server 連線拒絕（smoke exit 1：110 PASS/156 FAIL），系統 Chromium 入口缺 binary（browser exit 1）。改同 shell 啟動 Pages 靜態 HTTP 服務、使用既有 /tmp/chromium 實際瀏覽器，完整 SRV-03～05 重驗 exit 0。第三輪 Services 與 About 測試完成，Portfolio suite 因缺少預設 Playwright binary 而 exit 1，保留該失敗；另用實際瀏覽器環境變數重驗 Portfolio suite exit 0。退出證據留在 /tmp/xk-services-check（install、quality、smoke、browser、retry、final-browser、regression）。未測一般 production server 瀏覽器、正式效能、真人 AT、公開部署。

待 PR exact-head CI 與 Owner 審閱；未授權自動合併或部署。
