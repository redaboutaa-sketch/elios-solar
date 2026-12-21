import { inflateSync } from "node:zlib";

/**
 * Texte d'un PDF produit par pdf-lib (polices standard, encodage WinAnsi) : chaînes des opérateurs Tj/TJ des flux
 * de contenu (décompressés) et chaînes des métadonnées (/Title, /Author…).
 * Les données d'image ne sont jamais lues : chercher un nom interdit dans les octets bruts d'un PDF compare des
 * données compressées et une image différente à chaque exécution (faux positifs aléatoires) sans voir le vrai texte.
 */
export function pdfText(pdf: Uint8Array | Buffer): string {
  const raw = Buffer.from(pdf);
  const latin = raw.toString("latin1");
  const sources: string[] = [];
  let skeleton = "", from = 0; // le PDF hors données de flux (dictionnaires non compressés)
  // flux lus d'après leur /Length (pdf-lib l'écrit toujours en direct) : jamais de recherche de mots dans le binaire
  const re = />>\s*stream\r?\n/g;
  for (let m = re.exec(latin); m; m = re.exec(latin)) {
    const start = m.index + m[0].length;
    const dict = latin.slice(latin.lastIndexOf("<<", m.index), m.index);
    const len = Number(/\/Length\s+(\d+)(?!\s+\d+\s+R)/.exec(dict)?.[1] ?? NaN);
    if (!Number.isFinite(len)) continue;
    re.lastIndex = start + len;
    skeleton += latin.slice(from, start); from = start + len;
    if (/\/Subtype\s*\/Image/.test(dict) || !/\/FlateDecode/.test(dict)) continue;
    try { sources.push(inflateSync(raw.subarray(start, start + len)).toString("latin1")); } catch { /* flux illisible : ignoré */ }
  }
  sources.unshift(skeleton + latin.slice(from));
  const out: string[] = [];
  const literal = (s: string) => s.replace(/\\([nrtbf()\\]|[0-7]{1,3})/g, (_, e: string) => /^[0-7]/.test(e) ? String.fromCharCode(parseInt(e, 8)) : ({ n: "\n", r: "\r", t: "\t", b: "\b", f: "\f" } as Record<string, string>)[e] ?? e);
  const hex = (h: string) => {
    const b = Buffer.from(h.replace(/\s+/g, "").padEnd(Math.ceil(h.replace(/\s+/g, "").length / 2) * 2, "0"), "hex");
    return b[0] === 0xfe && b[1] === 0xff ? b.subarray(2).swap16().toString("utf16le") : b.toString("latin1");
  };
  const str = /<([0-9A-Fa-f\s]*)>|\(((?:\\.|[^\\)])*)\)/g;
  const decode = (t: RegExpMatchArray) => (t[1] !== undefined ? hex(t[1]) : literal(t[2] ?? ""));
  for (const s of sources) {
    for (const op of s.matchAll(/(<[0-9A-Fa-f\s]*>|\((?:\\.|[^\\)])*\))\s*Tj|\[([^\]]*)\]\s*TJ/g)) {
      for (const t of (op[2] ?? op[1] ?? "").matchAll(str)) out.push(decode(t));
      out.push("\n");
    }
    for (const meta of s.matchAll(/\/(?:Title|Author|Subject|Keywords|Creator|Producer)\s*(<[0-9A-Fa-f\s]*>|\((?:\\.|[^\\)])*\))/g)) {
      const t = [...(meta[1] ?? "").matchAll(str)][0];
      if (t) out.push(decode(t), "\n");
    }
  }
  return out.join("");
}
