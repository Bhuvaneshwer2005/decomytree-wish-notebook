// Writes a PDF in which every page is one full-page JPEG.

const PDF_PAGE = [297.64, 419.53]; // 105 x 148 mm (A6), in points

async function makePdf(title, images) {
  const parts = [];
  const offsets = [];
  let length = 0;
  const write = (part) => {
    parts.push(part);
    length += typeof part === "string" ? part.length : part.size; // strings here are plain ASCII
  };
  const object = (number, head, stream) => {
    offsets[number] = length;
    write(`${number} 0 obj\n${head}\n`);
    if (stream) {
      write("stream\n");
      write(stream);
      write("\nendstream\n");
    }
    write("endobj\n");
  };

  // Objects 1 to 3 describe the file, then each page uses three more.
  const [width, height] = PDF_PAGE;
  const first = (index) => 4 + index * 3;
  const titleHex = title
    .split("")
    .map((unit) => unit.charCodeAt(0).toString(16).padStart(4, "0"))
    .join("");

  write("%PDF-1.4\n");
  object(1, "<< /Type /Catalog /Pages 2 0 R >>");
  object(2, `<< /Type /Pages /Count ${images.length} /Kids [${images.map((_, i) => `${first(i)} 0 R`).join(" ")}] >>`);
  object(3, `<< /Title <FEFF${titleHex}> >>`);
  images.forEach((image, i) => {
    const page = first(i);
    const drawing = `q ${width} 0 0 ${height} 0 0 cm /Page Do Q`;
    object(page, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${width} ${height}] /Resources << /XObject << /Page ${page + 2} 0 R >> >> /Contents ${page + 1} 0 R >>`);
    object(page + 1, `<< /Length ${drawing.length} >>`, drawing);
    object(page + 2, `<< /Type /XObject /Subtype /Image /Width ${image.width} /Height ${image.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${image.blob.size} >>`, image.blob);
  });

  const table = length;
  const rows = offsets.slice(1).map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`);
  write(`xref\n0 ${offsets.length}\n0000000000 65535 f \n${rows.join("")}`);
  write(`trailer\n<< /Size ${offsets.length} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${table}\n%%EOF\n`);
  return new Blob(parts, { type: "application/pdf" });
}
