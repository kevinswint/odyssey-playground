import { useState, useCallback, useRef, useEffect } from 'react';
import type { OdysseyClient } from '@odysseyml/odyssey/react';

export type PreviewState = 'idle' | 'connecting' | 'streaming' | 'interacting' | 'stopping';

const INACTIVITY_WARNING_MS = 30_000;
const INACTIVITY_TIMEOUT_MS = 40_000;

export function usePreview(odyssey: OdysseyClient | null) {
  const [previewState, setPreviewState] = useState<PreviewState>('idle');
  const [activeStepId, setActiveStepId] = useState<string | null>(null);
  const [streamId, setStreamId] = useState<string | null>(null);
  const [inactivityWarning, setInactivityWarning] = useState(false);
  const warningTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const timeoutTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const stopPreviewRef = useRef<(() => Promise<void>) | undefined>(undefined);

  const clearTimers = useCallback(() => {
    setInactivityWarning(false);
    if (warningTimerRef.current) clearTimeout(warningTimerRef.current);
    if (timeoutTimerRef.current) clearTimeout(timeoutTimerRef.current);
  }, []);

  const resetInactivityTimers = useCallback(() => {
    clearTimers();

    warningTimerRef.current = setTimeout(() => {
      setInactivityWarning(true);
    }, INACTIVITY_WARNING_MS);

    timeoutTimerRef.current = setTimeout(() => {
      stopPreviewRef.current?.();
    }, INACTIVITY_TIMEOUT_MS);
  }, [clearTimers]);

  const stopPreview = useCallback(async () => {
    if (!odyssey) return;
    clearTimers();
    setPreviewState('stopping');
    try { await odyssey.endStream(); } catch {}
    try { odyssey.disconnect(); } catch {}
    setPreviewState('idle');
    setActiveStepId(null);
    setStreamId(null);
  }, [odyssey, clearTimers]);

  stopPreviewRef.current = stopPreview;

  const startPreview = useCallback(
    async (prompt: string, portrait: boolean, image?: File, stepId?: string) => {
      if (!odyssey || previewState !== 'idle') return;
      setPreviewState('connecting');
      setActiveStepId(stepId ?? null);

      try {
        await odyssey.connect();
        const sid = await odyssey.startStream({
          prompt,
          portrait,
          image,
        });
        setStreamId(sid);
        setPreviewState('streaming');
        resetInactivityTimers();
      } catch (err) {
        console.error('Preview start failed:', err);
        setPreviewState('idle');
        setActiveStepId(null);
        try { odyssey.disconnect(); } catch {}
      }
    },
    [odyssey, previewState, resetInactivityTimers]
  );

  const sendInteract = useCallback(
    async (prompt: string) => {
      if (!odyssey || previewState !== 'streaming') return;
      setPreviewState('interacting');
      try {
        await odyssey.interact({ prompt });
        setPreviewState('streaming');
        resetInactivityTimers();
      } catch (err) {
        console.error('Interact failed:', err);
        setPreviewState('streaming');
      }
    },
    [odyssey, previewState, resetInactivityTimers]
  );

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  return {
    previewState,
    activeStepId,
    streamId,
    inactivityWarning,
    startPreview,
    sendInteract,
    stopPreview,
  };
}
