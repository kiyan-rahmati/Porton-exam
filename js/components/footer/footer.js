const FOOTER_MARKUP = `
  <footer class="site-footer" aria-label="Platform credits">
    <div class="footer-brand">
      <div class="footer-logo-wrap">
        <img class="footer-logo" src="assets/images/brand/artax-dev-logo.png" alt="Artax Dev" loading="lazy">
        <span class="footer-logo-fallback" aria-hidden="true">A</span>
      </div>
      <div class="footer-brand-copy">
        <strong>ARTAX DEV</strong>
        <span>Engineering the Future</span>
        <small>Engineered with purpose</small>
      </div>
    </div>
    <div class="footer-description">
      <p>Proton Exam is built through engineering thinking and a commitment to smarter learning management and assessment.</p>
      <div class="footer-meta">
        <span>Designed &amp; Developed by <b>Artax Dev</b></span>
        <span>© 2026 Proton Exam. All Rights Reserved.</span>
      </div>
    </div>
  </footer>`;

function mountOne(host, extraClass = "") {
  if (!host || host.querySelector(":scope > .site-footer")) return;
  const wrapper = document.createElement("div");
  wrapper.innerHTML = FOOTER_MARKUP.trim();
  const footer = wrapper.firstElementChild;
  if (extraClass) footer.classList.add(extraClass);
  const logo = footer.querySelector(".footer-logo");
  const fallback = footer.querySelector(".footer-logo-fallback");
  logo.addEventListener("load", () => { fallback.hidden = true; });
  logo.addEventListener("error", () => { logo.hidden = true; fallback.hidden = false; });
  // If the browser already resolved the image before listeners were attached.
  if (logo.complete && logo.naturalWidth > 0) fallback.hidden = true;
  host.append(footer);
}

export function mountBrandFooters() {
  mountOne(document.querySelector(".login-panel"), "site-footer-login");
  mountOne(document.querySelector(".main-area"), "site-footer-dashboard");
}
