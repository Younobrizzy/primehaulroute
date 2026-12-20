(() => {
  "use strict";

  window.DeliveryApp = window.DeliveryApp || {};

  const DB_NAME = "traacking-image-cache";
  const INDEX_KEY = "traacking-image-cache:v1:index";
  const ITEM_PREFIX = "traacking-image-cache:v1:item:";

  // Remove only the legacy copies written by the previous custom image cache.
  // New image caching is handled by the browser's HTTP cache from Cache-Control
  // response headers; image bytes are not written into LocalStorage or IndexedDB.
  const clearLegacyImageStorage = () => {
    try {
      for (let index = window.localStorage.length - 1; index >= 0; index -= 1) {
        const key = window.localStorage.key(index);
        if (key === INDEX_KEY || (key && key.startsWith(ITEM_PREFIX))) {
          window.localStorage.removeItem(key);
        }
      }
    } catch (_) {
      // Storage may be unavailable in private browsing or restricted contexts.
    }

    if (!window.indexedDB?.deleteDatabase) return Promise.resolve();
    return new Promise((resolve) => {
      try {
        const request = window.indexedDB.deleteDatabase(DB_NAME);
        request.onsuccess = request.onerror = request.onblocked = () => resolve();
      } catch (_) {
        resolve();
      }
    });
  };

  // Preserve the existing resolver API for the gallery and branding code.
  // Returning the original URL lets the browser apply its native HTTP cache.
  const resolve = (source) => Promise.resolve(String(source || ""));
  const scan = () => {};
  const isCacheableUrl = (source) => {
    try {
      const url = new URL(String(source || ""), window.location.href);
      return url.origin === window.location.origin && (
        url.pathname.startsWith("/assets/images/")
        || url.pathname.startsWith("/api/public/assets/")
        || url.pathname.startsWith("/api/public/shipment-images/")
      );
    } catch (_) {
      return false;
    }
  };

  window.DeliveryApp.imageCache = {
    resolve,
    scan,
    clear: clearLegacyImageStorage,
    isCacheableUrl
  };

  void clearLegacyImageStorage();
})();
