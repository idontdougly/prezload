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

  const { message, documentSchema } = req.body;

  const systemPrompt = `You are a data extraction system. Your task is to analyze user messages and extract relevant information that maps to document fields.

Given a user message and a document schema, extract any mentioned values and return them in JSON format.

Rules:
1. Only extract information that is explicitly stated or strongly implied
2. Assign confidence scores (0.0-1.0) to each extraction
3. Do not make up or guess information
4. Return empty object {} if no relevant information is found
5. Handle partial information gracefully

Output ONLY valid JSON in this format:
{
  "fieldId": { "value": "extracted value", "confidence": 0.95 },
  ...
}`;

  const fieldList = documentSchema.sections.flatMap(section =>
    section.fields.map(f => `- ${f.id}: ${f.label} (${f.type}${f.required ? ', required' : ''})`)
  ).join('\n');

  const prompt = `Document Schema:
${fieldList}

User Message:
"${message}"

Extract any field values mentioned in the user message. Return ONLY JSON with the format:
{ "fieldId": { "value": "extracted value", "confidence": 0.0-1.0 } }

Only include fields where you found relevant information. Return {} if no information matches any field.`;

  try {
    const result = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      system: systemPrompt,
      messages: [{ role: 'user', content: prompt }]
    });

    const extractions = parseJsonResponse(result.content[0].text);
    res.json({ extractions });
  } catch (error) {
    res.status(500).json({ error: error.message, extractions: {} });
  }
}
