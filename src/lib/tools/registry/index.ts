import { audio } from "./audio";
import { color } from "./color";
import { construction } from "./construction";
import { converter } from "./converter";
import { developer } from "./developer";
import { file } from "./file";
import { generator } from "./generator";
import { image } from "./image";
import { markdown } from "./markdown";
import { math } from "./math";
import { pdf } from "./pdf";
import { productivity } from "./productivity";
import { security } from "./security";
import { seo } from "./seo";
import { text } from "./text";
import { video } from "./video";

/**
 * Every category, ordered by demand: this is the order used by the rail, home
 * page and search. Each file owns its category's metadata, groups and tools.
 */
export const registry = [
  pdf,
  image,
  video,
  audio,
  converter,
  text,
  developer,
  generator,
  color,
  math,
  construction,
  security,
  seo,
  markdown,
  productivity,
  file,
] as const;
