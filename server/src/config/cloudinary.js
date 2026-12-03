import { randomUUID } from 'node:crypto'
import { v2 as cloudinary } from 'cloudinary'

export const uploadAvatar = (buffer) => {
  // Configure at call time so serverless/local dotenv initialization order cannot
  // leave the SDK holding empty credentials from module import time.
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME?.trim(),
    api_key: process.env.CLOUDINARY_API_KEY?.trim(),
    api_secret: process.env.CLOUDINARY_API_SECRET?.trim(),
  })

  return new Promise((resolve, reject) => {
    const upload = cloudinary.uploader.upload_stream(
      {
        resource_type: 'image',
        folder: 'synergize/avatars',
        public_id: `avatar-${randomUUID()}`,
        overwrite: false,
        transformation: [{ width: 256, height: 256, crop: 'fill', gravity: 'auto' }],
      },
      (error, result) => (error ? reject(error) : resolve(result)),
    )
    upload.on('error', reject)
    upload.end(buffer)
  })
}

export default cloudinary
