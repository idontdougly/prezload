import Anthropic from '@anthropic-ai/sdk';

// CORS headers for all API responses
export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

// Handle CORS preflight
export function handleCors(req, res) {
  if (req.method === 'OPTIONS') {
    res.writeHead(200, corsHeaders);
    res.end();
    return true;
  }
  return false;
}

// Set CORS headers on response
export function setCors(res) {
  Object.entries(corsHeaders).forEach(([key, value]) => {
    res.setHeader(key, value);
  });
}

// Create Anthropic client from API key (sent per-request since serverless is stateless)
export function getAnthropicClient(apiKey) {
  if (!apiKey) return null;
  return new Anthropic({ apiKey });
}

// Extract API key from request body or Authorization header
export function extractApiKey(req) {
  // Check Authorization header first
  const authHeader = req.headers?.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7);
  }
  // Fall back to body
  return req.body?.apiKey || null;
}

// Parse JSON from AI response (handles markdown code blocks)
export function parseJsonResponse(responseText) {
  let jsonStr = responseText;
  const jsonMatch = responseText.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (jsonMatch) {
    jsonStr = jsonMatch[1];
  }
  const objectMatch = jsonStr.match(/\{[\s\S]*\}/);
  if (objectMatch) {
    jsonStr = objectMatch[0];
  }
  return JSON.parse(jsonStr.trim());
}
