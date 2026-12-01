import { ZodError } from 'zod'

export function validateRequest(schemas = {}) {
  return (req, res, next) => {
    try {
      for (const part of ['body', 'params', 'query']) {
        if (!schemas[part]) continue
        const parsed = schemas[part].parse(req[part])
        if (part === 'query') req.validatedQuery = parsed
        else req[part] = parsed
      }
      next()
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Please check the submitted information.',
            details: error.issues.map(({ path, message }) => ({ path: path.join('.'), message })),
          },
        })
      }
      return next(error)
    }
  }
}
