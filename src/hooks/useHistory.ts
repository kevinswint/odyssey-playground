import { useState, useCallback } from 'react';
import type { OdysseyClient } from '@odysseyml/odyssey/react';

interface SimulationRecord {
  jobId: string;
  status: string;
  errorMessage: string | null;
  createdAt: string;
}

interface RecordingRecord {
  streamId: string;
  videoUrl: string | null;
  thumbnailUrl: string | null;
  durationSeconds: number | null;
}

export function useHistory(odyssey: OdysseyClient | null) {
  const [simulations, setSimulations] = useState<SimulationRecord[]>([]);
  const [recordings, setRecordings] = useState<RecordingRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [simOffset, setSimOffset] = useState(0);
  const [recOffset, setRecOffset] = useState(0);
  const [hasMoreSims, setHasMoreSims] = useState(true);
  const [hasMoreRecs, setHasMoreRecs] = useState(true);

  const PAGE_SIZE = 10;

  const fetchSimulations = useCallback(
    async (reset = false) => {
      if (!odyssey) return;
      setLoading(true);
      const offset = reset ? 0 : simOffset;
      try {
        const result = await odyssey.listSimulations({ limit: PAGE_SIZE, offset });
        const mapped: SimulationRecord[] = result.jobs.map((s) => ({
          jobId: s.job_id,
          status: s.status,
          errorMessage: s.error_message,
          createdAt: s.created_at,
        }));

        if (reset) {
          setSimulations(mapped);
          setSimOffset(PAGE_SIZE);
        } else {
          setSimulations((prev) => [...prev, ...mapped]);
          setSimOffset((prev) => prev + PAGE_SIZE);
        }
        setHasMoreSims(mapped.length === PAGE_SIZE);
      } catch (err) {
        console.error('Failed to fetch simulations:', err);
      } finally {
        setLoading(false);
      }
    },
    [odyssey, simOffset]
  );

  const fetchRecordings = useCallback(
    async (reset = false) => {
      if (!odyssey) return;
      setLoading(true);
      const offset = reset ? 0 : recOffset;
      try {
        const result = await odyssey.listStreamRecordings({ limit: PAGE_SIZE, offset });
        const mapped: RecordingRecord[] = result.recordings.map((r) => ({
          streamId: r.stream_id,
          videoUrl: null,
          thumbnailUrl: null,
          durationSeconds: r.duration_seconds,
        }));

        if (reset) {
          setRecordings(mapped);
          setRecOffset(PAGE_SIZE);
        } else {
          setRecordings((prev) => [...prev, ...mapped]);
          setRecOffset((prev) => prev + PAGE_SIZE);
        }
        setHasMoreRecs(mapped.length === PAGE_SIZE);
      } catch (err) {
        console.error('Failed to fetch recordings:', err);
      } finally {
        setLoading(false);
      }
    },
    [odyssey, recOffset]
  );

  const refreshRecording = useCallback(
    async (streamId: string): Promise<RecordingRecord | null> => {
      if (!odyssey) return null;
      try {
        const rec = await odyssey.getRecording(streamId);
        const updated: RecordingRecord = {
          streamId: rec.stream_id,
          videoUrl: rec.video_url,
          thumbnailUrl: rec.thumbnail_url,
          durationSeconds: rec.duration_seconds,
        };
        setRecordings((prev) =>
          prev.map((r) => (r.streamId === streamId ? updated : r))
        );
        return updated;
      } catch {
        return null;
      }
    },
    [odyssey]
  );

  return {
    simulations,
    recordings,
    loading,
    hasMoreSims,
    hasMoreRecs,
    fetchSimulations,
    fetchRecordings,
    refreshRecording,
  };
}
