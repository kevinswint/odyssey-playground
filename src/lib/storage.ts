import type { SavedPrompt } from '../types/prompt';
import type { Script } from '../types/script';
import type { ABTest } from '../types/ab-test';

const KEYS = {
  prompts: 'playground-prompts',
  script: 'playground-script',
  abTest: 'playground-ab-test',
} as const;

function safeGet<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function safeSet(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // localStorage full or unavailable
  }
}

// Prompts
export function loadPrompts(): SavedPrompt[] {
  return safeGet<SavedPrompt[]>(KEYS.prompts) ?? [];
}

export function savePrompts(prompts: SavedPrompt[]): void {
  safeSet(KEYS.prompts, prompts);
}

// Script — strip non-serializable fields
export function loadScript(): Script | null {
  return safeGet<Script>(KEYS.script);
}

export function saveScript(script: Script): void {
  const serializable = {
    ...script,
    steps: script.steps.map((s) => ({ ...s, referenceImage: null })),
  };
  safeSet(KEYS.script, serializable);
}

// A/B Test — strip non-serializable fields
export function loadABTest(): ABTest | null {
  return safeGet<ABTest>(KEYS.abTest);
}

export function saveABTest(abTest: ABTest): void {
  const serializable = {
    ...abTest,
    variants: abTest.variants.map((v) => ({
      ...v,
      script: {
        ...v.script,
        steps: v.script.steps.map((s) => ({ ...s, referenceImage: null })),
      },
    })),
    renderJob: null,
  };
  safeSet(KEYS.abTest, serializable);
}
