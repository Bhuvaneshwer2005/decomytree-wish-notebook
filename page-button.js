// Adds a tiny notebook to the right edge of decomytree.net. Clicking it slides
// the same notebook out that the toolbar button opens.

(() => {
  const host = document.createElement("div");
  host.id = "wish-notebook";
  const root = host.attachShadow({ mode: "closed" });

  root.innerHTML = `
    <style>
      :host { all: initial; }
      .tab {
        position: fixed; right: 0; top: 50%; z-index: 2147483000;
        width: 46px; height: 58px; margin-top: -29px; padding: 0;
        border: 0; background: none; cursor: pointer;
        transform: translateX(8px); transition: transform .2s ease;
        filter: drop-shadow(0 3px 8px rgba(0, 0, 0, .35));
      }
      .tab:hover, .tab:focus-visible, .tab[aria-expanded="true"] { transform: none; }
      .tab:focus-visible { outline: 2px solid #f4efdf; outline-offset: 2px; border-radius: 8px; }
      .tab svg { display: block; width: 100%; height: 100%; }
      iframe {
        position: fixed; right: 54px; top: 50%; z-index: 2147483000;
        width: 360px; height: 540px; margin-top: -270px;
        max-width: calc(100vw - 62px); border: 0; border-radius: 18px;
        box-shadow: 0 18px 50px rgba(0, 0, 0, .45); color-scheme: light;
      }
      iframe[hidden] { display: none; }
      @media (max-height: 560px) {
        iframe { top: 8px; margin-top: 0; height: calc(100vh - 16px); }
      }
      @media (prefers-reduced-motion: reduce) { .tab { transition: none; } }
    </style>
    <button class="tab" type="button" aria-expanded="false" aria-label="Open my wish notebook" title="My wish notebook">
      <svg viewBox="0 0 46 58" aria-hidden="true">
        <rect x="9" y="5" width="34" height="50" rx="5" fill="#f4efdf"/>
        <rect x="7" y="3" width="34" height="50" rx="5" fill="#b23a43"/>
        <rect x="12.5" y="7.500" width="24" height="41" rx="3" fill="none" stroke="#e9a9a0" stroke-dasharray="2.500 2.500"/>
        <path d="M24.500 14l7 10h-3l5.500 9h-19l5.500-9h-3z" fill="#f4efdf"/>
        <circle cx="22" cy="28" r="1.100" fill="#173c34"/><circle cx="27" cy="28" r="1.100" fill="#173c34"/>
        <path d="M23.200 30q1.300 1.300 2.600 0" fill="none" stroke="#173c34" stroke-linecap="round"/>
        <g fill="none" stroke="#e2c98f" stroke-width="2" stroke-linecap="round">
          <path d="M4 12h7M4 22h7M4 32h7M4 42h7"/>
        </g>
      </svg>
    </button>
    <iframe hidden title="My wish notebook" allow="clipboard-write"></iframe>`;

  const tab = root.querySelector(".tab");
  const frame = root.querySelector("iframe");

  function show(open) {
    if (open && !frame.src) frame.src = chrome.runtime.getURL("notebook.html");
    frame.hidden = !open;
    tab.setAttribute("aria-expanded", String(open));
    tab.setAttribute("aria-label", open ? "Close my wish notebook" : "Open my wish notebook");
  }

  tab.addEventListener("click", () => show(frame.hidden));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !frame.hidden) show(false);
  });

  document.documentElement.append(host);
})();
