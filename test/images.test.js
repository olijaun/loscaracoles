import assert from "node:assert/strict";
import test from "node:test";
import { cardSources, imageDimensions, imageMetadata } from "../lib/image-dimensions.js";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";

test("event images use the original dimensions even with a cache query", async () => {
  assert.equal(await imageDimensions("/media/events/antonio-rey.webp?v=2"), ' width="1035" height="870"');
});

test("skip external images and paths outside the media directory", async () => {
  assert.equal(await imageDimensions("https://example.org/photo.jpg"), "");
  assert.equal(await imageDimensions("/media/%2e%2e/photo.jpg"), "");
});

test("card variants stop at the original size and respect the output directory", async t => {
  const output = await mkdtemp(join(tmpdir(), "event-cards-"));
  t.after(() => rm(output, { recursive: true, force: true }));
  const src = "/media/events/antonio-rey.webp";
  const sources = await cardSources(src, output);
  assert.deepEqual(sources.map(item => item.width), [480, 800, 1035]);
  assert.equal(sources.at(-1).url, src);
  for (const { url, width } of sources.slice(0, -1)) {
    const info = await sharp(join(output, url)).metadata();
    assert.equal(info.width, width);
    assert.equal(info.format, "webp");
  }
});

test("sharing metadata reports the fallback photo and event image dimensions and MIME types", async () => {
  assert.deepEqual(await imageMetadata("/assets/guitarra.jpg"), { width: 1327, height: 909, type: "image/jpeg" });
  assert.deepEqual(await imageMetadata("/media/events/antonio-rey.webp"), { width: 1035, height: 870, type: "image/webp" });
});
