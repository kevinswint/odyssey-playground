import { useState } from 'react';
import type { SavedPrompt } from '../../types/prompt';

interface PromptInputProps {
  value: string;
  onChange: (text: string) => void;
  promptRef: string | null;
  onLinkPrompt: (promptId: string) => void;
  onUnlinkPrompt: () => void;
  prompts: SavedPrompt[];
  placeholder?: string;
}

export function PromptInput({
  value,
  onChange,
  promptRef,
  onLinkPrompt,
  onUnlinkPrompt,
  prompts,
  placeholder = 'Describe the scene...',
}: PromptInputProps) {
  const [showPicker, setShowPicker] = useState(false);

  const linkedPrompt = promptRef ? prompts.find((p) => p.id === promptRef) : null;
  const isOrphaned = promptRef && !linkedPrompt;

  return (
    <div className="relative">
      {linkedPrompt && (
        <div className="flex items-center gap-1.5 mb-1 text-xs">
          <span className="text-accent">Linked:</span>
          <span className="text-text-secondary truncate">{linkedPrompt.name}</span>
          <button
            onClick={onUnlinkPrompt}
            className="text-text-muted hover:text-danger ml-auto"
          >
            Unlink
          </button>
        </div>
      )}
      {isOrphaned && (
        <div className="flex items-center gap-1.5 mb-1 text-xs text-warning">
          Linked prompt was deleted. Using inline text.
          <button onClick={onUnlinkPrompt} className="text-text-muted hover:text-text-secondary">
            Dismiss
          </button>
        </div>
      )}
      <textarea
        value={linkedPrompt ? linkedPrompt.text : value}
        onChange={(e) => onChange(e.target.value)}
        readOnly={!!linkedPrompt}
        placeholder={placeholder}
        rows={2}
        className={`w-full bg-surface border border-border rounded px-2 py-1.5 text-xs text-text-primary placeholder:text-text-muted focus:border-border-focus focus:outline-none resize-none ${
          linkedPrompt ? 'opacity-70 cursor-not-allowed' : ''
        }`}
      />
      <div className="flex items-center gap-1 mt-1">
        <button
          onClick={() => setShowPicker(!showPicker)}
          className="text-[10px] text-text-muted hover:text-accent transition-colors"
        >
          {showPicker ? 'Close picker' : 'Use from Library'}
        </button>
      </div>
      {showPicker && (
        <div className="absolute z-10 top-full left-0 right-0 mt-1 bg-surface-overlay border border-border rounded shadow-lg max-h-40 overflow-y-auto">
          {prompts.length === 0 ? (
            <div className="p-2 text-xs text-text-muted">No saved prompts</div>
          ) : (
            prompts.map((p) => (
              <button
                key={p.id}
                onClick={() => {
                  onLinkPrompt(p.id);
                  setShowPicker(false);
                }}
                className="w-full text-left px-3 py-1.5 text-xs hover:bg-surface-raised transition-colors"
              >
                <span className="text-text-primary">{p.name}</span>
                <span className="text-text-muted ml-2 truncate">{p.text.slice(0, 50)}</span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
