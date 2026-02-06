import { useRef, useEffect, useState } from 'react';
import type { OdysseyClient } from '@odysseyml/odyssey/react';
import type { PreviewState } from '../../hooks/usePreview';

interface LivePreviewProps {
  odyssey: OdysseyClient | null;
  previewState: PreviewState;
  inactivityWarning: boolean;
  onInteract: (prompt: string) => void;
  onStop: () => void;
}

export function LivePreview({ odyssey, previewState, inactivityWarning, onInteract, onStop }: LivePreviewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [interactPrompt, setInteractPrompt] = useState('');

  useEffect(() => {
    if (odyssey && videoRef.current && previewState === 'streaming') {
      odyssey.attachToVideo(videoRef.current);
    }
  }, [odyssey, previewState]);

  const handleInteract = (e: React.FormEvent) => {
    e.preventDefault();
    if (!interactPrompt.trim()) return;
    onInteract(interactPrompt.trim());
    setInteractPrompt('');
  };

  if (previewState === 'idle') return null;

  return (
    <div className="flex flex-col gap-2">
      <div className="relative bg-black rounded overflow-hidden aspect-video">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-contain"
        />
        {previewState === 'connecting' && (
          <div className="absolute inset-0 flex items-center justify-center bg-surface/80">
            <span className="text-xs text-text-muted animate-pulse">Connecting...</span>
          </div>
        )}
        {previewState === 'interacting' && (
          <div className="absolute top-2 right-2">
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-accent/80 text-white animate-pulse">Processing...</span>
          </div>
        )}
        {inactivityWarning && (
          <div className="absolute bottom-2 left-2 right-2">
            <div className="bg-warning/90 text-black text-[10px] px-2 py-1 rounded text-center">
              Stream will end soon due to inactivity
            </div>
          </div>
        )}
      </div>

      {previewState === 'streaming' && (
        <form onSubmit={handleInteract} className="flex gap-2">
          <input
            type="text"
            value={interactPrompt}
            onChange={(e) => setInteractPrompt(e.target.value)}
            placeholder="Send interaction prompt..."
            className="flex-1 bg-surface border border-border rounded px-2 py-1.5 text-xs text-text-primary placeholder:text-text-muted focus:border-border-focus focus:outline-none"
          />
          <button
            type="submit"
            disabled={!interactPrompt.trim()}
            className="text-xs px-3 py-1.5 rounded bg-accent text-white hover:bg-accent-hover disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Interact
          </button>
        </form>
      )}

      <button
        onClick={onStop}
        disabled={previewState === 'stopping'}
        className="text-xs px-3 py-1.5 rounded bg-danger/80 text-white hover:bg-danger disabled:opacity-40 transition-colors"
      >
        {previewState === 'stopping' ? 'Stopping...' : 'Stop Preview'}
      </button>
    </div>
  );
}
