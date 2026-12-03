# SRV-001｜Modern Services 實作與驗證

日期：2026-12-03。規格：[srv001.md](../task/srv001.md)。分支 `feature/modern-services-honeycomb`，基底 `bc05cce8d4a5aa35c66cd66ebf1a408002846242`。本次交付 PR，沒有合併或部署授權。

## 查核與來源

Footer PR #64 已合併且 run 47065849460 部署成功；之後 main `bc05cce` 的 run 47068682073 為 ESLint FAIL、Pages／Deploy skipped。保留最新 Footer 排版，移除未使用的案例目錄變數，服務入口改為 Registry 的新頁面；不恢復已被 main 移除的案例目錄。

公司 main `d8accb21f8e1be1f6ce88c7c1c5cc6c8a3e06d11` 的 AGENTS、README、現行服務／品牌／工程／官網與案例文件以唯讀方式查核。主要來源 Commit／Blob／章節在 [ServiceRegistry](../../frontend/src/config/service-registry.ts)；使用官網現有能力而不把 TODO 版本、規劃產品或展示宣稱為交付成果。

公司 R01–R06 與官網五類對照仍待確認。核准精選案例清單為空，新五頁整段隱藏案例。現有業務能力與技術名稱沿用；FAQ 不承諾統一工期、固定費用、SLA 或未驗證的收件服務。

## 實作與架構

五頁由 `[slug]/page.tsx` 的五組靜態參數、單一 ServiceDetailPage 與 ServiceRegistry 產生；同一 ServiceHoneycomb 用於總覽及詳頁導覽。SVG/CSS 共邊蜂巢採桌面五格錯位與手機兩欄，原生連結／FAQ、目前狀態、可見 Focus 與 Reduced Motion；局部 CSS 不改其他風格。

Modern-only 五頁與既有 Design Collection 共用清冊分開：50＋5＝55 個公開 URL，Metadata 追加在其他風格映射之外。Modern Footer 精確七個主頁＋五個服務子頁＋入口，其他風格各維持原目錄。舊 Services 片段、plans／pricing、process／combinations 相容。

## 驗收矩陣

以下初始 PENDING 僅表示尚未完成；後續按真結果填寫，不能推定 PASS。原始命令／log／OS 退出碼在外部暫存路徑 `/tmp/xk-srv001-20261203/`，交付前封存必要資料。

| Test ID | 命令／程序與環境 | Expected | Actual／Exit／Evidence |
| --- | --- | --- | --- |
| SRV-QUALITY | frontend locked install、typegen、tsc、lint、unit、Normal／Pages build | 真 Exit 0，無套件變更 | install／typegen／TypeScript／lint／484 unit／Normal build 真 Exit 0；CSS 修正後 v2 的 typegen／TypeScript／lint／484 unit／Normal build 再完成，Pages v3 真 Exit 0；quality-v3 全部通過 |
| SRV-HTTP | 各模式全 55 路由、links／anchors、SEO／資源／真 404 | 無失效站內連結、保護政策不變 | Normal 5212 PASS＋2 有理由 N/A，真 Exit 0；Pages v3 5234 PASS，真 Exit 0；http-normal-v3／http-pages-v3.json |
| SRV-LAYOUT | 每模式新六頁 × 五寬、舊代表頁回歸 | 無溢出，蜂巢與文字可操作 | Normal／Pages 各 46 layouts 完成：30 新頁＋12 Modern 舊頁＋4 Heritage／Luxury Services；五寬無溢出，桌面共邊與手機文字皆通過 |
| SRV-INTERACTION | 蜂巢鍵盤／連結／current／Focus／Active、FAQ、Reduced Motion | 行為與狀態正確 | 每模式 80 次真互連、10 次 FAQ 鍵盤、6 頁 Reduced Motion 及舊五錨點完成；Normal 104 個 assertions PASS、原 Exit 2；Pages 104 PASS＋1 strict network FAIL、原 Exit 1，詳下節 |
| SRV-AXE | 新頁及實際展開狀態，WCAG 2／2.1 A／AA | 無 violation，incomplete 逐列記錄 | 每模式 20 scans、0 violations／422 incomplete；407 個自然 paint／hit-test／對比補證＋15 個選單遮擋的 Escape／Tab 限定覆核完成。原 incomplete 不清除，不宣稱完整 WCAG 通過 |
| SRV-EVIDENCE | 桌面／手機真圖、人工檢視、原始測試與真退出 | 完整且對應來源版本 | Pages 指定 15 張全部實際擷取／逐張檢視；另有 Normal 焦點／對比補證圖。工具／log／真退出碼及來源清冊一併封存 |
| SRV-DELIVERY | Diff／秘密／產物／Markdown、Commit／Push／PR／CI | 精確 head CI 成功，不合併／部署 | 本機 Diff／保護範圍檢查及 7 份 Markdown／285 相對檔案連結檢查 PASS；初階段 222 筆加 CI 定向修正 30 筆，共 252 筆；原 row／payload、raw／encoded SHA 與安全掃描均通過。已 Commit／Push／建立 Draft PR；最終 head CI 在同 PR 記錄，不預填成功 |

## 原始門檻與限定覆核

環境：Linux、Node.js 24.22.1、npm 11.9.0、Chromium 156.0.8078.79、Playwright 1.65.1、axe-core 4.14.1；實際命令／UTC 時間／OS 退出碼／tool SHA 各見封存回執。

- Normal 正式程序 `104／104` assertions 通過，但 axe 產生 incomplete，原總狀態 `MANUAL_PENDING`／Exit 2；不改寫為原程序 Exit 0。Pages 正式程序 `104 PASS＋1 network gate FAIL`／Exit 1。兩模式 Console、Runtime、HTTP 4xx／5xx 均為 0。
- 各 422 個 incomplete 為 335 個 SVG imgNode、72 個原 Footer 離屏等比背景、15 個手機選單暫時遮擋。407 個目標以自然捲動、穩定 layout、中心 hit-test 與實際 SVG fill／背景補證，對比最低 4.9747；焦點 current／noncurrent 白藍虛線對比 6.0787。另 15 個被 Header 選單暫時覆蓋的目標逐一驗證 Escape 關閉／焦點回 trigger／Tab 離開選單與原位顯露。原始 stable-paint 工具 Exit 1、初次捲動限制及所有 incomplete 保留；限定覆核不冒稱真人讀屏或全 WCAG 認證。
- Normal 51 個具精確 RSC／prefetch headers 的 GET 取消，與已記錄導航關聯並分列，raw 全留。Pages 1516 個原取消中 18 個同類；另 1493 個 HEAD 與 5 個 script GET 原判未分類，故原 strict gate FAIL 保留。
- 定向診斷確認 Next 16.4.6 的 static-export segment-cache 先發 HEAD 以解析 redirect。65 個 fresh HEAD 同時有 native fetch resolve 200 與 CDP responseReceived 200 → loadingFailed/canceled，顯示瀏覽器傳輸事件與實際 fetch 結果不同；不能倒填 1493 個原請求的完成狀態。五個原取消 script 的 fresh GET 均 200、完整 bytes／SHA 與匯出檔一致；三個精確導覽邊界自然 settle 重驗沒有非 HEAD 失敗、4xx／5xx、Console 或 Runtime 錯誤。五個原 script 取消原因仍保留未知，不以 fresh 成功改寫原失敗。
- Pages 15 張為六頁各 375／1440 viewport、總覽完整蜂巢兩張、手機展開 FAQ 一張，皆由瀏覽器實際擷取並逐張檢視；Root 另外開圖核對手機／桌面蜂巢與 Java 詳頁，未見裁切、缺字或多餘裝飾。viewport 圖不是整頁所有內容的像素認證。

## 失敗、限制與版本

初版 CSS Modules 在既有 Tailwind／Turbopack loader 下未產生實際 SSR class：Normal build 雖 Exit 0，輸出查核為 FAIL／Exit 1，尚未進入瀏覽器。改用專案既有的 side-effect CSS import 與 `xksrv-*` 命名空間，未改 Next 設定或全域樣式；v2 Normal 已確認實際 class 與樣式。原失敗保留。

瀏覽器第一次在預設 sandbox 中因 Chromium crashpad `EPERM` 啟動失敗，真 Exit 1且沒有 app 觀察。取得環境工具准許後以相同來源重試，沒有更動網站來繞過問題。

所有失敗與修正重驗分開保存，不改原退出碼。Desktop／mobile 為真 Chromium 的指定 viewport，不宣稱實體手機或真人讀屏認證。本次沒有新定價、公開收件後端或 SEO／Privacy 發布；原 DC-007 的效能與 AT 缺口不由本次服務改版自動解除。

來源 v2：367 檔，指紋 `76fcf386376ec4cbf51188b3db7cdb09a2f51c88188fb2bb6bcc1b60c1097873`。受保護 Modern 首頁、Heritage／Luxury、Showcase、業務資料、部署／法律與依賴等 Diff 及來源核對均 PASS。純文件及封存不作無關網站重跑。

Pages 第一輪已實際匯出五頁，但最後清冊檢查 FAIL／Exit 1：舊 plannedRoutes 還把 system-integration／ai-solutions 標為 planned。同步五個已實作服務的發佈狀態、保留舊未實作 aliases 為 planned，新增對應 unit 斷言；不是刪除驗證。

應用驗收 v3：`40b09ef871b58fefc80b3a3a4d2caf0be1614f0ebed0f1862f4efa8282f37029`。v2→v3 僅未渲染的 plannedRoutes 清冊與 unit 期待兩檔改變；視覺／互動／CSS 來源完全相同。Normal v2 的完整 UI／axe 與限定補證保留並明列重用邊界；v3 再執行 typegen／TypeScript／lint／484 unit／Normal build／全 55 HTTP，Pages 則 fresh 完整驗收，不因指紋變化盲目重做無關介面測試。

## 檔案與重現入口

- 新增 `frontend/src/config/service-registry.ts`、`frontend/src/app/(modern)/services/[slug]/page.tsx`。
- 新增 `frontend/src/components/sections/services/service-honeycomb.tsx`、`service-honeycomb.css`、`service-detail-page.tsx`、`services-landing.tsx`。
- 修改 Services `page.tsx`、Modern `site-footer.tsx`、`config/seo.ts`、`config/navigation.ts`。
- 新增原生 `scripts/test-modern-services.mjs`，修改 package 的 test 指令、獨立 fixture、Pages builder、HTTP smoke 與兩份既有路由／metadata tests。
- 更新 README、AGENTS、任務／報告索引與 implementation-notes，新增本規格、報告、[原始證據清冊](srv001-artifacts/manifest.json)及 [實際截圖](../screenshots/srv001/)。

前端 cwd `frontend/`：依次執行 `npm ci`、`npx next typegen`、`npx tsc --noEmit`、`npm run lint`、`npm test`、`npm run build`，驗完一般 server 後關閉，再 `npm run build:pages`。HTTP 使用 `python3 scripts/smoke-website.py --base-url <當前 server> --output <fresh.json>`；瀏覽器與限定診斷工具、參數及真 receipt 均在 manifest，不加入 app dependencies。

實際代表圖：[桌面蜂巢](../screenshots/srv001/pages-v3-contrast-stable/honeycomb-1440.png)、[手機蜂巢](../screenshots/srv001/pages-v3/services-honeycomb-375-component.png)、[Java 詳頁](../screenshots/srv001/pages-v3/_services_java-development-1440-viewport.png)。全部截圖與 duplicate logical source 對照以 manifest 為準，保留實際 byte 去重與原始路徑，不重製圖片。

## CI 發現與定向修正

初次提交 `91e44e0d00effce448dbf039a9e9eee6aa27cedd` 已 Push 並建立 [Draft PR #66](https://github.com/xk2022/xk-website/pull/66)。[CI run 157](https://github.com/xk2022/xk-website/actions/runs/47077551606) 的品質工作成功（TypeScript／lint／484 unit／Normal build）；Pages 靜態建置成功，但其舊 Services browser validator 仍要求五段長篇內容，與本規格七段總覽／蜂巢／獨立子頁不符，browser step FAIL，Deploy skipped。原失敗 log 保留。

僅調整兩份既有驗證腳本 `test-modern-services-browser.mjs`、`test-modern-footer-browser.mjs`：以獨立 fixture 核對七段總覽、舊錨點、原生 SVG、五個子頁的 metadata／current／FAQ、五寬無溢出、鍵盤跳轉、axe，以及 main 已核准的簡化 Footer 與新五服務連結，不恢復已移除的案例目錄。沒有改 app、workflow 或安裝依賴。第一次本機新版 Services validator 因 canonical 末尾斜線期待不同而 FAIL／Exit 1；修正測試 oracle，僅允許單一尾斜線，仍要求精確正式 origin／path 且不帶 query／hash。之後 Services 五寬／25 次子頁、Footer 五寬均真 Exit 0，lint 再次 Exit 0；原失敗不覆寫。

CI 驗證來源 v5 有 367 檔，逐檔 hash 與 v3 比對只有上述兩個測試腳本不同；所有 UI、資料、CSS、路由與建置輸入未變。`source-v5.json` 指紋 `032fb6d68874611a498dc924ef31984324283966b8216b28cc8c73771f72c295` 明列其演算法；完整視覺／HTTP／axe 證據適用於相同 app bytes。v4 Pages build 已真 Exit 0，並供本次新版 browser checks 使用。v5 三次額外本機 Pages build 都因 Turbopack PostCSS 子程序 socket bind `EPERM` 而 Exit 1，包含額外 network 與 runtime 授權模式；保留三份回執，不宣稱 v5 本機 build 成功，也不改網站來規避環境限制。最終 head 交由同 PR 的完整 CI 重新執行品質與 Pages/browser；實際結果更新 PR。

## 遠端交付

實作、Push 與 Draft PR 已完成；最終修正提交後的精確 SHA、CI／artifact 結果更新 [同 PR #66](https://github.com/xk2022/xk-website/pull/66)。原 Pages strict network gate、incomplete 與本機環境失敗全部保留，不宣稱所有原始門檻全 PASS。保持 Draft 供 Owner 審閱限制。本任務不進行 merge、main 部署或公開功能分支發布。
