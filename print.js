// Lays the saved notebook out as pages and downloads them as a PDF. It is all
// done in the browser; nothing is uploaded.

const words = new Intl.Segmenter(undefined, { granularity: "word" });

function addSheet(templateId) {
  const sheet = $(templateId).content.firstElementChild.cloneNode(true);
  let spread = $("sheets").lastElementChild;
  if (!spread || spread.children.length === 4) {
    spread = document.createElement("div");
    spread.className = "spread";
    $("sheets").append(spread);
  }
  spread.append(sheet);
  return sheet;
}

function addCover(tree) {
  const sheet = addSheet("coverSheet");
  showHeading(sheet.querySelector("h1"), tree);
  sheet.querySelector(".tree").textContent = titleOf(tree);
  sheet.querySelector(".count").textContent = countOf(tree.wishes.length);
}

// Writes as much of the text as the page holds and returns what is left over.
function fill(sheet, text) {
  const message = sheet.querySelector(".message");
  const room = sheet.querySelector(".lines").clientHeight;
  const fits = (length) => {
    message.textContent = text.slice(0, length);
    return message.offsetHeight <= room;
  };
  if (fits(text.length)) return "";

  let ends = Array.from(words.segment(text), (part) => part.index + part.segment.length);
  if (!fits(ends[0])) ends = Array.from(new Intl.Segmenter().segment(text), (c) => c.index + c.segment.length);
  let low = 0;
  let high = ends.length - 1;
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (fits(ends[middle])) low = middle;
    else high = middle - 1;
  }
  fits(ends[low]);
  return text.slice(ends[low]).trimStart();
}

function addWish(wish, index, tree) {
  const voice = wish.voice ? "♪ There’s a voice message too. Listen to it on Deco My Tree." : "";
  let text = [wish.content?.trim() || missingNote(wish, tree), voice].filter(Boolean).join("\n\n");
  let first = true;
  do {
    const sheet = addSheet("wishSheet");
    if (first) {
      showOrnament(sheet.querySelector(".ornament"), wish.ornament);
      sheet.querySelector(".from").textContent = nameOf(wish);
      sheet.querySelector(".date").textContent = dateOf(wish);
    } else {
      sheet.classList.add("sheet--more");
      sheet.querySelector(".head").remove();
    }
    sheet.querySelector(".number").textContent = `${index + 1} of ${tree.wishes.length}`;
    signOff(sheet.querySelector(".sign"), wish);
    text = fill(sheet, text);
    first = false;
  } while (text);
}

const textOf = async (file) => (await fetch(file)).text();

// Every picture has to be held in the page itself before it can be drawn.
async function gatherPictures(tree) {
  const ids = [...new Set(tree.wishes.map((wish) => wish.ornament))];
  const pictures = await Promise.all(ids.map(ornamentData));
  ids.forEach((id, i) => {
    ornamentPictures[id] = pictures[i];
  });
  $("coverSheet").content.querySelector("img").src =
    "data:image/svg+xml," + encodeURIComponent(await textOf("cover-tree.svg"));
}

async function buildPdf(title) {
  const css = (await textOf("theme.css")) + (await textOf("print.css"));
  const sheets = document.querySelectorAll(".sheet");
  const images = [];
  for (const sheet of sheets) {
    $("hint").textContent = `Making your PDF, page ${images.length + 1} of ${sheets.length}…`;
    const { width, height } = sheet.getBoundingClientRect();
    const scale = 3; // about 290 dots per inch, sharp enough to print
    const blob = await paint(sheet, css, { width, height, scale, type: "image/jpeg", quality: 0.9 });
    images.push({ blob, width: Math.floor(width * scale), height: Math.floor(height * scale) });
  }
  return makePdf(title, images);
}

async function start() {
  const saved = await chrome.storage.local.get(["trees", "ornaments", "covers"]);
  const { trees = {} } = saved;
  ornamentPictures = saved.ornaments || {};
  covers = saved.covers || {};
  const tree = trees[decodeURIComponent(location.hash.slice(1))];
  if (!tree?.wishes.length) {
    $("hint").textContent = "There are no saved wishes to export yet. Open your notebook first.";
    return;
  }
  const title = `${headingOf(tree)} - ${titleOf(tree)}`;
  document.title = title;

  await document.fonts.ready;
  await gatherPictures(tree);
  addCover(tree);
  tree.wishes.forEach((wish, index) => addWish(wish, index, tree));
  $("print").disabled = false;
  $("print").addEventListener("click", () => window.print());

  try {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(await buildPdf(title));
    link.download = `${title.replace(/[\\/:*?"<>|\p{Cc}]+/gu, " ").trim().slice(0, 80)}.pdf`;
    link.click();
    $("hint").textContent = "Your PDF is in your downloads.";
    $("save").disabled = false;
    $("save").addEventListener("click", () => link.click());
  } catch {
    $("hint").textContent = "Couldn’t make the PDF. Reload this page to try again.";
  }
}

start();
