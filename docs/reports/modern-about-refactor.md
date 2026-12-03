# Modern About｜五區塊重構

基準：2026-12-03，main `57213bc69258a5985386051ca2c56b28631c2c1b`。依 Owner 提供的五區塊架構，僅重構 `/about/`；不修改另外兩套版型、SEO、共用導覽、依賴、Showcase、DNS 或部署設定。

| 順序 | 內容 |
| --- | --- |
| 01 | About XK：保留品牌介紹、標語及 Logo |
| 02 | Our Story：解釋 Xplore、Kaleidoscope 與品牌理念，精簡營運方式 |
| 03 | Mission & Vision：雙卡，AI SaaS 明確保留未來方向 |
| 04 | Our Values & Approach：四項價值、五步合作方式；技術能力改由正式 Services 頁承載 |
| 05 | Let's Connect：直接前往正式 Contact 與 Services |

九個既有 anchor（含 `main-content`）維持可達，原 `#founder` 移至品牌故事之合作模式，原 `#capabilities` 提供 Services 入口。歷史 Task 004 九區塊規格保留，不回寫舊驗收。

## 本機驗收

| ID | 結果 |
| --- | --- |
| ABOUT-01 | locked `npm ci --prefer-offline` exit 0 |
| ABOUT-02 | `next typegen`、TypeScript、ESLint、478 unit、一般 build、Pages build 與產物驗證全部 exit 0（串接命令實際退出碼） |
| ABOUT-03 | Pages HTTP smoke 4398 PASS、0 FAIL、0 N/A |
| ABOUT-04 | Chromium 320/375/768/1440/1920：五區塊、單一 H1、九 anchors 各唯一、零水平溢出；兩 CTA × 五寬鍵盤實際導航、無 page errors |
| ABOUT-05 | 五次 axe 無 violations；每次 `color-contrast` incomplete，人工完整無障礙驗收未完成 |

首次獨立 server 行程瀏覽器連線拒絕，exit 1；以同一 shell 啟動實際 Pages 靜態 HTTP server 和測試重驗 exit 0，保留原失敗。375/1440 全頁截圖檢視五個主區塊，未進入 viewport 的共用 Footer 因既有 content-visibility 出現空白；不視為 Footer 視覺通過。一般 production server 瀏覽器、效能、真人 AT、正式公開部署均未驗收。`frontend/scripts/test-modern-about-browser.mjs` 可重跑此頁五寬檢查，使用既有獨立工具環境。

待 PR CI 和 Owner 審閱；禁止自動合併或正式部署。
