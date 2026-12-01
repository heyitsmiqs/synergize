import { HttpError } from '../middleware/routeErrors.js'

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character])
}

export async function sendActionEmail({ to, subject, heading, message, actionLabel, actionUrl }) {
  if (!process.env.EMAIL_API_KEY || !process.env.EMAIL_FROM) {
    if (process.env.NODE_ENV === 'development') {
      console.info(`${subject} for ${to}: ${actionUrl}`)
      return { delivered: false, debugUrl: actionUrl }
    }
    throw new HttpError(503, 'EMAIL_NOT_CONFIGURED', 'Email delivery is not configured.')
  }

  const safeHeading = escapeHtml(heading)
  const safeMessage = escapeHtml(message)
  const safeAction = escapeHtml(actionLabel)
  const safeUrl = escapeHtml(actionUrl)
  const html = `<main style="font-family:Arial,sans-serif;color:#203342"><h1>${safeHeading}</h1><p>${safeMessage}</p><p><a href="${safeUrl}" style="display:inline-block;padding:12px 20px;background:#3e97af;color:#fff;text-decoration:none;border-radius:8px">${safeAction}</a></p><p>If you did not request this, you can ignore this email.</p></main>`
  const endpoint = process.env.EMAIL_PROVIDER === 'brevo'
    ? 'https://api.brevo.com/v3/smtp/email'
    : 'https://api.resend.com/emails'
  const headers = { 'content-type': 'application/json' }
  const payload = process.env.EMAIL_PROVIDER === 'brevo'
    ? {
        sender: { email: process.env.EMAIL_FROM },
        to: [{ email: to }],
        subject,
        htmlContent: html,
      }
    : { from: process.env.EMAIL_FROM, to: [to], subject, html }

  headers[process.env.EMAIL_PROVIDER === 'brevo' ? 'api-key' : 'authorization'] =
    process.env.EMAIL_PROVIDER === 'brevo' ? process.env.EMAIL_API_KEY : `Bearer ${process.env.EMAIL_API_KEY}`

  const response = await fetch(endpoint, { method: 'POST', headers, body: JSON.stringify(payload) })
  if (!response.ok) {
    console.error(`Email provider request failed (${response.status}).`)
    throw new HttpError(502, 'EMAIL_DELIVERY_FAILED', 'The email could not be sent. Please try again later.')
  }
  return { delivered: true }
}
