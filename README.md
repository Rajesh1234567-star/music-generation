# Music Generation API

A Node.js Express API server for generating music from text prompts and lyrics using the MiniMax AI API.

## Features

- 🎵 Music generation from text prompts and lyrics
- 💳 Credit system with automatic checking and deduction
- 👥 Team member billing support (charges team admin)
- 🔄 Streaming and non-streaming response modes
- ✅ Comprehensive request validation
- 🛡️ Error handling and CORS support
- 📊 Team spending tracking

## Installation

1. **Clone the repository** (or navigate to the project directory)

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   Create a `.env` file in the root directory:
   ```env
   MINIMAX_API_KEY=eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJHcm91cE5hbWUiOiJNaWNoYWVsIEZsZW1taW5nIiwiVXNlck5hbWUiOiJNaWNoYWVsIEZsZW1taW5nIiwiQWNjb3VudCI6IiIsIlN1YmplY3RJRCI6IjE5ODc3MzcxNjkxNzA1Mzg5MDIiLCJQaG9uZSI6IiIsIkdyb3VwSUQiOiIxOTg3NzM3MTY5MTY2MzQwNTAyIiwiUGFnZU5hbWUiOiIiLCJNYWlsIjoibWNmbGVtbWluZzAwN0BnbWFpbC5jb20iLCJDcmVhdGVUaW1lIjoiMjAyNS0xMi0yMCAwOTo0MjozNSIsIlRva2VuVHlwZSI6MSwiaXNzIjoibWluaW1heCJ9.rDoyWljx8R05h-Av0Zr0ozgqbwAxn-BGUnHMbChuy_U_osrg0ku-9kS_EhAdsvLBZqp-IoODzLNEOcFPBcZQ-EJ_pS-jcDoeHHhjsZmoeWO7v1-c3eyocaZuY1ROHa0f8LIIGf4vGMVNRCLDzDrfrznWOfAvvKc2z7VKfYAFhl5BF-wYVwcSfQrx4ERmxsZw3JI-3D1mI_1iBL5VzJm7rBCPRxVEbWCvAsMi0YYnZb80wKSChYcWDa4UfuwA1uOpckskCqmNqIinuVOkihbhzA1Aa0dFuZumoXEYQEK8NdIkW5mRVN5rtrkHUBCEzyPLY40YCY1uDMKJaf9kjv6UnA
   MINIMAX_API_URL=https://api.minimax.io
   PORT=3000
   NODE_ENV=development
   ```

## Usage

### Start the server

**Development mode (with auto-reload):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

The server will start on `http://localhost:3000` (or the port specified in your `.env` file).

### API Endpoints

#### POST /api/music-generation

Generate music from a text prompt and lyrics.

**Request Body:**
```json
{
  "email": "user@example.com",
  "customerId": "cus_1234567890",
  "prompt": "Pop, upbeat, energetic, perfect for a workout",
  "lyrics": "[Verse]\nWalking down the street\n[Chorus]\nEverything feels right",
  "model": "music-2.0",
  "stream": false,
  "output_format": "hex",
  "audio_setting": {
    "sample_rate": 44100,
    "bitrate": 256000,
    "format": "mp3"
  }
}
```

**Response (Success):**
```json
{
  "data": {
    "status": 2,
    "audio": "49443303000000000000..."
  },
  "trace_id": "04ede0ab069fb1ba8be5156a24b1e081",
  "extra_info": {
    "music_duration": 25364,
    "music_sample_rate": 44100,
    "music_channel": 2,
    "bitrate": 256000,
    "music_size": 813651
  },
  "base_resp": {
    "status_code": 0,
    "status_msg": "success"
  }
}
```

**Response (Error):**
```json
{
  "error": {
    "message": "Insufficient credits",
    "statusCode": 402
  }
}
```

#### GET /health

Health check endpoint.

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## Request Parameters

### Required Fields

- `email` (string): User's email address
- `prompt` (string): Music description (10-2000 characters)
- `lyrics` (string): Song lyrics (10-3000 characters)

### Optional Fields

- `customerId` (string): Customer ID (if not provided, will be resolved from email)
- `subscriptionCache` (object): Cached subscription information
- `model` (string): Model to use (default: "music-2.0")
- `stream` (boolean): Enable streaming response (default: false)
- `output_format` (string): Response format - "hex" or "url" (default: "hex")
- `audio_setting` (object): Audio quality settings
  - `sample_rate` (number): 22050, 44100, or 48000 (default: 44100)
  - `bitrate` (number): 64000-320000 (default: 256000)
  - `format` (string): "mp3" or "wav" (default: "mp3")

## Flow Overview

1. **Validation**: Validates API key, email, prompt, and lyrics
2. **Customer Resolution**: Resolves customer ID from request, cache, or database
3. **Team Handling**: If team member (`tus_` prefix), charges team admin instead
4. **Credit Check**: Checks if user has sufficient credits (0.50 credits required)
5. **API Call**: Calls MiniMax API to generate music
6. **Credit Deduction**: Deducts credits after successful generation (non-streaming) or immediately (streaming)
7. **Response**: Returns generated music data

## Credit System

- **Cost per generation**: 0.50 credits
- **Auto top-up**: Automatically attempts to top up credits if insufficient
- **Team billing**: Team members are charged to team admin's account
- **Fair billing**: Credits only deducted after successful generation (non-streaming mode)

## Team Member Support

When a team member (customer ID starts with `tus_`) makes a request:

1. Team membership is validated
2. Credits are checked against team admin's account
3. Music generation uses team admin's credits
4. Spending is tracked separately for reporting

## Streaming vs Non-Streaming

### Non-Streaming Mode (default)

- Waits for complete music generation
- Deducts credits only after success
- Returns complete JSON response with audio data
- Recommended for most use cases

### Streaming Mode

- Returns Server-Sent Events (SSE) stream
- Deducts credits immediately (before stream starts)
- Lower perceived latency
- More complex client-side handling required

## Error Handling

The API returns appropriate HTTP status codes:

- `400`: Bad Request (invalid input)
- `401`: Unauthorized (invalid team member)
- `402`: Payment Required (insufficient credits)
- `429`: Too Many Requests (rate limit)
- `500`: Internal Server Error

## Project Structure

```
music-generation/
├── src/
│   ├── routes/
│   │   └── music-generation.js    # Main API route
│   ├── middleware/
│   │   ├── cors.js                # CORS configuration
│   │   └── error-handler.js       # Error handling middleware
│   ├── utils/
│   │   ├── validation.js          # Request validation
│   │   ├── music-utils.ts         # Music-related utilities
│   │   ├── credit-utils.ts        # Credit system utilities
│   │   └── customer-utils.ts      # Customer/team utilities
│   ├── types/
│   │   └── music.ts               # TypeScript type definitions
│   └── server.js                  # Express server setup
├── .env                           # Environment variables (create this)
├── .gitignore
├── package.json
└── README.md
```

## Development Notes

### Stub Implementations

The following utilities contain stub implementations that need to be replaced with actual logic:

- `src/utils/credit-utils.ts`: Credit checking, deduction, and team tracking
- `src/utils/customer-utils.ts`: Customer lookup and team validation

These stubs are provided for development and testing. In production, you should integrate with your actual:

- Database (for customer/credit storage)
- Payment system (for auto top-up)
- Team management system (for team validation)

### TypeScript Types

Type definitions are provided in `src/types/music.ts`. While the project uses JavaScript, the types can be used for:

- Documentation
- Type checking (if you convert to TypeScript)
- IDE autocomplete and hints

## CORS Configuration

The API includes CORS headers to allow cross-origin requests. By default, it allows all origins (`*`). You can customize this in `src/middleware/cors.js`.

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `MINIMAX_API_KEY` | MiniMax API key (required) | - |
| `MINIMAX_API_URL` | MiniMax API base URL | `https://api.minimax.io` |
| `PORT` | Server port | `3000` |
| `NODE_ENV` | Environment (development/production) | `development` |

## License

ISC

## Support

For issues and questions, please refer to the MiniMax API documentation or contact your development team.

# rajesh-music-generation
