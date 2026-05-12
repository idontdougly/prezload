# Document Creation Flow — Architecture v2

> **This is the current architecture.** `flow-architecture.md` (v1) is retained for legacy component reference only. The 5-stage model described in v1 is superseded by the 3-phase model below. `STAGES.PROCESSING` and `STAGES.OUTLINE` are no longer used as standalone screens.

---

## Overview

The document creation flow has three phases:

1. **Selection** — front-page entry point where the user describes their intent or picks a template
2. **Full-screen chat** — AI gathers context across multiple turns before the user proceeds
3. **Floating card** — a persistent bottom-anchored chat card that accompanies all subsequent steps

State is managed centrally through `DocumentContext.jsx`. The floating card carries the full conversation history from Phase 2 forward into all Phase 3 steps.

---

## Phase 1 — Selection (entry point)

**Component**: `StepSelection.jsx` — unchanged from v1.

The user types a free-text description or selects a template card. Submitting the first message navigates to Phase 2 instead of invoking the existing processing pipeline. The submitted message is carried forward as the opening chat bubble in Phase 2.

---

## Phase 2 — Full-screen chat

**Component**: `StepChat.jsx` *(new)*

The entire viewport below the top nav is a full-screen turn-by-turn chat. The user's first message (from Phase 1) appears as the opening bubble. The AI gathers context — asking clarifying questions about purpose, audience, scope, tone, and content — following the behaviour defined in `question-chat-agent-instructions.md`.

**Input area**: contains a persistent **"Skip questions"** button at all times.

**Transition to Phase 3** is triggered by any of:
- User clicking "Skip questions"
- User message expressing intent to proceed (AI detects this and confirms before advancing)
- AI proposing to proceed and user responding affirmatively

**Transition animation**: the chat panel animates smoothly downward, collapsing into the floating card. Planning/loading content is revealed behind it as Phase 3 begins.

---

## Phase 3 — Floating card (persistent)

**Component**: `FloatingChatCard.jsx` *(new)*

A single component anchored to the bottom-center of the screen. Persists across all Phase 3 steps from structure mapping through layout selection. Hidden when final document compilation begins.

### State A — Loading

Shown during outline/plan generation (structure mapping step).

- Displays agent progress label
- Segmented progress bar indicating generation status
- Input field always visible

### State B — Active

Shown after planning completes (layout selection step and beyond).

- Header label: **"Edit the plan"** with a collapse/expand chevron
- Input always visible in collapsed state
- Expanding grows the card upward from the bottom to ~50% viewport height
- Background content remains visible and scrollable behind the expanded card

**Conversation history**: the full message history from Phase 2 is preserved and sent with every subsequent message from the floating card.

---

## Steps within Phase 3

### Structure mapping *(was `STAGES.OUTLINE` in v1)*

Outline/section structure is generated behind the floating card while it displays **State A**. No separate full-screen outline stage exists — this happens as a background operation.

### Layout selection *(was `STAGES.QUESTIONS` in v1)*

The user reviews and edits sections and slide layouts. The floating card transitions to **State B** once generation completes. The user can send messages to the card to adjust the plan.

### Generating *(was `STAGES.CREATING` in v1)*

Final document compilation. The floating card is hidden at this point.

---

## Key differences from v1

| v1 | v2 |
|---|---|
| `STAGES.PROCESSING` — standalone loading screen | Removed — inline processing only |
| `STAGES.OUTLINE` — separate outline editor screen | Removed — structure mapping happens behind the floating card |
| `STAGES.QUESTIONS` — multi-question form | Renamed in purpose: now **layout selection** |
| Question gathering via form (`StepQuestions.jsx`) | Question gathering via Phase 2 full-screen chat (`StepChat.jsx`) |
| Chat clarification was a secondary fallback path | Chat is the primary interaction model from Phase 2 onward |

---

## AI behaviour reference

- Phase 2 chat AI behaviour: `Instructions/question-chat-agent-instructions.md`
- Document agent (structure/outline generation): `Instructions/document-agent-instructions.md`
- v1 legacy component reference: `Instructions/flow-architecture.md`
