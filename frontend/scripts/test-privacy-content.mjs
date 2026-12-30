import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { privacyPageMetadata, privacyPolicy } from "../src/config/privacy.ts";

test("version 1.0 remains unpublished with no effective date", () => {
  assert.equal(privacyPolicy.status, "draft");
  assert.equal(privacyPolicy.effectiveDate, null);
  assert.equal(privacyPolicy.version, "1.0");
  assert.equal(privacyPolicy.controllerName, "Xplore Kaleidoscope");
  assert.deepEqual(privacyPolicy.rightsContact, {
    label: "system.xk2022@gmail.com",
    href: "mailto:system.xk2022@gmail.com",
  });
});

test("privacy metadata matches the draft SEO entry and Pages validation", () => {
  const description = "本政策說明 Xplore Kaleidoscope 網站如何處理與您有關的資料。";
  assert.equal(privacyPageMetadata.path, "/privacy");
  assert.equal(privacyPageMetadata.description, description);

  // Keep this check independent of the services and UI dependencies imported by seo.ts.
  const seo = readFileSync(new URL("../src/config/seo.ts", import.meta.url), "utf8");
  const entry = seo.match(/path:\s*"\/privacy",([^}]+)}/)?.[1];
  assert.ok(entry);
  assert.match(entry, /availability:\s*"draft"/);
  assert.equal(entry.match(/description:\s*"([^"]+)"/)?.[1], description);

  const pages = readFileSync(new URL("./build-github-pages.mjs", import.meta.url), "utf8");
  const check = pages.match(/if \(pagePath === "\/privacy"\) \{[^}]*?const description = "([^"]+)"/);
  assert.equal(check?.[1], description);
});

test("the nine section IDs, titles and paragraphs match the reviewed copy in order", () => {
  assert.deepEqual(privacyPolicy.sections, [
    {
      id: "policy-scope",
      title: "政策適用範圍與資料處理主體",
      paragraphs: [
        "本政策適用於 Xplore Kaleidoscope 主站 https://www.xplorekaleidoscope.com 、活動頁 https://web.xplorekaleidoscope.com ，以及作品展示中心 https://showcase.xplorekaleidoscope.com 的公開頁面。",
        "個人資料蒐集者為 Xplore Kaleidoscope。",
        "本政策所稱聯絡信箱，為網站已公開的專案詢價信箱 system.xk2022@gmail.com。此信箱同時受理隱私權申請，隱私權申請窗口為 system.xk2022@gmail.com。",
      ],
    },
    {
      id: "data-collection",
      title: "資料蒐集範圍與來源",
      paragraphs: [
        "本網站是靜態網站，沒有由本站伺服器接收表單的後端，也沒有帳號註冊或檔案上傳。",
        "主站聯絡頁提供詢問草稿表單。您可以填寫稱呼、回覆 Email、服務方向與需求摘要。按下整理後，內容只在目前頁面預覽。您可以開啟郵件草稿，或複製詢問內容，再自行寄出。本站不會代您送出，也不會把這些欄位寫入瀏覽器持久儲存。重新整理或離開頁面後，需重新填寫。",
        "方案試算會把您選擇的服務、建置種類、加購項目與複雜度，保存在您瀏覽器的 localStorage，鍵名為 xk:quotation:v1。這些是方案選項，不是由本站建立的會員帳號。",
        "活動頁的需求整理工具只在目前頁面整理您輸入的品牌或專案名稱、對象、希望訪客採取的動作與補充說明，並可複製摘要。該頁的郵件連結只開啟您的郵件程式，不會把摘要自動寄出。",
        "當您瀏覽頁面時，提供網站的託管服務可能處理連線所需資料，例如 IP 位址、瀏覽器類型、請求時間與請求頁面。實際欄位、保存期間與處理地區：NOT_VERIFIED。",
        "若您自行寄信，我們會收到您在信中提供的 Email、稱呼與詢價內容。",
      ],
    },
    {
      id: "data-use",
      title: "資料用途與使用方式",
      paragraphs: [
        "若您寄來詢價，我們使用來信內容回覆專案詢問、說明服務範圍，並在您要求時處理隱私權申請。",
        "方案試算的本機選項只用於在同一瀏覽器保留您的試算選擇。",
        "託管服務處理連線資料，是為了傳送網頁及維持服務運作。本站目前不使用這些資料做廣告追蹤。",
        "我們不會透過本站表單自動蒐集您的輸入，因為草稿不會送到本站伺服器。",
      ],
    },
    {
      id: "retention",
      title: "利用期間、地區、對象及方式",
      paragraphs: [
        "期間：聯絡頁草稿只留在目前頁面。活動頁整理內容在重新整理後不保留。試算選項留在您的瀏覽器，直到您清除該網站資料或重設試算。來信內容保存至詢價或隱私權申請處理完成後 3 年，期滿後刪除。託管紀錄保存期間：NOT_VERIFIED。",
        "地區：網站由 GitHub Pages 提供、來信由 Gmail 郵件服務處理，可能於境外伺服器處理。",
        "對象：來信內容由負責回覆詢價的人員閱讀。託管服務為提供網頁而處理連線資料。我們目前不把網站瀏覽資料提供給分析或廣告服務。",
        "方式：以電子郵件人工閱讀與回覆。試算選項只在您的瀏覽器讀寫。本站不出售個人資料。",
      ],
    },
    {
      id: "third-parties",
      title: "第三方服務與外部連結",
      paragraphs: [
        "目前頁面不載入第三方分析、廣告或第三方嵌入內容。",
        "字體由本站提供。本次讀取的線上 HTML 未見向 Google Fonts 發出的字體網址。",
        "頁面上的外部連結，例如作品展示或其他網站，只有在您點擊後才會前往該網站。該網站的資料處理依其自身政策。",
        "您開啟郵件草稿後，郵件內容由您的郵件程式與郵件服務處理，並在您確認寄出後送達收件信箱。",
      ],
    },
    {
      id: "cookies-tracking",
      title: "Cookie、儲存與追蹤技術",
      paragraphs: [
        "目前不使用分析 Cookie，也不為追蹤目的寫入 Cookie。",
        "方案試算使用 localStorage 保存方案選項。這項儲存留在您的裝置，不用於跨站追蹤。",
        "複製信箱、詢問內容或試算摘要時，內容會寫入您裝置的剪貼簿。這是您按下複製後才發生，本站不會讀取剪貼簿中的其他內容。",
        "您可以在瀏覽器設定中清除本站的網站資料，以移除試算選項。",
      ],
    },
    {
      id: "your-rights",
      title: "隱私權相關權利與行使方式",
      paragraphs: [
        "依個人資料保護法第 3 條，您可以就您的個人資料行使下列權利：查詢或請求閱覽、請求製給複製本、請求補充或更正、請求停止蒐集、處理或利用、請求刪除。",
        "行使方式：請來信 system.xk2022@gmail.com，說明要行使的權利與相關詢價內容。此信箱作為隱私權窗口：system.xk2022@gmail.com。",
        "為避免誤交資料，我們可能請您確認來信地址與原詢價內容相符。",
        "若資料只存在您的瀏覽器，例如試算選項，您可以直接在該裝置清除，本站無法從伺服器代為讀取這些本機選項。",
      ],
    },
    {
      id: "privacy-contact",
      title: "是否提供資料及不提供的影響",
      paragraphs: [
        "您可以自行決定是否填寫詢問草稿或寄信。",
        "不提供稱呼、回覆 Email 或需求內容時，您仍可瀏覽網站與使用試算。我們可能無法透過來信回覆您的專案詢問。",
        "請勿在詢問內容或信件中提供帳號密碼、金鑰或其他敏感資料。",
      ],
    },
    {
      id: "policy-updates",
      title: "政策版本與更新",
      paragraphs: [
        "本政策版本：1.0。生效日期：",
        "若聯絡方式、本機儲存、託管方式或量測工具改變，我們會更新本頁內容與更新日期。",
        "更新後的政策自本頁所載生效日期起適用。",
      ],
    },
  ]);
});
