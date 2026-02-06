import type { SavedPrompt } from '../../types/prompt';

interface PromptCardProps {
  prompt: SavedPrompt;
  onToggleBookmark: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onUse: () => void;
}

export function PromptCard({ prompt, onToggleBookmark, onEdit, onDelete, onUse }: PromptCardProps) {
  return (
    <div className="group border border-border rounded px-3 py-2 hover:border-border-focus transition-colors">
      <div className="flex items-start gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-medium text-text-primary truncate">{prompt.name || 'Unnamed'}</span>
            {prompt.bookmarked && (
              <svg className="w-3 h-3 text-warning shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            )}
          </div>
          <p className="text-xs text-text-muted mt-0.5 line-clamp-2">{prompt.text || 'No text'}</p>
          {prompt.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1.5">
              {prompt.tags.map((tag) => (
                <span key={tag} className="text-[10px] px-1.5 py-0.5 rounded bg-surface-overlay text-text-muted">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="flex items-center gap-1 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={onUse}
          className="text-[10px] px-2 py-0.5 rounded bg-accent text-white hover:bg-accent-hover transition-colors"
        >
          Use
        </button>
        <button
          onClick={onEdit}
          className="text-[10px] px-2 py-0.5 rounded bg-surface-overlay text-text-secondary hover:text-text-primary transition-colors"
        >
          Edit
        </button>
        <button
          onClick={onToggleBookmark}
          className="text-[10px] px-2 py-0.5 rounded bg-surface-overlay text-text-secondary hover:text-warning transition-colors"
        >
          {prompt.bookmarked ? 'Unbookmark' : 'Bookmark'}
        </button>
        <button
          onClick={onDelete}
          className="text-[10px] px-2 py-0.5 rounded bg-surface-overlay text-text-secondary hover:text-danger transition-colors"
        >
          Delete
        </button>
      </div>
    </div>
  );
}
