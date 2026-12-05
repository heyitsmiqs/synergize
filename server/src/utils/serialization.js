export function serializeUser(user) {
  if (!user) return null
  const data = typeof user.toObject === 'function' ? user.toObject() : user
  return {
    id: String(data._id ?? data.id),
    email: data.email,
    username: data.username,
    firstName: data.firstName,
    middleName: data.middleName || '',
    lastName: data.lastName,
    suffix: data.suffix || '',
    nickname: data.nickname || '',
    gender: data.gender || '',
    birthdate: data.birthdate || null,
    address: data.address || '',
    profilePicture: data.profilePicture || { url: '', publicId: '' },
    preferredTheme: data.preferredTheme || 'system',
    emailVerified: Boolean(data.emailVerified),
    hasPassword: data.hasPassword !== false,
    authProvider: data.authProvider || 'local',
    googleLinked: Boolean(data.googleId),
    onboardingCompleted: Boolean(data.onboardingCompleted),
    defaultHomeId: data.defaultHomeId ? String(data.defaultHomeId) : null,
    privacyAcceptedAt: data.privacyAcceptedAt || null,
  }
}

export function serializeDocument(document) {
  if (!document) return null
  const data = typeof document.toObject === 'function' ? document.toObject() : document
  const { _id, __v, ...fields } = data
  return { id: String(_id ?? data.id), ...fields }
}
