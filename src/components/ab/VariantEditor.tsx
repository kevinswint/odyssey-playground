import type { ABVariant } from '../../types/ab-test';
import type { ScriptStep } from '../../types/script';
import type { SavedPrompt } from '../../types/prompt';
import { PromptInput } from '../editor/PromptInput';

interface VariantEditorProps {
  variant: ABVariant;
  prompts: SavedPrompt[];
  canRemove: boolean;
  onUpdateStep: (stepId: string, updates: Partial<ScriptStep>) => void;
  onAddStep: () => void;
  onRemoveStep: (stepId: string) => void;
  onRemoveVariant: () => void;
}

const TYPE_BADGES: Record<string, { label: string; color: string }> = {
  start: { label: 'START', color: 'bg-success/20 text-success' },
  interact: { label: 'INTERACT', color: 'bg-accent/20 text-accent' },
  end: { label: 'END', color: 'bg-warning/20 text-warning' },
};

export function VariantEditor({
  variant,
  prompts,
  canRemove,
  onUpdateStep,
  onAddStep,
  onRemoveStep,
  onRemoveVariant,
}: VariantEditorProps) {
  const sortedSteps = [...variant.script.steps].sort((a, b) => a.order - b.order);

  return (
    <div className="border border-border rounded p-3 bg-surface-raised">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-semibold text-accent">Variant {variant.label}</span>
        {canRemove && (
          <button
            onClick={onRemoveVariant}
            className="text-[10px] text-text-muted hover:text-danger transition-colors"
          >
            Remove
          </button>
        )}
      </div>

      <div className="space-y-2">
        {sortedSteps.map((step) => {
          const badge = TYPE_BADGES[step.type];
          return (
            <div key={step.id} className="bg-surface rounded p-2 border border-border/50">
              <div className="flex items-center gap-2 mb-1">
                <span className={`text-[9px] font-semibold px-1 py-0.5 rounded ${badge.color}`}>
                  {badge.label}
                </span>
                {sortedSteps.length > 1 && (
                  <button
                    onClick={() => onRemoveStep(step.id)}
                    className="ml-auto text-[10px] text-text-muted hover:text-danger"
                  >
                    Remove
                  </button>
                )}
              </div>
              <PromptInput
                value={step.promptText}
                onChange={(text) => onUpdateStep(step.id, { promptText: text })}
                promptRef={step.promptRef}
                onLinkPrompt={(id) => onUpdateStep(step.id, { promptRef: id })}
                onUnlinkPrompt={() => onUpdateStep(step.id, { promptRef: null })}
                prompts={prompts}
              />
              <label className="flex items-center gap-1.5 mt-1 text-[10px] text-text-muted">
                Duration
                <input
                  type="number"
                  min={1000}
                  max={30000}
                  step={1000}
                  value={step.durationMs}
                  onChange={(e) => onUpdateStep(step.id, { durationMs: Number(e.target.value) })}
                  className="w-14 bg-surface-overlay border border-border rounded px-1 py-0.5 text-[10px] text-text-primary focus:border-border-focus focus:outline-none"
                />
                ms
              </label>
            </div>
          );
        })}
        <button
          onClick={onAddStep}
          className="w-full border border-dashed border-border rounded py-1 text-[10px] text-text-muted hover:text-text-secondary hover:border-border-focus transition-colors"
        >
          + Step
        </button>
      </div>
    </div>
  );
}
