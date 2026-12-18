// Optional AI Overview — content script
// Adds a "Show AI Overview" button to AI-free (udm=14) results.
// Pages that already show the AI Overview get no bar.

(async function () {
  const { enabled } = await browser.runtime.sendMessage({ type: "get-enabled" });
  if (!enabled) return;

  const url = new URL(location.href);
  const query = url.searchParams.get("q");
  if (!query) return;

  // Only AI-free results get the bar.
  if (url.searchParams.get("udm") !== "14") return;

  const isMobile = window.matchMedia("(max-width: 767px)").matches;
  const tabsRow = isMobile ? findTabsRow() : null;

  const bar = makeBar(
    tabsRow ? "No AI Overview" : "No AI Overview was requested for this search.",
    "Show AI Overview",
    async () => {
      await browser.runtime.sendMessage({ type: "allow-ai-once", query });
      const next = new URL(location.href);
      next.searchParams.delete("udm");
      location.assign(next.toString());
    }
  );

  if (tabsRow) {
    // Mobile: a slim row directly under the All / Videos / Images tabs.
    bar.classList.add("aiod-bar--mobile");
    tabsRow.after(bar);
  } else {
    const anchor = document.querySelector("#rcnt") || document.querySelector("#search") || document.querySelector("#main");
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(bar, anchor);
    else document.body.prepend(bar);
  }

  // Finds the full-width row that holds Google's search tabs
  // (All, Images, News, ...), so the bar can sit right below it.
  function findTabsRow() {
    const isTab = (a) => {
      try {
        const u = new URL(a.href, location.href);
        return u.pathname === "/search" &&
          (["2", "7", "18", "28", "39", "50"].includes(u.searchParams.get("udm")) || u.searchParams.has("tbm"));
      } catch { return false; }
    };
    const tabs = [...document.querySelectorAll("a[href]")].filter(isTab);
    if (tabs.length < 2) return null;

    // Smallest element that contains at least two tab links.
    let row = tabs[0].parentElement;
    while (row && row !== document.body && tabs.filter((t) => row.contains(t)).length < 2) {
      row = row.parentElement;
    }
    if (!row || row === document.body) return null;

    // Grow outward while we are still just the tabs strip (short, and
    // not yet wrapping the results or the search box).
    const isResultsOrSearch = (el) =>
      el.querySelector("#rso, #search, #botstuff, form, input, textarea");
    while (
      row.parentElement &&
      row.parentElement !== document.body &&
      row.parentElement.offsetHeight < 120 &&
      !isResultsOrSearch(row.parentElement)
    ) {
      row = row.parentElement;
    }
    return row.offsetHeight > 0 && row.offsetHeight < 120 ? row : null;
  }

  function makeBar(text, label, onClick) {
    const wrap = document.createElement("div");
    wrap.className = "aiod-bar";
    const span = document.createElement("span");
    span.textContent = text;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "aiod-btn";
    btn.textContent = label;
    btn.addEventListener("click", () => { btn.disabled = true; onClick(); });
    wrap.append(span, btn);
    return wrap;
  }
})();
