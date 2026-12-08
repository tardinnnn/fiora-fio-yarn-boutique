const modules = import.meta.glob<{ url: string }>("../assets/pecas/*.asset.json", {
  eager: true,
  import: "default",
});

/** Fotos reais das peças da Ana, em ordem de arquivo. */
export const ATELIER_PHOTOS: string[] = Object.keys(modules)
  .sort()
  .map((k) => modules[k]?.url)
  .filter((u): u is string => Boolean(u));
