import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));

const runtimeChecks = [
  [/<script\b/i, "script execution"],
  [/<form\b/i, "form collection"],
  [/<(?:input|textarea|select)\b/i, "input collection"],
  [/contenteditable\s*=/i, "editable collection surface"],
  [/\b(?:fetch|sendBeacon)\s*\(/i, "request API"],
  [/\b(?:XMLHttpRequest|WebSocket|EventSource)\b/i, "network API"],
  [/\b(?:localStorage|sessionStorage|indexedDB)\b/i, "browser storage API"],
  [/\bdocument\.cookie\b/i, "cookie API"],
  [/\b(?:gtag|dataLayer|mixpanel|segment|amplitude)\b/i, "analytics hook"],
  [/https?:\/\//i, "external URL"],
];

export function scanLanding() {
  const findings = [];
  const pagePath = resolve(root, "index.html");
  const stylePath = resolve(root, "styles.css");
  const page = readFileSync(pagePath, "utf8");
  const styles = readFileSync(stylePath, "utf8");
  const runtimeSource = `${page}\n${styles}`;

  for (const [pattern, label] of runtimeChecks) {
    if (pattern.test(runtimeSource)) findings.push(`deployable source contains ${label}`);
  }

  if (/@import\b|url\s*\(/i.test(styles)) {
    findings.push("stylesheet can load another resource");
  }

  for (const match of page.matchAll(/<a\b[^>]*\bhref\s*=\s*["']([^"']+)["']/gi)) {
    if (!match[1].startsWith("#")) findings.push(`non-section link remains: ${match[1]}`);
  }

  if (/(?:[$€£¥₩₿]\s*\d|\b\d[\d,.]*\s*(?:usd|eur|gbp|krw)\b)/iu.test(page)) {
    findings.push("price-like copy remains");
  }

  return findings;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const findings = scanLanding();
  if (findings.length > 0) {
    for (const finding of findings) console.error(finding);
    process.exitCode = 1;
  } else {
    console.log("Privacy scan passed: landing has no collection or external runtime path.");
  }
}
