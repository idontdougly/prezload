// Claude API service (via Vercel serverless functions)

const API_BASE = import.meta.env.DEV ? 'http://localhost:3002/api' : '/api';

let initialized = false;
let storedApiKey = null;

// Helper to build headers with API key
function authHeaders() {
  const headers = { 'Content-Type': 'application/json' };
  if (storedApiKey) {
    headers['Authorization'] = `Bearer ${storedApiKey}`;
  }
  return headers;
}

// Initialize the Claude client via backend
export async function initGemini(apiKey) {
  if (!apiKey) {
    throw new Error('API key is required');
  }

  const response = await fetch(`${API_BASE}/init`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ apiKey })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to initialize');
  }

  // Store the key client-side so it can be sent with every request (serverless is stateless)
  storedApiKey = apiKey;
  initialized = true;
  return true;
}

// Check if initialized
export function isInitialized() {
  return initialized;
}

// Check backend status
export async function checkStatus() {
  try {
    const response = await fetch(`${API_BASE}/status`);
    const data = await response.json();
    // In serverless mode, the backend can't track state - rely on local flag
    return initialized;
  } catch {
    return false;
  }
}

// Generate initial conversation response
export async function generateInitialResponse(userIntent, templateName) {
  if (!initialized) throw new Error('API not initialized');

  const response = await fetch(`${API_BASE}/generate-initial`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ userIntent, templateName })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to generate response');
  }

  const data = await response.json();
  return data.response;
}

// Generate document structure from description
export async function generateDocumentStructure(description) {
  if (!initialized) throw new Error('API not initialized');

  const response = await fetch(`${API_BASE}/generate-structure`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ description })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to generate structure');
  }

  const data = await response.json();
  return data.structure;
}

// Extract fields from user message
export async function extractFieldsFromMessage(message, documentSchema) {
  if (!initialized) throw new Error('API not initialized');

  const response = await fetch(`${API_BASE}/extract-fields`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ message, documentSchema })
  });

  if (!response.ok) {
    return {};
  }

  const data = await response.json();
  return data.extractions || {};
}

// Generate AI-powered questions using 5-step pipeline
export async function generateInitialQuestions(userInput, chatHistory = [], options = {}) {
  if (!initialized) throw new Error('API not initialized');

  const response = await fetch(`${API_BASE}/generate-questions`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ userInput, chatHistory }),
    signal: options.signal,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to generate questions');
  }

  // Returns { documentType, categorised, categories: [{ name, questions }] }
  return await response.json();
}

// Legacy process message - used by BuildMode, Workspace, AgentSidebar
export async function processMessage(message, documentType, documentSchema, currentFields, chatHistory = []) {
  if (!initialized) throw new Error('API not initialized');

  const response = await fetch(`${API_BASE}/process-message`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ message, documentType, documentSchema, currentFields, chatHistory, legacy: true })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to process message');
  }

  const data = await response.json();
  return {
    response: data.chatResponse || data.response,
    extractions: data.extractions || {}
  };
}

// Process chat message on questions page using question-chat-agent
export async function processChatMessage({ message, documentType, formFields, currentAnswers, additionalContext, chatHistory }) {
  if (!initialized) throw new Error('API not initialized');

  const response = await fetch(`${API_BASE}/process-message`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ message, documentType, formFields, currentAnswers, additionalContext, chatHistory })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to process message');
  }

  // Returns { fieldUpdates, additionalContext, chatResponse, suggestDocumentTypes, requestUpload }
  return await response.json();
}

// Classify a back-to-chat message: new_doc | add_context | chat
export async function classifyIntent(message, currentDocumentType, chatHistory = []) {
  if (!initialized) throw new Error('API not initialized');

  const response = await fetch(`${API_BASE}/classify-intent`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ message, currentDocumentType, chatHistory }),
  });

  if (!response.ok) throw new Error('Failed to classify intent');
  return await response.json(); // { type, chatResponse }
}

// Pre-fill answers for predefined questions from user input
export async function prefillAnswers(userInput, chatHistory, questions) {
  if (!initialized) throw new Error('API not initialized');

  const response = await fetch(`${API_BASE}/prefill-answers`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ userInput, chatHistory, questions }),
  });

  if (!response.ok) return {};
  const data = await response.json();
  return data.answers || {};
}

// Generate a brand color palette from a domain using Claude
export async function generateBrandPalette(domain) {
  try {
    const response = await fetch(`${API_BASE}/brand-palette`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ domain }),
    })
    if (!response.ok) return null
    const data = await response.json()
    return data.palette || null
  } catch {
    return null
  }
}

// Classify which template best matches a user query using semantic understanding
export async function classifyTemplate(query, templates) {
  const response = await fetch(`${API_BASE}/classify-template`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({
      query,
      templates: templates.map(t => ({ id: t.id, name: t.name, description: t.description })),
    }),
  });

  if (!response.ok) return { templateId: null };
  return await response.json(); // { templateId: string | null }
}

export default {
  initGemini,
  isInitialized,
  checkStatus,
  generateInitialResponse,
  generateDocumentStructure,
  extractFieldsFromMessage,
  processMessage,
  processChatMessage,
}
