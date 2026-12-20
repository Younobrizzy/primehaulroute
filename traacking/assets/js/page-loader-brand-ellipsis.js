(() => {
  const loader = document.querySelector("[data-page-loader]");
  if (!loader) return;

  const context = loader.dataset.context || document.body.dataset.loaderContext || "public";
  const message = loader.querySelector("[data-loader-message]");
  const brandName = loader.querySelector("[data-loader-brand]");
  const retry = loader.querySelector("[data-loader-retry]");
  const brandingStorageKey = "deliveryapp.siteBranding";
  let dismissed = false;
  let dismissTimer = null;
  const startedAt = Date.now();
  const minimumDisplayMs = 320;

  const readCachedBranding = () => {
    try { return String(window.localStorage.getItem(brandingStorageKey) || "").trim(); }
    catch (_) { return ""; }
  };
  const cacheBranding = (branding) => {
    if (!branding) return;
    try { window.localStorage.setItem(brandingStorageKey, branding); }
    catch (_) { /* Storage may be unavailable; the active page still uses its config. */ }
  };

  const applyBranding = (config = window.DeliveryApp?.siteConfig) => {
    if (!loader.isConnected) return;

    const serverBranding = String(document.documentElement.getAttribute("data-site-branding") || "").trim().replace(/\s+/g, " ");
    const configuredBranding = String(config?.siteBranding || "").trim().replace(/\s+/g, " ");
    const hasResolvedConfig = Boolean(config && typeof config === "object");
    const branding = serverBranding
      || (hasResolvedConfig ? (config.isPlaceholder ? "" : configuredBranding) : readCachedBranding());
    cacheBranding(branding);

    if (brandName) {
      brandName.textContent = branding;
      brandName.hidden = !branding;
    }
    if (message) {
      message.textContent = branding ? `Loading ${branding}…` : "";
      message.hidden = !branding;
    }
    if (branding) loader.setAttribute("aria-label", `Loading ${branding}…`);
    else loader.removeAttribute("aria-label");
  };

  // Use server-rendered branding immediately where available, then replace it
  // with the saved site configuration once the shared config loader resolves.
  applyBranding();
  window.addEventListener("siteConfigReady", (event) => applyBranding(event.detail));
  const siteConfigReady = window.DeliveryApp?.siteConfigReady;
  if (siteConfigReady && typeof siteConfigReady.then === "function") {
    siteConfigReady.then(applyBranding).catch(() => applyBranding());
  }

  loader.hidden = false;

  const dismiss = () => {
    if (dismissed) return;
    dismissed = true;
    const wait = Math.max(0, minimumDisplayMs - (Date.now() - startedAt));
    window.setTimeout(() => {
      loader.classList.add("is-leaving");
      window.setTimeout(() => loader.remove(), 300);
    }, wait);
    if (dismissTimer) window.clearTimeout(dismissTimer);
  };

  window.PageLoader = window.PageLoader || {};
  window.PageLoader.complete = (targetContext) => {
    if (targetContext && targetContext !== context) return;
    dismiss();
  };
  retry?.addEventListener("click", () => window.location.reload());

  if (context === "public") {
    const configReady = window.DeliveryApp?.siteConfigReady;
    const ready = Promise.all([
      new Promise((resolve) => {
        if (document.readyState === "complete") resolve();
        else window.addEventListener("load", resolve, { once: true });
      }),
      Promise.resolve(configReady).catch(() => undefined)
    ]);
    // Public pages must not be held hostage by optional settings or remote assets.
    Promise.race([ready, new Promise((resolve) => window.setTimeout(resolve, 7200))]).then(dismiss);
    return;
  }

  if (context === "access") {
    let authResolved = false;
    const finishAccessResolution = () => {
      authResolved = true;
      Promise.resolve(window.DeliveryApp?.siteConfigReady).catch(() => undefined).then(dismiss);
    };
    window.addEventListener("accessSessionResolved", finishAccessResolution, { once: true });
    if (window.accessSessionResolved) finishAccessResolution();
    // Show the form if session restoration is unavailable or unusually slow.
    dismissTimer = window.setTimeout(() => {
      if (!authResolved) dismiss();
    }, 9500);
    return;
  }

  if (context === "dashboard") {
    dismissTimer = window.setTimeout(() => {
      if (dismissed) return;
      loader.classList.add("is-delayed");
    }, 12000);
  }
})();
