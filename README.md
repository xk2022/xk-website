[正式官網：www.xplorekaleidoscope.com](https://www.xplorekaleidoscope.com/)

# XK Website｜XK SYSTEM 官方企業網站

Xplore Kaleidoscope 的自有企業形象官網，介紹網站建置、Java 企業系統、系統整合與 AI 應用服務，讓訪客了解合作方式、瀏覽展示並整理詢價需求。

## 專案資訊

| 項目 | 內容 |
| --- | --- |
| 專案名稱 | XK SYSTEM 官方企業網站 |
| Repository | [xk2022/xk-website](https://github.com/xk2022/xk-website) |
| 網站類型 | Corporate Website（CORP／企業形象官網） |
| 專案狀態 | production；既有正式官網持續維護 |
| 專案性質 | XK 自主規劃及維護的自有官網 |
| 主要使用者 | 有網站、企業系統、整合或 AI 應用需求的訪客與潛在合作對象 |
| 核心用途 | 公司與服務資訊、合作流程、展示瀏覽、需求整理與參考試算 |
| 正式網址／部署 | `https://www.xplorekaleidoscope.com/`；自有 GitHub Actions → GitHub Pages，網域根路徑 |
| 維護狀態 | 持續維護；驗收缺口見下方報告 |
| 最後更新 | 2026-12-30 |

分類及資訊結構依公司 [README 範本](https://github.com/xk2022/xplore-kaleidoscope/blob/76252e621ecb5c508494b49d4cd1eabd340b7e81/06_engineering/website-project-readme-template.md)與[網站分類規範](https://github.com/xk2022/xplore-kaleidoscope/blob/76252e621ecb5c508494b49d4cd1eabd340b7e81/06_engineering/website-repository-naming.md)。保留既有 repo 名稱；網站分類不觸發改名或 DNS 變更。

## 功能與使用界線

| 功能 | 入口／用途 |
| --- | --- |
| 公司與服務資訊 | `/about/`、`/services/`：定位、能力、服務及合作流程 |
| 解決方向 | `/solutions/`：需求情境及相關服務，依實際規劃狀態標示 |
| 作品瀏覽 | [作品展示中心｜Showcase](https://showcase.xplorekaleidoscope.com/)：完整作品與互動展示集中於 Hub；舊 `/portfolio/` 與詳頁保留靜態相容導流 |
| 聯絡需求整理 | `/contact/`：檢查、預覽、複製摘要及開啟 Email 草稿，由訪客自行寄出 |
| 方案參考試算 | `/quotation/`：選項與費用狀態、標準 A4 摘要、固定 QR 及 Email 詢價草稿 |
| Design Collection | `/design-collection/`：Modern、Heritage、Luxury 三種呈現，共用內容與互動核心 |

本版保留 43 個公開 URL：25 個官網內容／入口頁與 18 個三風格 Portfolio 相容路由（3 個精簡導流入口、15 個同站靜態轉址子頁）；實際公開版本以 PR 合併及部署紀錄為準。Design Collection 是官網內的呈現系列，並非不同服務等級或另一個公司。本站的正式 www／Pages 部署與作品集的 XK Showcase Hub 分開管理；不把此 repo 改成中央展示平台，也不填入未確認的展示 slug 或網域。

展示、提案與規劃不等於客戶交付。試算保留參考／待審價格、面議及一次／年度費用差異，不是正式報價、訂單或付款承諾。Contact／Quotation 沒有站內直接收件端點；個人欄位只留目前頁面記憶體，試算 LocalStorage 僅保存選項 ID。詳見[聯絡流程](docs/reports/contact-inquiry-form.md)與[試算規格](docs/task/quotation-estimator-v1.md)。

## Modern Services（SRV-001）

`/services/` 提供可操作的 SVG／CSS 蜂巢導覽，五個 Modern 專用子頁依序為 `/services/web-design/`、`/services/java-development/`、`/services/system-integration/`、`/services/ai-solutions/`、`/services/cloud-infrastructure/`。保留原 Services 錨點與服務方案入口；Heritage／Luxury 不產生這五頁的鏡像。

內容集中於 [ServiceRegistry](frontend/src/config/service-registry.ts)，共用 [ServiceDetailPage](frontend/src/components/sections/services/service-detail-page.tsx) 與 [ServiceHoneycomb](frontend/src/components/sections/services/service-honeycomb.tsx)。核准精選案例清單為空時不顯示案例區塊。原始實測見 [SRV-001](docs/task/srv001.md)／[驗證報告](docs/reports/srv001-modern-services.md)。

[SRV-001-FINAL](docs/task/srv001-final.md) 整合核准的 Modern 雙語三欄 Footer，五服務直接連結上述子頁；僅刊登核准商務 Email，保留法律／索引與跨站保護。Owner 已授權在完整驗收與 CI 通過後合併部署；實際狀態及證據以 [整合報告](docs/reports/srv001-final.md)與 [PR #66](https://github.com/xk2022/xk-website/pull/66) 為準，不能由授權推認已部署。原始失敗與其他 release 缺口不回寫。

## Portfolio 與 Showcase（PTF-001）

完整作品集中於 Showcase Hub；三套 Header、Footer 與各頁作品 CTA 另開分頁，保留原官網操作。Footer 原精選作品與 Showcase 合併為「作品展示中心｜Showcase」。Modern 首頁保留現行三區塊與作品錨點入口，Heritage／Luxury 保留原三筆精簡商業摘要，Solutions 僅保留相關作品入口，不重複完整展覽。

舊 Portfolio 子頁以零秒 meta refresh 轉到同風格官網導流入口，再由訪客開啟已驗證的作品網址；GitHub Pages 的此實作不是 HTTP 301。停用 JavaScript 仍可使用 Hub 連結；沒有精確公開對應的舊計畫導向總覽，不虛構作品完成狀態。見 [規格](docs/task/ptf001.md)、[實作與驗收](docs/reports/ptf001-portfolio-showcase.md)、[跨站契約](docs/03_engineering/showcase-return-contract.md)。本次只交付 PR，沒有授權合併或部署。

## 交付與驗收狀態

正式官網持續運作，與新一輪 release acceptance 分別追蹤。使用者已授權 [PR #45](https://github.com/xk2022/xk-website/pull/45) 合併及部署；實際 merge、main CI、發布版本與公開驗證以 PR／部署紀錄為準。本次資料夾整理也須核對其實際發布版本，不能由授權或本機建置推認已部署。

DC-007／R01 驗收狀態：W-C 綁定 SHA `8d1501362365cb36b49655a661757e92fae28d41` 之獨立重測，量測範圍通過。Pages 三系列中位數為 Modern LCP 1535.132ms、TBT 155.237ms、CLS 0；Heritage LCP 1523.085ms、TBT 113.212ms、CLS 0；Luxury LCP 1512.507ms、TBT 187.588ms、CLS 0。production 三系列中位數為 Modern LCP 1684.937ms、TBT 146.158ms、CLS 0；Heritage LCP 1708.938ms、TBT 159.784ms、CLS 0；Luxury LCP 1711.671ms、TBT 172.813ms、CLS 0。六組中位數皆符合 LCP ≤ 2500ms、TBT ≤ 200ms、CLS ≤ 0.1。AC-WC-1、AC-WC-2、AC-WC-4、AC-WC-5 通過。AC-WC-3 真人讀屏檢查待 2027-01-01 之後由真人完成，尚未結案，DC-007 保持未結案。先前紀錄為 **FAIL／BLOCKED**：三系列 Quotation 的正式 TBT 中位數仍超過 200ms；Pages 有原始 required-image abort／完成狀態未知；Required 真人讀屏紀錄仍缺。改善、限定人工補證、CI 或部署成功都不會自動關閉這些缺口。原 FAIL、incomplete 與重驗界線保留於 [DC-007 報告](docs/reports/dc007-implementation.md)及 [R01 效能與回歸報告](docs/reports/dc007-r01-performance.md)。

SEO 維持 noindex／nofollow、Sitemap 未發布；Privacy 為受控草案。索引、法律、聯絡收件服務及品牌素材遷移各有自己的核准門檻。

XKSYSTEM-WEBSITE 優化（dev 已併入 W-A 與 W-B，尚未上線）：品牌識別依 XK V2 權威資產更新（切片 W-A）；Modern 服務區塊補上活動頁導流入口（切片 W-B）；分支流程依核定模型自 dev 起依序晉升，合併一律標準 --merge 並須創辦人留痕核准。

## 技術與目錄

Next.js 16.4.6 App Router、React 19.3.1、TypeScript、Tailwind CSS 4、shadcn/ui 與 Lucide。前端使用集中式 TypeScript 設定；目前沒有 Backend、資料庫或 CMS。精確依賴以 [frontend/package.json](frontend/package.json) 與 [鎖定檔](frontend/package-lock.json)為準。

```text
xk-website/
├── frontend/                 前端套件、框架設定與建置工作目錄
│   ├── src/                  頁面、元件、內容設定及共用邏輯
│   ├── public/               靜態素材
│   ├── scripts/              前端建置與測試工具
│   ├── package.json
│   └── package-lock.json
├── backend/                  預留，尚無後端實作
├── infrastructure/           預留
├── tests/e2e/                預留跨元件 E2E 目錄
├── scripts/                  跨目錄驗收與證據工具
├── docs/                     規格、工程指南、報告及歷史證據
├── .github/workflows/        品質檢查與正式 Pages 工作流程
├── AGENTS.md
└── README.md
```

前端來源、資產與套件統一放在 `frontend/`；未啟用目錄以 README／`.gitkeep` 保留，不表示已建置相應系統。歷史 raw 證據維持原 bytes，移動後的定位與驗證依本輪路徑映射，不改寫舊測試結果。

## 本機開發與驗證

使用 Node.js 24.x 與 npm；HTTP smoke／證據工具另需 Python 3。從 repo 根目錄開始，以下指令在同一個 shell 執行：

```sh
cd frontend
npm ci
npm run dev
```

開啟 <http://localhost:3000>。一般開發不需要後端；Privacy 的受控預覽旗標不可用於公開部署。

品質與一般正式建置也在 `frontend/` 執行：

```sh
npx next typegen
npm run typecheck
npm run lint
npm test
npm run build
```

`npm run start` 提供一般 Next.js production 模式。停止該服務後再執行 Pages 建置，兩種模式共用 `frontend/.next/`：

```sh
npm run build:pages
python3 -m http.server 3281 --bind 127.0.0.1 --directory out
```

Pages 產物位於 `frontend/out/`，本機靜態預覽為 <http://127.0.0.1:3281/>。正式效能量測須遵循固定 profile 與 server 契約，不能用此簡易預覽替代。定向測試入口為 `npm run test:quotation`、`npm run test:design-collection`、`npm run test:fonts`；HTTP smoke 使用 `npm run test:smoke -- --base-url <實際網址>`。所有測試結果須綁定實際版本，詳見工程指南。

## 部署、維護與文件

正式 www 由本 repo 的 [GitHub Actions](.github/workflows/ci.yml) 部署到 GitHub Pages，保留空 basePath／assetPrefix；一般 Next.js build 相容路徑也保留。Vercel 尚無本 repo 的正式環境驗收紀錄。公開 URL、深層 reload、資產及主要操作要對實際部署版本另驗；授權合併、CI、部署及 DC-007 acceptance 是不同事實。

| 文件入口 | 用途 |
| --- | --- |
| [文件總索引](docs/README.md) | 現行分類與完整文件入口 |
| [AGENTS](AGENTS.md)／[協作流程](docs/03_engineering/subagent-workflow.md) | 權責、來源、分支與驗收規則 |
| [任務索引](docs/task/README.md)／[Roadmap](docs/task/ROADMAP.md) | 規格、進度與當前工作 |
| [工程索引](docs/03_engineering/README.md)／[Smoke](docs/03_engineering/website-smoke.md) | 程式、驗收及工具使用 |
| [Design Collection 維護](docs/03_engineering/design-collection-maintenance.md) | 共用內容、路由、切換、print 與 rollback |
| [效能量測](docs/03_engineering/performance-measurement.md)／[字型維護](frontend/src/app/fonts/README.md) | 固定量測及字型來源／重生契約 |
| [網域部署](docs/04_deployment/custom-domain-deployment.md)／[發布準備](docs/04_deployment/publication-readiness.md) | 正式網址與尚需核准的公開事項 |
| [DC-007](docs/reports/dc007-implementation.md)／[R01](docs/reports/dc007-r01-performance.md) | Known Issues、實際結果與原始證據界線 |

品牌、自有內容與第三方素材各依權利及來源使用；公開 repo 不等於授權轉用全部內容。字型 OFL 與模板署名保留，其他授權範圍由權利人確認。
