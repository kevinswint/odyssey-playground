interface VideoPlayerProps {
  url: string;
  thumbnailUrl?: string | null;
  className?: string;
}

export function VideoPlayer({ url, thumbnailUrl, className = '' }: VideoPlayerProps) {
  return (
    <video
      src={url}
      poster={thumbnailUrl ?? undefined}
      controls
      playsInline
      className={`w-full rounded bg-black ${className}`}
    />
  );
}
