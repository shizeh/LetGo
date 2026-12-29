// The sites Let Go works on. Shared by every page of the extension.
// A saved profile is "name" on X, "ig:name" on Instagram, "tt:name" on TikTok.
const SITES = {
  x: {
    name: "X",
    home: "https://x.com/home",
    hosts: ["x.com", "twitter.com", "mobile.x.com", "mobile.twitter.com"],
    valid: /^\w{1,15}$/,
    reserved: ["home", "explore", "notifications", "messages", "search", "settings", "i", "compose",
      "login", "logout", "signup", "tos", "privacy", "jobs", "premium", "hashtag"],
    fromPath: (seg) => seg[0]
  },
  ig: {
    name: "Instagram",
    home: "https://www.instagram.com/",
    hosts: ["www.instagram.com", "instagram.com"],
    valid: /^[\w.]{1,30}$/,
    reserved: ["explore", "reels", "reel", "p", "tv", "direct", "accounts", "stories", "highlights", "about", "legal",
      "developer", "emails", "challenge", "web", "api", "your_activity", "notifications", "archive", "press",
      "directory", "create", "session", "topics", "graphql", "oauth", "popular", "guides", "privacy", "terms"],
    fromPath: (seg) => (seg[0] === "stories" ? seg[1] : seg[0])
  },
  tt: {
    name: "TikTok",
    home: "https://www.tiktok.com/",
    hosts: ["www.tiktok.com", "tiktok.com", "m.tiktok.com"],
    valid: /^[\w.]{1,24}$/,
    reserved: [],
    fromPath: (seg) => (seg[0]?.startsWith("@") ? seg[0].slice(1) : null)
  }
};

const siteOfHost = (host) => Object.keys(SITES).find((id) => SITES[id].hosts.includes(host.toLowerCase()));

// The username an address belongs to, or null when it is not a profile
function handleIn(site, path) {
  const { fromPath, reserved, valid } = SITES[site];
  const name = fromPath(path.toLowerCase().split(/[?#]/)[0].split("/").filter(Boolean));
  return name && valid.test(name) && !reserved.includes(name) ? name : null;
}

const toKey = (site, name) => (site === "x" ? name : `${site}:${name}`);

function fromKey(key) {
  const [a, b] = key.replace(/^@/, "").trim().toLowerCase().split(":");
  return b === undefined ? { site: "x", name: a } : { site: a, name: b };
}
