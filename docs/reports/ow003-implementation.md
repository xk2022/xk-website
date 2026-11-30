# OW-003｜三套首頁精選案例調整與驗收

2026-11-30 Asia/Taipei。基準 `main@ea3963a46ddbcb343dbe55323da97bff1386321b`（OW-002 PR #54 已核准合併）。Showcase 的現行 catalog blob `24381beac967472a2310383849ad18ca8478385b` 有 XK SHOP 公開 in-development 摘要，但 screenshot / publishedDemoRef 為 null，M1–M3 未核准 Demo；官網 OW-005 的已核准案例資料仍空，故不新增其卡片或假連結。

## 本輪變更與相容

- 三套首頁共享 `getHomeFeaturedCases()` 及 JSON 文案。原已核准精選順序三月手工湯包、宏家燕窩、宏能興業不變；額外候選只取 OW-005 驗證後有排名、公開核准連結、代表圖及 approved-demo/released 狀態的非重複資料，總數上限六。未達四件不為配額補假項目；目前三件，物流、Little Me、Rotaract、XK SHOP 待新核准資料。
- 卡片顯示原代表圖、產業、標題、短摘要、展示性質與限制，移除首頁重複功能列表；保留原詳情及 Demo 外連。Portfolio 原來的商業需求與展示價值明細維持不變。
- Modern 網格、Heritage 編輯式、Luxury 大圖編排各自維持；首頁精選區兩個明確 CTA「查看全部精選案例」→ 同套 Portfolio #website-cases、「探索 Showcase」→ 核准 Hub 根。共享 Hero 連結文字同步「查看精選案例」，Hero 其餘、服務、方案、詢價保持。原 semantic anchors、50 公開路由、SEO、資產、Footer、Gateway、表單、價格、DNS 不變。
- 原圖與資源不變，未新增任何圖片、依賴、runtime 取資料或動畫；CI 沿用 OW-002 PR-only 瀏覽器驗收，擴至 30 組（Home 15 + Portfolio 回歸 15）；採同一產物而非重新部署。導航與圖片解碼時間僅為實際診斷樣本，無 before baseline 或 Lighthouse 門檻，不能稱效能提升或完整 CWV。

## 驗收矩陣

| ID | 驗收 | 實際結果 |
| --- | --- | --- |
| OW003-01 | 三套案例順序、共享身份、原畫面、短摘要與狀態、無未核准卡 | PASS：unit 與 Pages export 對照 |
| OW003-02 | 首頁精選 CTA、同套 Portfolio hash、Hub root 及原外連、詢價保護 | PASS：靜態 HTTP 與 artifact scoped assertions |
| OW003-03 | 全站原路由、語意 anchor、SEO、資源、404、原 Portfolio 規則 | PASS：4,017 HTTP checks，0 FAIL／0 N/A；兩種正式建置 |
| OW003-04 | 品質 | PASS：locked install、typegen、TypeScript、Lint、469 unit，實際 Exit 0 |
| OW003-05 | Chrome 五寬、鍵盤、axe、圖片與效能樣本、實際首頁 CTA | PENDING：PR CI 30 組（15 首頁及 15 Portfolio 回歸），結果以精確 head CI、log、artifact 記錄在同 PR；本機缺 Chromium 仍不冒稱通過 |

全部本機長命令經 runner 取得真實退出回執；原資料允許／限制不改。PR CI、合併、main deployment 分開記錄，OW-003 未取得合併／部署授權。回復可 revert PR，既有 Portfolio、來源資料、網域及原公開路徑不受影響。

## 2026-11-30 遠端補記（追加）

PR #55 head `2d89cc655c2669aa7d7058a2c96dd13c77338d30`，[CI run 46340948788](https://github.com/xk2022/xk-website/actions/runs/46340948788) 全過。實際 Chromium 30/30 PASS（首頁 15、Portfolio 15），axe 預設／展開共 60 次、零 violations；24 rows 有 color-contrast incomplete，保留人工待判讀。首頁 DCL 26.9–40.9 ms、load 104.9–128.7 ms、3–4 img resources、解碼 5–69 ms，僅為診斷而非基準。證據 [artifact 15341852549](https://github.com/xk2022/xk-website/actions/runs/46340948788/artifacts/15341852549) 包含 12 張截圖及 results.json，SHA256 `93c13461017fc39736e14820fdfd453da5243813802e88f71bdb1ae70603af78`。使用者指示執行上一輪明確建議的下一步，PR 已合併為 `72c2f8d6581c1932530a940c2e991cecd2ac8d34`；初始 pending 與未授權敘述為原時點，不改寫歷史。
