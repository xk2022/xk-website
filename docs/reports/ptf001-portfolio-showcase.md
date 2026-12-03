# PTF-001｜Portfolio 與 Showcase 職責分離實作與驗證

日期：2026-12-03 UTC。本文件為提交前本機驗收快照；後續實際 Commit、PR、精確 Head CI 與 artifact 紀錄更新同一 PR。本次只授權 Commit／Push／PR，沒有 Merge 或部署授權。

## 1. 基準與來源

| Repository | 實際查核 main | 用途 |
| --- | --- | --- |
| xk-website | `80afa4dc0815f08b75bcd32db76d9e2ffef65331` | 已合併 SRV-001-FINAL；交付前 fetch 再確認相同 |
| xk-website-showcase | `faecb8c14a362010cddf08a2d787ac1eefe32ecf` | SC-001 路由、SC-002 契約、SC-005 遷移、SC-006 固定返回與公開 registry |
| xplore-kaleidoscope | `d8accb21f8e1be1f6ce88c7c1c5cc6c8a3e06d11` | AGENTS、治理、公司工程、網站 README 與測試／發布規範 |

完整文件路徑／Blob／SHA、公開回應及來源摘要封存於 [證據 manifest](ptf001-artifacts/manifest.json)。來源兩 Repo 唯讀；沒有修改 Showcase、DNS、正式服務定價、套件、lockfile、Next.js 設定、三套 Design Tokens 或法律／SEO 發布政策。

公開來源 GET 58 項：50 個已發布 URL 回應 200、8 個預期不存在路徑回應 404、網路錯誤 0、真實 Exit 0。25 個 manifest slug／source SHA 全部符合 registry。未使用 draft `/clients/*`、不存在的 technical plan 或猜測的 campaign Hub URL。

## 2. 實作與相容決策

- 三套 Header／手機導覽、Footer、About／Services、Gallery、首頁及 Quotation 的 Showcase 入口使用原生新分頁、`noopener noreferrer` 與可及的新分頁提示。手機選單在外站新分頁操作後保留，內部導覽仍依原規則收合。
- Footer 將原精選作品與 Showcase 合併為唯一「作品展示中心｜Showcase」。Modern 保留雙語三欄、核准 Email、五大服務直接連結與法律 gate；另外兩套保留原獨立風格。
- Modern 首頁保留既有三區塊與作品錨點入口；Heritage／Luxury 保留原三筆精簡商業摘要。Solutions 只保留作品名稱、原狀態與精確外站連結，移除重複完整卡片、技術規劃詳情及候選產品展示。
- 保留全部 55 個公開 URL：25 個品牌／服務／合作／試算／入口頁，3 個 Portfolio Gateway，以及 27 個舊詳頁的同源靜態轉址。Gateway 無完整展覽、作品圖片或表單；舊語意錨點保留在根入口。
- 舊子頁以零秒 meta refresh 導向同風格官網 Gateway 與固定白名單 legacy hash，另有原生備援連結。這是靜態相容轉址，**不是 HTTP 301**；不以自動跨域替換或 popup 破壞原站操作。無 JS 時仍可轉入 Gateway 並使用真正 Hub 連結。
- `portfolio-compatibility.ts` 集中精確映射。四個既有品牌 Demo 使用已發布根路徑；千剛門窗使用 `/templates/qiangang-windows/`。三個 technical plan 與 campaign 無同 ID 公開作品，明示導 Hub 總覽，不升級 Planned 狀態。
- 試算所有作品入口及固定作品 QR 導向 Hub；計算、價格、選項儲存與個資保護不變。官方 QR 原 bytes 不變。

本次新分頁要求取代 OW-006 原官網出站同頁規則；Hub 回官網仍使用原四個固定 URL，不傳 query／個資／試算內容，也沒有修改對方 Repo。全站 noindex／nofollow、Modern canonical／各風格 OG 分工、未發布 Sitemap／Privacy 與未知 slug 真 404 保留。

## 3. 版本、環境與重驗界線

分支 `feature/portfolio-showcase-separation`。Node.js `v24.22.1`、npm `11.9.0`、Linux、Playwright `1.65.1`、Chromium `159.0.8154.6`、axe-core `4.14.1`。App 工具及 QA 依賴在 `/tmp`，未加入網站 dependencies。

正式命令由 `scripts/run-with-evidence.py` 觀測真正 OS Exit；runner 0／7／timeout-124 三個預期結果已驗證。Normal 3290 完成後停止，再建立 Pages 3291；沒有同時覆寫 .next。所有本次 server 最後由 Root 正常 SIGTERM 關閉（生命週期回執 Exit 143，不能誤算為網站測試失敗）。

| 版本 | 實際差異及重驗 |
| --- | --- |
| Normal v4 | 完整 91 案例、真跨站 6 案例及當次 core axe 原始資料 |
| Normal v5 | 備援 NextLink 改原生 a，確保 href 與 meta 完全一致；只調整 print padding-block 3→2.5cqw，保留字級／所有文字／QR 尺寸。完整 55 HTTP、33 相容案例、3 PDF 重驗 |
| Normal v6 | Footer note 增 8px 避免焦點外框壓字；Luxury 既有服務標題錯將 copy token 當文字，改為正確插值，仍使用原核准文案。重新 Build、55 HTTP、11 焦點／1024／404／Luxury 補驗及 Services／Footer 五寬 |
| 最終 App v7 | Gallery 新分頁連結的可及名稱加入可見「另開展示中心」，修正 Label in Name；一般 Build v7、Pages Build v2 及最終 Gallery 實操作通過 |
| Pages 測試 mode 修正 | 373 個輸入只有 `test-portfolio-browser.mjs` 改為精確對應 Normal／Pages 已知尾斜線；App bytes 及已建置產物不變。保留前後 SHA、完整舊版及 exact diff；只補 6 個受影響案例，最終 PR CI 另跑完整 91 案例 |

App v7 原 373 輸入指紋為 `4a5f5d496b4ab78d702fbc5228aad88a815a332fcf3b8752d4f729067ae6f2be`；後續測試檔差異有獨立 bridge，不能誤稱所有檔案未變。文件與遠端事件不觸發無關網站重跑。

## 4. 實際驗收結果

| Test ID | 實際命令／操作 | 結果 | 證據與界線 |
| --- | --- | --- | --- |
| PTF-Q-INSTALL | `npm ci --cache /tmp/xk-npm-cache` | PASS／Exit 0 | locked install，package／lockfile 不變 |
| PTF-Q-TYPE | `npx next typegen`、`npx tsc --noEmit` | PASS／Exit 0 | 最終 tsc-final 真回執；Next 最終兩 Build 亦完成 typecheck |
| PTF-Q-LINT | `npm run lint` | PASS／Exit 0 | 最終 lint-final，0 ESLint warning |
| PTF-Q-UNIT | `npm test` | PASS／Exit 0 | 561 tests、561 pass、0 fail／skip／cancel；包含跨站、30 相容路由與正負向守門 |
| PTF-Q-GUARD | JS／Python 獨立合約 mutations | PASS／Exit 0 | JS 97、Python 99；拒未知 URL、錯 hash、重複展示、跨域 canonical、放寬 index、重複 404 frame、錯誤 skip exemption 等 |
| PTF-BUILD | `npm run build`、`npm run build:pages` | PASS／Exit 0 | 最終 Normal v7、Pages v2；未換 compiler／版本／靜態設定 |
| PTF-HTTP-N | `smoke-website.py --base-url http://127.0.0.1:3290` | PASS／Exit 0 | 最終 55 URL，7,193 PASS、0 FAIL、2 justified N/A；兩 private SSR shell 已由真瀏覽器補驗單框架 404 |
| PTF-HTTP-P | 同工具 `--base-url http://127.0.0.1:3291` | PASS／Exit 0 | 55 URL，7,279 PASS、0 FAIL、0 N/A；路由、站內連結／錨點、metadata、所有引用資源、Base Path、robots 與負向 404 |
| PTF-UI-N | 完整 Normal core | PASS／Exit 0 | v2 91/91、三風格 Home／Gateway／Solutions 五寬 320／375／768／1440／1920、136 native popups、82 axe scans |
| PTF-COMPAT-N | 最終 Normal 受影響補驗 | PASS／Exit 0 | 33/33：27 真 meta 轉址、3 無 JS、3 hash 守門；原生備援 href 精確一致 |
| PTF-UI-N-FINAL | Footer 焦點／1024／private 404／Luxury | PASS／Exit 0 | 11/11；三寬 outline 到首 glyph 3px，無溢出／交疊；兩 private 真 404 各只有一個同 document 預期診斷；25 原生 disclosure 操作保留狀態 |
| PTF-UI-P | Pages core 原 85 PASS ＋ mode-only 重測 6 PASS | PASS，原 Exit 1 保留 | 91 個唯一 Test ID 全覆蓋、136 native popups、82 axe scans；不假稱原完整 run Exit 0。精確修正版由 PR CI 完整執行 |
| PTF-SERVICES | 原完整 Services／Footer 腳本，兩模式 | PASS／Exit 0 | 每模式六服務頁 × 五寬 30 layouts、蜂巢／錨點／FAQ／鍵盤／Reduced Motion；Footer 五寬、直接服務／Contact 鍵盤操作與雙語守門 |
| PTF-X-LIVE | 真實 Hub 新分頁／固定回站，兩模式各 6 | PASS／Exit 0 | 12/12，12 native Hub documents 200、opener null／referrer 空、48 固定回站 GET 200、12 真 Enter 回正式官網；父頁 URL／scroll／controls／storage exact-equal |
| PTF-A11Y | core raw incomplete 逐項覆核 | PASS，原 raw 保留 | Normal 190、Pages 188 共 378 個實際 targets，全有身份／computed color／gradient／overlay／hit-test 證據，最低對比 4.97475，無 unresolved |
| PTF-A11Y-SVG | 最終 Pages 原 15 個 Services axe 情境完整補證 | PASS／Exit 0 | 0 violations、277 targets 逐一檢查實際 SVG polygon fill／active 藍底白字，最低對比 6.07869。原 Normal／Pages Service suite 只有 incomplete IDs，不偽稱其舊完整 nodes 已存在 |
| PTF-QR | 真 SVG render → 獨立 ZXing decode | PASS／Exit 0 | 六個尺寸／dpi 正確解碼新 Hub；官方 QR bytes 不變 |
| PTF-QR-A4 | 兩模式各三份真 PDF | PASS／Exit 0 | 每模式 42/42 checks；SHOP 17 相容附加、40／60 字欄位、18 項合計與完整價格說明，三套皆 A4 直式單頁；兩 QR 各 150／300dpi 在唯一首頁實讀成功 |
| PTF-VISUAL | 原生截圖與實際開圖 | PASS（限定證據範圍） | 18 main records 的 9 byte-identical 明確沿用、另 9 真實重看；20 components＋1介紹 viewport 全真實檢視。長頁 content-visibility 未 paint 的空白不當完整可見證據 |
| PTF-GIT-CI | Commit／Push／PR／精確 Head CI | PENDING，提交後更新 PR | 本機快照不虛構 SHA／PR／CI；遠端結果於同一 PR 留實際 run／job／artifact 證據 |
| PTF-DEPLOY | Merge／main CI／部署／公開新版 | N/A | 本次未授權；本機 Pages 或 PR CI 成功不代表部署 |

受控新分頁測試有明確 synthetic 200／503 情境，用於驗證失效外站不破壞原頁，不能冒充真外站 availability。獨立真跨站 Normal／Pages 分別觀測 520／574 筆回應，最終 HTTP／console／runtime／transport 錯誤皆 0。

core 原生瀏覽器診斷仍全部保存：Normal v2 有 28 個 meta 階段 RSC GET 取消及 9 個無 JS 腳本 CSP 阻擋；Normal v5 scoped 有 16＋9；Pages v1 有 18 RSC GET、47 HEAD meta 階段取消與 9 個無 JS CSP，mode-only 補測無事件。未將取消改寫為 HTTP 200，也**不宣稱整個 core suite 零 requestfailed**。最終引用資源的 HTTP 守門與真正跨站零錯誤是分開的實測。

## 5. 原始失敗、原因及修正

| 原始紀錄 | 原因／處理 | 實際後續 |
| --- | --- | --- |
| typegen v1 Exit 1 | `npm --prefix ... exec` 沒有把 Next 工作目錄切至 frontend | 由 frontend 執行原 `npx next typegen`，Exit 0 |
| Normal build v1–v3 Exit 1 | sandbox 禁止 CSS worker bind，錯誤被 Turbopack cache 重用；跨 filesystem rename cache 首次 EXDEV 亦保留 | 只移出生成 cache，再於允許本機 worker 的環境執行相同 compiler／命令，v4–v7 Exit 0；沒有改 build flags 掩蓋 |
| 最初 Normal server Exit 1 | 失敗 Build 沒有有效產物，不能啟站／不能當驗收 | 成功 Build 後實際 server／HTTP／browser 驗收完成 |
| Normal HTTP v1 57 FAIL | skip link 誤當 Portfolio promotion；NextLink 改寫尾 slash 使備援與 meta literal 不同 | 唯一合法 main 的 literal skip narrow exception＋備援改原生 a；完整 HTTP v2／v3 全過，負向範圍未放寬 |
| Normal core v1 74 PASS／17 FAIL，Exit 1 | snapshot 早於 Playwright actionability scroll／長頁自然 layout 完成 | 實際 trial click＋500ms 連續 geometry 穩定後 capture，保留 before／after exact state；完整 v2 91/91 |
| 真跨站 Normal v1–v3 Exit 1 | APIRequest 未繼承 proxy；後續 focus 引起 lazy 圖片請求後立即導航 | 明確 client proxy、操作後完整 fresh quiet window＋active0；同標準 v4 6/6、Pages 6/6，未 allowlist GET 取消 |
| Normal PDF v1 每套兩頁、9 FAIL gates、Exit 1 | 最長內容約 297.38mm，高於 A4，QR Footer 落第二頁；DOM 沒溢出仍不能視為單頁 | 只縮垂直列印留白，字級／全部內容不變；相同工具／options 重驗，原 9 gates 全過。v1 48 checks 含多出三張第二頁的 6 項尺寸／bounds，成功版自然為 42，不是刪測試 |
| Normal axe review v1 178 PASS／12 BLOCKED，Exit 2 | axe 原 HTML 會縮短長 anchor，不能直接比 full outerHTML | 用相同 axe 原生 serializer 精確匹配 12 個原 target，限定補測全過；v1 不回寫 |
| 原 Footer focus 實圖／座標 | outline 進入說明文字 glyph 約 5px | note margin 8px；最終三寬 glyph gap 3px，保留兩張原失敗實圖 |
| Pages core v1 85 PASS／6 FAIL，Exit 1 | 測試錯把 Normal 的兩個 href 尾 slash 與 Contact selector 用在 Pages | 僅依已知 mode 精確修正；6/6 同原斷言重測。保留 old script／SHA／exact diff 及 91-ID coverage；PR CI 完整重跑 |

所有 FAIL／BLOCKED、退出回執與重測都有獨立路徑。腳本生成／wrapper 診斷與 website assertions 分開；沒有把 missing exit、未完成 suite 或原錯誤改成 PASS。

## 6. 截圖、檔案與證據保存

[截圖目錄](../screenshots/ptf001/) 保存最終六 Gateway、20 components、補充介紹 viewport，以及原 Footer／雙頁 PDF 的實際失敗證據。九份實體 PDF（原失敗三份＋Normal 成功三份＋Pages 成功三份）與原始文本證據存於 [artifacts](ptf001-artifacts/)。

所有實際新增／修改的程式、測試、設定與文件共 64 個路徑，列於下方；原始證據的數量、壓縮／decoded SHA、PNG／PDF 路徑及 external-retained 邊界以 manifest 為準。未選入 Git 的其他原 PNG 不刪除，保留原路徑、SHA 及完整交付 ZIP；不因縮檔隱藏失敗。長 fullPage 截圖的自然 offscreen paint 限制明確保留，實際內容用正常 scroll 的 component／viewport 補證。

```text
AGENTS.md
README.md
docs/03_engineering/README.md
docs/03_engineering/showcase-return-contract.md
docs/03_engineering/website-smoke.md
docs/98_decisions/implementation-notes.md
docs/reports/README.md
docs/reports/ptf001-portfolio-showcase.md
docs/task/README.md
docs/task/ptf001.md
frontend/public/images/quotation/portfolio-qr.svg
frontend/scripts/build-github-pages.mjs
frontend/scripts/fixtures/design-collection-contract.json
frontend/scripts/fixtures/portfolio-showcase-contract.json
frontend/scripts/modern-footer-contract.mjs
frontend/scripts/portfolio-showcase-contract.mjs
frontend/scripts/smoke-website.py
frontend/scripts/test-cross-site-navigation.mjs
frontend/scripts/test-design-collection-content.mjs
frontend/scripts/test-design-collection-navigation.mjs
frontend/scripts/test-modern-footer-browser.mjs
frontend/scripts/test-modern-footer-contract.mjs
frontend/scripts/test-portfolio-browser.mjs
frontend/src/app/(collection)/design-collection/[style]/portfolio/[slug]/page.tsx
frontend/src/app/(collection)/design-collection/[style]/portfolio/page.tsx
frontend/src/app/(collection)/design-collection/[style]/portfolio/showcases/[slug]/page.tsx
frontend/src/app/(modern)/portfolio/[slug]/page.tsx
frontend/src/app/(modern)/portfolio/page.tsx
frontend/src/app/(modern)/portfolio/showcases/[slug]/page.tsx
frontend/src/components/design-collection/heritage/heritage-content-shared.tsx
frontend/src/components/design-collection/heritage/heritage-frame.tsx
frontend/src/components/design-collection/heritage/heritage-navigation.tsx
frontend/src/components/design-collection/heritage/heritage-pages.tsx
frontend/src/components/design-collection/luxury/luxury-content-shared.tsx
frontend/src/components/design-collection/luxury/luxury-frame.tsx
frontend/src/components/design-collection/luxury/luxury-navigation.tsx
frontend/src/components/design-collection/luxury/luxury-pages.tsx
frontend/src/components/design-collection/shared/design-collection-gallery.tsx
frontend/src/components/layout/mobile-navigation.tsx
frontend/src/components/layout/site-footer.tsx
frontend/src/components/layout/site-header.tsx
frontend/src/components/sections/about/about-modern.tsx
frontend/src/components/sections/home-featured-showcases.tsx
frontend/src/components/sections/home-introduction.tsx
frontend/src/components/sections/portfolio/portfolio-destination.tsx
frontend/src/components/sections/portfolio/portfolio-gateway.tsx
frontend/src/components/sections/portfolio/website-showcase-card.tsx
frontend/src/components/sections/quotation/quotation-estimator.tsx
frontend/src/components/sections/quotation/quotation-summary.tsx
frontend/src/components/sections/quotation/quotation.css
frontend/src/components/sections/services/service-website.tsx
frontend/src/components/sections/solutions/solution-showcase.tsx
frontend/src/config/content/website-copy.json
frontend/src/config/design-navigation.json
frontend/src/config/navigation.ts
frontend/src/config/portfolio-compatibility.ts
frontend/src/config/quotation.ts
frontend/src/config/seo.ts
frontend/src/config/services.ts
frontend/src/config/website-showcases.ts
frontend/src/lib/design-collection/cross-site-navigation.ts
frontend/src/lib/design-collection/navigation-model.ts
frontend/src/lib/design-collection/navigation.ts
frontend/src/lib/quotation/types.ts
```

## 7. 尚未完成事項與發布界線

- 本次遠端 Commit／Push／PR 與完整 CI 依後續實際事件更新同一 PR；這份本機快照不能推論遠端成功。
- 尚未 Merge 或部署，且沒有這項授權；不更改 Pages Source、DNS 或 Custom Domain。
- Showcase 上游 main run `46824198543` 的 build／deploy 成功，但獨立 `M · 售完` locator timeout 使整體 CI FAIL；來源公開路徑與 SC-006 返回有實證。本次不改對方作品或稱其全 CI 成功。
- 舊 DC-007 效能／真人 AT 缺口、原始 FAIL 及法律／索引／正式收件服務核准仍依原任務處理；本次不宣稱 full WCAG、真人讀屏、真機或 field CWV 認證。
- Node 原生 TypeScript 載入既有 typeless-module warning 保留；未為消除提示修改 package type 或升降級 dependencies。

## 8. 回復

回復本次提交即可恢復原 Portfolio UI／導覽／QR 與列印留白，沒有資料 migration、DNS 或外站內容依賴需要同步還原。舊 55 URL 在本次實作中始終保留；是否公開本功能須另依 PR Review 與後續 Merge 授權。
