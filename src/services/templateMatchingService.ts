/**
 * Template Matching Service
 *
 * Two-layer matching:
 * 1. Keyword matching (instant) - catches obvious cases like "A status report"
 * 2. Intent signals (instant) - catches semantic cases like "procurement renewal" → Strategic Proposal
 *
 * The hook also fires an LLM call for deep semantic understanding, which
 * upgrades the result asynchronously if it finds a better match.
 */

export interface DocumentTemplate {
  id: string;
  name: string;
  description: string;
  tags: string[];
  icon: string;
  category: string;
  type: 'standard' | 'aiQuestion' | 'slide';
  thumbnail?: string;
  flowType?: string;
  keywords?: string[];
  sections?: any[];
}

export interface ScoredTemplate {
  template: DocumentTemplate;
  score: number;
  matchedTerms: string[];
}

// ── Intent signals ────────────────────────────────────────────────────────────
// Phrases that unambiguously indicate a specific template even when the
// template name doesn't appear in the query. Each phrase is checked as a
// substring of the normalised query.
const INTENT_SIGNALS: Record<string, string[]> = {
  'action-report': [
    'what we did', 'actions taken', 'what was done', 'what got done',
    'action summary', 'delivery update', 'execution update', 'what happened',
    'report on actions', 'completed actions', 'actions completed', 'what we delivered',
    'progress and actions', 'done this week', 'done this month',
  ],
  'status-report': [
    'status update', 'status check', 'progress update', 'project update',
    'project status', 'how things are going', 'weekly update', 'monthly update',
    'where we are on', 'update on the project', 'progress on', 'current state of',
    'sprint update', 'update for the team', 'keeping stakeholders', 'project health',
    'milestone update', 'what\'s been done', 'update on progress',
  ],
  'business-case': [
    'business case', 'make the case', 'case for investment', 'justify the spend',
    'cost benefit', 'cost-benefit', 'funding request', 'capital request',
    'investment case', 'why we should', 'rationale for', 'approval for',
    'case to invest', 'argument for', 'pitch to finance', 'case for',
    'should we invest', 'is it worth it', 'financial justification',
  ],
  'executive-briefing': [
    'executive brief', 'exec brief', 'brief for leadership', 'brief for the board',
    'brief for execs', 'leadership briefing', 'decision brief', 'need a decision',
    'escalation brief', 'bring to leadership', 'raise with exec', 'senior stakeholder',
    'c-suite brief', 'board briefing', 'brief the exec', 'issue brief',
  ],
  'project-plan': [
    'project plan', 'plan for the project', 'plan out the project', 'project schedule',
    'delivery plan', 'implementation plan', 'execution plan', 'project timeline',
    'planning document', 'plan of work', 'work plan', 'project breakdown',
    'milestones and timeline', 'phases and milestones',
  ],
  'strategic-proposal': [
    'strategic proposal', 'proposal deck', 'pitch deck', 'pitch to', 'strategic pitch',
    'present a strategy', 'propose a strategy', 'present our strategy', 'proposal for',
    'make a proposal', 'put together a proposal', 'rfp response', 'tender response',
    'bid deck', 'recommendation deck', 'present a recommendation', 'present our plan',
  ],
  'initiative-brief': [
    'initiative brief', 'new initiative', 'launch an initiative', 'kick off an initiative',
    'programme brief', 'program brief', 'new programme', 'new program',
    'brief for a new', 'proposal for initiative', 'strategic initiative',
    'pilot brief', 'workstream brief', 'start a new', 'propose an initiative',
  ],
  'performance-review': [
    'performance review', 'annual review', 'performance appraisal', 'perf review',
    'performance assessment', 'mid-year review', '360 review', 'self review',
    'self-assessment', 'manager review', 'employee review', 'peer review',
    'review their performance', 'assess performance', 'feedback document',
  ],
  'retrospective': [
    'retrospective', 'retro', 'sprint retro', 'post-mortem', 'post mortem',
    'what went well', 'lessons learned', 'after action', 'project debrief',
    'project retrospective', 'team retrospective', 'what didn\'t go well',
    'continuous improvement', 'review what happened', 'reflect on the project',
  ],
  'executive-memo': [
    'exec memo', 'executive memo', 'memo to leadership', 'board memo',
    'memo to the team', 'senior leadership update', 'leadership memo',
    'decision memo', 'executive update', 'update to execs',
  ],
  'meeting-notes': [
    'meeting recap', 'call notes', 'action items from', 'follow up from',
    'what we discussed', 'meeting summary', 'standup notes', 'notes from',
    'recap of the meeting', 'sync notes', 'meeting minutes',
  ],
  'employee-onboarding': [
    'new hire', 'onboard', 'first day', 'starting next week', 'joining the team',
    'welcome to the team', 'new employee', 'new starter', 'orientation doc',
    'getting started guide for', 'onboarding plan',
  ],
  'budget-plan': [
    'budget request', 'cost breakdown', 'financial plan', 'spend plan',
    'budget for', 'cost estimate', 'funding request', 'capex', 'opex',
    'how much will it cost', 'cost analysis', 'budget proposal',
    'financial forecast', 'spend forecast',
  ],
  'project-brief': [
    'project overview', 'project scope', 'project requirements', 'what we need to build',
    'project charter', 'initiation document', 'project definition', 'brief for the project',
    'project goals', 'project plan', 'what the project is',
  ],
  'contract-agreement': [
    'contract for', 'legal agreement', 'service agreement', 'nda', 'non disclosure',
    'terms and conditions', 'partnership agreement', 'vendor agreement',
    'supplier contract', 'client contract', 'consulting agreement',
  ],
  'sow': [
    'statement of work', 'scope of work', 'sow for', 'deliverables document',
    'work agreement', 'engagement scope',
  ],
};

// ── Synonym groups ────────────────────────────────────────────────────────────
const SYNONYM_GROUPS: string[][] = [
  ['proposal', 'pitch', 'bid', 'offer', 'submission'],
  ['presentation', 'slides', 'deck', 'slideshow', 'ppt', 'powerpoint'],
  ['report', 'summary', 'overview', 'recap', 'review', 'write-up'],
  ['plan', 'strategy', 'roadmap', 'blueprint', 'outline'],
  ['budget', 'financial', 'finance', 'cost', 'pricing', 'spend', 'forecast'],
  ['meeting', 'notes', 'minutes', 'agenda', 'standup', 'sync'],
  ['status', 'update', 'progress', 'check-in', 'pulse'],
  ['contract', 'agreement', 'sow', 'statement', 'nda'],
  ['guide', 'handbook', 'manual', 'documentation', 'docs', 'playbook'],
  ['memo', 'memorandum', 'brief', 'briefing', 'note'],
  ['executive', 'exec', 'leadership', 'board', 'senior'],
  ['quarterly', 'qbr', 'q1', 'q2', 'q3', 'q4', 'quarter'],
  ['onboarding', 'training', 'orientation', 'induction'],
  ['project', 'kickoff', 'launch', 'initiative', 'programme', 'program'],
  ['sales', 'selling', 'revenue', 'deal', 'pipeline'],
  ['marketing', 'brand', 'campaign', 'gtm', 'launch'],
  ['product', 'feature', 'roadmap', 'release'],
  ['case study', 'success story', 'customer story', 'win'],
  ['proposal', 'rfp', 'tender', 'bid', 'pitch'],
];

const SYNONYM_MAP = new Map<string, Set<string>>();
for (const group of SYNONYM_GROUPS) {
  for (const word of group) {
    const existing = SYNONYM_MAP.get(word) || new Set<string>();
    for (const synonym of group) {
      if (synonym !== word) existing.add(synonym);
    }
    SYNONYM_MAP.set(word, existing);
  }
}

function expandWithSynonyms(term: string): string[] {
  const lower = term.toLowerCase();
  const synonyms = SYNONYM_MAP.get(lower);
  return synonyms ? [lower, ...synonyms] : [lower];
}

const WEIGHTS = {
  INTENT_SIGNAL: 120,   // Phrase-level intent match — highest priority
  NAME_EXACT: 100,
  NAME_STARTS_WITH: 50,
  NAME_CONTAINS: 30,
  TAG_EXACT: 20,
  TAG_STARTS_WITH: 15,
  TAG_CONTAINS: 10,
  DESCRIPTION_CONTAINS: 5,
  CATEGORY_MATCH: 8,
};

function normalize(str: string): string {
  return str.toLowerCase().trim();
}

function fuzzyContains(haystack: string, needle: string): boolean {
  const h = normalize(haystack);
  const n = normalize(needle);
  const idx = h.indexOf(n);
  if (idx === -1) return false;
  if (idx > 0 && h[idx - 1] !== ' ') return false;
  const endIdx = idx + n.length;
  if (endIdx < h.length && h[endIdx] !== ' ') return false;
  return true;
}

function startsWithMatch(haystack: string, needle: string): boolean {
  return normalize(haystack).startsWith(normalize(needle));
}

function levenshteinDistance(a: string, b: string): number {
  const m = a.length, n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[m][n];
}

function isFuzzyMatch(a: string, b: string): boolean {
  const na = normalize(a), nb = normalize(b);
  if (na.length < 4 || nb.length < 4) return false;
  return levenshteinDistance(na, nb) <= 2;
}

function scoreTemplate(template: DocumentTemplate, searchTerms: string[], queryLower: string): ScoredTemplate {
  let totalScore = 0;
  const matchedTerms: string[] = [];
  let hasNameMatch = false;

  const nameLower = normalize(template.name);
  const descLower = normalize(template.description);
  const categoryLower = normalize(template.category);
  const tags = template.tags.map(normalize);

  // ── Intent signal check ───────────────────────────────────────────────────
  // Check the full query for intent phrases that strongly indicate this template.
  // This bypasses the name-match requirement for semantic cases.
  const signals = INTENT_SIGNALS[template.id] || [];
  for (const signal of signals) {
    if (queryLower.includes(signal.toLowerCase())) {
      totalScore += WEIGHTS.INTENT_SIGNAL;
      hasNameMatch = true; // Allow qualifying even without name keyword
      matchedTerms.push(signal);
      break; // One signal is enough to qualify
    }
  }

  // ── Term-by-term keyword matching ─────────────────────────────────────────
  for (const term of searchTerms) {
    const termVariants = expandWithSynonyms(term);
    let termMatched = false;
    let bestVariantScore = 0;

    for (const variant of termVariants) {
      const isSynonym = variant !== normalize(term);
      const multiplier = isSynonym ? 0.7 : 1;

      let nameMatchFound = false;
      if (nameLower === variant) {
        const score = WEIGHTS.NAME_EXACT * multiplier;
        if (score > bestVariantScore) bestVariantScore = score;
        termMatched = true; hasNameMatch = true; nameMatchFound = true;
      } else if (startsWithMatch(nameLower, variant)) {
        const score = WEIGHTS.NAME_STARTS_WITH * multiplier;
        if (score > bestVariantScore) bestVariantScore = score;
        termMatched = true; hasNameMatch = true; nameMatchFound = true;
      } else if (fuzzyContains(nameLower, variant)) {
        const score = WEIGHTS.NAME_CONTAINS * multiplier;
        if (score > bestVariantScore) bestVariantScore = score;
        termMatched = true; hasNameMatch = true; nameMatchFound = true;
      }

      if (!nameMatchFound) {
        const nameWords = nameLower.split(/\s+/);
        for (const nameWord of nameWords) {
          if (isFuzzyMatch(nameWord, variant)) {
            const score = WEIGHTS.NAME_CONTAINS * multiplier * 0.5;
            if (score > bestVariantScore) bestVariantScore = score;
            termMatched = true; hasNameMatch = true;
            break;
          }
        }
      }

      let tagMatchFound = false;
      for (const tag of tags) {
        if (tag === variant) {
          const score = WEIGHTS.TAG_EXACT * multiplier;
          if (score > bestVariantScore) bestVariantScore = score;
          termMatched = true; tagMatchFound = true;
        } else if (startsWithMatch(tag, variant)) {
          const score = WEIGHTS.TAG_STARTS_WITH * multiplier;
          if (score > bestVariantScore) bestVariantScore = score;
          termMatched = true; tagMatchFound = true;
        } else if (fuzzyContains(tag, variant)) {
          const score = WEIGHTS.TAG_CONTAINS * multiplier;
          if (score > bestVariantScore) bestVariantScore = score;
          termMatched = true; tagMatchFound = true;
        }
      }

      if (!tagMatchFound) {
        for (const tag of tags) {
          for (const tagWord of tag.split(/\s+/)) {
            if (isFuzzyMatch(tagWord, variant)) {
              const score = WEIGHTS.TAG_EXACT * multiplier * 0.5;
              if (score > bestVariantScore) bestVariantScore = score;
              termMatched = true;
              break;
            }
          }
        }
      }

      if (fuzzyContains(categoryLower, variant)) {
        const score = WEIGHTS.CATEGORY_MATCH * multiplier;
        if (score > bestVariantScore) bestVariantScore = score;
        termMatched = true;
      }

      let descMatchFound = false;
      if (fuzzyContains(descLower, variant)) {
        const score = WEIGHTS.DESCRIPTION_CONTAINS * multiplier;
        if (score > bestVariantScore) bestVariantScore = score;
        termMatched = true; descMatchFound = true;
      }

      if (!descMatchFound) {
        for (const descWord of descLower.split(/\s+/)) {
          if (isFuzzyMatch(descWord, variant)) {
            const score = WEIGHTS.DESCRIPTION_CONTAINS * multiplier * 0.5;
            if (score > bestVariantScore) bestVariantScore = score;
            termMatched = true;
            break;
          }
        }
      }
    }

    totalScore += bestVariantScore;
    if (termMatched) matchedTerms.push(term);
  }

  if (!hasNameMatch) {
    return { template, score: 0, matchedTerms: [] };
  }

  if (matchedTerms.length > 1) {
    totalScore *= 1 + (matchedTerms.length - 1) * 0.2;
  }

  return { template, score: Math.round(totalScore), matchedTerms };
}

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'for', 'and', 'or', 'but', 'in', 'on', 'at', 'to',
  'of', 'is', 'it', 'my', 'me', 'we', 'our', 'with', 'about', 'from',
  'that', 'this', 'will', 'can', 'has', 'have', 'need', 'want', 'make',
  'create', 'new', 'some', 'get', 'do', 'be', 'so', 'if', 'up', 'out',
  'write', 'build', 'draft', 'put', 'together', 'help', 'me', 'us',
  'please', 'i', 'like', 'just', 'really', 'quick', 'quickly', 'simple',
]);

function extractSearchTerms(query: string): string[] {
  return query
    .trim()
    .split(/\s+/)
    .filter(term => term.length >= 2 && !STOP_WORDS.has(term.toLowerCase()));
}

export function matchTemplates(
  templates: DocumentTemplate[],
  query: string,
  maxResults: number = 4
): ScoredTemplate[] {
  if (!query || query.trim().length < 3) return [];

  const queryLower = normalize(query);
  const searchTerms = extractSearchTerms(query);

  if (searchTerms.length === 0 && !queryLower) return [];

  return templates
    .map(template => scoreTemplate(template, searchTerms, queryLower))
    .filter(result => result.score >= 20)
    .sort((a, b) => b.score - a.score)
    .slice(0, maxResults);
}

export default { matchTemplates };
