// The notebook itself. Used both as the toolbar popup and inside the little
// panel on decomytree.net. Wish text comes from other people, so it is only
// ever written with textContent.

const views = { cover: $("cover"), page: $("page"), contents: $("contents"), share: $("share") };

const state = {
  trees: {},
  bookmarks: new Set(),
  thanked: new Set(),
  filter: "all",
  slug: null,
  view: "cover",
  index: 0,
};

const tree = () => state.trees[state.slug];
const wishes = () => tree()?.wishes || [];

/* ---------- drawing ---------- */

function drawCover() {
  const current = tree();
  const all = Object.values(state.trees).sort((a, b) => b.year - a.year);

  showHeading($("coverTitle"), current);
  $("editCover").hidden = !current;
  $("coverTree").textContent = current ? titleOf(current) : "Deco My Tree";
  $("coverTree").hidden = all.length > 1;
  $("treePicker").hidden = all.length < 2;
  $("treePicker").replaceChildren(
    ...all.map((item) => new Option(titleOf(item), item.slug, false, item.slug === state.slug)),
  );

  const count = wishes().length;
  $("coverCount").textContent = current ? countOf(count) : "";
  $("openBook").hidden = !count;
  $("savePdf").hidden = !count;
  $("savePdf").href = `print.html#${encodeURIComponent(state.slug)}`;
}

function drawPage() {
  const wish = wishes()[state.index];
  if (!wish) return;

  showOrnament($("ornament"), wish.ornament);
  $("from").textContent = nameOf(wish);
  $("date").textContent = dateOf(wish);
  signOff($("sign"), wish);
  $("message").textContent = wish.content || "";
  $("message").hidden = !wish.content;

  drawVoice(wish);

  const note = missingNote(wish, tree());
  $("note").textContent = note;
  $("note").hidden = !note;

  $("body").scrollTop = 0;
  drawBookmark();
  drawThanked();
}

// Plays the copy kept in this browser if there is one, otherwise the site's.
async function drawVoice(wish) {
  const voice = $("voice");
  voice.pause();
  voice.removeAttribute("src");
  voice.hidden = !wish.voice;
  $("voiceNote").hidden = true;
  if (!wish.voice) return;

  const key = `voice:${wish.id}`;
  const { [key]: kept } = await chrome.storage.local.get(key);
  if (wishes()[state.index]?.id !== wish.id) return;
  voice.src = kept || new URL(wish.voice.url, SITE).href;
  $("voiceNote").textContent = kept ? "✓ Kept in your notebook" : "Plays from Deco My Tree";
  $("voiceNote").hidden = false;
}

function drawThanked() {
  const wish = wishes()[state.index];
  const on = state.thanked.has(wish.id);
  $("thanked").disabled = !wish.from;
  $("thanked").setAttribute("aria-pressed", String(on));
  $("thanked").title = !wish.from
    ? "Sent anonymously, so there’s no one to thank"
    : on
      ? "Take the stamp off"
      : "Stamp this once you’ve said thank you";
  $("stamp").hidden = !on;
  $("stamp").classList.remove("fresh");
}

function drawBookmark() {
  const on = state.bookmarks.has(wishes()[state.index]?.id);
  const label = on ? "Remove bookmark" : "Bookmark this wish";
  $("bookmark").setAttribute("aria-pressed", String(on));
  $("bookmark").setAttribute("aria-label", label);
  $("bookmark").title = label;
}

function drawContents() {
  const words = $("search").value.trim().toLowerCase();
  const toThank = (wish) => wish.from && !state.thanked.has(wish.id);
  $("toThankCount").textContent = wishes().filter(toThank).length;
  for (const button of $("filters").children) {
    button.setAttribute("aria-pressed", String(button.dataset.filter === state.filter));
  }

  const rows = [];
  wishes().forEach((wish, index) => {
    const marked = state.bookmarks.has(wish.id);
    if (state.filter === "marked" && !marked) return;
    if (state.filter === "tothank" && !toThank(wish)) return;
    if (words && !`${nameOf(wish)}\n${wish.content || ""}`.toLowerCase().includes(words)) return;

    const row = document.createElement("button");
    row.type = "button";
    row.className = marked ? "row marked" : "row";
    const img = document.createElement("img");
    img.alt = "";
    img.loading = "lazy";
    showOrnament(img, wish.ornament);
    const text = document.createElement("span");
    const who = document.createElement("b");
    who.dir = "auto";
    who.textContent = nameOf(wish);
    const start = document.createElement("small");
    start.dir = "auto";
    start.textContent = wish.content?.slice(0, 80) || (wish.voice ? "Voice message" : "Sealed");
    text.append(who, start);
    const number = document.createElement("i");
    number.textContent = `${state.thanked.has(wish.id) ? "✓  " : ""}${index + 1}`;
    row.append(img, text, number);
    row.addEventListener("click", () => go("page", index));

    const item = document.createElement("li");
    item.append(row);
    rows.push(item);
  });

  $("list").replaceChildren(...rows);
  $("list").hidden = !rows.length;
  $("listEmpty").hidden = rows.length > 0;
  $("listEmpty").textContent =
    (!words &&
      {
        marked: "No bookmarks yet. Pull the ribbon on a wish to keep it here.",
        tothank: "You’ve thanked everyone. Lovely!",
      }[state.filter]) ||
    "No wishes match that.";
}

let picture = null;

async function drawShare() {
  const wish = wishes()[state.index];
  const hideName = $("hideName").checked;
  const image = $("picture");
  if (image.src) URL.revokeObjectURL(image.src);
  image.removeAttribute("src");
  $("savePicture").disabled = $("copyPicture").disabled = true;
  $("shareStatus").textContent = "";

  const mine = (picture = { name: hideName || !wish.from ? "Christmas wish" : `Wish from ${wish.from}` });
  try {
    const blob = await drawPicture(wish, hideName);
    if (picture !== mine) return; // another wish or setting was picked meanwhile
    mine.blob = blob;
    image.src = URL.createObjectURL(blob);
    $("savePicture").disabled = $("copyPicture").disabled = false;
  } catch {
    if (picture === mine) $("shareStatus").textContent = "Couldn’t make a picture of this wish.";
  }
}

function draw() {
  if (state.view === "cover") drawCover();
  if (state.view === "page") drawPage();
  if (state.view === "contents") drawContents();
  if (state.view === "share") drawShare();
  for (const [name, element] of Object.entries(views)) element.hidden = name !== state.view;

  $("nav").hidden = state.view === "cover";
  drawPosition();
}

// Page number and arrows only, so a wish being read or played is left alone.
function drawPosition() {
  $("number").textContent = `${state.index + 1} of ${wishes().length}`;
  $("prev").setAttribute(
    "aria-label",
    state.view === "share"
      ? "Back to wish"
      : state.view === "page" && state.index > 0
        ? "Previous page"
        : "Back to cover",
  );
  const onPage = state.view === "page";
  $("thanked").hidden = $("toShare").hidden = !onPage;
  $("toShare").disabled = wishes()[state.index]?.content == null;
  $("next").hidden = state.view === "share";
  $("next").disabled = state.view === "page" && state.index >= wishes().length - 1;
  $("toContents").textContent = onPage ? "Contents" : "Back to wish";
}

/* ---------- turning pages ---------- */

const ORDER = { cover: 0, contents: 1, page: 2, share: 3 };

function snapshot(element, className) {
  const copy = element.cloneNode(true);
  copy.classList.add(...className.split(" "));
  copy.setAttribute("aria-hidden", "true");
  copy.inert = true;
  copy.querySelectorAll("[id]").forEach((node) => node.removeAttribute("id"));
  copy.querySelectorAll("audio").forEach((node) => node.remove());
  copy.removeAttribute("id");
  copy.addEventListener("animationend", () => copy.remove());
  return copy;
}

function go(view, index = state.index) {
  if (view === state.view && index === state.index) return;
  const back =
    view === state.view ? index < state.index : ORDER[view] < ORDER[state.view];

  document.querySelectorAll(".turning").forEach((node) => node.remove());
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const leaving = !still && !back ? snapshot(views[state.view], "turning") : null;

  $("voice").pause();
  state.view = view;
  state.index = index;
  draw();

  if (leaving) $("book").append(leaving);
  else if (!still) $("book").append(snapshot(views[view], "turning back"));
}

function previous() {
  if (state.view === "share") go("page");
  else if (state.view === "page" && state.index > 0) go("page", state.index - 1);
  else go("cover", 0);
}

function next() {
  if (!wishes().length) return;
  if (state.view === "page") {
    if (state.index < wishes().length - 1) go("page", state.index + 1);
  } else go("page", state.index);
}

/* ---------- getting wishes ---------- */

const PROBLEMS = {
  signed_out: "Sign in on Deco My Tree to collect your wishes.",
  no_tree: "You don’t have a tree yet. Make one and come back.",
  not_found: "You don’t have a tree yet. Make one and come back.",
  offline: "Couldn’t reach Deco My Tree.",
  site_error: "Deco My Tree didn’t answer properly. Try again in a bit.",
};

async function load() {
  const saved = await chrome.storage.local.get(["trees", "bookmarks", "thanked", "ornaments", "covers"]);
  state.trees = saved.trees || {};
  state.bookmarks = new Set(saved.bookmarks || []);
  state.thanked = new Set(saved.thanked || []);
  ornamentPictures = saved.ornaments || {};
  covers = saved.covers || {};
  if (!state.trees[state.slug]) {
    const newest = Object.values(state.trees).sort((a, b) => b.year - a.year)[0];
    state.slug = newest?.slug || null;
  }
}

async function refresh() {
  $("refresh").disabled = true;
  $("status").textContent = "Collecting your wishes…";
  $("siteLink").hidden = true;

  const reading = wishes()[state.index];
  const hadTree = Boolean(state.slug);
  const result = await chrome.runtime
    .sendMessage({ type: "sync" })
    .catch(() => ({ ok: false, code: "site_error" }));

  if (result.ok) {
    await load();
    if (!hadTree) state.slug = result.slug;
    // Stay on the wish being read even if new ones were added before it.
    const position = wishes().findIndex((wish) => wish.id === reading?.id);
    state.index = Math.max(0, position);
    const { added } = result;
    $("status").textContent = !wishes().length
      ? "No wishes yet. Share your tree with friends!"
      : added
        ? `${added} new ${added === 1 ? "wish" : "wishes"} since last time`
        : "All caught up";
    keepMedia();
  } else {
    const saved = wishes().length ? " Your saved wishes are still here." : "";
    $("status").textContent = (PROBLEMS[result.code] || PROBLEMS.site_error) + saved;
    $("siteLink").hidden =
      wishes().length > 0 || !["signed_out", "no_tree", "not_found"].includes(result.code);
  }
  $("refresh").disabled = false;
  if (state.view === "page" && !wishes().length) state.view = "cover";
  const unchanged = JSON.stringify(wishes()[state.index]) === JSON.stringify(reading);
  if (["page", "share"].includes(state.view) && unchanged) drawPosition();
  else draw();
}

// Saves voices and ornaments in the background while the notebook is in use.
async function keepMedia() {
  await chrome.runtime.sendMessage({ type: "save-media" }).catch(() => {});
  const { ornaments = {} } = await chrome.storage.local.get("ornaments");
  ornamentPictures = ornaments;
  const wish = wishes()[state.index];
  const voice = $("voice");
  if (state.view === "page" && wish?.voice && voice.paused && !voice.currentTime) drawVoice(wish);
}

/* ---------- controls ---------- */

function editCover(on) {
  $("coverForm").hidden = !on;
  $("coverForm").parentElement.classList.toggle("editing", on);
  if (on) {
    $("titleInput").value = headingOf(tree());
    $("nameInput").value = covers[state.slug]?.name || tree().name;
    $("titleInput").select();
  } else $("editCover").focus();
}
$("editCover").addEventListener("click", () => editCover(true));
$("cancelCover").addEventListener("click", () => editCover(false));
$("coverForm").addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  event.preventDefault(); // otherwise Escape closes the whole popup
  editCover(false);
});
$("coverForm").addEventListener("submit", (event) => {
  event.preventDefault();
  covers[state.slug] = { title: $("titleInput").value.trim(), name: $("nameInput").value.trim() };
  chrome.storage.local.set({ covers });
  drawCover();
  editCover(false);
});
$("openBook").addEventListener("click", () => go("page", state.index));
$("refresh").addEventListener("click", refresh);
$("prev").addEventListener("click", previous);
$("next").addEventListener("click", next);
$("toContents").addEventListener("click", () =>
  go(state.view === "page" ? "contents" : "page"),
);
$("search").addEventListener("input", drawContents);
$("filters").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  state.filter = button.dataset.filter;
  drawContents();
});
$("treePicker").addEventListener("change", (event) => {
  state.slug = event.target.value;
  state.index = 0;
  draw();
});
$("bookmark").addEventListener("click", () => {
  const { id } = wishes()[state.index];
  if (!state.bookmarks.delete(id)) state.bookmarks.add(id);
  chrome.storage.local.set({ bookmarks: [...state.bookmarks] });
  drawBookmark();
});
$("thanked").addEventListener("click", () => {
  const { id } = wishes()[state.index];
  const added = !state.thanked.delete(id);
  if (added) state.thanked.add(id);
  chrome.storage.local.set({ thanked: [...state.thanked] });
  drawThanked();
  if (added) $("stamp").classList.add("fresh");
});
$("toShare").addEventListener("click", () => go("share"));
$("hideName").addEventListener("change", drawShare);
$("savePicture").addEventListener("click", () => {
  const link = document.createElement("a");
  link.href = $("picture").src;
  link.download = `${picture.name.replace(/[\\/:*?"<>|\p{Cc}]+/gu, " ").trim().slice(0, 80)}.png`;
  link.click();
  $("shareStatus").textContent = "Saved to your downloads.";
});
$("copyPicture").addEventListener("click", async () => {
  try {
    await navigator.clipboard.write([new ClipboardItem({ "image/png": picture.blob })]);
    $("shareStatus").textContent = "Copied. Paste it into a chat.";
  } catch {
    $("shareStatus").textContent = "Couldn’t copy it. Save the picture instead.";
  }
});
$("voice").addEventListener("error", () => {
  if (!$("voice").hasAttribute("src")) return;
  $("voice").hidden = $("voiceNote").hidden = true;
  $("note").textContent = "The voice message won’t play here. You can hear it on your tree.";
  $("note").hidden = false;
});
document.addEventListener("keydown", (event) => {
  if (event.target.matches("input, select, audio")) return;
  if (event.key === "ArrowRight") next();
  if (event.key === "ArrowLeft") previous();
});

load().then(() => {
  draw();
  refresh();
});
