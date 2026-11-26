'use client'

import { PublishButton, useAuth } from '@payloadcms/ui'

/**
 * Only the administrator can publish, so only they see "Publish changes". Editors see "Save draft"
 * and the "Ready for review" tick box instead of a button that would only show an error.
 */
export function ApproverPublishButton(props: Parameters<typeof PublishButton>[0]) {
  const { user } = useAuth<{ roles?: string[] }>()
  if (!user?.roles?.includes('administrator')) return null
  return <PublishButton {...props} />
}
