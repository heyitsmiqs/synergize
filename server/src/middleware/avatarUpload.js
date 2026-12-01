import multer from 'multer'
import { HttpError } from './routeErrors.js'

const acceptedTypes = new Set(['image/jpeg', 'image/png', 'image/webp'])

export const avatarUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
  fileFilter(_req, file, callback) {
    if (!acceptedTypes.has(file.mimetype)) {
      return callback(new HttpError(400, 'INVALID_IMAGE_TYPE', 'Upload a JPEG, PNG, or WebP image.'))
    }
    return callback(null, true)
  },
}).single('avatar')
