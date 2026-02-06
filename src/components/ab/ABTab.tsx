import { useState } from 'react';
import type { ABTest } from '../../types/ab-test';
import type { ScriptStep } from '../../types/script';
import type { SavedPrompt } from '../../types/prompt';
import type { SimulationState } from '../../hooks/useSimulation';
import type { RenderJob, ScriptEntry } from '../../types/script';
import { VariantEditor } from './VariantEditor';
import { ABActions } from './ABActions';
import { ABResults } from './ABResults';
import { buildScriptEntries } from '../../lib/script-builder';

interface ABTabProps {
  abTest: ABTest;
  prompts: SavedPrompt[];
  simState: SimulationState;
  renderJob: RenderJob | null;
  isBusy: boolean;
  onSetName: (name: string) => void;
  onSetPortrait: (portrait: boolean) => void;
  onAddVariant: () => void;
  onRemoveVariant: (variantId: string) => void;
  onUpdateVariantStep: (variantId: string, stepId: string, updates: Partial<ScriptStep>) => void;
  onAddVariantStep: (variantId: string) => void;
  onRemoveVariantStep: (variantId: string, stepId: string) => void;
  onSetWinner: (variantId: string | null) => void;
  onResetTest: () => void;
  onStartBatchRender: (scripts: ScriptEntry[][], portrait: boolean) => void;
  onCancelRender: () => void;
  onResetRender: () => void;
}

export function ABTab({
  abTest,
  prompts,
  simState,
  renderJob,
  isBusy,
  onSetName,
  onSetPortrait,
  onAddVariant,
  onRemoveVariant,
  onUpdateVariantStep,
  onAddVariantStep,
  onRemoveVariantStep,
  onSetWinner,
  onResetTest,
  onStartBatchRender,
  onCancelRender,
  onResetRender,
}: ABTabProps) {
  const [variantIndexMap] = useState<Map<string, number>>(new Map());

  const hasEmptyPrompts = abTest.variants.some((v) =>
    v.script.steps.some((s) => !s.promptText.trim() && !s.promptRef)
  );

  const isRunning = simState === 'submitting' || simState === 'polling';
  const hasResults = simState === 'completed' || simState === 'failed';

  const handleRunTest = () => {
    const scripts: ScriptEntry[][] = [];
    variantIndexMap.clear();

    abTest.variants.forEach((variant, index) => {
      scripts.push(buildScriptEntries(variant.script, prompts));
      variantIndexMap.set(variant.id, index);
    });

    onStartBatchRender(scripts, abTest.portrait);
  };

  const handleReset = () => {
    onResetRender();
    onResetTest();
    variantIndexMap.clear();
  };

  return (
    <div className="p-4 space-y-4 overflow-y-auto h-full">
      <div className="flex items-center gap-3">
        <input
          type="text"
          value={abTest.name}
          onChange={(e) => onSetName(e.target.value)}
          className="flex-1 bg-transparent text-sm font-medium text-text-primary border-b border-transparent hover:border-border focus:border-border-focus focus:outline-none py-0.5"
        />
        <label className="flex items-center gap-1.5 text-xs text-text-muted">
          <input
            type="checkbox"
            checked={abTest.portrait}
            onChange={(e) => onSetPortrait(e.target.checked)}
          />
          Portrait
        </label>
      </div>

      <ABActions
        isBusy={isBusy}
        hasEmptyPrompts={hasEmptyPrompts}
        isRunning={isRunning}
        hasResults={hasResults}
        variantCount={abTest.variants.length}
        canAddVariant={abTest.variants.length < 4}
        onRunTest={handleRunTest}
        onCancel={onCancelRender}
        onReset={handleReset}
        onAddVariant={onAddVariant}
      />

      {hasResults && renderJob && (
        <ABResults
          variants={abTest.variants}
          streams={renderJob.streams}
          variantIndexMap={variantIndexMap}
          winnerId={abTest.winnerId}
          onSetWinner={onSetWinner}
        />
      )}

      {renderJob?.error && (
        <div className="text-xs text-danger bg-danger/10 rounded p-2">{renderJob.error}</div>
      )}

      {isRunning && (
        <div className="text-xs text-warning text-center py-4 animate-pulse">
          Running A/B test... {renderJob?.status ?? simState}
        </div>
      )}

      {!hasResults && !isRunning && (
        <div className={`grid gap-3 ${abTest.variants.length <= 2 ? 'grid-cols-2' : 'grid-cols-2'}`}>
          {abTest.variants.map((variant) => (
            <VariantEditor
              key={variant.id}
              variant={variant}
              prompts={prompts}
              canRemove={abTest.variants.length > 2}
              onUpdateStep={(stepId, updates) => onUpdateVariantStep(variant.id, stepId, updates)}
              onAddStep={() => onAddVariantStep(variant.id)}
              onRemoveStep={(stepId) => onRemoveVariantStep(variant.id, stepId)}
              onRemoveVariant={() => onRemoveVariant(variant.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
