import { describe, expect, it } from 'vitest'
import { withoutCheckedSite } from '@/lib/metrics'

describe('withoutCheckedSite', () => {
  it("drops the website a visitor checked, and keeps where they came from", () => {
    expect(withoutCheckedSite({ type: 'pageview', url: 'https://virajdomadia.com/tools/website-checkup?url=kaapicorner.in&utm_source=whatsapp' }))
      .toEqual({ type: 'pageview', url: 'https://virajdomadia.com/tools/website-checkup?utm_source=whatsapp' })
  })
  it('leaves other addresses alone', () => {
    const event = { url: 'https://virajdomadia.com/projects/tripsmith?utm_source=resume' }
    expect(withoutCheckedSite(event)).toEqual(event)
  })
})
