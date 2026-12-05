import { z } from 'zod'

const objectId = z.string().regex(/^[\da-f]{24}$/i, 'Expected a MongoDB id.')
const month = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Use YYYY-MM for a month.')
const utility = z.enum(['electricity', 'water'])
const password = z.string().min(8).regex(/[a-z]/).regex(/[A-Z]/).regex(/[^A-Za-z0-9]/)
const positiveNumber = z.coerce.number().finite().positive()

export const idParams = z.object({ homeId: objectId })
export const recordParams = (key) => z.object({ [key]: objectId })

export const registrationBody = z.object({
  email: z.string().trim().email().max(254),
  verificationToken: z.string().min(32).max(512),
  username: z.string().trim().min(3).max(30).regex(/^[a-zA-Z0-9_.-]+$/),
  password,
  firstName: z.string().trim().min(1).max(80),
  middleName: z.string().trim().max(80).optional().default(''),
  lastName: z.string().trim().min(1).max(80),
  suffix: z.string().trim().max(20).optional().default(''),
  gender: z.enum(['female', 'male', 'non-binary', 'prefer-not-to-say']).optional(),
  birthdate: z.coerce.date().optional(),
  address: z.string().trim().max(300).optional().default(''),
  privacyAccepted: z.boolean().optional().default(false),
})
export const registrationVerificationBody = z.object({ email: z.string().trim().email().max(254) })

export const loginBody = z.object({
  identifier: z.string().trim().min(1).max(254),
  password: z.string().min(1).max(256),
  remember: z.boolean().default(false),
})

export const googleAuthBody = z.object({
  credential: z.string().min(10).max(4096),
  remember: z.boolean().default(true),
})

export const tokenBody = z.object({ token: z.string().min(32).max(512) })
export const forgotPasswordBody = z.object({ identifier: z.string().trim().min(1).max(254) })
export const resetPasswordBody = tokenBody.extend({ password })

export const profileBody = z.object({
  firstName: z.string().trim().min(1).max(80).optional(),
  middleName: z.string().trim().max(80).optional(),
  lastName: z.string().trim().min(1).max(80).optional(),
  suffix: z.string().trim().max(20).optional(),
  nickname: z.string().trim().max(50).optional(),
  username: z.string().trim().min(3).max(30).regex(/^[a-zA-Z0-9_.-]+$/).optional(),
  gender: z.enum(['female', 'male', 'non-binary', 'prefer-not-to-say']).optional(),
  birthdate: z.coerce.date().optional(),
  address: z.string().trim().max(300).optional(),
  preferredTheme: z.enum(['light', 'dark', 'system']).optional(),
  onboardingCompleted: z.boolean().optional(),
  privacyAccepted: z.literal(true).optional(),
}).refine((value) => Object.keys(value).length > 0, 'At least one profile field is required.')

export const passwordChangeBody = z.object({ currentPassword: z.string().min(1).optional(), newPassword: password })
export const deleteAccountBody = z.object({
  password: z.string().min(1).optional(),
  confirmEmail: z.string().trim().email().optional(),
}).refine((value) => Boolean(value.password || value.confirmEmail), 'Confirmation is required.')
export const restartOnboardingBody = z.object({
  password: z.string().min(1).optional(),
  confirmEmail: z.string().trim().email().optional(),
}).refine((value) => Boolean(value.password || value.confirmEmail), 'Confirmation is required.')
export const emailChangeBody = z.object({ email: z.string().email().max(254) })

export const homeBody = z.object({
  name: z.string().trim().min(1).max(100),
  occupants: z.coerce.number().int().min(1).max(100),
  size: z.object({ value: z.coerce.number().nonnegative().max(100000), unit: z.literal('sqm') }).optional(),
  address: z.string().trim().max(300).optional(),
  electricityEnabled: z.boolean().default(true),
  waterEnabled: z.boolean().default(true),
  electricityProviderId: objectId.nullable().optional(),
  waterProviderId: objectId.nullable().optional(),
  preferences: z.object({ goal: z.enum(['lower_bill', 'balanced', 'comfort']).optional(), notes: z.string().max(1000).optional() }).optional(),
})
export const homePatchBody = homeBody.partial().refine((value) => Object.keys(value).length > 0)

const applianceFields = {
  catalogId: objectId.nullable().optional(),
  name: z.string().trim().min(1).max(100).optional(),
  category: z.enum(['cooling', 'kitchen', 'lighting', 'entertainment', 'laundry', 'other']).optional(),
  imageUrl: z.string().url().optional().or(z.literal('')),
  quantity: z.coerce.number().int().min(1).max(1000),
  ratedWatts: positiveNumber.max(100000).optional(),
  hoursPerDay: z.coerce.number().min(0).max(24).optional(),
  daysPerWeek: z.coerce.number().min(0).max(7).optional(),
  dutyCycle: z.coerce.number().min(0).max(1).default(1),
  settings: z.record(z.string(), z.unknown()).optional().default({}),
  preferences: z.record(z.string(), z.unknown()).optional().default({}),
}
export const applianceBody = z.object(applianceFields).superRefine((value, context) => {
  if (value.catalogId) return
  for (const field of ['name', 'category', 'ratedWatts', 'hoursPerDay', 'daysPerWeek']) {
    if (value[field] === undefined) {
      context.addIssue({ code: 'custom', path: [field], message: 'This field is required for a custom appliance.' })
    }
  }
})
export const appliancePatchBody = z.object({ ...applianceFields, quantity: applianceFields.quantity.optional() })
  .partial()
  .refine((value) => Object.keys(value).length > 0)

export const waterActivityBody = z.object({
  type: z.enum(['shower', 'toilet', 'laundry', 'dishwashing', 'cooking_drinking', 'garden', 'cleaning', 'vehicle', 'other']),
  name: z.string().trim().min(1).max(120),
  litersPerUse: positiveNumber.max(100000),
  usesPerDay: z.coerce.number().min(0).max(1000),
  daysPerWeek: z.coerce.number().min(0).max(7).optional(),
  perPerson: z.boolean().default(false),
  settings: z.record(z.string(), z.unknown()).optional().default({}),
})
export const waterActivityPatchBody = waterActivityBody.partial().refine((value) => Object.keys(value).length > 0)

export const utilityQuery = z.object({ type: utility.optional() })
export const rateBody = z.object({
  type: utility,
  effectiveMonth: month,
  ratePerUnit: positiveNumber.max(100000),
  tiers: z.array(z.object({ upToM3: positiveNumber, ratePerM3: positiveNumber })).optional(),
  note: z.string().trim().max(500).optional(),
})
export const rateSyncBody = z.object({ type: utility, fromMonth: month.optional() })

export const billBody = z.object({
  type: utility,
  billingMonth: month,
  consumption: positiveNumber.max(100000000),
  amountPhp: z.coerce.number().nonnegative().max(1000000000),
  notes: z.string().trim().max(1000).optional(),
})
export const billPatchBody = billBody.partial().refine((value) => Object.keys(value).length > 0)

export const advisorMessageBody = z.object({
  question: z.string().trim().min(1).max(4000),
  conversationId: objectId.optional(),
})
export const inviteBody = z.object({ email: z.string().email().max(254) })
export const inviteAcceptBody = z.object({ token: z.string().min(32).max(512) })
