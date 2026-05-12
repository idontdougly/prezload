// Document template definitions with sections and fields

// Template types:
// - 'standard': Opens directly to workspace with predefined fields
// - 'aiQuestion': Has AI-guided questions that adapt based on user input

// Categories for organization
export const CATEGORIES = {
  BUSINESS: 'business',
  PROJECT: 'project',
  COMMUNICATION: 'communication',
  FINANCE: 'finance',
  LEGAL: 'legal',
  MARKETING: 'marketing',
}

export const templates = [
  // ── Agent flows ───────────────────────────────────────────────────────────
  {
    id: 'action-report',
    name: 'Action Report',
    description: 'What was done, what happened, and what comes next',
    icon: 'check-square',
    category: CATEGORIES.PROJECT,
    type: 'aiQuestion',
    flowType: 'agentic',
    color: '#BC5257',
    shape: 1,
    tags: ['action', 'report', 'actions taken', 'what we did', 'outcome', 'results', 'done', 'completed', 'follow-up', 'recap', 'delivery', 'execution', 'debrief'],
    keywords: ['action', 'report', 'outcome', 'results', 'done'],
    questions: [
      { id: 'ar1', text: "What project or initiative is this report for, and what period does it cover?", type: 'text', required: true, category: 'Context' },
      { id: 'ar2', text: "Who is the primary audience?", type: 'select', options: ['Leadership / executives', 'Project team', 'Client', 'Board', 'All stakeholders'], required: true, category: 'Context' },
      { id: 'ar3', text: "Were the planned actions completed?", type: 'select', options: ['All completed', 'Mostly completed', 'Partially completed', 'Significantly behind'], required: true, category: 'Context' },
      { id: 'ar4', text: "Which areas does this report cover?", type: 'multiselect', options: ['Progress update', 'Completed actions', 'Blockers / risks', 'Budget / resources', 'Team updates', 'Decisions made', 'Next steps'], required: true, category: 'Content' },
      { id: 'ar5', text: "What were the key actions taken and outcomes achieved this period?", type: 'textarea', required: true, category: 'Content' },
      { id: 'ar6', text: "What's planned next, and are there any blockers or risks to flag?", type: 'textarea', required: false, category: 'Content' },
    ],
    sections: []
  },
  {
    id: 'status-report',
    name: 'Status Report',
    description: 'Current state of a project with progress, risks, and next steps',
    icon: 'bar-chart',
    category: CATEGORIES.PROJECT,
    type: 'aiQuestion',
    flowType: 'agentic',
    color: '#BABABA',
    shape: 3,
    tags: ['status', 'report', 'update', 'progress', 'weekly', 'monthly', 'summary', 'metrics', 'kpi', 'readout', 'project health', 'check-in', 'milestone update'],
    keywords: ['status', 'report', 'update', 'progress', 'weekly', 'monthly'],
    questions: [
      { id: 'sr1', text: "What project or initiative is this for, and what period does it cover?", type: 'text', required: true, category: 'Overview' },
      { id: 'sr2', text: "What's the overall status?", type: 'select', options: ['On track', 'At risk', 'Behind schedule', 'Completed'], required: true, category: 'Overview' },
      { id: 'sr3', text: "Who is the primary audience?", type: 'select', options: ['Leadership / executives', 'Project team', 'Client', 'Board'], required: true, category: 'Overview' },
      { id: 'sr4', text: "What should this report highlight?", type: 'multiselect', options: ['Key accomplishments', 'Blockers / risks', 'Budget status', 'Timeline changes', 'Team updates', 'Dependencies', 'Upcoming milestones'], required: true, category: 'Content' },
      { id: 'sr5', text: "What are the key highlights, accomplishments, or updates for this period?", type: 'textarea', required: true, category: 'Content' },
      { id: 'sr6', text: "Any blockers, risks, or priorities to call out for the next period?", type: 'textarea', required: false, category: 'Content' },
    ],
    sections: []
  },
  {
    id: 'business-case',
    name: 'Business Case',
    description: 'Structured argument for a decision, investment, or initiative',
    icon: 'briefcase',
    category: CATEGORIES.BUSINESS,
    type: 'aiQuestion',
    flowType: 'agentic',
    color: '#B7C89C',
    shape: 6,
    tags: ['business case', 'investment', 'decision', 'justification', 'approval', 'funding', 'cost benefit', 'roi', 'rationale', 'proposal', 'make the case', 'why we should', 'capital request'],
    keywords: ['business', 'case', 'investment', 'decision', 'justification'],
    questions: [
      { id: 'bc1', text: "What are you making a business case for?", type: 'text', required: true, category: 'The Proposal' },
      { id: 'bc2', text: "Who is this business case for?", type: 'select', options: ['CEO / leadership team', 'Board of directors', 'Finance committee', 'Department head', 'Investors'], required: true, category: 'The Proposal' },
      { id: 'bc3', text: "What is the primary driver?", type: 'select', options: ['Cost savings', 'Revenue growth', 'Risk mitigation', 'Compliance / regulatory', 'Strategic alignment', 'Operational efficiency'], required: true, category: 'The Proposal' },
      { id: 'bc4', text: "What areas does this business case need to address?", type: 'multiselect', options: ['Problem / opportunity', 'Options considered', 'Financial analysis', 'Return on investment', 'Risk assessment', 'Implementation plan', 'Resource requirements'], required: true, category: 'Content' },
      { id: 'bc5', text: "What is the problem or opportunity, and what is your recommended approach?", type: 'textarea', required: true, category: 'Content' },
      { id: 'bc6', text: "What are the expected costs, benefits, and timeline? What are the key risks if this is — or isn't — approved?", type: 'textarea', required: true, category: 'Content' },
    ],
    sections: []
  },
  {
    id: 'executive-briefing',
    name: 'Executive Briefing',
    description: 'Concise brief for senior stakeholders requiring a decision or awareness',
    icon: 'mail',
    category: CATEGORIES.COMMUNICATION,
    type: 'aiQuestion',
    flowType: 'agentic',
    color: '#95A3F4',
    shape: 9,
    tags: ['executive', 'briefing', 'brief', 'exec', 'leadership', 'senior', 'decision', 'awareness', 'board', 'C-suite', 'executive summary', 'inform', 'escalation', 'issue brief'],
    keywords: ['executive', 'briefing', 'brief', 'leadership', 'decision'],
    questions: [
      { id: 'eb1', text: "What is the briefing topic?", type: 'text', required: true, category: 'The Brief' },
      { id: 'eb2', text: "What action or decision is needed from the reader?", type: 'select', options: ['Decision required', 'Approval needed', 'Input requested', 'Awareness only'], required: true, category: 'The Brief' },
      { id: 'eb3', text: "What is the urgency or deadline?", type: 'select', options: ['Immediate (today / this week)', 'This month', 'This quarter', 'No hard deadline'], required: true, category: 'The Brief' },
      { id: 'eb4', text: "What areas should this briefing cover?", type: 'multiselect', options: ['Background / context', 'Options considered', 'Financial impact', 'Risk assessment', 'Recommendation', 'Next steps', 'Supporting data'], required: true, category: 'Content' },
      { id: 'eb5', text: "What is the essential context, who are the key stakeholders, and what is your recommendation?", type: 'textarea', required: true, category: 'Content' },
      { id: 'eb6', text: "What supporting data or evidence should be included?", type: 'textarea', required: false, category: 'Content' },
    ],
    sections: []
  },
  {
    id: 'project-plan',
    name: 'Project Plan',
    description: 'End-to-end plan covering objectives, scope, timeline, and ownership',
    icon: 'clipboard',
    category: CATEGORIES.PROJECT,
    type: 'aiQuestion',
    flowType: 'agentic',
    color: '#E96B35',
    shape: 11,
    tags: ['project plan', 'plan', 'project', 'timeline', 'milestones', 'scope', 'objectives', 'delivery', 'execution', 'workstream', 'gantt', 'schedule', 'programme', 'roadmap'],
    keywords: ['project', 'plan', 'timeline', 'milestones', 'scope'],
    questions: [
      { id: 'pp1', text: "What is the project name and high-level objective?", type: 'text', required: true, category: 'Overview' },
      { id: 'pp2', text: "What is the current project phase?", type: 'select', options: ['Planning', 'Kickoff', 'In progress', 'Review / testing', 'Closing'], required: true, category: 'Overview' },
      { id: 'pp3', text: "What is the project scale?", type: 'select', options: ['Small (1–3 people, under 1 month)', 'Medium (small team, 1–6 months)', 'Large (multiple teams, 6+ months)', 'Enterprise (org-wide, multi-year)'], required: true, category: 'Overview' },
      { id: 'pp4', text: "Which areas should this plan cover?", type: 'multiselect', options: ['Objectives & scope', 'Team & roles', 'Timeline & milestones', 'Budget & resources', 'Risk management', 'Dependencies', 'Success metrics', 'Communication plan'], required: true, category: 'Content' },
      { id: 'pp5', text: "What are the key objectives, scope, proposed timeline, and team structure?", type: 'textarea', required: true, category: 'Content' },
      { id: 'pp6', text: "What are the main risks, dependencies, and how will success be measured?", type: 'textarea', required: true, category: 'Content' },
    ],
    sections: []
  },
  {
    id: 'strategic-proposal',
    name: 'Strategic Proposal',
    description: 'Full presentation pitching a strategy, idea, or plan to stakeholders',
    icon: 'target',
    category: CATEGORIES.BUSINESS,
    type: 'aiQuestion',
    flowType: 'agentic',
    color: '#F5D5C9',
    shape: 17,
    tags: ['strategic proposal', 'proposal', 'pitch', 'strategy', 'plan', 'stakeholder', 'deck', 'presentation', 'idea', 'initiative', 'recommendation', 'bid', 'rfp', 'tender', 'offer'],
    keywords: ['strategic', 'proposal', 'pitch', 'strategy', 'recommendation'],
    questions: [
      { id: 'sp1', text: "What is the proposal about?", type: 'text', required: true, category: 'The Proposal' },
      { id: 'sp2', text: "Who are you presenting this to?", type: 'select', options: ['Executive leadership', 'Board of directors', 'Investors', 'Client / prospect', 'Internal stakeholders', 'External partners'], required: true, category: 'The Proposal' },
      { id: 'sp3', text: "What is the desired outcome from this presentation?", type: 'select', options: ['Approval to proceed', 'Funding commitment', 'Strategic alignment', 'Input and feedback', 'Partnership agreement'], required: true, category: 'The Proposal' },
      { id: 'sp4', text: "Which elements should this proposal include?", type: 'multiselect', options: ['Executive summary', 'Problem / opportunity', 'Market analysis', 'Proposed solution', 'Financial projections', 'Implementation plan', 'Risk assessment', 'Team overview', 'Call to action'], required: true, category: 'Content' },
      { id: 'sp5', text: "What problem or opportunity is this addressing, and what is your proposed strategy or solution?", type: 'textarea', required: true, category: 'Content' },
      { id: 'sp6', text: "What are the expected outcomes, investment required, and any key risks?", type: 'textarea', required: true, category: 'Content' },
    ],
    sections: []
  },
  {
    id: 'initiative-brief',
    name: 'Initiative Brief',
    description: 'Concise proposal to kick off a new initiative or programme',
    icon: 'sparkles',
    category: CATEGORIES.PROJECT,
    type: 'aiQuestion',
    flowType: 'agentic',
    color: '#B6C0F6',
    shape: 13,
    tags: ['initiative', 'brief', 'proposal', 'programme', 'program', 'new initiative', 'kickoff', 'launch', 'start', 'idea', 'concept', 'workstream', 'strategic initiative', 'pilot'],
    keywords: ['initiative', 'brief', 'proposal', 'programme', 'program'],
    questions: [
      { id: 'ib1', text: "What is the initiative name?", type: 'text', required: true, category: 'The Initiative' },
      { id: 'ib2', text: "What is the expected timeline?", type: 'select', options: ['Under 1 month', '1–3 months', '3–6 months', '6–12 months', '12+ months'], required: true, category: 'The Initiative' },
      { id: 'ib3', text: "What is the primary goal of this initiative?", type: 'select', options: ['Cost reduction', 'Revenue growth', 'Customer experience', 'Process efficiency', 'Compliance / risk', 'Innovation / new capability', 'Employee experience'], required: true, category: 'The Initiative' },
      { id: 'ib4', text: "What areas should this brief cover?", type: 'multiselect', options: ['Problem / opportunity', 'Proposed approach', 'Expected outcomes', 'Team & ownership', 'Budget & resources', 'Timeline & milestones', 'Risks & dependencies', 'Success metrics'], required: true, category: 'Content' },
      { id: 'ib5', text: "What problem or opportunity is this addressing, and what is the proposed approach?", type: 'textarea', required: true, category: 'Content' },
      { id: 'ib6', text: "Who will lead it, what resources are needed, and what are the expected outcomes and key risks?", type: 'textarea', required: true, category: 'Content' },
    ],
    sections: []
  },
  {
    id: 'performance-review',
    name: 'Performance Review',
    description: 'Structured review of individual or team performance against goals',
    icon: 'bar-chart',
    category: CATEGORIES.COMMUNICATION,
    type: 'aiQuestion',
    flowType: 'agentic',
    color: '#C7A65D',
    shape: 5,
    tags: ['performance', 'review', 'appraisal', 'assessment', 'evaluation', 'annual review', 'mid-year', 'feedback', 'employee review', 'self review', '360', 'goals', 'objectives', 'kpi'],
    keywords: ['performance', 'review', 'appraisal', 'assessment', 'evaluation'],
    questions: [
      { id: 'pvr1', text: "Who is this review for, and what period does it cover?", type: 'text', required: true, category: 'Review Details' },
      { id: 'pvr2', text: "What type of review is this?", type: 'select', options: ['Manager review', 'Self-review', 'Peer review', '360 review'], required: true, category: 'Review Details' },
      { id: 'pvr3', text: "What is the overall performance rating?", type: 'select', options: ['Exceptional', 'Exceeds expectations', 'Meets expectations', 'Below expectations', 'Unsatisfactory'], required: false, category: 'Review Details' },
      { id: 'pvr4', text: "Which competencies or areas should this review assess?", type: 'multiselect', options: ['Goal achievement', 'Technical skills', 'Communication', 'Leadership', 'Teamwork / collaboration', 'Innovation', 'Delivery / execution', 'Client management'], required: true, category: 'Content' },
      { id: 'pvr5', text: "What were the main goals and how well were they achieved? What are the standout strengths and key development areas?", type: 'textarea', required: true, category: 'Content' },
      { id: 'pvr6', text: "What development goals and actions are recommended for the next period?", type: 'textarea', required: true, category: 'Content' },
    ],
    sections: []
  },
  {
    id: 'retrospective',
    name: 'Retrospective',
    description: 'Team reflection on what worked, what didn\'t, and what to change',
    icon: 'users',
    category: CATEGORIES.PROJECT,
    type: 'aiQuestion',
    flowType: 'agentic',
    color: '#82965C',
    shape: 15,
    tags: ['retrospective', 'retro', 'sprint retro', 'post-mortem', 'debrief', 'lessons learned', 'what went well', 'reflection', 'after action', 'project review', 'team review', 'continuous improvement'],
    keywords: ['retrospective', 'retro', 'post-mortem', 'debrief', 'lessons learned'],
    questions: [
      { id: 'ret1', text: "What project, sprint, or event is this retrospective for?", type: 'text', required: true, category: 'Setup' },
      { id: 'ret2', text: "What retrospective format are you following?", type: 'select', options: ['Start / Stop / Continue', 'Went well / Could improve / Actions', '4Ls (Liked, Learned, Lacked, Longed for)', 'Mad / Sad / Glad', 'Open format'], required: true, category: 'Setup' },
      { id: 'ret3', text: "How would you rate the overall outcome of this period?", type: 'select', options: ['Excellent — exceeded goals', 'Good — met most goals', 'Mixed — some goals met', 'Challenging — most goals missed'], required: true, category: 'Setup' },
      { id: 'ret4', text: "Which areas should this retrospective focus on?", type: 'multiselect', options: ['Process & workflow', 'Team collaboration', 'Communication', 'Technical practices', 'Delivery & quality', 'Planning & estimation', 'Stakeholder management', 'Tools & infrastructure'], required: true, category: 'Content' },
      { id: 'ret5', text: "What went well this period, and what are you most proud of?", type: 'textarea', required: true, category: 'Content' },
      { id: 'ret6', text: "What didn't go well, and what actions should the team commit to as a result?", type: 'textarea', required: true, category: 'Content' },
    ],
    sections: []
  },
  // ── Standard templates ────────────────────────────────────────────────────
  {
    id: 'project-brief',
    name: 'Project Brief',
    description: 'Comprehensive project overview and requirements',
    icon: 'clipboard',
    category: CATEGORIES.PROJECT,
    type: 'standard',
    tags: ['project', 'brief', 'requirements', 'overview', 'scope', 'plan', 'kickoff', 'initiation', 'charter'],
    // Legacy compatibility
    flowType: 'standard',
    keywords: ['project', 'brief', 'requirements', 'overview', 'scope', 'plan', 'kickoff'],
    sections: [
      {
        id: 'overview',
        title: 'Project Overview',
        icon: 'file-text',
        fields: [
          { id: 'project-name', label: 'Project Name', type: 'text', required: true },
          { id: 'project-description', label: 'Description', type: 'textarea', required: true },
          { id: 'background', label: 'Background/Context', type: 'textarea' },
          { id: 'problem-statement', label: 'Problem Statement', type: 'textarea' },
        ]
      },
      {
        id: 'stakeholders',
        title: 'Stakeholders',
        icon: 'users',
        fields: [
          { id: 'project-owner', label: 'Project Owner', type: 'text', required: true },
          { id: 'team-members', label: 'Team Members', type: 'textarea' },
          { id: 'sponsors', label: 'Sponsors', type: 'text' },
          { id: 'target-audience', label: 'Target Audience', type: 'textarea' },
        ]
      },
      {
        id: 'requirements',
        title: 'Requirements',
        icon: 'list',
        fields: [
          { id: 'functional-req', label: 'Functional Requirements', type: 'textarea', required: true },
          { id: 'non-functional-req', label: 'Non-Functional Requirements', type: 'textarea' },
          { id: 'constraints', label: 'Constraints', type: 'textarea' },
          { id: 'assumptions', label: 'Assumptions', type: 'textarea' },
        ]
      },
      {
        id: 'resources',
        title: 'Resources & Budget',
        icon: 'package',
        fields: [
          { id: 'budget', label: 'Budget', type: 'text' },
          { id: 'resources-needed', label: 'Resources Needed', type: 'textarea' },
          { id: 'tools', label: 'Tools & Technologies', type: 'textarea' },
        ]
      },
    ]
  },
  {
    id: 'meeting-notes',
    name: 'Meeting Notes',
    description: 'Structured notes with attendees, agenda, and action items',
    icon: 'users',
    category: CATEGORIES.COMMUNICATION,
    type: 'standard',
    tags: ['meeting', 'notes', 'minutes', 'agenda', 'action items', 'attendees', 'discussion', 'standup', 'sync', 'stand-up', 'all-hands', 'allhands', 'town hall', 'townhall', 'offsite', 'debrief'],
    // Legacy compatibility
    flowType: 'standard',
    keywords: ['meeting', 'notes', 'minutes', 'agenda', 'action items', 'attendees', 'discussion'],
    sections: [
      {
        id: 'meeting-info',
        title: 'Meeting Information',
        icon: 'info',
        fields: [
          { id: 'meeting-title', label: 'Meeting Title', type: 'text', required: true },
          { id: 'meeting-date', label: 'Date', type: 'text', required: true },
          { id: 'meeting-time', label: 'Time', type: 'text' },
          { id: 'location', label: 'Location/Platform', type: 'text' },
          { id: 'facilitator', label: 'Facilitator', type: 'text' },
        ]
      },
      {
        id: 'attendees',
        title: 'Attendees',
        icon: 'users',
        fields: [
          { id: 'attendee-list', label: 'Attendees', type: 'textarea', required: true },
          { id: 'absent', label: 'Absent/Excused', type: 'textarea' },
        ]
      },
      {
        id: 'content',
        title: 'Discussion',
        icon: 'message-circle',
        fields: [
          { id: 'agenda', label: 'Agenda Items', type: 'textarea' },
          { id: 'discussion-notes', label: 'Discussion Notes', type: 'textarea', required: true },
          { id: 'decisions', label: 'Decisions Made', type: 'textarea' },
        ]
      },
      {
        id: 'follow-up',
        title: 'Follow-Up',
        icon: 'check-square',
        fields: [
          { id: 'action-items', label: 'Action Items', type: 'textarea', required: true },
          { id: 'next-meeting', label: 'Next Meeting', type: 'text' },
          { id: 'parking-lot', label: 'Parking Lot Items', type: 'textarea' },
        ]
      },
    ]
  },
  {
    id: 'executive-memo',
    name: 'Executive Memo',
    description: 'Formal internal communication for leadership decisions',
    icon: 'mail',
    category: CATEGORIES.COMMUNICATION,
    type: 'standard',
    tags: ['memo', 'executive', 'internal', 'communication', 'announcement', 'policy', 'directive', 'leadership', 'exec summary', 'one-pager', 'readout'],
    sections: []
  },
  {
    id: 'contract-agreement',
    name: 'Contract Agreement',
    description: 'Legal agreement template for business partnerships',
    icon: 'scroll',
    category: CATEGORIES.LEGAL,
    type: 'standard',
    tags: ['contract', 'agreement', 'legal', 'terms', 'conditions', 'binding', 'partnership', 'nda', 'msa'],
    sections: []
  },
  {
    id: 'budget-plan',
    name: 'Budget Plan',
    description: 'Financial planning document for project or department budgets',
    icon: 'spreadsheet',
    category: CATEGORIES.FINANCE,
    type: 'standard',
    tags: ['budget', 'financial', 'planning', 'forecast', 'expenses', 'cost', 'allocation', 'spending'],
    sections: []
  },
  {
    id: 'employee-onboarding',
    name: 'Employee Onboarding',
    description: 'New hire welcome document with first-week checklist',
    icon: 'users',
    category: CATEGORIES.COMMUNICATION,
    type: 'standard',
    tags: ['onboarding', 'employee', 'new hire', 'welcome', 'training', 'orientation', 'hr', 'checklist'],
    sections: []
  },
  {
    id: 'sow',
    name: 'Statement of Work',
    description: 'Detailed scope, deliverables, and timeline for a project',
    icon: 'scroll',
    category: CATEGORIES.LEGAL,
    type: 'standard',
    tags: ['sow', 'statement of work', 'scope', 'deliverables', 'timeline', 'contract', 'project', 'agreement'],
    sections: []
  },
  // Slide templates (shown in Toolbar / Templates section)
  {
    id: 'slide-1',
    name: 'Company Overview',
    description: '16 slides - company overview presentation',
    icon: 'presentation',
    category: CATEGORIES.BUSINESS,
    type: 'slide',
    thumbnail: '/slides/Slide=Front5.jpg',
    tags: ['company', 'overview', 'introduction', 'about', 'presentation', 'slides', 'deck', 'corporate'],
    sections: []
  },
  {
    id: 'slide-2',
    name: 'Project Kickoff',
    description: '12 slides - project kickoff presentation',
    icon: 'presentation',
    category: CATEGORIES.PROJECT,
    type: 'slide',
    thumbnail: '/slides/Slide=Front3.jpg',
    tags: ['project', 'kickoff', 'launch', 'start', 'presentation', 'slides', 'deck', 'initiation'],
    sections: []
  },
  {
    id: 'slide-3',
    name: 'Quarterly Review',
    description: '20 slides - quarterly review presentation',
    icon: 'presentation',
    category: CATEGORIES.FINANCE,
    type: 'slide',
    thumbnail: '/slides/Slide=Front3.jpg',
    tags: ['quarterly', 'review', 'qbr', 'presentation', 'slides', 'deck', 'performance', 'q1', 'q2', 'q3', 'q4'],
    sections: []
  },
  {
    id: 'slide-4',
    name: 'Sales Pitch',
    description: '14 slides - sales pitch presentation',
    icon: 'presentation',
    category: CATEGORIES.MARKETING,
    type: 'slide',
    thumbnail: '/slides/Slide=Front4.jpg',
    tags: ['sales', 'pitch', 'presentation', 'slides', 'deck', 'selling', 'prospect', 'deal', 'closing'],
    sections: []
  },
  {
    id: 'slide-5',
    name: 'Product Launch',
    description: '18 slides - product launch presentation',
    icon: 'presentation',
    category: CATEGORIES.PROJECT,
    type: 'slide',
    thumbnail: '/slides/Slide=Front4.jpg',
    tags: ['product', 'launch', 'release', 'presentation', 'slides', 'deck', 'announcement', 'new'],
    sections: []
  },
  {
    id: 'slide-6',
    name: 'Team Update',
    description: '10 slides - team update presentation',
    icon: 'presentation',
    category: CATEGORIES.COMMUNICATION,
    type: 'slide',
    thumbnail: '/slides/Slide=Front3.jpg',
    tags: ['team', 'update', 'status', 'presentation', 'slides', 'deck', 'standup', 'sync'],
    sections: []
  },
  {
    id: 'slide-7',
    name: 'Strategy Deck',
    description: '22 slides - strategy presentation',
    icon: 'presentation',
    category: CATEGORIES.BUSINESS,
    type: 'slide',
    thumbnail: '/slides/Slide=Front5.jpg',
    tags: ['strategy', 'deck', 'presentation', 'slides', 'planning', 'roadmap', 'vision', 'direction'],
    sections: []
  },
  {
    id: 'slide-8',
    name: 'Client Proposal',
    description: '15 slides - client proposal presentation',
    icon: 'presentation',
    category: CATEGORIES.BUSINESS,
    type: 'slide',
    thumbnail: '/slides/Slide=Front5.jpg',
    tags: ['client', 'proposal', 'presentation', 'slides', 'deck', 'pitch', 'bid', 'offer'],
    sections: []
  },
  {
    id: 'slide-9',
    name: 'Marketing Plan',
    description: '11 slides - marketing plan presentation',
    icon: 'presentation',
    category: CATEGORIES.MARKETING,
    type: 'slide',
    thumbnail: '/slides/Slide=Front3.jpg',
    tags: ['marketing', 'plan', 'campaign', 'presentation', 'slides', 'deck', 'strategy', 'brand'],
    sections: []
  },
  {
    id: 'slide-10',
    name: 'Budget Report',
    description: '8 slides - budget report presentation',
    icon: 'presentation',
    category: CATEGORIES.FINANCE,
    type: 'slide',
    thumbnail: '/slides/Slide=Front5.jpg',
    tags: ['budget', 'report', 'financial', 'presentation', 'slides', 'deck', 'cost', 'expenses'],
    sections: []
  },
  {
    id: 'slide-11',
    name: 'Training Deck',
    description: '24 slides - training presentation',
    icon: 'presentation',
    category: CATEGORIES.COMMUNICATION,
    type: 'slide',
    thumbnail: '/slides/Slide=Front3.jpg',
    tags: ['training', 'deck', 'presentation', 'slides', 'education', 'learning', 'onboarding', 'workshop'],
    sections: []
  },
  {
    id: 'slide-12',
    name: 'Investor Update',
    description: '16 slides - investor update presentation',
    icon: 'presentation',
    category: CATEGORIES.FINANCE,
    type: 'slide',
    thumbnail: '/slides/Slide=Front4.jpg',
    tags: ['investor', 'update', 'presentation', 'slides', 'deck', 'board', 'stakeholder', 'funding'],
    sections: []
  },
  {
    id: 'slide-13',
    name: 'Workshop Slides',
    description: '30 slides - workshop presentation',
    icon: 'presentation',
    category: CATEGORIES.COMMUNICATION,
    type: 'slide',
    thumbnail: '/slides/Slide=Front3.jpg',
    tags: ['workshop', 'slides', 'presentation', 'deck', 'interactive', 'session', 'training', 'facilitation'],
    sections: []
  },
  {
    id: 'slide-14',
    name: 'Annual Review',
    description: '26 slides - annual review presentation',
    icon: 'presentation',
    category: CATEGORIES.BUSINESS,
    type: 'slide',
    thumbnail: '/slides/Slide=Front4.jpg',
    tags: ['annual', 'review', 'yearly', 'presentation', 'slides', 'deck', 'performance', 'retrospective'],
    sections: []
  },
]

// Get template by ID
export function getTemplateById(id) {
  return templates.find(t => t.id === id)
}

// Semantic search for templates
export function searchTemplates(query) {
  if (!query || query.trim() === '') return []

  const searchTerms = query.toLowerCase().split(/\s+/)

  return templates
    .map(template => {
      let score = 0
      const nameLower = template.name.toLowerCase()
      const descLower = template.description.toLowerCase()
      const keywords = template.keywords || []

      for (const term of searchTerms) {
        // Exact name match (highest score)
        if (nameLower === term) score += 100
        // Name contains term
        else if (nameLower.includes(term)) score += 50
        // Keyword exact match
        if (keywords.some(k => k === term)) score += 40
        // Keyword contains term
        else if (keywords.some(k => k.includes(term))) score += 20
        // Description contains term
        if (descLower.includes(term)) score += 10
      }

      return { template, score }
    })
    .filter(result => result.score > 0)
    .sort((a, b) => b.score - a.score)
    .map(result => result.template)
}

// Get all field IDs for a template
export function getAllFieldIds(template) {
  return template.sections.flatMap(s => s.fields.map(f => f.id))
}

// Get field definition by ID
export function getFieldById(template, fieldId) {
  for (const section of template.sections) {
    const field = section.fields.find(f => f.id === fieldId)
    if (field) return field
  }
  return null
}

// Create a default/custom template structure
export function createCustomTemplate(name, description) {
  return {
    id: 'custom-' + Date.now(),
    name: name || 'Custom Document',
    description: description || 'AI-generated document structure',
    icon: 'sparkles',
    sections: []
  }
}

export default templates
