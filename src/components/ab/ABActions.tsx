interface ABActionsProps {
  isBusy: boolean;
  hasEmptyPrompts: boolean;
  isRunning: boolean;
  hasResults: boolean;
  variantCount: number;
  canAddVariant: boolean;
  onRunTest: () => void;
  onCancel: () => void;
  onReset: () => void;
  onAddVariant: () => void;
}

export function ABActions({
  isBusy,
  hasEmptyPrompts,
  isRunning,
  hasResults,
  canAddVariant,
  onRunTest,
  onCancel,
  onReset,
  onAddVariant,
}: ABActionsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {!isRunning && !hasResults && (
        <>
          <button
            onClick={onRunTest}
            disabled={isBusy || hasEmptyPrompts}
            className="text-xs px-3 py-1.5 rounded bg-accent text-white hover:bg-accent-hover disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Run A/B Test
          </button>
          {canAddVariant && (
            <button
              onClick={onAddVariant}
              className="text-xs px-3 py-1.5 rounded bg-surface-overlay text-text-secondary border border-border hover:text-text-primary transition-colors"
            >
              + Add Variant
            </button>
          )}
        </>
      )}
      {isRunning && (
        <button
          onClick={onCancel}
          className="text-xs px-3 py-1.5 rounded bg-danger/80 text-white hover:bg-danger transition-colors"
        >
          Cancel Test
        </button>
      )}
      {hasResults && (
        <button
          onClick={onReset}
          className="text-xs px-3 py-1.5 rounded bg-surface-overlay text-text-muted border border-border hover:text-text-secondary transition-colors"
        >
          New Test
        </button>
      )}
    </div>
  );
}
