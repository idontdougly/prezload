import React, { useState, useEffect, useRef, useCallback } from 'react';
import './Workspace.css';
import { getDemoPayload } from '../../utils/demoData';
import { useDocument, STAGES } from '../../contexts/DocumentContext';
import { processMessage, isInitialized, generateInitialQuestions, generateDocumentStructure, initGemini } from '../../services/gemini';
import { Sparkles, PenTool, RefreshCw, FolderOpen, User, ChevronDown, FileText, Loader2 } from 'lucide-react';

const FieldRow = ({ field, categoryId, isActive, shouldAutoFocus, onInteract, onSubmit, onClear }) => {
  const [localValue, setLocalValue] = useState(field.value || '');

  useEffect(() => {
    setLocalValue(field.value || '');
  }, [field.value]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSubmit(categoryId, field.key, localValue, field.label);
    }
  };

  const handleClose = (e) => {
    e.stopPropagation();
    if (onClear) {
      onClear(categoryId, field.key);
    }
  };

  const hasValue = Array.isArray(field.value)
    ? field.value.length > 0
    : field.value && field.value.trim() !== '';

  return (
    <div
      onClick={(e) => { e.stopPropagation(); onInteract(); }}
      className={`field-row ${isActive ? 'active' : ''}`}
    >
      <div className="field-row-header">
        <label className="field-row-label">
          {field.label}
        </label>
        {isActive && hasValue && (
          <button onClick={handleClose} className="field-row-close">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M3 7.5L6 4.5L9 7.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        )}
      </div>
      <div className="field-row-content">
        {isActive ? (
          <div className="field-row-input-wrapper">
            <input
              type={field.type === 'textarea' ? 'text' : field.type}
              value={localValue}
              onChange={(e) => setLocalValue(e.target.value)}
              onKeyDown={handleKeyDown}
              autoFocus={shouldAutoFocus}
              className="field-row-input"
              placeholder={field.placeholder}
            />
            <button onClick={() => onSubmit(categoryId, field.key, localValue, field.label)} className="field-row-submit">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M8 12V4M8 4l-4 4M8 4l4 4" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>
        ) : (
          <div className="field-row-value">{field.value || ""}</div>
        )}
      </div>
      {hasValue && !isActive && (
        <div className="field-row-check">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M3 8l3 3 7-7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
      )}
    </div>
  );
};

const renderMessageContent = (content) => {
  const parts = content.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    return part;
  });
};

const sidebarItems = [
  { id: 'create', label: 'Create', icon: Sparkles },
  { id: 'draft', label: 'Draft', icon: PenTool },
  { id: 'convert', label: 'Convert', icon: RefreshCw },
  { id: 'browse', label: 'Browse assets', icon: FolderOpen },
];

const Workspace = ({ documentTitle: propDocumentTitle = 'Strategic Partnership Proposal' }) => {
  const { setStage, documentStructure, inputValue, aiCreateEnabled, selectedTemplate, apiKey } = useDocument();
  const [activeSection, setActiveSection] = useState('create');
  const [displayedProgress, setDisplayedProgress] = useState(0);
  const [expandedThemes, setExpandedThemes] = useState([]);
  const [focusedField, setFocusedField] = useState(null);
  const [showStickyToolbar, setShowStickyToolbar] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [userInput, setUserInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const chatTextareaRef = useRef(null);

  const resizeTextarea = useCallback((el) => {
    if (!el) return;
    el.style.overflowY = 'hidden';
    el.style.height = 'auto';
    const lineHeight = parseInt(getComputedStyle(el).lineHeight) || 20;
    const maxH = lineHeight * 3;
    el.style.height = Math.min(el.scrollHeight, maxH) + 'px';
    if (el.scrollHeight > maxH) el.style.overflowY = 'auto';
  }, []);

  useEffect(() => {
    resizeTextarea(chatTextareaRef.current);
  }, [userInput, resizeTextarea]);
  const [guidedQuestions, setGuidedQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isGeneratingStructure, setIsGeneratingStructure] = useState(false);
  const [isGeneratingOutline, setIsGeneratingOutline] = useState(false);
  const [dynamicThemes, setDynamicThemes] = useState(null);
  const [dynamicTitle, setDynamicTitle] = useState(null);
  const [contextAnswers, setContextAnswers] = useState({}); // Store answers as context, not form fields
  const [showOutline, setShowOutline] = useState(false);
  const hasInitialized = useRef(false);

  // Use dynamic title if AI-generated, otherwise use template or prop
  const documentTitle = dynamicTitle || selectedTemplate?.name || propDocumentTitle;

  const titleToCamelCase = (title) => {
    const words = title.split(/\s+/);
    return words[0].toLowerCase() + words.slice(1).map(word =>
      word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    ).join('');
  };

  const [formData, setFormData] = useState({
    clientInformation: {
      companyName: '',
      industry: '',
      contactPerson: ''
    },
    documentContext: {
      purpose: '',
      background: ''
    },
    projectScope: {
      objectives: '',
      deliverables: [],
      timeline: ''
    },
    thematicSections: {
      sections: []
    },
    teamDetails: {
      teamLead: '',
      teamSize: ''
    }
  });

  const defaultThemes = [
    {
      id: 1,
      title: 'Client information',
      description: 'Details about the client and their organization.',
      fields: [
        { key: 'companyName', label: 'Company name', type: 'text', placeholder: 'Type company name...' },
        { key: 'industry', label: 'Industry', type: 'text', placeholder: 'Type industry...' },
        { key: 'contactPerson', label: 'Contact person', type: 'text', placeholder: 'Type contact person...' }
      ]
    },
    {
      id: 2,
      title: 'Document context',
      description: 'Purpose and background of this proposal.',
      fields: [
        { key: 'purpose', label: 'Purpose', type: 'textarea', placeholder: 'Describe the purpose...' },
        { key: 'background', label: 'Background', type: 'textarea', placeholder: 'Provide background information...' }
      ]
    },
    {
      id: 3,
      title: 'Project scope',
      description: 'Define what this partnership will accomplish.',
      fields: [
        { key: 'objectives', label: 'Objectives', type: 'textarea', placeholder: 'List the main objectives...' },
        { key: 'deliverables', label: 'Key deliverables', type: 'text', placeholder: 'List deliverables...' },
        { key: 'timeline', label: 'Timeline', type: 'text', placeholder: 'Estimated timeline...' }
      ]
    },
    {
      id: 4,
      title: 'Thematic sections',
      description: 'Key topics to cover in the presentation.',
      fields: [
        { key: 'sections', label: 'Sections', type: 'text', placeholder: 'Key sections to include...' }
      ]
    },
    {
      id: 5,
      title: 'Team details',
      description: 'Information about the team involved.',
      fields: [
        { key: 'teamLead', label: 'Team lead', type: 'text', placeholder: 'Name of team lead...' },
        { key: 'teamSize', label: 'Team size', type: 'text', placeholder: 'Number of team members...' }
      ]
    }
  ];

  // Use dynamic themes if AI-generated, otherwise use defaults
  const themes = dynamicThemes || defaultThemes;


  const toggleTheme = (themeId) => {
    setExpandedThemes(prev =>
      prev.includes(themeId)
        ? prev.filter(id => id !== themeId)
        : [...prev, themeId]
    );
  };

  const handleExpandAll = () => {
    setExpandedThemes(themes.map(t => t.id));
  };

  const handleCollapseAll = () => {
    setExpandedThemes([]);
  };

  const handleClearAll = () => {
    setFormData({
      clientInformation: { companyName: '', industry: '', contactPerson: '' },
      documentContext: { purpose: '', background: '' },
      projectScope: { objectives: '', deliverables: [], timeline: '' },
      thematicSections: { sections: [] },
      teamDetails: { teamLead: '', teamSize: '' }
    });
  };

  useEffect(() => {
    const centerColumn = document.querySelector('.workspace-center');
    if (!centerColumn) return;

    const handleScroll = () => {
      const documentHeader = document.querySelector('.document-header');
      if (!documentHeader) return;
      const headerRect = documentHeader.getBoundingClientRect();
      setShowStickyToolbar(headerRect.bottom < 64);
    };

    centerColumn.addEventListener('scroll', handleScroll);
    return () => centerColumn.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (hasInitialized.current) return;

    // Don't initialize until we have the right state
    if (aiCreateEnabled === undefined) return;

    hasInitialized.current = true;

    const initializeChat = async () => {
      // Initialize API if we have a key
      let apiReady = isInitialized();
      if (!apiReady && apiKey) {
        try {
          await initGemini(apiKey);
          apiReady = true;
        } catch (error) {
          console.error('Failed to initialize API:', error);
          apiReady = false;
        }
      }

      // If AI-build mode without a template - just ask context questions first, generate outline later
      if (aiCreateEnabled && !selectedTemplate && inputValue) {
        setIsThinking(true);

        try {
          // Generate context-gathering questions (NOT tied to form fields)
          let questions;
          if (apiReady) {
            questions = await generateInitialQuestions(inputValue, null);
          } else {
            questions = generateLocalQuestions(inputValue, null);
          }

          // Add contextKey to questions for storing answers
          questions = questions.map((q, i) => ({
            ...q,
            contextKey: q.contextKey || q.fieldMapping || `context_${i}`
          }));

          setGuidedQuestions(questions);

          setTimeout(() => {
            setIsThinking(false);
            setChatMessages([{
              role: 'assistant',
              content: `I'll help you create this. First, a few questions to make sure I get it right.`,
              type: 'intro'
            }]);
            setTimeout(() => {
              if (questions.length > 0) {
                setChatMessages(prev => [...prev, {
                  role: 'assistant',
                  content: questions[0].question,
                  type: 'question',
                  questionIndex: 0
                }]);
              }
            }, 600);
          }, 300);
        } catch (error) {
          console.error('Error generating questions:', error);

          // Use fallback questions
          const questions = generateLocalQuestions(inputValue, null).map((q, i) => ({
            ...q,
            contextKey: q.contextKey || `context_${i}`
          }));
          setGuidedQuestions(questions);

          setIsThinking(false);
          setChatMessages([{
            role: 'assistant',
            content: `I'll help you create this. First, a few questions.`,
            type: 'intro'
          }]);
          setTimeout(() => {
            if (questions.length > 0) {
              setChatMessages(prev => [...prev, {
                role: 'assistant',
                content: questions[0].question,
                type: 'question',
                questionIndex: 0
              }]);
            }
          }, 600);
        }
      } else if (aiCreateEnabled && inputValue) {
        // Template selected with agentic flow - generate questions for that template
        setIsThinking(true);
        try {
          if (apiReady) {
            const questions = await generateInitialQuestions(inputValue, selectedTemplate);
            setGuidedQuestions(questions);

            setTimeout(() => {
              setIsThinking(false);
              setChatMessages([{
                role: 'assistant',
                content: `I'll help you create a **${selectedTemplate.name}**.\n\nA few quick questions to get started - skip any you're not sure about.`,
                type: 'intro'
              }]);
              setTimeout(() => {
                if (questions.length > 0) {
                  setChatMessages(prev => [...prev, {
                    role: 'assistant',
                    content: questions[0].question,
                    type: 'question',
                    questionIndex: 0,
                    fieldMapping: questions[0].fieldMapping
                  }]);
                }
              }, 600);
            }, 800);
          } else {
            const localQuestions = generateLocalQuestions(inputValue, selectedTemplate);
            setGuidedQuestions(localQuestions);

            setTimeout(() => {
              setIsThinking(false);
              setChatMessages([{
                role: 'assistant',
                content: `I'll help you create a **${selectedTemplate.name}**.\n\nHere are some quick questions to get started.`,
                type: 'intro'
              }]);
              setTimeout(() => {
                if (localQuestions.length > 0) {
                  setChatMessages(prev => [...prev, {
                    role: 'assistant',
                    content: localQuestions[0].question,
                    type: 'question',
                    questionIndex: 0,
                    fieldMapping: localQuestions[0].fieldMapping
                  }]);
                }
              }, 600);
            }, 800);
          }
        } catch (error) {
          console.error('Error generating questions:', error);
          setIsThinking(false);
          setChatMessages([{
            role: 'assistant',
            content: "Fill in the form on the left, or tell me about your document here."
          }]);
        }
      } else {
        // Standard flow - simple message
        setTimeout(() => {
          setChatMessages([{
            role: 'assistant',
            content: "Fill in the form on the left, or tell me what you know here - I'll add it to the right fields automatically."
          }]);
        }, 400);
      }
    };

    initializeChat();
  }, [aiCreateEnabled, inputValue, selectedTemplate, apiKey]);

  // Generate fallback structure when API isn't available
  const generateFallbackStructure = (userInput) => {
    const isPresentation = /presentation|slides|deck/i.test(userInput);
    const topic = userInput.replace(/^(a |an |the )?(presentation|proposal|document|deck|slides)( about| on| for)?/i, '').trim();

    if (isPresentation) {
      return {
        title: `Presentation: ${topic.charAt(0).toUpperCase() + topic.slice(1)}`,
        themes: [
          {
            id: 1,
            title: 'Overview',
            description: 'Introduction and main topic overview.',
            fields: [
              { key: 'title', label: 'Presentation title', type: 'text', placeholder: 'Enter title...' },
              { key: 'subtitle', label: 'Subtitle or tagline', type: 'text', placeholder: 'Enter subtitle...' },
              { key: 'purpose', label: 'Purpose of presentation', type: 'textarea', placeholder: 'What is the goal...' }
            ]
          },
          {
            id: 2,
            title: 'Audience',
            description: 'Who will be viewing this presentation.',
            fields: [
              { key: 'targetAudience', label: 'Target audience', type: 'text', placeholder: 'Who is this for...' },
              { key: 'audienceLevel', label: 'Knowledge level', type: 'text', placeholder: 'Beginner, intermediate, expert...' }
            ]
          },
          {
            id: 3,
            title: 'Key content',
            description: 'Main points and topics to cover.',
            fields: [
              { key: 'mainPoints', label: 'Main points', type: 'textarea', placeholder: 'Key topics to cover...' },
              { key: 'keyFacts', label: 'Key facts or data', type: 'textarea', placeholder: 'Important facts...' }
            ]
          },
          {
            id: 4,
            title: 'Structure',
            description: 'How the presentation is organized.',
            fields: [
              { key: 'sections', label: 'Sections or chapters', type: 'textarea', placeholder: 'List main sections...' },
              { key: 'duration', label: 'Expected duration', type: 'text', placeholder: 'How long...' }
            ]
          },
          {
            id: 5,
            title: 'Conclusion',
            description: 'Takeaways and call to action.',
            fields: [
              { key: 'takeaways', label: 'Key takeaways', type: 'textarea', placeholder: 'What should audience remember...' },
              { key: 'callToAction', label: 'Call to action', type: 'text', placeholder: 'What should they do next...' }
            ]
          }
        ]
      };
    }

    // Default document structure
    return {
      title: topic.charAt(0).toUpperCase() + topic.slice(1),
      themes: defaultThemes
    };
  };

  // Generate questions for a custom structure - focused on HOW to write, not WHAT
  const generateLocalQuestionsForStructure = (userInput, themes) => {
    const lowerInput = userInput.toLowerCase();
    const isPresentation = /presentation|deck|slides/i.test(lowerInput);
    const topic = userInput.replace(/^(a |an |the )?(presentation|proposal|document|deck|slides)( about| on| for)?/i, '').trim();

    // Questions about HOW to approach this, not asking for content
    const questions = [
      {
        question: `What should the audience do or decide after seeing this ${isPresentation ? 'presentation' : 'document'}?`,
        type: 'text',
        fieldMapping: 'outcome',
        priority: 1
      },
      {
        question: "Who's the primary audience?",
        type: 'choice',
        options: ['Internal team', 'Leadership/executives', 'External clients', 'General public'],
        fieldMapping: 'audience',
        priority: 2
      },
      {
        question: "What do they already know about " + (topic || 'this topic') + "?",
        type: 'choice',
        options: ['Nothing - assume no background', 'Basic familiarity', 'Expert level'],
        fieldMapping: 'context',
        priority: 3
      },
      {
        question: "Any constraints I should know about (length, format, tone)?",
        type: 'text',
        fieldMapping: 'constraints',
        priority: 4
      },
      {
        question: `Should I search online for information about ${topic || 'this topic'}, or do you have materials to reference?`,
        type: 'choice',
        options: ['Search online', 'I have materials to share', 'Use general knowledge'],
        fieldMapping: 'references',
        priority: 5
      }
    ];

    return questions;
  };

  // Helper to generate context questions locally when API isn't available
  const generateLocalQuestions = (userInput, template) => {
    const lowerInput = userInput.toLowerCase();
    const isPresentation = /presentation|deck|slides/i.test(lowerInput);
    const isSalesPitch = /sales|pitch|proposal|client/i.test(lowerInput);
    const isInternal = /internal|team|strategy|planning/i.test(lowerInput);

    // Questions focused on CONTEXT to help AI write well, not asking for content
    const presentationQuestions = [
      { question: "What should the audience DO after this presentation?", type: 'text', contextKey: 'outcome' },
      { question: "Who's in the room – your direct team, cross-functional stakeholders, or executive leadership?", type: 'choice', options: ['Direct team', 'Cross-functional stakeholders', 'Executive leadership', 'External audience'], contextKey: 'audience' },
      { question: "What's the format: quick update (5-10 min), working session (30+ min), or formal presentation?", type: 'choice', options: ['Quick update (5-10 min)', 'Working session (30+ min)', 'Formal presentation'], contextKey: 'format' },
      { question: "What do they already know about this topic?", type: 'choice', options: ['Nothing - start from scratch', 'Basic context', 'Deep familiarity'], contextKey: 'knowledge_level' },
      { question: "Any constraints I should know about (time limit, required sections, things to avoid)?", type: 'text', contextKey: 'constraints' },
    ];

    const salesQuestions = [
      { question: "What's the key decision you need from them?", type: 'text', contextKey: 'outcome' },
      { question: "What's their main pain point or challenge?", type: 'text', contextKey: 'pain_point' },
      { question: "Where are they in the buying process?", type: 'choice', options: ['Just exploring', 'Comparing options', 'Ready to decide'], contextKey: 'buying_stage' },
      { question: "What objections do you expect?", type: 'text', contextKey: 'objections' },
      { question: "Do you have case studies or materials I should reference?", type: 'text', contextKey: 'references' },
    ];

    const internalQuestions = [
      { question: "What decision or alignment do you need from this?", type: 'text', contextKey: 'outcome' },
      { question: "What's the scope: high-level direction or detailed execution plan?", type: 'choice', options: ['High-level direction', 'Detailed execution plan', 'Both'], contextKey: 'scope' },
      { question: "Are there competing priorities or constraints I should know about?", type: 'text', contextKey: 'constraints' },
      { question: "What's the timeline for decisions/action?", type: 'text', contextKey: 'timeline' },
      { question: "Any existing docs or data I should reference?", type: 'text', contextKey: 'references' },
    ];

    if (isSalesPitch) return salesQuestions.slice(0, 5);
    if (isInternal) return internalQuestions.slice(0, 5);
    if (isPresentation) return presentationQuestions.slice(0, 5);

    // Default questions
    return [
      { question: "What should happen after someone reads/sees this?", type: 'text', contextKey: 'outcome' },
      { question: "Who's the primary audience?", type: 'choice', options: ['Internal team', 'Leadership', 'External stakeholders', 'Mixed'], contextKey: 'audience' },
      { question: "What tone fits best?", type: 'choice', options: ['Formal', 'Conversational', 'Technical'], contextKey: 'tone' },
      { question: "Any constraints (length, format, things to avoid)?", type: 'text', contextKey: 'constraints' },
      { question: "Do you have existing materials I should reference?", type: 'text', contextKey: 'references' },
    ];
  };

  // Handle answering a guided question - store as context, not form fields
  const handleQuestionAnswer = async (answer, questionIndex) => {
    if (!answer.trim()) return;

    const currentQuestion = guidedQuestions[questionIndex];

    // Add user's answer to chat
    setChatMessages(prev => [...prev, { role: 'user', content: answer }]);

    // Store answer as context (not mapped to form fields)
    setContextAnswers(prev => ({
      ...prev,
      [currentQuestion.contextKey || `question_${questionIndex}`]: {
        question: currentQuestion.question,
        answer: answer
      }
    }));

    // Move to next question
    const nextIndex = questionIndex + 1;
    setCurrentQuestionIndex(nextIndex);

    if (nextIndex < guidedQuestions.length) {
      setIsThinking(true);
      setTimeout(() => {
        setIsThinking(false);
        setChatMessages(prev => [...prev, {
          role: 'assistant',
          content: guidedQuestions[nextIndex].question,
          type: 'question',
          questionIndex: nextIndex
        }]);
      }, 500);
    } else {
      // All questions answered - generate outline
      setIsThinking(true);
      setChatMessages(prev => [...prev, {
        role: 'assistant',
        content: "Perfect! Let me create an outline based on what you've shared...",
        type: 'transition'
      }]);

      // Generate outline based on context
      await generateOutlineFromContext();
    }
  };

  // Generate document outline based on gathered context
  const generateOutlineFromContext = async () => {
    setIsGeneratingOutline(true);

    const contextSummary = Object.values(contextAnswers)
      .map(c => `${c.question}\n→ ${c.answer}`)
      .join('\n\n');

    try {
      let apiReady = isInitialized();
      if (!apiReady && apiKey) {
        await initGemini(apiKey);
        apiReady = true;
      }

      if (apiReady) {
        // Call API to generate structure based on context
        const structure = await generateDocumentStructure(
          `${inputValue}\n\nContext from user:\n${contextSummary}`
        );

        const generatedThemes = structure.sections.map((section, index) => ({
          id: index + 1,
          title: section.title,
          description: section.description || `Information for ${section.title}`,
          fields: section.fields.map(field => ({
            key: field.id,
            label: field.label,
            type: field.type || 'text',
            placeholder: `Enter ${field.label.toLowerCase()}...`
          }))
        }));

        setDynamicThemes(generatedThemes);
        setDynamicTitle(structure.name);

        // Initialize form data
        const newFormData = {};
        generatedThemes.forEach(theme => {
          const themeKey = titleToCamelCase(theme.title);
          newFormData[themeKey] = {};
          theme.fields.forEach(field => {
            newFormData[themeKey][field.key] = '';
          });
        });
        setFormData(newFormData);

        setIsGeneratingOutline(false);
        setIsThinking(false);
        setShowOutline(true);

        setChatMessages(prev => [...prev, {
          role: 'assistant',
          content: `I've created an outline for your **${structure.name}** with ${structure.sections.length} sections. You can now fill in the details on the left, or tell me more here.`,
          type: 'outline-ready'
        }]);
      } else {
        // Fallback
        const fallback = generateFallbackStructure(inputValue);
        setDynamicThemes(fallback.themes);
        setDynamicTitle(fallback.title);

        const newFormData = {};
        fallback.themes.forEach(theme => {
          const themeKey = titleToCamelCase(theme.title);
          newFormData[themeKey] = {};
          theme.fields.forEach(field => {
            newFormData[themeKey][field.key] = '';
          });
        });
        setFormData(newFormData);

        setIsGeneratingOutline(false);
        setIsThinking(false);
        setShowOutline(true);

        setChatMessages(prev => [...prev, {
          role: 'assistant',
          content: `I've created an outline for **${fallback.title}**. You can now fill in the details.`,
          type: 'outline-ready'
        }]);
      }
    } catch (error) {
      console.error('Error generating outline:', error);
      setIsGeneratingOutline(false);
      setIsThinking(false);
      setChatMessages(prev => [...prev, {
        role: 'assistant',
        content: "I had trouble generating the outline. Let me use a standard structure instead.",
        type: 'error'
      }]);

      const fallback = generateFallbackStructure(inputValue);
      setDynamicThemes(fallback.themes);
      setDynamicTitle(fallback.title);
      setShowOutline(true);
    }
  };

  // Skip current question
  const handleSkipQuestion = async () => {
    const nextIndex = currentQuestionIndex + 1;
    setCurrentQuestionIndex(nextIndex);

    if (nextIndex < guidedQuestions.length) {
      setChatMessages(prev => [...prev, {
        role: 'assistant',
        content: guidedQuestions[nextIndex].question,
        type: 'question',
        questionIndex: nextIndex
      }]);
    } else {
      // All questions done (skipped) - generate outline
      setIsThinking(true);
      setChatMessages(prev => [...prev, {
        role: 'assistant',
        content: "No problem! Let me create an outline based on what we have...",
        type: 'transition'
      }]);
      await generateOutlineFromContext();
    }
  };

  const calculateGlobalProgress = () => {
    let totalFields = 0;
    let filledFields = 0;

    themes.forEach(theme => {
      const themeKey = titleToCamelCase(theme.title);
      const data = formData[themeKey] || {};

      theme.fields.forEach(field => {
        totalFields++;
        const value = data[field.key];
        if (Array.isArray(value) ? value.length > 0 : value && value.trim() !== '') {
          filledFields++;
        }
      });
    });

    return totalFields > 0 ? Math.round((filledFields / totalFields) * 100) : 0;
  };

  const progress = calculateGlobalProgress();

  useEffect(() => {
    if (displayedProgress === progress) return;

    const duration = 400;
    const startValue = displayedProgress;
    const endValue = progress;
    const startTime = Date.now();

    const animate = () => {
      const now = Date.now();
      const elapsed = now - startTime;
      const progressRatio = Math.min(elapsed / duration, 1);
      const easeOut = 1 - Math.pow(1 - progressRatio, 3);
      const currentValue = Math.round(startValue + (endValue - startValue) * easeOut);

      setDisplayedProgress(currentValue);

      if (progressRatio < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [progress, displayedProgress]);

  const getProgressColor = (percentage) => {
    const startR = 186, startG = 186, startB = 186;
    const endR = 51, endG = 85, endB = 245;
    const ratio = percentage / 100;
    const r = Math.round(startR + (endR - startR) * ratio);
    const g = Math.round(startG + (endG - startG) * ratio);
    const b = Math.round(startB + (endB - startB) * ratio);
    return `rgb(${r}, ${g}, ${b})`;
  };

  const percentageColor = getProgressColor(displayedProgress);

  const handleFieldChange = (themeKey, fieldKey, value) => {
    setFormData(prev => ({
      ...prev,
      [themeKey]: {
        ...prev[themeKey],
        [fieldKey]: value
      }
    }));
  };

  const handleFieldClick = (categoryId, fieldKey) => {
    setFocusedField({ categoryId, fieldKey });
  };

  const handleFieldSubmit = async (categoryId, fieldKey, value, label) => {
    const theme = themes.find(t => t.id === categoryId);
    const themeKey = titleToCamelCase(theme.title);

    handleFieldChange(themeKey, fieldKey, value);
    setFocusedField(null);

    const responses = [
      `Got it. ${label} added.`,
      `Perfect. ${label} saved.`,
      `Nice. ${label} captured.`,
      `${label} looks good. Keep going.`,
      `${label} noted. What's next?`
    ];
    const randomResponse = responses[Math.floor(Math.random() * responses.length)];

    setChatMessages(prev => [...prev, {
      role: 'assistant',
      content: randomResponse
    }]);
  };

  const handleFieldClose = () => {
    setFocusedField(null);
  };

  const analyzeInputLocally = (userMessage) => {
    const extractedFields = [];
    const lowerMessage = userMessage.toLowerCase();

    // Extract company name
    const forPattern = /(?:presentation|proposal|deck|document)\s+for\s+([A-Z][A-Za-z\s&.]+?)(?:[.,]|$|\s+is\s+|\s+in\s+)/;
    const forMatch = userMessage.match(forPattern);
    if (forMatch && !formData.clientInformation.companyName) {
      extractedFields.push({ themeKey: 'clientInformation', fieldKey: 'companyName', value: forMatch[1].trim() });
    }

    // Extract industry
    const industryKeywords = {
      'technology': 'Technology', 'tech': 'Technology', 'software': 'Technology',
      'manufacturing': 'Manufacturing', 'healthcare': 'Healthcare', 'medical': 'Healthcare',
      'finance': 'Finance', 'banking': 'Finance', 'retail': 'Retail', 'education': 'Education'
    };

    if (!formData.clientInformation.industry) {
      for (const [keyword, industry] of Object.entries(industryKeywords)) {
        if (lowerMessage.includes(keyword)) {
          extractedFields.push({ themeKey: 'clientInformation', fieldKey: 'industry', value: industry });
          break;
        }
      }
    }

    // Extract contact person
    const namePatterns = /(?:contact|person|speaking with|working with|my name is)\s+(?:is\s+)?([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/i;
    const nameMatch = userMessage.match(namePatterns);
    if (nameMatch && !formData.clientInformation.contactPerson) {
      extractedFields.push({ themeKey: 'clientInformation', fieldKey: 'contactPerson', value: nameMatch[1] });
    }

    // Extract purpose
    const purposePatterns = /(?:purpose is|goal is|we want to|we need to)\s+(.+?)(?:\.|$)/i;
    const purposeMatch = userMessage.match(purposePatterns);
    if (purposeMatch && !formData.documentContext.purpose) {
      extractedFields.push({ themeKey: 'documentContext', fieldKey: 'purpose', value: purposeMatch[1].trim() });
    }

    // Extract timeline
    const timelinePatterns = /(?:timeline|timeframe|duration)\s*:?\s*(?:is\s+)?(.+?)(?:\.|$)/i;
    const timelineMatch = userMessage.match(timelinePatterns);
    if (timelineMatch && !formData.projectScope.timeline) {
      extractedFields.push({ themeKey: 'projectScope', fieldKey: 'timeline', value: timelineMatch[1].trim() });
    }

    // Extract team lead
    const teamLeadPatterns = /([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)\s+(?:is|as)\s+(?:the\s+)?team\s+lead/i;
    const teamLeadMatch = userMessage.match(teamLeadPatterns);
    if (teamLeadMatch && !formData.teamDetails.teamLead) {
      extractedFields.push({ themeKey: 'teamDetails', fieldKey: 'teamLead', value: teamLeadMatch[1].trim() });
    }

    let assistantResponse = '';
    if (extractedFields.length > 0) {
      const fieldLabels = extractedFields.map(({ themeKey, fieldKey }) => {
        const theme = themes.find(t => titleToCamelCase(t.title) === themeKey);
        const field = theme?.fields.find(f => f.key === fieldKey);
        return field?.label || fieldKey;
      });
      assistantResponse = `Updated based on provided information:\n${fieldLabels.map(label => `• ${label}`).join('\n')}`;
    } else {
      assistantResponse = 'Noted. Please provide more details about the proposal.';
    }

    return { extractedFields, assistantResponse };
  };

  const handleSendMessage = async () => {
    if (!userInput.trim()) return;

    setChatMessages(prev => [...prev, { role: 'user', content: userInput }]);
    const currentInput = userInput;
    setUserInput('');
    setIsThinking(true);

    // Try to use Claude API if initialized, otherwise use local extraction
    if (isInitialized()) {
      try {
        const result = await processMessage(
          currentInput,
          documentTitle,
          documentStructure || { sections: themes.map(t => ({ ...t, fields: t.fields })) },
          formData,
          chatMessages
        );

        // Update fields from extractions
        if (result.extractions) {
          Object.entries(result.extractions).forEach(([fieldId, data]) => {
            if (data.value) {
              // Find which theme this field belongs to
              for (const theme of themes) {
                const field = theme.fields.find(f => f.key === fieldId);
                if (field) {
                  const themeKey = titleToCamelCase(theme.title);
                  handleFieldChange(themeKey, fieldId, data.value);
                  break;
                }
              }
            }
          });
        }

        setTimeout(() => {
          setIsThinking(false);
          setChatMessages(prev => [...prev, {
            role: 'assistant',
            content: result.response
          }]);
        }, 300);
      } catch (error) {
        console.error('API Error:', error);
        // Fallback to local extraction
        const analysis = analyzeInputLocally(currentInput);
        analysis.extractedFields.forEach(({ themeKey, fieldKey, value }) => {
          handleFieldChange(themeKey, fieldKey, value);
        });

        setTimeout(() => {
          setIsThinking(false);
          setChatMessages(prev => [...prev, {
            role: 'assistant',
            content: analysis.assistantResponse
          }]);
        }, 500);
      }
    } else {
      // Use local extraction
      const analysis = analyzeInputLocally(currentInput);
      analysis.extractedFields.forEach(({ themeKey, fieldKey, value }) => {
        handleFieldChange(themeKey, fieldKey, value);
      });

      setTimeout(() => {
        setIsThinking(false);
        setChatMessages(prev => [...prev, {
          role: 'assistant',
          content: analysis.assistantResponse
        }]);
      }, 500);
    }
  };

  const handleLogoClick = () => {
    const demoData = getDemoPayload();
    setFormData(demoData);
    setChatMessages(prev => [...prev, {
      role: 'assistant',
      content: 'Demo data loaded! All fields have been filled with sample content. You can now create your presentation.'
    }]);
    setExpandedThemes(themes.map(t => t.id));
  };

  const handleCreateClick = () => {
    if (progress === 100) {
      setStage(STAGES.PREVIEW);
    }
  };

  const handleBack = () => {
    setStage(STAGES.LANDING);
  };

  // Show loading state while generating outline
  if (isGeneratingStructure || isGeneratingOutline) {
    return (
      <div className="workspace-container">
        <div className="workspace-loading">
          <div className="loading-content">
            <div className="loading-spinner">
              <Loader2 className="spinner-icon" size={32} />
            </div>
            <h2>{isGeneratingOutline ? 'Creating your outline' : 'Setting things up'}</h2>
            <p>{isGeneratingOutline ? 'Building the perfect structure based on your answers...' : 'Preparing your workspace...'}</p>
          </div>
        </div>
      </div>
    );
  }

  // Questions phase - show only chat, no form yet
  const isQuestionsPhase = aiCreateEnabled && !selectedTemplate && !showOutline && guidedQuestions.length > 0;

  return (
    <div className="workspace-container">
      {/* Left Sidebar */}
      <div className="workspace-sidebar">
        {/* Logo */}
        <div className="sidebar-header">
          <button
            onClick={handleLogoClick}
            className="sidebar-logo-btn"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              padding: '4px',
              borderRadius: '8px',
              transition: 'background 0.2s',
            }}
          >
            <div style={{
              width: '24px',
              height: '24px',
              borderRadius: '6px',
              background: 'rgba(255,255,255,0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <FileText size={14} color="white" />
            </div>
            <span style={{ color: 'white', fontWeight: 700, fontSize: '18px', fontFamily: 'Inter, sans-serif' }}>docflow</span>
            <ChevronDown size={16} color="rgba(255,255,255,0.6)" style={{ marginLeft: 'auto' }} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav" style={{ flex: 1, marginTop: '8px' }}>
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;

            return (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px',
                  borderRadius: '8px',
                  border: 'none',
                  background: isActive ? 'rgba(255,255,255,0.1)' : 'transparent',
                  color: isActive ? 'white' : 'rgba(255,255,255,0.7)',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  marginBottom: '4px',
                  textAlign: 'left',
                  fontSize: '14px',
                  fontWeight: 500,
                  fontFamily: 'Open Sans, sans-serif',
                }}
              >
                <Icon size={20} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Profile & Settings */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '12px', marginBottom: '16px' }}>
          <button
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '12px',
              borderRadius: '8px',
              border: 'none',
              background: 'transparent',
              color: 'rgba(255,255,255,0.7)',
              cursor: 'pointer',
              transition: 'all 0.2s',
              textAlign: 'left',
              fontSize: '14px',
              fontWeight: 500,
              fontFamily: 'Open Sans, sans-serif',
            }}
          >
            <User size={20} />
            <span>Profile & Settings</span>
          </button>
        </div>

      </div>

      {/* Top Bar */}
      <div className="workspace-header">
        <div className="header-left">
          <h1 className="workspace-title">New presentation</h1>
        </div>
        <div className="header-right">
          <button className="back-to-overview" onClick={handleBack}>
            <svg width="16" height="16" viewBox="0 0 24 24">
              <line x1="19" y1="19" x2="5" y2="5" fill="none" stroke="currentColor" strokeWidth="2"/>
              <line x1="19" y1="5" x2="5" y2="19" fill="none" stroke="currentColor" strokeWidth="2"/>
            </svg>
            Back to overview
          </button>
        </div>
      </div>

      {/* Center Column - hidden during questions phase */}
      <div className={`workspace-center ${isQuestionsPhase ? 'hidden' : ''}`}>
        {/* Sticky Toolbar */}
        <div className={`sticky-toolbar ${showStickyToolbar ? 'visible' : ''}`}>
          <div className="sticky-toolbar-content">
            <div className="sticky-toolbar-left">
              <span className="sticky-document-name">{documentTitle}</span>
              {progress === 100 ? (
                <button className="sticky-progress-link" onClick={handleCreateClick} style={{ color: percentageColor }}>
                  <span>{displayedProgress}% ready</span>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>
              ) : (
                <span className="sticky-progress" style={{ color: percentageColor }}>
                  {displayedProgress}% ready
                </span>
              )}
            </div>
            <div className="sticky-controls">
              <button className="control-button" onClick={handleExpandAll}>Expand all</button>
              <div className="control-separator"></div>
              <button className="control-button" onClick={handleCollapseAll}>Collapse all</button>
            </div>
          </div>
        </div>

        <div className="themes-container">
          {/* Document Header */}
          <div className="document-header">
            <div className="document-header-content">
              <div className="document-header-text">
                <h2 className="document-title">
                  {documentTitle}
                  {progress === 100 ? (
                    <button className="document-progress-link" onClick={handleCreateClick} style={{ color: percentageColor }}>
                      <span>{displayedProgress}% ready</span>
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </button>
                  ) : (
                    <span className="document-progress" style={{ color: percentageColor }}>
                      {displayedProgress}% ready
                    </span>
                  )}
                </h2>
              </div>
              <div className="document-controls">
                <button className="control-button" onClick={handleExpandAll}>Expand all</button>
                <div className="control-separator"></div>
                <button className="control-button" onClick={handleCollapseAll}>Collapse all</button>
              </div>
            </div>
          </div>

          {themes.map((theme) => {
            const themeKey = titleToCamelCase(theme.title);
            const isExpanded = expandedThemes.includes(theme.id);

            return (
              <div key={theme.id} className="theme-block">
                <div className="theme-header" onClick={() => toggleTheme(theme.id)}>
                  <div className="theme-header-left">
                    <svg
                      className={`theme-chevron ${isExpanded ? 'expanded' : ''}`}
                      width="18" height="18" viewBox="0 0 18 18" fill="none"
                    >
                      <path d="M7 5l4 4-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    <h3 className="theme-title">{theme.title}</h3>
                  </div>
                  <div className="category-progress">
                    {theme.fields.map((field, i) => {
                      const value = formData[themeKey]?.[field.key] || '';
                      const isFilled = Array.isArray(value) ? value.length > 0 : value && value.trim && value.trim() !== '';
                      return (
                        <div key={i} className={`progress-segment ${isFilled ? 'filled' : ''}`} />
                      );
                    })}
                  </div>
                </div>

                <div className={`theme-fields ${isExpanded ? 'expanded' : ''}`}>
                  <p className="field-description">{theme.description}</p>
                  <div className="field-rows-container">
                    {theme.fields.map((field, fieldIndex) => {
                      const value = formData[themeKey]?.[field.key] || '';
                      const displayValue = Array.isArray(value) ? value.join(', ') : value;
                      const fieldWithValue = { ...field, value: displayValue };
                      const isFieldFocused = focusedField?.categoryId === theme.id && focusedField?.fieldKey === field.key;
                      const isEmpty = Array.isArray(value) ? value.length === 0 : !value || (typeof value === 'string' && value.trim() === '');

                      const firstEmptyFieldIndex = theme.fields.findIndex(f => {
                        const v = formData[themeKey]?.[f.key] || '';
                        return Array.isArray(v) ? v.length === 0 : !v || (typeof v === 'string' && v.trim() === '');
                      });

                      const shouldAutoFocus = fieldIndex === firstEmptyFieldIndex && isEmpty;

                      return (
                        <FieldRow
                          key={field.key}
                          field={fieldWithValue}
                          categoryId={theme.id}
                          isActive={isFieldFocused || isEmpty}
                          shouldAutoFocus={shouldAutoFocus}
                          onInteract={() => handleFieldClick(theme.id, field.key)}
                          onSubmit={handleFieldSubmit}
                          onClear={handleFieldClose}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}

          <div className="clear-all-container">
            <button className="fill-example-button" onClick={handleLogoClick}>
              Use sample answers
            </button>
            <div className="button-separator"></div>
            <button className="clear-all-button" onClick={handleClearAll}>
              Clear answers
            </button>
          </div>
        </div>

        <div className="workspace-footer">
          <button
            className="create-button"
            disabled={progress < 100}
            onClick={handleCreateClick}
          >
            Create presentation
          </button>
        </div>
      </div>

      {/* Right Sidebar - expanded during questions phase */}
      <div className={`workspace-right ${isQuestionsPhase ? 'expanded' : ''}`}>
        <div className="chat-container">
          <div className="chat-messages">
            {chatMessages.map((msg, idx) => (
              <div key={idx} className={`chat-message ${msg.role} ${msg.type === 'question' ? 'question-message' : ''}`}>
                <div className="message-content">{renderMessageContent(msg.content)}</div>
                {msg.type === 'question' && msg.questionIndex === currentQuestionIndex && (
                  <button
                    className="skip-question-btn"
                    onClick={handleSkipQuestion}
                  >
                    Skip this question
                  </button>
                )}
              </div>
            ))}
            {isThinking && (
              <div className="chat-message assistant">
                <div className="thinking-indicator">
                  <div className="thinking-dots">
                    <span></span><span></span><span></span>
                  </div>
                  <span className="thinking-text">Thinking</span>
                </div>
              </div>
            )}
          </div>
          <div className="chat-input-container">
            <textarea
              ref={chatTextareaRef}
              className="chat-input"
              placeholder={guidedQuestions.length > 0 && currentQuestionIndex < guidedQuestions.length
                ? "Type your answer..."
                : "Type your message..."}
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  // If in guided question mode, handle as question answer
                  if (guidedQuestions.length > 0 && currentQuestionIndex < guidedQuestions.length) {
                    const currentQuestion = guidedQuestions[currentQuestionIndex];
                    handleQuestionAnswer(userInput, currentQuestionIndex, currentQuestion.fieldMapping);
                    setUserInput('');
                  } else {
                    handleSendMessage();
                  }
                }
              }}
              rows={1}
            />
            <div className="chat-toolbar">
              <button
                className={`send-button ${userInput.trim() ? 'active' : ''}`}
                onClick={() => {
                  if (guidedQuestions.length > 0 && currentQuestionIndex < guidedQuestions.length) {
                    const currentQuestion = guidedQuestions[currentQuestionIndex];
                    handleQuestionAnswer(userInput, currentQuestionIndex, currentQuestion.fieldMapping);
                    setUserInput('');
                  } else {
                    handleSendMessage();
                  }
                }}
                disabled={!userInput.trim()}
              >
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M6 9V3M6 3l-3 3M6 3l3 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Workspace;
