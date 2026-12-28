// Writes public/captions/<videoId>/ from the file collect.js saved:
//   node scripts/stored-captions/split.mjs <videoId>-captions.json [more.json ...] [--drop sr,xx]
// Files after the first are later runs for the same video, e.g. of only the
// languages an earlier run lost to YouTube's 429s; theirs add to or replace
// the first's. --drop leaves languages out, e.g. one whose YouTube
// translation the extension's language check rejects (sr on the landing
// videos of 2026-12).
// The Funlingo extension (src/platforms/youtube/transcript/storedCaptions.js)
// reads tracks/<youtube code>.json, translations/<funlingo code>.json and
// index.json, or all of them at once from bundle.json; file names are
// lowercase.
// The Egypt landing video (qDu-OyKGC_E), every Funlingo language, 2026-12-29:
//   node scripts/stored-captions/split.mjs qDu-OyKGC_E-captions.json qDu-OyKGC_E-topup-1228.json
//     qDu-OyKGC_E-topup2-1228.json qDu-OyKGC_E-topup3-1228.json qDu-OyKGC_E-funlingo-1229.json --drop id
// (the last run holds the 9 languages YouTube cannot translate into: an ast ckb
// ia nn rm sh tw wa).

import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

const usage = () => {
  console.error("usage: node scripts/stored-captions/split.mjs <videoId>-captions.json [more.json ...] [--drop sr,xx]");
  process.exit(1);
};
const fileName = (code) => String(code).trim().toLowerCase().replace("_", "-");

const args = process.argv.slice(2);
const dropAt = args.indexOf("--drop");
const dropValue = dropAt >= 0 ? args.splice(dropAt, 2)[1] : "";
if (dropAt >= 0 && !dropValue) usage();
const drop = dropValue.split(",").filter(Boolean).map(fileName);
if (!args.length) usage();

const runs = args.map((file) => JSON.parse(readFileSync(file, "utf8")));
const { videoId, rootLanguage } = runs[0];
if (!/^[\w-]{11}$/.test(videoId || "")) throw new Error(`bad videoId ${videoId}`);
for (const run of runs) {
  if (run.videoId !== videoId) throw new Error(`${run.videoId} is not ${videoId}`);
  if (run.rootLanguage !== rootLanguage) throw new Error(`a run translates from ${run.rootLanguage}, not ${rootLanguage}`);
}

// Each file keeps the time of the run it came from; the index has the latest.
const fromRuns = (part) =>
  Object.assign(
    {},
    ...runs.map((run) =>
      Object.fromEntries(Object.entries(run[part] || {}).map(([code, entry]) => [code, { ...entry, generatedAt: run.generatedAt }])),
    ),
  );
const generatedAt = runs.map((run) => run.generatedAt).sort().pop();
const collected = { tracks: fromRuns("tracks"), translations: fromRuns("translations") };

const dropped = Object.keys(collected.translations).filter((code) => drop.includes(fileName(code)));
dropped.forEach((code) => delete collected.translations[code]);
const unmatched = drop.filter((code) => !dropped.some((done) => fileName(done) === code));
if (unmatched.length) console.warn(`--drop: no translation ${unmatched.join(", ")}`);

const have = new Set([...Object.keys(collected.tracks), ...Object.keys(collected.translations)].map(fileName));
const failedCode = (failure) => fileName(failure.split(" ").pop());
collected.failures = [...new Set(runs.flatMap((run) => run.failures || []))].filter(
  (failure) => !have.has(failedCode(failure)) && !drop.includes(failedCode(failure)),
);

const hasText = (json3) =>
  Array.isArray(json3?.events) &&
  json3.events.some((event) => event.segs?.some((seg) => (seg.utf8 || "").trim()));

const dir = path.join("public", "captions", videoId);
rmSync(dir, { recursive: true, force: true });
mkdirSync(path.join(dir, "tracks"), { recursive: true });
mkdirSync(path.join(dir, "translations"), { recursive: true });

const write = (folder, languageCode, kind, fromTrack, runAt, json3) => {
  if (!hasText(json3)) throw new Error(`${folder}/${languageCode} has no caption text`);
  const file = path.join(dir, folder, `${fileName(languageCode)}.json`);
  writeFileSync(file, JSON.stringify({ videoId, languageCode, kind, fromTrack, generatedAt: runAt, json3 }));
  return fileName(languageCode);
};

const tracks = Object.entries(collected.tracks).map(([code, track]) =>
  write("tracks", code, "authored", track.vssId, track.generatedAt, track.json3),
);
const translations = Object.entries(collected.translations).map(([code, entry]) =>
  write("translations", code, entry.kind, entry.fromTrack, entry.generatedAt, entry.json3),
);
if (!tracks.includes(fileName(rootLanguage))) throw new Error(`no ${rootLanguage} track`);

const index = { videoId, generatedAt, rootLanguage, tracks: tracks.sort(), translations: translations.sort() };
writeFileSync(path.join(dir, "index.json"), JSON.stringify(index));

// The whole store in one file, which the extension's background fetches on
// install and keeps (src/background/storedCaptionBundle.js), so the landing
// video's captions wait on no request: { videoId, generatedAt, files: {
// "index.json": …, "tracks/en.json": …, "translations/hi.json": … } }.
const files = { "index.json": index };
for (const folder of ["tracks", "translations"]) {
  for (const code of folder === "tracks" ? tracks : translations) {
    files[`${folder}/${code}.json`] = JSON.parse(readFileSync(path.join(dir, folder, `${code}.json`), "utf8"));
  }
}
writeFileSync(path.join(dir, "bundle.json"), JSON.stringify({ videoId, generatedAt, files }));
console.log(`${videoId}: ${tracks.length} tracks, ${translations.length} translations${dropped.length ? `; left out ${dropped.join(", ")}` : ""}`);
if (collected.failures.length) console.log(`not collected: ${collected.failures.join(", ")}`);
