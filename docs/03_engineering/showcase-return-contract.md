# 官網與 Showcase 固定返回契約（OW-006）

官網對接規格，等待 SC-005／006 接受並公開驗收；不代表 Hub 已實作。

| 用途 | 核准固定 URL |
| --- | --- |
| 官網品牌入口 | https://www.xplorekaleidoscope.com/ |
| 了解解決方案 | https://www.xplorekaleidoscope.com/solutions/ |
| 方案試算 | https://www.xplorekaleidoscope.com/quotation/ |
| 聯絡我們 | https://www.xplorekaleidoscope.com/contact/ |

根入口保留萬花筒三風格選擇，直接業務路徑使用預設 Modern；官網內部則保留原套版。固定映射不接受任意 redirect、query、個資、試算內容或登入狀態。首方跨站 CTA 採原生同頁連結及 noreferrer，提示外站與瀏覽器返回；訪客仍可使用中鍵或瀏覽器另開分頁。Hub 不可用時可用瀏覽器返回原官網頁面，官網渲染不依賴 Hub API。未公開或未核准的階段不得生成 Demo URL。

Showcase 工作線應在專案詳情及 Demo 提供適用的固定返回入口，驗證真實公開 URL、同頁與返回歷史，再將核准證據交給 OW-007。舊路徑與第三方模板歸屬保持，不修改 Hub repo 或部署。
