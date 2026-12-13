// Gilded Lagoon — hand-in entrypoint.
// Running this file assembles the entry: the static game, its four
// screenshots, and a dossier describing both, all under /output
// (or $MAKEFUN_OUTPUT_DIR when set, for local runs).
import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError } from "./vendor/makefun-game.ts";
import type { DossierCaps } from "./vendor/makefun-game.ts";

const root = fileURLToPath(new URL(".", import.meta.url));
const dest = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Limits the grader applies, mirrored here so a bad entry fails
// locally with a readable message instead of inside the sandbox.
const limits: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function assemble(): void {
  mkdirSync(dest, { recursive: true });
  cpSync(join(root, "game"), join(dest, "game"), { recursive: true });
  const shots = join(root, "screenshots");
  if (existsSync(shots)) {
    cpSync(shots, join(dest, "screenshots"), { recursive: true });
  } else {
    mkdirSync(join(dest, "screenshots"), { recursive: true });
  }
  try {
    const dossier = buildDossier(dest, limits);
    writeFileSync(join(dest, "dossier.json"), dossier);
    console.log("Gilded Lagoon entry assembled in", dest);
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error("dossier refused:", err.message);
    process.exitCode = 1;
  }
}

assemble();
