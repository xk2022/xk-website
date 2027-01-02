import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import test from "node:test";

import { privacyPageMetadata, privacyPolicy } from "../src/config/privacy.ts";

test("version 1.0 is published with the approved effective date", () => {
  assert.equal(privacyPolicy.status, "published");
  assert.equal(privacyPolicy.effectiveDate, "2027-01-02");
  assert.equal(privacyPolicy.version, "1.0");
  assert.equal(privacyPolicy.controllerName, "Xplore Kaleidoscope");
  assert.deepEqual(privacyPolicy.rightsContact, {
    label: "system.xk2022@gmail.com",
    href: "mailto:system.xk2022@gmail.com",
  });
});

test("privacy metadata matches the public SEO entry and Pages validation", () => {
  const description = "本政策說明 Xplore Kaleidoscope 網站如何處理與您有關的資料。";
  assert.equal(privacyPageMetadata.path, "/privacy");
  assert.equal(privacyPageMetadata.description, description);

  // Keep this check independent of the services and UI dependencies imported by seo.ts.
  const seo = readFileSync(new URL("../src/config/seo.ts", import.meta.url), "utf8");
  const entry = seo.match(/path:\s*"\/privacy",([^}]+)}/)?.[1];
  assert.ok(entry);
  assert.match(entry, /availability:\s*"public"/);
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
        "本政策適用的網站由 GitHub Pages 託管。當您瀏覽頁面時，無論您是否登入 GitHub，GitHub 都會基於安全目的記錄並儲存您的 IP 位址。GitHub 依其隱私權政策處理連線資料，詳情請見 GitHub Pages 的資料蒐集說明（https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection）及 GitHub 一般隱私權聲明（https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement）。",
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
        "期間：聯絡頁草稿只留在目前頁面。活動頁整理內容在重新整理後不保留。試算選項留在您的瀏覽器，直到您清除該網站資料或重設試算。來信內容保存至詢價或隱私權申請處理完成後 3 年，期滿後刪除。託管紀錄保存期間依 GitHub 一般隱私權聲明規定處理。請參閱 GitHub 一般隱私權聲明的 Security and Retention：https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement#security-and-retention",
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
        "主站使用的網站字體由本站提供，您瀏覽主站時，瀏覽器會直接從本站載入這些字體，不會為載入字體而連線至 Google Fonts。",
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
        "本政策版本：1.0。生效日期：2027-01-02",
        "若聯絡方式、本機儲存、託管方式或量測工具改變，我們會更新本頁內容與更新日期。",
        "更新後的政策自本頁所載生效日期起適用。",
      ],
    },
  ]);
});

test("CGC r2 body template changes only at the effective date", () => {
  const template = structuredClone(privacyPolicy.sections);
  const updates = template.find(({ id }) => id === "policy-updates");
  updates.paragraphs[0] = updates.paragraphs[0].replace(/生效日期：.*$/, "生效日期：<effectiveDate>");
  assert.equal(createHash("sha256").update(JSON.stringify(template)).digest("hex"),
    "cfddf853c8994e2152f27ddc4d6b8ebf46d99ef182a88a32e4a16a70858f3975");
});

const collectionUrls = [
  "https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection",
  "https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement",
];
const retentionUrl = "https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement#security-and-retention";

test("policy URLs occur only in the reviewed paragraphs", () => {
  const urls = privacyPolicy.sections.flatMap(({ id, paragraphs }) =>
    paragraphs.flatMap((text, index) =>
      (text.match(/https:\/\/[^\s）]+/gu) ?? []).map((url) => [id, index, url]),
    ),
  );
  assert.deepEqual(urls, [
    ["policy-scope", 0, "https://www.xplorekaleidoscope.com"],
    ["policy-scope", 0, "https://web.xplorekaleidoscope.com"],
    ["policy-scope", 0, "https://showcase.xplorekaleidoscope.com"],
    ...collectionUrls.map((url) => ["data-collection", 4, url]),
    ["retention", 0, retentionUrl],
  ]);
});

async function renderPolicy() {
  const { default: ts } = await import("typescript");
  const { createElement } = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const root = new URL("../src/", import.meta.url);
  const hooks = registerHooks({
    resolve(name, context, next) {
      if (name === "next/link") return next("next/link.js", context);
      if (!name.startsWith("@/")) return next(name, context);
      const extension = name.startsWith("@/components/") ? ".tsx" : ".ts";
      return next(new URL(name.slice(2) + extension, root).href, context);
    },
    load(url, context, next) {
      if (!url.endsWith(".tsx")) return next(url, context);
      const { outputText } = ts.transpileModule(readFileSync(new URL(url), "utf8"), {
        fileName: url,
        compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
      });
      return { format: "module", source: outputText, shortCircuit: true };
    },
  });
  try {
    const { PrivacyPolicy } = await import("../src/components/sections/privacy/privacy-policy.tsx");
    return renderToStaticMarkup(createElement(PrivacyPolicy));
  } finally {
    hooks.deregister();
  }
}

function anchors(html) {
  return Array.from(html.matchAll(/<a\b([^>]*)>(.*?)<\/a>/gs), ([, attrs, text]) => ({
    ...Object.fromEntries(Array.from(attrs.matchAll(/([\w-]+)="([^"]*)"/g), ([, key, value]) => [key, value])),
    text,
  }));
}

test("rendered policy preserves paragraphs and links only the approved references", async (t) => {
  try {
    import.meta.resolve("typescript");
  } catch (error) {
    if (error.code !== "ERR_MODULE_NOT_FOUND") throw error;
    return t.skip("Rendering requires frontend dependencies");
  }
  const html = await renderPolicy();
  const sections = Array.from(html.matchAll(/<section\b[^>]*\bid="([^"]+)"[^>]*>(.*?)<\/section>/gs));
  assert.deepEqual(sections.map(([, id]) => id), privacyPolicy.sections.map(({ id }) => id));
  const contact = privacyPolicy.rightsContact;
  assert.deepEqual(anchors(html).map(({ href }) => href), [
    "/modern", ...privacyPolicy.sections.map(({ id }) => `#${id}`),
    ...collectionUrls, retentionUrl, contact.href, "#policy-contents",
  ]);
  for (const [index, [, id, body]] of sections.entries()) {
    const { paragraphs } = privacyPolicy.sections[index];
    const texts = Array.from(body.matchAll(/<p\b[^>]*>(.*?)<\/p>/gs), ([, text]) => text.replace(/<[^>]+>/g, ""));
    if (id === "your-rights") assert.equal(texts.pop(), contact.label);
    if (id === "policy-updates") assert.equal(texts.pop(), "返回頁內目錄");
    assert.deepEqual(texts, paragraphs);
    const links = anchors(body);
    if (id === "your-rights") {
      assert.deepEqual(links.map(({ href, text }) => [href, text]), [[contact.href, contact.label]]);
    } else if (id === "policy-updates") {
      assert.deepEqual(links.map(({ href }) => href), ["#policy-contents"]);
    } else {
      const urls = id === "data-collection" ? collectionUrls : id === "retention" ? [retentionUrl] : [];
      assert.deepEqual(links.map(({ href, text, target, rel }) => [href, text, target, rel]),
        urls.map((url) => [url, url, "_blank", "noopener noreferrer"]));
      for (const link of links) assert.match(link.class, /(?:^|\s)underline(?:\s|$)/);
    }
  }
});
