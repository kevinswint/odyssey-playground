import { VideoPlayer } from '../player/VideoPlayer';

interface VideoCellProps {
  label: string;
  videoUrl: string | null;
  thumbnailUrl: string | null;
  isWinner: boolean;
  onMarkWinner: () => void;
}

export function VideoCell({ label, videoUrl, thumbnailUrl, isWinner, onMarkWinner }: VideoCellProps) {
  return (
    <div className={`border rounded p-2 ${isWinner ? 'border-success bg-success/5' : 'border-border'}`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-semibold text-text-primary">Variant {label}</span>
        <button
          onClick={onMarkWinner}
          className={`text-[10px] px-2 py-0.5 rounded transition-colors ${
            isWinner
              ? 'bg-success text-white'
              : 'bg-surface-overlay text-text-muted hover:text-success'
          }`}
        >
          {isWinner ? 'Winner' : 'Mark Winner'}
        </button>
      </div>
      {videoUrl ? (
        <VideoPlayer url={videoUrl} thumbnailUrl={thumbnailUrl} />
      ) : (
        <div className="aspect-video bg-surface-overlay rounded flex items-center justify-center">
          <span className="text-xs text-text-muted animate-pulse">Rendering...</span>
        </div>
      )}
    </div>
  );
}
