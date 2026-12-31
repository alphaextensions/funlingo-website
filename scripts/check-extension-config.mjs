// Build check for public/config/extension.json (the extension's remote settings).
// The extension ignores the whole file if any key it knows is invalid, so a
// mistake here would silently undo the change. Fail the deploy instead.
// Rules mirror the extension's validator; see docs/extension-config.md.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const TEST_ID = /^[a-z0-9-]{1,40}$/;
const ARM_ID = /^[a-z0-9-]{1,24}$/;
const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
// Egypt is the baseline: every landing video must cover what it covers.
const BASELINE_VIDEO = "qDu-OyKGC_E";

function findUrls(value, path, errors) {
  if (typeof value === "string") {
    if (/^https?:\/\//i.test(value) || value.includes("://")) errors.push(`URL not allowed at ${path}`);
  } else if (Array.isArray(value)) {
    value.forEach((v, i) => findUrls(v, `${path}[${i}]`, errors));
  } else if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) {
      findUrls(k, `${path}.${k} (key)`, errors);
      findUrls(v, `${path}.${k}`, errors);
    }
  }
}

function readIndex(captionsDir, id) {
  const file = join(captionsDir, id, "index.json");
  if (!existsSync(file)) return null;
  const idx = JSON.parse(readFileSync(file, "utf8"));
  return new Set([...(idx.tracks || []), ...(idx.translations || [])]);
}

export function checkExtensionConfig(config, { captionsDir }) {
  const errors = [];
  if (!config || typeof config !== "object" || Array.isArray(config)) return ["config must be an object"];

  findUrls(config, "config", errors);

  if (config.schema !== 1) errors.push("schema must be 1");
  if (typeof config.version !== "string" || !config.version || config.version.length > 40) {
    errors.push("version must be a string of 1 to 40 characters");
  }

  const landing = config.landingVideo;
  const landingIds = [];
  if (!landing || typeof landing !== "object") {
    errors.push("landingVideo is missing");
  } else {
    if (typeof landing.test !== "string" || !TEST_ID.test(landing.test)) {
      errors.push("landingVideo test id must match ^[a-z0-9-]{1,40}$");
    }
    const variants = landing.variants;
    if (!Array.isArray(variants) || variants.length === 0) {
      errors.push("landingVideo.variants must be a non-empty list");
    } else {
      const arms = new Set();
      let sum = 0;
      for (const v of variants) {
        if (typeof v?.arm !== "string" || !ARM_ID.test(v.arm)) errors.push(`arm "${v?.arm}" must match ^[a-z0-9-]{1,24}$`);
        else if (arms.has(v.arm)) errors.push(`duplicate arm "${v.arm}"`);
        else arms.add(v.arm);
        if (typeof v?.videoId !== "string" || !VIDEO_ID.test(v.videoId)) errors.push(`videoId "${v?.videoId}" must be 11 characters of A-Z a-z 0-9 _ -`);
        else landingIds.push(v.videoId);
        if (typeof v?.share !== "number" || !(v.share >= 0 && v.share <= 1)) errors.push(`share of arm "${v?.arm}" must be a number from 0 to 1`);
        else sum += v.share;
      }
      if (Math.abs(sum - 1) > 0.001) errors.push(`shares add up to ${sum}, they must add up to 1`);
    }
  }

  const stored = config.storedCaptions;
  let storeOnly = [];
  if (!stored || !Array.isArray(stored.videoIds) || !Array.isArray(stored.storeOnlyVideoIds)) {
    errors.push("storedCaptions needs videoIds and storeOnlyVideoIds lists");
  } else {
    storeOnly = stored.storeOnlyVideoIds;
    for (const id of [...stored.videoIds, ...storeOnly]) {
      if (typeof id !== "string" || !VIDEO_ID.test(id)) errors.push(`videoId "${id}" in storedCaptions is not a valid video id`);
    }
    for (const id of storeOnly) {
      if (!stored.videoIds.includes(id)) errors.push(`store-only video ${id} is not in videoIds`);
    }
  }

  for (const id of landingIds) {
    if (!storeOnly.includes(id)) errors.push(`landing video ${id} is not in storeOnlyVideoIds (a landing video must be store-only)`);
  }
  for (const id of storeOnly) {
    if (typeof id === "string" && VIDEO_ID.test(id) && !existsSync(join(captionsDir, id, "bundle.json"))) {
      errors.push(`store-only video ${id} has no bundle.json in ${captionsDir}`);
    }
  }

  const base = readIndex(captionsDir, BASELINE_VIDEO);
  if (!base) {
    errors.push(`${BASELINE_VIDEO}/index.json is missing, so coverage can't be checked`);
  } else {
    for (const id of new Set(landingIds)) {
      const have = readIndex(captionsDir, id);
      if (!have) {
        errors.push(`landing video ${id} has no index.json`);
        continue;
      }
      const missing = [...base].filter((code) => !have.has(code));
      if (missing.length) errors.push(`landing video ${id} covers fewer languages than ${BASELINE_VIDEO}; missing ${missing.slice(0, 10).join(", ")}${missing.length > 10 ? ` and ${missing.length - 10} more` : ""}`);
    }
  }

  const qg = config.quickGuess;
  if (!qg || typeof qg !== "object") {
    errors.push("quickGuess is missing");
  } else {
    if (typeof qg.test !== "string" || !TEST_ID.test(qg.test)) errors.push("quickGuess test id must match ^[a-z0-9-]{1,40}$");
    if (typeof qg.running !== "boolean") errors.push("quickGuess.running must be true or false");
    if (typeof qg.holdoutShare !== "number" || !(qg.holdoutShare >= 0 && qg.holdoutShare <= 0.5)) {
      errors.push("quickGuess.holdoutShare must be a number from 0 to 0.5");
    }
    if (typeof qg.test === "string" && qg.test === landing?.test) errors.push("quickGuess.test must differ from landingVideo.test");
  }

  return errors;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  let errors;
  try {
    const config = JSON.parse(readFileSync("public/config/extension.json", "utf8"));
    errors = checkExtensionConfig(config, { captionsDir: "public/captions" });
  } catch (e) {
    errors = [`couldn't read public/config/extension.json: ${e.message}`];
  }
  if (errors.length) {
    for (const e of errors) console.error(`[check-extension-config] ${e}`);
    process.exit(1);
  }
  console.log("[check-extension-config] ok");
}
