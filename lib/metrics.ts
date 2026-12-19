/** Web Analytics and Speed Insights never see which website a visitor checked (`/tools/website-checkup?url=`). */
export function withoutCheckedSite<T extends { url: string }>(event: T): T {
  const url = new URL(event.url)
  url.searchParams.delete('url')
  return { ...event, url: url.toString() }
}
