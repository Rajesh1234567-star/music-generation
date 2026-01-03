/**
 * Utility functions for music generation
 */

/**
 * Format lyrics by normalizing line breaks
 */
export function formatLyrics(lyrics) {
  return lyrics
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0)
    .join('\n');
}

/**
 * Validate audio settings
 */
export function validateAudioSettings(audioSetting) {
  if (!audioSetting) {
    return null;
  }

  const valid = {};

  // Validate sample_rate (must be 22050, 44100, or 48000)
  if (audioSetting.sample_rate) {
    const validRates = [22050, 44100, 48000];
    if (validRates.includes(audioSetting.sample_rate)) {
      valid.sample_rate = audioSetting.sample_rate;
    }
  }

  // Validate bitrate (must be between 64000 and 320000)
  if (audioSetting.bitrate) {
    if (audioSetting.bitrate >= 64000 && audioSetting.bitrate <= 320000) {
      valid.bitrate = audioSetting.bitrate;
    }
  }

  // Validate format
  if (audioSetting.format && ['mp3', 'wav'].includes(audioSetting.format)) {
    valid.format = audioSetting.format;
  }

  return Object.keys(valid).length > 0 ? valid : null;
}

/**
 * Convert hex string to Buffer
 */
export function hexToBuffer(hex) {
  return Buffer.from(hex, 'hex');
}

/**
 * Validate prompt length (10-2000 characters)
 */
export function validatePrompt(prompt) {
  if (!prompt || typeof prompt !== 'string') {
    return { valid: false, error: 'Prompt is required' };
  }

  const trimmed = prompt.trim();
  if (trimmed.length < 10) {
    return { valid: false, error: 'Prompt must be at least 10 characters' };
  }

  if (trimmed.length > 2000) {
    return { valid: false, error: 'Prompt must be at most 2000 characters' };
  }

  return { valid: true };
}

/**
 * Validate lyrics length (10-3000 characters)
 */
export function validateLyrics(lyrics) {
  if (!lyrics || typeof lyrics !== 'string') {
    return { valid: false, error: 'Lyrics are required' };
  }

  const trimmed = lyrics.trim();
  if (trimmed.length < 10) {
    return { valid: false, error: 'Lyrics must be at least 10 characters' };
  }

  if (trimmed.length > 3000) {
    return { valid: false, error: 'Lyrics must be at most 3000 characters' };
  }

  return { valid: true };
}

/**
 * Parse MiniMax API error and convert to user-friendly message
 */
export function parseMinimaxError(error) {
  if (!error) {
    return { statusCode: 500, message: 'Unknown error occurred' };
  }

  const statusCode = error.base_resp?.status_code || error.status_code || 500;
  const statusMsg = error.base_resp?.status_msg || error.status_msg || 'Unknown error';

  // Map known error codes to HTTP status codes
  const errorCodeMap = {
    1004: 401, // Authentication failed
    1002: 429, // Rate limit
    1008: 402, // Insufficient balance
    1026: 400, // Content flagged
  };

  const httpStatusCode = errorCodeMap[statusCode] || 500;

  // User-friendly error messages
  const errorMessages = {
    1004: 'Authentication failed. Please check your API key.',
    1002: 'Rate limit exceeded. Please try again later.',
    1008: 'Insufficient API balance. Please contact support.',
    1026: 'Content flagged. Please modify your prompt or lyrics.',
  };

  const message = errorMessages[statusCode] || statusMsg;

  return { statusCode: httpStatusCode, message };
}

