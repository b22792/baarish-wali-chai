/* Bridge injected into every decrypted page at build time.
   Keeps the service worker holding the session key while a tab is open
   (browsers may stop an idle SW; the key itself lives only in
   sessionStorage for this tab), and makes sign-out really lock. */
"use strict";
(function () {
  function handKey() {
    const keyB64 = sessionStorage.getItem("chai-key");
    const indexJson = sessionStorage.getItem("chai-index");
    if (!keyB64 || !indexJson || !navigator.serviceWorker?.controller) return;
    try {
      navigator.serviceWorker.controller.postMessage({
        type: "unlock", keyB64, index: JSON.parse(indexJson),
      });
    } catch {}
  }
  handKey();
  setInterval(handKey, 15000);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) handKey();
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest("#signOutBtn")) return;
    sessionStorage.removeItem("chai-key");
    sessionStorage.removeItem("chai-index");
    sessionStorage.removeItem("chai-inside");
    sessionStorage.removeItem("chai-next");
    navigator.serviceWorker?.controller?.postMessage({ type: "lock" });
    // Reload so the encrypted unlock shell takes over.
    setTimeout(() => location.replace("index.html"), 60);
  }, true);
})();
