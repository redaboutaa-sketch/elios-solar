import { describe, expect, it } from "vitest";
import { randomBytes } from "node:crypto";
import { PDFDocument, StandardFonts } from "pdf-lib";
import { pdfText } from "../support/pdf-text";
import { PUBLIC_FORBIDDEN_NAMES } from "@/domain/public-sanitize";

/** PNG valide de bruit aléatoire (comme une visualisation : octets différents à chaque fois) */
async function noisyPdf(lines: string[], title?: string) {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const page = doc.addPage([595, 842]);
  lines.forEach((l, i) => page.drawText(l, { x: 40, y: 800 - i * 14, size: 10, font }));
  const w = 64, h = 64;
  const { deflateSync } = await import("node:zlib");
  const rows = Buffer.concat(Array.from({ length: h }, () => Buffer.concat([Buffer.from([0]), randomBytes(w * 3)])));
  const crc = (b: Buffer) => { let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1)); } return ~c >>> 0; };
  const chunk = (t: string, d: Buffer) => { const len = Buffer.alloc(4); len.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk("IHDR", ihdr), chunk("IDAT", deflateSync(rows)), chunk("IEND", Buffer.alloc(0))]);
  page.drawImage(await doc.embedPng(png), { x: 40, y: 400, width: 200, height: 200 });
  if (title) doc.setTitle(title);
  return doc.save();
}

describe("pdfText (texte d'un PDF pdf-lib)", () => {
  it("lit le texte dessiné, accents WinAnsi et métadonnées compris", async () => {
    const t = pdfText(await noisyPdf(["HELIOSTORES", "Reference : DV-2026-000123", "Validite : jusqu'au 31/12/2026 - prix TTC (é è à)"], "Devis DV-2026-000123"));
    expect(t).toContain("HELIOSTORES");
    expect(t).toContain("DV-2026-000123");
    expect(t).toContain("prix TTC (é è à)");
    expect(t).toContain("Devis DV-2026-000123");
  });
  it("voit un nom interdit présent dans le texte", async () => {
    expect(pdfText(await noisyPdf(["Store banne Somfy"]))).toMatch(PUBLIC_FORBIDDEN_NAMES);
  });
  it("ne lit pas les données d'image : aucun faux positif sur 200 visualisations aléatoires", async () => {
    for (let i = 0; i < 200; i++) expect(pdfText(await noisyPdf(["HELIOSTORES", "Devis"]))).not.toMatch(PUBLIC_FORBIDDEN_NAMES);
  });
});
