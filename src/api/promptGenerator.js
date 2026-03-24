import Anthropic from '@anthropic-ai/sdk'
import { ANTHROPIC_API_KEY } from '../config.js'

const client = new Anthropic({
  apiKey: ANTHROPIC_API_KEY,
  dangerouslyAllowBrowser: true,
})

const DIFFICULTY_INSTRUCTIONS = {
  beginner: `Use simple, everyday vocabulary suitable for a complete beginner.
Stick to present tense and basic sentence structures.
Topics: greetings, simple descriptions, basic needs, everyday objects.`,

  intermediate: `Use intermediate vocabulary and varied grammar.
May include past tense (preterite/imperfect), common idioms, and more complex structures.
Topics: opinions, experiences, plans, describing people/places, everyday situations.`,
}

/**
 * Generate a Spanish practice prompt.
 *
 * @param {object} options
 * @param {'beginner'|'intermediate'} options.difficulty
 * @param {string} [options.setting]       - Future: e.g. 'restaurant', 'travel'
 * @param {string} [options.grammarFocus]  - Future: e.g. 'preterite', 'ser vs estar'
 * @param {string} [options.topicTheme]    - Future: e.g. 'food', 'family'
 * @param {number} [options.duolingoLevel] - Future: numeric Duolingo level
 * @param {string[]} recentPhrases - Prompts used recently this session to avoid repeats
 * @returns {Promise<string>} English phrase for the user to translate/respond to in Spanish
 */
export async function generatePrompt(options = {}, recentPhrases = []) {
  const {
    difficulty = 'beginner',
    // Future options (UI not yet built):
    // setting,
    // grammarFocus,
    // topicTheme,
    // duolingoLevel,
  } = options

  const avoidSection =
    recentPhrases.length > 0
      ? `\n\nDo NOT repeat any of these recently used phrases:\n${recentPhrases.map(p => `- "${p}"`).join('\n')}`
      : ''

  const response = await client.messages.create({
    model: 'claude-haiku-4-5',
    max_tokens: 256,
    messages: [
      {
        role: 'user',
        content: `Generate a single natural English phrase or sentence for Spanish speaking practice.

Level: ${difficulty}
${DIFFICULTY_INSTRUCTIONS[difficulty]}

The phrase should feel conversational and everyday — e.g., describing your day, ordering food,
talking about weekend plans, meeting someone, expressing preferences.

Return ONLY the English phrase. No quotes, no explanation, no extra text.${avoidSection}`,
      },
    ],
  })

  return response.content[0].text.trim()
}
