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
  const W = 760, H = 140, dur = 6
  let b = `<text x="${W / 2}" y="44" text-anchor="middle" ${FONT} font-size="22" fill="#FF3B3B">GAME OVER?<animate attributeName="opacity" dur="1.2s" repeatCount="indefinite" values="1;1;0.2;1"/></text>`
  b += `<text x="${W / 2}" y="78" text-anchor="middle" ${FONT} font-size="16" fill="${Y}">&gt; CONTINUE</text>`
  b += `<text x="${W / 2}" y="104" text-anchor="middle" font-family="'Do Hyeon', sans-serif" font-size="18" fill="#ffffff">...아직 안 끝났다</text>`
  const laneY = 122
  const ghosts = ['#FF0000', '#FFB8FF', '#00FFFF', '#FFB852']
  ghosts.forEach((c, i) => {
    b += `<g><animateTransform attributeName="transform" type="translate" dur="${dur}s" repeatCount="indefinite" values="${-40 + i * 34 + 120},${laneY};${W + 40 + i * 34 + 120},${laneY}"/>${ghost(c, 0.55, true)}</g>`
  })
  b += `<g><animateTransform attributeName="transform" type="translate" dur="${dur}s" repeatCount="indefinite" values="-40,${laneY};${W + 40},${laneY}"/>${pacman(10)}</g>`
  return frame(W, H, b, DH)
}

const files = {
  'fruits.svg': fruits(),
  'title-player1.svg': banner('PLAYER 1 SELECT', 'pellet', '1UP'),
  'title-fruits.svg': banner("FRUITS I'M CHASING", 'cherry'),
  'title-boss.svg': banner('BOSS STAGES', 'ghostRed', 'FEATURED PROJECTS'),
  'title-powerups.svg': banner('POWER-UPS', 'ghostPink', 'TECH STACK'),
  'title-levelmap.svg': banner('LEVEL MAP', 'ghostCyan', 'CONTRIBUTIONS'),
  'title-scoreboard.svg': banner('SCOREBOARD', 'ghostOrange', 'STATS'),
  'game-over.svg': ending(),
}
for (const [n, s] of Object.entries(files)) fs.writeFileSync(path.join(OUT, n), s)
console.log(Object.keys(files).join(', '))
