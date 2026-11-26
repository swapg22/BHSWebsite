'use client'

import { useRowLabel } from '@payloadcms/ui'

/** Shows each picture card's title in the CMS list, instead of "Picture card 01". */
export function CardRowLabel() {
  const { data, rowNumber } = useRowLabel<{ title?: string }>()
  return <span>{data?.title || `Picture card ${String((rowNumber ?? 0) + 1).padStart(2, '0')}`}</span>
}
