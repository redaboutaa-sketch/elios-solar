/**
 * Coordonnées commerciales publiques (pied de page, Contact, confirmations, documents, données structurées) :
 * marque HELIOSTORES, localité et e-mail de contact. Décision du propriétaire (2026-10-26) : ni téléphone ni rue en
 * présentation commerciale. L'identité juridique complète (THYSENS, siège, téléphone de l'éditeur) reste réservée
 * aux pages juridiques (CGV, confidentialité) et au champ `legalName` des données structurées. Confirmé par le
 * propriétaire le 2026-12-21 : THYSENS exploite juridiquement la marque HELIOSTORES (distinction marque / entité).
 * `town` : ville et pays sans code postal (pied de page, à la demande du propriétaire du 2026-11-19).
 */
export interface ContactSettings { postalCode?: string | null; city?: string | null; countryCode?: string | null; contactEmail?: string | null }
export interface CommercialContact { name: string; postalCode: string | null; city: string | null; countryCode: string; locality: string | null; town: string | null; email: string | null }

const COUNTRY_FR: Record<string, string> = { FR: "France", BE: "Belgique", LU: "Luxembourg", CH: "Suisse" };

export function commercialContact(s: ContactSettings | null | undefined, brandName: string): CommercialContact {
  const countryCode = s?.countryCode || "FR";
  const place = [s?.postalCode, s?.city].filter(Boolean).join(" ");
  const country = COUNTRY_FR[countryCode] ?? countryCode;
  return { name: brandName, postalCode: s?.postalCode || null, city: s?.city || null, countryCode, locality: place ? `${place}, ${country}` : null, town: s?.city ? `${s.city}, ${country}` : null, email: s?.contactEmail || null };
}
