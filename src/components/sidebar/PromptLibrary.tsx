import { useState } from 'react';
import type { SavedPrompt } from '../../types/prompt';
import { PromptCard } from './PromptCard';
import { PromptForm } from './PromptForm';

interface PromptLibraryProps {
  prompts: SavedPrompt[];
  filteredPrompts: SavedPrompt[];
  searchQuery: string;
  onSearchChange: (query: string) => void;
  filterBookmarked: boolean;
  onFilterBookmarkedChange: (val: boolean) => void;
  onAdd: (name: string, text: string, tags: string[]) => void;
  onUpdate: (id: string, updates: Partial<SavedPrompt>) => void;
  onDelete: (id: string) => void;
  onToggleBookmark: (id: string) => void;
  onUsePrompt: (prompt: SavedPrompt) => void;
}

export function PromptLibrary({
  filteredPrompts,
  searchQuery,
  onSearchChange,
  filterBookmarked,
  onFilterBookmarkedChange,
  onAdd,
  onUpdate,
  onDelete,
  onToggleBookmark,
  onUsePrompt,
}: PromptLibraryProps) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleAdd = (name: string, text: string, tags: string[]) => {
    onAdd(name, text, tags);
    setShowForm(false);
  };

  const handleUpdate = (id: string, name: string, text: string, tags: string[]) => {
    onUpdate(id, { name, text, tags });
    setEditingId(null);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-3 border-b border-border">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-text-muted">Prompt Library</h2>
          <button
            onClick={() => setShowForm(true)}
            className="text-xs px-2 py-0.5 rounded bg-accent text-white hover:bg-accent-hover transition-colors"
          >
            + New
          </button>
        </div>
        <input
          type="text"
          placeholder="Search prompts..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full bg-surface border border-border rounded px-2 py-1.5 text-xs text-text-primary placeholder:text-text-muted focus:border-border-focus focus:outline-none mb-2"
        />
        <label className="flex items-center gap-1.5 text-xs text-text-muted cursor-pointer">
          <input
            type="checkbox"
            checked={filterBookmarked}
            onChange={(e) => onFilterBookmarkedChange(e.target.checked)}
            className="rounded border-border"
          />
          Bookmarked only
        </label>
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {showForm && (
          <PromptForm
            onSave={handleAdd}
            onCancel={() => setShowForm(false)}
            submitLabel="Create"
          />
        )}
        {filteredPrompts.length === 0 && !showForm && (
          <div className="text-xs text-text-muted text-center py-8">
            {searchQuery ? 'No prompts match your search' : 'No prompts yet. Click "+ New" to create one.'}
          </div>
        )}
        {filteredPrompts.map((prompt) =>
          editingId === prompt.id ? (
            <PromptForm
              key={prompt.id}
              initialName={prompt.name}
              initialText={prompt.text}
              initialTags={prompt.tags}
              onSave={(name, text, tags) => handleUpdate(prompt.id, name, text, tags)}
              onCancel={() => setEditingId(null)}
              submitLabel="Update"
            />
          ) : (
            <PromptCard
              key={prompt.id}
              prompt={prompt}
              onToggleBookmark={() => onToggleBookmark(prompt.id)}
              onEdit={() => setEditingId(prompt.id)}
              onDelete={() => onDelete(prompt.id)}
              onUse={() => onUsePrompt(prompt)}
            />
          )
        )}
      </div>
    </div>
  );
}
