import { useState, useCallback, useRef } from 'react';
import type { OdysseyClient } from '@odysseyml/odyssey/react';
import type { RenderJob, RenderStreamResult, ScriptEntry } from '../types/script';

export type SimulationState = 'idle' | 'submitting' | 'polling' | 'completed' | 'failed';

const POLL_INTERVAL_MS = 5000;

export function useSimulation(odyssey: OdysseyClient | null) {
  const [simState, setSimState] = useState<SimulationState>('idle');
  const [renderJob, setRenderJob] = useState<RenderJob | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopPolling = useCallback(() => {
    if (pollRef.current !== null) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  const startRender = useCallback(
    async (script: ScriptEntry[], portrait: boolean) => {
      if (!odyssey || simState !== 'idle') return;
      setSimState('submitting');

      try {
        const result = await odyssey.simulate({ script, portrait });
        const job: RenderJob = {
          jobId: result.job_id,
          status: 'pending',
          streams: [],
          error: null,
        };
        setRenderJob(job);
        setSimState('polling');

        pollRef.current = setInterval(async () => {
          try {
            const status = await odyssey.getSimulateStatus(result.job_id);
            const updatedJob: RenderJob = {
              jobId: status.job_id,
              status: status.status,
              streams: status.streams.map((s: { stream_id: string; video_url: string | null; thumbnail_url: string | null; duration_seconds: number | null; script_index: number }) => ({
                streamId: s.stream_id,
                videoUrl: s.video_url,
                thumbnailUrl: s.thumbnail_url,
                durationSeconds: s.duration_seconds,
                scriptIndex: s.script_index,
              })),
              error: status.error_message,
            };
            setRenderJob(updatedJob);

            if (['completed', 'failed', 'cancelled'].includes(status.status)) {
              stopPolling();
              setSimState(status.status === 'completed' ? 'completed' : 'failed');
            }
          } catch (err) {
            console.error('Poll failed:', err);
          }
        }, POLL_INTERVAL_MS);
      } catch (err) {
        console.error('Simulate failed:', err);
        setSimState('failed');
        setRenderJob((prev) =>
          prev ? { ...prev, error: err instanceof Error ? err.message : 'Render failed' } : null
        );
      }
    },
    [odyssey, simState, stopPolling]
  );

  const startBatchRender = useCallback(
    async (scripts: ScriptEntry[][], portrait: boolean) => {
      if (!odyssey || simState !== 'idle') return;
      setSimState('submitting');

      try {
        const result = await odyssey.simulate({ scripts, portrait });
        const job: RenderJob = {
          jobId: result.job_id,
          status: 'pending',
          streams: [],
          error: null,
        };
        setRenderJob(job);
        setSimState('polling');

        pollRef.current = setInterval(async () => {
          try {
            const status = await odyssey.getSimulateStatus(result.job_id);
            const updatedJob: RenderJob = {
              jobId: status.job_id,
              status: status.status,
              streams: status.streams.map((s: { stream_id: string; video_url: string | null; thumbnail_url: string | null; duration_seconds: number | null; script_index: number }) => ({
                streamId: s.stream_id,
                videoUrl: s.video_url,
                thumbnailUrl: s.thumbnail_url,
                durationSeconds: s.duration_seconds,
                scriptIndex: s.script_index,
              })),
              error: status.error_message,
            };
            setRenderJob(updatedJob);

            if (['completed', 'failed', 'cancelled'].includes(status.status)) {
              stopPolling();
              setSimState(status.status === 'completed' ? 'completed' : 'failed');
            }
          } catch (err) {
            console.error('Poll failed:', err);
          }
        }, POLL_INTERVAL_MS);
      } catch (err) {
        console.error('Batch simulate failed:', err);
        setSimState('failed');
        setRenderJob((prev) =>
          prev ? { ...prev, error: err instanceof Error ? err.message : 'Render failed' } : null
        );
      }
    },
    [odyssey, simState, stopPolling]
  );

  const cancelRender = useCallback(async () => {
    if (!odyssey || !renderJob) return;
    stopPolling();
    try {
      await odyssey.cancelSimulation(renderJob.jobId);
    } catch {}
    setSimState('idle');
    setRenderJob(null);
  }, [odyssey, renderJob, stopPolling]);

  const resetRender = useCallback(() => {
    stopPolling();
    setSimState('idle');
    setRenderJob(null);
  }, [stopPolling]);

  const refreshRecording = useCallback(
    async (streamId: string): Promise<RenderStreamResult | null> => {
      if (!odyssey) return null;
      try {
        const rec = await odyssey.getRecording(streamId);
        return {
          streamId: rec.stream_id,
          videoUrl: rec.video_url,
          thumbnailUrl: rec.thumbnail_url,
          durationSeconds: rec.duration_seconds,
          scriptIndex: 0,
        };
      } catch {
        return null;
      }
    },
    [odyssey]
  );

  return {
    simState,
    renderJob,
    startRender,
    startBatchRender,
    cancelRender,
    resetRender,
    refreshRecording,
  };
}
