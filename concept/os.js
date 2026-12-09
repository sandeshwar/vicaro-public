/* Vicaro concept OS — single-stage window manager.
   One focused app at a time (PostHog-style): opening a window replaces
   the current one. No cascade, drag, minimize, or taskbar buttons.
   Content renderers (app.js) only fill .win-body; this file owns chrome.
   Shape mirrors future React/Gatsby components 1:1. */
(() => {
  "use strict";

  const $ = (s, r) => (r || document).querySelector(s);

  function createOS({ desktop, onFocus, onOpen, onClose }) {
    const defs = new Map();
    const wins = new Map(); // id -> {def, el, built}
    let activeId = null;

    const statusEl = () => document.querySelector("#taskStatus");

    function updateStatus() {
      const el = statusEl();
      if (!el) return;
      const def = activeId ? defs.get(activeId) : null;
      el.textContent = def ? def.file + " · " + (def.title || "") : "";
    }

    function place(def, el) {
      const d = desktop.getBoundingClientRect();
      const w = Math.min(def.w || 860, Math.max(300, d.width - 32));
      el.style.width = w + "px";
      el.style.height = "100%";
      el.style.left = "";
      el.style.top = "";
    }

    function focus(id) {
      const win = wins.get(id);
      if (!win) return;
      wins.forEach((w, wid) => {
        w.el.classList.toggle("is-active", wid === id);
      });
      activeId = id;
      updateStatus();
      if (onFocus) onFocus(id);
    }

    function close(id) {
      const win = wins.get(id);
      if (!win) return;
      win.el.remove();
      wins.delete(id);
      if (activeId === id) activeId = null;
      if (onClose) onClose(id);
      if (activeId) { updateStatus(); if (onFocus) onFocus(activeId); }
      else { updateStatus(); if (onFocus) onFocus(null); }
    }

    function open(id) {
      const def = defs.get(id);
      if (!def) return null;
      if (wins.has(id)) {
        focus(id);
        return wins.get(id).el;
      }
      // Single stage: replace whatever is open.
      [...wins.keys()].forEach(close);
      const el = document.createElement("section");
      el.className = "window is-active";
      el.dataset.id = id;
      el.setAttribute("role", "dialog");
      el.setAttribute("aria-label", def.title || def.file);
      el.innerHTML =
        '<header class="win-bar">' +
          '<span class="win-dots">' +
            '<button type="button" data-act="close" aria-label="Close window">×</button>' +
          "</span>" +
          '<span class="win-title"></span>' +
        "</header>" +
        '<div class="win-body"></div>';
      $(".win-title", el).textContent = def.file;
      desktop.appendChild(el);

      const win = { def, el, built: false };
      wins.set(id, win);

      el.addEventListener("pointerdown", () => focus(id), true);
      const closeBtn = $(".win-dots button", el);
      if (closeBtn) closeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        // Closing the stage returns home rather than an empty desktop.
        if (id !== "home" && defs.has("home")) open("home");
        else close(id);
      });

      place(def, el);
      const body = $(".win-body", el);
      def.build(body, el, api);
      win.built = true;
      activeId = id;
      updateStatus();
      const hd = $(".win-body h1, .win-body h2", el);
      if (onOpen) onOpen(id);
      if (onFocus) onFocus(id);
      return el;
    }

    function resetLayout() {
      [...wins.keys()].forEach(close);
      if (defs.has("home")) open("home");
    }

    const api = {
      register(defsArr) { defsArr.forEach((d) => defs.set(d.id, d)); },
      open, close, focus, resetLayout,
      minimize() {},
      toggleMax() {},
      get: (id) => (wins.get(id) ? wins.get(id).el : null),
      isOpen: (id) => wins.has(id),
      active: () => activeId,
      defs: () => [...defs.values()],
    };

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && activeId) {
        const launcher = document.querySelector("#launcher");
        if (launcher && !launcher.hidden) return; // launcher handles its own Escape
      }
    });
    window.addEventListener("resize", () => {
      wins.forEach((win) => place(win.def, win.el));
    });

    return api;
  }

  window.VOS = { createOS };
})();
