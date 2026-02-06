import { useState } from 'react';

interface PromptFormProps {
  initialName?: string;
  initialText?: string;
  initialTags?: string[];
  onSave: (name: string, text: string, tags: string[]) => void;
  onCancel: () => void;
  submitLabel?: string;
}

export function PromptForm({
  initialName = '',
  initialText = '',
  initialTags = [],
  onSave,
  onCancel,
  submitLabel = 'Save',
}: PromptFormProps) {
  const [name, setName] = useState(initialName);
  const [text, setText] = useState(initialText);
  const [tagInput, setTagInput] = useState(initialTags.join(', '));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !text.trim()) return;
    const tags = tagInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    onSave(name.trim(), text.trim(), tags);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2 p-3 border border-border-focus rounded bg-surface-overlay">
      <input
        type="text"
        placeholder="Prompt name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="w-full bg-surface border border-border rounded px-2 py-1.5 text-xs text-text-primary placeholder:text-text-muted focus:border-border-focus focus:outline-none"
        autoFocus
      />
      <textarea
        placeholder="Prompt text..."
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={3}
        className="w-full bg-surface border border-border rounded px-2 py-1.5 text-xs text-text-primary placeholder:text-text-muted focus:border-border-focus focus:outline-none resize-none"
      />
      <input
        type="text"
        placeholder="Tags (comma separated)"
        value={tagInput}
        onChange={(e) => setTagInput(e.target.value)}
        className="w-full bg-surface border border-border rounded px-2 py-1.5 text-xs text-text-muted placeholder:text-text-muted focus:border-border-focus focus:outline-none"
      />
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={!name.trim() || !text.trim()}
          className="flex-1 text-xs py-1 rounded bg-accent text-white hover:bg-accent-hover disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          {submitLabel}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 text-xs py-1 rounded bg-surface-overlay text-text-muted border border-border hover:text-text-secondary transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
