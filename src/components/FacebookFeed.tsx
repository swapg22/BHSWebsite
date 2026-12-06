'use client'

import { useEffect, useRef, useState } from 'react'
import { getCookieChoice } from '@/components/layout/CookieNotice'

/** Facebook's page plugin sets Facebook cookies, so it loads only after cookies are accepted or on request. */
export function FacebookFeed({ pageUrl }: { pageUrl: string }) {
  const [width, setWidth] = useState<number | null>(null)
  const box = useRef<HTMLDivElement>(null)
  // Facebook draws the feed at a fixed width (180–500px), so match the space available
  const show = () => setWidth(Math.max(180, Math.min(500, Math.floor(box.current?.clientWidth ?? 500))))

  useEffect(() => {
    // the saved cookie choice only exists in the browser
    if (getCookieChoice() === 'accepted') show()
  }, [])

  const src = `https://www.facebook.com/plugins/page.php?${new URLSearchParams({ href: pageUrl, tabs: 'timeline', width: String(width), height: '640', small_header: 'true', adapt_container_width: 'true', hide_cover: 'false', show_facepile: 'false' })}`

  return (
    <div ref={box} className="mx-auto w-full max-w-[500px]">
      {width ? (
        <iframe src={src} title="Latest posts from the Bharat Hindu Samaj Facebook page" width={width} height="640" className="mx-auto block max-w-full rounded-2xl border border-ivory-300 bg-white" loading="lazy" />
      ) : (
        <div className="rounded-2xl border border-ivory-300 bg-white p-6 text-center">
          <p className="text-charcoal-700">See our latest photos and news from Facebook. Showing them lets Facebook set its own cookies.</p>
          <button type="button" onClick={show} className="mt-4 inline-flex min-h-11 items-center rounded-full bg-kumkum-700 px-5 font-semibold text-white hover:bg-kumkum-800">
            Show Facebook posts
          </button>
        </div>
      )}
      <p className="mt-3 text-center text-sm">
        <a href={pageUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-kumkum-800 underline">
          Open our Facebook page<span className="sr-only"> (opens in a new tab)</span>
        </a>
      </p>
    </div>
  )
}
