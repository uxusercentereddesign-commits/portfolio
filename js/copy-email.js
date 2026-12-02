/* Copy email: every "Email" link (data-copy-email) copies the address instead of opening a mail app,
   then shows a "Copied!" tip just to the bottom right of the cursor for a moment (css/copy-email.css).
   The address is read from the link's mailto:, so it lives only in the HTML. Without JS, or if copying
   fails, the mailto: link still works. Shared by the home page and the case studies. */
(() => {
  const links = document.querySelectorAll("[data-copy-email]");
  if (!links.length) return;

  // one tip for the whole page, placed where the click happened
  const tip = document.createElement("span");
  tip.className = "copy-tip";
  tip.setAttribute("role", "status");   // screen readers announce "Copied!"
  document.body.appendChild(tip);
  let timer = 0;

  links.forEach((link) => {
    link.addEventListener("click", (e) => {
      if (!navigator.clipboard) return;   // no clipboard (old browser / not https): let the mailto: open
      e.preventDefault();
      const address = link.getAttribute("href").replace(/^mailto:/, "");
      navigator.clipboard.writeText(address).then(() => {
        // a keyboard "click" has no cursor position: use the link's bottom right corner instead
        const box = link.getBoundingClientRect();
        let x = e.detail ? e.clientX : box.right;
        const y = e.detail ? e.clientY : box.bottom;
        tip.textContent = "Copied!";
        // near the right edge (the top bar's Email link on phones): slide left so the tip stays on screen
        // (12px is the cursor offset in css/copy-email.css, 8px a small margin from the edge)
        x = Math.min(x, window.innerWidth - tip.offsetWidth - 12 - 8);
        tip.style.setProperty("--copy-tip-x", x + "px");
        tip.style.setProperty("--copy-tip-y", y + "px");
        delete tip.dataset.visible;
        void tip.offsetWidth;   // restart the fade-in on a repeat click
        tip.dataset.visible = "true";
        clearTimeout(timer);
        timer = setTimeout(() => { delete tip.dataset.visible; tip.textContent = ""; }, 1800);
      }).catch(() => { location.href = link.href; });   // copying refused: fall back to the mail app
    });
  });
})();
