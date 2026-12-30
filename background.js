// Copies the signed-in person's own wishes from decomytree.net into this
// browser's storage. It only reads; nothing is sent anywhere else.

importScripts("site.js");

class SiteError extends Error {
  constructor(code) {
    super(code);
    this.code = code;
  }
}

async function readSite(path) {
  let response;
  try {
    response = await fetch(SITE + path, {
      credentials: "include",
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    throw new SiteError("offline");
  }
  if (response.status === 401) throw new SiteError("signed_out");
  const reply = await response.json().catch(() => null);
  if (response.status === 404) throw new SiteError("not_found");
  if (!response.ok || reply?.code !== 200) throw new SiteError("site_error");
  return reply.data;
}

function toWish(row) {
  const body = row.body || {};
  return {
    id: row.wish_id,
    from: row.from || "",
    ornament: row.ornament || "",
    createdAt: row.created_at || 0,
    content: typeof body.content === "string" ? body.content : null,
    voice: body.voice?.url ? { url: body.voice.url } : null,
  };
}

// The inbox comes in pages. If a wish arrives or is removed while we are
// reading, the total changes and we start over, so a half-read inbox never
// replaces a complete notebook.
async function readInbox(slug) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const rows = new Map();
    let read = 0;
    let total = null;
    let revealed = false;
    for (;;) {
      const query = new URLSearchParams({
        slug,
        tab: "received",
        offset: String(read),
        letters: "1",
      });
      const page = await readSite(`/user-api/tree/inbox?${query}`);
      if (!Array.isArray(page?.rows) || !Number.isInteger(page.total)) {
        throw new SiteError("site_error");
      }
      if (total !== null && page.total !== total) break;
      total = page.total;
      revealed = Boolean(page.revealed);
      for (const row of page.rows) rows.set(row.wish_id, row);
      read += page.rows.length;
      if (read >= total || !page.rows.length) break;
    }
    if (rows.size === total) {
      const wishes = [...rows.values()]
        .filter((row) => !row.removed)
        .map(toWish)
        .sort((a, b) => a.createdAt - b.createdAt);
      return { wishes, revealed };
    }
  }
  throw new SiteError("site_error");
}

async function sync() {
  const mine = await readSite("/user-api/tree/mine");
  const tree = mine?.my_tree || mine;
  if (!tree?.slug) throw new SiteError("no_tree");

  const { wishes, revealed } = await readInbox(tree.slug);
  const { trees = {} } = await chrome.storage.local.get("trees");
  const saved = trees[tree.slug]?.wishes || [];

  // If the site empties an old tree, keep the notebook rather than empty it too.
  if (!wishes.length && saved.length) return { slug: tree.slug, added: 0 };

  const known = new Map(saved.map((wish) => [wish.id, wish]));
  for (const wish of wishes) {
    const before = known.get(wish.id);
    if (wish.content === null && before) {
      wish.content = before.content;
      wish.voice ??= before.voice;
    }
  }
  const firstTime = !trees[tree.slug];

  // Each year has its own tree, so older notebooks are kept beside the new one.
  trees[tree.slug] = {
    slug: tree.slug,
    name: tree.name || "",
    year:
      tree.season_year ||
      tree.season?.year ||
      new Date((wishes[0]?.createdAt || Date.now() / 1000) * 1000).getFullYear(),
    revealed,
    syncedAt: Date.now(),
    wishes,
  };
  await chrome.storage.local.set({ trees });

  // A wish deleted or hidden on the site leaves the notebook, voice included.
  const current = new Set(wishes.map((wish) => wish.id));
  const dropped = saved.filter((wish) => !current.has(wish.id));
  if (dropped.length) await chrome.storage.local.remove(dropped.map((wish) => `voice:${wish.id}`));

  return {
    slug: tree.slug,
    added: firstTime ? 0 : wishes.filter((wish) => !known.has(wish.id)).length,
  };
}

/* ---------- keeping voices and ornaments ---------- */

const LARGEST_FILE = 10 * 1024 * 1024;

async function download(url, kind) {
  const response = await fetch(url, {
    credentials: new URL(url).origin === SITE ? "include" : "omit",
    signal: AbortSignal.timeout(30000),
  });
  const blob = await response.blob();
  if (!response.ok || !kind.test(blob.type) || !blob.size || blob.size > LARGEST_FILE) {
    throw new Error("not a usable file");
  }
  return new Promise((done, failed) => {
    const reader = new FileReader();
    reader.onload = () => done(reader.result);
    reader.onerror = () => failed(reader.error);
    reader.readAsDataURL(blob);
  });
}

// Whatever fails here is simply tried again the next time the notebook opens.
async function saveMedia() {
  const {
    trees = {},
    ornaments = {},
    savedVoices = [],
  } = await chrome.storage.local.get(["trees", "ornaments", "savedVoices"]);
  const wishes = Object.values(trees).flatMap((tree) => tree.wishes);
  const kept = new Set(savedVoices);

  const jobs = [];
  for (const id of new Set(wishes.map((wish) => wish.ornament))) {
    const url = ornamentUrl(id);
    if (!url || ornaments[id]) continue;
    jobs.push(async () => {
      ornaments[id] = await download(url, /^image\//);
    });
  }
  for (const wish of wishes) {
    if (!wish.voice || kept.has(wish.id)) continue;
    jobs.push(async () => {
      const url = new URL(wish.voice.url, SITE).href;
      const recording = await download(url, /^(audio|video)\/|^application\/octet-stream/);
      kept.add(wish.id);
      await chrome.storage.local.set({ [`voice:${wish.id}`]: recording, savedVoices: [...kept] });
    });
  }

  const worker = async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) await job().catch(() => {});
  };
  await Promise.all([worker(), worker(), worker()]);
  await chrome.storage.local.set({ ornaments });
}

let running = null;
let saving = null;

chrome.runtime.onMessage.addListener((message, _sender, reply) => {
  if (message?.type === "save-media") {
    saving ??= saveMedia().finally(() => {
      saving = null;
    });
    saving.then(
      () => reply({ ok: true }),
      () => reply({ ok: false }),
    );
    return true;
  }
  if (message?.type !== "sync") return;
  running ??= sync().finally(() => {
    running = null;
  });
  running.then(
    (result) => reply({ ok: true, ...result }),
    (error) => reply({ ok: false, code: error.code || "site_error" }),
  );
  return true;
});
