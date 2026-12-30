#!/usr/bin/env python3
"""
QuoteFlow Local Lead & Website Conversion Auditor CLI (Zero-Dependency)
Audits business URLs for SSL status, mobile viewport readiness, TTFB speed,
click-to-call / WhatsApp conversion links, meta tags, and contact forms
(including whether a form is CAPTCHA-free).
"""
import csv
import json
import re
import ssl
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from html.parser import HTMLParser


class SiteAuditParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.has_viewport = False
        self.title = ""
        self._in_title = False
        self.meta_desc = ""
        self.h1_count = 0
        self.tel_links = []
        self.whatsapp_links = []
        self.mailto_links = []
        self.forms = []
        self._current_form = None
        self.raw_scripts = []

    def handle_starttag(self, tag, attrs):
        attr_dict = {k.lower(): (v or "") for k, v in attrs}
        tag = tag.lower()
        if tag == "title":
            self._in_title = True
        elif tag == "meta":
            name = attr_dict.get("name", "").lower()
            if name == "viewport" and "width=device-width" in attr_dict.get("content", "").lower():
                self.has_viewport = True
            elif name == "description":
                self.meta_desc = attr_dict.get("content", "").strip()
        elif tag == "h1":
            self.h1_count += 1
        elif tag == "a":
            href = attr_dict.get("href", "").strip()
            low = href.lower()
            if low.startswith("tel:"):
                self.tel_links.append(href)
            elif "wa.me/" in low or "api.whatsapp.com" in low or "whatsapp.com/send" in low:
                self.whatsapp_links.append(href)
            elif low.startswith("mailto:"):
                self.mailto_links.append(href)
        elif tag == "script":
            src = attr_dict.get("src", "")
            if src:
                self.raw_scripts.append(src.lower())
        elif tag == "form":
            self._current_form = {
                "action": attr_dict.get("action", ""),
                "method": attr_dict.get("method", "get").upper(),
                "inputs": [],
                "has_captcha": False,
            }
        elif tag in ("input", "textarea", "select") and self._current_form is not None:
            iname = attr_dict.get("name", "") or attr_dict.get("id", "")
            itype = attr_dict.get("type", tag)
            self._current_form["inputs"].append({"name": iname, "type": itype})
            combined = " ".join(attr_dict.values()).lower()
            if any(c in combined for c in ("captcha", "recaptcha", "hcaptcha", "turnstile", "cf-turnstile")):
                self._current_form["has_captcha"] = True
        elif tag == "div" and self._current_form is not None:
            combined = " ".join(attr_dict.values()).lower()
            if any(c in combined for c in ("g-recaptcha", "h-captcha", "cf-turnstile", "captcha")):
                self._current_form["has_captcha"] = True

    def handle_endtag(self, tag):
        tag = tag.lower()
        if tag == "title":
            self._in_title = False
        elif tag == "form" and self._current_form is not None:
            self.forms.append(self._current_form)
            self._current_form = None

    def handle_data(self, data):
        if self._in_title:
            self.title += data


def audit_url(url: str, timeout: int = 12) -> dict:
    if not url.startswith(("http://", "https://")):
        url = "https://" + url
    result = {
        "input_url": url,
        "final_url": None,
        "reachable": False,
        "https_ok": False,
        "http_status": None,
        "ttfb_ms": None,
        "title": "",
        "has_mobile_viewport": False,
        "has_meta_description": False,
        "h1_count": 0,
        "has_tel_link": False,
        "has_whatsapp_cta": False,
        "emails_found": [],
        "phones_found": [],
        "contact_forms_count": 0,
        "captcha_free_forms": [],
        "page_has_captcha_script": False,
        "issues_detected": [],
        "conversion_score": 100,
    }

    headers = {
        "User-Agent": "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36"
    }
    t0 = time.time()
    html_text = ""

    # Try strict SSL first
    try:
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            result["ttfb_ms"] = round((time.time() - t0) * 1000)
            result["http_status"] = resp.status
            result["final_url"] = resp.geturl()
            result["reachable"] = True
            result["https_ok"] = result["final_url"].startswith("https://")
            raw = resp.read(350_000)
            html_text = raw.decode("utf-8", errors="ignore")
    except Exception as e_https:
        # Fallback to unverified SSL or HTTP to detect broken SSL sites (prime B2B leads!)
        try:
            ctx = ssl._create_unverified_context()
            fallback_url = url.replace("https://", "http://") if "CERTIFICATE" not in str(e_https).upper() else url
            req = urllib.request.Request(fallback_url, headers=headers)
            with urllib.request.urlopen(req, timeout=timeout, context=ctx) as resp:
                result["ttfb_ms"] = round((time.time() - t0) * 1000)
                result["http_status"] = resp.status
                result["final_url"] = resp.geturl()
                result["reachable"] = True
                result["https_ok"] = False
                raw = resp.read(350_000)
                html_text = raw.decode("utf-8", errors="ignore")
        except Exception as e_http:
            result["issues_detected"].append(f"Unreachable or connection failed: {e_http}")
            result["conversion_score"] = 0
            return result

    parser = SiteAuditParser()
    try:
        parser.feed(html_text)
    except Exception:
        pass

    low_html = html_text.lower()
    has_global_captcha = any(
        k in low_html for k in ("g-recaptcha", "recaptcha/api.js", "hcaptcha.com", "challenges.cloudflare.com/turnstile")
    )
    result["page_has_captcha_script"] = has_global_captcha
    result["title"] = re.sub(r"\s+", " ", parser.title).strip()[:120]
    result["has_mobile_viewport"] = parser.has_viewport
    result["has_meta_description"] = bool(parser.meta_desc)
    result["h1_count"] = parser.h1_count
    result["has_tel_link"] = len(parser.tel_links) > 0
    result["has_whatsapp_cta"] = len(parser.whatsapp_links) > 0

    emails = set(re.findall(r"[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}", html_text))
    emails = {
        e for e in emails
        if not any(e.lower().endswith(ext) for ext in (".png", ".jpg", ".jpeg", ".webp", ".svg", ".gif", ".js", ".css"))
    }
    result["emails_found"] = sorted(list(emails))[:5]
    result["phones_found"] = parser.tel_links[:3]
    result["contact_forms_count"] = len(parser.forms)

    for f in parser.forms:
        non_search_inputs = [
            i for i in f["inputs"]
            if i["type"].lower() not in ("hidden", "submit", "button") and "search" not in i["name"].lower() and i["name"].lower() != "s"
        ]
        if len(non_search_inputs) >= 2 and not f["has_captcha"] and not has_global_captcha:
            action_url = urllib.parse.urljoin(result["final_url"], f["action"]) if f["action"] else result["final_url"]
            result["captcha_free_forms"].append({
                "action": action_url,
                "method": f["method"],
                "fields": non_search_inputs,
            })

    score = 100
    if not result["https_ok"]:
        result["issues_detected"].append("Missing or invalid SSL/HTTPS ('Not Secure' browser warning)")
        score -= 30
    if not result["has_mobile_viewport"]:
        result["issues_detected"].append("Not mobile-responsive (missing viewport meta tag)")
        score -= 30
    if not result["has_whatsapp_cta"] and not result["has_tel_link"]:
        result["issues_detected"].append("No 1-tap mobile click-to-call or WhatsApp booking button")
        score -= 20
    if not result["has_meta_description"]:
        result["issues_detected"].append("Missing SEO meta description for Google local search")
        score -= 10
    if result["h1_count"] == 0:
        result["issues_detected"].append("Missing primary H1 headline structure")
        score -= 10
    if result["ttfb_ms"] and result["ttfb_ms"] > 1800:
        result["issues_detected"].append(f"Slow server response ({result['ttfb_ms']} ms TTFB)")
        score -= 10

    result["conversion_score"] = max(0, score)
    return result


def main():
    urls = sys.argv[1:]
    if not urls:
        print("Usage: python3 audit_local_site.py <url1> [url2 ...]")
        sys.exit(1)
    reports = [audit_url(u) for u in urls]
    print(json.dumps(reports, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
