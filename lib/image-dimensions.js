import { imageSizeFromFile } from "image-size/fromFile";

export async function imageDimensions(src) {
  if (!src) return "";
  const path = decodeURIComponent(src.split(/[?#]/, 1)[0]);
  if (!/^\/(media|assets)\//.test(path) || path.includes("\\") || path.split("/").includes("..")) return "";

  const { width, height, orientation } = await imageSizeFromFile(`src${path}`);
  const rotated = orientation >= 5 && orientation <= 8;
  return ` width="${rotated ? height : width}" height="${rotated ? width : height}"`;
}
