import type { Metadata } from "next";
import Link from "next/link";
import { requireRole } from "@/lib/session";
import { PageTitle, Section, StatusBadge, Table } from "@/components/admin/ui";
import { ISSUE_FR, snapshotAgeDays, type VisibilitySnapshot } from "@/domain/seo-visibility";
import { readVisibilitySnapshot } from "@/server/seo/visibility-snapshot";

export const metadata: Metadata = { title: "Visibilité SEO / GEO" };

const ND = <span className="text-stone-700">non disponible</span>;
const num = (v: number | null | undefined) => (v == null ? ND : v.toLocaleString("fr-FR"));
const pct = (v: number | null | undefined) => (v == null ? ND : `${(v * 100).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} %`);
const pos = (v: number | null | undefined) => (v == null ? ND : v.toLocaleString("fr-FR", { maximumFractionDigits: 1 }));
const date = (s: string | null | undefined) => (s ? new Date(s).toLocaleString("fr-FR", { timeZone: "Europe/Paris", dateStyle: "medium", timeStyle: "short" }) : "non disponible");
const tone = (etat: string) => (etat === "connecté" ? "ok" : etat === "erreur" ? "err" : "neutral");

function Rows({ caption, head, rows }: { caption: string; head: string; rows: { cle: string; clics: number; impressions: number; position: number }[] }) {
  return (
    <Table caption={caption}>
      <thead><tr><th>{head}</th><th className="text-right">Clics</th><th className="text-right">Impressions</th><th className="text-right">Position moy.</th></tr></thead>
      <tbody>
        {rows.map((r) => <tr key={r.cle}><td className="break-all">{r.cle}</td><td className="text-right tabular-nums">{r.clics}</td><td className="text-right tabular-nums">{r.impressions}</td><td className="text-right tabular-nums">{pos(r.position)}</td></tr>)}
        {rows.length === 0 && <tr><td colSpan={4} className="text-stone-700">Aucune ligne mesurée sur la période.</td></tr>}
      </tbody>
    </Table>
  );
}

function Snapshot({ s }: { s: VisibilitySnapshot }) {
  const age = snapshotAgeDays(s.genere_le);
  const p28 = s.search_console?.periodes["28j"];
  const p90 = s.search_console?.periodes["90j"];
  return (
    <>
      <Section title="État du suivi">
        <dl className="grid gap-x-4 gap-y-1 text-sm sm:grid-cols-[18rem_1fr]" data-testid="visibility-status">
          <dt className="text-stone-700">Instantané généré le</dt><dd>{date(s.genere_le)}{age != null && age > 2 ? <> · <StatusBadge tone="warn">suivi arrêté depuis {age} jours</StatusBadge></> : null}</dd>
          <dt className="text-stone-700">Dernier audit technique</dt><dd>{s.audit ? `${date(s.audit.date)} · ${num(s.audit.pages)} pages explorées` : "aucun audit disponible"}</dd>
          <dt className="text-stone-700">Visibilité dans les moteurs d&apos;IA</dt><dd><StatusBadge tone="neutral">{s.visibilite_ia.etat}</StatusBadge> <span className="text-stone-700">{s.visibilite_ia.raison}</span></dd>
          <dt className="text-stone-700">Accès à OpenSEO</dt><dd>Tunnel SSH puis <span className="font-mono">{s.openseo.url_locale}</span> : <code className="break-all font-mono text-xs">{s.openseo.tunnel}</code> (identifiants dans un fichier protégé du serveur, jamais affichés ici)</dd>
        </dl>
        {s.erreurs.length > 0 && <p className="mt-3 text-sm text-red-800">Erreurs de collecte : {s.erreurs.join(" ; ")}</p>}
      </Section>

      <Section title="Connecteurs">
        <Table caption="État des connecteurs">
          <thead><tr><th>Connecteur</th><th>État</th><th>Détail</th></tr></thead>
          <tbody>{s.connecteurs.map((c) => <tr key={c.nom}><td>{c.nom}</td><td><StatusBadge tone={tone(c.etat)}>{c.etat}</StatusBadge></td><td className="text-stone-700">{c.detail}</td></tr>)}</tbody>
        </Table>
      </Section>

      <Section title="Actions prioritaires (recommandations)">
        <Table caption="Actions prioritaires">
          <thead><tr><th>#</th><th>Action</th><th>Responsable</th><th>Statut</th></tr></thead>
          <tbody>
            {s.actions.map((a) => <tr key={a.priorite}><td className="tabular-nums">{a.priorite}</td><td>{a.action}{a.detail ? <span className="block text-xs text-stone-700">{a.detail}</span> : null}</td><td>{a.responsable}</td><td>{a.statut}</td></tr>)}
            {s.actions.length === 0 && <tr><td colSpan={4} className="text-stone-700">Aucune action enregistrée.</td></tr>}
          </tbody>
        </Table>
      </Section>

      <Section title="Search Console — données mesurées">
        {!s.search_console || !p28 ? <p className="text-sm">Données Search Console non disponibles à cette date.</p> : (
          <div className="space-y-4">
            <dl className="grid gap-x-4 gap-y-1 text-sm sm:grid-cols-[18rem_1fr]" data-testid="visibility-gsc">
              {[p28, p90].filter((p) => p != null).map((p) => (
                <div key={p.debut} className="contents">
                  <dt className="text-stone-700">Du {p.debut} au {p.fin}</dt>
                  <dd>{num(p.total.clicks)} clics · {num(p.total.impressions)} impressions · CTR {pct(p.total.ctr)} · position moyenne {pos(p.total.position)}{p.marque && p.hors_marque ? ` · marque : ${p.marque.clics} clic(s) / ${p.marque.impressions} impr. · hors marque : ${p.hors_marque.clics} clic(s) / ${p.hors_marque.impressions} impr.` : ""}</dd>
                </div>
              ))}
            </dl>
            <p className="text-xs text-stone-700">{s.search_console.source}. {s.search_console.note} Les totaux par requête n&apos;atteignent pas le total général (requêtes rares anonymisées par Google).</p>
            <Rows caption="Requêtes, 28 jours" head="Requête (28 jours)" rows={p28.requetes.slice(0, 15)} />
            <Rows caption="Requêtes hors marque proches de la première page" head="Opportunité hors marque (position 8 à 30)" rows={p28.opportunites} />
            <Rows caption="Pages, 28 jours" head="Page (28 jours)" rows={p28.pages} />
            <div className="grid gap-4 lg:grid-cols-2">
              <Rows caption="Pays, 28 jours" head="Pays" rows={p28.pays} />
              <Rows caption="Appareils, 28 jours" head="Appareil" rows={p28.appareils} />
            </div>
          </div>
        )}
      </Section>

      <Section title="Indexation et sitemap">
        {!s.indexation ? <p className="text-sm">Mesure d&apos;indexation non disponible.</p> : (
          <dl className="grid gap-x-4 gap-y-1 text-sm sm:grid-cols-[18rem_1fr]">
            <dt className="text-stone-700">Mesure (inspection d&apos;URL)</dt><dd>{date(s.indexation.mesure)}</dd>
            <dt className="text-stone-700">URL du sitemap indexées</dt><dd>{num(s.indexation.indexees)} sur {num(s.indexation.urls_sitemap)}</dd>
            <dt className="text-stone-700">Sitemap</dt><dd>{s.indexation.sitemap.chemin ?? "non disponible"} · envoyé le {date(s.indexation.sitemap.envoye)} · lu par Google le {date(s.indexation.sitemap.lu)} · erreurs {s.indexation.sitemap.erreurs ?? "non disponible"}</dd>
          </dl>
        )}
      </Section>

      <Section title="Audit technique (OpenSEO)">
        {!s.audit ? <p className="text-sm">Aucun audit disponible.</p> : (
          <>
            <p className="mb-3 text-xs text-stone-700">{s.audit.source}. Les pages en noindex et canoniques signalées sont pour la plupart volontaires (configurateurs, pages juridiques, paramètres).</p>
            <Table caption="Constats de l'audit technique">
              <thead><tr><th>Constat</th><th>Gravité</th><th className="text-right">Pages</th><th>Exemples</th></tr></thead>
              <tbody>{s.audit.problemes.map((p) => <tr key={p.issueType}><td>{ISSUE_FR[p.issueType] ?? p.title}</td><td>{p.severity === "warning" ? "à examiner" : p.severity === "error" ? "erreur" : "information"}</td><td className="text-right tabular-nums">{p.count}</td><td className="break-all text-xs text-stone-700">{p.exemples.join(" · ")}</td></tr>)}</tbody>
            </Table>
          </>
        )}
      </Section>

      <Section title="Données absentes">
        <ul className="list-disc pl-5 text-sm text-stone-700">
          <li>Volumes de recherche, difficulté et positions suivies : non mesurés (aucun fournisseur de données autorisé).</li>
          <li>Citations dans ChatGPT, Perplexity, Gemini, Copilot et AI Overviews : non mesurées.</li>
          <li>Données Bing : non disponibles (aucun accès Bing Webmaster Tools).</li>
          <li>Données de terrain des visiteurs (Core Web Vitals CrUX) : non disponibles (trafic insuffisant) ; seules des mesures de laboratoire existent.</li>
        </ul>
      </Section>
    </>
  );
}

export default async function VisibilitePage() {
  await requireRole(["ADMIN", "MANAGER"]);
  const snap = await readVisibilitySnapshot();
  return (
    <div className="space-y-6">
      <PageTitle title="Visibilité SEO / GEO" />
      <p className="text-sm text-stone-700">Lecture seule. Les demandes et ventes attribuées à chaque origine sont dans <Link className="underline" href="/admin/acquisition">Suivi par origine</Link>.</p>
      {snap.status === "ok" ? <Snapshot s={snap.data} /> : (
        <Section><p className="text-sm" data-testid="visibility-missing">{snap.status === "absent" ? "Aucun instantané de suivi n'est disponible sur ce serveur." : "L'instantané de suivi est illisible : aucune donnée n'est affichée."}</p></Section>
      )}
    </div>
  );
}
