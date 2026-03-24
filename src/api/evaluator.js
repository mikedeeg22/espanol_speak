import Anthropic from '@anthropic-ai/sdk'
import { ANTHROPIC_API_KEY } from '../config.js'

const client = new Anthropic({
  apiKey: ANTHROPIC_API_KEY,
  dangerouslyAllowBrowser: true,
})

/**
 * Evaluate a learner's Spanish response against an English prompt.
 *
 * @param {object} params
 * @param {string} params.englishPrompt   - The original English phrase
 * @param {string} params.spanishResponse - What the learner said in Spanish
 * @param {'beginner'|'intermediate'} params.difficulty
 * @returns {Promise<string>} Friendly tutor feedback
 */
export async function evaluateResponse({ englishPrompt, spanishResponse, difficulty = 'beginner' }) {
  const response = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    messages: [
      {
        role: 'user',
        content: `You are a friendly, patient Spanish language tutor helping a ${difficulty}-level learner practice spoken Spanish.

The learner was given this English prompt and asked to respond in Spanish:
Prompt: "${englishPrompt}"

The learner's Spanish response (transcribed from speech):
"${spanishResponse}"

Please give brief, encouraging feedback. Structure it like this:

**What you got right:** (acknowledge correct elements — grammar, vocabulary, meaning)

**Suggestions:** (point out any errors with gentle corrections and a short explanation of why; if none, say so)

**A more natural way to say it:** (give a polished native-sounding version, only if theirs needs improvement)

**Keep it up!** (one short encouraging sentence)

Be concise. Don't be overly effusive. Treat them like an intelligent adult who wants real feedback.`,
      },
    ],
  })

  return response.content[0].text.trim()
}
