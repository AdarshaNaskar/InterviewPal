const path = require("node:path");
const pdfParse = require("pdf-parse");
const WordExtractor = require("word-extractor");

const pdfjsPath = path.dirname(
  require.resolve("pdfjs-dist/package.json", {
    paths: [path.dirname(require.resolve("pdf-parse"))],
  }),
);

const standardFontDataUrl = path.join(pdfjsPath, "standard_fonts") + "/";

async function parseResume({ originalname, buffer }) {
  const ext = path.extname(originalname).toLowerCase();

  let text;

  // PDF files
  if (ext === ".pdf") {
    const header = buffer.subarray(0, 1024).toString("utf8").trimStart();

    if (!header.startsWith("%PDF-")) {
      throw new Error("Missing PDF header");
    }

    const parser = new pdfParse.PDFParse({
      data: Uint8Array.from(buffer),
      standardFontDataUrl,
    });

    try {
      const result = await parser.getText();

      text = result.pages.map((page) => page.text).join("\n");
    } finally {
      await parser.destroy();
    }
  }

  // DOC and DOCX files
  else if (ext === ".doc" || ext === ".docx") {
    const signature = buffer.subarray(0, 8).toString("hex");

    if (
      (ext === ".doc" && signature !== "d0cf11e0a1b11ae1") ||
      (ext === ".docx" && !signature.startsWith("504b0304"))
    ) {
      throw new Error("Invalid Word document");
    }

    const doc = await new WordExtractor().extract(buffer);

    text = [doc.getHeaders(), doc.getBody(), doc.getTextboxes()].join("\n");
  } else {
    throw new Error("Unsupported file format");
  }

  return {
    text: text.trim(),
  };
}

module.exports = parseResume;
