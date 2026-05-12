# API Endpoints — Server Reference

## Context
The backend is an Express server (`server.js`) that proxies all AI calls to the Claude API. It reads instruction files from the `/Instructions` directory at runtime, so changes to instruction files take effect without a server restart.

**Important**: The backend server is not always running. When it is unavailable, the frontend falls back to `processFallback()` in `processingHelpers.js`, which handles clarification chat and generates contextual questions entirely client-side. The app is fully functional without the backend.

**Model**: `claude-opus-4-5-20251101` (Claude 4.5 Opus)
**Default port**: 3002

---

## Endpoints

### POST `/api/init`
**Purpose**: Initialise the Claude API client with an API key.

**Request body**:
```json
{ "apiKey": "sk-ant-..." }
```

**Response**:
```json
{ "success": true }
```

**Notes**: Must be called before any other endpoint. The API key is stored in memory for the server session.

---

### GET `/api/status`
**Purpose**: Check whether the API client has been initialised.

**Response**:
```json
{ "initialized": true }
```

---

### POST `/api/generate-questions`
**Purpose**: Run the full question generation pipeline (Steps 0–6 from `document-agent-instructions.md`).

**Used by**: Selection → Processing flow (via `processSelection()` → `callAIWithTimeout()` in `processingHelpers.js`)

**System prompt**: Contents of `/Instructions/document-agent-instructions.md` (read at runtime)

**Request body**:
```json
{
  "userInput": "Create a proposal for Acme Corp",
  "chatHistory": [
    { "role": "user", "content": "asdfgh" },
    { "role": "assistant", "content": "I didn't quite catch that..." }
  ]
}
```

`chatHistory` is optional. When provided, prior conversation turns are sent to Claude as proper user/assistant message pairs so it can see previous clarification exchanges and vary its responses.

**Timeout**: The frontend enforces a 30-second timeout via AbortController. If the call takes longer, the user sees a timeout error with a retry button.

**Response** (normal):
```json
{
  "documentType": "proposal",
  "documentTypeSource": "explicit | inferred | determined",
  "categorised": true | false,
  "categories": [
    {
      "name": "string | null",
      "questions": [
        {
          "id": "string",
          "question": "string",
          "inputType": "text | textarea | select | multiselect | date",
          "options": ["string"] | null,
          "answer": "string | null",
          "inferred": true | false
        }
      ]
    }
  ],
  "additionalContext": [
    { "tag": "tone | structure | audience | scope | context | instruction", "value": "string" }
  ],
  "clarificationResponse": null
}
```

**Response** (clarification — Step 0 rejection or vague prompt):
```json
{
  "clarificationResponse": "I didn't quite catch that. What kind of presentation are you looking to create?"
}
```

**Frontend handling of `clarificationResponse`**:
When the response contains a `clarificationResponse`, the frontend does NOT proceed to the questions page. Instead:
1. The clarification message appears as a chat bubble in the input bar
2. The input bar transitions to chat mode
3. The user's next message is sent along with the full `chatHistory`
4. This continues until the AI returns questions instead of a clarification

**Fallback (API unavailable)**: When the backend is not running, `processFallback()` handles the entire flow client-side:
- Detects document type from keywords
- Tracks topic, type, and audience across multi-turn chat
- Returns contextual clarification responses for vague prompts
- Generates domain-specific questions via `buildFallbackQuestions()`
- Pipes chat conversation context into the Additional Context section

**Max tokens**: 2048

---

### POST `/api/process-message`
**Purpose**: Process a chat message on the questions page. Has two modes: agentic and legacy.

#### Agentic Mode (default)
**Used by**: Questions page chat sidebar (via `processChatMessage()` in `gemini.js`)

**System prompt**: Contents of `/Instructions/question-chat-agent-instructions.md` (read at runtime)

**Request body**:
```json
{
  "message": "The audience is the sales team",
  "documentType": "Sales Presentation",
  "formFields": [
    { "id": "field-id", "type": "text", "text": "Question text", "options": null }
  ],
  "currentAnswers": { "field-id": "current value" },
  "additionalContext": "existing context string",
  "chatHistory": [
    { "role": "user", "content": "..." },
    { "role": "assistant", "content": "..." }
  ]
}
```

**Response**:
```json
{
  "fieldUpdates": [
    { "fieldId": "string", "value": "string", "action": "populate | update", "approximate": false }
  ],
  "additionalContext": [
    { "tag": "tone | purpose | scope | instruction | condition | approximation | reference | general", "value": "string" }
  ],
  "chatResponse": "string | null",
  "suggestDocumentTypes": ["string"] | null,
  "requestUpload": false
}
```

**Max tokens**: 1024
**Chat history**: Last 6 messages are included in the Claude messages array.

#### Legacy Mode
**Used by**: BuildMode, Workspace, AgentSidebar (older components)

**Triggered by**: `legacy: true` in the request body

**Request body** (additional fields):
```json
{
  "legacy": true,
  "documentSchema": { "sections": [...] },
  "currentFields": { "fieldId": "value" },
  "chatHistory": [...]
}
```

**Response**:
```json
{
  "response": "conversational response text",
  "extractions": {}
}
```

**Max tokens**: 512
**System prompt**: Hardcoded simple conversational prompt (not from instruction files).

---

### POST `/api/generate-initial`
**Purpose**: Generate an opening message for the BuildMode conversation.

**Used by**: `BuildMode.jsx`

**Request body**:
```json
{
  "userIntent": "I need a proposal",
  "templateName": "Strategic Proposal"
}
```

**Response**:
```json
{ "response": "greeting + confirmation + opening question" }
```

**Max tokens**: 256

---

### POST `/api/generate-structure`
**Purpose**: Generate a document template schema from a description.

**Used by**: `BuildMode.jsx`, `Workspace.jsx`

**Request body**:
```json
{ "description": "An employee onboarding checklist" }
```

**Response**:
```json
{
  "structure": {
    "id": "string",
    "name": "string",
    "description": "string",
    "sections": [
      {
        "id": "string",
        "title": "string",
        "icon": "string",
        "fields": [
          { "id": "string", "label": "string", "type": "text | textarea | email", "required": true }
        ]
      }
    ]
  }
}
```

**Max tokens**: 2048

---

### POST `/api/extract-fields`
**Purpose**: Extract structured field values from a user message against a document schema.

**Used by**: `AgentSidebar.jsx`, `BuildMode.jsx`

**Request body**:
```json
{
  "message": "The client is Acme Corp and the start date is May 1",
  "documentSchema": {
    "sections": [
      {
        "fields": [
          { "id": "client-name", "label": "Client Name", "type": "text", "required": true }
        ]
      }
    ]
  }
}
```

**Response**:
```json
{
  "extractions": {
    "client-name": { "value": "Acme Corp", "confidence": 0.95 },
    "start-date": { "value": "May 1", "confidence": 0.9 }
  }
}
```

**Max tokens**: 1024

---

## Error Handling

All endpoints return `{ "error": "message" }` with appropriate HTTP status codes on failure:
- `400` — API not initialised or missing required fields
- `500` — Claude API error or JSON parsing failure

For `/api/generate-questions` and `/api/process-message`, the server returns sensible fallback responses instead of erroring, so the frontend always has something to render.

**Frontend error handling**:
- `callAIWithTimeout()` wraps API calls with a 30-second AbortController timeout
- Timeout errors show a user-friendly message: "This is taking longer than expected. Please try again."
- API errors show: "Something went wrong while generating your questions. Please try again."
- Both error types display an inline error card with a "Try again" button in the input bar
- The `processingError` state tracks error type and message for retry logic
