# OW-004｜解決方案與產品／案例關聯實作與驗收

2026-11-30（Asia/Taipei）。基準 `main@72c2f8d6581c1932530a940c2e991cecd2ac8d34`（OW-003 PR #55 已合併，正式三套首頁 HTTP 200、各有三個 summary marker 及兩個 CTA）。Showcase catalog blob `cef1320e080aab57f6f592054d39ae446c2ab7a7` 核對 XK SHOP public in-development，M1–M3 無核准 Demo；registry blob `689ef8cb6a912f3f12e15af2dcbe4009092f9683` 核對 little-me-shop、logistics、rotaract 既有身份，不把獨立 Demo 視為已核准方案關聯。來源唯讀。

## 實作

| 方案 | 案例與產品方向 | 狀態與連結 |
| --- | --- | --- |
| digital-presence | 三月手工湯包、宏家燕窩、宏能興業 | 3 個既有自製品牌展示；保留原同套案例詳情及既有 Showcase URL |
| enterprise-management | XK SHOP、Little Me、XK Logistics、Rotaract | 4 個規劃候選，未核准關聯，無 CTA |
| system-integration | XK SHOP、XK Logistics | 2 個規劃候選，未聲稱跨系統整合已完成，無 CTA |
| ai-workflow | 無已核准代表案例 | 原 planned 技術展示保留，不宣稱 AI／n8n 已實作 |

共用 [關聯設定](../../frontend/src/config/content/solution-case-relations.json)、[關聯驗證器](../../frontend/src/lib/design-collection/solution-case-relations.ts) 與 [唯讀 DTO](../../frontend/src/lib/design-collection/content.ts)；legacy 身份、標題、摘要、展示性質、原 URL 源自原 website-showcases registry，候選只配置 ID／情境／合法 SolutionId 與 ServiceId，不複製發布或產品階段進度。未來新增 OW-005 對應核准資料且明確關聯時才得顯示核准 CTA，避免同一 ID 重複；新 approved 由 OW-005 先驗證。拒絕未知 solution/service/legacy、無效或重複關聯，不由候選推導 URL。候選本身是展示方向，不宣稱任何正式合作。

三套在各既有 solution article 增設同一內容的「代表案例與產品方向」區塊，分別沿用 Modern 專業卡片、Heritage 編輯式、Luxury 精品風；保留原適用情境、問題、定位、服務、技術規劃、詢價 CTA、Hero、首頁、Portfolio 及所有 semantic anchors。XK SHOP M1–M3 仍只由 Showcase 管理，不在官網維護第二份里程碑或連結；SC-004B 的對應階段另待核准。既有 50 個公開路由、SEO、Footer、Gateway、隱私、價格與部署權限不變。

## 驗收

| ID | 驗收 | 實際結果 |
| --- | --- | --- |
| OW004-01 | 唯一及合法 SolutionId / ServiceId / case ID，候選無連結，核准 case 替換 | PASS：4 個獨立關聯測試＋共用 DTO fixture 驗證 |
| OW004-02 | 每套四組、九列關聯、原案例摘要與外連、候選標示、既有技術規劃、同套詢價 CTA | PASS：實際 Pages artifact／HTTP assertions |
| OW004-03 | 50 公開路由、原版式 semantic anchor、SEO、資產／404、首頁與 Portfolio 回歸 | PASS：4,261 HTTP checks，0 FAIL／0 N/A；normal/Pages builds |
| OW004-04 | 品質 | PASS：locked install、typegen、TypeScript、Lint、474 unit，實際 Exit 0 |
| OW004-05 | 實際三套五寬 Solutions、Home／Portfolio 回歸、鍵盤、axe、focus 及原詢價路徑 | PENDING：PR CI 45 組驗證，證據明列於同 PR；本機無 Chromium，未以靜態結果冒稱真實瀏覽器通過 |

所有本機正式指令經 runner 保留真實 exit receipts（/tmp/ow004）。本卡不改 Hub、不自動合併／部署；PR CI 最終結果及 artifact 識別碼記錄同一 PR。回復以 revert 本卡，不須變更原 URL、案例 registry 或外站。

## 後續核准紀錄

2026-11-30：PR #56 的 CI run 46347616061 成功；45/45 瀏覽器組合、90 次 axe 掃描無 violations，32 項 color-contrast incomplete 保留人工檢查。artifact 15345067244，SHA-256 `725ac80a209bff81a95a2add805a0c046d3a25b17ba28505bc7b2f8a82373358`。依下一步授權已合併，merge commit `5eb21c7e58ce88bbc005b8059e777607774c3e0a`。
