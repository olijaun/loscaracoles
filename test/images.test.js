import assert from "node:assert/strict";
import test from "node:test";
import { imageDimensions } from "../lib/image-dimensions.js";

test("event images use the original dimensions even with a cache query", async () => {
  assert.equal(await imageDimensions("/media/events/antonio-rey.webp?v=2"), ' width="1035" height="870"');
});

test("skip external images and paths outside the media directory", async () => {
  assert.equal(await imageDimensions("https://example.org/photo.jpg"), "");
  assert.equal(await imageDimensions("/media/%2e%2e/photo.jpg"), "");
});
