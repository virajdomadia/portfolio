import { describe, it, expect } from 'vitest'
import { content } from '@/lib/content'
import { ContentSchema } from '@/lib/content-schema'

describe('content', () => {
  it('validates against its schema', () => { expect(() => ContentSchema.parse(content)).not.toThrow() })
  it('lists the four projects, each with a live URL and a public repo', () => {
    expect(content.projects).toHaveLength(4)
    expect(content.projects.map((p) => p.slug)).toEqual(['tripsmith', 'frontrow', 'pagecraft', 'platter'])
    for (const p of content.projects) {
      expect(p.live).toMatch(/^https:\/\/.+\.(vercel\.app|virajdomadia\.com)$/)
      expect(p.repo).toBe(`https://github.com/virajdomadia/${p.slug}`)
      // All four are complete through v4 (2026-12-07), each with a case-study page and two résumé lines.
      expect(p.status).toBe('v4 · complete')
      expect(p.detail, p.slug).toBeDefined()
      expect(p.detail!.versions.some((v) => v.name.startsWith('v4') && v.state === 'shipped'), p.slug).toBe(true)
      expect(p.resume).toHaveLength(2)
    }
  })
  it('has 30 tools across four layers with honest years (≤ 2)', () => {
    expect(content.tools).toHaveLength(30)
    expect(new Set(content.tools.map(t => t.layer))).toEqual(new Set(['client', 'server', 'data', 'tooling']))
    expect(Math.max(...content.tools.map(t => t.years))).toBeLessThanOrEqual(2)
  })
  it('states the verified facts and none of the retired claims', () => {
    const text = JSON.stringify(content)
    expect(content.person.city).toBe('Bengaluru')
    expect(content.experience[0].title).toBe('Software Engineer · Zapigo')
    expect(content.experience[1].title).toBe('IT Executive · Venus Vacations Pvt. Ltd')
    expect(content.person.phone).toBe('+918828091294')
    // Frontrow, Pagecraft and Platter stream over server-sent events, not WebSockets.
    expect(text).not.toContain('WebSockets')
    for (const retired of ['5 apps live', 'UI libraries for Accenture', 'Full Stack Developer', 'example.com', 'Mumbai, IN']) expect(text).not.toContain(retired)
    for (const alt of [content.about.photoAlt, content.hero.bgAlt, content.band.alt]) expect(alt).toMatch(/^Illustration/)
  })
  it('has four FAQ entries that mention Bengaluru and the phone', () => {
    expect(content.faq).toHaveLength(4)
    expect(content.faq.map(f => f.a).join(' ')).toMatch(/Bengaluru/)
    expect(content.faq.map(f => f.a).join(' ')).toContain('+91 88280 91294')
  })
})
