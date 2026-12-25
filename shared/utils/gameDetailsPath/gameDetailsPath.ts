/**
 * URL slug from a game name: "Tom Clancy's Rainbow Six® Siege" ->
 * "tom-clancys-rainbow-six-siege". Empty when nothing Latin is left
 * (e.g. a name written only in CJK), in which case the URL has no slug.
 */
export function gameSlug(name?: string): string {
  if (!name) return "";
  return name
    // Before NFKD, which would turn "™" into "tm" ("battlefieldtm-6").
    .replace(/[™®©℠]/g, "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’`]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/, "");
}

/**
 * Internal route for a game's details page. Pass the name whenever it is
 * known: the canonical URL carries the slug, and a link without it costs a
 * redirect.
 */
export function gameDetailsPath(appid: number | string, name?: string): string {
  const slug = gameSlug(name);
  return slug ? `/game/${appid}/${slug}` : `/game/${appid}`;
}
