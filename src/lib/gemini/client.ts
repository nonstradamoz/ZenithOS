import { GoogleGenAI } from '@google/genai'

// Updated free-tier Gemini models
export const GEMINI_FREE_MODEL =
  process.env.GEMINI_MODEL || 'gemini-3.8-flash'

export const GEMINI_FAST_MODEL =
  process.env.GEMINI_FAST_MODEL || 'gemini-3.5-flash-lite'

let cachedClient: GoogleGenAI | null = null

export function getGeminiClient(): GoogleGenAI {
  if (cachedClient) return cachedClient

  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY
  if (!apiKey) {
    throw new Error(
      'Missing GEMINI_API_KEY (or GOOGLE_API_KEY) environment variable'
    )
  }

  cachedClient = new GoogleGenAI({ apiKey })
  return cachedClient
}
