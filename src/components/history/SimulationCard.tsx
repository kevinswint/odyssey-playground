interface SimulationCardProps {
  jobId: string;
  status: string;
  errorMessage: string | null;
  createdAt: string;
  onRerun: () => void;
}

const STATUS_STYLES: Record<string, string> = {
  pending: 'text-text-muted',
  dispatched: 'text-warning',
  processing: 'text-warning',
  completed: 'text-success',
  failed: 'text-danger',
  cancelled: 'text-text-muted',
};

export function SimulationCard({ jobId, status, errorMessage, createdAt, onRerun }: SimulationCardProps) {
  const formattedDate = new Date(createdAt).toLocaleString();

  return (
    <div className="border border-border rounded p-3 bg-surface-raised">
      <div className="flex items-center gap-2">
        <span className="text-xs font-mono text-text-muted truncate">{jobId.slice(0, 16)}...</span>
        <span className={`text-xs font-medium capitalize ${STATUS_STYLES[status] ?? 'text-text-muted'}`}>
          {status}
        </span>
        <div className="flex-1" />
        <span className="text-[10px] text-text-muted">{formattedDate}</span>
        <button
          onClick={onRerun}
          className="text-[10px] px-2 py-0.5 rounded bg-surface-overlay text-text-muted hover:text-accent transition-colors"
        >
          Re-run
        </button>
      </div>
      {errorMessage && (
        <div className="text-xs text-danger mt-1.5">{errorMessage}</div>
      )}
    </div>
  );
}
