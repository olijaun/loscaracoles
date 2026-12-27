export function resolveEventArtists({ artistRefs = [], principalArtistRef, artists, page }) {
  if (artistRefs == null && !principalArtistRef) return [];
  if (!Array.isArray(artistRefs)) {
    throw new Error(`${page.inputPath}: artistRefs must be a list`);
  }
  if (principalArtistRef && !artistRefs.includes(principalArtistRef)) {
    throw new Error(`${page.inputPath}: principalArtistRef must be listed in artistRefs`);
  }
  return [...new Set(artistRefs)].map(ref => {
    const id = /^src\/_data\/artists\/([^/]+)\.json$/.exec(ref)?.[1];
    const artist = id && artists?.[id];
    if (!artist?.name?.trim()) {
      throw new Error(`${page.inputPath}: unknown or unnamed artist "${ref}"`);
    }
    return artist;
  });
}
