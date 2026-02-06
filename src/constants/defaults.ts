import type { ScriptStep, Script } from '../types/script';
import type { ABTest, ABVariant } from '../types/ab-test';
import type { SavedPrompt } from '../types/prompt';

let counter = 0;
export function generateId(): string {
  return `${Date.now()}-${++counter}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createDefaultStep(order: number): ScriptStep {
  return {
    id: generateId(),
    order,
    type: order === 0 ? 'start' : 'interact',
    promptText: '',
    promptRef: null,
    durationMs: 5000,
    referenceImage: null,
  };
}

export function createDefaultScript(): Script {
  const now = Date.now();
  return {
    id: generateId(),
    name: 'Untitled Script',
    steps: [createDefaultStep(0)],
    portrait: false,
    createdAt: now,
    updatedAt: now,
  };
}

export function createDefaultVariant(label: string): ABVariant {
  return {
    id: generateId(),
    label,
    script: createDefaultScript(),
  };
}

export function createDefaultABTest(): ABTest {
  return {
    id: generateId(),
    name: 'Untitled A/B Test',
    variants: [
      createDefaultVariant('A'),
      createDefaultVariant('B'),
    ],
    portrait: false,
    renderJob: null,
    winnerId: null,
    createdAt: Date.now(),
  };
}

export function createDefaultPrompt(): SavedPrompt {
  return {
    id: generateId(),
    name: '',
    text: '',
    tags: [],
    bookmarked: false,
    createdAt: Date.now(),
    lastUsedAt: null,
  };
}

const VARIANT_LABELS = ['A', 'B', 'C', 'D'];
export function nextVariantLabel(existing: ABVariant[]): string {
  return VARIANT_LABELS[existing.length] ?? `V${existing.length + 1}`;
}
