import { useState } from 'react'

export default function ProfileAvatar({ profile, sizeClassName = 'size-11', className = '', alt }) {
  const imageUrl = profile?.profilePicture?.url || ''
  const [failedUrl, setFailedUrl] = useState('')
  const name = [profile?.firstName, profile?.lastName].filter(Boolean).join(' ')
  const label = alt || (name ? `${name}'s profile photo` : 'Profile photo')

  if (imageUrl && failedUrl !== imageUrl) {
    return (
      <img
        className={`${sizeClassName} shrink-0 rounded-full object-cover ${className}`.trim()}
        src={imageUrl}
        alt={label}
        onError={() => setFailedUrl(imageUrl)}
      />
    )
  }

  const initial = profile?.firstName?.[0]?.toUpperCase() || profile?.email?.[0]?.toUpperCase() || 'J'
  return (
    <span
      className={`${sizeClassName} grid shrink-0 place-items-center rounded-full bg-accent text-base font-semibold text-body ${className}`.trim()}
      role="img"
      aria-label={label}
    >
      {initial}
    </span>
  )
}
