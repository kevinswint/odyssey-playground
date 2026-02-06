import { useRef } from 'react';
import type { Script } from '../../types/script';
import { exportScript, importScript } from '../../lib/json-export';

interface ScriptActionsProps {
  script: Script;
  isBusy: boolean;
  hasEmptyPrompts: boolean;
  onPreviewStep: () => void;
  onRunScript: () => void;
  onImport: (script: Script) => void;
}

export function ScriptActions({
  script,
  isBusy,
  hasEmptyPrompts,
  onPreviewStep,
  onRunScript,
  onImport,
}: ScriptActionsProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const json = exportScript(script);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${script.name.replace(/\s+/g, '-').toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = importScript(reader.result as string);
      if ('error' in result) {
        alert(result.error);
      } else {
        onImport(result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="flex flex-wrap gap-2">
      <button
        onClick={onPreviewStep}
        disabled={isBusy || hasEmptyPrompts}
        className="text-xs px-3 py-1.5 rounded bg-accent text-white hover:bg-accent-hover disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        Preview Step
      </button>
      <button
        onClick={onRunScript}
        disabled={isBusy || hasEmptyPrompts}
        className="text-xs px-3 py-1.5 rounded bg-success/90 text-white hover:bg-success disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        Run Script
      </button>
      <button
        onClick={handleExport}
        className="text-xs px-3 py-1.5 rounded bg-surface-overlay text-text-secondary border border-border hover:text-text-primary transition-colors"
      >
        Export JSON
      </button>
      <button
        onClick={() => fileInputRef.current?.click()}
        className="text-xs px-3 py-1.5 rounded bg-surface-overlay text-text-secondary border border-border hover:text-text-primary transition-colors"
      >
        Import JSON
      </button>
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        className="hidden"
        onChange={handleImportFile}
      />
    </div>
  );
}
