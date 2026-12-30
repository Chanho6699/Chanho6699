// 프로필용 팩맨 스타일 SVG 생성기
// 실행: node tools/gen_profile_svgs.js  (글꼴: ps.css = Press Start 2P, dh.css = Do Hyeon 일부 글자)
const fs = require('fs')
const path = require('path')
const OUT = path.join(__dirname, '..', 'assets')
fs.mkdirSync(OUT, { recursive: true })
const PS = fs.readFileSync(path.join(__dirname, 'ps.css'), 'utf8')
const DH = fs.readFileSync(path.join(__dirname, 'dh.css'), 'utf8')
const Y = '#FFE600', BLUE = '#2121DE', DOT = '#FFB8AE'
const FONT = `font-family="'Press Start 2P', monospace"`

// 입을 벌린 팩맨 (원점 중심, 오른쪽을 봄)
const mouth = (r, a) => {
  const d = (a * Math.PI) / 180
  const x = (r * Math.cos(d)).toFixed(1), y = (r * Math.sin(d)).toFixed(1)
  return `M0,0 L${x},${-y} A${r},${r} 0 1,0 ${x},${y} Z`
}
const pacman = (r) =>
  `<path fill="${Y}" d="${mouth(r, 40)}"><animate attributeName="d" dur="0.3s" repeatCount="indefinite" values="${mouth(r, 40)};${mouth(r, 3)};${mouth(r, 40)}"/></path>`

const cherry = (s = 1) => `<g transform="scale(${s})">
  <path d="M-5,4 Q-2,-10 6,-14 M5,4 Q4,-6 6,-14" stroke="#3DDC3D" stroke-width="2" fill="none"/>
  <path d="M6,-14 q5,-1 8,2 q-5,2 -8,-2z" fill="#3DDC3D"/>
  <circle cx="-6" cy="7" r="6" fill="#FF1E1E"/><circle cx="6" cy="8" r="6" fill="#FF1E1E"/>
  <circle cx="-8" cy="5" r="1.6" fill="#fff"/><circle cx="4" cy="6" r="1.6" fill="#fff"/></g>`

const ghost = (color, s = 1, frightened = false) => `<g transform="scale(${s})">
  <path fill="${color}" d="M-14,14 V0 A14,14 0 0,1 14,0 V14 L9,9 L4,14 L0,9 L-4,14 L-9,9 Z">${frightened ? `<animate attributeName="fill" dur="0.8s" repeatCount="indefinite" values="${BLUE};${BLUE};#fff;${BLUE}"/>` : ''}</path>
  ${frightened
    ? `<rect x="-7" y="-3" width="4" height="4" fill="${DOT}"/><rect x="3" y="-3" width="4" height="4" fill="${DOT}"/>`
    : `<circle cx="-5" cy="-2" r="4" fill="#fff"/><circle cx="5" cy="-2" r="4" fill="#fff"/><circle cx="-3" cy="-2" r="2" fill="${BLUE}"/><circle cx="7" cy="-2" r="2" fill="${BLUE}"/>`}
</g>`

const frame = (W, H, body, extraFont = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<style>${PS}${extraFont}</style>
<rect width="100%" height="100%" rx="10" fill="#000"/>
<rect x="4" y="4" width="${W - 8}" height="${H - 8}" rx="8" fill="none" stroke="${BLUE}" stroke-width="3"/>
${body}</svg>`

const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;')

// ── 1. 관심 분야: 팩맨 하나가 내려오며 각 분야 앞 체리를 먹는다 ──
function fruits() {
  const rows = ['PHYSICAL AI', 'EMBEDDED / ON-DEVICE AI', 'VISION AI', 'LLM + DEEP LEARNING']
  const W = 760, RH = 60, top = 30, H = rows.length * RH + top + 10
  const laneX = 60, dur = 6
  const yOf = (i) => top + i * RH + RH / 2 - 6
  const yStart = top - 24, yEnd = yOf(rows.length - 1) + 50
  const tAt = (y) => (y - yStart) / (yEnd - yStart) // 0~1 지점
  let b = ''
  // 세로 길 점
  for (let y = yStart + 22; y < yEnd - 10; y += 15) {
    if (rows.some((_, i) => Math.abs(y - yOf(i)) < 14)) continue
    const t = tAt(y)
    b += `<circle cx="${laneX}" cy="${y}" r="2.5" fill="${DOT}"><animate attributeName="opacity" dur="${dur}s" repeatCount="indefinite" keyTimes="0;${t.toFixed(3)};${(t + 0.005).toFixed(3)};1" values="1;1;0;0"/></circle>`
  }
  rows.forEach((t, i) => {
    const y = yOf(i), k = tAt(y)
    b += `<g transform="translate(${laneX},${y})"><g>${cherry(1.05)}<animate attributeName="opacity" dur="${dur}s" repeatCount="indefinite" keyTimes="0;${(k - 0.01).toFixed(3)};${k.toFixed(3)};1" values="1;1;0;0"/></g></g>`
    b += `<path d="M${laneX + 30},${y} h40" stroke="${BLUE}" stroke-width="2" stroke-dasharray="4 6"/>`
    b += `<text x="${laneX + 86}" y="${y + 9}" ${FONT} font-size="20" fill="${Y}">${esc(t)}</text>`
  })
  // 팩맨 (아래를 봄) 이 길을 따라 내려감
  b += `<g><animateTransform attributeName="transform" type="translate" dur="${dur}s" repeatCount="indefinite" values="${laneX},${yStart};${laneX},${yEnd}"/><g transform="rotate(90)">${pacman(17)}</g></g>`
  // 뒤쫓는 유령
  b += `<g><animateTransform attributeName="transform" type="translate" dur="${dur}s" repeatCount="indefinite" values="${laneX},${yStart - 70};${laneX},${yEnd - 70}"/>${ghost('#FF0000', 1)}</g>`
  return frame(W, H, b)
}

// ── 2. 섹션 제목 배너: 팩맨이 아래 줄 점을 먹으며 지나간다 ──
const ICONS = {
  cherry: () => cherry(1.3),
  ghostRed: () => ghost('#FF0000', 1.1),
  ghostPink: () => ghost('#FFB8FF', 1.1),
  ghostCyan: () => ghost('#00FFFF', 1.1),
  ghostOrange: () => ghost('#FFB852', 1.1),
  pellet: () => `<circle r="9" fill="${DOT}"><animate attributeName="opacity" dur="0.6s" repeatCount="indefinite" values="1;0.15;1"/></circle>`,
}
function banner(title, icon, sub = '') {
  const W = 760, H = 74, dur = 5
  let b = `<text x="28" y="38" ${FONT} font-size="22" fill="${Y}">${esc(title)}</text>`
  if (sub) b += `<text x="${28 + title.length * 22 + 18}" y="38" ${FONT} font-size="11" fill="#8b949e">${esc(sub)}</text>`
  b += `<g transform="translate(${W - 46},33)">${ICONS[icon]()}</g>`
  const laneY = 58, x0 = 20, x1 = W - 20
  for (let x = 40; x < x1 - 10; x += 18) {
    const t = (x - x0) / (x1 - x0)
    b += `<circle cx="${x}" cy="${laneY}" r="2.3" fill="${DOT}"><animate attributeName="opacity" dur="${dur}s" repeatCount="indefinite" keyTimes="0;${t.toFixed(3)};${(t + 0.004).toFixed(3)};1" values="1;1;0;0"/></circle>`
  }
  b += `<g><animateTransform attributeName="transform" type="translate" dur="${dur}s" repeatCount="indefinite" values="${x0},${laneY};${x1},${laneY}"/>${pacman(9)}</g>`
  return frame(W, H, b)
}

// ── 3. 엔딩: 팩맨이 겁먹은 유령들을 쫓아간다 ──
function ending() {
  const W = 760, H = 124, dur = 6
  let b = `<text x="${W / 2}" y="44" text-anchor="middle" ${FONT} font-size="22" fill="#FF3B3B">GAME OVER?<animate attributeName="opacity" dur="1.2s" repeatCount="indefinite" values="1;1;0.2;1"/></text>`
  b += `<text x="${W / 2}" y="78" text-anchor="middle" ${FONT} font-size="16" fill="${Y}">&gt; CONTINUE</text>`
  const laneY = 104
  const ghosts = ['#FF0000', '#FFB8FF', '#00FFFF', '#FFB852']
  ghosts.forEach((c, i) => {
    b += `<g><animateTransform attributeName="transform" type="translate" dur="${dur}s" repeatCount="indefinite" values="${-40 + i * 34 + 120},${laneY};${W + 40 + i * 34 + 120},${laneY}"/>${ghost(c, 0.55, true)}</g>`
  })
  b += `<g><animateTransform attributeName="transform" type="translate" dur="${dur}s" repeatCount="indefinite" values="-40,${laneY};${W + 40},${laneY}"/>${pacman(10)}</g>`
  return frame(W, H, b)
}

// ── 4. PLAYER 1 SELECT 카드 ──
function player1() {
  const W = 760, H = 300
  const av = fs.readFileSync(path.join(__dirname, 'avatar.png')).toString('base64')
  const KR = `font-family="'Do Hyeon', sans-serif"`
  let b = ''
  // 왼쪽: 플레이어 사진
  b += `<text x="110" y="42" text-anchor="middle" ${FONT} font-size="16" fill="#FF3B3B">1UP<animate attributeName="opacity" dur="1s" repeatCount="indefinite" values="1;1;0;1"/></text>`
  b += `<rect x="40" y="56" width="140" height="140" rx="6" fill="#111" stroke="${Y}" stroke-width="3"/>`
  b += `<clipPath id="av"><rect x="46" y="62" width="128" height="128" rx="4"/></clipPath>`
  b += `<image href="data:image/png;base64,${av}" x="46" y="62" width="128" height="128" clip-path="url(#av)"/>`
  b += `<text x="110" y="222" text-anchor="middle" ${FONT} font-size="14" fill="#fff">CHANHO</text>`
  // 오른쪽: 능력치
  const rows = [
    ['CLASS', 'Computer Engineering', FONT, 13],
    ['HIGH SCORE', 'GPA 4.36 / 4.5', FONT, 13],
    ['MAIN QUEST', '보고, 판단하고, 움직이는 AI 만들기', KR, 19],
    ['POWER PELLET', '커피 한 잔이면 유령(버그)을 잡아먹을 수 있음', KR, 19],
  ]
  rows.forEach(([k, v, f, fs_], i) => {
    const y = 66 + i * 40
    b += `<circle cx="226" cy="${y - 5}" r="5" fill="${DOT}"><animate attributeName="opacity" dur="0.8s" begin="${i * 0.2}s" repeatCount="indefinite" values="1;0.2;1"/></circle>`
    b += `<text x="242" y="${y}" ${FONT} font-size="12" fill="${Y}">${k}</text>`
    b += `<text x="420" y="${y + (f === KR ? 2 : 0)}" ${f} font-size="${fs_}" fill="#fff">${esc(v)}</text>`
    b += `<path d="M242,${y + 14} H${W - 30}" stroke="${BLUE}" stroke-width="1" stroke-dasharray="2 6"/>`
  })
  // 아래: 대사 — 팩맨이 점을 먹고 나면 글자가 나타남
  const ly = 262, x0 = 60, x1 = 250, dur = 6
  for (let x = x0 + 30; x < x1; x += 20) {
    const t = ((x - x0) / (x1 - x0)) * 0.35
    b += `<circle cx="${x}" cy="${ly}" r="3" fill="${DOT}"><animate attributeName="opacity" dur="${dur}s" repeatCount="indefinite" keyTimes="0;${t.toFixed(3)};${(t + 0.005).toFixed(3)};1" values="1;1;0;0"/></circle>`
  }
  b += `<g><animateTransform attributeName="transform" type="translate" dur="${dur}s" repeatCount="indefinite" keyTimes="0;0.35;1" values="${x0},${ly};${x1},${ly};${x1},${ly}"/>${pacman(14)}</g>`
  b += `<clipPath id="say"><rect x="275" y="${ly - 26}" height="44" width="0"><animate attributeName="width" dur="${dur}s" repeatCount="indefinite" keyTimes="0;0.35;0.6;1" values="0;0;300;300"/></rect></clipPath>`
  b += `<text x="280" y="${ly + 10}" ${KR} font-size="30" fill="${Y}" clip-path="url(#say)">해야지 뭐 어뜩함</text>`
  b += `<g transform="translate(${W - 60},${ly - 2})">${ghost(BLUE, 1, true)}</g>`
  b += `<path d="M24,234 H${W - 24}" stroke="${BLUE}" stroke-width="2"/>`
  return frame(W, H, b, DH)
}

// ── 도트 아이템: 글자 한 칸 = 픽셀 한 칸 ──
const PIXEL_ICONS = {
  // DUM-E: 산업용 로봇팔 (주황 팔 · 어두운 관절 · 은색 집게 · 받침)
  arm: { px: 4.4, pal: { o: '#FF8A00', h: '#FFC266', d: '#3A3F45', s: '#C9D1D9', g: '#8B949E', k: '#555E66' }, rows: [
    '..........dddd.....',
    '..........dssdhhh..',
    '..........dssdooo..',
    '.........hddddooo..',
    '........hooo...ddd.',
    '........hooo..sssss',
    '.......hooo...s...s',
    '......hooo....s...s',
    '......hooo....ss.ss',
    '....ddddo..........',
    '....dssd...........',
    '....dssd...........',
    '....dddd...........',
    '...ggggggg.........',
    '.kkkkkkkkkkk.......',
  ] },
  // What-Next: 팀 로고(W)를 도트로
  wn: { px: 3.5, pal: { D: '#7A8F35', L: '#C5F25E' }, rows: [
    'DD......DD.LL......LL',
    'DD......DD.LL......LL',
    '.DD....DD.LLLL....LL.',
    '.DD....DD.LLLL....LL.',
    '..DD..DD.LL..LL..LL..',
    '..DD..DD.LL..LL..LL..',
    '...DDDD.LL....LLLL...',
    '...DDDD.LL....LLLL...',
    '...DDDD.LL....LLLL...',
    '....DD.LL......LL....',
    '....DD.LL......LL....',
  ] },
  // Culture+ What-if: U+ 글자
  uplus: { px: 5, pal: { m: '#E6007E' }, rows: [
    '................',
    '................',
    '................',
    '.mm...mm........',
    '.mm...mm....mm..',
    '.mm...mm....mm..',
    '.mm...mm..mmmmmm',
    '.mm...mm..mmmmmm',
    '.mm...mm....mm..',
    '.mm...mm....mm..',
    '.mmmmmmm........',
    '..mmmmm.........',
    '................',
  ] },
  // 도난감지: Jetson 보드 (초록 기판 · 방열판 · 금색 핀 · 포트)
  jetson: { px: 5, pal: { G: '#1F8A3C', o: '#FFC83D', k: '#111111', d: '#8B949E', s: '#C9D1D9', n: '#76B900' }, rows: [
    '................',
    '.GGGGGGGGGGGGGG.',
    '.GooooooooooooG.',
    '.GGGGGGGGGGGGGG.',
    '.GGkkkkkkkkkkGG.',
    '.GGkdkdkdkdkdGG.',
    '.GGkdkdkdkdkdGG.',
    '.GGkdkdkdkdkdGG.',
    '.GGkdkdkdkdkdGG.',
    '.GGkkkkkkkkkkGG.',
    '.GGGGGGGGGGnnGG.',
    '.GssGGssGGGGGGG.',
    '.GssGGssGGGGGGG.',
    '.GGGGGGGGGGGGGG.',
    '................',
  ] },
}
const pixelIcon = (name) => {
  const { px, pal, rows } = PIXEL_ICONS[name]
  const w = rows[0].length * px, h = rows.length * px
  let r = ''
  rows.forEach((row, y) => [...row].forEach((c, x) => {
    if (pal[c]) r += `<rect x="${x * px}" y="${y * px}" width="${px}" height="${px}" fill="${pal[c]}"/>`
  }))
  return `<g transform="translate(${-w / 2},${-h / 2})" shape-rendering="crispEdges">${r}</g>`
}

// ── 5. BOSS STAGES 카드 (프로젝트마다 한 장, README에서 링크로 감쌈) ──
const BOSSES = [
  {
    no: 1, icon: 'arm', color: '#FF0000', name: 'DUM-E', kr: '프로젝트 더미',
    lines: ['SO-101 로봇팔이 자연어 지시를 이해하고, 물체를 찾아 기억하고,', '직접 집어 옮기는 Physical AI 데스크 어시스턴트'],
    next: ['NEXT LEVEL  Agentic Robotics + NVIDIA GR00T 2 연결로', '스스로 계획·재시도하는 DUM-E 2.0으로 업그레이드 예정'],
    tags: ['VLA', 'Open-Vocab Perception', 'RGB-D World Model', 'Isaac Sim/Lab'],
  },
  {
    no: 2, icon: 'wn', color: '#FFB8FF', name: 'What-Next', kr: '왓넥스트',
    lines: ['숙련자의 작업 시범을 AI가 단계별 가이드로 바꾸고,', '신입이 휴대폰 카메라로 비추며 따라 배우는 앱 · 무료 모델로 GPU 한 장에서 동작'],
    tags: ['Multimodal', 'Qwen3-VL', 'Whisper', 'Grounding DINO', 'MediaPipe'],
  },
  {
    no: 3, icon: 'uplus', color: '#00FFFF', name: 'Culture+ What-if', kr: '왓이프유플러스',
    lines: ['LG U+ 문화시설 방문 데이터로 공연·전시 기획안을 미리 돌려 보는 시뮬레이터', '방문객 구성에 맞춘 LLM 정렬 가상 관람객 인터뷰'],
    tags: ['LLM', 'Persona', 'TabPFN', 'Spring Boot'],
  },
  {
    no: 4, icon: 'jetson', color: '#FFB852', name: '도난감지 시스템', kr: 'Anti-Theft',
    lines: ['카메라 한 대와 Jetson 보드만으로 물건을 주인이 가져갔는지 남이 가져갔는지 판단', '인터넷 없이 보드 안에서 처리 · 얼굴 대신 옷차림으로 구분'],
    tags: ['Edge AI', 'Jetson Orin Nano', 'VLM', 'Offline'],
  },
]
function bossCard(p) {
  const KR = `font-family="'Do Hyeon', sans-serif"`
  const W = 760, H = p.next ? 222 : 168
  let b = ''
  // 왼쪽: 스테이지 번호와 보스 유령
  b += `<text x="70" y="36" text-anchor="middle" ${FONT} font-size="10" fill="#8b949e">STAGE</text>`
  b += `<text x="70" y="62" text-anchor="middle" ${FONT} font-size="20" fill="${Y}">${p.no}</text>`
  // 아이템 칸: 움직이지 않는 아이콘 + 은은하게 빛나는 테두리 + 반짝이는 픽셀
  {
    const size = 76, cy = Math.max(76 + size / 2, (H + 76) / 2)
    const sparkle = (x, y, begin) => `<g transform="translate(${x},${y})" shape-rendering="crispEdges" opacity="0"><rect x="-1.5" y="-6" width="3" height="12" fill="#fff"/><rect x="-6" y="-1.5" width="12" height="3" fill="#fff"/><animate attributeName="opacity" dur="3s" begin="${begin}s" repeatCount="indefinite" keyTimes="0;0.1;0.2;1" values="0;1;0;0"/></g>`
    b += `<rect x="${70 - size / 2}" y="${cy - size / 2}" width="${size}" height="${size}" rx="10" fill="#0b0b2e"/>`
    b += `<rect x="${70 - size / 2}" y="${cy - size / 2}" width="${size}" height="${size}" rx="10" fill="none" stroke="${p.color}" stroke-width="2"><animate attributeName="stroke-opacity" dur="3s" repeatCount="indefinite" values="0.35;0.9;0.35"/></rect>`
    b += `<g transform="translate(70,${cy}) scale(0.78)">${pixelIcon(p.icon)}</g>`
    b += sparkle(70 + size / 2 - 10, cy - size / 2 + 10, p.no * 0.7)
    b += sparkle(70 - size / 2 + 12, cy + size / 2 - 12, p.no * 0.7 + 1.5)
  }
  b += `<path d="M128,22 V${H - 22}" stroke="${BLUE}" stroke-width="2" stroke-dasharray="3 6"/>`
  // 제목
  const X = 150
  b += `<text x="${X}" y="48" ${KR} font-size="30" fill="${Y}">${esc(p.name)}<tspan dx="12" font-size="18" fill="#8b949e">${esc(p.kr)}</tspan></text>`
  // 설명
  p.lines.forEach((t, i) => {
    b += `<text x="${X}" y="${82 + i * 26}" ${KR} font-size="19" fill="#fff">${esc(t)}</text>`
  })
  let y = 82 + p.lines.length * 26
  if (p.next) {
    b += `<g transform="translate(${X + 8},${y - 6})">${cherry(0.75)}</g>`
    p.next.forEach((t, i) => {
      b += `<text x="${X + 24}" y="${y + i * 24}" ${KR} font-size="18" fill="#FF8AD8">${esc(t)}</text>`
    })
    y += 24 * p.next.length + 4
  }
  // 기술 태그
  let tx = X
  p.tags.forEach((t) => {
    const w = t.length * 9 + 18
    b += `<rect x="${tx}" y="${y - 4}" width="${w}" height="22" rx="11" fill="none" stroke="${BLUE}" stroke-width="2"/>`
    b += `<text x="${tx + w / 2}" y="${y + 11}" text-anchor="middle" ${FONT} font-size="9" fill="${DOT}">${esc(t)}</text>`
    tx += w + 8
  })
  return frame(W, H, b, DH)
}

// ── 6. HALL OF FAME: 수상 목록 (오락실 최고 점수판 모양) ──
PIXEL_ICONS.trophy = { px: 3, pal: { y: '#FFD23F', h: '#FFF3A8', o: '#C98A00', b: '#8B5A2B' }, rows: [
  'yyyyyyyyyy',
  'yhyyyyyyoy',
  'yhyyyyyyoy',
  '.yhyyyyoy.',
  '..yyyyyy..',
  '...yyyy...',
  '....yy....',
  '....yy....',
  '..oooooo..',
  '.bbbbbbbb.',
] }
const AWARDS = [
  { prize: '대상', title: '한성대 기업연계 SW 프리캡스톤' },
  { prize: '최우수상', title: '한성대 SW중심대학 바이브 코딩 경진대회' },
]
function awards() {
  const KR = `font-family="'Do Hyeon', sans-serif"`
  const W = 760, RH = 56, top = 66, H = top + AWARDS.length * RH + 16
  let b = `<text x="${W / 2}" y="40" text-anchor="middle" ${FONT} font-size="16" fill="#FF3B3B">HIGH SCORES</text>`
  b += `<path d="M40,52 H${W - 40}" stroke="${BLUE}" stroke-width="2" stroke-dasharray="4 6"/>`
  AWARDS.forEach((a, i) => {
    const y = top + i * RH + RH / 2
    b += `<g transform="translate(64,${y})">${pixelIcon('trophy')}</g>`
    b += `<text x="104" y="${y + 8}" ${KR} font-size="24" fill="#fff">${esc(a.title)}</text>`
    b += `<text x="${W - 40}" y="${y + 8}" text-anchor="end" ${KR} font-size="26" fill="${Y}">${esc(a.prize)}</text>`
    if (i < AWARDS.length - 1) b += `<path d="M100,${y + RH / 2} H${W - 40}" stroke="${BLUE}" stroke-width="1" stroke-dasharray="2 6"/>`
  })
  return frame(W, H, b, DH)
}

const files = {
  'awards.svg': awards(),
  'player1.svg': player1(),
  'fruits.svg': fruits(),
  'game-over-v2.svg': ending(),
  ...Object.fromEntries(BOSSES.map((p) => [`project-${p.no}b.svg`, bossCard(p)])),
}
for (const [n, s] of Object.entries(files)) fs.writeFileSync(path.join(OUT, n), s)
console.log(Object.keys(files).join(', '))
