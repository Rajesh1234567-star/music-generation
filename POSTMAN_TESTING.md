# Postman Testing Guide for Music Generation API

This guide provides comprehensive instructions for testing the Music Generation API using Postman.

## 📋 Table of Contents

1. [Setup](#setup)
2. [Importing the Collection](#importing-the-collection)
3. [Environment Variables](#environment-variables)
4. [API Endpoints](#api-endpoints)
5. [Testing Scenarios](#testing-scenarios)
6. [Expected Responses](#expected-responses)
7. [Troubleshooting](#troubleshooting)

---

## 🚀 Setup

### Prerequisites

1. **Postman Desktop App** or **Postman Web** (recommended: Desktop App)
2. **Node.js** installed and running
3. **Music Generation API** server running

### Start the Server

```bash
# Install dependencies (if not already done)
npm install

# Start the server
npm start
# or for development with auto-reload
npm run dev
```

The server should start on `http://localhost:3000` (or the port specified in your `.env` file).

---

## 📥 Importing the Collection

1. Open Postman
2. Click **Import** button (top left)
3. Select the `postman_collection.json` file
4. Click **Import**

The collection will appear in your Postman sidebar with the name "Music Generation API".

---

## 🔧 Environment Variables

### Setting Base URL

The collection uses a variable `{{base_url}}` which defaults to `http://localhost:3000`.

**To change it:**

1. Click on the collection name in the sidebar
2. Go to the **Variables** tab
3. Edit the `base_url` value
4. Click **Save**

**Common base URLs:**
- Local development: `http://localhost:3000`
- Production: `https://your-api-domain.com`

---

## 📡 API Endpoints

### 1. Health Check

**Endpoint:** `GET /health`

**Purpose:** Verify the API server is running

**Request:**
- Method: `GET`
- URL: `{{base_url}}/health`
- No headers or body required

**Expected Response:**
```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

**Status Code:** `200 OK`

---

### 2. Generate Music - Basic

**Endpoint:** `POST /api/music-generation`

**Purpose:** Generate music with minimal required fields

**Request:**
```json
{
  "email": "user@example.com",
  "prompt": "Pop, upbeat, energetic, perfect for a workout playlist",
  "lyrics": "[Verse]\nWalking down the street\nFeeling good and free\n[Chorus]\nEverything feels right\nOn this perfect day"
}
```

**Expected Response:** `200 OK` with music data

---

### 3. Generate Music - With Customer ID

**Endpoint:** `POST /api/music-generation`

**Purpose:** Generate music with explicit customer ID

**Request:**
```json
{
  "email": "user@example.com",
  "customerId": "cus_1234567890",
  "prompt": "Jazz, smooth, relaxing background music",
  "lyrics": "[Verse]\nSipping coffee in the morning\n[Chorus]\nTake it slow\nEnjoy the moment"
}
```

---

### 4. Generate Music - With Audio Settings

**Endpoint:** `POST /api/music-generation`

**Purpose:** Generate music with custom audio quality settings

**Request:**
```json
{
  "email": "user@example.com",
  "customerId": "cus_1234567890",
  "prompt": "Rock, energetic, driving rhythm",
  "lyrics": "[Verse]\nOn the road again\n[Chorus]\nLet's rock and roll",
  "output_format": "hex",
  "audio_setting": {
    "sample_rate": 44100,
    "bitrate": 320000,
    "format": "mp3"
  }
}
```

**Audio Setting Options:**
- `sample_rate`: `22050`, `44100`, or `48000` (default: `44100`)
- `bitrate`: `64000` - `320000` (default: `256000`)
- `format`: `"mp3"` or `"wav"` (default: `"mp3"`)

---

### 5. Generate Music - Streaming Mode

**Endpoint:** `POST /api/music-generation`

**Purpose:** Generate music in streaming mode (Server-Sent Events)

**Request:**
```json
{
  "email": "user@example.com",
  "customerId": "cus_1234567890",
  "prompt": "Electronic, upbeat, dance music",
  "lyrics": "[Verse]\nFeel the beat\n[Chorus]\nDance all night",
  "stream": true
}
```

**Note:** Streaming responses return Server-Sent Events (SSE) format. Credits are deducted immediately when streaming starts.

---

### 6. Generate Music - Team Member

**Endpoint:** `POST /api/music-generation`

**Purpose:** Generate music as a team member (customer ID starts with `tus_`)

**Request:**
```json
{
  "email": "teammember@example.com",
  "customerId": "tus_1234567890",
  "prompt": "Ambient, peaceful, meditative music",
  "lyrics": "[Verse]\nBreathing in and out\n[Chorus]\nIn this moment"
}
```

**Note:** Team members are charged to the team admin's account, not their own.

---

### 7. Generate Music - With Subscription Cache

**Endpoint:** `POST /api/music-generation`

**Purpose:** Generate music using customer ID from subscription cache

**Request:**
```json
{
  "email": "user@example.com",
  "subscriptionCache": {
    "customerId": "cus_cached_123456"
  },
  "prompt": "Classical, orchestral, epic",
  "lyrics": "[Verse]\nA grand adventure begins\n[Chorus]\nHeroes rise"
}
```

---

## ✅ Testing Scenarios

### Success Cases

1. **Basic Generation**
   - ✅ Use "Generate Music - Basic" request
   - ✅ Verify status code `200`
   - ✅ Verify response contains `data.audio` field

2. **With Custom Settings**
   - ✅ Use "Generate Music - With Audio Settings"
   - ✅ Verify high-quality audio settings are applied
   - ✅ Verify response includes audio metadata

3. **Team Member Billing**
   - ✅ Use "Generate Music - Team Member" request
   - ✅ Verify credits are charged to team admin (check server logs)
   - ✅ Verify team spending is tracked

### Error Cases

The collection includes pre-configured error test cases:

1. **Missing Email**
   - ✅ Status: `400 Bad Request`
   - ✅ Error message mentions "email"

2. **Invalid Prompt (Too Short)**
   - ✅ Status: `400 Bad Request`
   - ✅ Error message mentions "prompt"

3. **Invalid Lyrics (Too Short)**
   - ✅ Status: `400 Bad Request`
   - ✅ Error message mentions "lyrics"

4. **Invalid Route (404)**
   - ✅ Status: `404 Not Found`
   - ✅ Error message mentions "route"

### CORS Testing

1. **OPTIONS Preflight**
   - ✅ Use "OPTIONS Preflight" request
   - ✅ Verify status code `200`
   - ✅ Verify CORS headers are present

---

## 📊 Expected Responses

### Success Response (Non-Streaming)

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

**Response Fields:**
- `data.status`: `1` = in progress, `2` = completed
- `data.audio`: Hex-encoded MP3 file (if `output_format: "hex"`)
- `trace_id`: Unique identifier for debugging
- `extra_info`: Audio metadata (duration, sample rate, file size, etc.)

### Error Response

```json
{
  "error": {
    "message": "Email is required",
    "statusCode": 400
  }
}
```

**Common Error Status Codes:**
- `400`: Bad Request (invalid input)
- `401`: Unauthorized (invalid team member)
- `402`: Payment Required (insufficient credits)
- `404`: Not Found (invalid route)
- `429`: Too Many Requests (rate limit)
- `500`: Internal Server Error

---

## 🔍 Running Tests

### Manual Testing

1. Select a request from the collection
2. Click **Send**
3. Review the response in the bottom panel
4. Check the **Test Results** tab for automated test results

### Automated Tests

Many requests include automated tests that run after the request completes:

- ✅ Status code validation
- ✅ Response structure validation
- ✅ Response time validation
- ✅ Field presence validation

**To view test results:**
1. Send a request
2. Click the **Test Results** tab
3. Review passed/failed tests

### Running All Tests

**Option 1: Collection Runner**
1. Click on the collection name
2. Click **Run** button
3. Select requests to test
4. Click **Run Music Generation API**
5. Review results summary

**Option 2: Newman (CLI)**

```bash
# Install Newman
npm install -g newman

# Run collection
newman run postman_collection.json
```

---

## 🐛 Troubleshooting

### Server Not Starting

**Problem:** Server fails to start

**Solutions:**
1. Check if port 3000 is already in use
2. Verify `.env` file exists and contains `MINIMAX_API_KEY`
3. Check Node.js version: `node --version` (should be v18+)
4. Verify dependencies are installed: `npm install`

### Connection Refused

**Problem:** Postman shows "Could not get response"

**Solutions:**
1. Verify server is running: `curl http://localhost:3000/health`
2. Check `base_url` variable in Postman collection
3. Verify firewall isn't blocking the port

### 500 Internal Server Error

**Problem:** API returns 500 error

**Solutions:**
1. Check server logs for error details
2. Verify `MINIMAX_API_KEY` is valid in `.env` file
3. Check MiniMax API status
4. Verify all required environment variables are set

### 402 Payment Required

**Problem:** Receiving "Insufficient credits" error

**Solutions:**
1. This is expected if using stub credit system
2. Check credit system implementation in `src/utils/credit-utils.js`
3. In production, ensure user has sufficient credits

### Validation Errors

**Problem:** Getting 400 errors for valid-looking requests

**Solutions:**
1. Verify prompt is 10-2000 characters
2. Verify lyrics are 10-3000 characters
3. Check email format is valid
4. Review request body JSON syntax

### Streaming Response Issues

**Problem:** Streaming request doesn't work as expected

**Solutions:**
1. Streaming works best in Postman Desktop App (not web)
2. Verify `stream: true` in request body
3. Check server logs for streaming errors
4. Response format is Server-Sent Events (SSE)

---

## 📝 Request Body Templates

### Minimal Request
```json
{
  "email": "user@example.com",
  "prompt": "Your music description here (10-2000 characters)",
  "lyrics": "Your lyrics here (10-3000 characters)"
}
```

### Full Request
```json
{
  "email": "user@example.com",
  "customerId": "cus_1234567890",
  "subscriptionCache": {
    "customerId": "cus_cached_123"
  },
  "model": "music-2.0",
  "prompt": "Your music description",
  "lyrics": "Your lyrics",
  "stream": false,
  "output_format": "hex",
  "audio_setting": {
    "sample_rate": 44100,
    "bitrate": 256000,
    "format": "mp3"
  }
}
```

---

## 🔐 Security Notes

1. **API Key:** Never commit `.env` file to version control
2. **Sensitive Data:** Don't share Postman collections with real API keys
3. **Production:** Use environment-specific Postman environments
4. **Testing:** Use test/staging API keys for development

---

## 📚 Additional Resources

- [Postman Documentation](https://learning.postman.com/docs/)
- [MiniMax API Documentation](https://api.minimax.io/docs)
- [Project README](./README.md)

---

## ✨ Tips for Testing

1. **Start Simple:** Begin with the "Generate Music - Basic" request
2. **Check Logs:** Monitor server console for debugging information
3. **Save Responses:** Use Postman's "Save Response" feature for reference
4. **Use Variables:** Create Postman environment variables for repeated values
5. **Test Error Cases:** Don't forget to test error scenarios
6. **Response Time:** Music generation can take 10-30 seconds, be patient
7. **Streaming:** Use Desktop App for best streaming experience

---

**Happy Testing! 🎵**

