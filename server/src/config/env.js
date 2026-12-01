import 'dotenv/config'
import { z } from 'zod'

const environmentSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  CLIENT_URL: z.string().url().default('http://localhost:5173'),
  MONGODB_URI: z
    .string()
    .trim()
    .min(1, 'MONGODB_URI is required')
    .refine((value) => /^mongodb(?:\+srv)?:\/\//.test(value), 'MONGODB_URI must be a MongoDB connection string'),
  MONGODB_SERVER_SELECTION_TIMEOUT_MS: z.coerce.number().int().min(1000).max(120000).default(10000),
  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  ACCESS_TOKEN_TTL_MINUTES: z.coerce.number().int().min(1).max(60).default(15),
  REFRESH_TOKEN_TTL_DAYS: z.coerce.number().int().min(1).max(90).default(30),
  SESSION_TTL_HOURS: z.coerce.number().int().min(1).max(168).default(24),
  EMAIL_PROVIDER: z.enum(['resend', 'brevo']).default('resend'),
  EMAIL_API_KEY: z.string().optional().default(''),
  EMAIL_FROM: z.string().optional().default(''),
  AI_API_KEY: z.string().optional().default(''),
  AI_MODEL: z.string().trim().min(1).default('gemini-2.5-flash'),
})

export function loadConfig(environment = process.env) {
  return environmentSchema.parse(environment)
}

export const config = loadConfig()
