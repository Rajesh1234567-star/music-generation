/**
 * CORS middleware configuration
 */

export const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-API-Key',
  'Access-Control-Max-Age': '86400',
};

/**
 * CORS middleware for Express
 */
export function corsMiddleware(req, res, next) {
  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    res.header(CORS_HEADERS);
    return res.sendStatus(200);
  }

  // Set CORS headers for all requests
  Object.entries(CORS_HEADERS).forEach(([key, value]) => {
    res.header(key, value);
  });

  next();
}

