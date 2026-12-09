// Collects every caption file the Funlingo extension serves from
// getfunlingo.com/captions/<videoId>/ for a YouTube video (see split.mjs).
//
// Run it in the DevTools console of https://www.youtube.com/watch?v=<videoId>.
// YouTube answers caption downloads only with its player's proof-of-origin
// token, so this reuses the token of the player's own caption request; it turns
// captions on to get one. It saves <videoId>-captions.json to Downloads, then:
//   node scripts/stored-captions/split.mjs <path to that file>
//
// ROOT: the video's human track the translations are made from.
// TRANSLATE: Funlingo language → YouTube's code for it (he → iw, nb → no,
// mo → ro), for the Funlingo languages the video has no track in; YouTube
// translates ROOT into each and the file is saved under the Funlingo code.
// COPY: Funlingo languages whose code the extension does not match to the
// video's track (he/iw, nb/no, mo/ro); their file is that human track.
// For a video other than MMmOLN5zBLY, compute all three with plan.mjs and set
// window.__storedCaptionsConfig to its output before running this; without it
// the lists are MMmOLN5zBLY's (2026-12-07). YouTube answers a long run of
// translations with 429 for an hour or so: run the languages a run lost again
// later, with translate set to just those and copy to {}, and give split.mjs
// both files.
(async () => {
  const config = window.__storedCaptionsConfig || {};
  const TRANSLATE = config.translate || Object.fromEntries(['af', 'am', 'az', 'be', 'bn', 'br', 'bs', 'co', 'cy', 'da', 'eo', 'et', 'eu', 'fi', 'fil', 'fo', 'fy', 'ga', 'gd', 'gn', 'gu', 'ha', 'haw', 'hi', 'is', 'ka', 'kk', 'km', 'kn', 'ky', 'la', 'ln', 'lo', 'lt', 'lv', 'mk', 'ml', 'mn', 'mr', 'mt', 'ne', 'oc', 'om', 'or', 'pa', 'ps', 'qu', 'sd', 'si', 'sk', 'sl', 'sn', 'so', 'sq', 'st', 'su', 'sw', 'ta', 'te', 'tg', 'ti', 'tk', 'to', 'tt', 'ug', 'ur', 'xh', 'yi', 'yo', 'zu'].map((code) => [code, code]));
  const COPY = config.copy || { he: 'iw', nb: 'no', mo: 'ro' };
  const ROOT = config.root || 'en';
  // Pause between requests; YouTube answers too many translations in a row
  // with 429 for a while.
  const DELAY_MS = config.delayMs || 300;
  const TOKEN_PARAMS = ['pot', 'potc', 'c', 'cver', 'cplayer', 'cos', 'cosver', 'cplatform', 'cbrand', 'cbr', 'cbrver', 'cmodel', 'xorb', 'xobt', 'xovt'];
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  // Keeps only what the extension's json3 parser (src/platforms/youtube/
  // transcript/json3Parser.js) reads: events with text, their start and
  // duration, each seg's utf8 and, for word-level ASR, tOffsetMs. Parsing the
  // result gives the same cues as parsing YouTube's file.
  const compactJson3 = (json3) => {
    const events = (json3.events || []).filter((e) => e?.segs?.some((s) => (s.utf8 || '').trim()));
    const wordLevel = events.some((e) => e.segs.some((s) => s.tOffsetMs));
    return {
      events: events.map((e) => ({
        tStartMs: e.tStartMs || 0,
        dDurationMs: e.dDurationMs || 0,
        segs: wordLevel
          ? e.segs.map((s) => (s.tOffsetMs ? { utf8: s.utf8 || '', tOffsetMs: s.tOffsetMs } : { utf8: s.utf8 || '' }))
          : [{ utf8: e.segs.map((s) => s.utf8 || '').join('') }],
      })),
    };
  };

  const videoId = new URLSearchParams(location.search).get('v');
  const player = document.getElementById('movie_player');
  const tracks = player?.getPlayerResponse?.()?.captions?.playerCaptionsTracklistRenderer?.captionTracks || [];
  if (!videoId || !tracks.length) throw new Error('No caption tracks on this page');

  // YouTube clears its resource timings, so the player's request is also taken
  // from an observer and from the Funlingo extension's page script, which keeps
  // the URL of every caption request the player made.
  const observed = [];
  try {
    new PerformanceObserver((list) => list.getEntries().forEach((entry) => observed.push(entry.name)))
      .observe({ type: 'resource', buffered: true });
  } catch (_) { }
  const playerRequest = () => [
    ...performance.getEntriesByType('resource').map((entry) => entry.name),
    ...observed,
    ...Object.values(window.__funlingo_passive_cache || {}).map((entry) => entry?.url || ''),
  ]
    .filter((url) => url.includes('/api/timedtext') && url.includes('pot='))
    .find((url) => new URL(url, location.origin).searchParams.get('v') === videoId);
  if (!playerRequest()) {
    player.loadModule?.('captions');
    player.setOption?.('captions', 'track', { languageCode: ROOT });
    for (let waited = 0; !playerRequest() && waited < 20000; waited += 250) await sleep(250);
  }
  const tokenUrl = playerRequest();
  if (!tokenUrl) throw new Error('The player made no caption request; turn captions on and run again');
  const token = new URL(tokenUrl).searchParams;

  const download = async (baseUrl, tlang = null) => {
    const url = new URL(baseUrl, location.origin);
    url.searchParams.set('fmt', 'json3');
    if (tlang) url.searchParams.set('tlang', tlang);
    TOKEN_PARAMS.forEach((name) => { if (token.has(name)) url.searchParams.set(name, token.get(name)); });
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const response = await fetch(url, { credentials: 'include' });
      if (response.status === 429) { await sleep(5000 * (attempt + 1)); continue; }
      const text = await response.text();
      const json3 = text.trim() ? JSON.parse(text) : null;
      if (json3?.events?.some((event) => event.segs?.some((seg) => (seg.utf8 || '').trim()))) return compactJson3(json3);
      return null;
    }
    return null;
  };

  const out = { videoId, generatedAt: new Date().toISOString(), rootLanguage: ROOT, tracks: {}, translations: {}, failures: [] };
  const authored = tracks.filter((track) => String(track.vssId || '').startsWith('.'));
  for (const track of authored) {
    const json3 = await download(track.baseUrl);
    if (json3) out.tracks[track.languageCode] = { vssId: track.vssId, json3 };
    else out.failures.push(`track ${track.languageCode}`);
    await sleep(DELAY_MS);
  }
  const root = authored.find((track) => track.languageCode === ROOT);
  if (!root) throw new Error(`No ${ROOT} track to translate from`);
  for (const [languageCode, youtubeCode] of Object.entries(TRANSLATE)) {
    const json3 = await download(root.baseUrl, youtubeCode);
    if (json3) out.translations[languageCode] = { kind: 'translation', fromTrack: `${root.vssId}>${youtubeCode}`, json3 };
    else out.failures.push(`translation ${languageCode}`);
    await sleep(DELAY_MS);
  }
  for (const [languageCode, trackCode] of Object.entries(COPY)) {
    const source = out.tracks[trackCode];
    if (source) out.translations[languageCode] = { kind: 'authored', fromTrack: source.vssId, json3: source.json3 };
    else out.failures.push(`copy ${languageCode}`);
  }

  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([JSON.stringify(out)], { type: 'application/json' }));
  link.download = `${videoId}-captions.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.__storedCaptionsSummary = {
    tracks: Object.keys(out.tracks).length,
    translations: Object.keys(out.translations).length,
    failures: out.failures,
  };
  console.log('[stored-captions]', window.__storedCaptionsSummary);
})();
