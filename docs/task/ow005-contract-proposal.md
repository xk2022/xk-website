# OW-005｜官網精選案例與 Showcase 連結契約 v1 提案

2026-11-30（Asia/Taipei）。狀態：PROPOSAL_READY / BLOCKED。OW-001 [PR #52](https://github.com/xk2022/xk-website/pull/52) 未合併，尚待 Owner 核准命名、候選與保留方案；Showcase [SC-002 PR #55](https://github.com/xk2022/xk-website-showcase/pull/55) 未合併。以下只供介面審閱，禁止接入 runtime 或發布，並非已驗收的跨站契約。

## 1. 權威與相容性

| 來源 | 責任 | 本案 |
| --- | --- | --- |
| 官網 website-copy.json / design-navigation.json | 共用文案／導覽 | 保留 DC-009；命名核准後 OW-002 調整 |
| website-showcases.ts / portfolio.ts | 現有 6 詳情、4 模板、3 planned 技術規劃及其狀態 | 原 URL、hash、權利、限制不移除；不用新案例覆寫 |
| solution-showcases.ts / solutions.ts / services.ts | 既有 SolutionId、ServiceId 及原計畫關聯 | 保留，新增候選關聯另驗證 |
| lib/design-collection/content.ts | 共享唯讀內容 adapter | 未來在此接入一份精選資料，三套展示元件不混用 CSS |
| Showcase config/catalog.json | 公開敘事、穩定 id/slug、visibility、status、分類 | SC-002 提案初始 entries 為空；不可推測案例已核准 |
| Showcase config/showcases.json | 真正發布 registry、Demo slug、來源 pin、artifact、release gate | 唯一發布真相；官網不複製版本、SHA、digest 或 milestone |

SC-002 預覽 commit `2a9c29ca7ef46815779f9cbab06a06f059b85cdb` 的契約採 schemaVersion=1、draft/public、planned/in-development/approved-demo/released/archived、publishedDemoRef；前兩項未發布及 archived 皆不能帶 Demo（依其契約），public 並非正式客戶驗收，noindex 與 public gate 分離。合併後須重新確認實際 schema、資料字典、測試與發布資訊，不以預覽 SHA 作核准來源。

## 2. 建議官網資料契約（未實作）

建議路徑 frontend/src/config/content/featured-cases.json；採固定版本與建置時驗證，不 fetch runtime，不讀私有 repo。案例穩定 ID 不使用 title、品牌名或 URL 推導。

| 欄位 | 型別與規則 |
| --- | --- |
| schemaVersion | 整數 1；未知版本拒絕 |
| cases | 案例陣列；caseId 唯一 |
| caseId | 小寫 ASCII slug；唯一且不可重用，與 Hub ID 不必相同 |
| title / industry | 非空已核准公開短文字 |
| problemSummary / valueSummary | 官網商業摘要；不得聲稱沒有證據的成果或交易 |
| status | planned / in-development / approved-demo / released / archived；須經審核，且不得高於可信 Hub 證據；不等於已交付客戶 |
| visibility | draft / public；與進度分開；draft 不出現在任何公開 JSON、HTML、sitemap 或 client payload |
| image | null 或 {path, alt, rights}；本機核准素材及權利證據，alt 必填；不自動下載 Hub 圖片 |
| relatedSolutionIds | 既有 SolutionId 唯一陣列，可空 |
| relatedServiceIds | 既有 ServiceId 唯一陣列，可空 |
| showcaseRef | null 或 {catalogId, demoRefs}；catalogId 可為 null（過渡 legacy 路徑），demoRefs 僅核准實際 registry slug、不可重複 |
| approvedPublicUrl | null 或單一經核准的案例詳情 / 既有 Demo URL；必須和固定公開對照一致，不由使用者任意指定 |
| verifiedAt | null 或 ISO 8601 UTC timestamp；URL 有值時必填，記錄實際 HTTP 驗證；非客戶驗收 |
| homepageRank | null 或唯一正整數；經 Owner 核准才選入首頁，僅 public；4～6 件上限策略（不足不補假案例） |

外部對照應為獨立、最小化的固定公開資料版本（建議 showcase-link-contract.json），記錄來源版本及合法公開 ID、核准可見性／狀態、合法現有路徑、查驗時間與核准記錄；不複製 Hub 完整 catalog。若 SC-002 提供正式公開 export，優先採用已核准 export。未有正式 export 採人工審核的最小對照；不可從私有資料生成公開檔。權利證據只存公開可揭露標識，詳細同意證據留受控內部紀錄。

## 3. URL 與發布決策

| 條件 | 行為 |
| --- | --- |
| draft、未核准文案 | 不輸出案例 |
| public planned/in-development/archived | 可列規劃摘要，URL／Demo／未核准圖片應為 null |
| public approved-demo/released ＋已核准來源、可用 URL、時間 | 可顯示已查驗連結及準確展示標籤；不宣稱正式營運或客戶驗收 |
| Hub catalog 尚空、現有 legacy 連結已有核准 | 只維持既有核准連結；新選入仍需新審核，不會自動取得公開資格 |
| Hub 新詳情未實際發布 | 不從 collection/slug 自動拼接 CTA |
| 失效、撤回、狀態不同步 | 下一次核准建置清除失效 CTA，保留合法摘要或獨立核准的總覽；不自動換成其他客戶 Demo |

URL 僅允許 HTTPS、精確 hostname showcase.xplorekaleidoscope.com、無 userinfo、自訂 port、query、fragment，且為固定核准路徑。檢查原始字串避免正規化掩蓋異常編碼、反斜線、控制字元、重複 slash 或 traversal；以 canonical 形式比對 allowlist。候選路由不等同 allowlist。現有 XK 一頁式推廣的 web.xplorekaleidoscope.com、第三方模板 href 維持原相容資料與獨立審核，不塞入此 Hub 契約。

ID 對照以 OW-001 的清冊為候選：honest-diecut → honest；Little Me 一個案例可關聯 little-me-shop + little-me-owner-demo，不推定 M1 已完成；其餘候選不得自動發布。SC-002 空 catalog 不能當成 public case，且 /products/xk-shop/ 與 M1～M3 路徑尚未核准。

## 4. 合成 fixture 與驗收設計（非執行結果）

下列僅作測試資料概念，不接 runtime、不生成實際公開路由、不能視為真實案例。

```json
{
  "schemaVersion": 1,
  "cases": [
    {
      "caseId": "synthetic-plan",
      "title": "合成規劃案例",
      "industry": "測試",
      "problemSummary": "合成需求",
      "valueSummary": "規劃方向",
      "status": "planned",
      "visibility": "draft",
      "image": null,
      "relatedSolutionIds": [],
      "relatedServiceIds": [],
      "showcaseRef": null,
      "approvedPublicUrl": null,
      "verifiedAt": null,
      "homepageRank": null
    }
  ]
}
```

| Test ID | 合成情境 | 預期 |
| --- | --- | --- |
| OW005-01 | 上列 draft 完整 schema | PASS validation，public selector 空 |
| OW005-02 | public planned、null URL/image/ref | 僅核准摘要，不產生 CTA |
| OW005-03 | public approved-demo + 合成核准 registry、時間、path 一致 | 測試環境產生預期 CTA；不發佈合成資料 |
| OW005-04 | duplicate ID / rank / relation / unknown field / schemaVersion | 拒絕 |
| OW005-05 | unknown SolutionId/ServiceId/Hub ID、draft catalog、未核准狀態 | 拒絕或 fail closed |
| OW005-06 | http、不同 hostname、query/hash、userinfo、非核准路徑 | 拒絕 |
| OW005-07 | path traversal、編碼別名、重複 slash、控制字元 | 拒絕 |
| OW005-08 | missing rights/alt、URL 非 null 且時間缺失 | 拒絕 |
| OW005-09 | archived/未核准 Demo、舊 registry 被撤回 | 不輸出 CTA；保持原有合法資料 |
| OW005-10 | 三套 selector、舊 50 路由和 anchors | 公開內容身份一致、風格獨立、原資料不變 |

待核准後才實作 JSON Schema、資料字典、驗證器、正負向測試、共享 adapter；執行 TypeScript、Lint、unit、normal/Pages builds 與 artifact/HTTP 回歸，檢查公開 bundle 無 draft 或個資。網站內容與 UI 由 OW-002/003/004 分別執行。此回合未執行任何程式測試，不標 PASS。

## 5. 開工門檻與回復

Owner 核准 OW-001 並合併 #52；SC-002 #55 合併後確認版本、核准介面與既有來源，逐項驗證。若兩者未完成，僅保存本提案。此回合不改 main、官網資料、程式、Hub registry、DNS、SEO 或部署；文件可獨立 revert。後續若契約不相容，先修訂提案與 fixture，再實作，保留既有官網資料／連結作回復。不得把未上線的階段連結、真實客戶私人資料、報價、訂單、付款或驗收原文提交公開 repo。
