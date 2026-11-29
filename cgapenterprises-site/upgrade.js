// cgapenterprises.com main page upgrade (Nov 29, 2026).
// Works on the page as built by patch.cjs. Every edit checks that its anchor
// text appears exactly as expected, so a surprise stops the build and the live
// site stays as it is.
//
// What it changes on the home page:
//  1. CGAP's own numbers up top (500,000+ signs, 4 divisions, made in USA, SAM.gov)
//  2. Government strip with UEI, CAGE and the capability statement PDF
//  3. Four divisions everywhere (heading, labels, footer, contact menu, meta)
//  4. Link preview image, tab icons and company details for search engines
//  5. Founder section
//  6. Moving strip of real CGAP signs
//  7. Shorter copy with no em dashes
//  8. Footer phone, address and Amazon store link; duplicate nav link removed

function count(hay, needle) {
  return hay.split(needle).length - 1
}

function once(hay, from, to, what) {
  const n = count(hay, from)
  if (n !== 1) throw new Error(`${what}: expected 1, found ${n}`)
  const i = hay.indexOf(from)
  return hay.slice(0, i) + to + hay.slice(i + from.length)
}

function replaceTag(hay, re, to, what) {
  const m = hay.match(new RegExp(re.source, 'g'))
  if (!m || m.length !== 1) throw new Error(`${what}: expected 1 tag, found ${m ? m.length : 0}`)
  return hay.replace(re, () => to)
}

// Replace the inner text of every <tag class="cls">...</tag> in order.
function replaceEach(hay, open, close, texts, what) {
  let out = ''
  let pos = 0
  let k = 0
  for (;;) {
    const i = hay.indexOf(open, pos)
    if (i < 0) break
    const j = hay.indexOf(close, i)
    if (j < 0) throw new Error(`${what}: unclosed element`)
    if (k >= texts.length) throw new Error(`${what}: more elements than texts`)
    out += hay.slice(pos, i) + open + texts[k] + close
    pos = j + close.length
    k++
  }
  if (k !== texts.length) throw new Error(`${what}: expected ${texts.length}, found ${k}`)
  return out + hay.slice(pos)
}

// Start offsets of each block that opens with `open`, inside [from, to).
function starts(hay, open, from, to) {
  const res = []
  let i = from
  for (;;) {
    i = hay.indexOf(open, i)
    if (i < 0 || i >= to) break
    res.push(i)
    i += open.length
  }
  return res
}

const SIGNS = [
  ['s01', 'DANGER Hot Asphalt Lugger, Keep Lids Closed'],
  ['s02', 'WARNING BESS DC Combiner Panel, Electrical Hazard, De-Energize Before Work'],
  ['s03', 'CAUTION Chemical Storage, No Eating or Drinking'],
  ['s04', 'NOTICE Chemical Storage, Keep Containers Labeled'],
  ['s05', 'SAFETY FIRST Recycling Bale Storage Stack, Hard Hat Required'],
  ['s06', 'WARNING Tank Entry Hatch, Attendant Must Stay Outside'],
  ['s07', 'DANGER Roof Jack Brackets, Inspect Before Use'],
  ['s08', 'CAUTION Calender Stair Landing, Watch Your Step'],
  ['s09', 'WARNING Dock Transfer Pump, May Start Without Warning'],
  ['s10', 'NOTICE Saddle Stitcher, Report Missing Guards'],
  ['s11', 'WARNING Sort Line Bunker Door, Pinch Point, Keep Hands Clear'],
  ['s12', 'SAFETY FIRST Overhead Floodgate, Hard Hat Required'],
  ['s13', 'CAUTION Deluge Test Header, Let Cool Before Touching'],
  ['s14', 'WARNING Vacuum Pan Manway, Stand Clear When Opening'],
  ['s15', 'DANGER Hot Asphalt Lugger, Never Overfill'],
  ['s16', 'NOTICE AVISO bilingual Foam Cutter, Report Missing Guards'],
  ['s17', 'WARNING PDU Transformer Section, Qualified Persons Only'],
  ['s18', 'CAUTION Equipment Room Floor, Wear Non-Slip Shoes'],
  ['s19', 'WARNING Metal Lathe Long Bar, Use Approved Bar Support'],
  ['s20', 'SAFETY FIRST Lumber Bunk Separator, Hard Hat Required'],
]

const PDF = '/CGAP-Enterprises-Capability-Statement.pdf'
const AMAZON = 'https://www.amazon.com/s?me=A3D2ZKB3F1Z4UU'

const CSS = `<style id="cg-upgrades">
/* CGAP Enterprises upgrades, Nov 2026 */
.cg-glance{background:var(--navy,#0d1a3a);color:#fff;padding:80px 48px 64px}
.cg-head{display:flex;justify-content:space-between;align-items:flex-end;gap:32px;flex-wrap:wrap;margin-bottom:36px}
.cg-title{font-family:'Bebas Neue',sans-serif;font-size:clamp(2.4rem,4.5vw,3.6rem);line-height:.95;margin:0;letter-spacing:.01em}
.cg-glance .cg-title{color:#fff}
.cg-sub{font-family:'Barlow',sans-serif;font-weight:300;font-size:.98rem;line-height:1.75;max-width:440px;margin:0}
.cg-glance .cg-sub{color:#b9c0d8}
.cg-stats{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid rgba(255,255,255,.14);border-bottom:1px solid rgba(255,255,255,.14)}
.cg-stat{padding:30px 24px 26px;border-left:1px solid rgba(255,255,255,.14)}
.cg-stat:first-child{border-left:0;padding-left:0}
.cg-stat-n{font-family:'Bebas Neue',sans-serif;font-size:clamp(2.6rem,5vw,4.2rem);line-height:1;color:#fff}
.cg-stat-n em{font-style:normal;color:var(--orange,#f0a01a)}
.cg-stat-l{font-family:'Barlow Condensed',sans-serif;font-weight:600;font-size:.82rem;letter-spacing:.14em;text-transform:uppercase;color:#9aa3c4;margin-top:10px}
.cg-gov{display:flex;justify-content:space-between;align-items:center;gap:18px;flex-wrap:wrap;margin-top:26px;font-family:'Barlow Condensed',sans-serif;font-size:.95rem;letter-spacing:.08em;text-transform:uppercase;color:#9aa3c4}
.cg-gov b{color:#fff;font-weight:600}
.cg-gov i{font-style:normal;color:var(--orange,#f0a01a);margin:0 .55em}
.cg-btn{display:inline-flex;align-items:center;gap:.5em;font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:.85rem;letter-spacing:.14em;text-transform:uppercase;text-decoration:none;padding:.85rem 1.4rem;border:1px solid var(--orange,#f0a01a);color:#fff;background:transparent;transition:background .2s,color .2s}
.cg-btn:hover{background:var(--orange,#f0a01a);color:var(--navy,#0d1a3a)}
.cg-wall{background:var(--bg-alt,#eaecf2);padding:88px 0 80px;overflow:hidden}
.cg-wall .cg-head{padding:0 48px}
.cg-wall .cg-title{color:var(--navy,#0d1a3a)}
.cg-wall .cg-sub{color:var(--text-muted,#4a5270)}
.cg-wall .cg-sub a{color:var(--navy,#0d1a3a);font-weight:600;text-decoration:none;border-bottom:2px solid var(--orange,#f0a01a)}
.cg-viewport{overflow:hidden;-webkit-mask-image:linear-gradient(90deg,transparent,#000 5%,#000 95%,transparent);mask-image:linear-gradient(90deg,transparent,#000 5%,#000 95%,transparent)}
.cg-track{display:flex;width:max-content;animation:cg-scroll 80s linear infinite}
.cg-wall:hover .cg-track{animation-play-state:paused}
.cg-track img{display:block;width:240px;height:160px;margin-right:18px;object-fit:cover;background:#fff;border:1px solid var(--border,#d0d5e8);box-shadow:0 6px 18px rgba(13,26,58,.08)}
@keyframes cg-scroll{from{transform:translateX(0)}to{transform:translateX(-50%)}}
.cg-founder{background:var(--bg-alt,#eaecf2);padding:96px 48px}
.cg-founder-grid{display:grid;grid-template-columns:1fr 1.15fr;gap:80px;align-items:start}
.cg-founder-intro{font-family:'Barlow',sans-serif;font-weight:300;font-size:.98rem;line-height:1.85;color:var(--text-muted,#4a5270);margin:20px 0 0;max-width:440px}
.cg-card{background:#fff;border:1px solid var(--border,#d0d5e8);border-top:3px solid var(--orange,#f0a01a);padding:36px}
.cg-name{font-family:'Bebas Neue',sans-serif;font-size:2.3rem;line-height:1;color:var(--navy,#0d1a3a)}
.cg-role{font-family:'Barlow Condensed',sans-serif;font-weight:600;font-size:.82rem;letter-spacing:.16em;text-transform:uppercase;color:var(--orange,#f0a01a);margin:8px 0 18px}
.cg-card p{font-family:'Barlow',sans-serif;font-weight:300;font-size:.95rem;line-height:1.85;color:var(--text-muted,#4a5270);margin:0}
.cg-timeline{list-style:none;margin:22px 0 0;padding:0;border-top:1px solid var(--border,#d0d5e8)}
.cg-timeline li{display:grid;grid-template-columns:92px 1fr;gap:14px;padding:11px 0;border-bottom:1px solid var(--border,#d0d5e8);font-family:'Barlow',sans-serif;font-size:.9rem;color:var(--navy,#0d1a3a)}
.cg-timeline span{font-family:'Barlow Condensed',sans-serif;font-weight:600;letter-spacing:.08em;color:var(--text-muted,#4a5270)}
.cg-creds{display:flex;flex-wrap:wrap;gap:8px;margin-top:20px}
.cg-creds span{font-family:'Barlow Condensed',sans-serif;font-weight:600;font-size:.76rem;letter-spacing:.1em;text-transform:uppercase;color:var(--navy,#0d1a3a);background:var(--bg,#f4f6fa);border:1px solid var(--border,#d0d5e8);padding:.4rem .7rem}
.cg-procure{background:var(--navy,#0d1a3a);padding:56px 48px;color:#fff}
.cg-procure-inner{display:grid;grid-template-columns:1fr 1.5fr auto;gap:40px;align-items:center}
.cg-label{font-family:'Barlow Condensed',sans-serif;font-weight:600;font-size:.8rem;letter-spacing:.18em;text-transform:uppercase;color:var(--orange,#f0a01a);margin-bottom:8px}
.cg-procure .cg-title{color:#fff;font-size:clamp(1.8rem,3vw,2.5rem)}
.cg-data{display:grid;grid-template-columns:repeat(4,auto);gap:10px 28px;margin:0}
.cg-data dt{font-family:'Barlow Condensed',sans-serif;font-size:.72rem;letter-spacing:.16em;text-transform:uppercase;color:#9aa3c4}
.cg-data dd{margin:4px 0 0;font-family:'Barlow',sans-serif;font-weight:600;color:#fff;font-size:.95rem}
.cg-foot-gov{display:block;margin-top:6px;opacity:.8}
.footer-col-links li.cg-foot-addr{color:rgba(255,255,255,.62);line-height:1.6}
@media (min-width:769px){#why-cgap .why-grid{grid-template-columns:repeat(2,1fr)}}
@media (max-width:900px){
.cg-glance{padding:56px 24px 48px}
.cg-stats{grid-template-columns:repeat(2,1fr)}
.cg-stat{padding:22px 16px}
.cg-stat:nth-child(odd){border-left:0;padding-left:0}
.cg-stat:nth-child(n+3){border-top:1px solid rgba(255,255,255,.14)}
.cg-wall{padding:56px 0}
.cg-wall .cg-head{padding:0 24px}
.cg-track img{width:180px;height:120px;margin-right:12px}
.cg-founder{padding:64px 24px}
.cg-founder-grid{grid-template-columns:1fr;gap:32px}
.cg-card{padding:26px}
.cg-procure{padding:48px 24px}
.cg-procure-inner{grid-template-columns:1fr;gap:24px}
.cg-data{grid-template-columns:repeat(2,auto)}
}
@media (prefers-reduced-motion:reduce){.cg-track{animation:none}}
</style>`

const HEAD_TAGS = `
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta name="theme-color" content="#0d1a3a">
<meta property="og:site_name" content="CGAP Enterprises">
<meta property="og:image" content="https://cgapenterprises.com/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="CGAP Enterprises. See the gap. Close the gap.">
<meta name="twitter:image" content="https://cgapenterprises.com/og-image.png">
<script type="application/ld+json">${JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'CGAP Enterprises LLC',
  alternateName: 'CGAP Enterprises',
  url: 'https://cgapenterprises.com/',
  logo: 'https://cgapenterprises.com/icon-512.png',
  image: 'https://cgapenterprises.com/og-image.png',
  slogan: 'See The Gap. Close The Gap.',
  email: 'info@cgapenterprises.com',
  telephone: '+1-662-491-1803',
  address: {
    '@type': 'PostalAddress',
    streetAddress: '60259 Cotton Gin Port Rd',
    addressLocality: 'Amory',
    addressRegion: 'MS',
    postalCode: '38821',
    addressCountry: 'US',
  },
  founder: { '@type': 'Person', name: 'Joseph Pannell' },
  brand: [{ '@type': 'Brand', name: 'CGAP Safety' }],
  identifier: [
    { '@type': 'PropertyValue', propertyID: 'CAGE', value: '208U8' },
    { '@type': 'PropertyValue', propertyID: 'UEI', value: 'NCWXZMBWLV69' },
  ],
  sameAs: ['https://cgapindustries.com/'],
})}</script>`

const imgs = (hidden) => SIGNS.map(([f, alt]) =>
  `<img src="/img/signs/${f}.webp" alt="${hidden ? '' : alt + ' sign'}" width="240" height="160" loading="lazy" decoding="async"${hidden ? ' aria-hidden="true"' : ''}>`).join('')

const GLANCE = `<!-- CGAP AT A GLANCE -->
<section class="cg-glance" id="at-a-glance" aria-label="CGAP at a glance">
  <div class="cg-head">
    <div>
      <div class="section-label section-label-dark">By the Numbers</div>
      <h2 class="cg-title">CGAP AT A GLANCE</h2>
    </div>
    <p class="cg-sub">Built in Amory, Mississippi. Sold nationwide through Amazon and cgapindustries.com.</p>
  </div>
  <div class="cg-stats">
    <div class="cg-stat"><div class="cg-stat-n">500,000<em>+</em></div><div class="cg-stat-l">Safety sign designs on Amazon</div></div>
    <div class="cg-stat"><div class="cg-stat-n">4</div><div class="cg-stat-l">Operating divisions</div></div>
    <div class="cg-stat"><div class="cg-stat-n">USA</div><div class="cg-stat-l">Signs made in Amory, Mississippi</div></div>
    <div class="cg-stat"><div class="cg-stat-n">SAM<em>.</em>gov</div><div class="cg-stat-l">Registered federal vendor</div></div>
  </div>
  <div class="cg-gov">
    <div>UEI <b>NCWXZMBWLV69</b><i>/</i>CAGE <b>208U8</b><i>/</i>Quotes and purchase orders by email</div>
    <a class="cg-btn" href="${PDF}" target="_blank" rel="noopener">Capability statement (PDF) &darr;</a>
  </div>
</section>

<!-- REAL SIGNS -->
<section class="cg-wall" id="real-signs" aria-label="Real CGAP signs">
  <div class="cg-head">
    <div>
      <div class="section-label">CGAP Safety</div>
      <h2 class="cg-title">REAL SIGNS.<br>EXACT HAZARDS.</h2>
    </div>
    <p class="cg-sub">Every CGAP sign names the equipment, the hazard and the action. More than half a million designs, made in Amory, Mississippi. <a href="https://cgapindustries.com" target="_blank" rel="noopener">Shop the catalog &nearr;</a></p>
  </div>
  <div class="cg-viewport"><div class="cg-track">${imgs(false)}${imgs(true)}</div></div>
</section>

`

const FOUNDER = `<!-- FOUNDER -->
<section class="cg-founder" id="founder" aria-label="Founder">
  <div class="cg-founder-grid">
    <div>
      <div class="section-label">The Founder</div>
      <h2 class="about-heading">BUILT FROM<br>THE FIELD UP.</h2>
      <p class="cg-founder-intro">CGAP Enterprises was started by someone who spent more than a decade in the field, building and maintaining the networks communities depend on.</p>
    </div>
    <div class="cg-card">
      <div class="cg-name">Joseph Pannell</div>
      <div class="cg-role">Founder</div>
      <p>Joseph started as an AT&amp;T outside plant technician in Tupelo, Mississippi, managed projects at Rural Broadband Solutions, and rose to East Coast Field Services Manager at Tilson Technology Management. That time in the field is where CGAP's standard comes from: find what is missing at the point where it matters, then close it.</p>
      <ul class="cg-timeline">
        <li><span>2014&ndash;2020</span>AT&amp;T, outside plant technician</li>
        <li><span>2019&ndash;2021</span>Rural Broadband Solutions, project manager</li>
        <li><span>2021&ndash;2024</span>Tilson Technology Management, East Coast Field Services Manager</li>
        <li><span>Today</span>CGAP Enterprises, founder</li>
      </ul>
      <div class="cg-creds"><span>OSHA 10</span><span>ETA Fiber Optic Installer</span><span>FCC GROL</span><span>CBRS CPI</span><span>AWS Certified Cloud Practitioner</span></div>
    </div>
  </div>
</section>

`

const PROCURE = `<!-- GOVERNMENT AND PROCUREMENT -->
<section class="cg-procure" id="procurement" aria-label="Government and procurement">
  <div class="cg-procure-inner">
    <div>
      <div class="cg-label">Government &amp; Procurement</div>
      <h2 class="cg-title">REGISTERED<br>FEDERAL VENDOR.</h2>
    </div>
    <dl class="cg-data">
      <div><dt>UEI</dt><dd>NCWXZMBWLV69</dd></div>
      <div><dt>CAGE</dt><dd>208U8</dd></div>
      <div><dt>SAM.gov</dt><dd>Active</dd></div>
      <div><dt>Made in</dt><dd>Amory, MS, USA</dd></div>
    </dl>
    <a class="cg-btn" href="${PDF}" target="_blank" rel="noopener">Capability statement (PDF) &darr;</a>
  </div>
</section>

`

const ABOUT_BODY = `<div class="about-body">
        <p>CGAP Enterprises is built around gaps that create real consequences when ignored. Some are visible in the field: a missing warning, a poorly marked electrical room, a restricted area with no clear access control. Others are harder to see, like risk that lives in one person's head or documentation that doesn't exist until it's needed.</p>
        <p>Each division serves a specific market with a specific need. What connects them is one filter: find the gap before it becomes dangerous, costly or impossible to ignore, in industrial facilities, utility operations, municipal departments, internet service providers and the field crews who keep that infrastructure running.</p>
      </div>`

const SERVE = [
  'Substations, distribution and generation sites where arc flash, high voltage and restricted access demand precise warnings.',
  'Treatment plants, pump and lift stations where confined spaces and chemical handling make clear signage non-negotiable.',
  'Public works and city departments that need compliant, procurement-friendly safety products without the hassle of big catalog vendors.',
  'Plants with active machinery, chemicals, lockout and dock traffic, where generic signage creates confusion at the worst moment.',
  'Fixed wireless, fiber and hybrid networks where scattered risk knowledge turns into insurance exposure.',
  'Crews working inside high-liability client facilities who need job-site-ready safety communication that travels with them.',
]

const STEPS = [
  'Every problem starts with something overlooked. We look at the environment, the documentation and the exposure, and name exactly what is missing: not a category, but a specific absence with a specific consequence.',
  'A gap without a consequence is just an observation. We tie the missing piece to its real cost: the OSHA citation, the insurance problem, the human risk.',
  'The fix is built around the specific gap. CGAP Safety makes the exact sign or kit. RedCell builds the exact risk record. The product fits the gap, not the other way around.',
  'The sign goes up. The record exists. The hazard is communicated where it matters, and the organization is measurably more prepared in the field, in an audit and under pressure.',
]

function upgradeHome(home) {
  // hero
  home = once(home, 'CGAP Enterprises \u2014 Operating Company', 'CGAP Enterprises \u00b7 Operating Company', 'hero eyebrow')
  home = once(home, 'risk visibility \u2014 then build focused divisions', 'risk visibility, then build focused divisions', 'hero description')

  // 1, 2, 6: at a glance + real signs, right after the hero
  home = once(home, '<section id="industry-stats"', GLANCE + '<section id="industry-stats"', 'insert at-a-glance')

  // about: two tighter paragraphs
  {
    const a = home.indexOf('<section id="about"')
    const i = home.indexOf('<div class="about-body">', a)
    const j = home.indexOf('</div>', i)
    if (a < 0 || i < 0 || j < 0 || count(home.slice(i, j), '<div') !== 1) throw new Error('about body: unexpected markup')
    home = home.slice(0, i) + ABOUT_BODY + home.slice(j + 6)
  }

  // 5: founder, after the company section
  home = once(home, '<section id="safety-knowledge"', FOUNDER + '<section id="safety-knowledge"', 'insert founder')

  // 3: four divisions
  home = once(home, '>THREE FOCUSED<br>SOLUTIONS.<br>ONE STANDARD.</h2>', '>FOUR FOCUSED<br>DIVISIONS.<br>ONE STANDARD.</h2>', 'divisions heading')
  home = once(home, 'builds around gaps \u2014 not markets.', 'builds around gaps, not markets.', 'divisions intro')
  home = once(home, '>Division 01 \u2014 Manufacturing</div>', '>Division 01 \u00b7 Manufacturing</div>', 'division 01 label')
  home = once(home, '>Proprietary Technology</div>', '>Division 02 \u00b7 Utility Tech</div>', 'division 02 label')
  home = once(home, '>Division 02 \u2014 Software</div>', '>Division 03 \u00b7 Software</div>', 'division 03 label')
  home = once(home, '>Field Technology</div>', '>Division 04 \u00b7 Field Software</div>', 'division 04 label')
  home = once(home, 'where the hazard is \u2014 not for the supply catalog.', 'where the hazard is, not for the supply catalog.', 'CGAP Safety card')

  // who we serve
  home = once(home, 'creates real consequences \u2014 not inconvenience.', 'creates real consequences, not just inconvenience.', 'who we serve intro')
  home = replaceEach(home, '<p class="serve-desc">', '</p>', SERVE, 'serve cards')

  // gap scenarios: keep two safety and one ISP example
  home = once(home, 'Just gaps \u2014 overlooked', 'Just gaps: overlooked', 'gap intro')
  {
    const s0 = home.indexOf('<section id="gap-scenarios"')
    const f = home.indexOf('<div class="gap-footer">', s0)
    const cards = starts(home, '<div class="gap-card">', s0, f)
    if (cards.length !== 6) throw new Error(`gap cards: expected 6, found ${cards.length}`)
    const gridClose = home.lastIndexOf('</div>', f)
    const spans = [[cards[5], gridClose], [cards[4], cards[5]], [cards[2], cards[3]]] // cards 6, 5, 3
    for (const [x, y] of spans) home = home.slice(0, x) + home.slice(y)
  }

  // why CGAP: drop the two cards that repeat other sections
  home = once(home, 'shapes everything \u2014 how divisions', 'shapes everything: how divisions', 'why intro')
  home = once(home, 'the exact gap \u2014 not a broad category', 'the exact gap, not a broad category', 'why card 1')
  home = once(home, 'a real consequence \u2014 a safety failure', 'a real consequence: a safety failure', 'why card 2')
  {
    const s0 = home.indexOf('<section id="why-cgap"')
    const end = home.indexOf('</section>', s0)
    const cards = starts(home, '<div class="why-card">', s0, end)
    if (cards.length !== 6) throw new Error(`why cards: expected 6, found ${cards.length}`)
    const gridClose = home.lastIndexOf('</div>', end) // why-grid is the last element in the section
    const spans = [[cards[5], gridClose], [cards[3], cards[4]]] // cards 6, 4
    for (const [x, y] of spans) home = home.slice(0, x) + home.slice(y)
    home = once(home, '<div class="why-num">05</div>', '<div class="why-num">04</div>', 'why renumber')
  }

  // process
  home = once(home, 'engagement \u2014 whether', 'engagement, whether', 'process intro 1')
  home = once(home, 'assessment \u2014 follows', 'assessment, follows', 'process intro 2')
  home = replaceEach(home, '<p class="process-step-desc">', '</p>', STEPS, 'process steps')
  home = once(home, 'PPE requirements, aluminum sublimation', 'PPE requirements, Heavy-Gauge Aluminum', 'process example')

  // call to action
  home = once(home, 'platform for your ISP \u2014 the right conversation', 'platform for your ISP, the right conversation', 'cta')

  // philosophy block repeats "Why CGAP": swap it for the government strip
  {
    const p = home.indexOf('<div class="philosophy">')
    const c = home.indexOf('<section id="contact"', p)
    if (p < 0 || c < 0) throw new Error('philosophy block not found')
    home = home.slice(0, p) + PROCURE + home.slice(c)
  }

  // contact
  home = once(home, 'risk management challenge \u2014 reach out.', 'risk management challenge, reach out.', 'contact intro')
  home = once(home, '>CGAP Safety \u2014 Products &amp; Signage</div>', '>CGAP Safety: Products &amp; Signage</div>', 'contact channel safety')
  home = once(home, '>RedCell \u2014 ISP Risk Intelligence</div>', '>RedCell: ISP Risk Intelligence</div>', 'contact channel redcell')
  home = once(home, 'class="contact-channel-value">info@cgapenterprises.com</a>',
    'class="contact-channel-value">info@cgapenterprises.com</a>\n          </div>\n          <div class="contact-channel">\n            <div class="contact-channel-label">Phone</div>\n            <a href="tel:+16624911803" class="contact-channel-value">(662) 491-1803</a>\n          </div>\n          <div class="contact-channel">\n            <div class="contact-channel-label">Government &amp; Procurement</div>\n            <a href="' + PDF + '" target="_blank" rel="noopener" class="contact-channel-value">Capability statement (PDF) &rarr;</a>',
    'contact channels')
  home = once(home, 'value="New Contact Form Submission \u2014 CGAP Enterprises"', 'value="New Contact Form Submission: CGAP Enterprises"', 'form subject')
  home = once(home, '<option>CGAP Safety \u2014 Signage &amp; Safety Products</option>', '<option>CGAP Safety: Signage &amp; Safety Products</option>', 'option safety')
  home = once(home, '<option>RedCell \u2014 ISP Risk Intelligence Software</option>',
    '<option>RedCell: ISP Risk Intelligence Software</option>\n              <option>Potentiam: Utility Pole Monitoring</option>\n              <option>LineMaps: Field Mapping Software</option>', 'option redcell')

  // footer
  home = once(home, 'risk visibility \u2014 and close them with focused', 'risk visibility, and close them with focused', 'footer about')
  home = once(home, '<li><a href="#about">The Company</a></li>', '<li><a href="#about">The Company</a></li>\n        <li><a href="#founder">Founder</a></li>', 'footer company links')
  home = once(home, '<li><a href="mailto:info@cgapenterprises.com">RedCell</a></li>',
    '<li><a href="javascript:void(0)" onclick="navigate(\'potentiam\');return false;">Potentiam</a></li>\n        <li><a href="mailto:info@cgapenterprises.com">RedCell</a></li>\n        <li><a href="https://linemaps.net" target="_blank" rel="noopener">LineMaps &rarr;</a></li>', 'footer divisions')
  home = once(home, 'target="_blank">cgapindustries.com</a></li>',
    'target="_blank">cgapindustries.com</a></li>\n        <li><a href="tel:+16624911803">(662) 491-1803</a></li>\n        <li class="cg-foot-addr">60259 Cotton Gin Port Rd<br>Amory, MS 38821</li>\n        <li><a href="' + AMAZON + '" target="_blank" rel="noopener">Shop CGAP Safety on Amazon &rarr;</a></li>', 'footer contact')
  home = once(home, '<div class="footer-tag">See The Gap. Close The Gap.</div>',
    '<div class="footer-tag">See The Gap. Close The Gap.<span class="cg-foot-gov">SAM.gov registered &middot; CAGE 208U8 &middot; Made in USA</span></div>', 'footer tag')

  // nothing with an em dash may remain in the visible page text
  const visible = home.replace(/<!--[\s\S]*?-->/g, '').replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '')
  const left = count(visible, '\u2014')
  if (left) {
    const at = visible.indexOf('\u2014')
    throw new Error(`em dashes left on the home page: ${left}, first near: ${visible.slice(at - 60, at + 30).replace(/\s+/g, ' ')}`)
  }
  return home
}

function upgrade(html) {
  // head
  html = once(html, '<title>CGAP Enterprises \u2014 See The Gap. Close The Gap.</title>', '<title>CGAP Enterprises | See The Gap. Close The Gap.</title>', 'title')
  html = replaceTag(html, /<meta name="description" content="[^"]*">/, '<meta name="description" content="CGAP Enterprises is the operating company behind CGAP Safety, Potentiam, RedCell and LineMaps: 500,000+ safety sign designs made in Amory, Mississippi, and technology for utilities, ISPs and field crews. SAM.gov registered, CAGE 208U8.">', 'meta description')
  html = html.replace(/<meta name="keywords" content="([^"]*)">/, (m, k) => /LineMaps/.test(k) ? m : `<meta name="keywords" content="${k}, LineMaps, made in USA safety signs, SAM.gov registered vendor">`)
  html = replaceTag(html, /<meta property="og:title" content="[^"]*">/, '<meta property="og:title" content="CGAP Enterprises | See The Gap. Close The Gap.">', 'og:title')
  html = replaceTag(html, /<meta property="og:description" content="[^"]*">/, '<meta property="og:description" content="The operating company behind CGAP Safety, Potentiam, RedCell and LineMaps. Safety signs made in Amory, Mississippi, and technology for the people who run critical infrastructure.">', 'og:description')
  html = replaceTag(html, /<meta name="twitter:title" content="[^"]*">/, '<meta name="twitter:title" content="CGAP Enterprises | See The Gap. Close The Gap.">', 'twitter:title')
  html = replaceTag(html, /<meta name="twitter:description" content="[^"]*">/, '<meta name="twitter:description" content="Safety signs made in Amory, Mississippi, utility pole monitoring, ISP risk intelligence and field mapping. Four focused divisions. One standard.">', 'twitter:description')
  html = once(html, '<link rel="canonical" href="https://cgapenterprises.com/">', '<link rel="canonical" href="https://cgapenterprises.com/">' + HEAD_TAGS, 'head tags')
  html = once(html, '</head>', CSS + '\n</head>', 'styles')

  // nav: the second "Contact" link went to the top of the home page
  {
    const n0 = html.indexOf('<nav')
    const n1 = html.indexOf('</nav>', n0)
    const dup = '<a href="javascript:void(0)" onclick="navigate(\'home\');return false;">Contact</a>'
    const nav = html.slice(n0, n1)
    if (count(nav, dup) !== 1) throw new Error(`nav duplicate contact: expected 1, found ${count(nav, dup)}`)
    const li = new RegExp('\\s*<li>\\s*' + dup.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*</li>')
    const nav2 = li.test(nav) ? nav.replace(li, '') : nav.replace(dup, '')
    html = html.slice(0, n0) + nav2 + html.slice(n1)
  }

  // home page
  const h = html.indexOf('id="page-home"')
  const start = html.lastIndexOf('<div', h)
  const end = html.indexOf('<div class="page" id="page-safety">', h)
  if (h < 0 || start < 0 || end < 0) throw new Error('home page bounds not found')
  return html.slice(0, start) + upgradeHome(html.slice(start, end)) + html.slice(end)
}

if (typeof module !== 'undefined') module.exports = { upgrade }

if (typeof require !== 'undefined' && typeof module !== 'undefined' && require.main === module) {
  const fs = require('fs')
  const file = process.argv[2] || 'site/index.html'
  const before = fs.readFileSync(file, 'utf8')
  const after = upgrade(before)
  fs.writeFileSync(file, after)
  console.log(`Main page upgraded: ${before.length} -> ${after.length} bytes.`)
}
