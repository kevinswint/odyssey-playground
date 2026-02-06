import type { OdysseyClient } from '@odysseyml/odyssey/react';
import type { Script, ScriptStep } from '../../types/script';
import type { SavedPrompt } from '../../types/prompt';
import type { PreviewState } from '../../hooks/usePreview';
import type { SimulationState } from '../../hooks/useSimulation';
import type { RenderJob } from '../../types/script';
import { StepList } from './StepList';
import { ScriptActions } from './ScriptActions';
import { ScriptPreview } from './ScriptPreview';
import { LivePreview } from '../player/LivePreview';
import { VideoPlayer } from '../player/VideoPlayer';

interface EditorTabProps {
  script: Script;
  prompts: SavedPrompt[];
  odyssey: OdysseyClient | null;
  previewState: PreviewState;
  simState: SimulationState;
  renderJob: RenderJob | null;
  inactivityWarning: boolean;
  isBusy: boolean;
  onSetName: (name: string) => void;
  onSetPortrait: (portrait: boolean) => void;
  onAddStep: () => void;
  onRemoveStep: (stepId: string) => void;
  onUpdateStep: (stepId: string, updates: Partial<ScriptStep>) => void;
  onReorderSteps: (fromIndex: number, toIndex: number) => void;
  onDuplicateStep: (stepId: string) => void;
  onPreviewStep: () => void;
  onRunScript: () => void;
  onImport: (script: Script) => void;
  onInteract: (prompt: string) => void;
  onStopPreview: () => void;
  onCancelRender: () => void;
  onResetRender: () => void;
}

export function EditorTab({
  script,
  prompts,
  odyssey,
  previewState,
  simState,
  renderJob,
  inactivityWarning,
  isBusy,
  onSetName,
  onSetPortrait,
  onAddStep,
  onRemoveStep,
  onUpdateStep,
  onReorderSteps,
  onDuplicateStep,
  onPreviewStep,
  onRunScript,
  onImport,
  onInteract,
  onStopPreview,
  onCancelRender,
  onResetRender,
}: EditorTabProps) {
  const hasEmptyPrompts = script.steps.some(
    (s) => !s.promptText.trim() && !s.promptRef
  );

  return (
    <div className="flex h-full">
      {/* Left: Steps */}
      <div className="w-1/2 border-r border-border overflow-y-auto p-4 space-y-4">
        <div className="flex items-center gap-3">
          <input
            type="text"
            value={script.name}
            onChange={(e) => onSetName(e.target.value)}
            className="flex-1 bg-transparent text-sm font-medium text-text-primary border-b border-transparent hover:border-border focus:border-border-focus focus:outline-none py-0.5"
          />
          <label className="flex items-center gap-1.5 text-xs text-text-muted">
            <input
              type="checkbox"
              checked={script.portrait}
              onChange={(e) => onSetPortrait(e.target.checked)}
            />
            Portrait
          </label>
        </div>

        <ScriptActions
          script={script}
          isBusy={isBusy}
          hasEmptyPrompts={hasEmptyPrompts}
          onPreviewStep={onPreviewStep}
          onRunScript={onRunScript}
          onImport={onImport}
        />

        <StepList
          script={script}
          prompts={prompts}
          onUpdateStep={onUpdateStep}
          onRemoveStep={onRemoveStep}
          onDuplicateStep={onDuplicateStep}
          onReorderSteps={onReorderSteps}
          onAddStep={onAddStep}
        />
      </div>

      {/* Right: Preview / Results / JSON */}
      <div className="w-1/2 flex flex-col overflow-y-auto">
        {previewState !== 'idle' ? (
          <div className="p-4">
            <LivePreview
              odyssey={odyssey}
              previewState={previewState}
              inactivityWarning={inactivityWarning}
              onInteract={onInteract}
              onStop={onStopPreview}
            />
          </div>
        ) : simState !== 'idle' ? (
          <div className="p-4 space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-xs text-text-muted">Simulation:</span>
              <span className={`text-xs font-medium ${
                simState === 'completed' ? 'text-success' :
                simState === 'failed' ? 'text-danger' :
                'text-warning'
              }`}>
                {renderJob?.status ?? simState}
              </span>
              {(simState === 'submitting' || simState === 'polling') && (
                <button
                  onClick={onCancelRender}
                  className="text-[10px] px-2 py-0.5 rounded bg-danger/80 text-white hover:bg-danger ml-auto"
                >
                  Cancel
                </button>
              )}
              {(simState === 'completed' || simState === 'failed') && (
                <button
                  onClick={onResetRender}
                  className="text-[10px] px-2 py-0.5 rounded bg-surface-overlay text-text-muted hover:text-text-secondary ml-auto"
                >
                  Reset
                </button>
              )}
            </div>
            {renderJob?.error && (
              <div className="text-xs text-danger bg-danger/10 rounded p-2">{renderJob.error}</div>
            )}
            {renderJob?.streams.map((stream) => (
              stream.videoUrl ? (
                <VideoPlayer key={stream.streamId} url={stream.videoUrl} thumbnailUrl={stream.thumbnailUrl} />
              ) : (
                <div key={stream.streamId} className="aspect-video bg-surface-overlay rounded flex items-center justify-center">
                  <span className="text-xs text-text-muted animate-pulse">Rendering...</span>
                </div>
              )
            ))}
          </div>
        ) : (
          <ScriptPreview script={script} prompts={prompts} />
        )}
      </div>
    </div>
  );
}
