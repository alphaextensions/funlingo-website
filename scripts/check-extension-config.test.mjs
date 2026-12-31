import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { checkExtensionConfig } from "./check-extension-config.mjs";

const captionsDir = "public/captions";
const shipped = () => JSON.parse(readFileSync("public/config/extension.json", "utf8"));
const errorsOf = (c, dir = captionsDir) => checkExtensionConfig(c, { captionsDir: dir });
const has = (errs, word) => errs.some((e) => e.includes(word));

// Fixture captions dir: Egypt (full) plus extra videos.
function fixture(videos) {
  const dir = mkdtempSync(join(tmpdir(), "caps-"));
  for (const [id, { tracks, translations, bundle }] of Object.entries(videos)) {
    mkdirSync(join(dir, id));
    writeFileSync(join(dir, id, "index.json"), JSON.stringify({ tracks, translations }));
    if (bundle) writeFileSync(join(dir, id, "bundle.json"), "{}");
  }
  return dir;
}

test("the shipped file is valid", () => {
  assert.deepEqual(errorsOf(shipped()), []);
});

test("shares that do not add to 1 are refused", () => {
  const c = shipped();
  c.landingVideo.variants = [
    { arm: "a", videoId: "qDu-OyKGC_E", share: 0.6 },
    { arm: "b", videoId: "qDu-OyKGC_E", share: 0.6 },
  ];
  assert.ok(has(errorsOf(c), "shares"));
});

test("a bad video id is refused", () => {
  const c = shipped();
  c.landingVideo.variants[0].videoId = "abc";
  assert.ok(has(errorsOf(c), "videoId"));
});
test("a landing video that is not store-only is refused", () => {
  const c = shipped();
  c.landingVideo.variants[0].videoId = "sgCGHBek1To";
  assert.ok(has(errorsOf(c), "store-only"));
});

test("a store-only video without bundle.json is refused", () => {
  const c = shipped();
  c.landingVideo.variants[0].videoId = "sgCGHBek1To";
  c.storedCaptions.storeOnlyVideoIds = ["qDu-OyKGC_E", "sgCGHBek1To"];
  assert.ok(has(errorsOf(c), "bundle.json"));
});

test("a landing video missing a language Egypt covers is refused", () => {
  const dir = fixture({
    "qDu-OyKGC_E": { tracks: ["en"], translations: ["fr", "de"], bundle: true },
    "aaaaaaaaaaa": { tracks: ["en"], translations: ["fr"], bundle: true },
  });
  const c = shipped();
  c.landingVideo.variants[0].videoId = "aaaaaaaaaaa";
  c.storedCaptions.videoIds.push("aaaaaaaaaaa");
  c.storedCaptions.storeOnlyVideoIds = ["qDu-OyKGC_E", "aaaaaaaaaaa"];
  assert.ok(has(errorsOf(c, dir), "covers"));
});

test("a string that looks like a URL is refused", () => {
  const c = shipped();
  c.version = "https://example.com";
  assert.ok(has(errorsOf(c), "URL"));
  const d = shipped();
  d.landingVideo.variants[0].arm = "x://y";
  assert.ok(has(errorsOf(d), "URL"));
});

test("schema other than 1 is refused", () => {
  const c = shipped();
  c.schema = 2;
  assert.ok(has(errorsOf(c), "schema"));
});

test("holdoutShare above 0.5 is refused", () => {
  const c = shipped();
  c.quickGuess.holdoutShare = 0.6;
  assert.ok(has(errorsOf(c), "holdoutShare"));
});

test("the same test id for both experiments is refused", () => {
  const c = shipped();
  c.quickGuess.test = c.landingVideo.test;
  assert.ok(has(errorsOf(c), "must differ"));
});

test("a duplicate arm is refused", () => {
  const c = shipped();
  c.landingVideo.variants = [
    { arm: "egypt", videoId: "qDu-OyKGC_E", share: 0.5 },
    { arm: "egypt", videoId: "qDu-OyKGC_E", share: 0.5 },
  ];
  assert.ok(has(errorsOf(c), "arm"));
});

test("a store-only id missing from videoIds is refused", () => {
  const c = shipped();
  c.storedCaptions.videoIds = ["sgCGHBek1To"];
  assert.ok(has(errorsOf(c), "videoIds"));
});

test("bad test id, running type and long version are refused", () => {
  const c = shipped();
  c.landingVideo.test = "Bad Id";
  c.quickGuess.running = "yes";
  c.version = "v".repeat(41);
  const errs = errorsOf(c);
  assert.ok(has(errs, "test id") && has(errs, "running") && has(errs, "version"));
});
