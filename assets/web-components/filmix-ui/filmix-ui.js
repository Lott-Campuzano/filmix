/* Filmix UI Kit — web components
   MIT · Filmix
   Sin dependencias. Define <fx-badge> y <fx-card>. */

(function () {
  "use strict";

  if (!("customElements" in window)) return;

  class FxBadge extends HTMLElement {
    static get observedAttributes() {
      return ["tone"];
    }

    connectedCallback() {
      if (!this.classList.contains("fx-badge")) this.classList.add("fx-badge");
      if (!this.hasAttribute("role")) this.setAttribute("role", "status");
      this.sync();
    }

    attributeChangedCallback() {
      this.sync();
    }

    sync() {
      var tone = this.getAttribute("tone") || "neutral";
      if (tone === "neutral") this.removeAttribute("data-tone");
      else this.setAttribute("data-tone", tone);
    }
  }

  class FxCard extends HTMLElement {
    connectedCallback() {
      if (!this.classList.contains("fx-card")) this.classList.add("fx-card");
      if (!this.hasAttribute("tabindex") && this.hasAttribute("interactive")) {
        this.setAttribute("tabindex", "0");
      }
    }
  }

  if (!customElements.get("fx-badge")) {
    customElements.define("fx-badge", FxBadge);
  }
  if (!customElements.get("fx-card")) {
    customElements.define("fx-card", FxCard);
  }
})();
