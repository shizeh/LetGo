const t = (k) => chrome.i18n.getMessage(k);
const PHOTOS = 20;
const lang = t("lang");
const preview = location.hash === "#preview";

document.documentElement.lang = lang;
document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });

// Today's date, printed on the photo like on old cameras
const now = new Date();
document.getElementById("date").textContent =
  [now.getDate(), now.getMonth() + 1, now.getFullYear() % 100].map((n) => String(n).padStart(2, "0")).join(" ");

// Goes through a shuffled deck, so nothing comes back before everything was shown
function draw(deck, size, last) {
  deck = (deck || []).filter((i) => i < size);
  if (!deck.length) {
    deck = [...Array(size).keys()];
    for (let i = size - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    if (size > 1 && deck[size - 1] === last) deck.reverse();
  }
  const pick = deck.pop();
  return [pick, deck];
}

function writeNote(text) {
  const el = document.getElementById("note");
  el.textContent = text;
  // Longer notes get slightly smaller handwriting
  document.fonts.load('40px "Reenie Beanie"').finally(() => {
    let size = parseFloat(getComputedStyle(el).fontSize);
    while (size > 14 && el.scrollHeight > el.clientHeight) el.style.fontSize = --size + "px";
  });
}

chrome.storage.sync.get({ myNotes: [] }, ({ myNotes }) => {
  const notes = [...myNotes, ...NOTES[lang]];
  chrome.storage.local.get({ saved: 0, photoDeck: [], noteDeck: [], noteCount: 0, lastPhoto: -1, lastNote: -1 }, (d) => {
    const [photo, photoDeck] = draw(d.photoDeck, PHOTOS, d.lastPhoto);
    const [note, noteDeck] = draw(d.noteCount === notes.length ? d.noteDeck : [], notes.length, d.lastNote);
    document.getElementById("photo").src = `photos/${String(photo + 1).padStart(2, "0")}.webp`;
    writeNote(notes[note]);
    const next = { photoDeck, noteDeck, noteCount: notes.length, lastPhoto: photo, lastNote: note };
    if (!preview) next.saved = d.saved + 1;
    chrome.storage.local.set(next);
  });
});

document.getElementById("home").addEventListener("click", () => location.replace((SITES[location.hash.slice(1)] || SITES.x).home));
document.getElementById("close").addEventListener("click", () => {
  chrome.tabs.getCurrent((tab) => { if (tab) chrome.tabs.remove(tab.id); });
});
document.getElementById("home").focus({ focusVisible: false });
