import { z } from "zod";

/**
 * Instantané « Visibilité SEO / GEO » écrit sur le serveur par `seo/automation/visibility_snapshot.py` (lecture seule,
 * sans appel payant) et lu par /admin/visibilite. Une donnée indisponible vaut `null` : l'écran l'affiche comme
 * « non disponible », jamais comme zéro. Aucun secret n'est présent dans le fichier.
 */
const row = z.object({ cle: z.string(), clics: z.number(), impressions: z.number(), position: z.number() });
const split = z.object({ requetes: z.number(), clics: z.number(), impressions: z.number() });
const period = z.object({
  debut: z.string(),
  fin: z.string(),
  total: z.object({ clicks: z.number().nullable(), impressions: z.number().nullable(), ctr: z.number().nullable(), position: z.number().nullable() }),
  marque: split.optional(),
  hors_marque: split.optional(),
  requetes: z.array(row).default([]),
  opportunites: z.array(row).default([]),
  pages: z.array(row).default([]),
  pays: z.array(row).default([]),
  appareils: z.array(row).default([]),
});

export const visibilitySnapshotSchema = z.object({
  version: z.literal(1),
  genere_le: z.string(),
  openseo: z.object({ url_locale: z.string(), tunnel: z.string(), version: z.string() }),
  connecteurs: z.array(z.object({ nom: z.string(), etat: z.string(), detail: z.string() })),
  search_console: z.object({ source: z.string(), note: z.string().optional(), periodes: z.record(z.string(), period) }).nullable(),
  indexation: z
    .object({
      mesure: z.string().nullable().optional(),
      urls_sitemap: z.number().nullable().optional(),
      indexees: z.number().nullable().optional(),
      sitemap: z.object({ chemin: z.string().nullish(), envoye: z.string().nullish(), lu: z.string().nullish(), erreurs: z.string().nullish(), avertissements: z.string().nullish() }),
    })
    .nullable(),
  audit: z
    .object({
      source: z.string(),
      date: z.string().nullable(),
      pages: z.number().nullable(),
      problemes: z.array(z.object({ issueType: z.string(), title: z.string(), severity: z.string(), count: z.number(), exemples: z.array(z.string()).default([]) })),
    })
    .nullable(),
  visibilite_ia: z.object({ etat: z.string(), raison: z.string() }),
  actions: z.array(z.object({ priorite: z.number(), action: z.string(), responsable: z.string(), statut: z.string(), detail: z.string().optional() })).default([]),
  erreurs: z.array(z.string()).default([]),
});

export type VisibilitySnapshot = z.infer<typeof visibilitySnapshotSchema>;
export type SnapshotRead = { status: "ok"; data: VisibilitySnapshot } | { status: "absent" } | { status: "invalid" };

/** Analyse le contenu brut du fichier ; un fichier illisible n'est jamais montré comme des données à zéro. */
export function parseVisibilitySnapshot(raw: string | null): SnapshotRead {
  if (raw == null) return { status: "absent" };
  try {
    const parsed = visibilitySnapshotSchema.safeParse(JSON.parse(raw));
    return parsed.success ? { status: "ok", data: parsed.data } : { status: "invalid" };
  } catch {
    return { status: "invalid" };
  }
}

/** Âge de l'instantané en jours entiers (pour signaler un suivi arrêté). */
export function snapshotAgeDays(generatedAt: string, now: Date = new Date()): number | null {
  const t = Date.parse(generatedAt);
  return Number.isNaN(t) ? null : Math.floor((now.getTime() - t) / 86_400_000);
}

export const ISSUE_FR: Record<string, string> = {
  "thin-content": "Contenu mince",
  "noindex-page": "Page en noindex",
  "canonicalized-page": "Canonique vers une autre URL",
  "title-too-long": "Titre long (> 60 caractères)",
  "meta-description-too-long": "Description longue (> 160 caractères)",
  "meta-description-too-short": "Description courte (< 70 caractères)",
  "broken-link": "Lien cassé",
  "missing-title": "Titre manquant",
  "duplicate-title": "Titre en double",
  "missing-meta-description": "Description manquante",
  "duplicate-meta-description": "Description en double",
  "redirect-chain": "Chaîne de redirections",
  "orphan-page": "Page orpheline",
};
