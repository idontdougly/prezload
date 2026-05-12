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
    return res.status(400).json({ error: 'API not initialized.' });
  }

  const { userInput, chatHistory, questions } = req.body;

  const allUserText = [
    ...((chatHistory || []).filter(m => m.role === 'user').map(m => m.content)),
    userInput || '',
  ].join('\n').trim();

  const questionList = questions
    .map(q => `- id: "${q.id}", question: "${q.text}", type: "${q.type}"${q.options?.length ? `, options: [${q.options.map(o => `"${o}"`).join(', ')}]` : ''}`)
    .join('\n');

  const prompt = `You are a pre-fill assistant. Given the user's input and a list of form questions, extract answers for as many questions as possible.

User input:
"${allUserText}"

Questions:
${questionList}

Rules:
- For select questions: the answer MUST be one of the listed options exactly as written. Match based on meaning, not just exact wording (e.g. "currently on track" → "On track").
- For multiselect questions: the answer is a comma-separated list of matching options.
- For text/textarea questions: extract a concise, relevant answer directly from the user's input.
- Only include questions you can confidently answer from the input.
- Do not invent information not present in the user's input.

Return ONLY a JSON object mapping question id to answer string:
{ "questionId": "answer", ... }

Return {} if nothing can be confidently extracted.`;

  try {
    const message = await anthropic.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 512,
      messages: [{ role: 'user', content: prompt }],
    });

    const parsed = parseJsonResponse(message.content[0].text);
    return res.json({ answers: parsed || {} });
  } catch (error) {
    console.error('Prefill error:', error);
    return res.json({ answers: {} });
  }
}
