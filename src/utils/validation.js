/**
 * Validation utilities
 */

import { validatePrompt, validateLyrics } from './music-utils.js';

/**
 * Validate that MINIMAX_API_KEY exists
 */
export function validateMinimaxApiKey() {
  if (!process.env.MINIMAX_API_KEY) {
    throw new Error('MINIMAX_API_KEY is not configured');
  }
}

/**
 * Validate music generation request body
 */
export function validateMusicRequest(body) {
  const { prompt, lyrics } = body;

  // Validate prompt
  const promptValidation = validatePrompt(prompt);
  if (!promptValidation.valid) {
    return {
      valid: false,
      error: promptValidation.error,
    };
  }

  // Validate lyrics
  const lyricsValidation = validateLyrics(lyrics);
  if (!lyricsValidation.valid) {
    return {
      valid: false,
      error: lyricsValidation.error,
    };
  }

  return { valid: true };
}

