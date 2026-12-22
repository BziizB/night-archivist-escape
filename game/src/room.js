// Owns the hand-drawn SVG archive scene and its interactive room hotspots.
const CLUE_BOOKS = [
  { title: 'Three Moons', spine: 'THREE MOONS', digit: '3', x: 738, fill: '#b83e55' },
  { title: 'One Lantern', spine: 'ONE LANTERN', digit: '1', x: 790, fill: '#c79826' },
  { title: 'Four Bells', spine: 'FOUR BELLS', digit: '4', x: 842, fill: '#167d74' },
  { title: 'Two Keys', spine: 'TWO KEYS', digit: '2', x: 894, fill: '#794a9e' }
];

function moonDisc(cx, cy, r, phase) {
  const ring = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#1b2a38" stroke="#c9a45c" stroke-width="2.5"/>`;
  if (phase === 'full') return `${ring}<circle cx="${cx}" cy="${cy}" r="${r - 3}" fill="#f3e4be"/>`;
  if (phase === 'half') return `${ring}<path d="M${cx} ${cy - r + 3}A${r - 3} ${r - 3} 0 0 1 ${cx} ${cy + r - 3}Z" fill="#e9d9ae"/>`;
  if (phase === 'crescent') return `${ring}<circle cx="${cx}" cy="${cy}" r="${r - 3}" fill="#e9d9ae"/><circle cx="${cx + r * 0.45}" cy="${cy - r * 0.12}" r="${r - 5}" fill="#1b2a38"/>`;
  return `${ring}<circle cx="${cx}" cy="${cy}" r="${r - 4}" fill="#131c26" stroke="#5a6a72" stroke-width="1.5"/>`;
}

function keyGlyph(cx, cy, color, scale = 1) {
  return `<g transform="translate(${cx} ${cy}) scale(${scale})" stroke="${color}" stroke-width="3" fill="none" stroke-linecap="round"><circle cx="-14" cy="0" r="6" fill="${color}" fill-opacity=".25"/><path d="M-8 0H16M10 0v6M16 0v7"/></g>`;
}

export function renderLockBadges(state) {
  const badge = (y, label, open, icon) => `<g class="lock-badge ${open ? 'unlocked' : ''}" transform="translate(390 ${y})"><rect width="130" height="27" rx="5"/>${icon}<text x="66" y="18">${label}</text><text class="badge-mark" x="116" y="19">${open ? '✓' : '🔒'}</text></g>`;
  const clockIcon = '<circle cx="15" cy="13.5" r="7.5" fill="none" stroke="#e7c27d" stroke-width="1.8"/><path d="M15 13.5V8.5M15 13.5l3.5 2" stroke="#e7c27d" stroke-width="1.8" stroke-linecap="round"/>';
  const dialIcon = '<circle cx="15" cy="13.5" r="7.5" fill="none" stroke="#e7c27d" stroke-width="1.8"/><path d="M15 6.5v2.4M15 18.1v2.4M8 13.5h2.4M19.6 13.5H22" stroke="#e7c27d" stroke-width="1.6"/>';
  const moonIcon = '<path d="M19 6.5A7.5 7.5 0 1 0 19 20.5A6 6 0 1 1 19 6.5Z" fill="#e7c27d"/>';
  return badge(254, 'LOCK 1 · CLOCK', state.lock1, clockIcon)
    + badge(287, 'LOCK 2 · SAFE', state.lock2, dialIcon)
    + badge(320, 'LOCK 3 · DOOR', state.lock3, moonIcon);
}

function clueBooksSvg(state) {
  return CLUE_BOOKS.map((b, i) => {
    const cx = b.x + 23;
    const read = state.readBooks.includes(b.title);
    return `<g>
      <rect x="${b.x}" y="202" width="46" height="80" rx="3" fill="${b.fill}" stroke="#e2bc75" stroke-width="${read ? 3 : 1.6}"/>
      <rect x="${b.x + 5}" y="208" width="36" height="68" fill="none" stroke="#f3ddb0" stroke-opacity=".45" stroke-width="1"/>
      <text transform="translate(${cx} 242) rotate(-90)" text-anchor="middle" textLength="66" lengthAdjust="spacingAndGlyphs" fill="#f7e7bd" font-family="Georgia,serif" font-weight="bold" font-size="12.5" letter-spacing=".5">${b.spine}</text>
      <circle cx="${cx}" cy="193" r="9" fill="${read ? '#3f6b4f' : '#26353a'}" stroke="#e2bc75" stroke-width="1.6"/>
      <text x="${cx}" y="197" text-anchor="middle" fill="#f7e7bd" font-family="Arial" font-weight="bold" font-size="10">${read ? b.digit : i + 1}</text>
    </g>`;
  }).join('');
}

function keyholeSvg(cx, cy, turned, color, label, sub) {
  return `<g>
    <circle cx="${cx}" cy="${cy}" r="17" fill="${turned ? '#3f6b4f' : '#2c2119'}" stroke="${color}" stroke-width="3.5"/>
    <circle cx="${cx}" cy="${cy - 3}" r="5" fill="${turned ? '#f3e4be' : '#0e0a08'}"/>
    <path d="M${cx - 3.4} ${cy + 1}h6.8l-1.6 9h-3.6Z" fill="${turned ? '#f3e4be' : '#0e0a08'}"/>
    ${turned ? keyGlyph(cx, cy - 26, color, 0.85) + `<text x="${cx + 13}" y="${cy + 15}" fill="#bfe0a0" font-size="13" font-weight="bold">✓</text>` : ''}
    <text x="${cx}" y="${cy + 33}" text-anchor="middle" fill="#e8d5a8" font-family="Arial" font-weight="bold" font-size="9.5" letter-spacing="1">${label}</text>
    <text x="${cx}" y="${cy + 45}" text-anchor="middle" fill="#cbbd97" font-family="Arial" font-size="8" letter-spacing="1.6">${sub}</text>
  </g>`;
}

export function renderRoom(state, root) {
  const hourAngle = state.clock.hour * 30 + state.clock.minute / 2;
  const minuteAngle = state.clock.minute * 6;
  const clockTicks = Array.from({ length: 12 }, (_, i) => `<path d="M648 152v6" transform="rotate(${i * 30} 648 198)"/>`).join('');
  const safeTicks = Array.from({ length: 12 }, (_, i) => `<path d="M128 416v7" transform="rotate(${i * 30} 128 452)"/>`).join('');
  const keypadCells = Array.from({ length: 9 }, (_, i) => {
    const x = 196 + (i % 3) * 20, y = 418 + Math.floor(i / 3) * 20;
    return `<rect x="${x}" y="${y}" width="16" height="16" rx="2.5" fill="#22333b" stroke="#779092" stroke-width="1.2"/><text x="${x + 8}" y="${y + 12}" text-anchor="middle" fill="#d9c38e" font-family="Arial" font-size="9.5">${i + 1}</text>`;
  }).join('');
  const dials = state.moonDial.map((phase, i) => moonDisc(398 + i * 40, 488, 18, phase)).join('');
  root.innerHTML = `<div class="scene-wrap">
  <svg class="room-scene" viewBox="0 0 1000 620" preserveAspectRatio="none" role="img" aria-label="A lamplit archive room at night">
    <defs>
      <linearGradient id="wall" x2="0" y2="1"><stop stop-color="#28636a"/><stop offset="1" stop-color="#19434b"/></linearGradient>
      <linearGradient id="floor" x2="0" y2="1"><stop stop-color="#82513c"/><stop offset="1" stop-color="#513329"/></linearGradient>
      <radialGradient id="glow"><stop stop-color="#ffe39a" stop-opacity=".8"/><stop offset="1" stop-color="#f9b851" stop-opacity="0"/></radialGradient>
      <linearGradient id="night" x2="0" y2="1"><stop stop-color="#263d75"/><stop offset="1" stop-color="#111a3a"/></linearGradient>
      <linearGradient id="brassPlate" x2="0" y2="1"><stop stop-color="#e6c777"/><stop offset="1" stop-color="#a87f3e"/></linearGradient>
      <linearGradient id="sidewall" x2="0" y2="1"><stop stop-color="#3c6969"/><stop offset="1" stop-color="#285153"/></linearGradient>
    <pattern id="wallpaper" width="34" height="34" patternUnits="userSpaceOnUse"><path d="M17 4l3 8 8 5-8 4-3 9-3-9-8-4 8-5z" fill="none" stroke="#c3a66a" stroke-opacity=".08"/></pattern>
    <linearGradient id="moonbeam" x2="1" y2="0"><stop stop-color="#8cb7ef" stop-opacity=".5"/><stop offset="1" stop-color="#b1dafa" stop-opacity=".12"/></linearGradient>
      <radialGradient id="vignette"><stop offset="65%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#05080d" stop-opacity=".08"/></radialGradient>
      <filter id="soft"><feGaussianBlur stdDeviation="15"/></filter>
    </defs>
    <path d="M0 0H1000V620H0Z" fill="#274a4c"/>
    <path d="M0 0L182 72V480L0 540Z" fill="url(#sidewall)" stroke="#b58a55" stroke-width="5"/>
    <path d="M1000 0L818 72V480L1000 540Z" fill="url(#sidewall)" stroke="#b58a55" stroke-width="5"/>
    <path d="M182 72H818V480H182Z" fill="url(#wall)"/><path d="M182 72H818V480H182Z" fill="url(#wallpaper)"/>
    <path d="M0 480L182 420H818L1000 480V620H0Z" fill="url(#floor)"/>
    <path d="M0 480L182 420M1000 480L818 420" stroke="#c29a64" stroke-width="11"/>
    <path d="M0 512L182 448H818L1000 512M0 538L182 474H818L1000 538" fill="none" stroke="#b78e5b" stroke-width="7" opacity=".65"/>
    <path d="M25 552L440 420M130 620L472 420M275 620L490 420M430 620L508 420M590 620L530 420M760 620L550 420M930 620L576 420" stroke="#8b5d48" opacity=".45" stroke-width="3"/>
    <path d="M182 72L215 95H785L818 72M0 24L182 72M1000 24L818 72" fill="none" stroke="#d0a86c" stroke-width="10" opacity=".82"/>
    <path d="M0 0L182 72M1000 0L818 72" stroke="#102027" stroke-width="20" opacity=".5"/>
    <!-- blue moon shaft, wallpaper rails, sconce, certificates and archive clutter -->
    <path d="M65 330L280 430L456 620H132Z" fill="url(#moonbeam)" opacity=".95" class="moon-shaft"/>
    <path d="M12 110L166 160M12 183L166 223M12 255L166 285M12 327L166 347M12 399L166 410" stroke="#bb9563" stroke-width="4" opacity=".45"/>
    <g class="sconce"><path d="M477 120v34m-16 0h32l-6-24h-20z" fill="#b48850" stroke="#e4c47c" stroke-width="2"/><path d="M477 127q-8 10 0 18q8-8 0-18" fill="#ffe1a0"/><ellipse cx="477" cy="140" rx="39" ry="33" fill="url(#glow)" opacity=".38"/></g>
    <g transform="translate(273 238) rotate(-3)"><rect width="72" height="94" fill="#795038" stroke="#e5c276" stroke-width="4"/><rect x="7" y="7" width="58" height="80" fill="#f0dfb4"/><path d="M14 20h44M14 29h36M14 38h42M14 47h30" stroke="#71604a" stroke-width="2"/><text x="36" y="74" text-anchor="middle" fill="#5b4835" font-size="8">CERTIFICATE</text></g><g transform="translate(284 260) rotate(3) scale(.85)"><rect width="72" height="94" fill="#795038" stroke="#e5c276" stroke-width="4"/><rect x="7" y="7" width="58" height="80" fill="#f0dfb4"/><path d="M14 20h44M14 29h36M14 38h42M14 47h30" stroke="#71604a" stroke-width="2"/><text x="36" y="74" text-anchor="middle" fill="#5b4835" font-size="8">CERTIFICATE</text></g>
    <g transform="translate(267 350) scale(.57 1)"><path d="M0 0h150v126H0z" fill="#805333" stroke="#ddb66b" stroke-width="4"/><path d="M8 8h142v110H8z" fill="#70462f"/><g fill="#b98752" stroke="#e0bd79" stroke-width="2"><path d="M14 16h38v26H14zm48 0h38v26H62zm48 0h32v26h-32zM14 49h38v26H14zm48 0h38v26H62zm48 0h32v26h-32zM14 82h38v26H14zm48 0h38v26H62zm48 0h32v26h-32z"/></g><g fill="#453327" font-size="6"><text x="18" y="27">A-014</text><text x="66" y="27">B-021</text><text x="112" y="27">C-008</text><text x="18" y="60">D-032</text><text x="66" y="60">E-011</text><text x="112" y="60">F-019</text><text x="18" y="93">G-006</text><text x="66" y="93">H-027</text><text x="112" y="93">I-004</text></g></g>
    <!-- tall night window -->
    <rect x="55" y="90" width="190" height="250" rx="8" fill="#8f7453"/><rect x="66" y="101" width="168" height="228" fill="url(#night)"/><circle cx="198" cy="141" r="14" fill="#f3e4be"/><circle cx="203" cy="136" r="14" fill="#263d75"/><path d="M70 274Q105 207 140 274Q173 187 230 277V329H70Z" fill="#10192c"/><path d="M150 102V328M67 216H233" stroke="#bd9563" stroke-width="7"/>
    <path d="M68 220L229 325L482 606H213Z" fill="url(#moonbeam)" pointer-events="none"/>
    <!-- painting with brass time plaque -->
    <g transform="translate(39 0) scale(.7 .92)">
    <rect x="280" y="74" width="170" height="156" rx="4" fill="#b88b4c" stroke="#e2bc75" stroke-width="7"/><rect x="292" y="86" width="146" height="132" fill="#213842"/>
    <path d="M296 196L348 140 378 172 410 124 434 198Z" fill="#344c48"/><circle cx="326" cy="114" r="15" fill="#e7d9b5"/>
    <path d="M372 186V140H396V186M366 140L384 126 402 140" fill="none" stroke="#c99a61" stroke-width="4"/>
    <circle cx="384" cy="156" r="14" fill="#f1dfb8" stroke="#e7c27d" stroke-width="2.4"/>
    <path d="M384 156v-8M384 156l6 3.5" stroke="#342c2b" stroke-width="2.2" stroke-linecap="round" transform="rotate(353.5 384 156)"/>
    <path d="M384 156v-11" stroke="#785236" stroke-width="1.8" stroke-linecap="round" transform="rotate(282 384 156)"/>
    <rect x="334" y="190" width="100" height="26" rx="3" fill="url(#brassPlate)" stroke="#7c5c26" stroke-width="1.6"/>
    <text x="384" y="209" text-anchor="middle" fill="#2c1f14" font-family="Georgia,serif" font-weight="bold" font-size="20" letter-spacing="1.5">11:47</text>
    </g>
    <!-- bookshelf with readable clue spines -->
    <rect x="768" y="54" width="138" height="23" rx="3" fill="url(#brassPlate)" stroke="#7c5c26" stroke-width="1.4"/>
    <text x="837" y="70" text-anchor="middle" fill="#2c1f14" font-family="Arial" font-weight="bold" font-size="12.5" letter-spacing="1.6">THE MOON INDEX</text>
    <rect x="720" y="85" width="235" height="350" rx="5" fill="#533a31" stroke="#ae8151" stroke-width="6"/>
    <path d="M729 184H946M729 284H946M729 386H946" stroke="#d0a56b" stroke-width="10"/>
    <g><rect x="742" y="112" width="25" height="67" fill="#b83e55"/><rect x="773" y="101" width="29" height="78" fill="#bd8b28"/><rect x="809" y="117" width="24" height="62" fill="#20867d"/><rect x="840" y="105" width="34" height="74" fill="#874b9f"/><rect x="881" y="115" width="27" height="64" fill="#ba4b34"/><rect x="915" y="102" width="20" height="77" fill="#356faa"/></g>
    ${clueBooksSvg(state)}
    <g stroke-linecap="round"><path d="M947 118L902 445M979 118L939 445" stroke="#5d3728" stroke-width="12"/><path d="M947 118L902 445M979 118L939 445" stroke="#e1ac69" stroke-width="6"/><path d="M942 154h32m-39 48h33m-40 48h33m-40 48h34m-41 48h34m-41 48h34" stroke="#f1cc8b" stroke-width="7"/><path d="M916 101H987" stroke="#e9c77c" stroke-width="5"/><circle cx="902" cy="449" r="10" fill="#283c40" stroke="#e1bc72" stroke-width="3"/><circle cx="939" cy="449" r="10" fill="#283c40" stroke="#e1bc72" stroke-width="3"/></g>
    <g><rect x="742" y="312" width="27" height="66" fill="#bc394e"/><rect x="777" y="301" width="38" height="77" fill="#218775"/><rect x="824" y="315" width="28" height="63" fill="#d3aa69"/><rect x="862" y="304" width="30" height="74" fill="#325cb0"/><rect x="900" y="315" width="30" height="63" fill="#9e4583"/></g>
    <!-- grandfather clock -->
    <rect x="582" y="100" width="132" height="300" rx="48" fill="#684633" stroke="#bb8c50" stroke-width="6"/><path d="M598 140Q648 92 698 140" fill="#80603f"/>
    <circle cx="648" cy="198" r="52" fill="#f1dfb8" stroke="#d2ae70" stroke-width="6"/>
    <g stroke="#8a6d42" stroke-width="2" stroke-linecap="round">${clockTicks}</g>
    <path d="M648 198v-30" stroke="#342c2b" stroke-width="4.5" stroke-linecap="round" transform="rotate(${hourAngle} 648 198)"/>
    <path d="M648 198v-42" stroke="#785236" stroke-width="3" stroke-linecap="round" transform="rotate(${minuteAngle} 648 198)"/>
    <circle cx="648" cy="198" r="4.5" fill="#533a31"/>
    <text x="648" y="166" text-anchor="middle" font-size="11" fill="#614b39">XII</text><text x="686" y="202" text-anchor="middle" font-size="11" fill="#614b39">III</text><text x="648" y="238" text-anchor="middle" font-size="11" fill="#614b39">VI</text><text x="610" y="202" text-anchor="middle" font-size="11" fill="#614b39">IX</text>
    <rect x="614" y="266" width="68" height="84" rx="5" fill="#392b29" stroke="#b98a4c" stroke-width="4"/><g class="pendulum"><path d="M648 272V335" stroke="#d4b078" stroke-width="2"/><ellipse cx="648" cy="312" rx="17" ry="23" fill="#d4b078" stroke="#b58a53" stroke-width="2"/><path d="M648 289V335" stroke="#4a3830" stroke-width="3"/></g>
    <rect x="612" y="358" width="72" height="28" rx="3" fill="#272223" stroke="#d7b16e" stroke-width="3"/><path d="M640 372h16" stroke="#e8cc91" stroke-width="3" stroke-linecap="round"/>
    ${state.drawerOpen ? `<path d="M602 388L694 388 710 420 586 420Z" fill="#96683f" stroke="#dab773" stroke-width="4"/>${keyGlyph(632, 404, '#f0c96a', 1.05)}<rect x="664" y="395" width="22" height="15" rx="2" fill="#efe0b8" stroke="#a87f3e" transform="rotate(-6 675 402)"/>` : ''}
    <!-- patterned central rug, tea, quill, catalog cards and resting archive cat -->
    <path d="M295 506Q500 470 702 506L760 590Q500 555 240 590Z" fill="#8e263f" stroke="#c8a05e" stroke-width="5"/><path d="M310 515Q500 486 687 515L730 578Q500 547 270 578Z" fill="none" stroke="#dfbd78" stroke-width="2" stroke-dasharray="4 5"/><path d="M500 503l12 18 21 4-15 14 3 22-21-10-20 10 4-22-16-14 22-4z" fill="#dcac58" opacity=".5"/>
    <g transform="translate(306 531)"><ellipse cx="38" cy="24" rx="43" ry="25" fill="#253b42" stroke="#c49664" stroke-width="2.5"/><path d="M65 10q28 37-19 34q-30-3-26-22" fill="none" stroke="#b98355" stroke-width="9" class="cat-tail"/><path d="M3 25L1-3 17 6 32 0 36 25Q18 40 3 25Z" fill="#d4a26e" stroke="#674b3b" stroke-width="2"/><path d="M8 20q4 5 8 0m7 0q4 5 8 0" fill="none" stroke="#283438" stroke-width="2"/><path d="M17 27l4 2 4-3M0 26l-10-2m13 7l-10 3" fill="none" stroke="#f3d7a4" stroke-width="1.5"/></g>
    <g transform="translate(554 462)"><path d="M0 15H35M16 15L32-18M31-18q-12 14-4 17" fill="none" stroke="#c7a568" stroke-width="3"/><path d="M-4 16q10-12 20 0v8H-4z" fill="#182b2d" stroke="#a9844e" stroke-width="2"/><circle cx="4" cy="19" r="2" fill="#7ea0a1"/></g>
    <!-- desk and warm lamp -->
    <ellipse cx="655" cy="542" rx="270" ry="78" fill="url(#glow)" opacity=".55"/>
    <ellipse cx="780" cy="512" rx="200" ry="76" fill="url(#glow)" filter="url(#soft)"/>
    <path d="M602 472H948L928 506H622Z" fill="#98603d" stroke="#bd8c53" stroke-width="5"/><path d="M640 504V598M906 504V598" stroke="#684632" stroke-width="16"/>
    <path d="M752 472L764 430H812L824 472Z" fill="#d1a95c"/><path d="M763 430L788 400 813 430Z" fill="#e6c777"/><path d="M788 399V382" stroke="#8d6a47" stroke-width="6"/><ellipse cx="788" cy="426" rx="80" ry="74" fill="url(#glow)" opacity=".42"/>
    <rect x="852" y="450" width="68" height="15" rx="3" fill="#7a4a3a" stroke="#c9a45c" transform="rotate(-4 852 450)"/><rect x="858" y="453" width="56" height="3" fill="#e6d3a6" transform="rotate(-4 852 450)"/>
    <g transform="translate(893 409)"><path d="M-22 57H22M0 57V36" stroke="#f0c875" stroke-width="5"/><ellipse cy="-1" rx="38" ry="42" fill="none" stroke="#e7bc68" stroke-width="4" transform="rotate(18)"/><circle r="31" fill="#397e95" stroke="#f6d38a" stroke-width="3"/><path d="M-23-18l15-8 13 7-5 12-15 4zm24 14l17-10 10 15-9 18-10 7-9-14z" fill="#a5ba75"/><ellipse rx="15" ry="31" fill="none" stroke="#e8d59b" stroke-width="1"/><path d="M-30 0h60" stroke="#e8d59b"/></g>
    <g transform="translate(671 431)"><ellipse cx="15" cy="38" rx="29" ry="5" fill="#eed9ab"/><path d="M0 0h31v25q-15 20-31 0Z" fill="#f5e5bf" stroke="#b9844e" stroke-width="2"/><path d="M31 5q23-2 15 19H31" fill="none" stroke="#f5e5bf" stroke-width="5"/><ellipse cx="15" cy="1" rx="15" ry="4" fill="#674230"/><path d="M10-8q-8-9 0-16m10 16q8-9 0-16" fill="none" stroke="#f6e2b1" stroke-width="2" opacity=".7"/></g>
    <g transform="translate(825 461)"><rect x="-2" y="-49" width="50" height="12" rx="2" fill="#a97822" stroke="#eccb83"/><rect x="-7" y="-37" width="58" height="12" rx="2" fill="#35775e" stroke="#eccb83"/><rect x="-4" y="-13" width="54" height="13" rx="2" fill="#286d81" stroke="#eccb83"/><rect x="0" y="-25" width="49" height="12" rx="2" fill="#a13954" stroke="#eccb83"/><path d="M5-19h38M1-6h42" stroke="#f3deb0" stroke-width="3"/></g>
    <g transform="translate(292 475)"><path d="M-19 0H19L14 47H-13Z" fill="#bc6d42" stroke="#efbe76" stroke-width="3"/><path d="M0 0V-64M0-27q-36-34-34-51Q-2-79 0-27M0-40q33-40 39-23Q34-37 0-40M0-6q-43-14-37-33Q-11-43 0-6M0-15q42-25 42-5Q25-5 0-15" fill="#529b69" stroke="#a3c684" stroke-width="2"/></g>
    <g transform="translate(570 296)" stroke="#edc47d" stroke-width="5" stroke-linecap="round"><path d="M0 0V201M-14 203L0 191 17 203M0 31q-20 0-20-19M0 49q17 0 17-21" fill="none"/><path d="M-21 7q-7-28 9-31q17 0 13 28" fill="#956246" stroke="#e2b56d" stroke-width="2"/><ellipse cx="-10" cy="6" rx="24" ry="6" fill="#b78551" stroke-width="2"/></g>
    <!-- safe with dial + keypad -->
    <rect x="58" y="388" width="204" height="140" rx="9" fill="#47575a" stroke="#a88453" stroke-width="7"/>
    <rect x="74" y="404" width="172" height="108" rx="6" fill="${state.safeOpen ? '#52645f' : '#36484d'}" stroke="#779092" stroke-width="4"/>
    <circle cx="128" cy="452" r="40" fill="#25353b" stroke="#d2b36d" stroke-width="4.5"/>
    <g stroke="#d2b36d" stroke-width="2.4" stroke-linecap="round">${safeTicks}</g>
    <circle cx="128" cy="452" r="19" fill="#121f28"/><circle cx="128" cy="452" r="5" fill="#d9c38e"/>
    ${state.safeOpen ? keyGlyph(128, 452, '#c8d4dc', 1.15) : `<text x="128" y="501" text-anchor="middle" fill="#d9c38e" font-family="Arial" font-size="9" letter-spacing="2">DIAL</text>`}
    ${keypadCells}
    <rect x="196" y="482" width="56" height="13" rx="2.5" fill="#3c5a46" stroke="#779092"/><text x="224" y="492" text-anchor="middle" fill="#dff0d8" font-family="Arial" font-size="7.5" letter-spacing="1">ENTER</text>
    ${state.safeOpen ? '<path d="M246 412L288 424V492L246 504Z" fill="#627a78" stroke="#a88453" stroke-width="4"/>' : ''}
    <text x="160" y="552" text-anchor="middle" class="scene-label">THE IRON SAFE</text>
    <!-- Full-height arched oak door with recessed panels and iron hardware. -->
    <path d="M365 509V177A96 96 0 0 1 557 177V509Z" fill="#c59b6b" stroke="#edcc8b" stroke-width="7"/>
    <path d="M378 504V178A83 83 0 0 1 544 178V504Z" fill="#8f5735" stroke="#553b2c" stroke-width="6"/>
    <path d="M399 122V502M420 105V502M441 98V502M462 97V502M483 101V502M504 111V502M525 132V502" stroke="#b57a49" stroke-width="2"/>
    <path d="M391 173H531V292H391ZM391 306H531V482H391Z" fill="#71462f" stroke="#dda76a" stroke-width="5"/>
    <path d="M398 180H524V285H398ZM398 313H524V475H398Z" fill="none" stroke="#442f27" stroke-width="3"/>
    <g fill="#223036" stroke="#c08c52" stroke-width="1.5"><path d="M375 191h25v14h-25zm0 143h25v14h-25zm0 106h25v14h-25z"/><circle cx="382" cy="198" r="2"/><circle cx="382" cy="341" r="2"/><circle cx="382" cy="447" r="2"/></g>
    <g transform="translate(-30 -85) scale(1.06)">
    ${renderLockBadges(state)}
    ${keyholeSvg(430, 400, state.keysUsed.brass, '#e0b45e', 'KEY 1', 'BRASS')}
    ${keyholeSvg(492, 400, state.keysUsed.iron, '#b9c6cf', 'KEY 2', 'IRON')}
    <text x="458" y="466" text-anchor="middle" fill="#e8d5a8" font-family="Arial" font-size="10" letter-spacing="2.4">MOON DIALS</text>
    ${dials}
    </g>
    <circle cx="513" cy="455" r="7" fill="#f4d184"/><circle cx="513" cy="468" r="13" fill="none" stroke="#263338" stroke-width="7"/><path d="M503 463a12 12 0 0 1 20 0" fill="none" stroke="#e7bb6d" stroke-width="2"/>
    <path d="M380 505H544" stroke="#ffe2a0" stroke-width="4"/><path d="M380 508H544L591 531H351Z" fill="url(#glow)" opacity=".8"/>
    ${state.doorOpen ? '<ellipse cx="548" cy="430" rx="70" ry="200" fill="url(#glow)" opacity=".55"/><rect x="532" y="175" width="13" height="327" fill="#fff3c4" opacity=".97"/><path d="M545 502L690 620H545Z" fill="#ffe9a8" opacity=".4"/><path d="M545 380L660 430L545 470Z" fill="#ffe9a8" opacity=".18"/>' : '<path d="M540 250V502" stroke="#ad8050" stroke-width="2" opacity=".8"/>'}
    <g class="pendant"><path d="M500 0v69" stroke="#8b704c" stroke-width="4"/><path d="M465 70h70l-13 27h-44z" fill="#9a7549" stroke="#d9b778" stroke-width="3"/><ellipse cx="500" cy="101" rx="56" ry="40" fill="url(#glow)" opacity=".3"/></g>
    <rect width="1000" height="620" fill="url(#vignette)" pointer-events="none"/>
  </svg>
  <button id="hotspot-painting" data-action="painting" class="hotspot" style="left:23%;top:10%;width:13%;height:25%" aria-label="Inspect the painting"></button>
  <button id="hotspot-clock" data-action="clock" class="hotspot" style="left:57.5%;top:15%;width:14.5%;height:54%" aria-label="Inspect the grandfather clock"></button>
  <button id="hotspot-safe" data-action="safe" class="hotspot" style="left:5%;top:61%;width:22%;height:25%" aria-label="Inspect the safe"></button>
  <button id="hotspot-books" data-action="books" class="hotspot" style="left:71.5%;top:13%;width:24.5%;height:58%" aria-label="Inspect the bookshelf"></button>
  <button id="hotspot-desk" data-action="desk" class="hotspot" style="left:61%;top:78%;width:12%;height:15%" aria-label="Inspect the desk"></button>
  <button id="hotspot-door" data-action="door" class="hotspot" style="left:36.5%;top:14%;width:19%;height:68%" aria-label="Inspect the door"></button>
  <button id="hotspot-globe" data-action="inspect-globe" class="hotspot flavor-hotspot" style="left:85%;top:58%;width:9%;height:18%" aria-label="Inspect the globe"></button>
  <button id="hotspot-cat" data-action="inspect-cat" class="hotspot flavor-hotspot" style="left:29%;top:84%;width:11%;height:11%" aria-label="Inspect the sleeping cat"></button>
  <button id="hotspot-teacup" data-action="inspect-teacup" class="hotspot flavor-hotspot" style="left:66%;top:65%;width:6%;height:12%" aria-label="Inspect the teacup"></button>
  <button id="hotspot-catalog" data-action="inspect-catalog" class="hotspot flavor-hotspot" style="left:26.5%;top:56%;width:9%;height:21%" aria-label="Inspect the card catalog"></button>
  <button id="hotspot-certificate" data-action="inspect-certificate" class="hotspot flavor-hotspot" style="left:27%;top:38%;width:8%;height:16%" aria-label="Inspect the certificates"></button>
  </div>`;
}
