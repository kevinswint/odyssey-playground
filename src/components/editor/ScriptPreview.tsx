import type { Script } from '../../types/script';
import type { SavedPrompt } from '../../types/prompt';
import { buildScriptEntries } from '../../lib/script-builder';

interface ScriptPreviewProps {
  script: Script;
  prompts: SavedPrompt[];
}

export function ScriptPreview({ script, prompts }: ScriptPreviewProps) {
  const entries = buildScriptEntries(script, prompts);
  const json = JSON.stringify(entries, null, 2);

  const handleCopy = () => {
    navigator.clipboard.writeText(json);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-3 py-2 border-b border-border">
        <span className="text-xs font-semibold text-text-muted uppercase tracking-wider">Script JSON</span>
        <button
          onClick={handleCopy}
          className="text-[10px] px-2 py-0.5 rounded bg-surface-overlay text-text-muted hover:text-text-secondary transition-colors"
        >
          Copy
        </button>
      </div>
      <pre className="flex-1 overflow-auto p-3 text-[11px] text-text-secondary font-mono leading-relaxed">
        {json}
      </pre>
    </div>
  );
}
