// Keep the main image first; Sanity's additional image array is editorially ordered.
export function getArtworkViews(item) {
  if (!item) return [];
  const candidates = [
    { _key: 'main', imageUrl: item.imageUrl, alt: item.alt, isMain: true },
    ...(Array.isArray(item.additionalImages) ? item.additionalImages : [])
  ];
  const seen = new Set();
  return candidates.filter(view => {
    if (!view || typeof view.imageUrl !== 'string' || !view.imageUrl || seen.has(view.imageUrl)) return false;
    seen.add(view.imageUrl);
    return true;
  });
}
