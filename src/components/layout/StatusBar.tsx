interface StatusBarProps {
  connectionStatus: string;
  error: string | null;
}

const STATUS_COLORS: Record<string, string> = {
  connected: 'bg-success',
  connecting: 'bg-warning',
  authenticating: 'bg-warning',
  reconnecting: 'bg-warning',
  disconnected: 'bg-text-muted',
  failed: 'bg-danger',
};

export function StatusBar({ connectionStatus, error }: StatusBarProps) {
  return (
    <div className="flex items-center gap-2 px-4 py-1.5 text-xs text-text-muted border-t border-border bg-surface">
      <div className="flex items-center gap-1.5">
        <span className={`w-1.5 h-1.5 rounded-full ${STATUS_COLORS[connectionStatus] ?? 'bg-text-muted'}`} />
        <span className="capitalize">{connectionStatus}</span>
      </div>
      {error && (
        <span className="text-danger ml-2 truncate">{error}</span>
      )}
      <div className="flex-1" />
      <span>Odyssey Playground+</span>
    </div>
  );
}
