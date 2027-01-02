#!/usr/bin/env python3
"""HTTP/HTML smoke for a root-served production build; Python 3 standard library only."""

import argparse
from collections import Counter
from datetime import datetime, timezone
import hashlib
from html.parser import HTMLParser
import json
from pathlib import Path
import platform
import re
import struct
import subprocess
import sys
from urllib.error import HTTPError, URLError
from urllib.parse import parse_qsl, unquote, urljoin, urlsplit, urlunsplit
from urllib.request import Request, urlopen
import xml.etree.ElementTree as ET


ROOT = Path(__file__).resolve().parent.parent
CONTRACT_PATH = ROOT / "scripts/fixtures/showcase-contract.json"
APPROVED_PAGES_DEPLOYMENT = {"origin": "https://www.xplorekaleidoscope.com", "basePath": ""}
VOID_TAGS = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"}
GATED_PRIVATE_404_ROUTES = frozenset({"/dev/design-system"})
PRIVATE_DESIGN_SYSTEM_MARKERS = ("讓每一個介面，說同一種品牌語言。", "XK / DESIGN SYSTEM / TASK 002")


def now():
    return datetime.now(timezone.utc).isoformat()


def normalized_absolute_http_url(reference):
    """Match explicit HTTP(S) destinations, never a root/protocol-relative link."""
    url = urlsplit(reference)
    if url.scheme.lower() not in {"http", "https"} or not url.netloc or not url.hostname or url.username or url.password:
        return None
    try:
        port = url.port
    except ValueError:
        return None
    scheme, host = url.scheme.lower(), url.hostname.lower()
    if ":" in host:
        host = "[" + host + "]"
    if port is not None and (scheme, port) not in {("http", 80), ("https", 443)}:
        host += ":" + str(port)
    return urlunsplit((scheme, host, url.path.removesuffix("/") or "/", url.query, url.fragment))


def mailto_errors(href, contract, expected_context=None):
    """Inspect a static draft URL only; never open a mail client or send Email."""
    errors = []
    try:
        url = urlsplit(href)
    except ValueError as error:
        return [str(error)]
    if url.scheme != "mailto" or url.netloc or url.fragment:
        errors.append("must use mailto without an authority or fragment")
    if unquote(url.path) != contract["ownerEmail"]:
        errors.append("recipient must be exactly the owner-approved Email")
    fields = parse_qsl(url.query, keep_blank_values=True)
    if sorted(key for key, _ in fields) != ["body", "subject"]:
        errors.append("only one static subject and body are allowed; no cc/bcc or extra recipients")
    values = dict(fields)
    subject, context = values.get("subject", ""), ""
    if subject != contract["mailtoSubject"]:
        prefix = contract["mailtoSubject"] + "｜"
        context = subject[len(prefix):] if subject.startswith(prefix) else ""
        if not context or context not in contract["servicePlanContexts"].values():
            errors.append("subject must use the general template or an approved static plan context")
    body = list(contract["mailtoBody"])
    if context:
        body.insert(1, "參考方案：" + context)
    if values.get("body") != contract["lineEnding"].join(body):
        errors.append("body must contain only the exact static prompts with CRLF line endings")
    if expected_context is not None and context != expected_context:
        errors.append("mail template and rendered plan context must agree")
    return errors


class Element:
    def __init__(self, tag, attrs=()):
        self.tag, self.attrs, self.children = tag, dict(attrs), []

    def all(self, tag=None):
        result = []
        for child in self.children:
            if isinstance(child, Element):
                if tag is None or child.tag == tag:
                    result.append(child)
                result.extend(child.all(tag))
        return result

    def text(self):
        if self.tag in {"script", "style"}:
            return ""
        return "".join(child.text() if isinstance(child, Element) else child for child in self.children)

    def raw_text(self):
        return "".join(child.raw_text() if isinstance(child, Element) else child for child in self.children)


class Document(HTMLParser):
    def __init__(self, html):
        super().__init__(convert_charrefs=True)
        self.root = Element("document")
        self.stack = [self.root]
        self.feed(html)
        self.close()

    def handle_starttag(self, tag, attrs):
        element = Element(tag, attrs)
        self.stack[-1].children.append(element)
        if tag not in VOID_TAGS:
            self.stack.append(element)

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID_TAGS:
            self.handle_endtag(tag)

    def handle_endtag(self, tag):
        for index in range(len(self.stack) - 1, 0, -1):
            if self.stack[index].tag == tag:
                self.stack = self.stack[:index]
                return

    def handle_data(self, data):
        self.stack[-1].children.append(data)



def portfolio_compatibility_identity(path, contract):
    for style, prefix in contract["stylePrefixes"].items():
        gateway = prefix + "/portfolio"
        if path == gateway:
            return {"style": style, "gateway": gateway, "entry": None}
        for entry in contract["entries"]:
            legacy = gateway + ("/showcases/" if entry["kind"] == "brand-showcase" else "/") + entry["slug"]
            if path == legacy:
                return {"style": style, "gateway": gateway, "entry": entry}
    return None


def compatibility_redirect_href(href, identity):
    if not isinstance(href, str) or not identity or not identity["entry"]:
        return False
    return href in {identity["gateway"] + "#" + identity["entry"]["hash"], identity["gateway"] + "/#" + identity["entry"]["hash"]}


def showcase_anchor_errors(anchor, contract):
    attrs, errors = anchor.attrs, []
    for key, expected in [("data-cross-site-cta", "showcase"), ("target", contract["target"]), ("rel", contract["rel"])]:
        if attrs.get(key) != expected:
            errors.append(key + " must be " + expected)
    if attrs.get("href") not in contract["publishedShowcaseHrefs"]:
        errors.append("href is not an exact source-verified public Showcase URL")
    if not re.search(r"新分頁|new tab", attrs.get("aria-label", ""), re.I):
        errors.append("accessible name must announce the new tab")
    errors.extend("unexpected " + key for key in ["ping", "download", "onclick"] if key in attrs)
    return errors


def portfolio_compatibility_errors(path, doc, contract):
    identity = portfolio_compatibility_identity(path, contract)
    if identity is None:
        return []
    errors, mains = [], doc.all("main")
    if len(mains) != 1:
        return ["requires exactly one usable main"]
    main = mains[0]
    if any(main.all(tag) for tag in ["article", "img", "form", "input", "textarea", "select"]):
        errors.append("legacy Portfolio must not duplicate galleries, screenshots or forms")
    for marker in [*contract["forbiddenExhibitionMarkers"], "data-showcase-id", "data-home-case-summary"]:
        if any(marker in element.attrs for element in main.all()):
            errors.append("retired exhibition marker " + marker)
    markers = lambda name: [element for element in main.all() if name in element.attrs]
    refresh = [element for element in doc.all("meta") if element.attrs.get("http-equiv", "").lower() == "refresh"]
    if identity["entry"] is None:
        if len(markers(contract["gatewayMarker"])) != 1 or markers(contract["redirectMarker"]):
            errors.append("root requires exactly one gateway and no deep redirect")
        links = [anchor for anchor in main.all("a") if contract["gatewayLinkMarker"] in anchor.attrs]
        if len(links) != 1 or links[0].attrs.get("href") != contract["hubHref"]:
            errors.append("root requires exactly one no-JavaScript Hub overview fallback")
        else:
            errors.extend(showcase_anchor_errors(links[0], contract))
        if refresh or markers(contract["fallbackMarker"]):
            errors.append("root must never auto-navigate away or duplicate a local fallback")
        for item_id in [*contract["rootAnchors"], *(entry["hash"] for entry in contract["entries"])]:
            if len([element for element in main.all() if element.attrs.get("id") == item_id]) != 1:
                errors.append("missing or duplicate compatibility anchor #" + item_id)
    else:
        if len(markers(contract["redirectMarker"])) != 1 or markers(contract["gatewayMarker"]):
            errors.append("deep route requires exactly one local redirect and no duplicate gateway")
        content = refresh[0].attrs.get("content", "") if len(refresh) == 1 else ""
        if len(refresh) != 1 or not content.startswith("0;url=") or not compatibility_redirect_href(content[6:], identity):
            errors.append("deep route must have one immediate exact same-site static redirect")
        links = [anchor for anchor in main.all("a") if contract["fallbackMarker"] in anchor.attrs]
        if len(links) != 1 or not compatibility_redirect_href(links[0].attrs.get("href"), identity) or links[0].attrs.get("href") != content[6:]:
            errors.append("one visible native fallback must match the static redirect exactly")
        else:
            if not links[0].text().strip():
                errors.append("fallback must be labelled")
            errors.extend("fallback has unexpected " + key for key in ["target", "ping", "download", "onclick"] if key in links[0].attrs)
        if any(anchor.attrs.get("data-cross-site-cta") == "showcase" for anchor in main.all("a")):
            errors.append("deep redirect must not duplicate remote entry links")
    return errors


def portfolio_promotion_errors(path, doc, contract, origin_url):
    """Only a literal native skip to the unique main is exempt from retired-route promotion."""
    identity = portfolio_compatibility_identity(path, contract)
    origin = urlsplit(origin_url)
    main_targets = [element for element in doc.all() if element.attrs.get("id") == "main-content"]
    valid_skip_target = len(main_targets) == 1 and main_targets[0].tag == "main"
    errors = []
    for anchor in doc.all("a"):
        attrs, href = anchor.attrs, anchor.attrs.get("href", "")
        if href == "#main-content" and valid_skip_target and not any(name in attrs for name in ["target", "ping", "download", "onclick"]):
            continue
        url = urlsplit(urljoin(origin_url.rstrip("/") + path + "/", href))
        same_site = (url.scheme, url.netloc) == (origin.scheme, origin.netloc) or (url.scheme in {"http", "https"} and url.hostname in {"www.xplorekaleidoscope.com", "xplorekaleidoscope.com"})
        if same_site and re.search(r"(?:^|/)portfolio(?:/|$)", url.path):
            if not (identity and identity["entry"] and contract["fallbackMarker"] in attrs and compatibility_redirect_href(href, identity)):
                errors.append(href)
    return errors

def modern_frame_errors(doc):
    errors = []
    for tag in ["header", "main", "footer", "h1"]:
        if len(doc.all(tag)) != 1:
            errors.append(f"expected exactly one {tag}")
    mains = doc.all("main")
    if len(mains) != 1 or mains[0].attrs.get("id") != "main-content":
        errors.append("main must be the #main-content skip-link destination")
    if len([anchor for anchor in doc.all("a") if anchor.attrs.get("href") == "#main-content"]) != 1:
        errors.append("expected exactly one skip link")
    if len([element for element in doc.all() if element.attrs.get("id") == "main-content"]) != 1:
        errors.append("expected exactly one #main-content ID")
    return errors


def serialized_private_markers(html, private_markers):
    return [marker for marker in private_markers if marker and any(value in html for value in [marker, json.dumps(marker, ensure_ascii=False)[1:-1], json.dumps(marker, ensure_ascii=True)[1:-1]])]


def gallery_style_links(links, expected_links):
    if len(expected_links) == 1 and expected_links[0] != "/":
        return [expected_links[0] if href == expected_links[0] + "/" else href for href in links]
    return links


def uses_gated_error_shell(path, doc):
    return path in GATED_PRIVATE_404_ROUTES and any(element.attrs.get("id") == "__next_error__" for element in doc.all("html"))


def gated_private_404_observation(path, html, private_markers):
    """Describe only the known Next.js error shell, never browser recovery."""
    doc = Document(html).root
    landmarks = {tag: len(doc.all(tag)) for tag in ["header", "main", "footer", "h1"]}
    landmarks["skipLink"] = len([anchor for anchor in doc.all("a") if anchor.attrs.get("href") == "#main-content"])
    landmarks["mainContentId"] = len([element for element in doc.all() if element.attrs.get("id") == "main-content"])
    shell_ids = [element.attrs.get("id") for element in doc.all("html")]
    leaked = serialized_private_markers(html, private_markers)
    errors = []
    if path not in GATED_PRIVATE_404_ROUTES:
        errors.append("route is not the approved gated private destination")
    if shell_ids != ["__next_error__"]:
        errors.append("expected the observed Next.js private-route error shell")
    if any(landmarks.values()):
        errors.append("expected zero raw frame landmarks in the Next.js error shell")
    if leaked:
        errors.append("private page content was serialized into the raw response")
    return {"path": path, "rawHtmlIds": shell_ids, "rawLandmarks": landmarks, "leakedPrivateMarkers": leaked,
            "ssrCompleteFrame": "N/A: Next.js error shell", "browserRecoveredFrame": "REQUIRED; not evaluated by HTTP smoke", "errors": errors}


def contact_draft_form_errors(doc, contract):
    """Validate only the approved pre-hydration Contact form, never a live draft."""
    errors = []
    forms = doc.all("form")
    sections = [element for element in doc.all("section") if element.attrs.get("id") == contract["sectionId"]]
    if len(forms) != 1:
        return ["Contact must contain exactly one local draft form"]
    form = forms[0]
    if len(sections) != 1 or form not in sections[0].all("form"):
        errors.append("the draft form must be inside its unique contact-form section")
    if form.attrs.get("data-contact-form-mode") != contract["mode"] or "novalidate" not in form.attrs:
        errors.append("the form must use email-draft mode and noValidate")
    for element in [form, *form.all()]:
        for attribute in contract["forbiddenAttributes"]:
            if attribute in element.attrs:
                errors.append("draft form must not contain attribute " + attribute)
    controls = [element for element in form.all() if element.tag in {"input", "select", "textarea"}]
    all_controls = [element for element in doc.all() if element.tag in {"input", "select", "textarea"}]
    if len(controls) != len(contract["controls"]) or all_controls != controls:
        errors.append("only the four approved controls may appear, all inside the draft form")
    labels = {element.attrs.get("for") for element in form.all("label")}
    for actual, expected in zip(controls, contract["controls"]):
        if actual.tag != expected["tag"]:
            errors.append(expected["id"] + " control tag is incorrect")
        for attribute in ["id", "type", "minlength", "maxlength", "autocomplete"]:
            if actual.attrs.get(attribute) != expected.get(attribute):
                errors.append(expected["id"] + " " + attribute + " differs from the approved contract")
        if ("required" in actual.attrs) != expected["required"] or "readonly" in actual.attrs or "disabled" in actual.attrs:
            errors.append(expected["id"] + " must retain its required/editable state")
        if expected["id"] not in labels:
            errors.append(expected["id"] + " must have an associated label")
        if actual.tag == "input" and actual.attrs.get("value", ""):
            errors.append("visitor values must not appear in the server-rendered form")
        if actual.tag == "textarea" and actual.raw_text():
            errors.append("a filled message or preview must not be server-rendered")
    selects = form.all("select")
    options = selects[0].all("option") if len(selects) == 1 else []
    if [element.attrs.get("value") for element in options] != ["", *contract["serviceIds"]]:
        errors.append("the service select must retain the empty choice and five approved service IDs")
    if any("selected" in element.attrs and element.attrs.get("value") for element in options):
        errors.append("a nonempty visitor service selection must not be server-rendered")
    submits = [element for element in form.all("button") if element.attrs.get("type", "submit") == "submit"]
    if len(submits) != 1 or "disabled" not in submits[0].attrs:
        errors.append("the sole preview submit must be inside the form and disabled before hydration")
    if not sections or not any(contract["noscriptText"] in element.text() for element in sections[0].all("noscript")):
        errors.append("the no-JavaScript Email alternative must remain visible in noscript")
    if any(element.attrs.get("id") in {"contact-inquiry-preview", "contact-inquiry-draft"} or "data-contact-draft-link" in element.attrs for element in doc.all()):
        errors.append("filled drafts, readonly previews and dynamic mailto links must not be server-rendered")
    return errors


def quotation_markup_errors(doc, contract, catalog):
    """A narrow SSR whitelist for local estimator controls, never a receiving form."""
    errors = []
    forbidden = {"action", "formaction", "method", "onsubmit", "formmethod", "formtarget", "form"}
    if doc.all("form") or doc.all("select") or any(forbidden.intersection(element.attrs) for element in doc.all()):
        errors.append("Quotation must not contain a form, select or outbound submission attributes")
    expected_ids = [*("quotation-service-" + item for item in contract["serviceIds"]),
                    *("quotation-build-" + item for item in contract["initialBuildIds"]),
                    *("quotation-complexity-" + item for item in contract["complexityIds"]), *contract["personalInputs"]]
    inputs = doc.all("input")
    if [element.attrs.get("id") for element in inputs] != expected_ids:
        errors.append("SSR inputs must be exactly the default four services, four builds, three complexities and two personal fields")
    if [element.attrs.get("id") for element in inputs if "checked" in element.attrs] != contract["initialCheckedIds"]:
        errors.append("SSR must select website/basic without a build or addon")
    disabled = {child for fieldset in doc.all("fieldset") if "disabled" in fieldset.attrs for child in fieldset.all()}
    labels = {element.attrs.get("for") for element in doc.all("label")}
    for element in inputs:
        item_id = element.attrs.get("id", "")
        if element not in disabled and "disabled" not in element.attrs:
            errors.append(item_id + " must remain disabled until hydration")
        if item_id not in labels:
            errors.append(item_id + " must have an associated label")
        if item_id in contract["personalInputs"]:
            if element.attrs.get("type") != "text" or element.attrs.get("maxlength") != contract["personalInputs"][item_id] or "name" in element.attrs or element.attrs.get("value", ""):
                errors.append(item_id + " must be empty, unnamed text with its approved length limit")
        else:
            group = "service" if item_id.startswith("quotation-service-") else "build" if item_id.startswith("quotation-build-") else "complexity"
            if element.attrs.get("type") != "radio" or element.attrs.get("name") != "quotation-" + group or element.attrs.get("value") != item_id.removeprefix("quotation-" + group + "-"):
                errors.append(item_id + " must retain its native radio group and value")
    summaries = doc.all("textarea")
    if len(summaries) != 1 or summaries[0].attrs.get("id") != contract["summaryId"] or "readonly" not in summaries[0].attrs or "name" in summaries[0].attrs:
        errors.append("only the unnamed readonly enquiry summary textarea is allowed")
    if any(element.attrs.get("type") != "button" for element in doc.all("button")):
        errors.append("Quotation may expose only type=button controls, never a submit action")
    estimator = [element for element in doc.all() if element.attrs.get("id") == "quotation-estimator"]
    if len(estimator) != 1 or estimator[0].attrs.get("data-quotation-ready") != "false":
        errors.append("the server-rendered estimator must be unhydrated")
    text = doc.text()
    if any(value not in text for value in contract["requiredText"]):
        errors.append("the estimator must identify its reference/non-quotation boundary")
    for item_id in contract["initialBuildIds"]:
        item = next((item for item in catalog["builds"] if item["id"] == item_id), None)
        if not item or item["reference"]["label"] not in text:
            errors.append(item_id + " must retain its visible price provenance label")
    for qr in contract["qrImages"]:
        images = [element for element in doc.all("img") if element.attrs.get("id") == qr["id"]]
        if [element.attrs.get("src") for element in images] != [qr["src"]]:
            errors.append(qr["id"] + " must use its fixed root image source")
    return errors


def image_dimensions(data):
    """Read real image headers, without a Pillow dependency or a full browser decoder."""
    if data.startswith(b"\x89PNG\r\n\x1a\n") and len(data) >= 24:
        return "PNG", *struct.unpack(">II", data[16:24])
    if data[:6] in {b"GIF87a", b"GIF89a"} and len(data) >= 10:
        return "GIF", *struct.unpack("<HH", data[6:10])
    if data.startswith(b"\xff\xd8"):
        offset = 2
        while offset + 9 < len(data):
            if data[offset] != 255:
                offset += 1
                continue
            while offset < len(data) and data[offset] == 255:
                offset += 1
            if offset >= len(data):
                break
            marker = data[offset]
            offset += 1
            if marker in {0x01, 0xD8, 0xD9} or 0xD0 <= marker <= 0xD7:
                continue
            length = int.from_bytes(data[offset:offset + 2], "big")
            if marker in {0xC0, 0xC1, 0xC2, 0xC3, 0xC5, 0xC6, 0xC7, 0xC9, 0xCA, 0xCB, 0xCD, 0xCE, 0xCF}:
                height, width = struct.unpack(">HH", data[offset + 3:offset + 7])
                return "JPEG", width, height
            if length < 2:
                break
            offset += length
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP" and len(data) >= 30:
        kind = data[12:16]
        if kind == b"VP8X":
            return "WEBP", 1 + int.from_bytes(data[24:27], "little"), 1 + int.from_bytes(data[27:30], "little")
        if kind == b"VP8 " and data[23:26] == b"\x9d\x01\x2a":
            return "WEBP", int.from_bytes(data[26:28], "little") & 0x3FFF, int.from_bytes(data[28:30], "little") & 0x3FFF
        if kind == b"VP8L" and data[20] == 0x2F:
            bits = int.from_bytes(data[21:25], "little")
            return "WEBP", (bits & 0x3FFF) + 1, ((bits >> 14) & 0x3FFF) + 1
    if b"<svg" in data[:1024]:
        svg = ET.fromstring(data)
        if svg.tag.split("}")[-1] == "svg":
            view_box = re.split(r"[\s,]+", svg.attrib.get("viewBox", "").strip())
            if len(view_box) == 4:
                return "SVG", float(view_box[2]), float(view_box[3])
            return "SVG", float(svg.attrib["width"].removesuffix("px")), float(svg.attrib["height"].removesuffix("px"))
    return None


class Smoke:
    def __init__(self, args):
        self.args = args
        self.started = now()
        self.completed = False
        self.results, self.cache, self.documents, self.image_observations = [], {}, {}, {}
        self.base = args.base_url.rstrip("/") + "/"
        parsed = urlsplit(self.base)
        if parsed.scheme not in {"http", "https"} or not parsed.netloc or parsed.query or parsed.fragment or parsed.username:
            raise ValueError("--base-url must be a plain HTTP(S) root URL")
        if parsed.path != "/":
            raise ValueError("--base-url must use the origin root; the retired /xk-website/ prefix is unsupported")
        self.origin = (parsed.scheme, parsed.netloc)
        self.base_path = parsed.path.rstrip("/")
        self.environment = {"python": platform.python_version(), "platform": platform.platform(), "baseUrl": self.base,
                            "basePath": self.base_path, "transport": "urllib.request (environment proxies honored)",
                            "externalSitesRequested": args.check_external, "sourceAssetsRequested": args.check_source_assets}
        self.contract = json.loads(CONTRACT_PATH.read_text())
        self.contact_contract = json.loads((ROOT / "scripts/fixtures/contact-contract.json").read_text())
        self.quotation_contract = json.loads((ROOT / "scripts/fixtures/quotation-contract.json").read_text())
        self.design_contract = json.loads((ROOT / "scripts/fixtures/design-collection-contract.json").read_text())
        self.portfolio_contract = json.loads((ROOT / "scripts/fixtures/portfolio-showcase-contract.json").read_text())
        self.presentation_routes = [{**route, "styleId": style_id} for style_id in ("heritage", "luxury")
                                    for route in self.design_contract[style_id + "Routes"]]
        self.self_canonical_paths = {route["path"] for route in self.presentation_routes}
        self.checked_canonicals = {}
        self.data = None
        self.external_destinations, self.unavailable_source_destinations = set(), set()
        self.gated_404_observations = []
        self.content_parity_diagnostics = []

    def check(self, item, expected, actual, notes="", required=True):
        self.results.append({"testId": f"SMOKE-{len(self.results) + 1:04d}", "item": item, "testedAt": now(),
                             "environment": self.base, "expected": expected, "actual": actual,
                             "status": "PASS" if actual == expected else "FAIL", "required": required, "notes": notes})

    def fetch(self, url):
        if url not in self.cache:
            try:
                with urlopen(Request(url, headers={"User-Agent": "XK-Website-Smoke/1.0"}), timeout=self.args.timeout) as response:
                    self.cache[url] = {"status": response.status, "headers": dict(response.headers), "body": response.read(8 * 1024 * 1024), "finalUrl": response.url}
            except HTTPError as error:
                self.cache[url] = {"status": error.code, "headers": dict(error.headers), "body": error.read(8 * 1024 * 1024), "finalUrl": error.url}
            except (URLError, OSError, ValueError) as error:
                self.cache[url] = {"status": None, "headers": {}, "body": b"", "finalUrl": url, "error": str(error)}
        return self.cache[url]

    def route_url(self, path):
        return self.base + path.lstrip("/") + ("/" if path != "/" and not path.endswith("/") else "")

    def design_identity(self, path):
        return next((route for route in [*self.design_contract["modernRoutes"], *self.presentation_routes] if route["path"] == path), None)

    def content_path(self, path):
        return next((route["canonicalPath"] for route in self.presentation_routes if route["path"] == path), path)

    def presentation_href(self, path, current_path):
        current = next((route for route in self.presentation_routes if route["path"] == current_path), None)
        if current:
            return next((route["path"] for route in self.presentation_routes if route["styleId"] == current["styleId"] and route["canonicalPath"] == path), path)
        return path

    def modern_footer_contract(self, path, doc):
        policy = self.design_contract["modernFooter"]
        footers = doc.all("footer")
        self.check(f"{path} one Modern bilingual Footer", 1, len(footers))
        if len(footers) != 1:
            return
        footer = footers[0]
        self.check(f"{path} exact Modern Footer marker", policy["marker"], footer.attrs.get("data-modern-footer"))
        columns = [element for element in footer.all() if "data-footer-column" in element.attrs]
        self.check(f"{path} approved Footer column order", [row["id"] for row in policy["columns"]], [element.attrs["data-footer-column"] for element in columns])
        self.check(f"{path} bilingual Footer headings", [row["label"] for row in policy["columns"]], [" ".join(element.text().split()) for element in footer.all("h2")])
        for row in policy["columns"]:
            if "ariaLabel" in row:
                actual = [element.attrs.get("aria-label") for element in columns if element.attrs["data-footer-column"] == row["id"]]
                self.check(f"{path} {row['id']} Footer accessible label", [row["ariaLabel"]], actual)
        self.check(f"{path} removed Footer navigation/provisional copy stays absent", [], re.findall(r"網站導覽|暫定|待確認", footer.text()))
        links = footer.all("a")
        internal = [anchor for anchor in links if anchor.attrs.get("href", "").startswith("/")]
        expected_paths = policy["internalPaths"] + [row["path"] for row in self.design_contract["modernServiceRoutes"]]
        published = self.data["privacyPolicy"]["status"] in {"published", "approved"}
        if published:
            expected_paths += ["/privacy"]
        self.check(f"{path} exact Footer internal links without duplicates", sorted(expected_paths), sorted(urlsplit(anchor.attrs["href"]).path.rstrip("/") or "/" for anchor in internal))
        malformed = [anchor.attrs["href"] for anchor in internal if anchor.attrs["href"].startswith("//") or urlsplit(anchor.attrs["href"]).query or urlsplit(anchor.attrs["href"]).fragment or urlsplit(anchor.attrs["href"]).path.endswith("//")]
        self.check(f"{path} Footer internal links have no authority, extra slash, query or legacy fragment", [], malformed)
        labels = policy["links"] + [{"path": row["path"], "label": row["footerLabel"]} for row in self.design_contract["modernServiceRoutes"]]
        if published:
            labels += [{"path": "/privacy", "label": policy["privacyLabel"]}]
        for row in labels:
            matched = [anchor for anchor in internal if (urlsplit(anchor.attrs["href"]).path.rstrip("/") or "/") == row["path"]]
            self.check(f"{path} exact bilingual Footer label {row['path']}", [row["label"]], [" ".join(anchor.text().split()) for anchor in matched])
            if "ariaLabel" in row:
                self.check(f"{path} Footer brand home accessible name", [row["ariaLabel"]], [anchor.attrs.get("aria-label") for anchor in matched])
        email = [anchor for anchor in links if anchor.attrs.get("href", "").startswith("mailto:") or "data-footer-contact-email" in anchor.attrs]
        self.check(f"{path} one approved raw Footer Email", 1, len(email))
        if len(email) == 1:
            anchor = email[0]
            self.check(f"{path} Footer Email exact recipient without data", ["true", "mailto:" + self.contact_contract["ownerEmail"]], [anchor.attrs.get("data-footer-contact-email"), anchor.attrs.get("href")])
            self.check(f"{path} Footer Email no target/side effects or draft marker", [], [name for name in ["target", "ping", "download", "onclick", "data-inquiry-state"] if name in anchor.attrs])
            self.check(f"{path} Footer Email visible bilingual label", True, all(text in anchor.text() for text in [self.contact_contract["ownerEmail"], "電子郵件", "Email"]))
            self.check(f"{path} raw Email marker remains unique and inside Footer", True, [element for element in doc.all("a") if "data-footer-contact-email" in element.attrs] == [anchor])
        hub = [anchor for anchor in links if anchor.attrs.get("href") == policy["hubHref"]]
        self.check(f"{path} exact approved Footer Showcase label", [policy["hubLabel"]], [" ".join(anchor.text().split()) for anchor in hub])
        self.check(f"{path} Footer Showcase exact new-tab and no-transfer contract", [], [error for anchor in hub for error in showcase_anchor_errors(anchor, self.portfolio_contract)])
        self.check(f"{path} Footer explains existing cross-site behavior", True, self.design_contract["crossSiteNavigation"]["externalNote"] in footer.text())
        remote = [anchor.attrs.get("href") for anchor in links if not anchor.attrs.get("href", "").startswith(("/", "mailto:"))]
        self.check(f"{path} Footer exact sole external destination", [policy["hubHref"]], remote)

    def scoped_navigation(self, path, doc, style=None):
        policy = self.design_contract["navigationScope"]
        if style is None:
            identity = self.design_identity(path) or {}
            style = identity.get("styleId", policy["galleryChromeStyle"] if path == self.design_contract["collectionRoute"]["path"] else "modern")
        style_routes = self.design_contract[style + "Routes"]
        expected_header = {route["path"] for route in style_routes if route["pageKey"] != "portfolio" and route["pageKey"] in policy["headerPageKeys"][style]}
        expected_footer = {route["path"] for route in style_routes if route["pageKey"] not in {"portfolio", "technical-project", "brand-showcase"}} | {self.design_contract["gatewayPath"]}
        if style == "modern":
            expected_footer = set(self.design_contract["modernFooter"]["internalPaths"]) | {route["path"] for route in self.design_contract["modernServiceRoutes"]}
            self.modern_footer_contract(path, doc)
        else:
            self.check(f"{path} retains original style Footer without Modern marker", [], [element.attrs["data-modern-footer"] for element in doc.all("footer") if "data-modern-footer" in element.attrs])
        if self.data["privacyPolicy"]["status"] in {"published", "approved"}:
            expected_footer.add("/privacy")
        switchers = [element for element in doc.all() if "data-design-switcher" in element.attrs
                     or "data-design-switcher-target" in element.attrs or element.attrs.get("aria-label") == "網站設計風格"
                     or "design-style-switcher" in element.attrs.get("class", "").split()]
        self.check(f"{path} has no rendered design style switcher", 0, len(switchers))

        def landmark_links(name):
            links = [(urlsplit(urljoin(self.route_url(path), anchor.attrs.get("href", ""))), (" ".join(anchor.text().split()) if name == "footer" else anchor.text().strip()))
                     for element in doc.all(name) for anchor in element.all("a")]
            return [(url, text) for url, text in links if (url.scheme, url.netloc) == self.origin
                    or (url.scheme in {"http", "https"} and url.hostname in {"www.xplorekaleidoscope.com", "xplorekaleidoscope.com"})]

        def internal_path(url):
            return url.path.rstrip("/") or "/"

        header_links = landmark_links("header")
        footer_links = landmark_links("footer")
        self.check(f"{path} Header links exactly to current-style primary pages", sorted(expected_header), sorted({internal_path(url) for url, _ in header_links}))
        self.check(f"{path} Footer lists only current-style routes plus root gateway", sorted(expected_footer), sorted({internal_path(url) for url, _ in footer_links}))
        if style == "modern":
            for service in self.design_contract["modernServiceRoutes"]:
                links = [(text, url.query, url.fragment) for url, text in footer_links if internal_path(url) == service["path"]]
                self.check(f"{path} Footer has one correctly labelled {service['slug']} service link", [(service["footerLabel"], "", "")], links)
        gateway_links = [(text, url.query, url.fragment) for url, text in footer_links if internal_path(url) == self.design_contract["gatewayPath"]]
        gateway_label = next(row["label"] for row in self.design_contract["modernFooter"]["links"] if row["path"] == "/") if style == "modern" else policy["gatewayLabel"]
        self.check(f"{path} Footer has one explicitly labelled root gateway link", [(gateway_label, "", "")], gateway_links)
        for landmark in ["header", "footer"]:
            entries = [anchor for section in doc.all(landmark) for anchor in section.all("a") if anchor.attrs.get("href") == self.portfolio_contract["hubHref"]]
            self.check(f"{path} {landmark} single Showcase item in each rendered navigation", 2 if landmark == "header" else 1, len(entries))
            self.check(f"{path} {landmark} unified Showcase label", [self.portfolio_contract["label"]] * len(entries), [" ".join(anchor.text().split()) for anchor in entries])
            self.check(f"{path} {landmark} accessible native new-tab handoff", [], [error for anchor in entries for error in showcase_anchor_errors(anchor, self.portfolio_contract)])

    def cross_site_navigation(self, path, doc):
        policy = self.portfolio_contract
        destinations = {href: "showcase" for href in policy["publishedShowcaseHrefs"]}
        destinations[policy["servicePreviewHref"]] = "service-preview"
        hosts, links = {urlsplit(href).hostname for href in destinations}, []
        for anchor in doc.all("a"):
            attrs, href = anchor.attrs, anchor.attrs.get("href", "")
            if urlsplit(urljoin(self.route_url(path), href)).hostname not in hosts and "data-cross-site-cta" not in attrs:
                continue
            links.append(attrs)
            self.check(f"{path} approved exact cross-site URL {href}", True, href in destinations)
            self.check(f"{path} correct cross-site CTA marker {href}", destinations.get(href), attrs.get("data-cross-site-cta"))
            if destinations.get(href) == "showcase":
                self.check(f"{path} accessible native new-tab Showcase without data transfer {href}", [], showcase_anchor_errors(anchor, policy))
            else:
                self.check(f"{path} service preview preserves the official-site tab without data transfer {href}", ["_blank", "noopener noreferrer", []], [attrs.get("target"), attrs.get("rel"), [attr for attr in ["ping", "download", "onclick"] if attr in attrs]])
                self.check(f"{path} service preview announces the new tab {href}", True, bool(re.search(r"新分頁|new tab", attrs.get("aria-label", ""), re.I)))
        if links:
            self.check(f"{path} explains new-tab behavior and retained official-site state", True, policy["externalNote"] in doc.text())

    def portfolio_summary_scope(self, path, doc):
        policy, home_policy = self.portfolio_contract, self.design_contract["homeFeatured"]
        is_home = self.content_path(path) == "/modern" and path.rstrip("/") != "/modern"
        self.check(f"{path} no duplicated Portfolio exhibition cards", [], [element.attrs["data-case-summary"] for element in doc.all() if "data-case-summary" in element.attrs])
        expected_home = home_policy["legacyFeaturedIds"] + home_policy["approvedFeaturedIds"]
        home_tags = [(element.attrs.get("data-showcase-id", element.attrs.get("data-featured-case-id")), element.attrs["data-home-case-summary"])
                     for element in doc.all() if "data-home-case-summary" in element.attrs]
        self.check(f"{path} only reviewed concise Home summaries remain", [(item, "true") for item in expected_home] if is_home else [], home_tags)
        featured_ids = [element.attrs["data-featured-case-id"] for element in doc.all() if "data-featured-case-id" in element.attrs]
        self.check(f"{path} no fabricated unapproved catalog entries", home_policy["approvedFeaturedIds"] if is_home else [], featured_ids)
        identity = portfolio_compatibility_identity(path, policy)
        promotion_errors = portfolio_promotion_errors(path, doc, policy, self.base)
        self.check(f"{path} no navigation or CTA promotes retired local Portfolio routes", [], promotion_errors)
        if identity:
            self.check(f"{path} exact static compatibility gateway or redirect", [], portfolio_compatibility_errors(path, doc, policy))
        if not is_home:
            return
        self.check(f"{path} selective Home case limit", True, len(expected_home) <= home_policy["maximumCases"])
        sections = [element for element in doc.all("section") if element.attrs.get("id") == home_policy["sectionId"]]
        self.check(f"{path} one featured Home section", 1, len(sections))
        if not sections:
            return
        section = sections[0]
        links = section.all("a")
        self.check(f"{path} one unified Showcase Hub handoff in Home section", 1, len([anchor for anchor in links if anchor.attrs.get("href") == policy["hubHref"]]))
        self.check(f"{path} reviewed Home cards stay selective and ordered", home_policy["legacyFeaturedIds"], [item.attrs["data-showcase-id"] for item in section.all("article") if "data-showcase-id" in item.attrs])
        approved = {policy["hubHref"], *(entry["href"] for entry in self.data["showcases"]["websiteShowcases"] if entry["id"] in home_policy["legacyFeaturedIds"])}
        self.check(f"{path} Home links only to verified Showcase destinations", [], [anchor.attrs.get("href") for anchor in links if anchor.attrs.get("href") not in approved])

    def solution_case_scope(self, path, doc):
        policy = self.portfolio_contract
        is_solutions = self.content_path(path) == "/solutions"
        groups = [element for element in doc.all() if "data-solution-showcase-links" in element.attrs]
        rows = [element for element in doc.all() if "data-solution-case-id" in element.attrs]
        expected_groups = list(policy["solutions"]) if is_solutions else []
        self.check(f"{path} four lightweight Showcase handoffs scoped to Solutions", expected_groups, [group.attrs["data-solution-showcase-links"] for group in groups])
        self.check(f"{path} related-work landmarks retain their exact scope", expected_groups, [element.attrs["data-solution-case-group"] for element in doc.all() if "data-solution-case-group" in element.attrs])
        self.check(f"{path} no duplicate case cards or planned-project links", [], [row.attrs["data-solution-case-id"] for row in rows])
        if not is_solutions:
            return
        for group in groups:
            group_id = group.attrs["data-solution-showcase-links"]
            self.check(f"{path} {group_id} accurate handoff heading", True, "相關作品｜Related Showcase" in group.text())
            self.check(f"{path} {group_id} exact source-verified Showcase destinations", policy["solutions"].get(group_id, []), [anchor.attrs.get("href") for anchor in group.all("a")])
            self.check(f"{path} {group_id} handoff has no screenshots or duplicate exhibition articles", [0, 0], [len(group.all("img")), len(group.all("article"))])
            solutions = [element for element in doc.all("article") if element.attrs.get("id") == "solution-" + group_id]
            self.check(f"{path} {group_id} keeps its proper solution anchor and handoff", True, len(solutions) == 1 and group in solutions[0].all())
            if not solutions:
                continue
            destinations = [urlsplit(urljoin(self.route_url(path), anchor.attrs.get("href", ""))) for anchor in solutions[0].all("a")]
            normalized = [url.path.rstrip("/") + ("#" + url.fragment if url.fragment else "") for url in destinations]
            expected = [self.base_path + self.presentation_href("/services", path) + "#" + service for service in self.design_contract["solutionCases"]["serviceIds"][group_id]]
            expected += [self.base_path + self.presentation_href("/modern", path) + "#contact"]
            self.check(f"{path} {group_id} retains same-style service and enquiry links", [], [href for href in expected if href not in normalized])

    def uses_legacy_project_path(self, url):
        website_origins = {self.origin, ("https", "www.xplorekaleidoscope.com"), ("https", "xplorekaleidoscope.com"), ("https", "xk2022.github.io")}
        normalized = urlsplit(normalized_absolute_http_url(url.geturl()) or url.geturl())
        return (normalized.scheme, normalized.netloc) in website_origins and bool(re.match(r"^/xk-website(?:/|$)", unquote(normalized.path)))

    def source_contract(self):
        script = """
import * as showcases from './src/config/website-showcases.ts';
import {seoPages,seoProtectionPolicy} from './src/config/seo.ts';
import {siteConfig} from './src/config/site.ts';
import {pagesDeployment} from './src/config/deployment.ts';
import * as contact from './src/config/contact.ts';
import * as inquiry from './src/config/inquiry.ts';
import {contactInquiry} from './src/config/contact-inquiry.ts';
import * as contactDraft from './src/lib/contact-inquiry.ts';
import {quotationCatalog,quotationSources} from './src/config/quotation.ts';
import {privacyPolicy,privacyDraftMarker} from './src/config/privacy.ts';
import {ServiceRegistry} from './src/config/service-registry.ts';
import {portfolioCompatibilityEntries,showcaseHubHref,showcaseExternalNote,showcaseNavigationLabel} from './src/config/portfolio-compatibility.ts';
console.log(JSON.stringify({showcases,seoPages,seoProtectionPolicy,siteConfig,pagesDeployment,contact,inquiry,contactInquiry,contactDraftExports:Object.keys(contactDraft),quotationCatalog,quotationSources,privacyPolicy,privacyDraftMarker,ServiceRegistry,portfolioCompatibilityEntries,showcaseHubHref,showcaseExternalNote,showcaseNavigationLabel}));
"""
        result = subprocess.run(["node", "--input-type=module", "-e", script], cwd=ROOT, capture_output=True, text=True)
        self.check("Native Node.js source import exits successfully", 0, result.returncode, result.stderr.strip())
        if result.returncode:
            return False
        self.data = json.loads(result.stdout)
        self.environment["node"] = subprocess.run(["node", "--version"], capture_output=True, text=True, check=True).stdout.strip()
        sources = ["scripts/smoke-website.py", "scripts/fixtures/showcase-contract.json", "scripts/fixtures/contact-contract.json", "src/config/website-showcases.ts", "src/config/seo.ts", "src/config/site.ts", "src/config/deployment.ts", "src/config/privacy.ts", "src/config/contact.ts", "src/config/inquiry.ts", "src/config/services.ts", *self.contact_contract["draftForm"]["sourceFiles"]]
        quotation_files = []
        for source in self.quotation_contract["sourceRoots"]:
            path = ROOT / source
            quotation_files.extend([path] if path.is_file() else sorted(item for item in path.rglob("*") if item.suffix in {".ts", ".tsx", ".css"}))
        sources.extend(["scripts/fixtures/quotation-contract.json", *(str(path.relative_to(ROOT)) for path in quotation_files)])
        # Inventory moved route entries from the actual app tree; never keep an
        # obsolete pre-group path or silently omit a newly introduced boundary.
        sources.extend(str(path.relative_to(ROOT)) for path in sorted((ROOT / "src/app").rglob("*")) if path.suffix in {".ts", ".tsx", ".css"})
        sources.extend(["scripts/fixtures/design-collection-contract.json", "src/config/design-collection.ts", "src/lib/design-collection/routes.ts", "src/lib/design-collection/metadata.ts",
                        "src/config/content/website-copy.json", "src/config/content/featured-cases.json", "src/config/content/showcase-link-contract.json",
                        "src/config/design-navigation.json"])
        sources.extend(str(path.relative_to(ROOT)) for path in sorted((ROOT / "src/components/sections/portfolio").rglob("*")) if path.suffix in {".ts", ".tsx", ".css"})
        sources.extend(str(path.relative_to(ROOT)) for path in sorted((ROOT / "src/components/design-collection").rglob("*")) if path.suffix in {".ts", ".tsx", ".css"})
        sources.extend(str(path.relative_to(ROOT)) for path in sorted((ROOT / "src/design-systems").rglob("*")) if path.suffix in {".ts", ".tsx", ".css"})
        sources.extend(["src/config/navigation.ts", "src/components/layout/site-footer.tsx", "src/config/service-registry.ts", "src/config/portfolio-compatibility.ts", "scripts/fixtures/portfolio-showcase-contract.json"])
        sources.extend(str(path.relative_to(ROOT)) for path in sorted((ROOT / "src/components/sections/services").rglob("*")) if path.suffix in {".ts", ".tsx", ".css"})
        self.environment["sourceSha256"] = {name: hashlib.sha256((ROOT / name).read_bytes()).hexdigest() for name in sources}
        config = self.data["showcases"]
        entries = config["websiteShowcases"]
        self.check("PTF-001 independent exact legacy-to-published-Showcase map", self.portfolio_contract["entries"], self.data["portfolioCompatibilityEntries"])
        self.check("PTF-001 exact unified Hub copy", [self.portfolio_contract["hubHref"], self.portfolio_contract["externalNote"], self.portfolio_contract["label"]], [self.data["showcaseHubHref"], self.data["showcaseExternalNote"], self.data["showcaseNavigationLabel"]])
        for page in self.portfolio_contract["metadata"]:
            self.check("PTF-001 independently reviewed migration metadata " + page["path"], page, next((entry for entry in self.data["seoPages"] if entry["path"] == page["path"]), None))
        self.check("OW-002 approved catalog remains empty until new publication authorization", self.design_contract["portfolioSummary"]["approvedFeaturedIds"],
                   [entry["caseId"] for entry in json.loads((ROOT / "src/config/content/featured-cases.json").read_text())["cases"]])
        self.check("OW-002 Showcase link approvals remain empty", [],
                   json.loads((ROOT / "src/config/content/showcase-link-contract.json").read_text())["entries"])
        self.check("Independent approved www root deployment", APPROVED_PAGES_DEPLOYMENT, self.data["pagesDeployment"])
        self.check("Independent approved brand metadata origin", APPROVED_PAGES_DEPLOYMENT["origin"], self.data["siteConfig"]["url"])
        self.check("Smoke target uses the deployment root", APPROVED_PAGES_DEPLOYMENT["basePath"], self.base_path)
        for logo in self.design_contract["heritageLogos"].values():
            self.check("Original Heritage Logo source asset " + logo["src"], logo["sha256"], hashlib.sha256((ROOT / "public" / logo["src"].lstrip("/")).read_bytes()).hexdigest())
        quotation = self.quotation_contract
        catalog = self.data["quotationCatalog"]
        self.check("Independent quotation reference-publication boundary", quotation["publication"], catalog["publication"])
        for key, expected in [("services", quotation["serviceIds"]), ("builds", quotation["buildIds"]), ("addons", quotation["addonIds"]), ("complexities", quotation["complexityIds"])]:
            self.check("Independent quotation " + key + " inventory", expected, [item["id"] for item in catalog[key]])
        self.check("Quotation retains only five formal product codes", sorted(quotation["productCodes"]), sorted({item["code"] for item in catalog["builds"]}))
        for item_id, price in quotation["criticalPrices"].items():
            item = next((item for item in catalog["builds"] if item["id"] == item_id), {})
            self.check("Independent source-price decision for " + item_id, price, item.get("price"))
        annual = [item for item in catalog["addons"] if item["billing"] == "annual"]
        self.check("Independent annually assessed service inventory", quotation["annualQuoteIds"], [item["id"] for item in annual])
        self.check("Annual prices remain assessed separately rather than annualized", True, all(item["price"]["kind"] == "quote" for item in annual))
        self.check("Complexity catalog adds no price multiplier", [], [key for item in catalog["complexities"] for key in item if re.search(r"multiplier|factor|price", key, re.I)])
        source_ids = {item["id"] for item in self.data["quotationSources"]}
        self.check("All estimator prices retain an attributable reference label", [], [item["id"] for item in [*catalog["builds"], *catalog["addons"]] if not item["reference"]["label"].strip() or item["reference"]["sourceId"] not in source_ids])
        for path in quotation_files:
            source = str(path.relative_to(ROOT))
            content = path.read_text()
            self.check(source + " has no outbound/logging/unsupported-storage API", [], [match.group() for pattern in [*quotation["networkPatterns"], *quotation["forbiddenStoragePatterns"]] for match in re.finditer(pattern, content)], "Supplemental source inspection; browser persistence and PII tests remain separate.")
            if source == quotation["storageFile"]:
                self.check("Quotation storage retains its sole key", True, '"' + quotation["storageKey"] + '"' in content)
                self.check("Quotation storage excludes personal fields and clearing unrelated data", [], re.findall(r"\b(?:customerName|projectName)\b|\.clear\s*\(", content))
            else:
                self.check(source + " leaves LocalStorage to the selection module", False, bool(re.search(r"\blocalStorage\b", content)))
        approved = self.contact_contract
        draft = approved["draftForm"]
        self.check("Independent Contact local-draft mode", draft["mode"], self.data["contactInquiry"]["mode"])
        self.check("Independent Contact draft field limits", draft["limits"], {key: self.data["contactInquiry"]["limits"].get(key) for key in draft["limits"]})
        self.check("Independent Contact draft service registry IDs", draft["serviceIds"], [item["id"] for item in self.data["contactInquiry"]["services"]])
        self.check("Native local-draft helper exports", ["createContactInquiryDraft", "validateContactInquiry"], sorted(self.data["contactDraftExports"]))
        for source in draft["sourceFiles"]:
            content = (ROOT / source).read_text()
            self.check(f"{source} contains no network/persistent-storage API references", [], [match.group() for pattern in draft["forbiddenSourcePatterns"] for match in re.finditer(pattern, content)], "Supplemental source inspection; browser network/storage and no-JavaScript behavior require separate testing.")
        for source in sorted(path for style_id in ("heritage", "luxury") for path in (ROOT / "src/components/design-collection" / style_id).rglob("*")):
            if source.suffix not in {".ts", ".tsx"}:
                continue
            content = source.read_text()
            patterns = [*quotation["networkPatterns"], *quotation["forbiddenStoragePatterns"], r"\blocalStorage\s*[.\[]"]
            self.check(f"{source.relative_to(ROOT)} adds no receiving/network or persistence API", [], [match.group() for pattern in patterns for match in re.finditer(pattern, content)], "Supplemental source inspection; existing shared controllers still require browser PII/network verification.")
        self.check("Local draft does not add a receiving API route", [], [str(path.relative_to(ROOT)) for path in (ROOT / "src/app").rglob("route.*") if re.fullmatch(r"route\.[cm]?[jt]sx?", path.name)])
        action = self.data["inquiry"]["inquiryAction"]
        self.check("Independent owner-approved Email registry", ["mailto:" + approved["ownerEmail"]], [channel["href"] for channel in self.data["contact"]["verifiedContactChannels"]])
        self.check("Owner-approved direct enquiry state", approved["inquiryState"], action["state"])
        self.check("Owner-approved enquiry label", approved["inquiryLabel"], action["label"])
        self.check("Independent static enquiry template", {"subject": approved["mailtoSubject"], "fields": approved["mailtoFields"]}, self.data["inquiry"]["inquiryEmailTemplate"])
        self.check("Configured enquiry action opens the static general Email draft", [], mailto_errors(action["href"], approved, ""))
        self.check("Enquiry description distinguishes opening from sending", True, "開啟郵件程式" in action["description"] and "自行寄出" in action["description"] and "不會代為寄信" in action["description"])
        # GitHub Pages projects can share the deployment origin. Only explicit,
        # reviewed absolute destinations may bypass this website's base path.
        self.external_destinations = {
            normalized_absolute_http_url(href)
            for entry in entries
            for href in [entry.get("href") if entry.get("availability", "available") == "available" else None,
                         entry.get("attribution", {}).get("href")]
            if href
        } - {None}
        self.unavailable_source_destinations = {
            normalized_absolute_http_url(entry["sourceHref"])
            for entry in entries
            if entry.get("availability", "available") != "available" and entry.get("sourceHref")
        } - {None}
        expected_ids = self.contract["brandOrder"] + self.contract["templateIds"]
        self.check("Independent approved showcase inventory and order", expected_ids, [entry["id"] for entry in entries])
        self.check("Unique showcase IDs", len(entries), len({entry["id"] for entry in entries}))
        self.check("Independent featured selection", self.contract["featuredIds"], config["showcaseSettings"]["featuredIds"])
        self.check("Independent brand order setting", self.contract["brandOrder"], config["showcaseSettings"]["brandOrder"])
        self.check("Independent presentation classification", self.contract["presentationById"], {entry["id"]: entry["presentation"] for entry in entries})
        self.check("Independent unavailable source inventory", self.contract["referenceOnlyIds"], [entry["id"] for entry in entries if entry.get("availability") == "reference-only"])
        self.check("All reviewed brand entries remain available", self.contract["brandOrder"], [entry["id"] for entry in entries if entry["kind"] == "brand-demo" and entry.get("availability", "available") == "available"])
        for entry in entries:
            state = entry.get("availability", "available")
            self.check(f"{entry['id']} state is supported", True, state in {"available", "preparing", "reference-only"})
            self.check(f"{entry['id']} href/image availability gate", state == "available", bool(entry.get("href")) and bool(entry.get("image")))
            if state != "available":
                self.check(f"{entry['id']} unavailable fields remain null", [None, None], [entry.get("href"), entry.get("image")])
            if state == "reference-only":
                self.check(f"{entry['id']} keeps source attribution for review", True, bool(entry.get("sourceHref")) and bool(entry.get("attribution")))
        self.check("Protected SEO policy remains explicit", {"mode": "protected", "publishSitemap": False}, self.data["seoProtectionPolicy"])
        self.check("Privacy publication status", "published", self.data["privacyPolicy"]["status"])
        self.public_pages = [page for page in self.data["seoPages"] if page["availability"] == "public"]
        shared_paths = self.contract["existingPublicPaths"] + ["/portfolio/showcases/" + item for item in self.contract["brandOrder"]] + [self.quotation_contract["path"], self.design_contract["collectionRoute"]["path"]] + [route["path"] for route in self.presentation_routes]
        services = self.design_contract["modernServiceRoutes"]
        expected_paths = shared_paths + [service["path"] for service in services]
        self.check("Independent approved three-series and gateway route count", 38, len(self.design_contract["publishedPaths"]))
        self.check("Independent shared publication and content inventories agree", sorted(self.design_contract["publishedPaths"]), sorted(shared_paths))
        self.check("Independent Modern-only service count", 5, len(services))
        self.check("Shared pages and Modern-only services have exactly 43 distinct paths", 43, len(set(expected_paths)))
        expected_paths.append("/privacy")
        self.check("Independent public route inventory", sorted(expected_paths), sorted(page["path"] for page in self.public_pages))
        self.check("Service slug, legacy ID and path mapping", [{key: service[key] for key in ("slug", "serviceId", "path")} for service in services],
                   [{key: service[key] for key in ("slug", "serviceId", "path")} for service in self.data["ServiceRegistry"]])
        for service in services:
            self.check(service["path"] + " retains independently approved SEO copy", {**{key: service[key] for key in ("path", "title", "description")}, "availability": "public"},
                       next((page for page in self.public_pages if page["path"] == service["path"]), None))
        self.check("Service pages retain empty approved case lists", [[] for _ in services], [service["featuredCases"] for service in self.data["ServiceRegistry"]])
        gallery = self.design_contract["collectionRoute"]
        self.check("Gallery retains its independently approved SEO copy", {"path": gallery["path"], "title": gallery["title"], "description": gallery["description"], "availability": "public"}, next((page for page in self.public_pages if page["path"] == gallery["path"]), None))
        self.check("SEO route paths are unique", len(self.data["seoPages"]), len({page["path"] for page in self.data["seoPages"]}))
        return True

    def canonical_coverage(self):
        modern_paths = {route["path"] for route in self.design_contract["modernRoutes"]}
        checked = self.self_canonical_paths.intersection(self.checked_canonicals)
        self.check("All 24 presentation canonicals checked", 24, len(checked))
        self.check("Exact presentation canonical coverage", sorted(self.self_canonical_paths), sorted(checked))
        urls = {self.checked_canonicals[path] for path in checked | modern_paths if path in self.checked_canonicals}
        self.check("24 presentation and 12 Modern canonicals are all distinct", 36, len(urls))

    def metadata(self, path, doc):
        page = next(page for page in self.public_pages if page["path"] == path)
        heads = doc.all("head")
        self.check(f"{path} has exactly one head", 1, len(heads))
        if not heads:
            return
        head = heads[0]
        self.check(f"{path} exact decoded head title", [page["title"]], [element.text() for element in head.all("title")])
        def metadata(key, value, target="content"):
            return [element.attrs.get(target) for element in head.all() if element.tag in {"meta", "link"} and element.attrs.get(key) == value]
        canonical_path = path if path in self.self_canonical_paths else self.content_path(path)
        canonical = self.data["siteConfig"]["url"].rstrip("/") + canonical_path
        presentation_url = self.data["siteConfig"]["url"].rstrip("/") + ("/" if path == "/" else path)
        expected = [("name", "description", page["description"]), ("property", "og:title", page["title"]),
                    ("property", "og:description", page["description"]), ("property", "og:url", presentation_url),
                    ("property", "og:site_name", self.data["siteConfig"]["name"]), ("property", "og:locale", "zh_TW"),
                    ("property", "og:type", "website"), ("name", "twitter:card", "summary"),
                    ("name", "twitter:title", page["title"]), ("name", "twitter:description", page["description"])]
        for key, name, value in expected:
            actual = metadata(key, name)
            raw_actual = actual
            if name == "og:url":
                equivalent = {presentation_url, presentation_url[:-1] if presentation_url.endswith("/") else presentation_url + "/"}
                actual = [presentation_url if item in equivalent else item for item in actual]
            self.check(f"{path} exact {name}", [value], actual,
                       notes=f"Next.js root/trailingSlash URL serialization; raw values: {raw_actual!r}" if actual != raw_actual else "")
        actual_canonical = metadata("rel", "canonical", "href")
        if path in self.self_canonical_paths:
            links = [link.attrs.get("href") for link in head.all("link") if link.attrs.get("rel") == "canonical"]
            self.check(f"{path} one self canonical link matching og:url", metadata("property", "og:url"), links)
        if len(actual_canonical) == 1 and actual_canonical[0]:
            self.checked_canonicals[path] = actual_canonical[0]
        raw_canonical = actual_canonical
        equivalent = {canonical, canonical[:-1] if canonical.endswith("/") else canonical + "/"}
        actual_canonical = [canonical if item in equivalent else item for item in actual_canonical]
        self.check(f"{path} exact canonical", [canonical], actual_canonical,
                   notes=f"Next.js root/trailingSlash URL serialization; raw values: {raw_canonical!r}" if actual_canonical != raw_canonical else "")
        directives = metadata("name", "robots")
        self.check(f"{path} one robots metadata entry", 1, len(directives))
        self.check(f"{path} protected robots directives", ["nofollow", "noindex"], sorted(re.split(r"[,\s]+", directives[0].lower().strip())) if directives else [])
        forbidden = [element.attrs for element in head.all() if "hreflang" in element.attrs or re.match(r"^(?:og:image|twitter:(?:image|site|creator))(?::|$)", element.attrs.get("name", element.attrs.get("property", "")))]
        self.check(f"{path} no unapproved metadata fields", [], forbidden)
        scripts = [element.raw_text() for element in doc.all("script") if element.attrs.get("type") == "application/ld+json"]
        self.check(f"{path} one minimal JSON-LD script", 1, len(scripts))
        if len(scripts) == 1:
            expected_ld = {"@context": "https://schema.org", "@type": "WebSite", "name": self.data["siteConfig"]["name"], "url": self.data["siteConfig"]["url"].rstrip("/") + "/", "inLanguage": "zh-TW"}
            try:
                actual_ld = json.loads(scripts[0])
            except ValueError:
                actual_ld = scripts[0]
            self.check(f"{path} truthful minimal WebSite JSON-LD", expected_ld, actual_ld)
            self.check(f"{path} JSON-LD HTML escaping", False, "<" in scripts[0])
        self.check(f"{path} HTML language", ["zh-TW"], [element.attrs.get("lang") for element in doc.all("html")])

    def cards(self, path, doc):
        content_path = self.content_path(path)
        config = self.data["showcases"]
        articles = [element for element in doc.all("article") if "data-showcase-id" in element.attrs]
        expected_ids = self.contract["featuredIds"] if content_path == "/modern" else []
        # Featured cards retain the approved brand order, independently of the selection-list order.
        if content_path == "/modern":
            expected_ids = [item for item in self.contract["brandOrder"] if item in expected_ids]
        if path.rstrip("/") == "/modern":
            expected_ids = []
        self.check(f"{path} rendered card inventory/order", expected_ids, [element.attrs["data-showcase-id"] for element in articles])
        for card in articles:
            item_id = card.attrs["data-showcase-id"]
            entry = next((entry for entry in config["websiteShowcases"] if entry["id"] == item_id), None)
            if entry is None:
                continue
            state = entry.get("availability", "available")
            self.check(f"{path} {item_id} card state", state, card.attrs.get("data-showcase-state"))
            self.check(f"{path} {item_id} presentation data", entry["presentation"], card.attrs.get("data-showcase-presentation"))
            self.check(f"{path} {item_id} visible presentation label", True, config["presentationLabels"][entry["presentation"]] in card.text())
            self.check(f"{path} {item_id} visible availability label", True, config["showcaseStateLabels"][state] in card.text())
            hrefs = [element.attrs.get("href") for element in card.all("a")]
            images = card.all("img")
            if state == "available":
                self.check(f"{path} {item_id} public showcase link", True, entry["href"] in hrefs)
                self.check(f"{path} {item_id} preview URL", [self.base_path + entry["image"]["src"]], [element.attrs.get("src") for element in images])
                self.check(f"{path} {item_id} honest preview alternative", [entry["image"]["alt"]], [element.attrs.get("alt") for element in images])
            else:
                self.check(f"{path} {item_id} no fabricated preview", 0, len(images))
                detail = self.base_path + self.presentation_href("/portfolio/showcases/" + item_id, path)
                allowed = {entry.get("attribution", {}).get("href"), detail, detail + "/"}
                self.check(f"{path} {item_id} no unavailable external button", [], [href for href in hrefs if href not in allowed])
            if entry["kind"] == "template":
                self.check(f"{path} {item_id} publisher attribution link", True, entry["attribution"]["href"] in hrefs)
                self.check(f"{path} {item_id} publisher attribution text", True, entry["attribution"]["label"] in card.text())
            else:
                self.check(f"{path} {item_id} has only one exact Showcase link", [entry["href"]], hrefs)
                if content_path == "/modern":
                    text = card.text()
                    self.check(f"{path} {item_id} retains concise truthful copy and boundaries", [], [value for value in [entry["title"], entry["category"], entry["summary"], entry["note"]] if value not in text])
                    self.check(f"{path} {item_id} detailed highlights are not repeated in Home", [], [item.text().strip() for item in card.all("li") if item.text().strip() in entry["highlights"]])

    def links_and_resources(self, path, doc):
        page_url = self.route_url(path)
        public_paths = {page["path"] for page in self.public_pages}
        invalid = []
        for anchor in doc.all("a"):
            reference = anchor.attrs.get("href", "")
            if not reference:
                invalid.append({"href": reference, "reason": "empty href"})
                continue
            explicit_destination = normalized_absolute_http_url(reference)
            if explicit_destination in self.unavailable_source_destinations:
                invalid.append({"href": reference, "reason": "unavailable showcase source must not be linked"})
                continue
            if explicit_destination in self.external_destinations:
                continue
            url = urlsplit(urljoin(page_url, reference))
            if self.uses_legacy_project_path(url):
                invalid.append({"href": reference, "reason": "retired /xk-website/ deployment prefix"})
                continue
            if (url.scheme, url.netloc) != self.origin:
                continue
            if self.base_path and not url.path.startswith(self.base_path + "/") and url.path != self.base_path:
                invalid.append({"href": reference, "reason": "missing deployment base path"})
                continue
            route = unquote(url.path[len(self.base_path):]).rstrip("/") or "/"
            if route not in public_paths:
                invalid.append({"href": reference, "reason": "not a registered public route"})
                continue
            target = self.documents.get(route)
            if target is None:
                invalid.append({"href": reference, "reason": "target did not return HTTP 200 HTML"})
            elif url.fragment and unquote(url.fragment) not in {element.attrs["id"] for element in target.all() if "id" in element.attrs}:
                invalid.append({"href": reference, "reason": "missing target anchor"})
        self.check(f"{path} all site links and anchors resolve", [], invalid)
        bad_assets, images = [], []
        for element in doc.all():
            references = []
            if element.tag in {"script", "img", "source", "video", "audio"}:
                references.extend(filter(None, [element.attrs.get("src"), element.attrs.get("poster")]))
                srcset = element.attrs.get("srcset", "")
                if srcset and not srcset.startswith("data:"):
                    references.extend(candidate.strip().split()[0] for candidate in srcset.split(","))
            if element.tag == "link" and set(element.attrs.get("rel", "").split()) & {"stylesheet", "preload", "modulepreload", "icon", "apple-touch-icon", "mask-icon"}:
                references.extend(filter(None, [element.attrs.get("href")]))
            for reference in references:
                url = urlsplit(urljoin(page_url, reference))
                if self.uses_legacy_project_path(url):
                    bad_assets.append({"url": url.geturl(), "reason": "retired /xk-website/ deployment prefix"})
                    continue
                if (url.scheme, url.netloc) != self.origin:
                    continue
                resolved = urlunsplit((url.scheme, url.netloc, url.path, url.query, ""))
                result = self.fetch(resolved)
                if not url.path.startswith(self.base_path + "/") or result["status"] != 200:
                    bad_assets.append({"url": resolved, "status": result["status"], "error": result.get("error")})
                if element.tag == "img" and reference == element.attrs.get("src"):
                    try:
                        dimensions = image_dimensions(result["body"])
                    except (ValueError, KeyError, ET.ParseError, struct.error, IndexError):
                        dimensions = None
                    content_type = next((value for key, value in result["headers"].items() if key.lower() == "content-type"), "")
                    valid = bool(dimensions and dimensions[1] > 0 and dimensions[2] > 0 and content_type.startswith("image/"))
                    observation = {"url": resolved, "valid": valid, "formatAndDimensions": dimensions, "bytes": len(result["body"]), "contentType": content_type}
                    images.append(observation)
                    self.image_observations[resolved] = observation
        self.check(f"{path} referenced local assets use base path and HTTP 200", [], bad_assets)
        self.check(f"{path} real image bytes and natural header dimensions", [], [item for item in images if not item["valid"]], "Header inspection is not a full browser image-decoding check.")

    def enquiry_markup(self, path, doc):
        content_path = self.content_path(path)
        approved = self.contact_contract
        draft_elements = []
        if content_path == "/contact":
            self.check("Contact contains only its approved pre-hydration local draft form", [], contact_draft_form_errors(doc, approved["draftForm"]), "Static SSR contract only; post-hydration validation, no-JavaScript behavior, network and storage are tested separately.")
            forms = doc.all("form")
            if len(forms) == 1:
                draft_elements = [forms[0], *forms[0].all()]
        elif content_path == self.quotation_contract["path"]:
            self.check("Quotation permits only its fixed local SSR controls", [], quotation_markup_errors(doc, self.quotation_contract, self.data["quotationCatalog"]), "Initial HTML only; post-hydration calculation, persistence, PII and printing require separate browser/native tests.")
            draft_elements = [*doc.all("input"), *doc.all("textarea")]
        controls = [element.tag for element in doc.all() if element not in draft_elements and (element.tag in {"form", "input", "textarea", "select"} or element.attrs.get("type") == "submit" or "formaction" in element.attrs or "onsubmit" in element.attrs)]
        self.check(f"{path} has no form or outbound submit outside the approved Contact draft", [], controls)
        anchors = doc.all("a")
        modern_home = path in {"/modern", "/modern/"}
        collection_home = path in {
            "/design-collection/heritage", "/design-collection/heritage/",
            "/design-collection/luxury", "/design-collection/luxury/",
        }
        if modern_home or collection_home:
            modern_note = "前往聯絡頁，整理您的專案需求。"
            notes = [element.text() for element in doc.all() if element.attrs.get("id") == "home-inquiry-note"]
            links = [anchor for anchor in anchors if "home-inquiry-note" in anchor.attrs.get("aria-describedby", "").split()]
            if modern_home:
                self.check("Modern homepage has one exact enquiry note", [modern_note], notes)
                self.check("Modern homepage note describes one contact link", ["/contact/"], [link.attrs.get("href") for link in links])
                self.check("Modern homepage contact link has no enquiry state", [False], ["data-inquiry-state" in link.attrs for link in links])
            else:
                action = self.data["inquiry"]["inquiryAction"]
                self.check(f"{path} excludes the Modern contact note", False, modern_note in doc.text())
                self.check(f"{path} retains the shared enquiry note", [action["description"]], notes)
                self.check(f"{path} retains one original homepage enquiry CTA",
                           [(approved["inquiryLabel"], action["href"], approved["inquiryState"])],
                           [(link.text().strip(), link.attrs.get("href"), link.attrs.get("data-inquiry-state")) for link in links])
        self.check(f"{path} has no unapproved phone channel", [], [anchor.attrs.get("href") for anchor in anchors if anchor.attrs.get("href", "").lower().startswith("tel:")])
        mailtos = [anchor for anchor in anchors if anchor.attrs.get("href", "").lower().startswith("mailto:")]
        footer_contacts = [anchor for footer in doc.all("footer") if footer.attrs.get("data-modern-footer") == self.design_contract["modernFooter"]["marker"] for anchor in footer.all("a") if anchor.attrs.get("data-footer-contact-email") == "true"]
        for anchor in doc.all("a"):
            if "data-footer-contact-email" in anchor.attrs:
                self.check(f"{path} raw Email marker only identifies the unique approved Footer contact", True, len(footer_contacts) == 1 and anchor is footer_contacts[0] and anchor.attrs.get("href") == "mailto:" + approved["ownerEmail"])
        rights_contacts = []
        if path == "/privacy":
            rights_contacts = [anchor for section in doc.all("section") if section.attrs.get("id") == "your-rights"
                               for anchor in section.all("a") if anchor in mailtos]
            self.check("Privacy rights contact is unique and has no query or fragment",
                       [("mailto:" + approved["ownerEmail"], approved["ownerEmail"])],
                       [(anchor.attrs["href"], anchor.text().strip()) for anchor in rights_contacts])
        for index, anchor in enumerate(mailtos, 1):
            if len(footer_contacts) == 1 and anchor is footer_contacts[0]:
                self.check(f"{path} Footer raw Email has the sole approved recipient and no data", "mailto:" + approved["ownerEmail"], anchor.attrs["href"], "Exact unique Footer contact only; all enquiry drafts retain their subject/body contract. No Email is sent.")
            elif len(rights_contacts) != 1 or anchor is not rights_contacts[0]:
                self.check(f"{path} Email link {index} has the sole recipient and static prompts", [], mailto_errors(anchor.attrs["href"], approved), "URL parsing only; no Email is sent and delivery is not tested.")
        actions = [anchor for anchor in anchors if "data-inquiry-state" in anchor.attrs]
        self.check(f"{path} retains a direct enquiry action", True, bool(actions))
        for index, anchor in enumerate(actions, 1):
            context = anchor.attrs.get("data-inquiry-context", "")
            self.check(f"{path} enquiry {index} state", approved["inquiryState"], anchor.attrs["data-inquiry-state"])
            modern_hero = path.rstrip("/") == "/modern" and anchor.attrs.get("aria-describedby") == "home-inquiry-note"
            expected_label = approved["modernHeroInquiryLabel"] if modern_hero else approved["planInquiryLabel"] if context else approved["inquiryLabel"]
            self.check(f"{path} enquiry {index} visible label", expected_label, anchor.text().strip())
            self.check(f"{path} enquiry {index} exact static context", [], mailto_errors(anchor.attrs.get("href", ""), approved, context))
            if context:
                self.check(f"{path} enquiry {index} contextual accessible name", approved["planInquiryLabel"] + "：" + context, anchor.attrs.get("aria-label"))
        claims = [match.group() for pattern in approved["forbiddenClaimPatterns"] for match in re.finditer(pattern, doc.text(), re.I)]
        self.check(f"{path} has no delivery, automatic-reply or response-SLA claim", [], claims)

    def contact_page(self, doc):
        approved = self.contact_contract
        main = doc.all("main")
        self.check("Contact retains one main landmark", 1, len(main))
        if not main:
            return
        main = main[0]
        self.check("Contact retains the seven approved sections in order", approved["contactSectionIds"], [element.attrs.get("id") for element in main.all("section")])
        self.check("Contact has the approved heading", [approved["contactHeading"]], [element.text().strip() for element in main.all("h1")])
        channels = [element for element in main.all("section") if element.attrs.get("id") == "contact-channels"]
        self.check("Contact shows the approved channels-only state", [approved["availability"]], [element.attrs.get("data-contact-availability") for element in channels])
        self.check("Contact displays the owner-approved Email", True, bool(channels) and approved["ownerEmail"] in channels[0].text())
        self.check("Contact exposes the Email draft link", True, bool(channels) and any(anchor.attrs.get("href", "").startswith("mailto:") for anchor in channels[0].all("a")))
        self.check("Contact no longer shows the unconfirmed-channel fallback", False, "正式聯絡管道確認中" in main.text())
        process = [element for element in main.all("section") if element.attrs.get("id") == "contact-process"]
        self.check("Contact has the three Email/clarification/quotation steps", approved["processSteps"], [element.text().strip() for element in process[0].all("h3")] if len(process) == 1 else [])
        notes = [element.text() for element in main.all("section") if element.attrs.get("id") == "contact-data-note"]
        self.check("Contact explains draft, manual sending and delivery boundaries", [], [note for note in approved["requiredDataNotes"] if not notes or note not in notes[0]])

    def service_plans(self, path, doc):
        content_path = self.content_path(path)
        approved = self.contact_contract
        if path.rstrip("/") == "/modern":
            mains = doc.all("main")
            sections = mains[0].all("section") if mains else []
            self.check("Modern retains exactly Hero, core services and design philosophy", ["home-title", "services-title", "about-title"], [section.attrs.get("aria-labelledby") for section in sections])
            for alias, target in [("featured-websites", self.portfolio_contract["hubHref"]), ("solutions", "/solutions"), ("technologies", "/about#capabilities")]:
                links = [a.attrs.get("href", "").replace("/#", "#").rstrip("/") for a in doc.all("a") if a.attrs.get("id") == alias]
                self.check(f"Modern #{alias} links to its approved destination", [target if alias == "featured-websites" else self.base_path + target], [href + "/" if alias == "featured-websites" and not href.endswith("/") else href for href in links])
            self.check("Modern has three core services in order", ["web", "system", "ai"], [element.attrs["data-core-service"] for element in doc.all() if "data-core-service" in element.attrs])
            plan_links = [anchor.attrs.get("href", "").replace("/#", "#") for anchor in doc.all("a") if anchor.attrs.get("id") == "service-plans"]
            self.check("Modern retains website-plan anchor and directs to Services", [self.base_path + "/services#service-plans"], plan_links)
            self.check("Modern contains no duplicate plan cards", [], [element.attrs["data-service-plan-id"] for element in doc.all() if "data-service-plan-id" in element.attrs])
            return
        sections = [element for element in doc.all("section") if element.attrs.get("id") == "service-plans"]
        self.check(f"{path} has one service-plans section", 1, len(sections))
        if not sections:
            return
        plans = sections[0]
        cards = [element for element in plans.all() if "data-service-plan-id" in element.attrs]
        self.check(f"{path} retains the three approved service plans in order", approved["servicePlanIds"], [card.attrs["data-service-plan-id"] for card in cards])
        for card in cards:
            item_id = card.attrs["data-service-plan-id"]
            context = approved["servicePlanContexts"].get(item_id)
            self.check(f"{path} {item_id} plan links to its own enquiry draft", [context], [anchor.attrs.get("data-inquiry-context") for anchor in card.all("a") if "data-inquiry-state" in anchor.attrs])
            self.check(f"{path} {item_id} retains scope-based pricing", True, "依需求報價" in card.text())
        pricing = [element for element in doc.all("section") if element.attrs.get("id") == "pricing-guide"]
        if content_path == "/services":
            self.check("Services has one pricing-guide section", 1, len(pricing))
        text = plans.text() + "".join(element.text() for element in pricing)
        self.check(f"{path} plans/pricing guide contain no unapproved numerical prices", [], re.findall(approved["unapprovedPricePattern"], text, re.I), "Only monetary price patterns in these sections are checked; case numbers and technical versions remain valid.")

    def modern_services(self, path, doc):
        service_route = next((service for service in self.design_contract["modernServiceRoutes"] if service["path"] == path), None)
        if path != "/services" and service_route is None:
            return
        main = doc.all("main")[0]
        self.check(f"{path} emits no undefined CSS Module classes", [], [element.attrs["class"] for element in main.all() if "undefined" in element.attrs.get("class", "").split()])
        honeycombs = [nav for nav in main.all("nav") if "data-service-honeycomb" in nav.attrs]
        self.check(f"{path} has one native five-service navigation", 1, len(honeycombs))
        if honeycombs:
            links = honeycombs[0].all("a")
            expected = [(service["slug"], self.base_path + service["path"]) for service in self.design_contract["modernServiceRoutes"]]
            actual = [(anchor.attrs.get("data-service-slug"), anchor.attrs.get("href", "").rstrip("/")) for anchor in links]
            self.check(f"{path} honeycomb links to the five service pages in order", expected, actual)
            self.check(f"{path} service destinations remain native links", 0, len(honeycombs[0].all("button")))
            self.check(f"{path} honeycomb identifies only the current service", [(service["slug"], "page" if service_route and service["slug"] == service_route["slug"] else None) for service in self.design_contract["modernServiceRoutes"]],
                       [(anchor.attrs.get("data-service-slug"), anchor.attrs.get("aria-current")) for anchor in links])
            if service_route is None:
                self.check("Services keeps legacy ServiceId destinations on its five links", [service["serviceId"] for service in self.design_contract["modernServiceRoutes"]], [anchor.attrs.get("id") for anchor in links])
            for service, anchor in zip(self.design_contract["modernServiceRoutes"], links):
                self.check(f"{path} honeycomb keeps the complete {service['slug']} link label", True, service["serviceTitle"] in anchor.text())
        if service_route is None:
            return
        service = next(item for item in self.data["ServiceRegistry"] if item["slug"] == service_route["slug"])
        self.check(f"{path} registered service heading", [service_route["serviceTitle"]], [heading.text() for heading in main.all("h1")])
        for anchor in self.design_contract["modernServiceAnchors"]:
            self.check(f"{path} has exactly one #{anchor} section", 1, len([section for section in main.all("section") if section.attrs.get("id") == anchor]))
        content_groups = {"description": [service["description"]], "service items": service["items"], "scenarios": service["scenarios"],
                          "technologies": [technology["name"] for technology in service["technologies"]],
                          "FAQs": [text for faq in service["faqs"] for text in (faq["question"], faq["answer"])]}
        for name, values in content_groups.items():
            self.check(f"{path} renders registered {name}", [], [value for value in values if value not in main.text()])
        self.check(f"{path} omits unapproved featured-case content and images", [0, 0],
                   [len([section for section in main.all("section") if section.attrs.get("id") == "service-featured-cases"]), len(main.all("img"))])

    def run(self):
        if not self.source_contract():
            return
        policy = self.data["privacyPolicy"]
        paragraphs = [text for section in policy["sections"] for text in section["paragraphs"]]
        draft_marker = self.data["privacyDraftMarker"]
        for page in self.public_pages:
            path = page["path"]
            response = self.fetch(self.route_url(path))
            self.check(f"{path} public route HTTP status", 200, response["status"], response.get("error", ""))
            content_type = next((value for key, value in response["headers"].items() if key.lower() == "content-type"), "")
            self.check(f"{path} public route HTML response", True, "text/html" in content_type)
            if response["status"] == 200 and "text/html" in content_type:
                html = response["body"].decode("utf-8")
                doc = Document(html).root
                self.documents[path] = doc
                forbidden = [draft_marker]
                if path == "/privacy" and policy["status"] in {"published", "approved"}:
                    self.check("Privacy renders all reviewed paragraphs", [], [text for text in paragraphs if text not in doc.text()])
                else:
                    forbidden.extend(paragraphs)
                self.check(f"{path} contains no draft marker or misplaced Privacy text", [],
                           serialized_private_markers(html + "\n" + doc.text(), forbidden))

        modern = [doc for path, doc in self.documents.items() if path in {"/modern", "/modern/"}]
        self.check("Exactly one Modern homepage", 1, len(modern))
        heroes = [section for doc in modern for section in doc.all("section")
                  if section.attrs.get("aria-labelledby") == "home-title"]
        self.check("Modern homepage has one hero", 1, len(heroes))
        slogans = []
        for hero in heroes:
            for container in hero.all("div"):
                children = [child for child in container.children if isinstance(child, Element)]
                for heading, sibling in zip(children, children[1:]):
                    if heading.tag == "h1" and heading.attrs.get("id") == "home-title" and sibling.tag == "p" and sibling.attrs.get("lang") == "en":
                        slogans.append(sibling.text().strip())
        self.check("Modern hero paragraph immediately after home-title",
                   ["Explore Possibilities. Create Digital Value."], slogans)
        old_slogan = "Digital Solutions. Beyond Possibilities."
        self.check("Modern hero omits the old slogan", False, any(old_slogan in hero.text() for hero in heroes))
        self.check("Gateway title", ["Xplore Kaleidoscope | Choose Your Perspective"],
                   [title.text().strip() for path, doc in self.documents.items() if path == "/" for title in doc.all("title")])
        self.check("No page displays the old slogan", [],
                   [path for path, doc in self.documents.items() if old_slogan in doc.text()])

        for path, doc in self.documents.items():
            content_path = self.content_path(path)
            self.metadata(path, doc)
            self.portfolio_summary_scope(path, doc)
            self.solution_case_scope(path, doc)
            self.cross_site_navigation(path, doc)
            if path == self.design_contract["gatewayPath"]:
                self.check("Gateway has no header/footer or form and a single main/h1", [0, 0, 0, 1, 1], [len(doc.all(tag)) for tag in ["header", "footer", "form", "main", "h1"]])
                links = [anchor.attrs.get("href", "").rstrip("/") for anchor in doc.all("a")]
                for href in self.design_contract["styleHomePaths"].values():
                    self.check("Gateway two links to " + href, 2, links.count(href))
                self.links_and_resources(path, doc)
                continue
            self.check(f"{path} has one complete Modern frame and skip destination", [], modern_frame_errors(doc))
            self.scoped_navigation(path, doc)
            self.links_and_resources(path, doc)
            self.enquiry_markup(path, doc)
            self.modern_services(path, doc)
            if any(route["path"] == path for route in self.design_contract["heritageRoutes"]):
                for landmark, logo in self.design_contract["heritageLogos"].items():
                    images = [image for element in doc.all(landmark) for image in element.all("img") if image.attrs.get("src") == logo["src"]]
                    self.check(f"{path} uses the approved {landmark} Logo", 1, len(images))
                    if len(images) == 1:
                        self.check(f"{path} {landmark} Logo ratio/brand alternative", [logo["width"], logo["height"], self.data["siteConfig"]["name"]], [images[0].attrs.get("width"), images[0].attrs.get("height"), images[0].attrs.get("alt")])
                    response = self.fetch(self.base + logo["src"].lstrip("/"))
                    self.check(f"{path} {landmark} original Logo HTTP status", 200, response["status"])
                    self.check(f"{path} {landmark} original SVG byte hash", logo["sha256"], hashlib.sha256(response["body"]).hexdigest(), "Preserves asset geometry/colors; CSS rendering and effects require separate browser checks.")
            identity = self.design_identity(path)
            compatibility_identity = portfolio_compatibility_identity(path, self.portfolio_contract)
            if identity and not (compatibility_identity and compatibility_identity["entry"]):
                for anchor in self.design_contract["semanticAnchors"][identity["pageKey"]]:
                    self.check(f"{path} retains exactly one semantic #{anchor} anchor", 1, len([element for element in doc.all() if element.attrs.get("id") == anchor]))
            if path == self.design_contract["collectionRoute"]["path"]:
                for anchor in self.design_contract["collectionRoute"]["anchors"]:
                    self.check(f"Gallery has exactly one declared #{anchor} landmark", 1, len([element for element in doc.all() if element.attrs.get("id") == anchor]))
                cards = [element for element in doc.all() if "data-design-style-id" in element.attrs]
                self.check("Gallery renders exactly the three independently approved style states", list(self.design_contract["styleStatus"].items()), [(card.attrs.get("data-design-style-id"), card.attrs.get("data-design-status")) for card in cards])
                for card in cards:
                    style_id = card.attrs["data-design-style-id"]
                    links = [anchor.attrs.get("href") for anchor in card.all("a")]
                    expected_links = [self.design_contract["styleHomePaths"][style_id]] if self.design_contract["styleStatus"].get(style_id) == "implemented" else []
                    self.check(f"Gallery {style_id} has only its approved public entry", expected_links, gallery_style_links(links, expected_links), f"Raw hrefs: {links!r}; only an approved non-root homepage's single Pages trailing slash is equivalent.")
                    if self.design_contract["styleStatus"].get(style_id) == "planned":
                        self.check(f"Gallery {style_id} has no fake button", 0, len(card.all("button")))
                        self.check(f"Gallery {style_id} states that it is planned", True, "規劃中" in card.text())
            if content_path == "/modern":
                self.cards(path, doc)
            if content_path in {"/modern", "/services"}:
                self.service_plans(path, doc)
            if content_path == "/portfolio":
                ids = {element.attrs["id"] for element in doc.all() if "id" in element.attrs}
                self.check("Portfolio retains all existing category anchors", [], [item for item in self.contract["portfolioAnchors"] if item not in ids])
            if content_path in {"/about", "/solutions"}:
                self.check(f"{path} revised visible operating-model copy", [], re.findall(r"一人全職|由一人|創辦人一人", doc.text()))
            if content_path == "/contact":
                self.contact_page(doc)
        self.canonical_coverage()
        # Candidate omissions are retained for semantic review: editorial labels
        # may change, while missing business facts still require correction.
        for route in self.presentation_routes:
            original = self.documents.get(route["canonicalPath"])
            variant = self.documents.get(route["path"])
            if original is None or variant is None:
                continue
            original_main, variant_main = original.all("main"), variant.all("main")
            if len(original_main) != 1 or len(variant_main) != 1:
                continue
            normalized = re.sub(r"\s+", "", variant_main[0].text())
            chunks = list(dict.fromkeys(element.text().strip() for element in original_main[0].all() if element.tag in {"p", "li"} and len(element.text().strip()) >= 12 and re.search(r"[\u4e00-\u9fff]", element.text())))
            missing = [text for text in chunks if re.sub(r"\s+", "", text) not in normalized]
            self.content_parity_diagnostics.append({"path": route["path"], "canonicalPath": route["canonicalPath"], "comparedChunks": len(chunks), "candidateMissingChunks": missing, "status": "REVIEW_REQUIRED" if missing else "NO_CANDIDATE_OMISSIONS", "notes": "Diagnostic only: distinguish missing DTO facts, limitations and prices from permitted editorial/UI changes. This does not prove that every source field is rendered."})
        negative = ["/dev/design-system", "/sitemap.xml", "/portfolio/unknown-smoke-route", "/portfolio/showcases/unknown-smoke-route", "/quotation/unknown-smoke-route", "/api/quotation", "/unknown-smoke-route", "/services/unknown-smoke-route", "/services/website-development", "/services/java-enterprise", "/services/ai-automation"]
        negative.extend(["/modern/about", "/design-collection/modern", "/design-collection/modern/about", "/design-collection/unknown-smoke-route"])
        for style_id in ("heritage", "luxury"):
            negative.extend(self.design_contract["namespace"] + "/" + style_id + suffix for suffix in (
                "/privacy", "/dev/design-system", "/portfolio/unknown-smoke-route", "/portfolio/showcases/unknown-smoke-route",
                "/quotation/unknown-smoke-route", "/api/quotation", "/sitemap.xml", "/services/website-development"))
            negative.extend(self.design_contract["namespace"] + "/" + style_id + service["path"] for service in self.design_contract["modernServiceRoutes"])
        private_markers = [draft_marker, *PRIVATE_DESIGN_SYSTEM_MARKERS, *paragraphs]
        for path in negative:
            url = self.base + path.lstrip("/")
            response = self.fetch(url)
            self.check(f"{path} unpublished/unknown route returns real HTTP 404", 404, response["status"], "A soft 404 or redirect to Home is a failure.")
            html = response["body"].decode("utf-8")
            self.check(f"{path} raw 404 contains no private page payload", [], serialized_private_markers(html, private_markers))
            if path not in {"/sitemap.xml", "/api/quotation"}:
                content_type = next((value for key, value in response["headers"].items() if key.lower() == "content-type"), "")
                self.check(f"{path} 404 response is HTML", True, "text/html" in content_type)
                if response["status"] == 404 and "text/html" in content_type:
                    doc = Document(html).root
                    self.check(f"{path} visible 404 contains no private page payload", [], serialized_private_markers(doc.text(), private_markers))
                    if uses_gated_error_shell(path, doc):
                        observation = gated_private_404_observation(path, html, private_markers)
                        self.gated_404_observations.append(observation)
                        self.check(f"{path} gated raw 404 preserves the Next error shell without private payload or duplicate landmarks", [], observation["errors"], "Expected raw landmarks are zero, not a server-rendered site frame. The browser must separately recover exactly one complete frame.")
                        self.results.append({"testId": f"SMOKE-{len(self.results) + 1:04d}", "item": f"{path} complete SSR frame acceptance",
                                             "testedAt": now(), "environment": self.base, "expected": "N/A: known private-route Next.js error shell",
                                             "actual": observation["rawLandmarks"], "status": "N/A", "required": False,
                                             "notes": "This is not browser acceptance. Separate browser tests must verify one Header, main, Footer, h1 and skip link after recovery, with no runtime/console errors."})
                    else:
                        self.check(f"{path} 404 has one frame without nested Header/Footer", [], modern_frame_errors(doc))
                        self.scoped_navigation(path, doc, "modern")
        robots = self.fetch(self.base + "robots.txt")
        self.check("Protected robots HTTP status", 200, robots["status"])
        lines = [re.sub(r"^([^:]+):\s*", lambda match: match[1].lower() + ": ", line.split("#")[0].strip()) for line in robots["body"].decode("utf-8").splitlines() if line.split("#")[0].strip()]
        expected = ["user-agent: *", "allow: " + self.base_path + "/", "disallow: " + self.base_path + "/dev/"]
        expected.extend("disallow: " + self.base_path + page["path"] for page in self.data["seoPages"] if page["availability"] == "draft")
        self.check("Protected robots exact rules without Sitemap", sorted(expected), sorted(lines))
        if self.args.check_external:
            for href in self.portfolio_contract["publishedShowcaseHrefs"]:
                response = self.fetch(href)
                self.check("PTF-001 source-verified Showcase destination HTTP status " + href, 200, response["status"], response.get("error", ""))
                self.check("PTF-001 Showcase destination does not redirect away " + href, href, response["finalUrl"])
            for entry in self.data["showcases"]["websiteShowcases"]:
                if entry.get("availability", "available") == "available":
                    response = self.fetch(entry["href"])
                    self.check(f"External {entry['id']} available source HTTP status", 200, response["status"], response.get("error", ""))
        if self.args.check_source_assets:
            for source in self.contract["sourceAssetChecks"]:
                response = self.fetch(source["url"])
                self.check(f"External {source['id']} known source-asset limitation", source["expectedStatus"], response["status"], "Expected 404 records the current limitation; it never means the source asset was repaired. " + response.get("error", ""))
        self.completed = True

    def report(self):
        counts = Counter(item["status"] for item in self.results)
        report = {"suite": "XK website HTTP smoke", "startedAt": self.started, "finishedAt": now(),
                  "environment": self.environment, "command": [sys.executable, *sys.argv],
                  "result": "FAIL" if counts["FAIL"] else "PASS", "exitCode": 1 if counts["FAIL"] else 0,
                  "counts": dict(counts), "complete": self.completed, "checks": self.results,
                  "httpObservations": [{"url": url, "status": item["status"], "finalUrl": item["finalUrl"], "bytes": len(item["body"]), "error": item.get("error")} for url, item in self.cache.items()],
                  "imageObservations": list(self.image_observations.values()),
                  "gatedPrivate404Observations": self.gated_404_observations,
                  "contentParityDiagnostics": self.content_parity_diagnostics,
                  "scopeNotes": ["No browser rendering, keyboard, screen reader, responsive, axe or complete WCAG audit is performed.",
                                 "External source checks run only when requested; source-asset expected 404 is evidence of a limitation.",
                                 "Email checks parse the public recipient and static draft prompts only; no message, SMTP or delivery test is performed.",
                                 "Contact form checks inspect initial server HTML and source references; browser interactions, persistent-storage behavior and network flows require separate tests.",
                                 "Only /dev/design-system may use the observed Next.js raw error-shell contract when its HTML actually identifies that shell: zero SSR landmarks, no private page payload, and complete SSR frame marked N/A. Browser recovery to exactly one complete frame is required separately. Its Pages fallback and every other unknown route retain strict complete SSR frame checks; both private response modes must exclude private page payload.",
                                 "Image headers/bytes are inspected; full browser decoding is a separate check."]}
        output = Path(self.args.output).expanduser()
        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n")
        for item in self.results:
            if item["status"] == "FAIL":
                print(f"{item['testId']} FAIL {item['item']}: expected {item['expected']!r}; actual {item['actual']!r}", file=sys.stderr)
        print(f"{report['result']}: {counts['PASS']} passed, {counts['FAIL']} failed, {counts['N/A']} N/A. JSON: {output}")
        return report["exitCode"]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base-url", required=True, help="Existing production/Pages server at its origin root, e.g. http://127.0.0.1:3101/ or https://www.xplorekaleidoscope.com/; /xk-website/ is rejected")
    parser.add_argument("--output", default="/tmp/xk-website-smoke-" + datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%S%fZ") + ".json", help="JSON evidence path (default: unique timestamped /tmp file)")
    parser.add_argument("--timeout", type=float, default=20, help="Per-request timeout in seconds")
    parser.add_argument("--check-external", action="store_true", help="Also require available external showcase homepages to return HTTP 200")
    parser.add_argument("--check-source-assets", action="store_true", help="Also reproduce the independent fixture's known external source-asset HTTP statuses")
    args = parser.parse_args()
    if args.timeout <= 0:
        parser.error("--timeout must be positive")
    suite = None
    try:
        suite = Smoke(args)
        suite.run()
    except Exception as error:
        if suite is None:
            parser.error(str(error))
        suite.check("Smoke execution completes without a tool/configuration error", "complete", str(error))
    suite.check("All smoke phases reached their completion marker", True, suite.completed)
    return suite.report()


if __name__ == "__main__":
    sys.exit(main())
