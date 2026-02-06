import { useState, useCallback, useMemo } from 'react';
import type { SavedPrompt } from '../types/prompt';
import { loadPrompts, savePrompts } from '../lib/storage';
import { createDefaultPrompt } from '../constants/defaults';
import { useAutoSave } from './useAutoSave';

export function usePromptLibrary() {
  const [prompts, setPrompts] = useState<SavedPrompt[]>(() => loadPrompts());
  const [searchQuery, setSearchQuery] = useState('');
  const [filterBookmarked, setFilterBookmarked] = useState(false);

  useAutoSave(prompts, savePrompts);

  const addPrompt = useCallback((name: string, text: string, tags: string[] = []) => {
    const prompt = { ...createDefaultPrompt(), name, text, tags };
    setPrompts((prev) => [prompt, ...prev]);
    return prompt;
  }, []);

  const updatePrompt = useCallback((id: string, updates: Partial<SavedPrompt>) => {
    setPrompts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
    );
  }, []);

  const deletePrompt = useCallback((id: string) => {
    setPrompts((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const toggleBookmark = useCallback((id: string) => {
    setPrompts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, bookmarked: !p.bookmarked } : p))
    );
  }, []);

  const touchLastUsed = useCallback((id: string) => {
    setPrompts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, lastUsedAt: Date.now() } : p))
    );
  }, []);

  const filteredPrompts = useMemo(() => {
    let result = prompts;
    if (filterBookmarked) {
      result = result.filter((p) => p.bookmarked);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.text.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    return result;
  }, [prompts, searchQuery, filterBookmarked]);

  return {
    prompts,
    filteredPrompts,
    searchQuery,
    setSearchQuery,
    filterBookmarked,
    setFilterBookmarked,
    addPrompt,
    updatePrompt,
    deletePrompt,
    toggleBookmark,
    touchLastUsed,
  };
}
