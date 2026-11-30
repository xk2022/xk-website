# OW-006｜跨站導流、詢價及返回機制

基準：2026-11-30，OW-004 已合併至 main（5eb21c7）。官網實作範圍為 Modern、Heritage、Luxury 的首頁、精選案例、案例詳情及解決方案。

- JSON 共用外站提示與業務 CTA 文案；三套版型保留各自設計與內部導航。
- 首方 Showcase 與既有服務展示連結採同頁、noreferrer、固定白名單，不帶個資或追蹤參數；第三方模板歸屬與另開分頁不變。
- 案例詳情補足同套解決方案、方案試算、既有服務與聯絡入口；保留舊公開路徑與 SEO。
- [固定返回契約](../03_engineering/showcase-return-contract.md) 提供 SC-005／006 實作參考，未核准新 Demo 不生成連結。

## 跨站公開狀態

Showcase 既有根入口與五個案例路徑已做公開 HTTP 讀取；根入口、march-tangbao、hongjia-birdnest 的原始 HTML 可見官網根入口連結；honest、yupinyuan-bento、qiangang-windows 的原始 HTML 未見該連結。這不等同瀏覽器執行後沒有連結。SC-005／006 仍待另一工作線確認與發布，因此完整真實跨站返回方案／詢價鏈路仍未驗收。官網測試以本地 Pages artifact 與受控瀏覽器外站回應驗證同頁、中鍵、返回與外站失效；模擬結果不代替公開 Hub 驗收。

## 驗收

本機 typegen、TypeScript、ESLint、478 項單元測試、normal build 與 Pages build 均以實際 exit 0 通過；Pages HTTP smoke 4,468 項通過、0 失敗／0 N/A。PR CI 執行三套五寬 45 組瀏覽器回歸和受控外站情境，結果以 PR CI 證據為準；不將跨 Repo 尚未完成事項列為通過。未變更 Showcase、DNS、價格、收件方式、Header 或部署權限。

首次 PR CI run 46349106605：品質與靜態建置通過，瀏覽器 30/45。三套首頁的 15 組因既有 content-visibility:auto 跳過尚未捲動到的文字而失敗；已保存失敗 artifact 15344839378，修正驗證方式為捲動到實際提示後檢查可見性和原文，不改頁面或停用效能最佳化。

第二次 PR CI run 46349577243：品質與靜態建置通過，瀏覽器仍為 30/45；直接捲動後 child innerText 仍空。調整先捲動整個 deferred section，等待 checkVisibility（contentVisibilityAuto），再捲動並等待提示文字真正渲染。
