/**
 * Named view presets. Each view maps slot names to variant indices.
 * Variant 0 is always the current/default implementation.
 *
 * When adding a new page layout variant:
 *  1. Create the variant component
 *  2. Add it to the relevant <Slot variants={[...]} />
 *  3. Register a new view here that references it by index
 */
export const views: Record<string, Record<string, number>> = {
  "V10": {
    sidebar: 0,
    topbar: 0,
    "selection-content": 1,
    "selection-input": 0,
    "questions-content": 0,
    "questions-input": 0,
    "template-card": 5,
    "chat-card": 0,
    "suggestion-card": 0,
  },
}
