export class HttpError extends Error {
  constructor(status, code, message, details) {
    super(message)
    this.name = 'HttpError'
    this.status = status
    this.code = code
    this.details = details
  }
}

export function notFoundHandler(_req, res) {
  res.status(404).json({ error: { code: 'NOT_FOUND', message: 'The requested API route was not found.' } })
}

export function errorHandler(error, _req, res, next) {
  if (res.headersSent) return next(error)

  if (error?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { code: 'INVALID_JSON', message: 'The request body must contain valid JSON.' } })
  }

  if (error?.type === 'entity.too.large') {
    return res.status(413).json({ error: { code: 'PAYLOAD_TOO_LARGE', message: 'The request body is too large.' } })
  }

  if (error?.name === 'MulterError') {
    const tooLarge = error.code === 'LIMIT_FILE_SIZE'
    return res.status(tooLarge ? 413 : 400).json({
      error: {
        code: tooLarge ? 'PAYLOAD_TOO_LARGE' : 'INVALID_UPLOAD',
        message: tooLarge ? 'Profile images must be 2 MB or smaller.' : 'The upload could not be processed.',
      },
    })
  }

  if (error instanceof HttpError) {
    return res.status(error.status).json({
      error: {
        code: error.code,
        message: error.message,
        ...(error.details ? { details: error.details } : {}),
      },
    })
  }

  if (error?.name === 'ValidationError') {
    const details = Object.values(error.errors || {}).map(({ path, message }) => ({ path, message }))
    return res.status(400).json({
      error: { code: 'VALIDATION_ERROR', message: 'Please check the submitted information.', details },
    })
  }

  if (error?.code === 11000) {
    return res.status(409).json({ error: { code: 'CONFLICT', message: 'A record with that value already exists.' } })
  }

  if (error?.name === 'CastError') {
    return res.status(400).json({ error: { code: 'INVALID_ID', message: 'A supplied record id is invalid.' } })
  }

  console.error('Unhandled API error:', error?.name || 'Error')
  return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Something went wrong.' } })
}
