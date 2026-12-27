import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import sharp from "sharp";

function localImage(src) {
  if (!/^\/(media|assets)\//.test(src)) return;
  const path = decodeURIComponent(src.split(/[?#]/, 1)[0]);
  if (path.includes("\\") || path.split("/").includes("..")) return;
  return path;
}

export async function imageMetadata(src) {
  const path = localImage(src);
  if (!path) return;
  const { autoOrient: { width, height }, format } = await sharp(`src${path}`).metadata();
  return { width, height, type: `image/${format}` };
}

export async function imageDimensions(src) {
  const info = await imageMetadata(src);
  if (!info) return "";
  const { width, height } = info;
  return ` width="${width}" height="${height}"`;
}

export async function responsiveSources(src, output) {
  const path = localImage(src);
  if (!path) return [];
  const image = sharp(`src${path}`);
  const { autoOrient: { width }, format } = await image.metadata();
  if (!["jpeg", "png", "webp"].includes(format)) return [];

  const sources = [];
  for (const size of [480, 800, 1200]) {
    if (size >= width) {
      sources.push({ url: src, width });
      break;
    }
    const url = `/cards${path}-${size}.webp`;
    const file = join(output, url);
    await mkdir(dirname(file), { recursive: true });
    await image.clone().autoOrient().resize({ width: size }).webp().toFile(file);
    sources.push({ url: encodeURI(url), width: size });
  }
  return sources;
}
