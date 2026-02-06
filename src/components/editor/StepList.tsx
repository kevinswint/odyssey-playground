import type { Script, ScriptStep } from '../../types/script';
import type { SavedPrompt } from '../../types/prompt';
import { StepCard } from './StepCard';

interface StepListProps {
  script: Script;
  prompts: SavedPrompt[];
  onUpdateStep: (stepId: string, updates: Partial<ScriptStep>) => void;
  onRemoveStep: (stepId: string) => void;
  onDuplicateStep: (stepId: string) => void;
  onReorderSteps: (fromIndex: number, toIndex: number) => void;
  onAddStep: () => void;
}

export function StepList({
  script,
  prompts,
  onUpdateStep,
  onRemoveStep,
  onDuplicateStep,
  onReorderSteps,
  onAddStep,
}: StepListProps) {
  const sortedSteps = [...script.steps].sort((a, b) => a.order - b.order);

  return (
    <div className="space-y-2">
      {sortedSteps.map((step, index) => (
        <StepCard
          key={step.id}
          step={step}
          prompts={prompts}
          onUpdate={(updates) => onUpdateStep(step.id, updates)}
          onRemove={() => onRemoveStep(step.id)}
          onDuplicate={() => onDuplicateStep(step.id)}
          onMoveUp={() => onReorderSteps(index, index - 1)}
          onMoveDown={() => onReorderSteps(index, index + 1)}
          isFirst={index === 0}
          isLast={index === sortedSteps.length - 1}
          canRemove={sortedSteps.length > 1}
        />
      ))}
      <button
        onClick={onAddStep}
        className="w-full border border-dashed border-border rounded py-2 text-xs text-text-muted hover:text-text-secondary hover:border-border-focus transition-colors"
      >
        + Add Step
      </button>
    </div>
  );
}
