// Turns a piece of HTML into an image. It is wrapped in an SVG and drawn to a
// canvas, so every language and emoji works. Used for sharing and for the PDF.

const readAsDataUrl = (blob) =>
  new Promise((done, failed) => {
    const reader = new FileReader();
    reader.onload = () => done(reader.result);
    reader.onerror = () => failed(reader.error);
    reader.readAsDataURL(blob);
  });

// A canvas may only use pictures it holds itself, so a link will not do here.
async function ornamentData(id) {
  if (ornamentPictures[id]) return ornamentPictures[id];
  try {
    const response = await fetch(ornamentUrl(id), { signal: AbortSignal.timeout(8000) });
    const blob = await response.blob();
    if (response.ok && blob.type.startsWith("image/")) return await readAsDataUrl(blob);
  } catch {
    // Fall through to the plain bauble.
  }
  return PLAIN_ORNAMENT;
}

// Drops characters an SVG file is not allowed to contain.
const clean = (text) =>
  (text.toWellFormed?.() ?? text).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, "");

// Sizes are in CSS pixels; the image comes out `scale` times larger.
async function paint(element, css, { width, height, scale, type, quality }) {
  const style = document.createElement("style");
  style.textContent = css;
  const markup = [style, element].map((node) => new XMLSerializer().serializeToString(node)).join("");

  const canvas = document.createElement("canvas");
  canvas.width = Math.floor(width * scale);
  canvas.height = Math.floor(height * scale);
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${canvas.width}" height="${canvas.height}" viewBox="0 0 ${width} ${height}">` +
    `<foreignObject width="100%" height="100%">${clean(markup)}</foreignObject></svg>`;
  const drawing = new Image();
  drawing.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  await drawing.decode();
  canvas.getContext("2d").drawImage(drawing, 0, 0, canvas.width, canvas.height);
  return new Promise((done, failed) =>
    canvas.toBlob((blob) => (blob ? done(blob) : failed(new Error("no picture"))), type, quality),
  );
}
