import { useReducer, useCallback } from 'react';
import type { Script, ScriptStep, StepType } from '../types/script';
import { createDefaultScript, createDefaultStep, generateId } from '../constants/defaults';
import { loadScript } from '../lib/storage';

type ScriptAction =
  | { type: 'SET_SCRIPT'; script: Script }
  | { type: 'SET_NAME'; name: string }
  | { type: 'SET_PORTRAIT'; portrait: boolean }
  | { type: 'ADD_STEP' }
  | { type: 'REMOVE_STEP'; stepId: string }
  | { type: 'UPDATE_STEP'; stepId: string; updates: Partial<ScriptStep> }
  | { type: 'REORDER_STEPS'; fromIndex: number; toIndex: number }
  | { type: 'DUPLICATE_STEP'; stepId: string };

function assignStepTypes(steps: ScriptStep[]): ScriptStep[] {
  return steps.map((step, i) => {
    let stepType: StepType;
    if (i === 0) stepType = 'start';
    else if (i === steps.length - 1 && steps.length > 1) stepType = 'end';
    else stepType = 'interact';
    return { ...step, order: i, type: stepType };
  });
}

function scriptReducer(state: Script, action: ScriptAction): Script {
  const now = Date.now();

  switch (action.type) {
    case 'SET_SCRIPT':
      return action.script;

    case 'SET_NAME':
      return { ...state, name: action.name, updatedAt: now };

    case 'SET_PORTRAIT':
      return { ...state, portrait: action.portrait, updatedAt: now };

    case 'ADD_STEP': {
      const newStep = createDefaultStep(state.steps.length);
      const steps = assignStepTypes([...state.steps, newStep]);
      return { ...state, steps, updatedAt: now };
    }

    case 'REMOVE_STEP': {
      if (state.steps.length <= 1) return state;
      const filtered = state.steps.filter((s) => s.id !== action.stepId);
      const steps = assignStepTypes(filtered);
      return { ...state, steps, updatedAt: now };
    }

    case 'UPDATE_STEP': {
      const steps = state.steps.map((s) =>
        s.id === action.stepId ? { ...s, ...action.updates } : s
      );
      return { ...state, steps, updatedAt: now };
    }

    case 'REORDER_STEPS': {
      const arr = [...state.steps];
      const [moved] = arr.splice(action.fromIndex, 1);
      arr.splice(action.toIndex, 0, moved);
      const steps = assignStepTypes(arr);
      return { ...state, steps, updatedAt: now };
    }

    case 'DUPLICATE_STEP': {
      const idx = state.steps.findIndex((s) => s.id === action.stepId);
      if (idx === -1) return state;
      const original = state.steps[idx];
      const clone: ScriptStep = {
        ...original,
        id: generateId(),
        referenceImage: null,
      };
      const arr = [...state.steps];
      arr.splice(idx + 1, 0, clone);
      const steps = assignStepTypes(arr);
      return { ...state, steps, updatedAt: now };
    }

    default:
      return state;
  }
}

function getInitialScript(): Script {
  return loadScript() ?? createDefaultScript();
}

export function useScript() {
  const [script, dispatch] = useReducer(scriptReducer, null, getInitialScript);

  const setScript = useCallback((s: Script) => dispatch({ type: 'SET_SCRIPT', script: s }), []);
  const setName = useCallback((name: string) => dispatch({ type: 'SET_NAME', name }), []);
  const setPortrait = useCallback((portrait: boolean) => dispatch({ type: 'SET_PORTRAIT', portrait }), []);
  const addStep = useCallback(() => dispatch({ type: 'ADD_STEP' }), []);
  const removeStep = useCallback((stepId: string) => dispatch({ type: 'REMOVE_STEP', stepId }), []);
  const updateStep = useCallback(
    (stepId: string, updates: Partial<ScriptStep>) => dispatch({ type: 'UPDATE_STEP', stepId, updates }),
    []
  );
  const reorderSteps = useCallback(
    (fromIndex: number, toIndex: number) => dispatch({ type: 'REORDER_STEPS', fromIndex, toIndex }),
    []
  );
  const duplicateStep = useCallback(
    (stepId: string) => dispatch({ type: 'DUPLICATE_STEP', stepId }),
    []
  );

  return {
    script,
    setScript,
    setName,
    setPortrait,
    addStep,
    removeStep,
    updateStep,
    reorderSteps,
    duplicateStep,
  };
}
