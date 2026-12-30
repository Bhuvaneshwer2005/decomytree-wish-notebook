// Lays one wish out as a picture for sharing.

const PICTURE_WIDTH = 360;
const PICTURE_CSS = `
  * { box-sizing: border-box; margin: 0; }
  .frame { display: flex; width: ${PICTURE_WIDTH}px; min-height: 450px; padding: 18px; background: #b23a43; }
  .paper { display: flex; flex: 1; flex-direction: column; min-width: 0; padding: 26px 22px 16px; border-radius: 10px; background: #fbf6e9; color: #2b3a34; }
  .top { display: flex; align-items: center; gap: 14px; }
  .sticker { position: relative; flex: none; width: 78px; height: 78px; padding: 8px; border: 1px solid #e6dcc3; border-radius: 8px; background: #fff; transform: rotate(-4deg); }
  .sticker img { display: block; width: 100%; height: 100%; object-fit: contain; }
  .tape { position: absolute; top: -9px; left: 19px; width: 40px; height: 15px; background: repeating-linear-gradient(115deg, #e98f8f 0 5px, #f6c9c3 5px 10px); transform: rotate(3deg); }
  .who { min-width: 0; font: 400 21px/1.35 var(--hand); overflow-wrap: anywhere; }
  .when { margin-top: 2px; color: #66736b; font: 13px/1.4 var(--plain); }
  .text { flex: 1; margin: 20px 0 14px; font: 400 17px/30px var(--hand); overflow-wrap: anywhere; white-space: pre-wrap; background: repeating-linear-gradient(transparent 0 29px, #dbe3dc 29px 30px); }
  .sign { color: #b23a43; font: 400 19px/1.6 var(--script); text-align: right; overflow-wrap: anywhere; }
`;

async function drawPicture(wish, hideName) {
  const make = (tag, className, ...children) => {
    const element = document.createElement(tag);
    element.className = className;
    element.append(...children);
    return element;
  };

  const image = make("img", "");
  image.src = await ornamentData(wish.ornament);
  const who = make("div", "who", hideName ? "A friend" : nameOf(wish));
  const text = make("div", "text", wish.content?.trim() || "♪ Sent a voice message");
  who.dir = text.dir = "auto";
  const sign = make("div", "sign");
  signOff(sign, { from: hideName ? "a friend" : wish.from });

  const frame = make(
    "div",
    "frame",
    make(
      "div",
      "paper",
      make(
        "div",
        "top",
        make("div", "sticker", make("div", "tape"), image),
        make("div", "", who, make("div", "when", dateOf(wish))),
      ),
      text,
      sign,
    ),
  );
  const theme = getComputedStyle(document.documentElement);
  for (const font of ["--hand", "--script", "--plain"]) {
    frame.style.setProperty(font, theme.getPropertyValue(font));
  }
  const style = document.createElement("style");
  style.textContent = PICTURE_CSS;

  // Lay it out once, out of sight, to learn how tall this wish is.
  const stage = document.createElement("div");
  stage.style.cssText = "position:fixed;left:-9999px;top:0";
  stage.attachShadow({ mode: "open" }).append(style, frame);
  document.body.append(stage);
  const height = Math.ceil(frame.offsetHeight);
  stage.remove();

  return paint(frame, PICTURE_CSS, {
    width: PICTURE_WIDTH,
    height,
    scale: Math.min(3, 16000 / height), // canvases have a size limit
    type: "image/png",
  });
}
