// ────────────────────────────────────────────────────────────
// Enable Copy Paste - SIMGOS (v3 — pendekatan aman, non-invasif)
// Sama seperti teknik di extension "Enable Copy Paste (ECP)"
// ────────────────────────────────────────────────────────────

(function () {
  "use strict";

  const BLOCKED_EVENTS = [
    "copy",
    "cut",
    "paste",
    "contextmenu",
    "selectstart",
    "dragstart",
  ];

  let enabled = true;

  // ── Inti: cegat event di fase CAPTURE pada document, hentikan
  // propagasinya SEBELUM sampai ke listener blokir yang dipasang situs
  // di elemen spesifik. Ini TIDAK menyentuh prototype apa pun, jadi
  // gak akan mengganggu logic aplikasi SIMGOS yang lain.
  BLOCKED_EVENTS.forEach((evt) => {
    document.addEventListener(
      evt,
      function (e) {
        if (!enabled) return;
        e.stopPropagation();
      },
      true, // capture phase — jalan duluan sebelum listener situs
    );
  });

  // ── Bersihkan atribut inline yang sudah ada di HTML (oncopy="return false" dkk) ──
  function stripInlineHandlers(root) {
    if (!enabled || !root || !root.querySelectorAll) return;
    BLOCKED_EVENTS.forEach((evt) => {
      const attr = "on" + evt;
      root
        .querySelectorAll("[" + attr + "]")
        .forEach((el) => el.removeAttribute(attr));
      if (root.hasAttribute && root.hasAttribute(attr)) {
        root.removeAttribute(attr);
      }
    });
  }

  const observer = new MutationObserver((mutations) => {
    if (!enabled) return;
    mutations.forEach((m) => {
      m.addedNodes.forEach((node) => {
        if (node.nodeType === 1) stripInlineHandlers(node);
      });
    });
  });

  function startObserving() {
    stripInlineHandlers(document.documentElement);
    stripInlineHandlers(document.body);
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
    });
  }

  // ── Paksa aktifkan seleksi teks lewat CSS ──
  function injectCss() {
    if (document.getElementById("__copypaste_override_style")) return;
    const style = document.createElement("style");
    style.id = "__copypaste_override_style";
    style.textContent = `
            * {
                -webkit-user-select: text !important;
                -moz-user-select: text !important;
                -ms-user-select: text !important;
                user-select: text !important;
            }
        `;
    (document.head || document.documentElement).appendChild(style);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      injectCss();
      startObserving();
    });
  } else {
    injectCss();
    startObserving();
  }

  // ── Baca status ON/OFF dari storage ──
  if (typeof chrome !== "undefined" && chrome.storage) {
    chrome.storage.local.get({ copyPasteEnabled: true }, (res) => {
      enabled = res.copyPasteEnabled;
    });

    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === "local" && changes.copyPasteEnabled) {
        enabled = changes.copyPasteEnabled.newValue;
      }
    });
  }
})();
