import { useReducer, useCallback } from 'react';
import type { ABTest } from '../types/ab-test';
import type { Script, ScriptStep } from '../types/script';
import { createDefaultABTest, createDefaultVariant, createDefaultStep, nextVariantLabel } from '../constants/defaults';
import { loadABTest } from '../lib/storage';

type ABAction =
  | { type: 'SET_TEST'; test: ABTest }
  | { type: 'SET_NAME'; name: string }
  | { type: 'SET_PORTRAIT'; portrait: boolean }
  | { type: 'ADD_VARIANT' }
  | { type: 'REMOVE_VARIANT'; variantId: string }
  | { type: 'UPDATE_VARIANT_SCRIPT'; variantId: string; script: Script }
  | { type: 'UPDATE_VARIANT_STEP'; variantId: string; stepId: string; updates: Partial<ScriptStep> }
  | { type: 'ADD_VARIANT_STEP'; variantId: string }
  | { type: 'REMOVE_VARIANT_STEP'; variantId: string; stepId: string }
  | { type: 'SET_WINNER'; winnerId: string | null }
  | { type: 'RESET' };

const MAX_VARIANTS = 4;

function abReducer(state: ABTest, action: ABAction): ABTest {
  switch (action.type) {
    case 'SET_TEST':
      return action.test;

    case 'SET_NAME':
      return { ...state, name: action.name };

    case 'SET_PORTRAIT':
      return { ...state, portrait: action.portrait };

    case 'ADD_VARIANT': {
      if (state.variants.length >= MAX_VARIANTS) return state;
      const label = nextVariantLabel(state.variants);
      return { ...state, variants: [...state.variants, createDefaultVariant(label)] };
    }

    case 'REMOVE_VARIANT': {
      if (state.variants.length <= 2) return state;
      return {
        ...state,
        variants: state.variants.filter((v) => v.id !== action.variantId),
        winnerId: state.winnerId === action.variantId ? null : state.winnerId,
      };
    }

    case 'UPDATE_VARIANT_SCRIPT': {
      const variants = state.variants.map((v) =>
        v.id === action.variantId ? { ...v, script: action.script } : v
      );
      return { ...state, variants };
    }

    case 'UPDATE_VARIANT_STEP': {
      const variants = state.variants.map((v) => {
        if (v.id !== action.variantId) return v;
        const steps = v.script.steps.map((s) =>
          s.id === action.stepId ? { ...s, ...action.updates } : s
        );
        return { ...v, script: { ...v.script, steps, updatedAt: Date.now() } };
      });
      return { ...state, variants };
    }

    case 'ADD_VARIANT_STEP': {
      const variants = state.variants.map((v) => {
        if (v.id !== action.variantId) return v;
        const newStep = createDefaultStep(v.script.steps.length);
        const allSteps = [...v.script.steps, newStep];
        const steps: ScriptStep[] = allSteps.map((s, i) => ({
          ...s,
          order: i,
          type: (i === 0 ? 'start' : i === allSteps.length - 1 ? 'end' : 'interact') as ScriptStep['type'],
        }));
        return { ...v, script: { ...v.script, steps, updatedAt: Date.now() } };
      });
      return { ...state, variants };
    }

    case 'REMOVE_VARIANT_STEP': {
      const variants = state.variants.map((v) => {
        if (v.id !== action.variantId) return v;
        if (v.script.steps.length <= 1) return v;
        const filtered = v.script.steps.filter((s) => s.id !== action.stepId);
        const steps = filtered.map((s, i) => ({
          ...s,
          order: i,
          type: (i === 0 ? 'start' : i === filtered.length - 1 && filtered.length > 1 ? 'end' : 'interact') as ScriptStep['type'],
        }));
        return { ...v, script: { ...v.script, steps, updatedAt: Date.now() } };
      });
      return { ...state, variants };
    }

    case 'SET_WINNER':
      return { ...state, winnerId: action.winnerId };

    case 'RESET':
      return createDefaultABTest();

    default:
      return state;
  }
}

function getInitialABTest(): ABTest {
  return loadABTest() ?? createDefaultABTest();
}

export function useABTest() {
  const [abTest, dispatch] = useReducer(abReducer, null, getInitialABTest);

  const setTest = useCallback((test: ABTest) => dispatch({ type: 'SET_TEST', test }), []);
  const setName = useCallback((name: string) => dispatch({ type: 'SET_NAME', name }), []);
  const setPortrait = useCallback((portrait: boolean) => dispatch({ type: 'SET_PORTRAIT', portrait }), []);
  const addVariant = useCallback(() => dispatch({ type: 'ADD_VARIANT' }), []);
  const removeVariant = useCallback((variantId: string) => dispatch({ type: 'REMOVE_VARIANT', variantId }), []);
  const updateVariantScript = useCallback(
    (variantId: string, script: Script) => dispatch({ type: 'UPDATE_VARIANT_SCRIPT', variantId, script }),
    []
  );
  const updateVariantStep = useCallback(
    (variantId: string, stepId: string, updates: Partial<ScriptStep>) =>
      dispatch({ type: 'UPDATE_VARIANT_STEP', variantId, stepId, updates }),
    []
  );
  const addVariantStep = useCallback(
    (variantId: string) => dispatch({ type: 'ADD_VARIANT_STEP', variantId }),
    []
  );
  const removeVariantStep = useCallback(
    (variantId: string, stepId: string) => dispatch({ type: 'REMOVE_VARIANT_STEP', variantId, stepId }),
    []
  );
  const setWinner = useCallback((winnerId: string | null) => dispatch({ type: 'SET_WINNER', winnerId }), []);
  const resetTest = useCallback(() => dispatch({ type: 'RESET' }), []);

  return {
    abTest,
    setTest,
    setName,
    setPortrait,
    addVariant,
    removeVariant,
    updateVariantScript,
    updateVariantStep,
    addVariantStep,
    removeVariantStep,
    setWinner,
    resetTest,
  };
}
