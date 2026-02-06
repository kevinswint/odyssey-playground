import { VideoPlayer } from '../player/VideoPlayer';

interface RecordingCardProps {
  streamId: string;
  videoUrl: string | null;
  thumbnailUrl: string | null;
  durationSeconds: number | null;
  onRefresh: () => void;
}

export function RecordingCard({ streamId, videoUrl, thumbnailUrl, durationSeconds, onRefresh }: RecordingCardProps) {
  const formatDuration = (seconds: number | null) => {
    if (!seconds) return '--';
    const m = Math.floor(seconds / 60);
    const s = Math.round(seconds % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="border border-border rounded p-2 bg-surface-raised">
      {videoUrl ? (
        <VideoPlayer url={videoUrl} thumbnailUrl={thumbnailUrl} className="aspect-video mb-2" />
      ) : (
        <div className="aspect-video bg-surface-overlay rounded flex items-center justify-center mb-2">
          <span className="text-[10px] text-text-muted">URL expired</span>
        </div>
      )}
      <div className="flex items-center gap-2">
        <span className="text-[10px] font-mono text-text-muted truncate flex-1">{streamId.slice(0, 10)}...</span>
        <span className="text-[10px] text-text-muted">{formatDuration(durationSeconds)}</span>
        <button
          onClick={onRefresh}
          className="text-[10px] text-text-muted hover:text-accent transition-colors"
          title="Refresh URL"
        >
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
        {videoUrl && (
          <a
            href={videoUrl}
            download
            className="text-[10px] text-text-muted hover:text-accent transition-colors"
            title="Download"
          >
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" />
            </svg>
          </a>
        )}
      </div>
    </div>
  );
}
