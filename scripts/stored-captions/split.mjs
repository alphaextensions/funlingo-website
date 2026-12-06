// Writes public/captions/<videoId>/ from the file collect.js saved:
//   node scripts/stored-captions/split.mjs <videoId>-captions.json
// The Funlingo extension (src/platforms/youtube/transcript/storedCaptions.js)
// reads tracks/<youtube code>.json, translations/<funlingo code>.json and
// index.json; file names are lowercase.

import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

const input = process.argv[2];
if (!input) {
  console.error("usage: node scripts/stored-captions/split.mjs <videoId>-captions.json");
  process.exit(1);
}
const collected = JSON.parse(readFileSync(input, "utf8"));
const { videoId, generatedAt, rootLanguage } = collected;
if (!/^[\w-]{11}$/.test(videoId || "")) throw new Error(`bad videoId ${videoId}`);

const hasText = (json3) =>
  Array.isArray(json3?.events) &&
  json3.events.some((event) => event.segs?.some((seg) => (seg.utf8 || "").trim()));
const fileName = (code) => String(code).trim().toLowerCase().replace("_", "-");

const dir = path.join("public", "captions", videoId);
rmSync(dir, { recursive: true, force: true });
mkdirSync(path.join(dir, "tracks"), { recursive: true });
mkdirSync(path.join(dir, "translations"), { recursive: true });

const write = (folder, languageCode, kind, fromTrack, json3) => {
  if (!hasText(json3)) throw new Error(`${folder}/${languageCode} has no caption text`);
  const file = path.join(dir, folder, `${fileName(languageCode)}.json`);
  writeFileSync(file, JSON.stringify({ videoId, languageCode, kind, fromTrack, generatedAt, json3 }));
  return fileName(languageCode);
};

const tracks = Object.entries(collected.tracks || {}).map(([code, track]) =>
  write("tracks", code, "authored", track.vssId, track.json3),
);
const translations = Object.entries(collected.translations || {}).map(([code, entry]) =>
  write("translations", code, entry.kind, entry.fromTrack, entry.json3),
);
if (!tracks.includes(fileName(rootLanguage))) throw new Error(`no ${rootLanguage} track`);

writeFileSync(
  path.join(dir, "index.json"),
  JSON.stringify({ videoId, generatedAt, rootLanguage, tracks: tracks.sort(), translations: translations.sort() }),
);
console.log(`${videoId}: ${tracks.length} tracks, ${translations.length} translations`);
if (collected.failures?.length) console.log(`not collected: ${collected.failures.join(", ")}`);
