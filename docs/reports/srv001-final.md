# SRV-001-FINAL｜整合與發布驗證

日期：2026-12-03。規格：[SRV-001-FINAL](../task/srv001-final.md)。沿用分支 `feature/modern-services-honeycomb` 與 [PR #66](https://github.com/xk2022/xk-website/pull/66)；本次 Owner 已授權通過驗收後合併部署。

## 基準及查核

網站 main `bc05cce8d4a5aa35c66cd66ebf1a408002846242`，PR #66 起始 `96ccad9f1dd6942a55fdbb6294fc6d59526a43d9`；公司 main `d8accb21f8e1be1f6ce88c7c1c5cc6c8a3e06d11` 未變，沿用已讀公司規範與來源，未修改文件 repo。

PR #65 的 `65f8484169778d2f8c54da215fd111c1a5614268` 僅有 Modern `site-footer.tsx` 一檔有效修改。[run 159](https://github.com/xk2022/xk-website/actions/runs/47082410949) 的品質工作成功；Pages job `144170269921` 已完成編譯，在舊 `verifyPortfolioSummaryScope` 不允許全站 Footer 的 Showcase Hub 連結時失敗。整合時保留限定跨站保護，更新 Modern Footer 的獨立契約，不放寬 Home／Portfolio 原摘要規則。

## 執行與驗收

初始狀態為 PENDING，後續只依實際完成結果更新。原 SRV-001 失敗不覆寫；本輪原始命令／工具／log／真退出碼先保存於 `/tmp/xk-srv001-final-20261203/`，交付前封存必要證據。

| Test ID | Expected | Actual | Status |
| --- | --- | --- | --- |
| FINAL-PR65 | 全部有效修改有對照、原失敗保存 | 原 patch／完整 Footer／CI log／六項有效內容對照已保存；新路由與跨站保護適配，未遺漏其他檔案 | PASS |
| FINAL-QUALITY | 所有要求命令真 Exit 0、依賴不變 | npm ci／typegen 真 Exit 0；最終 v3 TypeScript／512 unit／Normal build／Pages build 與封存後 final lint 均真 Exit 0；dependencies／lockfile 不變 | PASS |
| FINAL-HTTP | Normal／Pages 全 55 頁與所有連結／資源／保護 | Normal v3 7253 PASS＋2 有理由 N/A、Pages 最終 v4 7335 PASS，均真 Exit 0 | PASS |
| FINAL-BROWSER | 桌面／手機／五寬、六頁與舊頁回歸 | Normal 原 105 功能 PASS＋v3 62 項重驗 PASS；Pages v3 109 assertions PASS；每模式 46 layouts、80 互連、10 FAQ／6 Reduced Motion，Header 名稱及 Footer 入口完成 | PASS |
| FINAL-NETWORK | 無未明或真正失敗，每筆有證據 | Normal v3 raw cancel／unknown／pending／reject 皆 0，3430 資產完成；Pages 1813 HEAD 逐筆 native／CDP 200、4845 資產完成，無 GET／script 取消或未知失敗；原 FAIL 永保 | PASS |
| FINAL-AXE | 0 violation、逐筆 incomplete 覆核 | 兩模式各 20 scans、0 violations／414 incomplete；各 414 個逐項覆核真 Exit 0／0 unresolved；原 Normal FAIL／Pages MANUAL_PENDING Exit 2 保留 | PASS |
| FINAL-EVIDENCE | 真圖／實際檢視／原始證據與來源版次 | Pages 17 張實圖全部逐張開啟；Root 另看 Footer／蜂巢 4 張與 v3 Menu 5 張；321 筆 raw／工具／回執／版本證據封存及必要 guard 增補，SHA／還原／安全／清冊穩定性通過 | PASS |
| FINAL-PRCI | 精確最終 head 完整 CI 成功、關閉重複 PR 前比對完整 | 尚未執行 | PENDING |
| FINAL-RELEASE | 精確合併、main CI／部署、正式站 55 頁及五入口成功 | 尚未合併或部署 | PENDING |

## 版本與界線

雙語要求適用於本次核准的 Modern Footer 全部中文可見內容與操作名稱，另外最小清理 Modern Header 首頁連結的讀屏用 Logo 暫定提示為 `首頁 Home`；不是變更 Heritage／Luxury 或整站商業文案。共用 Logo 素材及歷史狀態不變。五服務、內容來源、case 空清單與 noindex／nofollow、未發布 Sitemap／Privacy 保護沿用。個別公開導覽提示移除，不會把未核准的法律、價格或聯絡資料改成已核准。

原 SRV-001 的 strict network gate FAIL、422 個 axe incomplete 與限定補證仍見 [原報告](srv001-modern-services.md)。本輪 fresh 結果及每個判定會分列，不以成功 CI／部署回寫舊資料；DC-007 的獨立效能／真人讀屏缺口不在本次假稱關閉。

## 本輪實際失敗及修正

- Native Footer 契約 28 項正負案例通過；Python HTTP 驗證方法 12 項正負案例通過。第一個臨時 Python harness 誤用 `Document` 而不是 `.root`，真 Exit 1 保留；只修 harness 後通過，沒有改網站取得結果。
- Normal build 初次與 syscall 追查均 Exit 1，報 PostCSS socket bind `EPERM`。同環境 IPv4／IPv6、原程序／子程序可實際 bind；syscall trace 沒有真正的 AF_INET bind 嘗試。移開而非刪除 114,431,185 bytes 的產生快取後，同一來源／Next.js 設定的標準 build 真 Exit 0。未換 compiler、關閉檢查或改 app，原兩次失敗、trace 及快取移轉記錄保留。
- 首 Normal HTTP 為 7222 PASS＋1 FAIL＋2 N/A：Solutions 舊全頁 legacy Hub 清冊把新增 Footer 根入口算進主內容。Node／Python 驗證器先獨立嚴格驗 Footer，再分列其 root link；主內容仍精確三個原案例，其他風格規則不變。直接測原函式／方法各 5 個正負案例，包含 main 額外 root／Footer query 拒絕。fresh 完整 HTTP 重驗為 7253 PASS＋2 N/A，原 FAIL 不覆寫。

整合來源 v1 有 369 檔，指紋 `68521dc419304ec7fd9f34e5a755eff2db88f35827be5c35ff2abdcf83660c8c`。v2 指紋 `a799cf20026ba27441cd33c7bcc7b7d250691affe75199ef1b54d58c39ab0c68`；只有上述 Node／Python scope 驗證器兩檔不同，所有應用程式、CSS、資料與 runtime 建置設定 bytes 相同。Normal runtime 為 v1 標準建置，v2 HTTP／後續瀏覽器以這份明確橋接驗證；後續 Pages 使用最終 v3 fresh 建置。腳本修正追加相應驗證與最終 CI，不盲目重跑未受影響 TypeScript／業務 unit。

v3 `21975dfe59c036548c6da350dae1f72297928eedd024317ad082ecb8031c2165` 僅再改 Modern Header 一段 sr-only 文字，視覺／DOM 結構／導覽／共享 Logo 均未改。已 fresh 標準 Normal build 及全 55 HTTP（7253 PASS＋2 N/A），其餘原 105 功能判定與 414 逐項覆核依此精確非視覺差異保留；新 Header 可及名稱／鍵盤、網路重播及 Pages fresh v3 另驗。不把不同來源冒稱完全相同。

## 網路、axe 與負向路徑證據

網路工具保留原生 fetch 的參數／回傳 Promise 與網站預取／快取行為，對每個 required asset 保存實際 finish、body bytes／SHA，HEAD 必須有同一請求的 native resolved 2xx 及 CDP 2xx 證據，不能只憑 method 或 headers 放行。未知、pending、HTTP、Console／Runtime 或內容不符仍 FAIL。

初次限定 pilot 的 2 layout 通過，但 gate 因 5 個 Chrome 已重用字型的 CDP `No data found` 而 Exit 1。補上精確快取證據：Chrome cache 事件、完成且 transfer 0、ResourceTiming、同 context 已驗原 body SHA、相同 validator／length、未過期 immutable 資源及真正 FontFaceSet loaded；缺一不能通過，沒有 fresh fetch 取代原請求。35 個 fail-closed 正負工具案例通過，第二 pilot 3 assertions／47 required assets（42 原 body＋5 精確 cache bridge）真 Exit 0。正式觀察另有 185 筆資源缺證明：180 筆過早讀取 FontFaceSet loading、5 筆 script 在原 document 被 goto 替換後無法取得 CDP body。修正為等待 fonts.ready 並完整 settle／body 收集後才切頁，保留原缺證明結果；不以成功 fresh fetch 回填。

Normal 首正式 suite 為 105 PASS＋1 network FAIL／真 Exit 1，原 8 筆皆 RSC 預取；0 violations、0 HTTP 4xx／5xx、0 Console／Runtime。實際紀錄發現舊 `waitForLoadState('networkidle')` 已達成的狀態可以立刻返回，IntersectionObserver 隨後仍啟動預取，甚至有 native pending 4 還執行下一個 goto。同 URL 在舊／新 document 造成配對歧義，並讓舊 document 的 body 被銷毀。修正測試生命週期為真正最後 network activity 靜默至少 500ms、目前 document pending 0、所有 active 0，才允許切頁；不加入泛 GET 或 script 取消白名單。fresh 重播結果另列，不回填原 FAIL。

Normal 的 414 個 axe incomplete 保留為原掃描結果：335 SVG、64 平背景／離屏、15 選單暫時遮擋；逐項真 paint／背景／對比與 Escape／Tab 恢復覆核 414 PASS，最小對比 4.97475，0 unresolved。原補圖工具在迴圈捲到 Footer 後才拍照，6 張誤標 menu 的原圖保留且不作選單視覺證據；另在頁首按實際 aria-expanded／controlled panel／hit-test／Escape 契約補拍，不重做無關的 414 判定，不冒稱完整 WCAG 或真人讀屏認證。

兩個 Normal HTTP N/A 另以實際瀏覽器補驗 `/privacy`、`/dev/design-system`：真 404，hydration 後各有唯一 Header／main／Footer／h1／skip，noindex／nofollow，skip Enter 聚焦 main；Runtime／非預期資源與 Console 問題為 0。每個故意負向 document 有一筆 Chrome 原生 404 Console diagnostic，location 精確對應該 document，raw 原樣保留並標示預期，不偽稱原始 Console 完全為 0。這不是把受控路徑加入 55 公頁。

## 完成本機驗收與交付界線

Normal v3 網路／Header 重播真 Exit 0，62／62 assertions PASS，46 layouts／80 子頁互連／Header 兩寬／Footer 14 目的地／舊五錨點均完成。2884 次 native fetch 全部 resolved；3430 次 required asset 驗證為 2210 直接 body SHA＋1220 精確暖 font cache bridge。raw requestfailed／unknown／pending／reject／HTTP／Console／Runtime 全 0；每次切頁前真正 quiet 最低 504ms。原 105 功能 PASS、414 target 覆核、v3 sr-only 差異及原 network FAIL 分開保留，不改寫舊測試。

Pages v3 正式 109／109 assertions PASS；46 layouts、20 axe、80 互連、Header 兩寬／Footer 14 目的地、FAQ 10、Reduced Motion 6、17 張截圖完成。5490 native fetch 全部 resolved；1813 個 HEAD 取消各有唯一 native 200＋相同 CDP 200 的無 body 傳輸事件證明，沒有 GET／script／其他預取取消例外。4845 required assets＝3035 直接 body SHA＋1810 精確 font cache bridge，0 unknown／pending／reject／HTTP／Console／Runtime。原程序因 414 incomplete 為 MANUAL_PENDING／真 Exit 2，另外逐項覆核 414／414 PASS／真 Exit 0，最小對比 4.97475、0 unresolved；不倒填原 Exit 0。

17 張必要 PNG 由 UI reviewer 用 view_image 逐張開啟；Root 另實開桌面／手機 Footer 與蜂巢 4 張、v3 真頁首 Menu 5 張。可見區域沒有裁切、溢出、缺字或重疊。Hero viewport 不是整頁像素認證，圖片不能代替鍵盤／網路／Focus 或完整 WCAG；375px 蜂巢採中文精簡標籤，不能將 Footer 雙語宣稱為全 UI 雙語。實際檢視決定與 SHA 均保存。

額外重放既有 45 組跨系列 CI 瀏覽器腳本時，首啟動誤用另一支腳本的 executable 環境變數而無法啟動，真 Exit 1；改正參數後系統 Chromium 156 的 45 組實際完成，40 PASS、5 個 synthetic 中鍵外站分頁等待逾時，所有原資料保留。單一背景分頁 activation 假設及原生外站 response 觀察也未通過，沒有把診斷當 app PASS 或更改正式斷言。Playwright 1.65.1 的官方 browser manifest 指定 revision 1255／Chromium 159.0.8154.6，與 GitHub CI 相同；同一原函式及全部原 5 案例於該配套版本重驗真 Exit 0，沒有刪減斷言。Services 與 Footer 兩份完整 CI 腳本也於配套版本真 Exit 0。系統 156 的補充腳本失敗不改寫；完整 45 組最終裁決等待精確 head 的 GitHub CI，不能以局部重驗冒稱整份 45 組在系統瀏覽器成功。所有正式 Services 功能／嚴格網路矩陣仍使用原 Chromium 156，未更換其條件或量測任何新效能分數。

正式矩陣環境為 Linux、Node.js 24.22.1、npm 11.9.0、Chromium 156.0.8078.79、Playwright 1.65.1、axe-core 4.14.1；CI 相容性補驗使用該 Playwright 官方 Chromium 159.0.8154.6，僅安裝在 /tmp，沒有新增 app dependency 或變更 lockfile。沒有實體手機／其他瀏覽器／真人讀屏或新效能驗收聲明，舊 DC-007 缺口保留。

原始證據見 [本輪 manifest](srv001-final-artifacts/manifest.json)。代表畫面：[桌面 Footer](../screenshots/srv001-final/pages-full-v3/services-footer-1440-component.png)、[手機 Footer](../screenshots/srv001-final/pages-full-v3/services-footer-375-component.png)、[桌面蜂巢](../screenshots/srv001-final/pages-full-v3/services-honeycomb-1440-component.png)、[手機蜂巢](../screenshots/srv001-final/pages-full-v3/services-honeycomb-375-component.png)。封存包含必需圖／失敗圖、各版本工具與完整 log／真回執；額外 CI 一般全頁圖保留在暫存並以 SHA／尺寸／路徑列清冊，不謊稱全數複製。

本檔是提交前驗收快照。最終 Commit／Push／精確 head CI／PR #65 關閉／PR #66 ready 與合併／main CI／正式 Pages 部署／公開 55 路由及五入口的真實事件，更新 [同一 PR #66](https://github.com/xk2022/xk-website/pull/66)，不為記錄自己的 SHA 或遠端事件製造循環提交。下列 PENDING 遠端欄位表示此快照產生時尚未發生，不是預填部署成功；正式結案以該 PR 實際發布紀錄與後續公開原始驗收為準。

封存結果：298 records、256,453,006 bytes raw；新 artifacts 252 檔、12,811,430 bytes，PNG 去重為 37 檔、9,326,367 bytes，合計 289 檔約 22.14 MB。17 必需 Pages 圖全在正確相對路徑；24 個額外 CI 一般全頁圖（33,071,400 bytes）不重複提交，manifest 明列暫存位置／SHA／尺寸。真失敗圖全留。首封存 manifest SHA256 `93ce8178ba582a6c6e187b025be9b716326bd2e18d642787e6a4f189938a2858`；封存工具真 Exit 0，256 份 text 掃描無已知 credential pattern 命中。原 SRV-001 檔案不變，未把 ZIP／browser 安裝／cache／out 納入。

封存後 final lint 真 Exit 0；969／969 個歷史及本輪 repo-reference 的檔案／bytes／SHA 全部驗證通過，沒有遺失或 mismatch。來源範圍檢查保護原 SRV-001、共用 Logo、Heritage／Luxury、Modern 首頁、Showcase、價格／法律／SEO／部署條件及 dependencies／lockfile，僅允許 Modern Header 一段 sr-only 與核准 Footer，檢查均通過。這些 post-freeze 回執留暫存／PR，不為自我封存再產生循環更新。

## 最終 Diff 的限定驗證修正（v4）

Root 最後檢查將 Home／Portfolio 的 Footer 排除明確限制為 Modern；Heritage／Luxury 繼續把其 Footer 放在原整份文件 Hub 清冊中。這避免未修改系列的舊守門規則隨新 Footer 例外放寬，沒有任何 app／版面／文案改動。Node 實際函式及 Python 實際方法各 9 個 probe 真 Exit 0：正常 Modern 新 Footer 與原 H/L 均通過；在 H/L Home Footer 加入全域核准但不屬 Home 三案例的 `yupinyuan-bento` 網址時，均精確被原 Home 白名單拒絕，原負例 expected／actual 保存。

最終來源 v4 `2f7e9d5c7a4556f675a27236f603bf36de5bbbb3af64d92509984cb7fd8a0aab` 仍為 369 檔，對 v3 只有 `build-github-pages.mjs`／`smoke-website.py` 兩個測試／守門檔改動。fresh v4 Pages build 及 55-route HTTP（7335 PASS）均真 Exit 0；167 個非 HTML／TXT／實際 BuildID 檔（包括 CSS／JS／圖／字型／robots）逐檔 SHA 與 v3 完全相同。未保留舊完整 HTML bytes，故不冒稱整份文字 byte 等價；v3 指定 UI／網路／828 個逐項覆核按精確 app 輸入不變及此輸出橋接保留。原 298 records 不變，僅另增補本次必要規則修正之工具／版本／真回執，不重封舊資料，也不為記錄自身 commit 產生循環更新。最終 head 的完整 CI 將再執行所有品質與建置。

最終 guard 增補後為 321 records；原 298 row／payload 及全部截圖不變。新 manifest SHA256 `d29a2ec0934ce553da4e2ea7879502fad09f738c7fefc338fb9b902a9a84829c`。artifacts 274 檔共 13,111,959 bytes，37 張實體圖共 9,326,367 bytes，合計 311 檔／22,438,326 bytes。增補程序真 Exit 0、23 筆新資料 SHA／還原／安全／穩定性檢查完成，沒有自封存或遠端事件預填。
