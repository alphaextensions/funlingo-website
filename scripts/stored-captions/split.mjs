// Writes public/captions/<videoId>/ from the file collect.js saved:
//   node scripts/stored-captions/split.mjs <videoId>-captions.json [more.json ...] [--drop sr,xx]
// Files after the first are later runs for the same video, e.g. of only the
// languages an earlier run lost to YouTube's 429s; theirs add to or replace
// the first's. --drop leaves languages out, e.g. one whose YouTube
// translation the extension's language check rejects (sr on the landing
// videos of 2026-12).
// The Funlingo extension (src/platforms/youtube/transcript/storedCaptions.js)
// reads tracks/<youtube code>.json, translations/<funlingo code>.json and
// index.json; file names are lowercase.

import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const dropAt = args.indexOf("--drop");
const drop = dropAt >= 0 ? args.splice(dropAt, 2)[1].split(",").filter(Boolean) : [];
if (!args.length) {
  console.error("usage: node scripts/stored-captions/split.mjs <videoId>-captions.json [more.json ...] [--drop sr,xx]");
  process.exit(1);
}
const runs = args.map((file) => JSON.parse(readFileSync(file, "utf8")));
const { videoId, generatedAt, rootLanguage } = runs[0];
if (!/^[\w-]{11}$/.test(videoId || "")) throw new Error(`bad videoId ${videoId}`);
for (const run of runs) {
  if (run.videoId !== videoId) throw new Error(`${run.videoId} is not ${videoId}`);
  if (run.rootLanguage !== rootLanguage) throw new Error(`a run translates from ${run.rootLanguage}, not ${rootLanguage}`);
}
const collected = {
  tracks: Object.assign({}, ...runs.map((run) => run.tracks || {})),
  translations: Object.assign({}, ...runs.map((run) => run.translations || {})),
};
for (const code of drop) delete collected.translations[code];
const have = new Set([...Object.keys(collected.tracks), ...Object.keys(collected.translations)]);
collected.failures = [...new Set(runs.flatMap((run) => run.failures || []))]
  .filter((failure) => !have.has(failure.split(" ").pop()) && !drop.includes(failure.split(" ").pop()));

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
console.log(`${videoId}: ${tracks.length} tracks, ${translations.length} translations${drop.length ? `; left out ${drop.join(", ")}` : ""}`);
if (collected.failures.length) console.log(`not collected: ${collected.failures.join(", ")}`);
