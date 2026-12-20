(() => {
  const script = document.querySelector('script[data-site-chrome]');
  const siteRoot = new URL('../../', script?.src || window.location.href);
  const page = document.body.dataset.sitePage || '';
  const root = document.documentElement;
  const siteBranding = String(root.dataset.siteBranding || 'Traacking');
  const siteTitle = String(root.dataset.siteTitle || 'Traacking');
  const configuredSiteIcon = String(root.dataset.siteIcon || '').trim();
  const configuredSiteLogo = String(root.dataset.siteLogo || '').trim();
  const route = (path) => new URL(path, siteRoot).href;
  const defaultSiteIcon = route('assets/favicon.svg?brand=20261220-site-icon-v2');
  const brandImage = configuredSiteLogo || configuredSiteIcon || defaultSiteIcon;
  const hasCustomSiteIcon = !configuredSiteLogo;
  const hasCustomSiteLogo = Boolean(configuredSiteLogo);
  const escapeHtml = (value) => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const safeBranding = escapeHtml(siteBranding);
  const safeBrandImage = escapeHtml(brandImage);
  const logoBrandClass = hasCustomSiteLogo ? ' has-custom-site-logo' : '';
  const iconBrandClass = hasCustomSiteIcon ? ' has-custom-site-icon' : '';
  const brandingTextHidden = hasCustomSiteLogo ? ' hidden' : '';
  const brandMark = (className, loading) => `<span class="${className}" data-site-brand-mark><img alt="" aria-hidden="true" data-site-icon data-site-logo-target src="${safeBrandImage}" loading="${loading}" decoding="async"></span>`;
  const active = (key) => page === key ? ' class="active" aria-current="page"' : '';

  const headerSlot = document.querySelector('[data-site-header]');
  if (headerSlot) {
    headerSlot.outerHTML = `
      <header class="logistics-header">
        <a aria-label="${safeBranding} home" class="logistics-brand${logoBrandClass}${iconBrandClass}" href="${route('./')}">
          ${brandMark('logistics-brand-mark', 'eager')}
          <span class="logistics-brand-text" data-site-branding-text${brandingTextHidden}>${safeBranding}</span>
        </a>
        <button aria-controls="main-navigation" aria-expanded="false" aria-label="Open menu" class="menu-toggle" type="button">
          <span></span><span></span><span></span>
        </button>
        <nav aria-label="Main navigation" class="logistics-nav" id="main-navigation">
          <a${active('home')} href="${route('./')}">Home</a>
          <a${active('services')} href="${route('services/')}">Services</a>
          <a${active('track-trace')} href="${route('track-trace/')}">Track &amp; Trace</a>
          <a${active('testimonials')} href="${route('testimonials/')}">Testimonials</a>
          <div class="header-cta-group">
            <a class="get-help-cta is-cta" href="${route('get-help/')}">Get Help</a>
            <a class="dashboard-cta" href="${route('dashboard/?resetTab=1')}" hidden>Dashboard</a>
          </div>
        </nav>
      </header>`;
  }

  const footerSlot = document.querySelector('[data-site-footer]');
  if (footerSlot) {
    footerSlot.outerHTML = `
      <footer class="site-footer">
        <div class="site-footer-brand${hasCustomSiteIcon ? ' has-custom-site-icon' : ''}${logoBrandClass}">
          ${brandMark('site-footer-mark', 'lazy')}
          <span class="site-footer-brand-text" data-site-branding-text${brandingTextHidden}>${safeBranding}</span>
        </div>
        <nav aria-label="Legal links" class="site-footer-links">
          <a href="${route('terms/')}">Terms</a>
          <a href="${route('privacy/')}">Privacy</a>
          <a href="${route('get-help/')}">Need Help?</a>
        </nav>
        <p class="site-footer-copy">© ${escapeHtml(siteTitle)}. All rights reserved.</p>
      </footer>`;
  }
})();
