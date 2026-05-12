import { STAGES, QUESTION_VARIANTS } from '../../../contexts/DocumentContext'
import { generateInitialQuestions, isInitialized, initGemini, prefillAnswers } from '../../../services/gemini'

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

function generateTitle(input, docType) {
  // Build a dynamic strip list: only remove words that already appear in the docType label
  // to avoid redundancy like "Sales Proposal: Proposal"
  const docTypeWords = docType.toLowerCase().split(/\s+/)
  const stripPattern = docTypeWords
    .filter(w => w.length > 2) // skip tiny words like "a", "of"
    .map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) // escape regex chars
    .join('|')

  const topic = input
    .replace(/^(create|make|build|write|draft|prepare)\s+(a|an|the)?\s*/i, '')
    .replace(stripPattern ? new RegExp(`\\s+(${stripPattern})$`, 'i') : /(?!)/, '')
    .trim()

  if (topic && topic.length < 50) {
    return `${docType}: ${topic.charAt(0).toUpperCase() + topic.slice(1)}`
  }

  return `New ${docType}`
}

// Exported so StepChat can use the same prompts when the user switches templates mid-conversation.
// Context prompts shown before questions when a template card is clicked with no prior context.
// Keyed by template id — these gather the context needed to make questions relevant.
export const TEMPLATE_CONTEXT_PROMPTS = {
  'status-report':       `What project or initiative is this status report for? A sentence or two about where things stand is enough.`,
  'action-report':       `What actions or work is this covering? Give me a quick overview of what happened.`,
  'business-case':       `What are you making the case for? Briefly describe the investment, initiative, or decision you need approved.`,
  'executive-briefing':  `What's the briefing about? Give me a quick summary of the situation or decision you need to bring to leadership.`,
  'project-plan':        `What project are you planning? A brief description of the goal and scope is all I need to get started.`,
  'strategic-proposal':  `What's the proposal about? Tell me the idea, strategy, or plan you're looking to pitch and who you're presenting to.`,
  'initiative-brief':    `What initiative or programme are you briefing? Describe it in a sentence or two.`,
  'performance-review':  `Who is this review for and what's the context? For example, their role, team, and the period being reviewed.`,
  'retrospective':       `What project or sprint is this retrospective for? A quick description of what happened is a great starting point.`,
  'executive-memo':      `What's the memo about? Give me a quick overview of the topic, decision, or update you're communicating.`,
  'meeting-notes':       `What meeting is this for? Tell me the topic, who was involved, and roughly when it took place.`,
  'employee-onboarding': `Who are you onboarding and into what role or team? A quick description helps me tailor the plan.`,
  'budget-plan':         `What is the budget or spend plan for? Describe the initiative, project, or team it covers.`,
  'project-brief':       `What's the project? A short description of the goal, scope, and who it's for is a great start.`,
  'contract-agreement':  `What is this contract or agreement for? Briefly describe the parties involved and what's being agreed.`,
  'sow':                 `What is the statement of work covering? Describe the engagement, deliverables, or scope you need to define.`,
}

export const TEMPLATE_CONTEXT_FALLBACK = (name) =>
  `Before I start the questions, tell me a bit about what you need this ${name} for — a sentence or two is enough.`

function getDefaultQuestionsForTemplate(template) {
  if (!template.sections) return []

  return template.sections.slice(0, 5).map((section, idx) => ({
    id: `section-${idx}`,
    text: section.question || section.title,
    type: 'textarea',
    required: idx === 0,
    placeholder: section.description || `Enter details for ${section.title}...`,
  }))
}

/**
 * Map the AI pipeline response into the flat question format the frontend expects.
 * Also extracts pre-filled answers.
 * Includes defensive validation to silently drop malformed entries.
 */
function mapAIResponse(aiResponse) {
  const questions = []
  const prefilled = {}

  for (const category of aiResponse.categories || []) {
    for (const q of category.questions || []) {
      // Filter out questions where id or question text is missing
      if (!q.id || !q.question) continue

      questions.push({
        id: q.id,
        text: q.question,
        type: q.inputType,
        options: q.options ?? undefined,
        required: true, // AI controls the set; all questions are relevant
        category: category.name,
        inferred: q.inferred,
      })

      if (q.answer != null && q.answer !== '') {
        prefilled[q.id] = q.answer
      }
    }
  }

  // Build additional context string from AI response
  let additionalContextText = ''
  if (aiResponse.additionalContext?.length > 0) {
    additionalContextText = aiResponse.additionalContext
      .map(ctx => {
        const prefix = ctx.tag !== 'general' ? `[${ctx.tag}] ` : ''
        return `• ${prefix}${ctx.value}`
      })
      .join('\n')
  }

  return { questions, prefilled, documentType: aiResponse.documentType ?? 'Document', additionalContextText }
}

/**
 * Build a combined prompt from chat history + current message.
 * If the conversation contains a prior clarification exchange, merge
 * all turns into a single context string so the AI pipeline treats it
 * as a continuation rather than a cold-start prompt.
 */
function buildCombinedInput(inputValue, chatHistory) {
  if (!chatHistory || chatHistory.length === 0) return inputValue

  // Check if the last assistant message was a clarification
  const lastAssistant = [...chatHistory].reverse().find(m => m.role === 'assistant')
  if (!lastAssistant) return inputValue

  // Combine all messages into a single context string
  const parts = chatHistory.map(m => {
    const label = m.role === 'user' ? 'User' : 'Assistant'
    return `${label}: ${m.content}`
  })
  parts.push(`User: ${inputValue}`)
  return parts.join('\n\n')
}

const FALLBACK_STOP_WORDS = new Set(['a', 'an', 'the', 'for', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'of', 'is', 'it', 'my', 'me', 'we', 'our', 'with', 'about', 'from', 'that', 'this', 'will', 'can', 'has', 'have', 'need', 'want', 'some', 'get', 'do', 'be', 'so', 'if', 'up', 'out', 'just', 'please', 'could', 'would', 'like', 'yes', 'yeah', 'sure', 'ok', 'okay'])
const FALLBACK_CREATION_VERBS = new Set(['create', 'make', 'build', 'write', 'draft', 'prepare', 'present', 'generate', 'put', 'together'])

const FALLBACK_TYPE_MAP = [
  [/\bpitch\s*deck\b/, 'Pitch Deck'],
  [/\b(proposal|bid)\b/, 'Proposal'],
  [/\bpitch\b/, 'Pitch Deck'],
  [/\b(presentation|deck|slides|ppt|powerpoint)\b/, 'Presentation'],
  [/\b(report|update|status)\b/, 'Report'],
  [/\b(memo|memorandum|brief)\b/, 'Memo'],
  [/\b(plan|strategy|roadmap)\b/, 'Plan'],
  [/\b(contract|agreement|nda|sow)\b/, 'Contract'],
  [/\b(meeting|minutes|notes|agenda)\b/, 'Meeting Notes'],
  [/\b(case study)\b/, 'Case Study'],
  [/\b(quarterly|qbr)\b/, 'Quarterly Report'],
  [/\b(onboarding|training)\b/, 'Onboarding Guide'],
  [/\b(budget|financial)\b/, 'Budget Plan'],
  [/\b(marketing)\b/, 'Marketing Brief'],
  [/\b(guide|handbook|manual)\b/, 'Guide'],
  [/\b(letter|email)\b/, 'Letter'],
  [/\b(resume|cv)\b/, 'Resume'],
  [/\b(document|doc)\b/, 'Document'],
]

/**
 * Extract doc type and topic words from a single message string.
 */
function extractFromText(text) {
  const lower = (text || '').toLowerCase().trim()
  const core = lower
    .replace(/^(can you |could you |please )?(create|make|build|write|draft|prepare|generate|put together)\s+(me\s+)?(a|an|the|some)?\s*/i, '')
    .trim()

  let docType = null
  for (const [pattern, type] of FALLBACK_TYPE_MAP) {
    if (pattern.test(lower)) { docType = type; break }
  }

  const docTypeWords = new Set((docType || '').toLowerCase().split(/\s+/))
  const topicWords = core.split(/\s+/).filter(w =>
    w.length > 1 &&
    !FALLBACK_STOP_WORDS.has(w) &&
    !FALLBACK_CREATION_VERBS.has(w) &&
    !docTypeWords.has(w)
  )

  return { docType, topicWords }
}

/**
 * Generate a contextual follow-up question based on the subject.
 * Tries to sound like a human assistant figuring out what kind of
 * presentation to build - not a generic chatbot.
 */
function getContextualFollowUp(subject) {
  const s = subject.toLowerCase()

  // Data / numbers / metrics - likely a report-style presentation
  if (/\b(numbers|data|results|metrics|figures|stats|sales|revenue|budget|forecast|financ|quarter|q[1-4])\b/.test(s)) {
    return `A presentation on ${subject} - I'll get that started. Is this for an internal review or an external audience?`
  }

  // People / team / culture - likely internal comms
  if (/\b(team|culture|people|employee|staff|onboarding|hiring|hr|values|morale)\b/.test(s)) {
    return `A presentation on ${subject} - nice. Who is this for, and what's the occasion?`
  }

  // Product / feature / launch / roadmap - likely a pitch or update
  if (/\b(product|feature|launch|roadmap|release|update|demo|prototype|app|platform|tool|service)\b/.test(s)) {
    return `A presentation on ${subject} - got it. Is this a pitch, a demo, or more of a status update?`
  }

  // Strategy / plan / initiative / project
  if (/\b(strategy|plan|initiative|project|proposal|idea|vision|mission|goal|objective)\b/.test(s)) {
    return `A presentation on ${subject} - sounds important. Are you proposing this to leadership, or aligning a team?`
  }

  // Client / customer / partner - likely external-facing
  if (/\b(client|customer|partner|investor|stakeholder|board|prospect)\b/.test(s)) {
    return `A presentation on ${subject} - sure. What do you need them to walk away with?`
  }

  // Training / education / how-to
  if (/\b(training|workshop|course|lesson|tutorial|how.?to|learn|teach|educat)\b/.test(s)) {
    return `A presentation on ${subject} - great. What level is the audience, and what should they be able to do afterwards?`
  }

  // Generic fallback - ask how they want to present it
  return `A presentation about ${subject} - sounds good! Tell me more about how you'd like to present this.`
}

/**
 * Fallback processing when the backend API is unavailable.
 * Accumulates document type, topic, and audience across the full chat history
 * to build context progressively. Returns clarificationResponse when more info
 * is needed, or questions when enough context has been gathered.
 */
function processFallback(input, chatHistory) {
  // Accumulate context from all user messages in the conversation
  let docType = null
  const allTopicWords = []
  const userMessages = []

  if (chatHistory && chatHistory.length > 0) {
    for (const msg of chatHistory) {
      if (msg.role === 'user') {
        userMessages.push(msg.content)
        const extracted = extractFromText(msg.content)
        if (extracted.docType && !docType) docType = extracted.docType
        allTopicWords.push(...extracted.topicWords)
      }
    }
  }

  // Also extract from current input
  const current = extractFromText(input)
  if (current.docType && !docType) docType = current.docType
  allTopicWords.push(...current.topicWords)

  // Deduplicate topic words
  const topicWords = [...new Set(allTopicWords)]

  // Filter out words that are part of the doc type
  const docTypeWords = new Set((docType || '').toLowerCase().split(/\s+/))
  const meaningfulTopicWords = topicWords.filter(w => !docTypeWords.has(w))

  const topic = meaningfulTopicWords.join(' ')
  const hasTopic = meaningfulTopicWords.length > 0
  const hasDocType = !!docType
  const turnCount = userMessages.length + 1 // including current

  // Full text from all user messages - used for contextual question generation
  const allUserText = [...userMessages, input].filter(Boolean).join(' ')

  // Use the raw user input for natural-sounding clarifications
  const userSaid = input.trim()

  // No topic at all - ask what it's about
  if (!hasDocType && !hasTopic) {
    return {
      clarificationResponse: "I'd love to help! What kind of document do you need, and what should it be about?"
    }
  }

  // Know the topic but not the format - always ask rather than silently guess
  if (!hasDocType) {
    const subject = userSaid.replace(/^(a|an|the)\s+/i, '')
    if (turnCount === 1) {
      // First turn - ask a contextual follow-up to learn more
      return { clarificationResponse: getContextualFollowUp(subject) }
    } else {
      // Subsequent turns - ask directly what type they need
      return {
        clarificationResponse: `What type of document do you need - a presentation, a proposal, a report, or something else?`
      }
    }
  }

  if (!hasTopic) {
    // Have format but no topic
    return {
      clarificationResponse: `What specifically should the ${docType.toLowerCase()} cover, and who's the audience?`
    }
  }

  // Have both - generate questions
  // Build additional context from all user messages in the chat
  const additionalContextText = buildAdditionalContextFromChat(userMessages, input, docType, topic)

  return {
    documentType: docType,
    questions: buildFallbackQuestions(docType, topic, allUserText),
    additionalContextText,
  }
}

/**
 * Build additional context text from the chat conversation.
 * Produces a single coherent summary from user messages only,
 * so the Additional Context section gets one clean entry.
 */
function buildAdditionalContextFromChat(priorUserMessages, currentInput, docType, topic) {
  const allUserMessages = [...priorUserMessages, currentInput].filter(Boolean)
  if (allUserMessages.length <= 1) return '' // Only one message = the initial prompt, no chat context to capture

  // Join all user messages into a single context string
  return allUserMessages.map(msg => msg.trim()).join('. ').replace(/\.\./g, '.')
}

/**
 * Build contextual questions based on the accumulated topic and doc type.
 * Analyses what the user has told us and generates questions that fill in
 * the gaps - never asking about things already established.
 */
function buildFallbackQuestions(docType, topic, allUserText) {
  const context = (allUserText || topic || '').toLowerCase()

  // Track what's already known so we don't ask redundant questions
  const hasAudience = /\b(for|audience|team|employees|clients|customers|students|kids|children|managers|executives|leadership|board|investors|stakeholders|beginners|new hires)\b/.test(context)
  const hasPurpose = /\b(to teach|to explain|to pitch|to sell|to report|to update|to train|to onboard|to convince|to persuade|to inform|to present|to review|to propose|overview of|introduction to)\b/.test(context)
  const hasStructure = /\b(step.?by.?step|rules|sections|chapters|outline|agenda|breakdown|guide|how.?to|walkthrough|tutorial|overview|intro|summary)\b/.test(context)
  const hasTone = /\b(formal|casual|fun|serious|professional|friendly|playful|engaging|technical|simple|concise)\b/.test(context)

  // Detect topic categories for specialized questions
  const isGame = /\b(game|play|rules|board game|card game|video game|rpg)\b/.test(context)
  const isProduct = /\b(product|feature|launch|app|platform|tool|service|demo|software)\b/.test(context)
  const isData = /\b(data|numbers|results|metrics|sales|revenue|budget|forecast|quarter|q[1-4]|performance|kpi)\b/.test(context)
  const isPeople = /\b(culture|team|employee|onboarding|hiring|values|people|hr)\b/.test(context)
  const isStrategy = /\b(strategy|plan|roadmap|initiative|project|proposal|vision|goal)\b/.test(context)
  const isTraining = /\b(training|workshop|course|lesson|tutorial|how.?to|learn|teach)\b/.test(context)

  const questions = []
  let id = 1

  const add = (text, type = 'text', opts = {}) => {
    questions.push({
      id: `q${id++}`,
      text,
      type,
      required: opts.required !== false,
      options: opts.options || undefined,
      category: opts.category || null,
    })
  }

  // Always ask about the specific subject if we only have a vague topic
  if (topic.split(' ').length <= 2) {
    if (isGame) {
      add('What is the name of the game?')
    } else if (isProduct) {
      add('What is the name of the product or service?')
    } else {
      add(`What specifically should this ${(docType || 'presentation').toLowerCase()} cover?`)
    }
  }

  // Audience - skip if already stated
  if (!hasAudience) {
    if (isGame) {
      add('Who will be learning this game? (e.g. kids, family, new players)')
    } else if (isTraining) {
      add('Who is the training for, and what is their experience level?')
    } else {
      add('Who is the audience for this presentation?')
    }
  }

  // Purpose / goal - skip if already stated
  if (!hasPurpose) {
    if (isGame) {
      add('What should players understand after seeing this? (e.g. how to play, strategy tips, overview)')
    } else if (isData) {
      add('What should the audience take away from these numbers?', 'textarea')
    } else if (isStrategy) {
      add('What decision or action should this presentation drive?', 'textarea')
    } else {
      add('What is the main goal of this presentation?', 'textarea')
    }
  }

  // Structure / content - contextual to the topic
  if (!hasStructure) {
    if (isGame) {
      add('What sections should be covered? (e.g. setup, rules, turns, scoring, tips)', 'textarea')
    } else if (isData) {
      add('What time period and metrics should be highlighted?', 'textarea')
    } else if (isProduct) {
      add('What aspects should be featured? (e.g. features, benefits, pricing, demo)', 'textarea')
    } else if (isPeople) {
      add('What themes should be highlighted? (e.g. values, perks, team structure, mission)', 'textarea')
    } else {
      add('What are the key points or sections to include?', 'textarea')
    }
  } else {
    // They told us about structure - ask about depth instead
    if (isGame) {
      add('How detailed should the rules explanation be? Any edge cases or advanced rules to include?', 'textarea')
    } else {
      add('Any specific details or examples that should be included?', 'textarea')
    }
  }

  // Contextual extras based on topic type
  if (isGame) {
    add('How many players does the game support, and how long does a typical game take?')
    add('Are there any visual elements to include? (e.g. board layout, card examples, diagrams)', 'textarea', { required: false })
  } else if (isData) {
    add('Should this include charts or visualizations? What format?', 'textarea', { required: false })
    add('Are there comparisons to highlight? (e.g. vs. last quarter, vs. target)', 'textarea', { required: false })
  } else if (isProduct) {
    add('What is the competitive advantage or key differentiator?', 'textarea', { required: false })
    add('Is there a call to action? (e.g. sign up, buy, schedule demo)', { required: false })
  } else if (isStrategy) {
    add('What is the timeline for this plan?', { required: false })
    add('What resources or budget are involved?', 'textarea', { required: false })
  } else if (isTraining) {
    add('Are there exercises or activities to include?', 'textarea', { required: false })
    add('How long should the training session be?', { required: false })
  }

  // Tone - only if not already specified
  if (!hasTone) {
    add('What tone should the presentation have?', 'select', {
      required: false,
      options: isGame
        ? ['Fun & Engaging', 'Clear & Instructional', 'Visual & Minimal', 'Detailed & Thorough']
        : isData
        ? ['Executive Summary', 'Detailed Analysis', 'Visual Dashboard', 'Narrative']
        : ['Professional', 'Casual', 'Formal', 'Persuasive', 'Fun & Engaging'],
    })
  }

  // Always offer a catch-all at the end
  add('Anything else to keep in mind?', 'textarea', { required: false })

  return questions
}

/**
 * Call the AI pipeline with an AbortController timeout.
 * Throws a structured error on timeout or failure - no fallback questions.
 */
async function callAIWithTimeout(combinedInput, chatHistory) {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 30000)

  try {
    const aiResponse = await generateInitialQuestions(combinedInput, chatHistory, {
      signal: controller.signal,
    })
    clearTimeout(timeoutId)
    return aiResponse
  } catch (error) {
    clearTimeout(timeoutId)

    if (error.name === 'AbortError' || controller.signal.aborted) {
      const timeoutError = new Error(
        'This is taking longer than expected. Please try again \u2014 it usually only takes a few seconds.'
      )
      timeoutError.type = 'timeout'
      throw timeoutError
    }

    const apiError = new Error(
      'Something went wrong while generating your questions. Please try again, and if the problem persists, check your connection.'
    )
    apiError.type = 'error'
    throw apiError
  }
}

/**
 * Enforce the rule: at most 3 form (text/textarea) questions per question set.
 * All choice questions are kept; excess text questions are dropped.
 */
function clientPrefillFromInput(questions, inputValue, chatHistory) {
  const allText = [
    ...((chatHistory || []).map(m => m.content || '')),
    inputValue || '',
  ].join(' ').toLowerCase()

  const prefilled = {}
  for (const q of questions) {
    if (q.type === 'select' && q.options?.length) {
      const match = q.options.find(opt => allText.includes(opt.toLowerCase()))
      if (match) prefilled[q.id] = match
    } else if (q.type === 'multiselect' && q.options?.length) {
      const matches = q.options.filter(opt => allText.includes(opt.toLowerCase()))
      if (matches.length > 0) prefilled[q.id] = matches.join(', ')
    }
  }
  return prefilled
}

function enforceQuestionRules(questions) {
  const MAX_FORM = 3
  let formCount = 0
  return questions.filter(q => {
    const isChoice = q.type === 'select' || q.type === 'multiselect'
    if (isChoice) return true
    if (formCount < MAX_FORM) { formCount++; return true }
    return false
  })
}

/**
 * Run the processing logic. Calls setStatus to update the loading message.
 */
export async function processSelection({
  inputValue,
  selectedTemplate,
  aiCreateEnabled,
  setStatus,
  setDocumentType,
  setDocumentTitle,
  setQuestions,
  setQuestionVariant,
  setAnswer,
  setStage,
  onThinkingComplete,
  chatHistory,
}) {
  await delay(400)

  let variant = QUESTION_VARIANTS.AI
  let questions = []
  let docType = ''

  // Step 0: if conversation history exists with a prior clarification,
  // combine all messages into a single prompt for the AI pipeline.
  const combinedInput = buildCombinedInput(inputValue, chatHistory)

  if (aiCreateEnabled || !selectedTemplate) {
    // Quick check: if input is a URL, ask what they want to create from it
    const isUrl = /^(https?:\/\/|www\.)\S+/i.test(inputValue.trim())
    if (isUrl) {
      if (onThinkingComplete) onThinkingComplete()
      return {
        clarificationResponse: "I see you've shared a link - what would you like to create from it? A summary, a proposal, a pitch deck?"
      }
    }

    // Quick check: if input is too vague to identify a document, ask for clarification
    // before wasting time on an API call
    const extracted = extractFromText(combinedInput)
    if (!extracted.docType && extracted.topicWords.length < 2 && (!chatHistory || chatHistory.filter(m => m.role === 'user').length < 2)) {
      if (onThinkingComplete) onThinkingComplete()
      return {
        clarificationResponse: "I'd love to help! What kind of document do you need, and what should it be about?"
      }
    }

    setStatus('Understanding your request...')
    await delay(600)
    setStatus('Working on it...')

    // Ensure API is initialized
    let apiReady = isInitialized()
    if (!apiReady) {
      try {
        const apiKey = import.meta.env.VITE_CLAUDE_API_KEY
        if (apiKey) {
          await initGemini(apiKey)
          apiReady = true
        }
      } catch (err) {
        console.error('Failed to initialize API:', err)
      }
    }

    if (apiReady) {
      setStatus('Analysing your request...')

      // Call the AI pipeline with timeout - throws on failure (no fallback)
      // Pass inputValue (not combinedInput) - chatHistory is sent separately as structured messages
      const aiResponse = await callAIWithTimeout(inputValue, chatHistory)

      // Step 0: if the AI returned a clarification instead of questions, bail out
      if (aiResponse.clarificationResponse) {
        return { clarificationResponse: aiResponse.clarificationResponse }
      }

      // Only now do we know questions are coming
      setStatus('Generating tailored questions...')
      await delay(700)
      setStatus('Structuring your document...')
      await delay(500)
      const mapped = mapAIResponse(aiResponse)

      docType = mapped.documentType
      questions = mapped.questions

      setDocumentType(docType)
      setDocumentTitle(generateTitle(inputValue, docType))
      setQuestions(enforceQuestionRules(questions))
      setQuestionVariant(QUESTION_VARIANTS.AI)

      // Pre-fill answers from AI response
      if (setAnswer) {
        setStatus('Pre-filling known details...')
        for (const [questionId, value] of Object.entries(mapped.prefilled)) {
          setAnswer(questionId, value)
        }
        // Don't dump chat into additional context - StepChat will extract fields from conversation
      }
    } else {
      // API not available - use fallback questions so the app still works
      setStatus('Preparing questions...')
      const fallback = processFallback(inputValue, chatHistory)

      // If the prompt is too vague, return clarification instead of questions
      if (fallback.clarificationResponse) {
        return { clarificationResponse: fallback.clarificationResponse }
      }

      docType = fallback.documentType
      questions = fallback.questions

      setDocumentType(docType)
      setDocumentTitle(generateTitle(inputValue, docType))
      setQuestions(enforceQuestionRules(questions))
      setQuestionVariant(QUESTION_VARIANTS.AI)

      // Don't dump chat into additional context - StepChat will extract fields from conversation
    }

    // Show questions inline in chat
    if (onThinkingComplete) onThinkingComplete()
    setStage('SHOW_QUESTIONS')
    return
  } else if (selectedTemplate) {
    // If this is the first call (no prior chat exchange) and the user hasn't already provided
    // meaningful context in their input, ask for it before showing questions.
    const inputHasContext = inputValue &&
      inputValue.trim().toLowerCase() !== selectedTemplate.name.toLowerCase() &&
      inputValue.trim().length > selectedTemplate.name.length + 8
    const hasContext = (chatHistory && chatHistory.length > 1) || inputHasContext
    if (!hasContext) {
      const prompt = TEMPLATE_CONTEXT_PROMPTS[selectedTemplate.id] || TEMPLATE_CONTEXT_FALLBACK(selectedTemplate.name)
      return { clarificationResponse: prompt }
    }

    setStatus(`Loading ${selectedTemplate.name}...`)
    await delay(300)
    setStatus('Preparing document template...')

    docType = selectedTemplate.name
    setDocumentType(docType)
    setDocumentTitle(`New ${docType}`)

    if (selectedTemplate.hasDirectTemplate) {
      variant = QUESTION_VARIANTS.TEMPLATE
    } else if (selectedTemplate.flowType === 'agentic' || selectedTemplate.questions) {
      variant = QUESTION_VARIANTS.PREDEFINED
      questions = selectedTemplate.questions || getDefaultQuestionsForTemplate(selectedTemplate)
    } else {
      // Template without direct questions - use AI pipeline
      setStatus('Generating tailored questions...')

      let aiSuccess = false
      if (!isInitialized()) {
        try {
          const apiKey = import.meta.env.VITE_CLAUDE_API_KEY
          if (apiKey) await initGemini(apiKey)
        } catch (err) {
          console.error('Failed to initialize API:', err)
        }
      }

      if (isInitialized()) {
        try {
          const aiResponse = await callAIWithTimeout(inputValue, chatHistory)
          const mapped = mapAIResponse(aiResponse)
          questions = mapped.questions
          variant = QUESTION_VARIANTS.AI
          aiSuccess = true

          if (setAnswer) {
            for (const [questionId, value] of Object.entries(mapped.prefilled)) {
              setAnswer(questionId, value)
            }
            // Don't dump chat into additional context
          }
        } catch (err) {
          console.warn('AI pipeline failed for template, falling back:', err.message)
        }
      }

      if (!aiSuccess) {
        // Fallback to local questions
        setStatus('Preparing questions...')
        const fallback = processFallback(inputValue, chatHistory)
        if (fallback.clarificationResponse) {
          return { clarificationResponse: fallback.clarificationResponse }
        }
        questions = fallback.questions || []
        variant = QUESTION_VARIANTS.AI
        // Don't dump chat into additional context
      }
    }

    setQuestions(enforceQuestionRules(questions))
    setQuestionVariant(variant)

    if (setAnswer && isInitialized()) {
      try {
        const aiPrefilled = await prefillAnswers(inputValue, chatHistory, questions)
        // Merge with client-side prefill (AI takes priority)
        const clientPrefilled = clientPrefillFromInput(questions, inputValue, chatHistory)
        const merged = { ...clientPrefilled, ...aiPrefilled }
        for (const [qId, value] of Object.entries(merged)) {
          if (value) setAnswer(qId, value)
        }
      } catch {
        // Fall back to client-side only
        const prefilled = clientPrefillFromInput(questions, inputValue, chatHistory)
        for (const [qId, value] of Object.entries(prefilled)) {
          setAnswer(qId, value)
        }
      }
    } else if (setAnswer) {
      const prefilled = clientPrefillFromInput(questions, inputValue, chatHistory)
      for (const [qId, value] of Object.entries(prefilled)) {
        setAnswer(qId, value)
      }
    }

    // Show questions inline in chat instead of navigating away
    if (onThinkingComplete) onThinkingComplete()
    setStage('SHOW_QUESTIONS')
    return
  }

  // Document type identified - transition from thinking to full processing
  if (onThinkingComplete) onThinkingComplete()

  setStage(STAGES.OUTLINE)
}
