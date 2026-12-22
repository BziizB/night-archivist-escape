const CLUE_BOOKS = [
  { title: 'Three Moons', spine: 'THREE MOONS', digit: '3', x: 738, fill: '#a64e3f' },
  { title: 'One Lantern', spine: 'ONE LANTERN', digit: '1', x: 790, fill: '#b98a3e' },
  { title: 'Four Bells', spine: 'FOUR BELLS', digit: '4', x: 842, fill: '#4f7a6e' },
  { title: 'Two Keys', spine: 'TWO KEYS', digit: '2', x: 894, fill: '#6a5575' }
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
  const badge = (y, label, open, icon) => `<g class="lock-badge ${open ? 'unlocked' : ''}" transform="translate(390 ${y})"><rect width="130" height="27" rx="5"/>${icon}<text x="66" y="18">${label}</text><text class="badge-mark" x="116" y="19">${open ? '✓' : '●'}</text></g>`;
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
  const dials = state.moonDial.map((phase, i) => moonDisc(398 + i * 40, 488, 16, phase)).join('');
  root.innerHTML = `<div class="scene-wrap">
  <svg class="room-scene" viewBox="0 0 1000 620" preserveAspectRatio="xMidYMid meet" role="img" aria-label="A lamplit archive room at night">
    <defs>
      <linearGradient id="wall" x2="0" y2="1"><stop stop-color="#14363d"/><stop offset="1" stop-color="#0b2029"/></linearGradient>
      <linearGradient id="floor" x2="0" y2="1"><stop stop-color="#422e2c"/><stop offset="1" stop-color="#211b24"/></linearGradient>
      <radialGradient id="glow"><stop stop-color="#ffe39a" stop-opacity=".8"/><stop offset="1" stop-color="#f9b851" stop-opacity="0"/></radialGradient>
      <linearGradient id="night" x2="0" y2="1"><stop stop-color="#263d75"/><stop offset="1" stop-color="#111a3a"/></linearGradient>
      <linearGradient id="brassPlate" x2="0" y2="1"><stop stop-color="#e6c777"/><stop offset="1" stop-color="#a87f3e"/></linearGradient>
      <filter id="soft"><feGaussianBlur stdDeviation="15"/></filter>
    </defs>
    <rect width="1000" height="480" fill="url(#wall)"/><path d="M0 480H1000V620H0Z" fill="url(#floor)"/>
    <path d="M0 480L500 405 1000 480" fill="none" stroke="#8d6851" stroke-width="3" opacity=".55"/><path d="M80 620L420 480M330 620L495 480M700 620L530 480M930 620L585 480" stroke="#734e46" opacity=".28" stroke-width="2"/>
    <!-- tall night window -->
    <rect x="55" y="90" width="190" height="250" rx="8" fill="#8f7453"/><rect x="66" y="101" width="168" height="228" fill="url(#night)"/><circle cx="198" cy="141" r="14" fill="#f3e4be"/><circle cx="203" cy="136" r="14" fill="#263d75"/><path d="M70 274Q105 207 140 274Q173 187 230 277V329H70Z" fill="#10192c"/><path d="M150 102V328M67 216H233" stroke="#bd9563" stroke-width="7"/>
    <!-- painting with brass time plaque -->
    <rect x="280" y="74" width="170" height="156" rx="4" fill="#b88b4c" stroke="#e2bc75" stroke-width="7"/><rect x="292" y="86" width="146" height="132" fill="#213842"/>
    <path d="M296 196L348 140 378 172 410 124 434 198Z" fill="#344c48"/><circle cx="326" cy="114" r="15" fill="#e7d9b5"/>
    <path d="M372 186V140H396V186M366 140L384 126 402 140" fill="none" stroke="#c99a61" stroke-width="4"/>
    <circle cx="384" cy="156" r="14" fill="#f1dfb8" stroke="#e7c27d" stroke-width="2.4"/>
    <path d="M384 156v-8M384 156l6 3.5" stroke="#342c2b" stroke-width="2.2" stroke-linecap="round" transform="rotate(353.5 384 156)"/>
    <path d="M384 156v-11" stroke="#785236" stroke-width="1.8" stroke-linecap="round" transform="rotate(282 384 156)"/>
    <rect x="334" y="190" width="100" height="26" rx="3" fill="url(#brassPlate)" stroke="#7c5c26" stroke-width="1.6"/>
    <text x="384" y="209" text-anchor="middle" fill="#2c1f14" font-family="Georgia,serif" font-weight="bold" font-size="20" letter-spacing="1.5">11:47</text>
    <!-- bookshelf with readable clue spines -->
    <rect x="768" y="54" width="138" height="23" rx="3" fill="url(#brassPlate)" stroke="#7c5c26" stroke-width="1.4"/>
    <text x="837" y="70" text-anchor="middle" fill="#2c1f14" font-family="Arial" font-weight="bold" font-size="12.5" letter-spacing="1.6">THE MOON INDEX</text>
    <rect x="720" y="85" width="235" height="350" rx="5" fill="#533a31" stroke="#ae8151" stroke-width="6"/>
    <path d="M729 184H946M729 284H946M729 386H946" stroke="#d0a56b" stroke-width="10"/>
    <g><rect x="742" y="112" width="25" height="67" fill="#8a5a44"/><rect x="773" y="101" width="29" height="78" fill="#7d6a4a"/><rect x="809" y="117" width="24" height="62" fill="#547c75"/><rect x="840" y="105" width="34" height="74" fill="#765278"/><rect x="881" y="115" width="27" height="64" fill="#a05a44"/><rect x="915" y="102" width="20" height="77" fill="#55717c"/></g>
    ${clueBooksSvg(state)}
    <g><rect x="742" y="312" width="27" height="66" fill="#b85942"/><rect x="777" y="301" width="38" height="77" fill="#6e8a7d"/><rect x="824" y="315" width="28" height="63" fill="#d3aa69"/><rect x="862" y="304" width="30" height="74" fill="#526c88"/><rect x="900" y="315" width="30" height="63" fill="#87566d"/></g>
    <!-- grandfather clock -->
    <rect x="582" y="100" width="132" height="300" rx="48" fill="#684633" stroke="#bb8c50" stroke-width="6"/><path d="M598 140Q648 92 698 140" fill="#80603f"/>
    <circle cx="648" cy="198" r="52" fill="#f1dfb8" stroke="#d2ae70" stroke-width="6"/>
    <g stroke="#8a6d42" stroke-width="2" stroke-linecap="round">${clockTicks}</g>
    <path d="M648 198v-30" stroke="#342c2b" stroke-width="4.5" stroke-linecap="round" transform="rotate(${hourAngle} 648 198)"/>
    <path d="M648 198v-42" stroke="#785236" stroke-width="3" stroke-linecap="round" transform="rotate(${minuteAngle} 648 198)"/>
    <circle cx="648" cy="198" r="4.5" fill="#533a31"/>
    <text x="648" y="166" text-anchor="middle" font-size="11" fill="#614b39">XII</text><text x="686" y="202" text-anchor="middle" font-size="11" fill="#614b39">III</text><text x="648" y="238" text-anchor="middle" font-size="11" fill="#614b39">VI</text><text x="610" y="202" text-anchor="middle" font-size="11" fill="#614b39">IX</text>
    <rect x="614" y="266" width="68" height="84" rx="5" fill="#392b29" stroke="#b98a4c" stroke-width="4"/><ellipse cx="648" cy="312" rx="17" ry="23" fill="#d4b078" stroke="#b58a53" stroke-width="2"/><path d="M648 289V335" stroke="#4a3830" stroke-width="3"/>
    <rect x="612" y="358" width="72" height="28" rx="3" fill="#272223" stroke="#d7b16e" stroke-width="3"/><path d="M640 372h16" stroke="#e8cc91" stroke-width="3" stroke-linecap="round"/>
    ${state.drawerOpen ? `<path d="M602 388L694 388 710 420 586 420Z" fill="#96683f" stroke="#dab773" stroke-width="4"/>${keyGlyph(632, 404, '#f0c96a', 1.05)}<rect x="664" y="395" width="22" height="15" rx="2" fill="#efe0b8" stroke="#a87f3e" transform="rotate(-6 675 402)"/>` : ''}
    <!-- desk and warm lamp -->
    <ellipse cx="780" cy="512" rx="200" ry="76" fill="url(#glow)" filter="url(#soft)"/>
    <path d="M602 472H948L928 506H622Z" fill="#78533e" stroke="#bd8c53" stroke-width="5"/><path d="M640 504V598M906 504V598" stroke="#684632" stroke-width="16"/>
    <path d="M752 472L764 430H812L824 472Z" fill="#d1a95c"/><path d="M763 430L788 400 813 430Z" fill="#e6c777"/><path d="M788 399V382" stroke="#8d6a47" stroke-width="6"/><ellipse cx="788" cy="426" rx="80" ry="74" fill="url(#glow)" opacity=".42"/>
    <rect x="852" y="450" width="68" height="15" rx="3" fill="#7a4a3a" stroke="#c9a45c" transform="rotate(-4 852 450)"/><rect x="858" y="453" width="56" height="3" fill="#e6d3a6" transform="rotate(-4 852 450)"/>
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
    <!-- three-lock door -->
    <rect x="368" y="238" width="174" height="374" rx="8" fill="#513a35" stroke="#b68a58" stroke-width="8"/>
    <rect x="384" y="254" width="142" height="342" rx="5" fill="#61463b" stroke="#7c5943" stroke-width="4"/>
    ${renderLockBadges(state)}
    ${keyholeSvg(430, 400, state.keysUsed.brass, '#e0b45e', 'KEY 1', 'BRASS')}
    ${keyholeSvg(492, 400, state.keysUsed.iron, '#b9c6cf', 'KEY 2', 'IRON')}
    <text x="458" y="466" text-anchor="middle" fill="#e8d5a8" font-family="Arial" font-size="10" letter-spacing="2.4">MOON DIALS</text>
    ${dials}
    <circle cx="518" cy="548" r="8" fill="#d4b06e"/><path d="M518 548h-18" stroke="#d4b06e" stroke-width="5" stroke-linecap="round"/>
    ${state.doorOpen ? '<ellipse cx="548" cy="430" rx="70" ry="200" fill="url(#glow)" opacity=".55"/><rect x="532" y="248" width="13" height="356" fill="#fff3c4" opacity=".97"/><path d="M545 604L690 620H545Z" fill="#ffe9a8" opacity=".4"/><path d="M545 380L660 430L545 470Z" fill="#ffe9a8" opacity=".18"/>' : '<path d="M540 250V604" stroke="#ad8050" stroke-width="2" opacity=".8"/>'}
  </svg>
  <button id="hotspot-painting" data-action="painting" class="hotspot" style="left:27.5%;top:11%;width:18%;height:27%" aria-label="Inspect the painting"></button>
  <button id="hotspot-clock" data-action="clock" class="hotspot" style="left:57.5%;top:15%;width:14.5%;height:54%" aria-label="Inspect the grandfather clock"></button>
  <button id="hotspot-safe" data-action="safe" class="hotspot" style="left:5%;top:61%;width:22%;height:25%" aria-label="Inspect the safe"></button>
  <button id="hotspot-books" data-action="books" class="hotspot" style="left:71.5%;top:13%;width:24.5%;height:58%" aria-label="Inspect the bookshelf"></button>
  <button id="hotspot-desk" data-action="desk" class="hotspot" style="left:59%;top:71%;width:37%;height:27%" aria-label="Inspect the desk"></button>
  <button id="hotspot-door" data-action="door" class="hotspot" style="left:36.5%;top:37.5%;width:18%;height:60%" aria-label="Inspect the door"></button>
  </div>`;
}
