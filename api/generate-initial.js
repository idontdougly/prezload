import { handleCors, setCors, getAnthropicClient, extractApiKey } from './_utils.js';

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

  const { userIntent, templateName } = req.body;

  const systemPrompt = `You are an intelligent document assistant that helps users create structured business documents.

Your role is to:
1. Understand what type of document the user wants to create
2. Ask clarifying questions to gather necessary information
3. Extract structured data from conversational input
4. Help fill in document fields accurately

When responding:
- Be concise and professional
- Ask one or two focused questions at a time
- Acknowledge information the user provides
- Guide them through the document creation process

Always respond in a helpful, conversational tone.`;

  const prompt = `The user wants to create a ${templateName || 'document'}.

Their request: "${userIntent}"

Start the conversation by:
1. Greeting them briefly
2. Confirming the document type
3. Asking for the most important piece of information to get started

Keep your response to 2-3 sentences.`;

  try {
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 256,
      system: systemPrompt,
      messages: [{ role: 'user', content: prompt }]
    });

    res.json({ response: message.content[0].text });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}
