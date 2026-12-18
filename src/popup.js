const box = document.getElementById("enabled");
browser.storage.local.get({ enabled: true }).then((s) => { box.checked = s.enabled; });
box.addEventListener("change", () => browser.storage.local.set({ enabled: box.checked }));
