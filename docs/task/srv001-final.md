# SRV-001-FINAL｜Services 與 Footer 整合發布

日期：2026-12-03。延續 [SRV-001](srv001.md) 與 [PR #66](https://github.com/xk2022/xk-website/pull/66)，工作分支 `feature/modern-services-honeycomb`。本次 Owner 明確授權整合、通過驗收後解除 Draft、合併並部署；先前禁止發布是歷史階段，不適用本次。

## 基準與範圍

- 網站 main `bc05cce8d4a5aa35c66cd66ebf1a408002846242`；PR #66 起始 head `96ccad9f1dd6942a55fdbb6294fc6d59526a43d9`，工作樹乾淨。
- Footer [PR #65](https://github.com/xk2022/xk-website/pull/65) 起始 head `65f8484169778d2f8c54da215fd111c1a5614268`。必須確認最新 CI 真正失敗原因及全部有效修改，不盲目 cherry-pick 過時服務路由或移除保護。
- 公司 main `d8accb21f8e1be1f6ce88c7c1c5cc6c8a3e06d11` 與前階段相同；沿用已查核的來源與業務界線，文件 repository 維持唯讀。
- 整合核准的 Modern 雙語三欄 Footer：聯絡資訊／Contact、服務項目／Services、解決方案／Solutions。所有該 Footer 中文可見文案及操作名稱搭配英文；移除網站導覽、Logo 暫定說明與待確認字樣。僅顯示核准 Email，未提供電話／地址及未發布 Privacy 不顯示。
- 同步移除 Modern Header 首頁連結給讀屏使用的 Logo 暫定提示，改為 `首頁 Home`。不改共用 Logo 素材／歷史狀態、其他風格或 Header 導覽／視覺；這不是宣稱整站品牌素材完成重新核准。
- Footer 五服務直接連到既有五個 `/services/*/` 新頁，資料仍由 ServiceRegistry 供應。保留既有 Header、Modern 首頁主體、Heritage／Luxury、Showcase、DNS、依賴、法律與 SEO 發布政策。
- Footer 展示中心外連保持原核准目標及外站保護；原 Home／Portfolio 的 Hub 摘要限制仍有效，僅明確新增 Modern Footer 的限定契約，不擴大全站外連白名單。

## 驗收與失敗規則

保留原 strict network FAIL、axe incomplete、命令退出與原始證據。新增完整整合驗收，不改寫原測試結果；不能以忽略取消、全域允許 HEAD／script、停用正常網站行為或隱藏內容來取得 PASS。

逐筆記錄請求的生命週期、原生 fetch 完成狀態、HTTP 結果、資源完整性與導覽邊界；只有精確證據可區分協定／工具觀察差異及真正失敗，任何未明或真正失敗仍不得通過。保留原 axe 每個 incomplete target 與逐項覆核；不宣稱自動化或有限人工補證等同全 WCAG／真人讀屏認證。

| Test ID | Required 驗收 |
| --- | --- |
| FINAL-PR65 | 固定 head 的全部 Diff／失敗 log；逐項有效修改整合對照與必要保護 |
| FINAL-QUALITY | `npm ci`、`npx next typegen`、`npx tsc --noEmit`、`npm run lint`、`npm test`、`npm run build`、`npm run build:pages`，真實退出碼 |
| FINAL-HTTP | Normal／Pages 全 55 路由、站內連結／片段、資源、Metadata、真正 404 與 SEO／Privacy 保護 |
| FINAL-BROWSER | 320／375／768／1440／1920px 的 Services 六頁；既有 Modern 代表頁及其他風格受保護回歸；三欄 Footer、五入口、鍵盤／Focus／Active／FAQ／Reduced Motion |
| FINAL-NETWORK | 完整 fresh 整合網路 gate 無未明或真正失敗；逐筆原始資料及判定，不降低標準 |
| FINAL-AXE | 原掃描範圍、實際開啟狀態與新 Footer；0 violation 且每個 incomplete 有可追溯結果 |
| FINAL-EVIDENCE | 實際桌面／手機圖及人工視覺檢視；原始命令、log、工具、來源版本及 SHA |
| FINAL-PRCI | 最終 head 完整 CI 與靜態產物核對，PR #65 有效修改全部納入後才關閉重複 PR |
| FINAL-RELEASE | PR #66 解除 Draft，精確 head 合併，main CI／Pages 部署成功，再對正式站 55 路由及五服務入口 fresh 驗收 |

Root 管理 Git／build／server。Normal 驗收並停服後才建 Pages，避免共用 `.next/` 衝突；必要失敗先修正並重驗，外部阻礙如實 BLOCKED。正式報告：[SRV-001-FINAL](../reports/srv001-final.md)。遠端 CI／合併／main 部署／公開結果記錄於同 PR，不能以 PR CI 代替已部署證據。
