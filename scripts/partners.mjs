// Shared helpers for data/partners.json (build, checks).
export const isActive = p => typeof p.ziel === "string" && p.ziel.startsWith("https://");

export function publicPartners(data) {
  return Object.entries(data.partner)
    .filter(([, p]) => isActive(p))
    .map(([slug, p]) => ({
      slug,
      name: p.name,
      beschreibung: p.beschreibung,
      module: p.module,
      finder: p.finder,
      stichworte: p.stichworte,
      pflichttext: p.pflichttext || "",
      geprueft: p.geprueft,
      direkt: !!p.direkt,
      // Amazon and other "direkt" partners must not be cloaked behind a redirect.
      href: p.direkt ? p.ziel : "/go/" + slug
    }));
}
