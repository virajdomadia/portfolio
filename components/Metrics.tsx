'use client'

import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import { withoutCheckedSite } from '@/lib/metrics'

/** Anonymous visit counts and page speed. No soft navigations: the free allowance is 10,000 events
 *  per 30 days for every site on the account. */
export function Metrics() {
  return (
    <>
      <Analytics beforeSend={withoutCheckedSite} />
      <SpeedInsights beforeSend={withoutCheckedSite} softNavs={false} />
    </>
  )
}
