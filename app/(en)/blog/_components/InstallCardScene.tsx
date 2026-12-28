/**
 * Original illustration behind the install card's sample subtitles: two
 * friends parting on a city street at dusk ("See you tomorrow?"). Drawn as
 * inline SVG so it stays sharp, adds no request and uses no show stills.
 * The lower ~40% is kept plain because the subtitles sit on top of it.
 */
export default function InstallCardScene() {
  return (
    <svg
      className="fnl-installcard-scene"
      viewBox="0 0 320 214"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="fnl-ic-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b1d6e" />
          <stop offset=".42" stopColor="#a32c9c" />
          <stop offset=".72" stopColor="#ff8a7a" />
        </linearGradient>
        <linearGradient id="fnl-ic-shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#12081f" stopOpacity="0" />
          <stop offset="1" stopColor="#12081f" stopOpacity=".8" />
        </linearGradient>
      </defs>
      <rect width="320" height="214" fill="url(#fnl-ic-sky)" />
      <circle cx="160" cy="92" r="34" fill="#ffd9a0" />

      {/* Street, far to near */}
      <path
        d="M0 84h26V66h30v26h22v-14h24v34h116V82h22v12h24V64h28v18h28v132H0z"
        fill="#7a2a86"
      />
      <path d="M0 52h34v32h16v130H0zM320 44h-32v34h-18v136h50z" fill="#43195f" />
      <path
        d="M8 64h7v10H8zM21 64h7v10h-7zM8 84h7v10H8zM32 96h7v10h-7zM298 58h7v10h-7zM298 80h7v10h-7zM281 92h7v10h-7z"
        fill="#ffd66b"
      />

      {/* String lights across the street */}
      <path d="M34 54Q160 34 288 48" fill="none" stroke="#2a1046" strokeWidth="1.5" />
      <g fill="#ffe7a8">
        <circle cx="70" cy="51" r="3" />
        <circle cx="106" cy="47.5" r="3" />
        <circle cx="142" cy="46" r="3" />
        <circle cx="178" cy="45.5" r="3" />
        <circle cx="214" cy="46" r="3" />
        <circle cx="250" cy="48" r="3" />
      </g>

      {/* Left friend: bun, teal jacket */}
      <circle cx="96" cy="53" r="11" fill="#2b1330" />
      <path d="M58 214c0-54 12-78 44-78s46 24 46 78z" fill="#1fa39a" />
      <path d="M93 116h20v22c-5 8-15 8-20 0z" fill="#c98058" />
      <ellipse cx="104" cy="94" rx="24" ry="28" fill="#e09a6e" />
      <path d="M78 98c-6-30 8-42 26-42 17 0 27 11 25 27-14 1-28-4-35-13-2 12-7 20-16 28z" fill="#2b1330" />
      <path d="M107 95v4M121 95v4" stroke="#2b1330" strokeWidth="4" strokeLinecap="round" />
      <path d="M107 108q7 6 13 0" fill="none" stroke="#2b1330" strokeWidth="2.5" strokeLinecap="round" />

      {/* Right friend: short hair, yellow jumper, waving */}
      <path d="M247 160 270 104" stroke="#f5b83d" strokeWidth="19" strokeLinecap="round" />
      <path d="M270 100 273 88" stroke="#8a4f35" strokeWidth="12" strokeLinecap="round" />
      <path
        d="M273 84l-9-13M273 82l-2-17M275 82l5-16M277 85l11-11"
        stroke="#8a4f35"
        strokeWidth="5.5"
        strokeLinecap="round"
      />
      <path d="M172 214c0-54 12-76 44-76s46 22 46 76z" fill="#f5b83d" />
      <path d="M206 116h20v24c-5 7-15 7-20 0z" fill="#73402b" />
      <ellipse cx="215" cy="95" rx="24" ry="28" fill="#8a4f35" />
      <path d="M190 90c-4-24 8-36 26-36s30 13 25 38c-5-4-7-10-8-16-14 3-27 2-37-2-1 7-3 12-6 16z" fill="#1d0d24" />
      <path d="M198 95v4M212 95v4" stroke="#1d0d24" strokeWidth="4" strokeLinecap="round" />
      <path d="M198 107q8 9 15 0z" fill="#fff" stroke="#1d0d24" strokeWidth="2" strokeLinejoin="round" />

      <rect y="110" width="320" height="104" fill="url(#fnl-ic-shade)" />
    </svg>
  );
}
