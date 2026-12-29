// Runs on X, Instagram and TikTok. Sends blocked profiles to the Let Go screen before they show.

const SITE = siteOfHost(location.hostname);

// One post or video in a feed, on each site
const ITEMS = {
  x: '[data-testid="cellInnerDiv"], [data-testid="UserCell"], article',
  ig: "article",
  tt: 'article, [data-e2e="recommend-list-item-container"], [data-e2e="explore-item"], [data-e2e="search_top-item"], [data-e2e="search_video-item"], [data-e2e="user-post-item"]'
}[SITE];

let blocked = new Set();
let ready = false;
let leaving = false;
let scheduled = false;

const setBlocked = (keys) => {
  blocked = new Set(keys.map(fromKey).filter((p) => p.site === SITE).map((p) => p.name));
};
const isBlocked = (path) => blocked.has(handleIn(SITE, path));
const handleOf = (a) => (a.origin === location.origin ? handleIn(SITE, a.pathname) : null);

// The page stays invisible until we know whether it is a blocked profile
const cover = (on) => { document.documentElement.style.visibility = on ? "hidden" : ""; };

// Replacing the page also takes the name out of the address bar and the tab
function leave() {
  if (leaving) return;
  leaving = true;
  cover(true);
  location.replace(chrome.runtime.getURL("wall.html") + "#" + SITE);
}

function addStyle() {
  if (document.getElementById("letgo-style") || !document.documentElement) return;
  const style = document.createElement("style");
  style.id = "letgo-style";
  style.textContent = "[data-letgo] { display: none !important; }";
  document.documentElement.append(style);
}

const postOf = (a) => {
  let item = null;
  for (let el = a.closest(ITEMS); el; el = el.parentElement?.closest(ITEMS)) item = el; // the outermost box
  return item;
};
// The author is the first profile linked in a post. On Instagram and TikTok, the other links
// are likes, comments or mentions, and those should not take a friend's post away.
const authorOf = (item) => {
  for (const a of item.querySelectorAll("a[href]")) {
    const name = handleOf(a);
    if (name) return name;
  }
  return null;
};

function whatToHide() {
  const hide = new Set();
  if (!blocked.size) return hide;
  for (const a of document.querySelectorAll("a[href]")) {
    if (!blocked.has(handleOf(a))) continue;
    const item = postOf(a);
    // On X, a post that quotes or mentions them goes too
    hide.add(item && (SITE === "x" || blocked.has(authorOf(item))) ? item : a);
  }
  // Instagram story circles are buttons, with the name only in their label
  if (SITE === "ig") {
    for (const b of document.querySelectorAll("li [aria-label]")) {
      if (!b.matches('button, [role="button"]') || !b.querySelector("canvas, img")) continue;
      const words = b.getAttribute("aria-label").toLowerCase().split(/[^\w.]+/).map((w) => w.replace(/\.+$/, ""));
      if (words.some((w) => blocked.has(w))) hide.add(b.closest("li"));
    }
  }
  return hide;
}

function hideInPage() {
  const hide = whatToHide();
  // Sites reuse the same boxes for other people, so what is no longer theirs comes back
  document.querySelectorAll("[data-letgo]").forEach((el) => { if (!hide.has(el)) el.removeAttribute("data-letgo"); });
  hide.forEach((el) => {
    el.setAttribute("data-letgo", "");
    el.querySelectorAll("video").forEach((v) => { if (!v.paused) v.pause(); });
  });
}

// An Instagram post address has no name in it, so look at who posted it
function isTheirPost() {
  if (SITE !== "ig" || !/^\/(p|reel|reels|tv)\/[^/]+/.test(location.pathname)) return false;
  const root = [...document.querySelectorAll('[role="dialog"]')].pop() || document.querySelector("main");
  if (!root) return false;
  for (const a of root.querySelectorAll("a[href]")) {
    if (a.closest("article[data-letgo]")) continue;
    const name = handleOf(a);
    if (name) return blocked.has(name);
  }
  return false;
}

function check() {
  scheduled = false;
  if (!ready || leaving) return;
  if (isBlocked(location.pathname) || isTheirPost()) return leave();
  addStyle();
  hideInPage();
}

if (handleIn(SITE, location.pathname)) cover(true);

chrome.storage.sync.get({ handles: [] }, (d) => {
  setBlocked(d.handles);
  ready = true;
  check();
  if (!leaving) cover(false);
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "sync" && changes.handles) {
    setBlocked(changes.handles.newValue || []);
    check();
  }
});

// The Let Go window asks which profile is open, to offer hiding it in one click
chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (msg === "which-profile") reply({ site: SITE, name: handleIn(SITE, location.pathname) });
});

// A click on a blocked profile never opens it
document.addEventListener("click", (e) => {
  if (e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest?.("a[href]");
  if (!a || !blocked.has(handleOf(a))) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  leave();
}, true);

// These sites change pages without reloading, so watch for changes
new MutationObserver(() => {
  if (ready && !leaving && isBlocked(location.pathname)) return leave();
  if (!scheduled) {
    scheduled = true;
    requestAnimationFrame(check);
  }
}).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["href"] });
