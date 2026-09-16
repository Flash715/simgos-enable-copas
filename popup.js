const TARGET_HOST = "10.53.7.201";
const TARGET_PATH_PREFIX = "/apps/SIMpel/";

const toggleSwitch = document.getElementById("toggleSwitch");
const statusBox = document.getElementById("statusBox");
const btnReload = document.getElementById("btnReload");

// ── 1. Cek apakah tab aktif sekarang memang domain SIMGOS ──
chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
  const tab = tabs[0];
  let cocok = false;

  if (tab && tab.url) {
    try {
      const url = new URL(tab.url);
      cocok =
        url.hostname === TARGET_HOST &&
        url.pathname.startsWith(TARGET_PATH_PREFIX);
    } catch (e) {
      cocok = false;
    }
  }

  if (cocok) {
    statusBox.textContent = "✅ Extension aktif di halaman ini";
    statusBox.className = "status-box status-match";
    btnReload.disabled = false;
  } else {
    statusBox.textContent =
      "⚠️ Halaman ini bukan SIMpel/SIMGOS — extension tidak berlaku";
    statusBox.className = "status-box status-nomatch";
    btnReload.disabled = true;
  }
});

// ── 2. Load status toggle tersimpan ──
chrome.storage.local.get({ copyPasteEnabled: true }, (res) => {
  toggleSwitch.checked = res.copyPasteEnabled;
});

// ── 3. Simpan perubahan toggle ──
toggleSwitch.addEventListener("change", () => {
  chrome.storage.local.set({ copyPasteEnabled: toggleSwitch.checked });
});

// ── 4. Tombol reload — supaya perubahan toggle langsung berefek penuh ──
btnReload.addEventListener("click", () => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0]) {
      chrome.tabs.reload(tabs[0].id);
      window.close();
    }
  });
});
