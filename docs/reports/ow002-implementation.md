# OW-002｜三套官網精選案例實作與驗收

2026-11-30（Asia/Taipei）。基準 `main@7a737dafb46c14c048d838ec7bcfc5c2c956249b`，OW-001 #52 與 OW-005 #53 已核准合併。Showcase SC-002 `453f2c6f3c7fdbb658ae6dc85df150dc2e98e145` catalog 原始 entries 為空；本輪再核讀 Hub main 的 catalog 仍為空。未修改 Hub 或核准狀態。

## 實作對照

| 項目 | 原本 | 本輪 |
| --- | --- | --- |
| 導覽與 Hero | 作品展示／Explore Our Work | 精選案例／Selected Case Studies，共用 JSON 文案；同一原 route identity |
| 6 個既有品牌／服務展示 | 作品卡摘要、功能列表 | 商業需求、展示價值、原類型與可用狀態、原核准畫面、限制與既有詳情；每卡同風格了解方案 CTA |
| 5 個 Hub Demo | 開啟展示網站 | 查看 Showcase，保留原根 slug；XK 自家服務推廣仍連 web 子網域，標示開啟服務預覽 |
| 全量展示 | 官網卡片與模板為主要入口 | 新增探索完整 Showcase（根入口、同頁導航），詳細開發歷程後續由 Hub 逐步補齊，不宣稱新詳情已發布 |
| 技術規劃及第三方模板 | 模板／技術規劃預設收合，另列技術明細 | 保持原 4 模板、3 個 PLANNED 規劃及原證據，技術明細亦收合，保留所有 section anchor 與詳情路徑 |

Modern 採原專業卡片與網格，Heritage 採圖文編輯式案例，Luxury 採大圖精品案例；共用標籤及文案但保留獨立視覺排版。原 6 個展示以原有 website-showcases.ts 標示／授權圖片／外連為過渡，不把它們自動升級為正式客戶成果。三套同步讀取 OW-005 已驗證的 portfolio.featuredCases，新增資料經 getPortfolioAdditionalCases 排除既有 ID／外連重複；正式 catalog 空，當前無新增卡片。未發布新分類、XK SHOP 里程碑與客戶細節不生成 CTA。

既有 50 公開路由（包括三套 9 個詳情）、合法 hash、SEO metadata/canonical、資產、404、Gateway、Header 不切風格、Footer 自身目錄不變。只改導覽名稱與 Portfolio 頁呈現；SEO 標題等維持本輪原契約，OW-007 再檢核。首頁精選內容、Solutions 原關聯、價格、聯絡、隱私、DNS 與部署設定不動；原有詳情保留商業及技術規劃證據，不先行刪減供後續 Hub 移交的內容。

## 實際驗收

| ID | 驗收 | 實際結果 |
| --- | --- | --- |
| OW002-01 | 三套共享標籤、案例身份與範圍 | PASS：獨立 fixture、共享內容測試；新增資料空，原首頁精選不變 |
| OW002-02 | 6 案／每套之需求、價值、狀態、圖片、同風格方案、詳情及 Showcase CTA | PASS：Pages artifact 與 HTTP smoke 逐卡檢查；全站僅 Portfolio 有 compact marker 與 Hub 根導流 |
| OW002-03 | 既有 50 路由、anchor、SEO、資源、404、模板來源、PLANNED 限制 | PASS：一般 build、Pages build、獨立 HTTP smoke 3,931 PASS／0 FAIL／0 N/A |
| OW002-04 | 品質 | PASS：locked install、typegen、TypeScript、Lint、468 單元測試，各正式命令 Exit 0 |
| OW002-05 | 桌機／手機渲染、鍵盤、axe | BLOCKED：本機 Chromium wrapper 缺實體 binary；另嘗試 Playwright 1.65.1 browser install，CDN 回應 403，實際 Exit 1。無瀏覽器畫面、鍵盤或 axe 本輪結果；不得由 HTTP 推認通過 |

原始證據透過 runner 保留（/tmp/ow002），包含最終 exit receipts、HTTP JSON；另有瀏覽器安裝失敗。UI 視覺與可及性驗收未完成，PR 保持 Draft 等待補驗，未合併或部署。完整發佈階段與 OW-003/004 進度不可混淆。

回復：revert 此 PR 可完整回到 OW-005 版面及導覽名稱，不需變更任何外站路徑、資料契約、網域或權利狀態。

## 2026-11-30 真實瀏覽器補驗與合併（追加紀錄）

原始本機 403／BLOCKED 保留。PR head `9af1b8ba67d4a06c2f9820f40d89f7472713c823` 添加 PR-only 瀏覽器驗收，外置 Playwright 1.65.1 / axe-core 4.14.1，在 GitHub runner 安裝 Chromium 並測試實際 Pages export。CI [run 46339845280](https://github.com/xk2022/xk-website/actions/runs/46339845280) 全過；Pages job 141589019320 的 15 筆 log 皆 PASS。三套各五寬 320／375／768／1440／1920，原圖解碼、無橫向溢出、原生收合、鍵盤 Enter／Tab／Escape、焦點、無 console error；axe default/expanded 共 30 次、0 violations。Modern 五寬、Heritage/Luxury 320/375 有 color-contrast incomplete（人工判讀未完成，不能宣稱完整 WCAG）。實際 [artifact 15341985792](https://github.com/xk2022/xk-website/actions/runs/46339845280/artifacts/15341985792) 包含六張截圖及 results.json；SHA256 `8cf77343daf0f3d0ece0010a80efe4bf66e210979eb5751dc185807218f46ccf`，七天 retention。使用者核准合併 PR #54，merge `ea3963a46ddbcb343dbe55323da97bff1386321b`，本輪後續執行 OW-003；此處不冒稱人工 AT 或色彩對比已判完。
