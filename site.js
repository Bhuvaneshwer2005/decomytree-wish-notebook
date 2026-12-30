// Where things live on decomytree.net. Used by every part of the extension.

const SITE = "https://decomytree.net";

// Most ornaments are named after their id; these few are filed differently.
const ORNAMENT_FILES = {
  "shine-star-v2": "shine-star",
  "shine-heart-v2": "shine-heart",
  "shine-pearl-v2": "shine-pearl",
  "shine-dragon": "shine-dragon-v2",
};

function ornamentUrl(id) {
  if (!/^[a-z0-9-]+$/.test(id)) return null;
  if (id.startsWith("entrance-")) return `${SITE}/assets/entrance-ornaments/${id.slice(9)}.webp`;
  return `${SITE}/assets/ornaments/ornament-${ORNAMENT_FILES[id] || id}.webp`;
}
