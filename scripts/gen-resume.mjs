// Generates public/Viraj-Domadia-Resume.pdf from lib/content.ts. Run: pnpm gen:resume (commit the PDF).
// HTML + the site's own fonts, printed by Chromium: real text (ATS-readable), live links, one A4 page.
// RESUME_PREVIEW=1 also writes a PNG of the page next to the PDF's source for a visual check (not committed).
import fs from 'node:fs'
import { chromium } from '@playwright/test'
import { content as c } from '../lib/content.ts'

const font = (file) => `data:font/woff2;base64,${fs.readFileSync(`app/fonts/${file}`).toString('base64')}`
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const ym = (s) => (s ? `${MONTHS[Number(s.slice(5, 7)) - 1]} ${s.slice(0, 4)}` : 'Present')
const host = (u) => u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')
const site = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://virajdomadia.com').replace(/\/+$/, '')
const p = c.person

const contact = [
  [p.email, `mailto:${p.email}`], [p.phoneDisplay, `tel:${p.phone}`], [host(site), site],
  [host(p.github), p.github], ['linkedin.com/in/viraj-domadia', p.linkedin],
].map(([t, h]) => `<a href="${esc(h)}">${esc(t)}</a>`).join('<i>/</i>')

const jobs = c.experience.filter((e) => e.kind === 'job').map((e) => `
  <article class="item">
    <header><h3>${esc(e.title.split(' · ')[0])} <span class="org">${e.orgUrl ? `<a href="${esc(e.orgUrl)}">${esc(e.org)}</a>` : esc(e.org)}</span></h3><time>${ym(e.start)} – ${ym(e.end)}</time></header>
    <p>${esc(e.desc)}</p>
  </article>`).join('')

const projects = c.projects.map((pr) => `
  <article class="item">
    <header><h3>${esc(pr.title)} <span class="cat">${esc(pr.category)}</span></h3>
      <span class="links"><a href="${esc(pr.live)}">${esc(host(pr.live))}</a><i>·</i><a href="${esc(pr.repo)}">code</a></span></header>
    <ul>${pr.resume.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>
    <p class="chips">${pr.stack.map(esc).join('<i>·</i>')}</p>
  </article>`).join('')

const skills = c.resume.skills.map((g) => `<div class="sk"><b>${esc(g.label)}</b><span>${g.items.map(esc).join(', ')}</span></div>`).join('')
const edu = c.education.map((e) => `
  <div class="ed"><b>${esc(e.degree)}</b><span>${esc(e.school)}</span><time>${esc(e.years.replace('–', ' – '))}${e.note ? ` · ${esc(e.note)}` : ''}</time></div>`).join('')

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(p.name)} — Résumé</title><style>
@font-face { font-family: Display; src: url(${font('anybody-latin-variable.woff2')}) format('woff2'); font-weight: 100 900; font-stretch: 50% 150%; }
@font-face { font-family: Body; src: url(${font('instrument-sans-latin-variable.woff2')}) format('woff2'); font-weight: 400 700; font-stretch: 75% 100%; }
@font-face { font-family: Mono; src: url(${font('ibm-plex-mono-latin-500.woff2')}) format('woff2'); font-weight: 500; }
@page { size: A4; margin: 0; }
:root { --ink: #1F1B10; --acc: #1C3BFF; --sun: #FFC800; --cream: #F7E6A2; --muted: #6B6555; --line: #D9D3C2; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: 210mm; height: 297mm; }
body { font: 400 8.55pt/1.36 Body, sans-serif; color: var(--ink); -webkit-print-color-adjust: exact; print-color-adjust: exact; }
a { color: inherit; text-decoration: none; }
i { font-style: normal; color: var(--muted); padding: 0 .45em; }
.page { position: relative; height: 297mm; padding: 11mm 13mm 10mm; overflow: hidden; }
.page::before { content: ""; position: absolute; inset: 0 0 auto 0; height: 3.2mm; background: var(--acc); }
.page::after { content: ""; position: absolute; top: 0; right: 13mm; width: 26mm; height: 3.2mm; background: var(--sun); }

.top { padding-bottom: 3.2mm; border-bottom: 1.4pt solid var(--ink); }
.row { display: flex; justify-content: space-between; align-items: center; gap: 6mm; }
h1 { font: 800 29pt/.9 Display, sans-serif; font-stretch: 118%; letter-spacing: -.02em; text-transform: uppercase; }
h1 b { color: var(--acc); font-weight: 800; }
.role { margin-top: 2mm; font: 600 10.2pt/1.2 Body, sans-serif; }
.role span { color: var(--muted); font-weight: 400; }
.badge { font: 500 7pt/1 Mono, monospace; letter-spacing: .1em; text-transform: uppercase; background: var(--cream); padding: 2mm 2.6mm; border: .8pt solid var(--ink); white-space: nowrap; }
.badge::before { content: ""; display: inline-block; width: 1.6mm; height: 1.6mm; border-radius: 50%; background: #22A04E; margin-right: 1.6mm; vertical-align: .1mm; }
.contact { margin-top: 1.8mm; font: 500 7.3pt/1.4 Mono; white-space: nowrap, monospace; letter-spacing: .01em; }
.contact a:hover, .links a { text-decoration: underline; text-decoration-color: var(--line); text-underline-offset: 1.5pt; }

.summary { margin: 3.4mm 0 0; font-size: 9.2pt; line-height: 1.42; }
.summary b { font-weight: 600; background: linear-gradient(transparent 58%, var(--cream) 58%); }

section { display: grid; grid-template-columns: 27mm 1fr; gap: 0 5mm; padding-top: 2.8mm; margin-top: 2.8mm; border-top: .6pt solid var(--line); }
h2 { font: 600 7.6pt/1.3 Mono, monospace; letter-spacing: .04em; text-transform: uppercase; color: var(--acc); padding-top: .6mm; }
h2 small { display: block; color: var(--muted); letter-spacing: .06em; margin-top: 1mm; font-size: 6.6pt; text-transform: none; }
.item + .item { margin-top: 2.2mm; }
.item header { display: flex; justify-content: space-between; align-items: baseline; gap: 4mm; }
.ed + .ed, .sk + .sk { margin-top: .8mm; }
h3 { font: 700 9.6pt/1.25 Body, sans-serif; }
h3 .org, h3 .cat { font-weight: 400; color: var(--muted); margin-left: 1.2mm; }
h3 .org::before { content: "· "; }
time, .links { font: 500 7.2pt/1 Mono, monospace; color: var(--muted); white-space: nowrap; }
.links a { color: var(--acc); }
.item p { margin-top: .6mm; }
ul { margin-top: .6mm; padding-left: 3.4mm; }
li { margin-top: .3mm; }
li::marker { content: "▪  "; color: var(--acc); font-size: 7pt; }
.chips { font: 500 6.9pt/1.4 Mono, monospace; color: var(--muted); letter-spacing: .02em; }
.chips i { padding: 0 .35em; }

.sk { display: grid; grid-template-columns: 25mm 1fr; gap: 3mm; }
.sk b { font-weight: 600; }
.ed { display: grid; grid-template-columns: auto 1fr auto; gap: 2.4mm; align-items: baseline; }
.ed span { color: var(--muted); }
.ed time { text-align: right; }
.foot { position: absolute; left: 13mm; right: 13mm; bottom: 6.5mm; display: flex; justify-content: space-between; font: 500 6.6pt/1 Mono, monospace; color: var(--muted); letter-spacing: .05em; }
</style></head><body><div class="page">
  <div class="top">
    <div class="row"><h1>${esc(p.first)} <b>${esc(p.last)}</b></h1><span class="badge">Open to full-time &amp; freelance</span></div>
    <p class="role">${esc(p.role)} <span>· ${esc(p.city)}, ${esc(p.country)} · on-site or remote</span></p>
    <p class="contact">${contact}</p>
  </div>
  <p class="summary">${esc(c.resume.summary).replace('four full-stack products solo', '<b>four full-stack products solo</b>')}</p>
  <section><h2>Experience</h2><div>${jobs}</div></section>
  <section><h2>Projects<small>All live · v1–v4 complete · solo</small></h2><div>${projects}</div></section>
  <section><h2>Skills</h2><div>${skills}</div></section>
  <section><h2>Education</h2><div>${edu}<div class="ed"><b>Languages</b><span>${esc(p.languages.join(', '))}</span><time></time></div></div></section>
  <div class="foot"><span>${esc(host(site))} — case studies, live demos and code</span><span>${new Date().toISOString().slice(0, 10)}</span></div>
</div></body></html>`

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 2 })
await page.setContent(html, { waitUntil: 'load' })
await page.evaluate(() => document.fonts.ready)
// One page or fail: the content must fit, not spill.
const over = await page.evaluate(() => { const el = document.querySelector('.page'); return el.scrollHeight - el.clientHeight })
if (over > 0 && process.env.RESUME_PREVIEW) { await page.addStyleTag({ content: '.page{height:auto;overflow:visible}' }); await page.screenshot({ path: process.env.RESUME_PREVIEW, fullPage: true }) }
if (over > 0) { await browser.close(); throw new Error(`résumé overflows one A4 page by ${over}px — tighten the copy`) }
const foot = await page.evaluate(() => document.querySelector('.foot').getBoundingClientRect().top - document.querySelector('section:last-of-type').getBoundingClientRect().bottom)
if (foot < 4) { await browser.close(); throw new Error(`résumé content runs into the footer (${Math.round(foot)}px gap)`) }
await page.pdf({ path: 'public/Viraj-Domadia-Resume.pdf', format: 'A4', printBackground: true, preferCSSPageSize: true, tagged: true, outline: false })
if (process.env.RESUME_PREVIEW) await page.screenshot({ path: process.env.RESUME_PREVIEW, fullPage: true, scale: 'device' })
await browser.close()
console.log(`wrote public/Viraj-Domadia-Resume.pdf (${Math.round(foot)}px spare above the footer)`)
