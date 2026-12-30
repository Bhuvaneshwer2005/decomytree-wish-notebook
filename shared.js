// Used by both the notebook and its PDF version.

const $ = (id) => document.getElementById(id);
const nameOf = (wish) => wish.from || "Anonymous";

// What the person wrote on each cover, by tree. Kept apart from the wishes so
// that collecting new ones never overwrites it. Filled in on load.
let covers = {};
const headingOf = (tree) => covers[tree?.slug]?.title || "My wishes";
const titleOf = (tree) => [covers[tree.slug]?.name || tree.name, tree.year].filter(Boolean).join(", ");

function showHeading(element, tree) {
  element.textContent = headingOf(tree);
  element.classList.toggle("long", element.textContent.length > 16);
}

const countOf = (count) => (count === 1 ? "1 wish inside" : `${count.toLocaleString()} wishes inside`);
const dateOf = (wish) =>
  wish.createdAt
    ? new Date(wish.createdAt * 1000).toLocaleDateString(undefined, { dateStyle: "long" })
    : "";

// Why a wish has no text, if it has none.
function missingNote(wish, tree) {
  if (wish.content !== null) return "";
  return tree.revealed
    ? "This wish didn’t come through. You can still read it on your tree."
    : "Shh, this one is still sealed. It opens on December 25.";
}

// The sign-off at the foot of a page: from Meera
function signOff(element, wish) {
  const name = document.createElement("bdi");
  name.textContent = nameOf(wish);
  element.replaceChildren("from ", name);
}

// Ornament pictures already saved in this browser, by id. Filled in on load.
let ornamentPictures = {};

const PLAIN_ORNAMENT =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60"><rect x="25" y="6" width="10" height="9" rx="2" fill="#e2c98f"/><circle cx="30" cy="34" r="20" fill="#d9545c"/><path d="M12 32q18 9 36 0" fill="none" stroke="#fbf6e9" stroke-width="4"/></svg>`,
  );

function showOrnament(img, id) {
  img.onerror = () => {
    img.onerror = null;
    img.src = PLAIN_ORNAMENT;
  };
  img.removeAttribute("src"); // never show the last wish's ornament while this one loads
  img.src = ornamentPictures[id] || ornamentUrl(id) || PLAIN_ORNAMENT;
}
