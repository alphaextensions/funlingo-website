// Works out collect.js's config (window.__storedCaptionsConfig) for one video:
//   node scripts/stored-captions/plan.mjs <languages.js> <tracks.json> [root]
// <languages.js> is the Funlingo extension's src/core/utils/languages.js, so the
// lists use the extension's own language list and matching. <tracks.json> is
// what the watch page's player has for the video:
//   JSON.stringify({ captionTracks: r.captionTracks.map(({ languageCode, vssId, kind }) =>
//     ({ languageCode, vssId, kind })), translationLanguages: r.translationLanguages.map(
//     (l) => l.languageCode) })
// with r = document.getElementById('movie_player').getPlayerResponse().captions
// .playerCaptionsTracklistRenderer. [root] is the human track to translate from
// (default: the human track matching "en" whose code is exactly "en", else the
// first one matching "en").
//
// A Funlingo language with a human track (by languageCodesMatch) is stored as
// that track. he, nb and mo, which the extension does not match to YouTube's
// iw, no and ro, are copied from that human track when there is one. Any other
// language YouTube translates into is translated from the root track, asked
// for under YouTube's code. The rest stay on runtime translation.

import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const [languagesPath, tracksPath, rootArg] = process.argv.slice(2);
if (!languagesPath || !tracksPath) {
  console.error("usage: node scripts/stored-captions/plan.mjs <languages.js> <tracks.json> [root]");
  process.exit(1);
}
const { ALL_LANGUAGE_CODES, languageCodesMatch } = await import(pathToFileURL(languagesPath).href);
const { captionTracks = [], translationLanguages = [] } = JSON.parse(readFileSync(tracksPath, "utf8"));

const human = captionTracks.filter((track) => String(track.vssId || "").startsWith("."));
const root = rootArg
  ? human.find((track) => track.languageCode === rootArg)
  : human.find((track) => track.languageCode === "en") || human.find((track) => languageCodesMatch(track.languageCode, "en"));
if (!root) throw new Error(`no human ${rootArg || "English"} track to translate from`);

const YOUTUBE_CODE = { he: "iw", nb: "no", mo: "ro" };
const youtubeCodeOf = (code) => YOUTUBE_CODE[code] || code;
const offered = new Set(translationLanguages.map(String));

const translate = {};
const copy = {};
const stored = [];
const runtime = [];
for (const code of ALL_LANGUAGE_CODES) {
  if (human.some((track) => languageCodesMatch(track.languageCode, code))) {
    stored.push(code);
    continue;
  }
  const youtubeCode = youtubeCodeOf(code);
  if (youtubeCode !== code && human.some((track) => track.languageCode === youtubeCode)) {
    copy[code] = youtubeCode;
    continue;
  }
  const tlang = [youtubeCode, code === "zh-TW" ? "zh-Hant" : null, code === "zh" ? "zh-Hans" : null]
    .find((candidate) => candidate && offered.has(candidate));
  if (tlang && !languageCodesMatch(tlang, root.languageCode)) translate[code] = tlang;
  else runtime.push(code);
}

console.log(JSON.stringify({ root: root.languageCode, translate, copy }));
console.error(
  `root ${root.languageCode}; ${stored.length} languages from human tracks, ` +
    `${Object.keys(copy).length} copied, ${Object.keys(translate).length} translated, ` +
    `${runtime.length} left to runtime translation: ${runtime.join(" ")}`,
);
