# Modern Footer｜繁中優先與服務導覽

基準：main `1efb5274808f01a5c340ef0128579fbfb8ea0014`。依 Owner 2026-12-03 圖片調整 Modern 共用 Footer，保留原深色品牌色及 Logo。品牌、網站導覽、五項服務、聯絡 CTA 與版權採繁體中文；英文限品牌與 LET'S CONNECT。原精選案例名稱與門檻不變；九條案例深層連結收入可鍵盤操作的完整案例目錄。五服務直接導向已存在 Services hash，保留方案試算、解決方案、萬花筒共同入口與未核准 Privacy 純文字。未改其他套系、SEO、Showcase 或 DNS。

## 實測

- F01：locked npm ci、next typegen、TypeScript、Lint、unit、normal/Pages build 依序完成，runner exit 0。
- F02：Pages 實際 HTTP 4,398 PASS、0 FAIL；使用 GitHub Pages 404 artifact 的本機預覽。首次 readiness curl 尚未連線，重試後完整驗收 exit 0。
- F03：320/375/768/1440/1920 五寬實際 Chromium：五服務、九案例、零橫溢、五次目錄鍵盤開合、十次實際 Services/Contact 導覽，零 page errors。
- F04：五次展開 Footer scoped axe 零 violations、零 incomplete；非全站 WCAG 或真人 AT 認證。
- F05：375/1440 實際 Footer 截圖已檢視，文字完整，無裁切。原始 logs、receipts、screenshots 在 `/tmp/xk-footer-evidence/`。

正常 production build 已通過；實際 browser 與 HTTP 為 Pages preview。正式發布及公開驗收不在本次授權內，須另行核准；保留既有 workflow。
