# OW-005｜共用案例資料契約實作與驗收

2026-11-30（Asia/Taipei）。基準：官網 main `3a54406be1f59954457ac75f4ffb76abbfe93d6f`（OW-001 [PR #52](https://github.com/xk2022/xk-website/pull/52) 已核准合併，PR CI 46288441259 success）；Hub [SC-002 PR #55](https://github.com/xk2022/xk-website-showcase/pull/55) 已合併 `453f2c6f3c7fdbb658ae6dc85df150dc2e98e145`。核讀 [正式 v1 資料字典](https://github.com/xk2022/xk-website-showcase/blob/453f2c6f3c7fdbb658ae6dc85df150dc2e98e145/doc/task/sc002-catalog-contract.md) 與 catalog blob `9edb0dc60b1e963b3ad50f7e3d34657fb407e8a1`（entries 空）。原提案另保留為歷史文件。

## 實作

- [featured-cases.json](../../frontend/src/config/content/featured-cases.json) 與 [featured-cases.schema.json](../../frontend/src/config/content/featured-cases.schema.json)：官網專屬商業摘要、狀態、圖片權利、SolutionId／ServiceId、Hub 參照、已核准連結、驗證時間及首頁排序。
- [showcase-link-contract.json](../../frontend/src/config/content/showcase-link-contract.json) 與 [schema](../../frontend/src/config/content/showcase-link-contract.schema.json)：最小固定核准對照，pin 正式 SC-002 merge。Hub catalog 尚空，因此官網兩份資料亦為空；不把候選、自製提案或既有 Demo 直接升級為核准案例。既有 portfolio、website-showcases、導航及所有頁面仍完整使用原資料。
- [featured-cases.ts](../../frontend/src/lib/design-collection/featured-cases.ts) 在建置時檢查未知／缺漏欄位、ID、排序、關聯、公開狀態、日期、圖片、重複 URL、精確核准對照及 canonical HTTPS 路徑。JSON Schema 定義結構；跨檔及狀態檢查由 TypeScript 驗證器執行，不能只依 JSON Schema 判完成。
- [共用唯讀 content adapter](../../frontend/src/lib/design-collection/content.ts) 提供 portfolio.featuredCases；僅選 public，三套共用同一資料，不改既有模板、元件或 DOM。
- 核准對照是人工審核的固定公開子集，不代表遠端即時存取：正式加入資料前須由 Owner 查證來源 catalog/registry、權利、公開狀態、實際 URL 及時間，並記錄批准標識。程式不推斷真實合作或字句的真實性。若 Hub catalog id 與 slug 不同，需另經核准的映射契約，不能推測路徑；現版只接受相同 ID 的詳情或明確登錄 Demo slug。來源撤回請移除 URL／參照並改為適當的非 live 狀態；live 狀態缺核准證據會拒絕建置。

## 本機驗收

| 驗收 | 結果 |
| --- | --- |
| Schema | PASS：兩份 Draft 2020-12 schema 與兩份實際空 JSON 通過本機 validator |
| OW005-01～09a | PASS：12 項獨立合成測試，含空 catalog、draft、planned、有效/無效核准 URL、非法 ID、重複 rank、未知關聯、日期、圖片權利、狀態升級及重複發布入口 |
| OW005-10 | PASS：共享唯讀 DTO、既有精選 ID 不變；實際靜態產物不含合成 fixture 標記 |
| 品質 | PASS：locked install、typegen、最終 TypeScript、Lint、467 項單元測試 |
| Build | PASS：一般 production build、GitHub Pages build 及內建 artifact 驗證 |
| Pages HTTP | PASS：3,551 checks，0 FAIL／0 N/A，涵蓋既有 50 個公開路由、SEO、資產、404 與 scoped navigation |
| 實際畫面／客戶驗收 | N/A：無 UI、資料刊登或功能變更；未宣稱新 UI、真機、AT 或正式交易驗收 |

長指令以 `scripts/run-with-evidence.py` 收集真實退出回執；初次 typecheck/lint/unit 通過後新增 live evidence 與重複 URL 負向檢查，最終重跑 TypeScript、Lint、完整 unit、兩種 build 及 HTTP smoke，皆 Exit 0。合成資料僅在測試檔，不進 production catalog 或 Pages artifact。文件補記不重跑無關網站測試。

## 後續與回復

本卡僅建立資料能力，尚未加入新精選案例或新 SLA/產品宣稱。OW-002/003/004 在核准實際內容與公開對照後使用共用接口，OW-006/007 驗證已發布的新 Hub 路徑。未發布的分類、XK SHOP M1–M3 均不產生 CTA。回復可 revert 此 PR，不需變更原公開路由、SEO、DNS、Hub registry、價格、表單或任何部署設定。PR CI、合併與正式部署分開確認，未經本輪另行授權不合併 OW-005。
