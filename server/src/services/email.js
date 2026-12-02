import { HttpError } from '../middleware/routeErrors.js'
import nodemailer from 'nodemailer'

let gmailTransporter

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
  const user = process.env.GMAIL_USER
  const appPassword = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, '')
  if (!user || !appPassword) {
    if (process.env.NODE_ENV === 'development') {
      console.info(`${subject} for ${to}: ${actionUrl}`)
      return { delivered: false, debugUrl: actionUrl }
    }
    throw new HttpError(503, 'EMAIL_NOT_CONFIGURED', 'Gmail SMTP is not configured.')
  }

  const safeHeading = escapeHtml(heading)
  const safeMessage = escapeHtml(message)
  const safeAction = escapeHtml(actionLabel)
  const safeUrl = escapeHtml(actionUrl)
  const html = `<main style="font-family:Arial,sans-serif;color:#203342"><h1>${safeHeading}</h1><p>${safeMessage}</p><p><a href="${safeUrl}" style="display:inline-block;padding:12px 20px;background:#3e97af;color:#fff;text-decoration:none;border-radius:8px">${safeAction}</a></p><p>If you did not request this, you can ignore this email.</p></main>`
  gmailTransporter ||= nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    connectionTimeout: 15_000,
    greetingTimeout: 15_000,
    socketTimeout: 25_000,
    auth: { user, pass: appPassword },
  })

  try {
    const result = await gmailTransporter.sendMail({
      from: process.env.GMAIL_FROM || user,
      to,
      subject,
      html,
    })
    return { delivered: true, messageId: result.messageId }
  } catch (error) {
    const failureCode = error?.code || error?.responseCode || error?.name || 'unknown'
    console.error(`Gmail SMTP delivery failed (${failureCode}).`)
    throw new HttpError(502, 'EMAIL_DELIVERY_FAILED', 'Gmail SMTP could not send the email. Check the Gmail address and app password, then try again.')
  }
}
