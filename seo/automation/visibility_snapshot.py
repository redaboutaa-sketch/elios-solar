#!/usr/bin/env python3
"""
Instantané « Visibilité SEO / GEO » pour l'écran d'administration /admin/visibilite (lecture seule, gratuit).

Sources, toutes en lecture seule :
- Search Console : API officielle avec le compte de service HELIOSTORES (scope webmasters.readonly) ;
- dernière mesure d'indexation hebdomadaire (`gsc_index_check.py`, /var/lib/heliostores-seo/gsc/) ;
- OpenSEO HELIOSTORES (pile séparée, 127.0.0.1:3093) : dernier audit technique, via son MCP et la clé API locale.
  Le lundi, lance un audit gratuit (sans Lighthouse ni rendu JavaScript, 150 pages au plus) si aucun n'est en cours.

Aucun appel payant : pas de DataForSEO, d'OpenRouter ni de suivi de visibilité IA. Une donnée indisponible est
écrite `null` avec sa raison, jamais 0. Le fichier est écrit de façon atomique dans
/var/lib/heliostores-seo/visibilite/snapshot.json (0644), monté en lecture seule dans le conteneur de l'application.
Aucun secret n'y figure.
"""
import datetime as dt
import json
import os
import re
import sys
import urllib.parse
import urllib.request
from pathlib import Path

LIB = Path(os.environ.get("SEO_LIB", "/usr/local/lib/heliostores-seo"))
STATE = Path(os.environ.get("SEO_STATE", "/var/lib/heliostores-seo"))
OUT_DIR = STATE / "visibilite"
OPENSEO_URL = os.environ.get("OPENSEO_URL", "http://127.0.0.1:3093")
OPENSEO_KEY_FILE = Path(os.environ.get("OPENSEO_KEY_FILE", "/root/heliostores-openseo-secrets/mcp_api_key"))
OPENSEO_PROJECT = os.environ.get("OPENSEO_PROJECT", "1ce3b487-1761-4a84-887b-4b58712d30aa")
ACTIONS_FILE = Path(os.environ.get("SEO_ACTIONS", str(LIB / "visibility-actions.json")))
SITE = "sc-domain:heliostores.com"
TUNNEL = "ssh -N -L 3093:127.0.0.1:3093 root@76.13.44.177"
# Requêtes de marque : nom du site et noms commerciaux publics (pas « helio » seul : « heliostop », « helios portes… »).
BRAND_RE = re.compile(r"helio\s*-?\s*stores?|helios\s+stores?|helio\s*(sky|max|lux|screen|roof|sun|shade|pro|square)\b|moski\s*(fold|up|slide|fix)", re.I)
AUDIT_LIMITS = {"maxPages": 150, "renderJavaScript": False, "runLighthouse": False,
                "excludePaths": ["/admin", "/compte", "/api/auth", "/devis/", "/panier", "/commande", "/projets/"]}

now = dt.datetime.now(dt.timezone.utc).astimezone()
snap = {"version": 1, "genere_le": now.isoformat(timespec="seconds"), "fuseau": "Europe/Paris",
        "openseo": {"url_locale": "http://localhost:3093", "tunnel": TUNNEL, "version": "v0.1.36"},
        "connecteurs": [], "search_console": None, "indexation": None, "audit": None,
        "visibilite_ia": {"etat": "non mesuré", "raison": "aucun fournisseur de réponses d'IA configuré ni budget autorisé ; aucun test réel enregistré"},
        "actions": [], "erreurs": []}


def connector(nom, etat, detail):
    snap["connecteurs"].append({"nom": nom, "etat": etat, "detail": detail})


# ---------- Search Console (API, lecture seule) ----------
def gsc():
    sys.path.insert(0, str(LIB))
    import gsc_index_check as g  # token() et api() partagés avec la mesure hebdomadaire
    tok = g.token()
    url = f"https://www.googleapis.com/webmasters/v3/sites/{urllib.parse.quote(SITE, safe='')}/searchAnalytics/query"
    end = now.date() - dt.timedelta(days=3)  # les données Search Console arrivent avec ~2-3 jours de retard
    out = {"source": "API Search Console (compte de service, lecture seule)", "periodes": {}}
    for days in (28, 90):
        start = end - dt.timedelta(days=days - 1)
        per = {"debut": str(start), "fin": str(end)}
        for dims in ([], ["query"], ["page"], ["country"], ["device"]):
            code, body = g.api(tok, url, {"startDate": str(start), "endDate": str(end), "dimensions": dims, "rowLimit": 500})
            if code != 200:
                raise RuntimeError(f"Search Console {code}")
            rows = body.get("rows", [])
            if not dims:
                t = rows[0] if rows else {"clicks": 0, "impressions": 0, "ctr": None, "position": None}
                per["total"] = {k: t.get(k) for k in ("clicks", "impressions", "ctr", "position")}
                continue
            key = dims[0]
            lst = [{"cle": r["keys"][0], "clics": r["clicks"], "impressions": r["impressions"], "position": round(r["position"], 1)} for r in rows]
            lst.sort(key=lambda r: (-r["impressions"], -r["clics"]))
            if key == "query":
                brand = [r for r in lst if BRAND_RE.search(r["cle"])]
                other = [r for r in lst if not BRAND_RE.search(r["cle"])]
                per["marque"] = {"requetes": len(brand), "clics": sum(r["clics"] for r in brand), "impressions": sum(r["impressions"] for r in brand)}
                per["hors_marque"] = {"requetes": len(other), "clics": sum(r["clics"] for r in other), "impressions": sum(r["impressions"] for r in other)}
                per["requetes"] = lst[:25]
                # opportunités : hors marque, position 8-30 (page 1 basse ou page 2-3) avec des impressions mesurées
                per["opportunites"] = [r for r in other if 8 <= r["position"] <= 30][:10]
            elif key == "page":
                per["pages"] = [dict(r, cle=r["cle"].replace("https://heliostores.com", "") or "/") for r in lst[:15]]
            elif key == "country":
                per["pays"] = lst[:8]
            else:
                per["appareils"] = lst
        out["periodes"][f"{days}j"] = per
    out["note"] = "Données d'échantillon Search Console (anonymisation des requêtes rares) ; trop peu de volume pour une tendance."
    snap["search_console"] = out


try:
    gsc()
    connector("Google Search Console", "connecté", "compte de service en lecture seule (propriété sc-domain:heliostores.com) ; requête réellement exécutée à cette date")
except Exception as e:  # clé absente, réseau, droits
    snap["erreurs"].append(f"Search Console : {type(e).__name__}")
    connector("Google Search Console", "erreur", f"requête impossible ({type(e).__name__}) ; données affichées comme indisponibles")

# dernière mesure d'indexation hebdomadaire (inspection d'URL + sitemaps)
files = sorted((STATE / "gsc").glob("*.json"))
if files:
    d = json.loads(files[-1].read_text())
    sm = (d.get("sitemaps") or [{}])[0]
    snap["indexation"] = {"mesure": d.get("mesure"), "urls_sitemap": d.get("urls_sitemap"), "indexees": len(d.get("indexees") or []),
                          "etats": d.get("etats"), "sitemap": {"chemin": sm.get("path"), "envoye": sm.get("lastSubmitted"), "lu": sm.get("lastDownloaded"),
                                                               "erreurs": sm.get("errors"), "avertissements": sm.get("warnings")}}

connector("Bing Webmaster Tools", "non configuré", "aucun accès ; IndexNow (Bing, Yandex…) disponible via OpenSEO, clé publiée à la racine du site")
connector("Google OAuth dans OpenSEO", "non configuré", "OpenSEO n'accepte que l'OAuth (client Google à créer) ; le compte de service n'est pas compatible")
connector("DataForSEO (OpenSEO)", "non configuré", "aucune clé ni budget autorisé : mots-clés, positions, backlinks et Lighthouse bloqués")
connector("OpenRouter (OpenSEO)", "non configuré", "aucune clé ni budget autorisé : recherche IA et suggestions de prompts bloquées")
connector("Rendu JavaScript (OpenSEO)", "non configuré", "inutile : les pages publiques sont rendues côté serveur")


# ---------- OpenSEO (pile locale séparée) ----------
def mcp(name, args):
    key = OPENSEO_KEY_FILE.read_text().strip()
    req = urllib.request.Request(f"{OPENSEO_URL}/mcp", data=json.dumps({"jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": {"name": name, "arguments": args}}).encode(),
                                 headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json", "Accept": "application/json, text/event-stream"})
    body = urllib.request.urlopen(req, timeout=60).read().decode()
    if not body.lstrip().startswith("{"):
        body = [line[5:] for line in body.splitlines() if line.startswith("data:")][-1]
    res = json.loads(body)
    if "error" in res:
        raise RuntimeError(res["error"].get("message", "erreur MCP"))
    return res["result"].get("structuredContent") or {}


try:
    audits = mcp("list_site_audits", {"projectId": OPENSEO_PROJECT}).get("audits", [])
    running = [a for a in audits if a.get("status") not in ("completed", "failed")]
    done = [a for a in audits if a.get("status") == "completed"]
    if now.weekday() == 0 and not running and "--no-audit" not in sys.argv:
        mcp("run_site_audit", {"projectId": OPENSEO_PROJECT, "url": "https://heliostores.com/", "scope": "domain", **AUDIT_LIMITS})
        snap["audit_lance"] = now.isoformat(timespec="seconds")
    if done:
        last = done[0]
        issues = mcp("get_audit_issues", {"projectId": OPENSEO_PROJECT, "auditId": last["id"]})
        by_type = {}
        for i in issues.get("issues", []):
            by_type.setdefault(i["issueType"], []).append(i["url"].replace("https://heliostores.com", "") or "/")
        snap["audit"] = {"source": "OpenSEO v0.1.36 — exploration HTML sans JavaScript, sans option payante", "id": last["id"],
                         "date": last.get("completedAt"), "pages": last.get("pagesCrawled"),
                         "problemes": [dict(s, exemples=by_type.get(s["issueType"], [])[:5]) for s in issues.get("summary", [])]}
    connector("OpenSEO (pile HELIOSTORES)", "connecté", "MCP joint avec la clé API locale ; audit technique gratuit hebdomadaire (lundi)")
except Exception as e:
    snap["erreurs"].append(f"OpenSEO : {type(e).__name__}")
    connector("OpenSEO (pile HELIOSTORES)", "erreur", f"MCP injoignable ({type(e).__name__})")

if ACTIONS_FILE.exists():
    snap["actions"] = json.loads(ACTIONS_FILE.read_text()).get("actions", [])

OUT_DIR.mkdir(parents=True, exist_ok=True)
os.chmod(OUT_DIR, 0o755)
tmp = OUT_DIR / ".snapshot.json.tmp"
tmp.write_text(json.dumps(snap, ensure_ascii=False, indent=1))
os.chmod(tmp, 0o644)
os.replace(tmp, OUT_DIR / "snapshot.json")
print(f"instantané écrit : {len(snap['connecteurs'])} connecteurs, audit={'oui' if snap['audit'] else 'non'}, "
      f"search_console={'oui' if snap['search_console'] else 'non'}, erreurs={snap['erreurs']}")
sys.exit(1 if snap["erreurs"] else 0)
