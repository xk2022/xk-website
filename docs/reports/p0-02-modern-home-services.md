# P0-02｜Modern 首頁三大核心服務

日期：2026-12-03。基準：官網 main `550f00ed4870f51162877dc7c0b1f6905e9c146a`（Hero PR #58 已合併與發布）。本次範圍為 Modern 首頁，非 OW-007；Heritage、Luxury、萬花筒入口、SEO、DNS、Showcase 與正式發布皆不變。

## 變更

- Hero 正下方直接呈現 WEB／SYSTEM／AI 等寬卡片：中文主標、英文標籤、價值說明、服務項目、16:9 線框示意及可操作的內頁 CTA。
- Modern 手機單欄、平板雙欄、桌面三欄；原有品牌介紹保留在其後。
- 原五個服務 hash 保留；系統整合與維護整合至 SYSTEM 的可見項目。`#service-plans` 保留為原生連結，導向 `/services#service-plans`；完整方案、既有報價政策及詢價仍由服務內頁承擔。
- 不改原 R01–R05 資料契約或其他風格。新增 Modern 專用三卡驗收，其他套版與服務頁維持原方案檢查。

## 實際驗收

| Test ID | 實際結果 |
| --- | --- |
| P0-02-Q01 | next typegen、TypeScript、ESLint、478 unit：PASS |
| P0-02-Q02 | normal build、Pages build 與靜態產物驗證：PASS |
| P0-02-H01 | Pages HTTP smoke：4447 PASS／0 FAIL／0 N/A |
| P0-02-B01 | 320、375、768、1440、1920px：依序 1、1、2、3、3 欄，零水平溢出、Hero 後緊接 Services、六個錨點均存在 |
| P0-02-B02 | 五寬各四個 CTA 鍵盤 Enter 實際到達 `/services/` 對應 hash，共 20 次；0 page errors |
| P0-02-A01 | 服務區域 axe WCAG 2/2.1 A/AA：五寬 0 violations、0 incomplete（不代表完整 WCAG 認證） |
| P0-02-V01 | 1440px、375px 實圖已人工檢視 |

沿用 Hero 本機 locked install；本次未修改 dependencies 或 lockfile。使用 `scripts/run-with-evidence.py` 取得品質指令與 Pages smoke／Chromium 組合程序的實際 exit 0。本機原始回執、日誌及截圖保存在 `/tmp/xk-p0-02/`；quality log SHA256 `3b388ff620bd7dee980af3546ddf3348839d4a33b86c8b9da3e7847c70eb261b`，smoke/browser log SHA256 `c5e3a31801c8f644920dd237e024740d123e4059c704bff7b4f5dad8dfb6bb13`。

一般 production server 瀏覽器、全站瀏覽器矩陣、真人 AT、新效能及正式公開回歸未執行；PR CI、merge、main CI、部署待後續審核／授權。Rollback：未發布前關閉 PR；發布後另行授權 revert，不更改 DNS 或 Showcase。
