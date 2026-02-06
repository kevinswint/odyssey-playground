import type { ScriptStep } from '../../types/script';
import type { SavedPrompt } from '../../types/prompt';
import { PromptInput } from './PromptInput';
import { ImageUpload } from './ImageUpload';

interface StepCardProps {
  step: ScriptStep;
  prompts: SavedPrompt[];
  onUpdate: (updates: Partial<ScriptStep>) => void;
  onRemove: () => void;
  onDuplicate: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  isFirst: boolean;
  isLast: boolean;
  canRemove: boolean;
}

const TYPE_BADGES: Record<string, { label: string; color: string }> = {
  start: { label: 'START', color: 'bg-success/20 text-success' },
  interact: { label: 'INTERACT', color: 'bg-accent/20 text-accent' },
  end: { label: 'END', color: 'bg-warning/20 text-warning' },
};

export function StepCard({
  step,
  prompts,
  onUpdate,
  onRemove,
  onDuplicate,
  onMoveUp,
  onMoveDown,
  isFirst,
  isLast,
  canRemove,
}: StepCardProps) {
  const badge = TYPE_BADGES[step.type];

  return (
    <div className="border border-border rounded p-3 bg-surface-raised hover:border-border-focus/50 transition-colors">
      <div className="flex items-center gap-2 mb-2">
        <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${badge.color}`}>
          {badge.label}
        </span>
        <span className="text-[10px] text-text-muted">Step {step.order + 1}</span>
        <div className="flex-1" />
        <div className="flex items-center gap-0.5">
          <button
            onClick={onMoveUp}
            disabled={isFirst}
            className="p-0.5 text-text-muted hover:text-text-secondary disabled:opacity-30 disabled:cursor-not-allowed"
            title="Move up"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path d="M5 15l7-7 7 7" />
            </svg>
          </button>
          <button
            onClick={onMoveDown}
            disabled={isLast}
            className="p-0.5 text-text-muted hover:text-text-secondary disabled:opacity-30 disabled:cursor-not-allowed"
            title="Move down"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          <button
            onClick={onDuplicate}
            className="p-0.5 text-text-muted hover:text-text-secondary"
            title="Duplicate"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <rect x="8" y="8" width="12" height="12" rx="2" />
              <path d="M16 8V6a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h2" />
            </svg>
          </button>
          {canRemove && (
            <button
              onClick={onRemove}
              className="p-0.5 text-text-muted hover:text-danger"
              title="Remove"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
      </div>

      <PromptInput
        value={step.promptText}
        onChange={(text) => onUpdate({ promptText: text })}
        promptRef={step.promptRef}
        onLinkPrompt={(id) => onUpdate({ promptRef: id })}
        onUnlinkPrompt={() => onUpdate({ promptRef: null })}
        prompts={prompts}
      />

      <div className="flex items-center gap-3 mt-2">
        <label className="flex items-center gap-1.5 text-[10px] text-text-muted">
          Duration
          <input
            type="number"
            min={1000}
            max={30000}
            step={1000}
            value={step.durationMs}
            onChange={(e) => onUpdate({ durationMs: Number(e.target.value) })}
            className="w-16 bg-surface border border-border rounded px-1.5 py-0.5 text-[10px] text-text-primary focus:border-border-focus focus:outline-none"
          />
          ms
        </label>
      </div>

      {step.type === 'start' && (
        <ImageUpload
          file={step.referenceImage}
          onChange={(file) => onUpdate({ referenceImage: file })}
        />
      )}
    </div>
  );
}
