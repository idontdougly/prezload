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
    return res.status(400).json({ error: 'API not initialized.' });
  }

  const { message, currentDocumentType, chatHistory } = req.body;

  const systemPrompt = `You classify a user message in a document creation chat assistant.

The user previously requested a "${currentDocumentType || 'document'}" and has gone back to the chat to type something new.

Classify the message as exactly one of:
- "new_doc": User explicitly and unambiguously wants to create a DIFFERENT document type entirely. Only use this when the user clearly names a different document type and signals they want to abandon the current one (e.g. "actually I need a proposal instead", "let's switch to a budget plan", "forget this, make it a report"). Do NOT use this for: adding context, adjusting tone/content, asking questions, making corrections, or anything that could reasonably be about refining the current document. When in doubt, use "add_context".
- "add_context": User is providing additional details, context, corrections, refinements, or adjustments relevant to the current document (e.g. "it's for the board", "keep it under 10 slides", "the audience is mostly engineers", "make it more formal"). Use this as the default when intent is unclear.
- "chat": Conversational input - greetings, questions, acknowledgements, or anything not directly related to document content.

Return ONLY valid JSON: {"type": "new_doc" | "add_context" | "chat", "chatResponse": "a short natural acknowledgement (1 sentence)"}

For "new_doc": confirm you understood and will start fresh.
For "add_context": briefly confirm the context was noted for the ${currentDocumentType || 'document'}.
For "chat": give a friendly, on-topic reply.`;

  const messages = [];
  for (const msg of (chatHistory || []).slice(-4)) {
    messages.push({ role: msg.role === 'user' ? 'user' : 'assistant', content: msg.content });
  }
  messages.push({ role: 'user', content: `User message: "${message}"` });

  try {
    const result = await anthropic.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 150,
      system: systemPrompt,
      messages,
    });

    const text = result.content[0].text.trim();
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : null;

    if (!parsed || !['new_doc', 'add_context', 'chat'].includes(parsed.type)) {
      return res.json({ type: 'add_context', chatResponse: "Got it, I'll factor that in." });
    }

    res.json({ type: parsed.type, chatResponse: parsed.chatResponse || null });
  } catch (error) {
    console.error('classify-intent error:', error);
    res.json({ type: 'add_context', chatResponse: "Got it, I'll factor that in." });
  }
}
