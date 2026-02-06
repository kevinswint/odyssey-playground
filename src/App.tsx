import { useState, useCallback, useEffect } from 'react';
import { useOdyssey } from '@odysseyml/odyssey/react';
import type { ActiveTab } from './types/app';
import type { SavedPrompt } from './types/prompt';
import type { Script, ScriptEntry } from './types/script';

import { usePromptLibrary } from './hooks/usePromptLibrary';
import { useScript } from './hooks/useScript';
import { usePreview } from './hooks/usePreview';
import { useSimulation } from './hooks/useSimulation';
import { useABTest } from './hooks/useABTest';
import { useHistory } from './hooks/useHistory';
import { useAutoSave } from './hooks/useAutoSave';

import { saveScript, saveABTest } from './lib/storage';
import { buildScriptEntries } from './lib/script-builder';

import { AppShell } from './components/layout/AppShell';
import { TabBar } from './components/layout/TabBar';
import { StatusBar } from './components/layout/StatusBar';
import { PromptLibrary } from './components/sidebar/PromptLibrary';
import { EditorTab } from './components/editor/EditorTab';
import { ABTab } from './components/ab/ABTab';
import { HistoryTab } from './components/history/HistoryTab';

const apiKey = import.meta.env.VITE_ODYSSEY_API_KEY;

function App() {
  const odyssey = useOdyssey({ apiKey });
  const [activeTab, setActiveTab] = useState<ActiveTab>('editor');

  // Hooks
  const promptLib = usePromptLibrary();
  const scriptState = useScript();
  const abState = useABTest();
  const preview = usePreview(odyssey);
  const simulation = useSimulation(odyssey);
  const history = useHistory(odyssey);

  // Auto-save
  useAutoSave(scriptState.script, saveScript);
  useAutoSave(abState.abTest, saveABTest);

  // Busy state — mutex between preview and simulate
  const isBusy = preview.previewState !== 'idle' || simulation.simState !== 'idle';

  // beforeunload for active sessions
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (isBusy) {
        e.preventDefault();
      }
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [isBusy]);

  // --- Editor actions ---
  const handlePreviewStep = useCallback(() => {
    const sorted = [...scriptState.script.steps].sort((a, b) => a.order - b.order);
    const firstStep = sorted[0];
    if (!firstStep) return;

    const prompt = firstStep.promptRef
      ? promptLib.prompts.find((p) => p.id === firstStep.promptRef)?.text ?? firstStep.promptText
      : firstStep.promptText;

    if (firstStep.promptRef) promptLib.touchLastUsed(firstStep.promptRef);

    preview.startPreview(
      prompt,
      scriptState.script.portrait,
      firstStep.referenceImage ?? undefined,
      firstStep.id
    );
  }, [scriptState.script, promptLib, preview]);

  const handleRunScript = useCallback(() => {
    const entries = buildScriptEntries(scriptState.script, promptLib.prompts);
    simulation.startRender(entries, scriptState.script.portrait);
  }, [scriptState.script, promptLib.prompts, simulation]);

  const handleImport = useCallback(
    (imported: Script) => {
      scriptState.setScript(imported);
    },
    [scriptState]
  );

  // --- Sidebar: use prompt ---
  const handleUsePrompt = useCallback(
    (prompt: SavedPrompt) => {
      if (activeTab === 'editor') {
        const sorted = [...scriptState.script.steps].sort((a, b) => a.order - b.order);
        const firstStep = sorted[0];
        if (firstStep) {
          scriptState.updateStep(firstStep.id, { promptRef: prompt.id });
          promptLib.touchLastUsed(prompt.id);
        }
      }
    },
    [activeTab, scriptState, promptLib]
  );

  // --- A/B actions ---
  const handleStartBatchRender = useCallback(
    (scripts: ScriptEntry[][], portrait: boolean) => {
      simulation.startBatchRender(scripts, portrait);
    },
    [simulation]
  );

  // --- History: re-run (placeholder — just switches to editor tab) ---
  const handleRerun = useCallback(
    (_jobId: string) => {
      setActiveTab('editor');
    },
    []
  );

  return (
    <AppShell
      sidebar={
        <PromptLibrary
          prompts={promptLib.prompts}
          filteredPrompts={promptLib.filteredPrompts}
          searchQuery={promptLib.searchQuery}
          onSearchChange={promptLib.setSearchQuery}
          filterBookmarked={promptLib.filterBookmarked}
          onFilterBookmarkedChange={promptLib.setFilterBookmarked}
          onAdd={promptLib.addPrompt}
          onUpdate={promptLib.updatePrompt}
          onDelete={promptLib.deletePrompt}
          onToggleBookmark={promptLib.toggleBookmark}
          onUsePrompt={handleUsePrompt}
        />
      }
      topBar={<TabBar activeTab={activeTab} onTabChange={setActiveTab} />}
      statusBar={
        <StatusBar
          connectionStatus={odyssey?.status ?? 'disconnected'}
          error={odyssey?.error ?? null}
        />
      }
    >
      {activeTab === 'editor' && (
        <EditorTab
          script={scriptState.script}
          prompts={promptLib.prompts}
          odyssey={odyssey}
          previewState={preview.previewState}
          simState={simulation.simState}
          renderJob={simulation.renderJob}
          inactivityWarning={preview.inactivityWarning}
          isBusy={isBusy}
          onSetName={scriptState.setName}
          onSetPortrait={scriptState.setPortrait}
          onAddStep={scriptState.addStep}
          onRemoveStep={scriptState.removeStep}
          onUpdateStep={scriptState.updateStep}
          onReorderSteps={scriptState.reorderSteps}
          onDuplicateStep={scriptState.duplicateStep}
          onPreviewStep={handlePreviewStep}
          onRunScript={handleRunScript}
          onImport={handleImport}
          onInteract={preview.sendInteract}
          onStopPreview={preview.stopPreview}
          onCancelRender={simulation.cancelRender}
          onResetRender={simulation.resetRender}
        />
      )}
      {activeTab === 'ab-compare' && (
        <ABTab
          abTest={abState.abTest}
          prompts={promptLib.prompts}
          simState={simulation.simState}
          renderJob={simulation.renderJob}
          isBusy={isBusy}
          onSetName={abState.setName}
          onSetPortrait={abState.setPortrait}
          onAddVariant={abState.addVariant}
          onRemoveVariant={abState.removeVariant}
          onUpdateVariantStep={abState.updateVariantStep}
          onAddVariantStep={abState.addVariantStep}
          onRemoveVariantStep={abState.removeVariantStep}
          onSetWinner={abState.setWinner}
          onResetTest={abState.resetTest}
          onStartBatchRender={handleStartBatchRender}
          onCancelRender={simulation.cancelRender}
          onResetRender={simulation.resetRender}
        />
      )}
      {activeTab === 'history' && (
        <HistoryTab
          simulations={history.simulations}
          recordings={history.recordings}
          loading={history.loading}
          hasMoreSims={history.hasMoreSims}
          hasMoreRecs={history.hasMoreRecs}
          onFetchSimulations={history.fetchSimulations}
          onFetchRecordings={history.fetchRecordings}
          onRefreshRecording={history.refreshRecording}
          onRerun={handleRerun}
        />
      )}
    </AppShell>
  );
}

export default App;
