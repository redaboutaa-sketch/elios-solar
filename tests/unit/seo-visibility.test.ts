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
