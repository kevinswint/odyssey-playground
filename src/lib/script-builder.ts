import type { Script, ScriptStep, ScriptEntry } from '../types/script';
import type { SavedPrompt } from '../types/prompt';

function resolvePrompt(step: ScriptStep, prompts: SavedPrompt[]): string {
  if (step.promptRef) {
    const found = prompts.find((p) => p.id === step.promptRef);
    if (found) return found.text;
  }
  return step.promptText;
}

export function buildScriptEntries(script: Script, prompts: SavedPrompt[] = []): ScriptEntry[] {
  const sorted = [...script.steps].sort((a, b) => a.order - b.order);
  const entries: ScriptEntry[] = [];
  let cumulativeMs = 0;

  sorted.forEach((step, index) => {
    const prompt = resolvePrompt(step, prompts);

    if (index === 0) {
      const entry: ScriptEntry = {
        timestamp_ms: 0,
        start: { prompt },
      };
      if (step.referenceImage) {
        entry.start!.image = step.referenceImage;
      }
      entries.push(entry);
    } else if (index === sorted.length - 1) {
      // Last step: send interact then end
      entries.push({
        timestamp_ms: cumulativeMs,
        interact: { prompt },
      });
      cumulativeMs += step.durationMs;
      entries.push({
        timestamp_ms: cumulativeMs,
        end: {},
      });
    } else {
      entries.push({
        timestamp_ms: cumulativeMs,
        interact: { prompt },
      });
    }

    cumulativeMs += step.durationMs;
  });

  // If only one step, still add end
  if (sorted.length === 1) {
    entries.push({
      timestamp_ms: cumulativeMs,
      end: {},
    });
  }

  return entries;
}

export function buildMultiScriptEntries(
  scripts: Script[],
  prompts: SavedPrompt[] = []
): ScriptEntry[][] {
  return scripts.map((s) => buildScriptEntries(s, prompts));
}
