// Collects every caption file the Funlingo extension serves from
// getfunlingo.com/captions/<videoId>/ for a YouTube video (see split.mjs).
//
// Run it in the DevTools console of https://www.youtube.com/watch?v=<videoId>.
// YouTube answers caption downloads only with its player's proof-of-origin
// token, so this reuses the token of the player's own caption request; it turns
// captions on to get one. It saves <videoId>-captions.json to Downloads, then:
//   node scripts/stored-captions/split.mjs <path to that file>
//
// TRANSLATE: Funlingo languages the video has no track in, translated by
// YouTube from the English track. COPY: Funlingo languages whose code the
// extension does not match to the video's track (he/iw, nb/no, mo/ro); their
// file is that human track. Both lists are for MMmOLN5zBLY's 40 tracks
// (2026-12-07); recompute them with the extension's languageCodesMatch for
// another video.
(async () => {
  const TRANSLATE = ['af', 'am', 'az', 'be', 'bn', 'br', 'bs', 'co', 'cy', 'da', 'eo', 'et', 'eu', 'fi', 'fil', 'fo', 'fy', 'ga', 'gd', 'gn', 'gu', 'ha', 'haw', 'hi', 'is', 'ka', 'kk', 'km', 'kn', 'ky', 'la', 'ln', 'lo', 'lt', 'lv', 'mk', 'ml', 'mn', 'mr', 'mt', 'ne', 'oc', 'om', 'or', 'pa', 'ps', 'qu', 'sd', 'si', 'sk', 'sl', 'sn', 'so', 'sq', 'st', 'su', 'sw', 'ta', 'te', 'tg', 'ti', 'tk', 'to', 'tt', 'ug', 'ur', 'xh', 'yi', 'yo', 'zu'];
  const COPY = { he: 'iw', nb: 'no', mo: 'ro' };
  const ROOT = 'en';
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

  const playerRequest = () => performance.getEntriesByType('resource')
    .map((entry) => entry.name)
    .filter((url) => url.includes('/api/timedtext') && url.includes('pot='))
    .find((url) => new URL(url).searchParams.get('v') === videoId);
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
    await sleep(300);
  }
  const root = authored.find((track) => track.languageCode === ROOT);
  if (!root) throw new Error(`No ${ROOT} track to translate from`);
  for (const languageCode of TRANSLATE) {
    const json3 = await download(root.baseUrl, languageCode);
    if (json3) out.translations[languageCode] = { kind: 'translation', fromTrack: `${root.vssId}>${languageCode}`, json3 };
    else out.failures.push(`translation ${languageCode}`);
    await sleep(300);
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
