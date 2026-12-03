# 官網與 Showcase 固定返回契約（OW-006／PTF-001）

2026-12-03 PTF-001 已唯讀查核 SC-005／006 來源與公開固定返回入口。官網出站行為依當次新分頁要求更新；不修改 Hub 原回站實作。

| 用途 | 核准固定 URL |
| --- | --- |
| 官網品牌入口 | https://www.xplorekaleidoscope.com/ |
| 了解解決方案 | https://www.xplorekaleidoscope.com/solutions/ |
| 方案試算 | https://www.xplorekaleidoscope.com/quotation/ |
| 聯絡我們 | https://www.xplorekaleidoscope.com/contact/ |

根入口保留萬花筒三風格選擇，直接業務路徑使用預設 Modern；官網內部則保留原套版。固定映射不接受任意 redirect、query、個資、試算內容或登入狀態。官網 → Showcase CTA 採原生 `target="_blank" rel="noopener noreferrer"`，提示外站與新分頁，保留官網原操作狀態；這項當次明確要求取代 OW-006 舊同頁出站規則。Showcase → 官網仍依已發布實作使用固定同頁連結與 noreferrer，不改對方 Repository。Hub 不可用時可用瀏覽器返回原官網頁面，官網渲染不依賴 Hub API。未公開或未核准的階段不得生成 Demo URL。

Showcase 工作線應在專案詳情及 Demo 提供適用的固定返回入口，驗證真實公開 URL、同頁與返回歷史，再將核准證據交給 OW-007。舊路徑與第三方模板歸屬保持，不修改 Hub repo 或部署。
