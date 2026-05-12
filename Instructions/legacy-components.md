# Legacy Components — Reference

## Context
The application contains several older components that predate the current 5-step flow. These components use a different AI interaction pattern (legacy mode) and are not part of the primary presentation creation pipeline. They are retained for backwards compatibility.

---

## Legacy Components

### BuildMode (`src/components/build/BuildMode.jsx`)
A standalone document creation workflow that bypasses the 5-step flow entirely.

**AI interactions**:
1. `initGemini()` — Initialise API client
2. `generateInitialResponse()` → `POST /api/generate-initial` — Start conversation with a greeting
3. `generateDocumentStructure()` → `POST /api/generate-structure` — Create a template schema from description
4. `processMessage()` → `POST /api/process-message` (legacy mode) — Conversational chat

**How it works**:
- User describes a document in a chat interface
- AI generates a document structure (sections + fields)
- User fills fields via chat conversation
- Each message extracts field values and updates the form

---

### Workspace (`src/components/editor/Workspace.jsx`)
A structured document editor with a form-based layout and chat sidebar.

**AI interactions**:
1. `generateInitialQuestions()` → `POST /api/generate-questions` — Generate questions
2. `generateDocumentStructure()` → `POST /api/generate-structure` — Create template
3. `processMessage()` → `POST /api/process-message` (legacy mode) — Chat agent

**How it works**:
- Displays sections and fields from a document structure
- User can fill fields directly or via the chat sidebar
- Chat messages extract field values with confidence scores
- Shows extraction notifications when AI fills fields

---

### AgentSidebar (`src/components/editor/AgentSidebar.jsx`)
A chat sidebar component used inside the Workspace editor.

**AI interactions**:
1. `processMessage()` → `POST /api/process-message` (legacy mode) — Chat with field extraction

**How it works**:
- For each user message, calls the chat agent AND the field extractor
- Applies field updates from the response
- Shows notification badges when fields are extracted
- Maintains its own chat history

---

## Legacy vs Current Flow

| Aspect | Legacy (BuildMode/Workspace) | Current (5-Step Flow) |
|--------|------------------------------|----------------------|
| Chat agent | Simple conversational (hardcoded prompt) | 25 input type classifier (instruction file) |
| Questions | Generated on the fly | Pre-generated at Step 2 (AI or fallback), displayed at Step 3 |
| Field extraction | Separate `/api/extract-fields` call | Inline via `fieldUpdates` in chat response |
| System prompt | Hardcoded in `server.js` | Read from `/Instructions/*.md` at runtime |
| Document structure | AI-generated via `/api/generate-structure` | From template definition or mock |
| Clarification | None — always proceeds | Multi-turn chat on selection page for vague prompts |
| Fallback | None — requires backend | Full client-side fallback with contextual questions |

---

## Extraction Prompts (`src/utils/extractionPrompts.js`)

This file contains prompt templates used **only by legacy components**. The current 5-step flow does not use these — it uses the instruction files in `/Instructions/` instead.

**Exports**:
- `SYSTEM_PROMPTS.documentGenerator` — General document assistant prompt
- `SYSTEM_PROMPTS.fieldExtractor` — Data extraction system prompt
- `SYSTEM_PROMPTS.structureGenerator` — Document structure generator prompt
- `buildExtractionPrompt(documentSchema, userMessage)` — Field extraction prompt
- `buildStructurePrompt(userDescription)` — Structure generation prompt
- `buildConversationPrompt(documentType, currentFields, userMessage)` — Chat prompt
- `buildInitialPrompt(userIntent, templateName)` — Initial greeting prompt

These are duplicated in `server.js` as inline prompts. The `extractionPrompts.js` file is not imported by the server — the server has its own copies.
