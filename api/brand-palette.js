import { handleCors, setCors, getAnthropicClient, extractApiKey, parseJsonResponse } from './_utils.js';

const SYSTEM_PROMPT = `You are a brand color expert. Given a company's website domain, generate an accurate 5-color brand palette that reflects their visual identity.

Return ONLY a JSON object with these exact keys (hex color values, no other text):
{
  "primary": "#RRGGBB",
  "secondary": "#RRGGBB",
  "highlight": "#RRGGBB",
  "dark": "#RRGGBB",
  "light": "#RRGGBB"
}

Color role definitions:
- primary: the main/dominant brand color
- secondary: a complementary brand color
- highlight: an accent or call-to-action color
- dark: a dark color suitable for text or dark backgrounds
- light: a light color suitable for backgrounds

Use the company's actual brand guidelines if you know them. For unknown domains, generate a cohesive professional palette appropriate for a company at that domain.`;

const HEX_RE = /^#[0-9A-Fa-f]{6}$/;
const REQUIRED = ['primary', 'secondary', 'highlight', 'dark', 'light'];

export default async function handler(req, res) {
  if (handleCors(req, res)) return;
  setCors(res);

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = extractApiKey(req);
  const anthropic = getAnthropicClient(apiKey);
  if (!anthropic) {
    return res.status(400).json({ error: 'API not initialized.' });
  }

  const { domain } = req.body;
  if (!domain) {
    return res.status(400).json({ error: 'Domain is required' });
  }

  try {
    const message = await anthropic.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 256,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: `Domain: ${domain}` }],
    });

    const parsed = parseJsonResponse(message.content[0].text);

    for (const key of REQUIRED) {
      if (!parsed[key] || !HEX_RE.test(parsed[key])) {
        throw new Error(`Invalid color for ${key}: ${parsed[key]}`);
      }
    }

    res.json({ palette: parsed });
  } catch (error) {
    console.error('Brand palette error:', error);
    res.status(500).json({ error: 'Failed to generate palette' });
  }
}
