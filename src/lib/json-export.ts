import type { Script, ScriptStep } from '../types/script';
import { generateId } from '../constants/defaults';

interface ExportedScript {
  name: string;
  portrait: boolean;
  steps: Array<{
    promptText: string;
    durationMs: number;
  }>;
}

export function exportScript(script: Script): string {
  const exported: ExportedScript = {
    name: script.name,
    portrait: script.portrait,
    steps: script.steps
      .sort((a, b) => a.order - b.order)
      .map((s) => ({
        promptText: s.promptText,
        durationMs: s.durationMs,
      })),
  };
  return JSON.stringify(exported, null, 2);
}

function isExportedScript(data: unknown): data is ExportedScript {
  if (typeof data !== 'object' || data === null) return false;
  const obj = data as Record<string, unknown>;
  if (typeof obj.name !== 'string') return false;
  if (typeof obj.portrait !== 'boolean') return false;
  if (!Array.isArray(obj.steps)) return false;
  return obj.steps.every(
    (s: unknown) =>
      typeof s === 'object' &&
      s !== null &&
      typeof (s as Record<string, unknown>).promptText === 'string' &&
      typeof (s as Record<string, unknown>).durationMs === 'number'
  );
}

function assignStepType(index: number, total: number): ScriptStep['type'] {
  if (index === 0) return 'start';
  if (index === total - 1 && total > 1) return 'end';
  return 'interact';
}

export function importScript(json: string): Script | { error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    return { error: 'Invalid JSON format' };
  }

  if (!isExportedScript(parsed)) {
    return { error: 'Invalid script format. Expected { name, portrait, steps: [{ promptText, durationMs }] }' };
  }

  if (parsed.steps.length === 0) {
    return { error: 'Script must have at least one step' };
  }

  const now = Date.now();
  const steps: ScriptStep[] = parsed.steps.map((s, i) => ({
    id: generateId(),
    order: i,
    type: assignStepType(i, parsed.steps.length),
    promptText: s.promptText,
    promptRef: null,
    durationMs: s.durationMs,
    referenceImage: null,
  }));

  return {
    id: generateId(),
    name: parsed.name,
    steps,
    portrait: parsed.portrait,
    createdAt: now,
    updatedAt: now,
  };
}
