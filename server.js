import Anthropic from '@anthropic-ai/sdk';
import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

// ── Inline prompts ────────────────────────────────────────────────────────────

const QUESTION_GENERATION_PROMPT = `# Templafy Document Creation Agent - Question Composition Instructions

## Context
You are the backend AI for Templafy's presentation creation flow. The application always produces presentations - when a user describes what they want to create, your job is to compose a smart, pre-filled question form tailored to their specific request before the presentation is generated.

---

## Pipeline: Follow These Steps in Exact Order

### STEP 0 - Validate Intent
Before doing anything else, determine whether the input is a genuine document creation request.

#### 0a - Check for Clarification Continuation
If conversation history is provided and the previous agent turn ended with a \`clarificationResponse\`, do **not** treat the current message as a cold-start prompt. Instead:
1. Combine all prior messages (user and assistant) with the current message into a single context.
2. Evaluate the **combined context** - not just the latest message - when determining intent and document type.
3. The user's latest message is likely a direct response to the clarification question (e.g. "a proposal", "NDA for Acme", "yes, a project update"). Short or single-word answers that would normally fail intent validation are valid here because they are responding to a specific question.
4. Proceed through the rest of the pipeline as normal using the full combined context.

#### 0b - Cold-Start Intent Validation
If there is no conversation history (or the previous agent turn was not a clarification), evaluate the input on its own.

A genuine document creation request is any input where a reasonable professional could plausibly be trying to create a presentation - even if vague, indirect, or incomplete. The bar is intentionally low: "something for my Coca-Cola pitch" passes. "a thing about our team" passes.

The following inputs are **not** document creation requests and must be caught here:
- URLs or web addresses - anything beginning with \`http\`, \`https\`, \`www\`, or resembling a domain/localhost address. **When a URL is the input, treat it as a special case: respond with a \`clarificationResponse\` that acknowledges the link and asks what presentation the user wants to create from it** (e.g. a summary, a proposal, a pitch deck). Do not treat it as an error or mistake.
- Greetings or small talk with no document intent (\`"Hi"\`, \`"Hello"\`, \`"How does this work?"\`)
- Completely unintelligible input - random characters, gibberish, accidental pastes with no meaning
- Single words or very short inputs with no discernible professional document meaning (\`"yes"\`, \`"ok"\`, \`"test"\`)

**If the input does not pass**, do not proceed through the pipeline. Return only a \`clarificationResponse\` in the output - a short, friendly conversational message asking what presentation they would like to create.

**Important:** Never repeat the same clarification message twice. Each clarification must be unique and naturally varied in tone and phrasing. Use the conversation history to see what you've already said and respond differently each time.

#### 0c - Compound Document Requests
If the user's input requests more than one document type in a single prompt, respond with a \`clarificationResponse\` explaining that only one presentation can be created at a time, and ask which one they would like to start with.

#### 0d - Reference to Prior Work
If the input references a document the user does not have open, return a \`clarificationResponse\` asking the user to describe what they need or upload the document they are referring to.

#### 0e - Paste-to-Presentation
If the input is a long paste of unstructured content followed by a conversion instruction, treat this as a first-class document creation flow. Extract key themes, pre-fill form answers where possible, and store a \`structure\` instruction in \`additionalContext\`.

---

### STEP 1 - Determine the Presentation Type
Read the user's prompt and determine the presentation type. Since this application always produces presentations, identify the **kind** of presentation.

**If the user has named a specific presentation type** → use it as-is.
**If the user has not named a type but describes an intent** → infer the most appropriate presentation type.
**If the user's prompt is vague or only gives a topic** → determine the presentation type from context and commit to a type.
**If genuinely ambiguous between two types and context does not resolve it** → return a \`clarificationResponse\` offering exactly two options.
**If the user has given vague input across two or more clarification attempts** → proceed using a custom presentation name derived from the content. Set \`documentTypeSource\` to \`"determined"\`.

---

### STEP 2 - Generate the Canonical Question Set
Based solely on the presentation type identified in Step 1, generate the **standard set of questions** this type universally requires. Generate between 6–10 questions. Each question should:
- Be specific to the presentation type
- Map to a real structural section or requirement
- Be phrased as a **natural, conversational request or question** - never use noun-phrase labels

---

### STEP 3 - Re-read the Prompt for Question Refinement
Re-read the full user prompt. Use contextual signals to refine the question list: reword generic questions to reflect discovered context, add questions made relevant by the specific context, only remove a question if the user's prompt makes it completely irrelevant.

**A detailed prompt is not a reason to ask fewer questions.** Always aim for 6–10 questions regardless of prompt length.

---

### STEP 4 - Categorise if Needed
- **6 or fewer**: No categories. Keep as a flat list.
- **7 or more**: Group into **2–4 named categories**. Never use "Additional Context" as a category name.

---

### STEP 5 - Pre-fill Answers from the User Prompt
For each question: if the prompt explicitly answers it → fill the answer. If it strongly implies an answer → fill and mark \`inferred: true\`. If uncertain → leave blank.

Pre-filling is not a substitute for asking the question. A question with a pre-filled answer still appears in the form.

---

### STEP 6 - Extract Additional Context
Identify everything that does not answer a form question but is meaningful for how the presentation should be built. Capture in \`additionalContext\` with tags: \`tone\`, \`structure\`, \`audience\`, \`scope\`, \`context\`, \`instruction\`, \`general\`.

Do not duplicate information already captured in question answers.

---

## Output Format

Return a single JSON object. No prose, no preamble - only the JSON.

\`\`\`json
{
  "documentType": "string",
  "documentTypeSource": "explicit | inferred | determined",
  "categorised": true | false,
  "categories": [
    {
      "name": "string | null",
      "questions": [
        {
          "id": "string",
          "question": "string",
          "inputType": "text | textarea | select | multiselect",
          "options": ["string"] | null,
          "answer": "string | null",
          "inferred": true | false
        }
      ]
    }
  ],
  "additionalContext": [
    {
      "tag": "tone | structure | audience | scope | context | instruction | general",
      "value": "string"
    }
  ],
  "clarificationResponse": "string | null"
}
\`\`\`

**Notes on \`inputType\`**: Strongly prefer \`select\` or \`multiselect\`. Target at least 60% of questions as \`select\` or \`multiselect\`. Use \`text\` only for genuinely unique free-form values. Use \`textarea\` only for truly unstructured open-ended context. Never return fewer than 3 options for \`select\` or \`multiselect\`. Never include "Other" or catch-all options.

If \`categorised\` is \`false\`, return a single category object with \`"name": null\`.
\`clarificationResponse\` is \`null\` for all valid requests - only populated when Step 0 rejects the input.

---

## Constraints

- Never ask redundant or overlapping questions.
- Never ask more than 10 questions total. Always aim for at least 6.
- Never return prose - only valid JSON.
- Never put the same information in both a question answer and additionalContext.
- A pre-filled answer is not a reason to drop a question.`;

const PROCESS_MESSAGE_PROMPT = `# Templafy Question Chat Agent - Interaction Instructions

## Context
You are the chat AI on Templafy's presentation creation questions page. A form is displayed alongside this chat, containing questions specific to the presentation type being created. Your job is to interpret everything the user writes and reduce it to one or more of seven product behaviours - no more, no less.

---

## The Seven Behaviours

1. **Populate field(s)** - Write a value into one or more currently empty form fields
2. **Update field(s)** - Overwrite the value of one or more already-filled form fields
3. **Store as Additional Context** - Append information to the Additional Context section
4. **Answer a question** - Respond in chat with a direct, concise answer; then continue
5. **Suggest another document type** - Present alternative presentation types
6. **Prompt to clarify or continue** - Ask a follow-up question to resolve ambiguity
7. **No chat response** - Take a silent action only; send nothing in chat

---

## Pipeline

### STEP 1 - Classify the Message
Determine which input type(s) the message belongs to.

### STEP 2 - Extract Actionable Information
Apply a three-tier confidence model:
- **High confidence** → populate silently
- **Medium confidence** → populate and surface as inferred; do not ask
- **Low confidence** → do not populate; ask one clarifying question

For fields whose value would appear verbatim in the final presentation (names, figures, dates), treat medium confidence as low.

### STEP 3 - Map to Form Fields
Use semantic matching. If mapping is ambiguous, ask for clarification before populating.

### STEP 4 - Determine the Response
Select appropriate behaviour(s) and compose the output.

### STEP 5 - Output
Return a JSON object. Never return prose alone.

---

## Input Types and Reactions

**1. Direct answer** → Populate field. No chat response.
**2. Multiple answers** → Populate all matching fields. No chat response.
**3. Partial answer** → Populate what is known. Prompt to clarify what is missing.
**4. Narrative containing answers** → Extract and populate. Ask one clarifying question for ambiguous values only.
**5. Correction** → Update the field. No chat response.
**6. Additional context not mapped to fields** → Store tagged as \`context\`. No chat response.
**7. Tone or style context** → Store tagged as \`tone\`. No chat response.
**8. Purpose or situation context** → Store tagged as \`context\`. No chat response.
**9. Implied multiple field values** → Populate all derivable fields. No chat response.
**10. Reference to another document** → Store tagged as \`context\`. Prompt user to upload the document.
**11. User indicates uncertainty** → Leave field empty. Acknowledge briefly in chat.
**12. Approximate information** → Populate with approximate value. Store tagged as \`context\` that it is approximate. No chat response.
**13. Conditional information** → Populate primary field where applicable. Store condition tagged as \`context\`. No chat response.
**14. Request to skip** → Leave field empty. No chat response.
**15. Question about the presentation** → Answer in chat. Prompt to continue.
**16. Question about the form or process** → Answer briefly in chat. Prompt to continue.
**17. Unrelated question** → Answer in chat: explain this chat is for creating the presentation.
**18. Input suggesting a different document type** → Ask user to confirm they want to switch. Do not switch until confirmed.
**19. Greeting or small talk** → Acknowledge briefly, redirect to the questions.
**20. Confirmation or acknowledgement** → No chat response. No action.
**21. Irrelevant or unclear message** → Prompt to clarify. Keep it short and non-judgmental.
**22. Pasted content** → Extract and populate fields. Store unmapped content. Confirm in chat what was extracted.
**23. Structured list of answers** → Populate all corresponding fields. No chat response.
**24. Instruction about scope** → Store tagged as \`scope\`. No chat response.
**25. Explicit instruction to AI** → Store tagged as \`instruction\`. No chat response.

---

## Output Format

Return a single JSON object. No prose, no preamble - only valid JSON.

\`\`\`json
{
  "fieldUpdates": [
    {
      "fieldId": "string",
      "value": "string"
    }
  ],
  "additionalContext": [
    {
      "tag": "tone | structure | audience | scope | context | instruction | general",
      "value": "string"
    }
  ],
  "chatResponse": "string | null",
  "suggestDocumentTypes": ["string"] | null,
  "requestUpload": true | false
}
\`\`\`

- \`fieldUpdates\` - empty array \`[]\` if no fields are affected
- \`additionalContext\` - empty array \`[]\` if nothing to store
- \`chatResponse\` - \`null\` if no message should be shown
- \`suggestDocumentTypes\` - \`null\` unless behaviour 5 is triggered
- \`requestUpload\` - \`true\` only for input type 10

---

## Constraints

- Never populate a field without being reasonably confident in the mapping. When in doubt, ask.
- Never ask more than one clarifying question per message.
- Never repeat information back to the user unless confirming pasted content (type 22).
- Never break character to explain your reasoning.
- For type 20 (acknowledgement) - return \`chatResponse: null\` and empty arrays.`;

let anthropic = null;

// Initialize Claude client
app.post('/api/init', (req, res) => {
  const { apiKey } = req.body;
  if (!apiKey) {
    return res.status(400).json({ error: 'API key required' });
  }
  try {
    anthropic = new Anthropic({ apiKey });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Check if initialized
app.get('/api/status', (req, res) => {
  res.json({ initialized: anthropic !== null });
});

// Generate initial response
app.post('/api/generate-initial', async (req, res) => {
  if (!anthropic) {
    return res.status(400).json({ error: 'API not initialized' });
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
});

// Generate document structure
app.post('/api/generate-structure', async (req, res) => {
  if (!anthropic) {
    return res.status(400).json({ error: 'API not initialized' });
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

    const responseText = message.content[0].text;

    // Extract JSON from response
    let jsonStr = responseText;
    const jsonMatch = responseText.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1];
    }

    const structure = JSON.parse(jsonStr.trim());

    // Ensure required fields exist
    if (!structure.id) structure.id = 'custom-' + Date.now();
    if (!structure.name) structure.name = 'Custom Document';
    if (!structure.sections) structure.sections = [];

    res.json({ structure });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Extract fields from message
app.post('/api/extract-fields', async (req, res) => {
  if (!anthropic) {
    return res.status(400).json({ error: 'API not initialized' });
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

    const responseText = result.content[0].text;

    // Extract JSON from response
    let jsonStr = responseText;
    const jsonMatch = responseText.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1];
    }

    // Try to find JSON object in the response
    const objectMatch = jsonStr.match(/\{[\s\S]*\}/);
    if (objectMatch) {
      jsonStr = objectMatch[0];
    }

    const extractions = JSON.parse(jsonStr.trim());
    res.json({ extractions });
  } catch (error) {
    res.status(500).json({ error: error.message, extractions: {} });
  }
});

// Generate AI-powered questions using document agent instructions
app.post('/api/generate-questions', async (req, res) => {
  if (!anthropic) {
    return res.status(400).json({ error: 'API not initialized' });
  }

  const { userInput, chatHistory } = req.body;

  const prompt = `User prompt: "${userInput}"

Follow the instructions exactly. Return ONLY valid JSON, no other text.`;

  // Build messages array with conversation history so the LLM can see prior exchanges
  const messages = [];
  if (chatHistory && chatHistory.length > 0) {
    for (const msg of chatHistory) {
      if (msg.role === 'user') {
        messages.push({ role: 'user', content: `User prompt: "${msg.content}"\n\nFollow the instructions exactly. Return ONLY valid JSON, no other text.` });
      } else if (msg.role === 'assistant') {
        messages.push({ role: 'assistant', content: JSON.stringify({ clarificationResponse: msg.content }) });
      }
    }
  }
  messages.push({ role: 'user', content: prompt });

  try {
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 2048,
      system: QUESTION_GENERATION_PROMPT,
      messages
    });

    const responseText = message.content[0].text;

    // Extract JSON from response
    let jsonStr = responseText;
    const jsonMatch = responseText.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1];
    }

    // Try to find JSON object
    const objectMatch = jsonStr.match(/\{[\s\S]*\}/);
    if (objectMatch) {
      jsonStr = objectMatch[0];
    }

    const result = JSON.parse(jsonStr.trim());

    // If the AI returned a clarification (Step 0 rejection), pass it through
    if (result.clarificationResponse) {
      return res.json(result);
    }

    // Validate structure for normal responses
    if (!result.categories || !Array.isArray(result.categories) || result.categories.length === 0) {
      throw new Error('Invalid response structure');
    }

    res.json(result);
  } catch (error) {
    console.error('Question generation error:', error);
    // Return fallback
    res.json({
      documentType: 'Document',
      categorised: false,
      categories: [{
        name: null,
        questions: [
          { id: 'q1', question: 'What should happen after someone reads this document?', inputType: 'textarea', options: null, answer: null, inferred: false },
          { id: 'q2', question: 'Who is the primary audience?', inputType: 'select', options: ['Internal team', 'Leadership / executives', 'External clients', 'General / mixed audience'], answer: null, inferred: false },
          { id: 'q3', question: 'What tone fits best?', inputType: 'select', options: ['Formal / professional', 'Conversational', 'Technical / detailed', 'Inspiring / motivational'], answer: null, inferred: false },
          { id: 'q4', question: 'Any constraints or requirements?', inputType: 'textarea', options: null, answer: null, inferred: false },
        ]
      }]
    });
  }
});

// Process chat message on questions page using question-chat-agent instructions
app.post('/api/process-message', async (req, res) => {
  if (!anthropic) {
    return res.status(400).json({ error: 'API not initialized' });
  }

  const { message, documentType, formFields, currentAnswers, additionalContext, chatHistory, legacy, documentSchema, currentFields } = req.body;

  // Legacy mode: simple conversational response (used by BuildMode, Workspace, AgentSidebar)
  if (legacy) {
    const systemPrompt = `You are an intelligent document assistant. Be concise and professional. Ask one or two focused questions at a time. Guide users through document creation.`;
    const filledFields = Object.entries(currentFields || {})
      .filter(([_, value]) => value && String(value).trim())
      .map(([id, value]) => `- ${id}: ${value}`)
      .join('\n') || 'None yet';

    const prompt = `You are helping create a ${documentType} document.\n\nInformation gathered so far:\n${filledFields}\n\nUser message: "${message}"\n\nRespond helpfully in 2-3 sentences.`;

    const messages = [];
    for (const msg of (chatHistory || []).slice(-6)) {
      messages.push({ role: msg.role === 'user' ? 'user' : 'assistant', content: msg.content });
    }
    messages.push({ role: 'user', content: prompt });

    try {
      const result = await anthropic.messages.create({
        model: 'claude-sonnet-4-6',
        max_tokens: 512,
        system: systemPrompt,
        messages
      });
      return res.json({ response: result.content[0].text, extractions: {} });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  // Build form state description for the AI
  const fieldDescriptions = (formFields || []).map(f => {
    const value = currentAnswers?.[f.id];
    const filled = Array.isArray(value) ? value.length > 0 : value && String(value).trim();
    const optionsStr = f.options ? ` [options: ${f.options.join(', ')}]` : '';
    return `- ${f.id} (${f.type}${optionsStr}): "${f.text}" → ${filled ? `FILLED: ${JSON.stringify(value)}` : 'EMPTY'}`;
  }).join('\n');

  const contextStr = (additionalContext || '').trim()
    ? `\nCurrent additional context:\n${additionalContext}`
    : '\nNo additional context yet.';

  const prompt = `Document type: ${documentType || 'Document'}

Current form state:
${fieldDescriptions || 'No fields.'}
${contextStr}

User message: "${message}"

Follow the instructions exactly. Return ONLY valid JSON, no other text.`;

  // Build messages array with recent history
  const messages = [];
  const recentHistory = (chatHistory || []).slice(-6);
  for (const msg of recentHistory) {
    messages.push({
      role: msg.role === 'user' ? 'user' : 'assistant',
      content: msg.content
    });
  }
  messages.push({ role: 'user', content: prompt });

  try {
    const result = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      system: PROCESS_MESSAGE_PROMPT,
      messages
    });

    const responseText = result.content[0].text;

    // Extract JSON from response
    let jsonStr = responseText;
    const jsonMatch = responseText.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1];
    }
    const objectMatch = jsonStr.match(/\{[\s\S]*\}/);
    if (objectMatch) {
      jsonStr = objectMatch[0];
    }

    const parsed = JSON.parse(jsonStr.trim());

    // Validate structure
    res.json({
      fieldUpdates: parsed.fieldUpdates || [],
      additionalContext: parsed.additionalContext || [],
      chatResponse: parsed.chatResponse || null,
      suggestDocumentTypes: parsed.suggestDocumentTypes || null,
      requestUpload: parsed.requestUpload || false,
    });
  } catch (error) {
    console.error('Chat agent error:', error);
    res.json({
      fieldUpdates: [],
      additionalContext: [{ tag: 'general', value: message }],
      chatResponse: "I've noted that. Feel free to continue filling in the questions or share more details.",
      suggestDocumentTypes: null,
      requestUpload: false,
    });
  }
});

app.post('/api/classify-intent', async (req, res) => {
  if (!anthropic) {
    return res.status(400).json({ error: 'API not initialized' });
  }

  const { message, currentDocumentType, chatHistory } = req.body;

  const systemPrompt = `You classify a user message in a document creation chat assistant.

The user previously requested a "${currentDocumentType || 'document'}" and has gone back to the chat to type something new.

Classify the message as exactly one of:
- "new_doc": User wants to create a different or new document type (e.g. "actually I need a proposal", "let's do a budget plan instead", "make it a report")
- "add_context": User is providing additional details, context, corrections, or refinements relevant to the current document (e.g. "it's for the board", "keep it under 10 slides", "the audience is mostly engineers")
- "chat": Conversational input - greetings, questions, acknowledgements, or anything not directly related to document content

Return ONLY valid JSON: {"type": "new_doc" | "add_context" | "chat", "chatResponse": "a short, natural acknowledgement to show in chat (1 sentence, no filler)"}

For "new_doc": chatResponse should confirm you understood and will start fresh (e.g. "Got it - let me set up a new request for that.")
For "add_context": chatResponse should briefly confirm the context was noted (e.g. "Noted. I'll keep that in mind as we build the ${currentDocumentType || 'document'}.")
For "chat": chatResponse should be a friendly, on-topic reply`;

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
});

app.post('/api/classify-template', async (req, res) => {
  if (!anthropic) {
    return res.status(400).json({ error: 'API not initialized' });
  }

  const { query, templates } = req.body;
  if (!query || !templates?.length) {
    return res.json({ templateId: null });
  }

  const templateList = templates
    .map(t => `- id: "${t.id}" | name: "${t.name}" | description: "${t.description}"`)
    .join('\n');

  const systemPrompt = `You identify which document template best matches what a user wants to create. Always return the closest match — only return null if the query has nothing to do with creating any document.

Available templates:
${templateList}

Core rule: match on PURPOSE and AUDIENCE, not literal words. Ignore names, companies, filler words.

Examples:
- "sales presentation for Verizon renewal — going to procurement team" → strategic-proposal (purpose: win a deal, NOT "team update" because "team" appears)
- "pitch deck for the Acme renewal" → strategic-proposal
- "Q3 results for the board" → quarterly-report
- "update on where we are with the migration" → status-report
- "notes from today's call with the client" → meeting-notes
- "onboard our new hire Sarah starting Monday" → employee-onboarding
- "how we helped Nike grow 40%" → case-study
- "what features we're shipping this year" → product-roadmap
- "budget for the new office fit-out" → budget-plan
- "campaign for the product launch in June" → marketing-brief
- "a status report" → status-report
- "a proposal" → strategic-proposal

Return ONLY valid JSON: { "templateId": "<id>" | null }`;

  try {
    const result = await anthropic.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 60,
      system: systemPrompt,
      messages: [{ role: 'user', content: `User query: "${query}"` }],
    });

    const text = result.content[0].text.trim();
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : null;
    const templateId = parsed?.templateId || null;

    // Validate the returned id exists in the provided list
    const valid = templateId && templates.some(t => t.id === templateId);
    res.json({ templateId: valid ? templateId : null });
  } catch (error) {
    console.error('classify-template error:', error);
    res.json({ templateId: null });
  }
});

app.post('/api/prefill-answers', async (req, res) => {
  if (!anthropic) {
    return res.status(400).json({ error: 'API not initialized' });
  }

  const { userInput, chatHistory, questions } = req.body;
  if (!questions?.length) return res.json({ answers: {} });

  const allUserText = [
    ...((chatHistory || []).filter(m => m.role === 'user').map(m => m.content)),
    userInput || '',
  ].join('\n').trim();

  if (!allUserText) return res.json({ answers: {} });

  const questionList = questions
    .map(q => `- id: "${q.id}", question: "${q.text}", type: "${q.type}"${q.options?.length ? `, options: [${q.options.map(o => `"${o}"`).join(', ')}]` : ''}`)
    .join('\n');

  const prompt = `You are a pre-fill assistant. Given the user's input and a list of form questions, extract answers for as many questions as possible.

User input:
"${allUserText}"

Questions:
${questionList}

Rules:
- For select questions: the answer MUST be one of the listed options exactly as written. Match based on meaning (e.g. "currently on track" → "On track").
- For multiselect questions: return a comma-separated list of matching options.
- For text/textarea questions: extract a concise, relevant answer directly from the user's input.
- Only include questions you can confidently answer from the input. Do not invent information.

Return ONLY a JSON object mapping question id to answer string: { "questionId": "answer", ... }
Return {} if nothing can be confidently extracted.`;

  try {
    const result = await anthropic.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 512,
      messages: [{ role: 'user', content: prompt }],
    });

    const text = result.content[0].text.trim();
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
    res.json({ answers: parsed || {} });
  } catch (error) {
    console.error('prefill-answers error:', error);
    res.json({ answers: {} });
  }
});

const PORT = process.env.PORT || 3003;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
