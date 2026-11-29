# OW-001｜官方網站與 Showcase 資訊架構決議提案

日期：2026-11-30（Asia/Taipei）。官網 main `359dfc0840268f0c4e4f268d8dd8fac51e9dbcf7`；規劃分支 `1fec988976939e02fab8c038b81e493d75d3e286`。Showcase main `f3c6c0642eb1a9d73a57ba729e50ac04cd3abbd7`，唯讀參考 [SC-001 route map](https://github.com/xk2022/xk-website-showcase/blob/f3c6c0642eb1a9d73a57ba729e50ac04cd3abbd7/doc/task/sc001-route-map.md)。SC-001 為設計完成，新詳情尚非已發布；SC-002 仍 PLANNED。OW-001 交付架構與清冊供 Owner 核准，不實作或移除任何頁面。

## 1. 保留官網內容價值，而非複製 Showcase

| 內容 | 官網（保留或摘要化） | Showcase（承擔詳細內容） |
| --- | --- | --- |
| 品牌、服務、價格、詢問 | 保留深度及現有流程 | 回到相關官網方案 |
| 首頁精選 | 4～6 個經核准代表案例：產業、需求、價值、一張授權代表圖、狀態 | 不在官網複製完整目錄 |
| 原 Portfolio | 改名建議「精選案例」；以需求及產業組織故事 | 全量分類／種類／品牌篩選 |
| 原 6 個展示詳情 | 保留具獨立價值的商業摘要、限制、來源與既有 URL/hash；不以空殼取代 | 詳細公開案例敘事、畫面、操作、開發歷程 |
| 3 個技術規劃詳情 | 保留 PLANNED 架構及技術規劃摘要；不得將其他 Demo 當作完成證據 | 可核准的獨立產品／案例及實際驗收 |
| 第三方樣板 | 可精簡成設計參考摘要，保留來源／權利；未有對應 Hub 項目不冒稱可用 | 完整模板展示須經素材與來源核准 |
| M1～M3 | 只介紹自家電商解決方向與 Showcase 入口；不維護階段狀態 | 各版本與角色、驗收、限制、實際 Demo |
| 客戶原始溝通 | 不公開、不複製 | 僅核准摘要；原始訪談、工作包、報價與驗收留在私有工作區 |

## 2. 全量路由決策（50/50）

依 [獨立 route fixture](../../frontend/scripts/fixtures/design-collection-contract.json)，16 個頁型 × 3 套＋根入口與 Gallery＝50。表內 path 為既有 canonical 路徑身份（實際靜態服務可有尾斜線）。

| 頁型 | Modern | Heritage | Luxury | 方向 |
| --- | --- | --- | --- | --- |
| 首頁、品牌定位 | `/modern` | `/design-collection/heritage` | `/design-collection/luxury` | 保留；精選摘要 |
| 關於我們 | `/about` | `/design-collection/heritage/about` | `/design-collection/luxury/about` | 保留 |
| 服務項目 | `/services` | `/design-collection/heritage/services` | `/design-collection/luxury/services` | 保留 |
| 解決方案 | `/solutions` | `/design-collection/heritage/solutions` | `/design-collection/luxury/solutions` | 保留；增加案例關聯 |
| 精選案例（原 Portfolio） | `/portfolio` | `/design-collection/heritage/portfolio` | `/design-collection/luxury/portfolio` | 摘要化；保留 URL |
| 企業網站技術規劃 | `/portfolio/corporate-website` | `/design-collection/heritage/portfolio/corporate-website` | `/design-collection/luxury/portfolio/corporate-website` | 保留 PLANNED 摘要 |
| 企業管理技術規劃 | `/portfolio/enterprise-management` | `/design-collection/heritage/portfolio/enterprise-management` | `/design-collection/luxury/portfolio/enterprise-management` | 保留 PLANNED 摘要 |
| 整合平台技術規劃 | `/portfolio/integration-hub` | `/design-collection/heritage/portfolio/integration-hub` | `/design-collection/luxury/portfolio/integration-hub` | 保留 PLANNED 摘要 |
| 三月手工湯包 | `/portfolio/showcases/march-tangbao` | `/design-collection/heritage/portfolio/showcases/march-tangbao` | `/design-collection/luxury/portfolio/showcases/march-tangbao` | 保留摘要及限制 |
| 宏家燕窩 | `/portfolio/showcases/hongjia-birdnest` | `/design-collection/heritage/portfolio/showcases/hongjia-birdnest` | `/design-collection/luxury/portfolio/showcases/hongjia-birdnest` | 保留摘要及限制 |
| 御品園 | `/portfolio/showcases/yupinyuan-bento` | `/design-collection/heritage/portfolio/showcases/yupinyuan-bento` | `/design-collection/luxury/portfolio/showcases/yupinyuan-bento` | 保留摘要及限制 |
| XK 一頁式推廣 | `/portfolio/showcases/campaign-website-design` | `/design-collection/heritage/portfolio/showcases/campaign-website-design` | `/design-collection/luxury/portfolio/showcases/campaign-website-design` | 保留服務預覽 |
| 宏能興業 | `/portfolio/showcases/honest-diecut` | `/design-collection/heritage/portfolio/showcases/honest-diecut` | `/design-collection/luxury/portfolio/showcases/honest-diecut` | 保留摘要及限制 |
| 萬花筒塑鋼門窗 | `/portfolio/showcases/qiangang-windows` | `/design-collection/heritage/portfolio/showcases/qiangang-windows` | `/design-collection/luxury/portfolio/showcases/qiangang-windows` | 保留虛構品牌標示 |
| 聯絡我們 | `/contact` | `/design-collection/heritage/contact` | `/design-collection/luxury/contact` | 保留 |
| 方案試算 | `/quotation` | `/design-collection/heritage/quotation` | `/design-collection/luxury/quotation` | 保留 |
| 萬花筒共同入口 | `/` | — | — | 保留原全屏入口 |
| Design Collection Gallery | `/design-collection` | — | — | 保留獨立風格比較，不等同 Showcase |

三套資訊架構皆為首頁／關於／服務／解決方案／精選案例／方案試算／聯絡；現代 Header 目前為五主導航，另兩套為七主導航，維持現有差異，不統一硬塞項目。Footer 保留各套 16 路由＋單一返回共同入口；Gallery 仍 Modern frame。修改僅待後續 OW 任務，當前導覽名稱維持「作品展示」。

## 3. 跨站對照與過渡

Hub base：`https://showcase.xplorekaleidoscope.com`。下列原路由是實際登錄或既有官方連結；候選詳情依 SC-001，**未發布、不可直接替換 CTA**。Hub 根入口為可用過渡總覽。不維護 Hub registry 或客戶驗收狀態副本。

| 官網案例 ID／定位 | Hub case ID | 既有可達路徑 | 候選詳情 | 公開敘事及選擇 |
| --- | --- | --- | --- | --- |
| march-tangbao | march-tangbao | /march-tangbao/ | /clients/march-tangbao/ | 自製餐飲展示；首頁候選 |
| hongjia-birdnest | hongjia-birdnest | /hongjia-birdnest/ | /clients/hongjia-birdnest/ | 品牌送禮展示；首頁候選 |
| yupinyuan-bento | yupinyuan-bento | /yupinyuan-bento/ | /clients/yupinyuan-bento/ | 餐飲展示；Portfolio 候選 |
| honest-diecut | honest | /honest/ | /clients/honest/ | ID 顯式對照；首頁 B2B 候選 |
| qiangang-windows | qiangang-windows | /qiangang-windows/ | /labs/qiangang-windows/ | 保留「萬花筒塑鋼門窗」虛構品牌；非客戶案例宣稱 |
| campaign-website-design | 無 | 既有 https://web.xplorekaleidoscope.com/ | 無 | XK 自家服務推廣，保留原目的地；不加入 Hub 虛假映射 |
| XK Logistics（尚非官網案例 ID） | logistics | /logistics/ | /products/logistics/ | 合成 Demo；首頁企業系統候選 |
| Little Me（尚非官網案例 ID） | little-me-shop + little-me-owner-demo | /little-me-shop/、/little-me-owner-demo/ | /clients/little-me-shop/、/clients/little-me-owner-demo/ | 一個候選案例關聯兩角色；非正式營運，不自行標 M1 完成 |
| Rotaract（尚非官網案例 ID） | rotaract | /rotaract/ | /products/rotaract/ | 合成組織治理 Demo；首頁候選 |

三個 planned 技術規劃（corporate-website、enterprise-management、integration-hub）沒有一對一已核准 Hub ID，保留原詳情。四個第三方模板 demo-001～004 不對應 Hub registry：001/004 維持來源及既有外連，002/003 無可用 href；不得將 carpentry 模板冒稱同一作品。XK SHOP 產品聚合含 M1～M3 屬 SC-004/007 後續；官網不生成尚未發布的 /products/xk-shop/ 或階段 URL。

## 4. 精選原則及解決方案

建議六個首頁候選依序：三月手工湯包（餐飲）、宏家燕窩（品牌）、宏能興業（B2B）、XK Logistics（企業系統）、Little Me（電商）、Rotaract（組織治理）。以 Owner 核准且可公開證據為條件；不足四件也不以假案例補數。三套排序、狀態及文字一致，排版延用各自風格。

現有四個 SolutionId 不變：digital-presence（餐飲／品牌／B2B 候選）、enterprise-management（物流、電商、組織治理候選）、system-integration（視實際證據關聯電商／物流；不宣稱已完成整合）、ai-workflow（無已驗證案例，保留既有規劃方向）。原 solution-showcases.ts 的 planned 技術規劃關聯仍保留。方案／服務／案例 ID 及題材對應由 OW-005 建立核准資料，不把產業名稱當新的 SolutionId。

## 5. 遷移與回復

1. 本卡只文件；Owner 核准「精選案例」名稱、首頁候選、保留細節及公開文案。未核准不改 UI、不刪詳情、不升級任何案例狀態。
2. OW-005 等 SC-002 核准契約，採資料固定版本與穩定 case ID；URL、索引和角色身份不能從品牌名推測。連結失效或未發布，維持原核准入口、根總覽或不顯示 Demo CTA。
3. OW-002/003/004 漸進摘要化；保留 50 個 URL、所有既有 semanticAnchors、404、canonical 及索引保護。不要跨域 canonical 或重導至不同內容，不改 DNS、法律 gate、價格或個資流程。
4. OW-006 與 Showcase 工作線確認固定返回官網／相關方案／詢價入口，先 Hub 後官網；OW-007 做完整兩種 build、HTTP、五寬及可及性驗收，實際 merge/部署另核准。
5. 回復：本卡文件 revert 即可；實作階段以原官方版本與原對照資料作 rollback，原 Hub slug 不變，未驗證新路由不得替換既有連結。

## 6. 實際檢查與待核准

| ID | 期望 | 實際 |
| --- | --- | --- |
| OW001-01 | 三套 16×3 路由＋2 唯一入口 | PASS：fixture 50 個唯一 path，已逐一列於上表；2026-11-30 對每個公開 URL GET，50/50 HTTP 200（僅 HTTP，未做內容或瀏覽器驗收） |
| OW001-02 | 現有跨站入口可取得 HTTP | PASS：Hub 根與 9 個對照 Demo 路徑，共 10/10 HTTP 200；不是 Demo 流程驗收、權利或正式客戶認證 |
| OW001-03 | 去重、路由與回復方案 | PASS：本文件；SC-001 候選路徑未當成 live |
| OW001-04 | Owner 核准精選名稱、候選及內容保留決策 | PENDING：等待 Owner；未核准不得實作 |
| OW001-05 | 無程式、Hub、部署變更 | 本次僅 Markdown；網站 build、真機與新 UI 驗收不適用 |

來源：官網 website-showcases.ts blob 537184cd929bee40f16e2bebbb6e9f01ec21fe92、portfolio.ts 53001d5872b0d5eb7bdf930580b6ff734d692583、solution-showcases.ts 972bd668e53da49d61fc18d224b1643714f4648a、route fixture 04faa04a9ad452bc544963121da8441ff46b18d3。HTTP 200 不等於內容、認證、真實合作或索引核准。
