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

  const bar = makeBar("No AI Overview was requested for this search.", "Show AI Overview", async () => {
    await browser.runtime.sendMessage({ type: "allow-ai-once", query });
    const next = new URL(location.href);
    next.searchParams.delete("udm");
    location.assign(next.toString());
  });

  // Start in the general spot above the results, so the button is always there.
  /*const anchor = document.querySelector("#rcnt") || document.querySelector("#search") || document.querySelector("#main");
  if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(bar, anchor);
  else document.body.prepend(bar);*/

  // On phones, move it to a slim row just before Google's #appbar element.
  // Google sometimes adds #appbar a moment after the page loads, so keep
  // looking for a few seconds if it is not there yet.
  if (!placeBeforeAppbar()) {
    let queued = false;
    const observer = new MutationObserver(() => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        if (placeBeforeAppbar()) observer.disconnect();
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });
    setTimeout(() => {observer.disconnect(); document.body.prepend(bar);}, 5000);
  }

  function placeBeforeAppbar() {

    const appbar = document.getElementById("appbar");
    if (!appbar || !appbar.parentNode) return false;
    const isMobile = window.matchMedia("(max-width: 767px)").matches;
    if(isMobile){
      const holder = document.createElement("div");
      holder.classList.add("aiod-bar-mobile-holder");
      bar.classList.add("aiod-bar--mobile");
      bar.querySelector("span").textContent = "No AI Overview";
      holder.append(bar)
      appbar.parentNode.insertBefore(holder, appbar);
      return true;
    }
    appbar.parentNode.insertBefore(bar, appbar);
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
