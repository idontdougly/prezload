import { handleCors, setCors, getAnthropicClient } from './_utils.js';

export default function handler(req, res) {
  if (handleCors(req, res)) return;
  setCors(res);

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { apiKey } = req.body;
  if (!apiKey) {
    return res.status(400).json({ error: 'API key required' });
  }

  try {
    // Validate the key by constructing the client (lightweight, no network call)
    const client = getAnthropicClient(apiKey);
    if (!client) {
      return res.status(400).json({ error: 'Invalid API key' });
    }
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}
