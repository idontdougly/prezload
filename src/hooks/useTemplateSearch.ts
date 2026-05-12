import { useState, useEffect, useMemo, useRef } from 'react';
import { matchTemplates, ScoredTemplate } from '../services/templateMatchingService';
import { classifyTemplate } from '../services/gemini';

interface TemplateInput {
  id: string;
  name: string;
  description: string;
  tags?: string[];
  keywords?: string[];
  icon?: string;
  category?: string;
  type?: 'standard' | 'aiQuestion' | 'slide';
  flowType?: string;
  [key: string]: any;
}

interface UseTemplateSearchOptions {
  minChars?: number;
  debounceMs?: number;
  maxResults?: number;
}

interface UseTemplateSearchResult {
  results: ScoredTemplate[];
  isSearching: boolean;
  hasResults: boolean;
  clearResults: () => void;
}

export function useTemplateSearch(
  query: string,
  templates: TemplateInput[],
  options: UseTemplateSearchOptions = {}
): UseTemplateSearchResult {
  const { minChars = 3, debounceMs = 500 } = options;

  const [results, setResults] = useState<ScoredTemplate[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const llmTimerRef = useRef<NodeJS.Timeout | null>(null);
  const prevLlmQueryRef = useRef<string>('');

  const memoizedTemplates = useMemo(() => {
    return templates.map(t => ({
      id: t.id,
      name: t.name,
      description: t.description || '',
      tags: t.tags || t.keywords || [],
      icon: t.icon || 'file-text',
      category: t.category || 'general',
      type: (t.type || (t.flowType === 'agentic' ? 'aiQuestion' : 'standard')) as 'standard' | 'aiQuestion' | 'slide',
      ...(t.thumbnail ? { thumbnail: t.thumbnail } : {}),
      ...(t.color != null ? { color: t.color } : {}),
      ...(t.shape != null ? { shape: t.shape } : {}),
    }));
  }, [templates]);

  useEffect(() => {
    const trimmedQuery = query.trim();

    if (trimmedQuery.length < minChars) {
      setResults([]);
      setIsSearching(false);
      if (llmTimerRef.current) clearTimeout(llmTimerRef.current);
      prevLlmQueryRef.current = '';
      return;
    }

    // ── Layer 1: Instant keyword + intent-signal matching ──────────────────
    // Runs synchronously every keystroke — catches "A status report" → Status Report
    // immediately without any API call.
    const keywordResults = matchTemplates(memoizedTemplates, trimmedQuery, 1);
    if (keywordResults.length > 0) {
      setResults(keywordResults);
    }

    // ── Layer 2: LLM semantic matching (debounced) ─────────────────────────
    // Handles cases keyword matching misses: "sales presentation for procurement
    // team renewal" → Strategic Proposal. Updates result once response arrives.
    // Falls back gracefully — if LLM fails, keyword result stays.
    if (llmTimerRef.current) clearTimeout(llmTimerRef.current);

    if (trimmedQuery !== prevLlmQueryRef.current) {
      setIsSearching(true);
      llmTimerRef.current = setTimeout(async () => {
        try {
          const data = await classifyTemplate(trimmedQuery, memoizedTemplates);
          const matchedId: string | null = data?.templateId || null;

          if (matchedId) {
            const matched = memoizedTemplates.find(t => t.id === matchedId);
            if (matched) {
              setResults([{ template: matched, score: 90, matchedTerms: [] }]);
              prevLlmQueryRef.current = trimmedQuery;
              setIsSearching(false);
              return;
            }
          }

          // LLM returned null — keep keyword result if we have one, else clear
          if (keywordResults.length === 0) setResults([]);
          prevLlmQueryRef.current = trimmedQuery;
          setIsSearching(false);
        } catch {
          // LLM failed — keyword result already showing, nothing to do
          setIsSearching(false);
          prevLlmQueryRef.current = trimmedQuery;
        }
      }, debounceMs);
    }

    return () => {
      if (llmTimerRef.current) clearTimeout(llmTimerRef.current);
    };
  }, [query, memoizedTemplates, minChars, debounceMs]);

  const clearResults = () => {
    setResults([]);
    prevLlmQueryRef.current = '';
  };

  return {
    results,
    isSearching,
    hasResults: results.length > 0,
    clearResults,
  };
}

export default useTemplateSearch;
