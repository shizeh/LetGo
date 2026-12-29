const t = (k, s) => chrome.i18n.getMessage(k, s);
const $ = (id) => document.getElementById(id);

// Typing this phrase to remove someone is a small, deliberate speed bump
const PHRASE = t("unlockPhrase");
let shown = false; // names stay hidden until asked for

document.documentElement.lang = t("lang");
document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
document.querySelectorAll("[data-i18n-ph]").forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
document.querySelectorAll("[data-i18n-label]").forEach((el) => { el.setAttribute("aria-label", t(el.dataset.i18nLabel)); });

function make(tag, text, props = {}) {
  const el = Object.assign(document.createElement(tag), props);
  if (text != null) el.textContent = text;
  return el;
}

const plural = (n, zero, one, many) => (n === 0 ? t(zero) : n === 1 ? t(one) : t(many, [String(n)]));

chrome.storage.local.get({ saved: 0 }, (d) => {
  $("count").textContent = plural(d.saved, "countZero", "countOne", "countMany");
});

/* People */

const ids = Object.keys(SITES);
const getKeys = (then) => chrome.storage.sync.get({ handles: [] }, (d) => then(d.handles));

function render(keys) {
  const groups = ids.map((id) => [id, keys.filter((k) => fromKey(k).site === id)]).filter(([, g]) => g.length);
  const total = plural(keys.length, "hiddenZero", "hiddenOne", "hiddenMany");
  $("total").textContent = groups.length
    ? `${total} (${groups.map(([id, g]) => (groups.length > 1 ? `${SITES[id].name} ${g.length}` : SITES[id].name)).join(", ")})`
    : total;
  $("toggle").hidden = !keys.length;
  $("toggle").textContent = t(shown ? "hideNames" : "showNames");
  $("toggle").setAttribute("aria-expanded", shown);
  $("list").hidden = !shown || !keys.length;
  $("list").replaceChildren(...(shown ? groups.flatMap(([id, g]) => {
    const ul = make("ul");
    ul.append(...g.map(row));
    return [make("h3", SITES[id].name), ul];
  }) : []));
}

const load = () => getKeys(render);

function row(key) {
  const { site, name } = fromKey(key);
  const li = make("li");
  const btn = make("button", t("remove"), { className: "quiet", type: "button", onclick: () => askRemove(li, key) });
  btn.setAttribute("aria-label", `${t("remove")} @${name}, ${SITES[site].name}`);
  li.append(make("span", "@" + name), btn);
  return li;
}

// Says what just happened. A typo can be undone right away, without the phrase.
function say(text, undoKeys) {
  $("said").hidden = false;
  $("status").textContent = text;
  $("undo").hidden = !undoKeys;
  $("undo").onclick = undoKeys && (() => getKeys((keys) => {
    chrome.storage.sync.set({ handles: keys.filter((k) => !undoKeys.includes(k)) }, () => {
      $("said").hidden = true;
      $("handle").focus();
      load();
    });
  }));
}

function hide(wanted, then) {
  getKeys((keys) => {
    const fresh = wanted.filter((k) => !keys.includes(k));
    if (!fresh.length) { say(t("already")); return then(); }
    chrome.storage.sync.set({ handles: [...keys, ...fresh] }, () => {
      if (chrome.runtime.lastError) return say(t("full"));
      say(t("added"), fresh);
      load();
      then();
    });
  });
}

function askRemove(li, key) {
  const msg = make("p", t("confirmPrompt", [PHRASE]));
  msg.setAttribute("role", "status");
  const field = make("input", null, { autocomplete: "off" });
  field.setAttribute("aria-label", t("confirmLabel"));
  const form = make("form", null, {
    style: "display:block",
    onsubmit: (e) => {
      e.preventDefault();
      if (field.value.trim().toLowerCase() !== PHRASE.toLowerCase()) {
        msg.textContent = t("wrongPhrase", [PHRASE]);
        return;
      }
      chrome.storage.sync.get({ handles: [] }, (d) => {
        chrome.storage.sync.set({ handles: d.handles.filter((x) => x !== key) }, load);
      });
    }
  });
  const buttons = make("div");
  buttons.append(make("button", t("remove"), { className: "quiet", type: "submit" }), make("button", t("keep"), { type: "button", onclick: load }));
  form.append(msg, field, buttons);
  li.className = "confirm";
  li.replaceChildren(form);
  field.focus();
}

$("toggle").addEventListener("click", () => { shown = !shown; load(); });

/* Adding someone */

const boxes = {};
ids.forEach((id) => {
  const label = make("label");
  boxes[id] = make("input", null, { type: "checkbox" });
  label.append(boxes[id], make("span", SITES[id].name));
  $("sites").append(label);
});
const pick = (list) => ids.forEach((id) => { boxes[id].checked = list.includes(id); });

// A profile link says by itself which app it is
function readLink(text) {
  const m = text.trim().match(/^(?:https?:\/\/)?([\w.-]+\.com)(\/.*)$/i);
  const host = m && m[1].toLowerCase();
  const site = m && (siteOfHost(host) || siteOfHost("www." + host));
  return m && { site, name: site ? handleIn(site, m[2]) : null };
}

$("handle").addEventListener("input", () => {
  const link = readLink($("handle").value);
  if (link?.site) pick([link.site]);
});

$("add").addEventListener("submit", (e) => {
  e.preventDefault();
  const link = readLink($("handle").value);
  const name = link ? link.name : $("handle").value.trim().replace(/^@/, "").toLowerCase();
  const on = link ? [link.site] : ids.filter((id) => boxes[id].checked);
  if (!name || !/^[\w.]+$/.test(name)) return say(t("badHandle"));
  if (!on.length) return say(t("pickSite"));
  const wrong = on.find((id) => !SITES[id].valid.test(name));
  if (wrong) return say(t("badOn", [SITES[wrong].name]));
  hide(on.map((id) => toKey(id, name)), () => {
    $("handle").value = "";
    $("handle").focus();
    chrome.storage.local.set({ lastSites: on });
  });
});

// Starts on the app that is open, or else on the last one used
chrome.storage.local.get({ lastSites: ["x"] }, ({ lastSites }) => {
  pick(lastSites);
  chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) => {
    if (!tab) return;
    chrome.tabs.sendMessage(tab.id, "which-profile", (open) => {
      if (chrome.runtime.lastError || !open) return;
      pick([open.site]);
      if (!open.name) return;
      $("openHelp").textContent = t("openHelp", [SITES[open.site].name]);
      $("open").hidden = false;
      $("open").onclick = () => hide([toKey(open.site, open.name)], () => { $("open").hidden = true; });
    });
  });
});

/* Your own notes */

const loadNotes = () => chrome.storage.sync.get({ myNotes: [] }, ({ myNotes }) => {
  $("myNotes").replaceChildren(...myNotes.map((text, i) => {
    const li = make("li");
    const btn = make("button", t("remove"), {
      className: "quiet", type: "button",
      onclick: () => chrome.storage.sync.set({ myNotes: myNotes.filter((_, j) => j !== i) }, loadNotes)
    });
    btn.setAttribute("aria-label", t("remove") + " : " + text);
    li.append(make("span", text), btn);
    return li;
  }));
});

$("addNote").addEventListener("submit", (e) => {
  e.preventDefault();
  const text = $("note").value.trim();
  if (!text) return;
  chrome.storage.sync.get({ myNotes: [] }, ({ myNotes }) => {
    chrome.storage.sync.set({ myNotes: [text, ...myNotes].slice(0, 40) }, () => {
      $("note").value = "";
      loadNotes();
    });
  });
});

$("preview").addEventListener("click", () => chrome.tabs.create({ url: chrome.runtime.getURL("wall.html#preview") }));

load();
loadNotes();
