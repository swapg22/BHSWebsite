import type { EmailAdapter } from 'payload'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'

/**
 * With SMTP configured, emails are sent for real. Without it (local review), they are captured
 * in the "Email outbox" collection so every journey can be checked without sending anything.
 */
const outboxAdapter: EmailAdapter = ({ payload }) => ({
  name: 'bhs-outbox',
  defaultFromAddress: process.env.EMAIL_FROM || 'no-reply@bharathindusamaj.co.uk',
  defaultFromName: 'Bharat Hindu Samaj',
  sendEmail: async (message) => {
    const to = Array.isArray(message.to) ? message.to.map(String).join(', ') : String(message.to ?? '')
    await payload.create({
      collection: 'email-outbox',
      data: { to, subject: String(message.subject ?? ''), html: String(message.html ?? message.text ?? '') },
      overrideAccess: true,
      context: { skipAudit: true },
    })
    payload.logger.info(`[email captured] to=${to} subject="${message.subject}"`)
    return { captured: true }
  },
})

export function emailAdapter() {
  // Only the live site sends real email; local preview and tests always use the outbox, even with SMTP in .env
  if (process.env.SMTP_HOST && process.env.NODE_ENV === 'production') {
    return nodemailerAdapter({
      defaultFromAddress: process.env.EMAIL_FROM || 'no-reply@bharathindusamaj.co.uk',
      defaultFromName: 'Bharat Hindu Samaj',
      transportOptions: {
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        // Port 465 is TLS from the start; on 587 the connection must upgrade to TLS or the email is not sent
        secure: Number(process.env.SMTP_PORT) === 465,
        requireTLS: Number(process.env.SMTP_PORT) !== 465,
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      },
    })
  }
  return outboxAdapter
}
