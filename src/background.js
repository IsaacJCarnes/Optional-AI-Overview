// Optional AI Overview — background script
//
// Every top-level Google search request is rewritten *before it is sent* to
// use udm=14 (Google's "Web" results mode), in which Google does not generate
// an AI Overview at all. Nothing is hidden after the fact — the AI is simply
// never asked.
//
// When the user clicks "Show AI Overview" on a results page, the content
// script asks us to let exactly one un-rewritten request through for that tab.
import {
  FILTER_NAME,
  FILTER_TARGET,
} from "./constants";

const ALLOW_WINDOW_MS = 15000;
const allowOnce = new Map(); // tabId -> { query, expires }

let enabled = true;
browser.storage.local.get({ enabled: true }).then((s) => {
  enabled = s.enabled;
});
browser.storage.onChanged.addListener((changes) => {
  if (changes.enabled) enabled = changes.enabled.newValue;
});

function isPlainSearch(url) {
  // Only touch ordinary "All" web searches. Leave Images, News, Videos,
  // Shopping, AI Mode etc. (which use udm= or tbm=) alone.
  return (
    url.pathname === "/search" &&
    url.searchParams.has("q") &&
    !url.searchParams.has("udm") &&
    !url.searchParams.has("tbm")
  );
}

browser.webRequest.onBeforeRequest.addListener(
  (details) => {
    if (!enabled) return {};
    const url = new URL(details.url);
    if (!isPlainSearch(url)) return {};

    const pass = allowOnce.get(details.tabId);
    if (pass) {
      allowOnce.delete(details.tabId);
      if (
        Date.now() < pass.expires &&
        pass.query === url.searchParams.get("q")
      ) {
        return {}; // user asked for the AI Overview on this search
      }
    }

    url.searchParams.set(FILTER_NAME, FILTER_TARGET);
    return { redirectUrl: url.toString() };
  },
  {
    urls: browser.runtime.getManifest().content_scripts[0].matches,
    types: ["main_frame"],
  },
  ["blocking"],
);

browser.runtime.onMessage.addListener((msg, sender) => {
  if (msg && msg.type === "allow-ai-once" && sender.tab) {
    allowOnce.set(sender.tab.id, {
      query: msg.query,
      expires: Date.now() + ALLOW_WINDOW_MS,
    });
    return Promise.resolve({ ok: true });
  }
  if (msg && msg.type === "get-enabled") {
    return Promise.resolve({ enabled });
  }
});

browser.tabs.onRemoved.addListener((tabId) => allowOnce.delete(tabId));
