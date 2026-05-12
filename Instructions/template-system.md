# Template System — Reference

## Context
Templates define the presentation types available in the application. They control what appears on the selection page, how questions are generated, and how the presentation structure is defined. Templates are defined in `src/utils/documentTemplates.js`.

---

## Template Structure

```javascript
{
  id: 'template-id',               // Unique identifier (kebab-case)
  name: 'Template Name',           // Display name
  description: 'Short description', // Shown on cards and in the drawer
  icon: 'lucide-icon-name',        // Icon identifier for display
  category: 'business',            // One of: business, project, communication, finance, legal, marketing
  type: 'aiQuestion',              // 'aiQuestion' or 'standard'
  tags: ['keyword1', 'keyword2'],  // Used for typeahead search matching
  flowType: 'agentic',             // 'agentic' or 'standard' (legacy compat)
  keywords: ['keyword1'],          // Legacy keyword matching

  // Document schema — defines sections and fields
  sections: [
    {
      id: 'section-id',
      title: 'Section Title',
      icon: 'icon-name',
      fields: [
        {
          id: 'field-id',
          label: 'Field Label',
          type: 'text | textarea | email',
          required: true | false
        }
      ]
    }
  ],

  // Optional properties that change flow behaviour:
  questions: [...],                // Predefined questions (skips AI generation)
  hasDirectTemplate: true,         // Opens directly without questions
}
```

---

## How Templates Control Flow Behaviour

Templates determine which **question variant** is used at Stage 3 (Questions). The routing logic lives in `processingHelpers.js`:

### Path 1: No template selected (AI Create)
When the user types a free-text description without selecting a template, or selects "Create with AI":
- `aiCreateEnabled` is true, `selectedTemplate` is null
- If the backend API is available: input is sent to `/api/generate-questions` and the Document Agent generates contextual questions
- If the backend API is unavailable: `processFallback()` handles clarification chat and generates contextual questions via `buildFallbackQuestions()`
- **Variant**: `QUESTION_VARIANTS.AI`

### Path 2: Template with `hasDirectTemplate: true`
When a template has the `hasDirectTemplate` flag:
- Questions are skipped entirely
- The flow goes directly to the `TemplateDialog` component
- **Variant**: `QUESTION_VARIANTS.TEMPLATE`

### Path 3: Template with predefined questions
When a template has `flowType: 'agentic'` or a `questions` array:
- The predefined questions from the template are used
- If no `questions` array exists, questions are generated from the template's sections via `getDefaultQuestionsForTemplate()`
- **Variant**: `QUESTION_VARIANTS.PREDEFINED`

### Path 4: Template without questions (fallback)
When a template has none of the above properties:
- Falls back to the AI pipeline — calls `/api/generate-questions` with the user's input
- **Variant**: `QUESTION_VARIANTS.AI`

---

## Template Categories

```
CATEGORIES = {
  BUSINESS:        'business'
  PROJECT:         'project'
  COMMUNICATION:   'communication'
  FINANCE:         'finance'
  LEGAL:           'legal'
  MARKETING:       'marketing'
}
```

Categories are used for organisation and display in the template drawer.

---

## Template Types

### `type: 'aiQuestion'`
These are "agentic" templates that appear as cards on the selection page. They are designed for the AI-guided question flow:
- Shown in the card carousel on the Hero layout
- Clicking them triggers `processSelection()` to generate or load questions
- They typically have `flowType: 'agentic'` and detailed `sections` arrays

### `type: 'standard'`
Standard templates that use a predefined form. They appear in the template toolbar (slide-style grid) and in the template drawer.

---

## Typeahead Search Matching

When the user types in the input bar, templates are matched using semantic search (`useTemplateSearch` hook → `templateMatchingService.ts`). The search considers:
- `tags` array — primary matching targets
- `name` — template name (word-boundary matching prevents partial-stem false positives)
- `description` — template description
- `keywords` — legacy keyword list

**Matching features**:
- Synonym expansion (e.g. "deck" matches "presentation", "QBR" matches "quarterly")
- Levenshtein fuzzy matching (distance ≤ 2, min length 4 chars)
- Word-boundary-aware substring matching (e.g. "present" does NOT match "presentation")
- Score weighting: NAME_EXACT (100) > NAME_STARTS_WITH (50) > NAME_CONTAINS (30) > TAG_EXACT (20) > TAG_STARTS_WITH (15) > TAG_CONTAINS (10) > CATEGORY_MATCH (8) > DESCRIPTION_CONTAINS (5)
- A score >= 80 auto-selects the matched template
- Lower scores appear as suggestions in the typeahead dropdown
- Must have at least one name or exact tag match to qualify (description/category alone won't surface a result)

---

## Custom Templates

The `createCustomTemplate()` function in `documentTemplates.js` creates a template on the fly:

```javascript
createCustomTemplate({ name, description, sections })
```

This generates a template with `id: 'custom-{timestamp}'` and `type: 'standard'`.

---

## Existing Templates

| ID | Name | Category | Type |
|----|------|----------|------|
| strategic-proposal | Strategic Proposal | business | aiQuestion |
| project-brief | Project Brief | project | aiQuestion |
| meeting-notes | Meeting Notes | communication | aiQuestion |
| status-report | Status Report | project | aiQuestion |
| quarterly-report | Quarterly Business Report | business | aiQuestion |
| sales-presentation | Sales Presentation | business | aiQuestion |
| executive-memo | Executive Memo | communication | aiQuestion |
| contract-agreement | Contract Agreement | legal | aiQuestion |
| budget-plan | Budget Plan | finance | aiQuestion |
| marketing-brief | Marketing Brief | marketing | aiQuestion |
| employee-onboarding | Employee Onboarding | business | aiQuestion |
| product-roadmap | Product Roadmap | project | aiQuestion |
| case-study | Case Study | marketing | aiQuestion |
| statement-of-work | Statement of Work | legal | aiQuestion |

**Note**: There is no standalone "Presentation" template — generic presentation requests are handled by the "Create from scratch with AI" path, which uses the AI pipeline or fallback engine to generate contextual questions.
