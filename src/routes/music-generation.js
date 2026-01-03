/**
 * Music Generation API Route
 * 
 * Simple API endpoint for music generation using the MiniMax API.
 * No authentication/login required - just prompt, lyrics, and API key.
 */

import express from 'express';
import { validateMusicRequest } from '../utils/validation.js';
import { parseMinimaxError } from '../utils/music-utils.js';
import { CORS_HEADERS } from '../middleware/cors.js';
import { asyncHandler } from '../middleware/error-handler.js';

const router = express.Router();

// Constants
const MINIMAX_API_URL = process.env.MINIMAX_API_URL || 'https://api.minimax.io';
// API key can be from env var or request header
const MINIMAX_API_KEY = process.env.MINIMAX_API_KEY?.trim();

/**
 * POST /api/music-generation
 * Generate music from text prompt and lyrics
 */
router.post('/', asyncHandler(async (req, res) => {
  const body = req.body;

  // STEP 1: VALIDATION - Only validate prompt and lyrics (no login/email required)
  const validationResult = validateMusicRequest(body);
  if (!validationResult.valid) {
    return res.status(400).json({
      error: {
        message: validationResult.error,
        statusCode: 400,
      },
    });
  }

  // STEP 5: PREPARE MINIMAX API REQUEST
  const { prompt, lyrics, audio_setting } = body;
  const minimaxRequest = {
    model: body.model || 'music-2.0',
    prompt: prompt.trim(),
    lyrics: lyrics.trim(),
    stream: body.stream || false,
    output_format: body.output_format || 'hex',
    audio_setting: audio_setting || {
      sample_rate: 44100,
      bitrate: 256000,
      format: 'mp3',
    },
  };

  // STEP 6: CALL MINIMAX API
  // API key comes only from environment variable (no need to pass in request)
  const apiKey = process.env.MINIMAX_API_KEY?.trim() || MINIMAX_API_KEY;
  
  if (!apiKey) {
    return res.status(500).json({
      error: {
        message: 'API key is not configured. Please set MINIMAX_API_KEY in environment variables.',
        statusCode: 500,
      },
    });
  }

  let response;
  try {
    response = await fetch(`${MINIMAX_API_URL}/v1/music_generation`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey.trim()}`,
      },
      body: JSON.stringify(minimaxRequest),
    });
  } catch (error) {
    console.error('MiniMax API request failed:', error);
    return res.status(500).json({
      error: {
        message: 'Failed to connect to music generation service',
        statusCode: 500,
      },
    });
  }

  // Handle API errors
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const { statusCode, message } = parseMinimaxError(errorData);
    
    return res.status(statusCode).json({
      error: {
        message,
        statusCode,
      },
      trace_id: errorData.trace_id,
    });
  }

  // STEP 7: HANDLE RESPONSE (Two paths: streaming vs non-streaming)
  const stream = minimaxRequest.stream;

  if (stream) {
    // Path A: Streaming Response

    // Pass through stream chunks
    Object.entries(CORS_HEADERS).forEach(([key, value]) => {
      res.setHeader(key, value);
    });
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    // Pipe the response stream to Express response
    if (response.body) {
      // Convert ReadableStream to Node.js stream
      const reader = response.body.getReader();

      const pump = async () => {
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) {
              res.end();
              break;
            }
            res.write(value);
          }
        } catch (error) {
          console.error('Stream error:', error);
          res.end();
        }
      };

      pump();
    } else {
      res.end();
    }

    return;
  } else {
    // Path B: Non-Streaming Response
    // Wait for complete response
    const musicData = await response.json();

    // RETURN RESPONSE

    res.set(CORS_HEADERS);
    return res.json(musicData);
  }
}));

/**
 * OPTIONS /api/music-generation
 * Handle CORS preflight requests
 */
router.options('/', (req, res) => {
  res.set(CORS_HEADERS);
  res.sendStatus(200);
});

export default router;

