import { randomUUID } from 'node:crypto'
import { v2 as cloudinary } from 'cloudinary'

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

export const uploadAvatar = (buffer) =>
  new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          folder: 'synergize/avatars',
          public_id: `avatar-${randomUUID()}`,
          overwrite: false,
          transformation: [{ width: 256, height: 256, crop: 'fill', gravity: 'face' }],
        },
        (err, result) => (err ? reject(err) : resolve(result)),
      )
      .end(buffer)
  })

export default cloudinary
