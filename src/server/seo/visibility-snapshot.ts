import "server-only";
import { readFile } from "node:fs/promises";
import { parseVisibilitySnapshot, type SnapshotRead } from "@/domain/seo-visibility";

/** Fichier monté en lecture seule dans le conteneur (docker/compose.production.yml) ; absent ailleurs. */
const DEFAULT_PATH = "/app/seo-visibility/snapshot.json";

export async function readVisibilitySnapshot(): Promise<SnapshotRead> {
  const path = process.env["SEO_VISIBILITY_FILE"] || DEFAULT_PATH;
  const raw = await readFile(path, "utf8").catch(() => null);
  return parseVisibilitySnapshot(raw);
}
