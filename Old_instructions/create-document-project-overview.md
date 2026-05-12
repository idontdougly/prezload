# Create Document — Project Overview
*Technical brief for use in Claude projects*

---

## 1. What This App Is

**Create Document** is an AI-powered presentation and document creation assistant. Users describe what they want to create, and the app guides them through a structured multi-stage workflow: clarifying their intent via chat, collecting context through a smart question form, reviewing an AI-generated outline, and simulating document generation.

The app is styled after Templafy — an enterprise document creation platform. It uses Claude (Anthropic) as the AI backbone for all generation, question synthesis, and chat processing.

---

## 2. Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite (port 6277) |
| Animations | Framer Motion |
| Styling | Tailwind CSS + inline styles |
| State | React Context + Reducer (no Redux) |
| AI Model | `claude-sonnet-4-6` |
| Backend | Express.js (port 3002) |
| Deployment | Vercel (serverless `/api` routes) |
| Persistence | localStorage (draft recovery) |

---

## 3. Project Structure

```
/
├── server.js                    # Express backend (dev server, port 3002)
├── vite.config.js
├── vercel.json
│
├── Instructions/                # AI agent prompt instructions (read at runtime)
│   ├── document-agent-instructions.md   # 6-step question generation pipeline
│   ├── flow-architecture-v2.md          # Stage flow documentation
│   └── ...
│
├── api/                         # Serverless API routes (Vercel / Express)
│   ├── generate-questions.js    # Main AI pipeline: intent → questions
│   ├── process-message.js       # Chat message processing on questions page
│   ├── extract-fields.js        # Extract field values from user input
│   ├── generate-initial.js      # Opening message for BuildMode
│   ├── generate-structure.js    # Generate document schema
│   ├── init.js                  # Initialize Claude client
│   └── status.js                # Check API init status
│
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── contexts/
    │   └── DocumentContext.jsx  # Central state (stage, questions, messages, outline)
    ├── components/
    │   ├── flow/
    │   │   ├── FlowController.jsx          # Stage orchestrator
    │   │   └── steps/
    │   │       ├── StepSelection.jsx       # Landing/input page
    │   │       ├── StepChat.jsx            # Full-screen multi-turn chat
    │   │       ├── StepOutline.jsx         # Outline editor + chat sidebar
    │   │       ├── StepCreating.jsx        # Document generation simulation
    │   │       └── processingHelpers.js    # AI call orchestration utilities
    │   ├── shared/
    │   │   ├── InlineQuestionForm.jsx      # Questions form (one-at-a-time or multi-input)
    │   │   ├── FloatingChatCard.jsx        # Floating chat card during outline phase
    │   │   ├── ChatCard.jsx                # Inline chat display
    │   │   ├── ThemeDrawer.jsx             # Theme picker
    │   │   └── TemplateDrawer.jsx          # Template browser
    │   ├── layout/
    │   │   ├── AppLayout.jsx
    │   │   ├── AppSidebar.jsx
    │   │   └── TopBar.jsx
    │   └── progress/
    │       └── ProgressConcepts.jsx        # MissionControl / agent progress UI
    ├── hooks/
    │   └── useTemplateSearch.ts            # Semantic template search
    ├── services/
    │   └── gemini.js                       # API client wrapper (all Claude calls)
    └── utils/
        ├── documentTemplates.js            # Template library definitions
        ├── extractionPrompts.js
        └── demoData.js
```

---

## 4. The Five Stages

The app uses a single `stage` value in context to control which component renders. `FlowController.jsx` orchestrates all transitions using `AnimatePresence`.

### Stage 1 — SELECTION (`StepSelection.jsx`)
- Full-page landing with animated shapes background
- Central input bar: "What presentation do you want to create?"
- Semantic typeahead search against template library (debounce 300ms, min 3 chars, score ≥ 80 auto-selects)
- Two paths:
  - **Template selected**: uses predefined questions/sections
  - **AI Create**: `processSelection()` calls `/api/generate-questions` with user description
- If AI returns a `clarificationResponse` (vague input), chat bubbles appear inline — user replies, and the full chat history is resent with the next request

### Stage 2 — CHAT (`StepChat.jsx`)
- Full-screen chat interface (animates from floating card → full screen on mount)
- Used when more multi-turn clarification is needed before questions are ready
- Each user message sent with full `chatHistory` to `/api/generate-questions`
- When AI finally returns questions (not another `clarificationResponse`), transitions to OUTLINE
- On exit, animates back to floating card via clip-path morph transition
- Has a thoroughness picker (Quick / Balanced / Thorough) and theme picker in the top bar

### Stage 3 — OUTLINE (`StepOutline.jsx`)
- Split layout: outline section cards on the left, chat sidebar on the right
- Chat sidebar uses a separate AI pipeline (`/api/process-message`) to process supplementary messages
- Phase sequence within outline stage:
  1. **Chat intro phase** — AI sends welcome + acknowledgement messages
  2. **Questions phase** — `InlineQuestionForm` renders with AI-generated questions
  3. **Agent phase** — "MissionControl" progress cards show AI agents working on outline sections
  4. **Completion** — outline cards rendered, user can edit and proceed
- Chat sidebar messages use `[data-role="user"]` attributes; auto-scroll positions last user message at top of scroll area using `scrollTop = element.offsetTop` with a full-height spacer div to guarantee scrollability

### Stage 4 — CREATING (`StepCreating.jsx`)
- Simulates document generation with a per-section progress bar (800ms per section)
- Shows success state with preview/share/download UI

---

## 5. Key Components In Detail

### `DocumentContext.jsx`
The single source of truth. Key state fields:

```javascript
{
  stage,                // 'SELECTION' | 'CHAT' | 'OUTLINE' | 'CREATING'
  questions,            // Array of question objects from AI
  answers,              // { [questionId]: value }
  chatMessages,         // [{ id, role: 'user'|'assistant', content }]
  chatPanelState,       // { questionsVisible, fieldHighlights, questionsSplitIndex }
  outline,              // [{ id, name, description, layout, order }]
  documentTitle,
  documentType,
  documentTypeSource,   // 'explicit' | 'inferred' | 'determined'
  planSpeed,            // 'Quick' | 'Balanced' | 'Thorough'
  selectedTheme,        // theme id
  selectedTemplate,     // template object or null
  progressInfo,         // { loading, complete, agentName, ... }
  outlineMode,          // 'questions' | 'agents' | 'layouts' | 'finalizing'
  resetCount,           // incremented on reset, used as React key
}
```

Access via `useDocument()` hook.

### `InlineQuestionForm.jsx`
Renders questions from the AI pipeline. Two modes:
- **Form mode** (>5 questions): Choice questions first (one at a time), then a multi-input text form
- **One-at-a-time mode** (≤5 questions): All questions as individual cards, choice questions first

Each question card supports: text input (single-line or textarea), choice options with keyboard nav, "Something else" free-text fallback. Auto-focuses text input 180ms after mount.

### `ModeThemeRow` (exported from `StepSelection.jsx`)
Segmented picker for Quick/Balanced/Thorough + theme indicator. Used in:
- `StepSelection.jsx` (front page, within input card) — `pillLayoutId="mode-pill-cards"`
- `StepChat.jsx` (top bar) — `pillLayoutId="mode-pill-chat"`, `disableHover`
- `StepOutline.jsx` (top bar) — `pillLayoutId="mode-pill-outline"`

Each instance has a unique `pillLayoutId` to prevent Framer Motion layout animation conflicts (both StepChat and StepOutline are mounted simultaneously during the CHAT stage).

### `FloatingChatCard.jsx`
Floating chat card shown during OUTLINE and CREATING stages. Features:
- Fixed position bottom-left with sidebar offset
- Expand/collapse toggle (animated height)
- 550ms frozen delay after mount (while StepChat is still animating out)
- Stage-aware titles and icons
- Max history height: 400px, scrollable

### `processingHelpers.js`
Core orchestration logic for AI calls:
- `processSelection()` — Main entry point; calls `/api/generate-questions`, maps response, updates context, triggers stage transition
- `mapAIResponse()` — Validates and normalises AI JSON; defensive against malformed questions
- `processFallback()` — Client-side question generation when API unavailable
- `generateTitle()` — Extracts document title from input and document type

---

## 6. API Routes

All routes live in `/api/` (Vercel serverless) and are also served by `server.js` in dev. The server reads instruction files from `/Instructions/` at request time (no restart needed for prompt changes).

### `POST /api/generate-questions`
The main AI pipeline. Takes user input and optional chat history, returns structured questions.

**Request:**
```json
{
  "userInput": "A pitch deck for our SaaS product",
  "chatHistory": [{ "role": "user", "content": "..." }, ...]
}
```

**Response (questions generated):**
```json
{
  "documentType": "Pitch Deck",
  "documentTypeSource": "explicit",
  "categorised": true,
  "categories": [{
    "name": "About the Product",
    "questions": [{
      "id": "q1",
      "question": "What is your product called?",
      "inputType": "text",
      "options": null,
      "answer": "inferred value or null",
      "inferred": true
    }]
  }],
  "additionalContext": [{ "tag": "audience", "value": "investors" }],
  "clarificationResponse": null
}
```

**Response (clarification needed):**
```json
{ "clarificationResponse": "Could you tell me more about the audience?" }
```

### `POST /api/process-message`
Processes a chat message on the questions/outline page and returns field updates.

**Request:**
```json
{
  "message": "The audience is senior executives at Fortune 500 companies",
  "documentType": "Pitch Deck",
  "formFields": [{ "id": "q1", "question": "...", "inputType": "..." }],
  "currentAnswers": { "q1": "existing value" },
  "additionalContext": [],
  "chatHistory": []
}
```

**Response:**
```json
{
  "fieldUpdates": [{ "fieldId": "q1", "value": "Senior executives", "action": "set" }],
  "additionalContext": [{ "tag": "audience", "value": "Fortune 500 senior execs" }],
  "chatResponse": "Got it — I've noted the audience.",
  "suggestDocumentTypes": null,
  "requestUpload": false
}
```

### `POST /api/extract-fields`
Extracts values from free text against a document schema.

### `POST /api/generate-structure`
Generates a document section schema from a description.

### `POST /api/init` / `GET /api/status`
Initialize Claude client with API key; check initialization status.

---

## 7. Template System

Templates are defined in `src/utils/documentTemplates.js`. Three types:

| Type | Description |
|------|-------------|
| `aiQuestion` | AI-guided flow. No predefined template structure — questions generated dynamically. Shown as cards on front page with earth-tone palette icons. |
| `standard` | Predefined sections and fields (Dynamics templates). Same question flow but backed by a fixed document structure. Examples: Executive Memo, Contract Agreement, Budget Plan, Employee Onboarding, Statement of Work. |
| `slide` | PowerPoint presentation templates. Shown in the "Templates" toolbar section with thumbnails. Open in a drawer when clicked. |

Template object shape:
```javascript
{
  id: 'executive-memo',
  name: 'Executive Memo',
  description: 'Formal communication for leadership',
  icon: 'document',
  category: 'COMMUNICATION',
  type: 'standard',
  tags: ['memo', 'executive', 'leadership'],
  sections: [{
    id: 'header',
    title: 'Header',
    fields: [
      { id: 'to', label: 'To', type: 'text', required: true },
      { id: 'subject', label: 'Subject', type: 'text', required: true }
    ]
  }]
}
```

---

## 8. AI Instruction Files

Stored in `/Instructions/`. Read at runtime by the server — edit them without restarting.

### `document-agent-instructions.md`
6-step pipeline for question generation:
1. **Intent validation** — Detect: continuation of clarification, cold start, URL input, compound requests
2. **Determine document type** — Explicit (user said it), inferred (implied), or determined (AI decides)
3. **Generate canonical question set** — 6–10 questions, prefer select/multiselect over free text
4. **Refine from context** — Remove questions answerable from the prompt; pre-fill inferred values
5. **Categorise** — If ≥7 questions, group into 2–4 named categories
6. **Extract additional context** — Pull out tone, audience, scope, structure hints into tagged context entries

Rules: Never use "Other" as an option. Never guess document type without marking as inferred. Title/name questions use `select` with AI-suggested options.

### `document-agent-instructions.md` (Question Chat Agent section)
25 input type classifications for chat messages on the questions page. Core behaviors:
- **Populate field** — Directly set a field value
- **Update field** — Modify an existing answer
- **Store context** — Save as `additionalContext` entry (not a field)
- **Answer user question** — Conversational response
- **Silent action** — No chat response, just update fields

Confidence tiers: high (populate silently), medium (populate + note "inferred"), low (ask for clarification).

---

## 9. Scroll Behaviour in Chat Sidebar (StepOutline)

The chat sidebar (`StepOutline.jsx`, `ChatPanel` component) uses a specific scroll pattern:
- Scroll container has `position: relative` so `element.offsetTop` is relative to it
- A **spacer div** at the end of the message list has `height = scrollArea.clientHeight` (set imperatively via ref on each message update)
- On new message: `scrollArea.scrollTop = lastUserMessage.offsetTop`
- This guarantees the last user message is always at the top of the visible area, even with few messages
- No `scrollIntoView` — direct `scrollTop` assignment only

---

## 10. Animation Patterns

### Stage transitions (`FlowController.jsx`)
- `AnimatePresence` with `motion.div` wrapping each stage
- Stages fade/slide; StepOutline mounts immediately when chat phase starts (visible behind StepChat)

### StepChat morph transition
- On entry: full-screen `position: fixed` panel animates in
- On exit to outline: clips to the floating card's exact screen position using `clip-path: inset(...)` animation
- Card position calculated with `getCardDims()` which reads `window.innerWidth`

### Framer Motion `layoutId` for mode picker pill
Each `ModeThemeRow` instance uses a unique `pillLayoutId` prop (default: `"mode-pill-cards"`) so the dark pill behind the selected mode animates with spring physics. Unique IDs prevent conflicts when multiple instances are mounted simultaneously:
- `"mode-pill-cards"` — front page
- `"mode-pill-chat"` — StepChat top bar
- `"mode-pill-outline"` — StepOutline top bar

---

## 11. Current Branch & Recent Work

**Active branch**: `chat-first`

Recent changes (from git log):
- Chat-first UI overhaul: full-screen chat (`StepChat`) with FloatingChatCard behind it
- `InlineQuestionForm`: choice questions first, auto-focus text inputs, multi-input card for >5 questions
- Outline loading sequence fixed
- FloatingChatCard: stage-aware titles, fixed height, aligned exit animation
- `ModeThemeRow`: unique `pillLayoutId` per instance to fix layout animation conflicts
- "Back to chat" button styled to Templafy secondary ghost spec (transparent bg, #464646, 14px/600)
- Chat message list scroll: spacer + `scrollTop = offsetTop` pattern
- Input card in StepOutline made `position: absolute` (outside scroll flow)

---

## 12. Key Conventions

- **`useDocument()`** — the hook to access DocumentContext in any component
- **`STAGES`** object exported from DocumentContext — use for all stage comparisons
- **`resetFlow()`** — context function that resets all state and increments `resetCount` (used as React key to force fresh component instances)
- **Processing helpers** in `processingHelpers.js` handle all AI orchestration; components just call them
- **`data-role="user"`** attribute on user message divs — used by scroll logic to find the last user message via DOM query
- **`data-chat-msg`** attribute on all message divs in StepChat — used by scroll logic there
- Instruction files in `/Instructions/` drive all AI behaviour — the server reads them at request time
- `planSpeed` ("Quick" / "Balanced" / "Thorough") and `selectedTheme` are stored in DocumentContext and passed to the AI pipeline to influence output quality/style
