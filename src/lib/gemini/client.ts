import { GoogleGenAI } from '@google/genai'

// Updated free-tier Gemini model (Gemini 3.8 Flash)
export const GEMINI_FREE_MODEL =
  process.env.GEMINI_MODEL || 'gemini-3.8-flash'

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
