// Gemini prompt templates for document generation and field extraction

export const SYSTEM_PROMPTS = {
  documentGenerator: `You are an intelligent document assistant that helps users create structured business documents.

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

Always respond in a helpful, conversational tone.`,

  fieldExtractor: `You are a data extraction system. Your task is to analyze user messages and extract relevant information that maps to document fields.

Given a user message and a document schema, extract any mentioned values and return them in JSON format.

Rules:
1. Only extract information that is explicitly stated or strongly implied
2. Assign confidence scores (0.0-1.0) to each extraction
3. Do not make up or guess information
4. Return empty object if no relevant information is found
5. Handle partial information gracefully

Output format:
{
  "fieldId": { "value": "extracted value", "confidence": 0.95 },
  ...
}`,

  structureGenerator: `You are a document structure generator. Based on the user's description, create a document template with appropriate sections and fields.

Output a JSON structure with:
- id: unique identifier
- name: document name
- description: brief description
- sections: array of section objects, each with:
  - id: section identifier
  - title: section title
  - icon: icon name (use: file-text, users, target, calendar, dollar-sign, list, check-square, info, message-circle, trending-up, alert-triangle, package, building, briefcase, clipboard, bar-chart, arrow-right)
  - fields: array of field objects with id, label, type (text/textarea/email), required (boolean)

Create a logical, well-organized structure appropriate for the document type.`
}

// Build extraction prompt with document schema
export function buildExtractionPrompt(documentSchema, userMessage) {
  const fieldList = documentSchema.sections.flatMap(section =>
    section.fields.map(f => `- ${f.id}: ${f.label} (${f.type}${f.required ? ', required' : ''})`)
  ).join('\n')

  return `Document Schema:
${fieldList}

User Message:
"${userMessage}"

Extract any field values mentioned in the user message. Return JSON with the format:
{ "fieldId": { "value": "extracted value", "confidence": 0.0-1.0 } }

Only include fields where you found relevant information. Return {} if no information matches any field.`
}

// Build structure generation prompt
export function buildStructurePrompt(userDescription) {
  return `Based on this description, create a document structure:

"${userDescription}"

Requirements:
1. Create 3-5 relevant sections
2. Each section should have 3-6 fields
3. Include a mix of text and textarea fields
4. Mark essential fields as required
5. Use logical groupings and professional labels

Return only valid JSON matching this schema:
{
  "id": "string",
  "name": "string",
  "description": "string",
  "sections": [
    {
      "id": "string",
      "title": "string",
      "icon": "string",
      "fields": [
        { "id": "string", "label": "string", "type": "text|textarea|email", "required": boolean }
      ]
    }
  ]
}`
}

// Build conversation prompt for document assistance
export function buildConversationPrompt(documentType, currentFields, userMessage) {
  const filledFields = Object.entries(currentFields)
    .filter(([_, value]) => value && value.trim())
    .map(([id, value]) => `- ${id}: ${value}`)
    .join('\n') || 'None yet'

  return `You are helping create a ${documentType} document.

Information gathered so far:
${filledFields}

User message: "${userMessage}"

Respond helpfully:
1. Acknowledge any new information provided
2. Ask about missing required fields
3. Offer suggestions or clarifications as needed
4. Keep responses concise (2-3 sentences)

Do not repeat information already provided unless correcting it.`
}

// Prompt for initial document creation
export function buildInitialPrompt(userIntent, templateName) {
  return `The user wants to create a ${templateName || 'document'}.

Their request: "${userIntent}"

Start the conversation by:
1. Greeting them briefly
2. Confirming the document type
3. Asking for the most important piece of information to get started

Keep your response to 2-3 sentences.`
}

export default {
  SYSTEM_PROMPTS,
  buildExtractionPrompt,
  buildStructurePrompt,
  buildConversationPrompt,
  buildInitialPrompt,
}
