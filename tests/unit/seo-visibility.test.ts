import { describe, expect, it } from "vitest";
import { parseVisibilitySnapshot, snapshotAgeDays } from "@/domain/seo-visibility";

const minimal = {
  version: 1,
  genere_le: "2026-12-20T21:34:00+01:00",
  openseo: { url_locale: "http://localhost:3093", tunnel: "ssh -N -L 3093:127.0.0.1:3093 root@example", version: "v0.1.36" },
  connecteurs: [{ nom: "Google Search Console", etat: "connecté", detail: "lecture seule" }],
  search_console: null,
  indexation: null,
  audit: null,
  visibilite_ia: { etat: "non mesuré", raison: "aucun fournisseur" },
};

describe("instantané Visibilité SEO / GEO", () => {
  it("fichier absent : statut absent (jamais des zéros)", () => {
    expect(parseVisibilitySnapshot(null)).toEqual({ status: "absent" });
  });
  it("fichier illisible ou hors schéma : statut invalide", () => {
    expect(parseVisibilitySnapshot("{")).toEqual({ status: "invalid" });
    expect(parseVisibilitySnapshot(JSON.stringify({ version: 2 }))).toEqual({ status: "invalid" });
  });
  it("données manquantes conservées à null, listes par défaut vides", () => {
    const r = parseVisibilitySnapshot(JSON.stringify(minimal));
    expect(r.status).toBe("ok");
    if (r.status !== "ok") return;
    expect(r.data.search_console).toBeNull();
    expect(r.data.audit).toBeNull();
    expect(r.data.actions).toEqual([]);
    expect(r.data.visibilite_ia.etat).toBe("non mesuré");
  });
  it("aucune clé de fournisseur n'est lue depuis l'instantané", () => {
    const r = parseVisibilitySnapshot(JSON.stringify({ ...minimal, api_key: "oseo_secret" }));
    expect(r.status).toBe("ok");
    if (r.status === "ok") expect(JSON.stringify(r.data)).not.toContain("oseo_secret");
  });
  it("âge de l'instantané en jours", () => {
    expect(snapshotAgeDays("2026-12-17T10:00:00Z", new Date("2026-12-20T11:00:00Z"))).toBe(3);
    expect(snapshotAgeDays("pas une date")).toBeNull();
  });
});

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { VisibilitySnapshotView } from "@/components/admin/visibility-snapshot";

describe("écran Visibilité SEO / GEO (rendu sans session)", () => {
  const full = {
    ...minimal,
    search_console: {
      source: "API Search Console",
      periodes: {
        "28j": { debut: "2026-11-20", fin: "2026-12-17", total: { clicks: 5, impressions: 297, ctr: 0.0168, position: 37.4 }, marque: { requetes: 2, clics: 2, impressions: 30 }, hors_marque: { requetes: 3, clics: 0, impressions: 50 }, requetes: [{ cle: "store screen", clics: 0, impressions: 9, position: 35.8 }] },
      },
    },
    audit: { source: "OpenSEO", date: "2026-12-20T20:27:51Z", pages: 78, problemes: [{ issueType: "thin-content", title: "Thin content", severity: "warning", count: 2, exemples: ["/contact"] }] },
    indexation: { mesure: null, urls_sitemap: 37, indexees: null, sitemap: { chemin: null } },
  };
  it("affiche les données mesurées, « non disponible » pour les absentes, jamais de clé", () => {
    const r = parseVisibilitySnapshot(JSON.stringify(full));
    expect(r.status).toBe("ok");
    if (r.status !== "ok") return;
    const html = renderToStaticMarkup(createElement(VisibilitySnapshotView, { s: r.data }));
    expect(html).toContain("visibility-gsc");
    expect(html).toContain("297");
    expect(html).toContain("Contenu mince");
    expect(html).toContain("non mesuré");
    expect(html).toContain("ssh -N -L 3093");
    expect(html).toMatch(/non disponible<\/span> sur <!-- -->37|non disponible.*sur.*37/);
    expect(html).not.toContain("oseo_");
  });
  it("Search Console absente : message explicite, pas de zéro", () => {
    const r = parseVisibilitySnapshot(JSON.stringify(minimal));
    if (r.status !== "ok") throw new Error("instantané minimal refusé");
    const html = renderToStaticMarkup(createElement(VisibilitySnapshotView, { s: r.data }));
    expect(html).toContain("Données Search Console non disponibles");
    expect(html).toContain("Aucun audit disponible");
  });
});
