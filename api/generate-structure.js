import { handleCors, setCors, getAnthropicClient, extractApiKey, parseJsonResponse } from './_utils.js';

export default async function handler(req, res) {
  if (handleCors(req, res)) return;
  setCors(res);

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = extractApiKey(req);
  const anthropic = getAnthropicClient(apiKey);
  if (!anthropic) {
    return res.status(400).json({ error: 'API not initialized. Send apiKey in body or Authorization header.' });
  }

  const { description } = req.body;

  const systemPrompt = `You are a document structure generator. Based on the user's description, create a document template with appropriate sections and fields.

Output a JSON structure with:
- id: unique identifier (lowercase-with-dashes)
- name: document name
- description: brief description
- sections: array of section objects, each with:
  - id: section identifier
  - title: section title
  - icon: icon name (use: file-text, users, target, calendar, dollar-sign, list, check-square, info, message-circle, trending-up, alert-triangle, package, building, briefcase, clipboard, bar-chart, arrow-right)
  - fields: array of field objects with id, label, type (text/textarea/email), required (boolean)

Create a logical, well-organized structure appropriate for the document type. Return ONLY valid JSON, no other text.`;

  const prompt = `Based on this description, create a document structure:

"${description}"

Requirements:
1. Create 3-5 relevant sections
2. Each section should have 3-6 fields
3. Include a mix of text and textarea fields
4. Mark essential fields as required
5. Use logical groupings and professional labels

Return only valid JSON.`;

  try {
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 2048,
      system: systemPrompt,
      messages: [{ role: 'user', content: prompt }]
    });

    const structure = parseJsonResponse(message.content[0].text);

    // Ensure required fields exist
    if (!structure.id) structure.id = 'custom-' + Date.now();
    if (!structure.name) structure.name = 'Custom Document';
    if (!structure.sections) structure.sections = [];

    res.json({ structure });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}
