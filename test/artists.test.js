import assert from "node:assert/strict";
import test from "node:test";
import { resolveEventArtists } from "../lib/artists.js";

const page = { inputPath: "concert.md" };
const first = "src/_data/artists/antonio-rey.json";
const second = "src/_data/artists/second.json";
const artists = {
  "antonio-rey": { name: "Antonio Rey" },
  second: { name: "Second artist", aliases: ["Other spelling"] },
};

test("artist references preserve billing order and ignore repeated selections", () => {
  assert.deepEqual(resolveEventArtists({ page, artists }), []);
  assert.deepEqual(resolveEventArtists({ page, artists, artistRefs: [second, first, second] }),
    [artists.second, artists["antonio-rey"]]);
});

test("invalid artist selections identify the affected concert", () => {
  assert.throws(() => resolveEventArtists({ page, artists, artistRefs: first }), /concert.md: artistRefs/);
  assert.throws(() => resolveEventArtists({ page, artists, artistRefs: [first, "missing.json"] }),
    /concert.md: unknown or unnamed artist "missing.json"/);
});

test("the principal artist must be credited on the event", () => {
  assert.throws(() => resolveEventArtists({
    page, artists, artistRefs: [first], principalArtistRef: second,
  }), /concert.md: principalArtistRef/);
});
