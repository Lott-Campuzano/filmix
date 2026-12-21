/* ASCII Marquee — FLMX
   MIT · https://github.com/Lott-Campuzano/filmix
   <fx-ascii-marquee speed="30" label="...">...</fx-ascii-marquee> */

(function () {
  "use strict";

  if (!("customElements" in window)) return;
  if (customElements.get("fx-ascii-marquee")) return;

  var styles = [
    ":host{display:block;overflow:hidden;border-block:1px solid var(--fx-line,#283022);background:var(--fx-marquee-bg,transparent);color:var(--fx-ink,inherit)}",
    ".viewport{overflow:hidden}",
    ".track{display:flex;width:max-content;animation:fx-marquee-scroll var(--fx-duration,30s) linear infinite}",
    ":host([paused]) .track,:host([data-paused]) .track{animation-play-state:paused}",
    ":host(:hover) .track{animation-play-state:paused}",
    ".group{display:flex;align-items:center;gap:2rem;padding:.5rem 1rem;white-space:nowrap;font-family:ui-monospace,'Cascadia Mono','JetBrains Mono',Consolas,monospace;font-size:.72rem;letter-spacing:.1em;text-transform:uppercase}",
    ".group>span{display:inline-block}",
    "@keyframes fx-marquee-scroll{to{transform:translateX(-50%)}}",
    "@media (prefers-reduced-motion:reduce){.track{animation:none}.group[aria-hidden='true']{display:none}.viewport{overflow-x:auto}}"
  ].join("");

  class FxAsciiMarquee extends HTMLElement {
    static get observedAttributes() {
      return ["speed", "paused", "label"];
    }

    constructor() {
      super();
      this.attachShadow({ mode: "open" });
      this._content = "";
    }

    connectedCallback() {
      if (!this.shadowRoot) return;
      if (!this._content) {
        this._content = this.innerHTML;
        this.replaceChildren();
      }
      this.render();
    }

    attributeChangedCallback(name) {
      if (!this.shadowRoot || !this._content) return;
      if (name === "speed") this.applySpeed();
      if (name === "label") this.applyLabel();
      if (name === "paused") this.syncPaused();
    }

    render() {
      var label = this.getAttribute("label");
      if (label && !this.hasAttribute("role")) this.setAttribute("role", "region");
      this.applyLabel();

      this.shadowRoot.innerHTML =
        "<style>" + styles + "</style>" +
        '<div class="viewport"><div class="track">' +
        '<div class="group">' + this._content + "</div>" +
        '<div class="group" aria-hidden="true">' + this._content + "</div>" +
        "</div></div>";

      this.applySpeed();
      this.syncPaused();
    }

    applyLabel() {
      var label = this.getAttribute("label");
      if (label) this.setAttribute("aria-label", label);
      else this.removeAttribute("aria-label");
    }

    applySpeed() {
      var seconds = parseFloat(this.getAttribute("speed"));
      if (!Number.isFinite(seconds) || seconds <= 0) seconds = 30;
      this.style.setProperty("--fx-duration", seconds + "s");
    }

    syncPaused() {
      if (this.hasAttribute("paused")) this.setAttribute("data-paused", "");
      else this.removeAttribute("data-paused");
    }

    pause() {
      this.setAttribute("paused", "");
    }

    play() {
      this.removeAttribute("paused");
    }

    toggle() {
      if (this.hasAttribute("paused")) this.play();
      else this.pause();
    }

    get speed() {
      var value = parseFloat(this.getAttribute("speed"));
      return Number.isFinite(value) && value > 0 ? value : 30;
    }

    set speed(value) {
      var seconds = Number(value);
      if (!Number.isFinite(seconds) || seconds <= 0) seconds = 30;
      this.setAttribute("speed", String(seconds));
    }
  }

  customElements.define("fx-ascii-marquee", FxAsciiMarquee);
})();
