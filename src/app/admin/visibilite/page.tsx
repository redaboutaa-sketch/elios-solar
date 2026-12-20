import type { Metadata } from "next";
import Link from "next/link";
import { requireRole } from "@/lib/session";
import { PageTitle, Section } from "@/components/admin/ui";
import { VisibilitySnapshotView } from "@/components/admin/visibility-snapshot";
import { readVisibilitySnapshot } from "@/server/seo/visibility-snapshot";

export const metadata: Metadata = { title: "Visibilité SEO / GEO" };

export default async function VisibilitePage() {
  await requireRole(["ADMIN", "MANAGER"]);
  const snap = await readVisibilitySnapshot();
  return (
    <div className="space-y-6">
      <PageTitle title="Visibilité SEO / GEO" />
      <p className="text-sm text-stone-700">Lecture seule. Les demandes et ventes attribuées à chaque origine sont dans <Link className="underline" href="/admin/acquisition">Suivi par origine</Link>.</p>
      {snap.status === "ok" ? <VisibilitySnapshotView s={snap.data} /> : (
        <Section><p className="text-sm" data-testid="visibility-missing">{snap.status === "absent" ? "Aucun instantané de suivi n'est disponible sur ce serveur." : "L'instantané de suivi est illisible : aucune donnée n'est affichée."}</p></Section>
      )}
    </div>
  );
}
