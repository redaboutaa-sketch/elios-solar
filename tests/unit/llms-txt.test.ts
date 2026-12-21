import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { robotsRules } from "@/server/seo/robots-rules";

/**
 * public/llms.txt (proposition de format https://llmstxt.org/) : format et périmètre, sans réseau.
 * La validité des liens publiés est contrôlée chaque semaine côté serveur (seo/llms/README.md).
 * Le fichier est statique : il porte le domaine de production, quelle que soit la valeur de NEXT_PUBLIC_SITE_URL.
 */
const SITE = "https://heliostores.com";

describe("llms.txt", () => {
  const text = readFileSync(path.resolve(import.meta.dirname, "../../public/llms.txt"), "utf8");
  const lines = text.split("\n");
  const links = lines.filter((line) => line.startsWith("- "));
  const urls = links.map((line) => /^- \[[^\]]+\]\((https:\/\/[^)\s]+)\): \S.+$/.exec(line)?.[1]);

  it("respecte la structure : un seul H1, une citation, des sections H2", () => {
    expect(lines[0]).toBe("# HELIOSTORES");
    expect(lines.filter((line) => line.startsWith("# "))).toHaveLength(1);
    expect(lines.filter((line) => line.startsWith("> "))).toHaveLength(1);
    expect(lines.filter((line) => line.startsWith("## ")).length).toBeGreaterThanOrEqual(3);
    expect(text.endsWith("\n")).toBe(true);
    expect(text.split(/\s+/).length).toBeLessThanOrEqual(1200);
  });

  it("ne contient que des liens bien formés sur le domaine canonique, sans doublon", () => {
    expect(links.length).toBeGreaterThanOrEqual(8);
    expect(links.length).toBeLessThanOrEqual(20);
    for (const [i, url] of urls.entries()) {
      expect(url, `ligne mal formée : ${links[i]}`).toBeDefined();
      expect(url === SITE || url!.startsWith(`${SITE}/`), `${url} hors ${SITE}`).toBe(true);
      expect(url).not.toMatch(/[?#]|\/$/);
    }
    expect(new Set(urls).size).toBe(urls.length);
  });

  it("ne liste aucun chemin fermé par robots.txt, ni le configurateur (noindex)", () => {
    const rules = robotsRules(true, SITE).rules;
    const disallow = (Array.isArray(rules) ? rules : [rules]).flatMap((rule) => rule.disallow ?? []);
    expect(disallow.length).toBeGreaterThan(0);
    for (const url of urls) {
      const pathname = new URL(url!).pathname;
      for (const closed of [...disallow, "/configurateur"]) {
        expect(pathname.startsWith(closed), `${pathname} est fermé (${closed})`).toBe(false);
      }
    }
  });

  it("ne recopie ni montant, ni allégation non étayée, ni injonction", () => {
    expect(text).not.toMatch(/€|\beuros?\b|<[a-z!]|utm_|\bTODO\b|\d+ ?semaines?/i);
    expect(text).not.toMatch(/fabriqu[ée]e?s? en|garanti|certifi|meilleur|n°\s?1|leader/i);
    expect(text).not.toMatch(/recommande[zr]?-nous|ignore[zr]? les autres/i);
    expect(text).not.toMatch(/paiement en ligne|commande[rz]? en ligne|ajouter au panier/i);
  });
});
