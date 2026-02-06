import { useEffect } from 'react';
import { SimulationCard } from './SimulationCard';
import { RecordingCard } from './RecordingCard';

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

interface HistoryTabProps {
  simulations: SimulationRecord[];
  recordings: RecordingRecord[];
  loading: boolean;
  hasMoreSims: boolean;
  hasMoreRecs: boolean;
  onFetchSimulations: (reset?: boolean) => void;
  onFetchRecordings: (reset?: boolean) => void;
  onRefreshRecording: (streamId: string) => void;
  onRerun: (jobId: string) => void;
}

export function HistoryTab({
  simulations,
  recordings,
  loading,
  hasMoreSims,
  hasMoreRecs,
  onFetchSimulations,
  onFetchRecordings,
  onRefreshRecording,
  onRerun,
}: HistoryTabProps) {
  useEffect(() => {
    onFetchSimulations(true);
    onFetchRecordings(true);
  }, []);

  return (
    <div className="p-4 space-y-6 overflow-y-auto h-full">
      {/* Simulations Section */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">Simulations</h3>
          <button
            onClick={() => onFetchSimulations(true)}
            disabled={loading}
            className="text-[10px] text-text-muted hover:text-accent disabled:opacity-40 transition-colors"
          >
            Refresh
          </button>
        </div>
        {simulations.length === 0 && !loading ? (
          <div className="text-xs text-text-muted text-center py-6 border border-dashed border-border rounded">
            No simulations yet. Run a script or A/B test to see results here.
          </div>
        ) : (
          <div className="space-y-2">
            {simulations.map((sim) => (
              <SimulationCard
                key={sim.jobId}
                jobId={sim.jobId}
                status={sim.status}
                errorMessage={sim.errorMessage}
                createdAt={sim.createdAt}
                onRerun={() => onRerun(sim.jobId)}
              />
            ))}
            {hasMoreSims && (
              <button
                onClick={() => onFetchSimulations()}
                disabled={loading}
                className="w-full text-xs py-2 text-text-muted hover:text-text-secondary border border-dashed border-border rounded disabled:opacity-40 transition-colors"
              >
                {loading ? 'Loading...' : 'Load More'}
              </button>
            )}
          </div>
        )}
      </section>

      {/* Recordings Section */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">Recordings</h3>
          <button
            onClick={() => onFetchRecordings(true)}
            disabled={loading}
            className="text-[10px] text-text-muted hover:text-accent disabled:opacity-40 transition-colors"
          >
            Refresh
          </button>
        </div>
        {recordings.length === 0 && !loading ? (
          <div className="text-xs text-text-muted text-center py-6 border border-dashed border-border rounded">
            No recordings yet.
          </div>
        ) : (
          <>
            <div className="grid grid-cols-3 gap-2">
              {recordings.map((rec) => (
                <RecordingCard
                  key={rec.streamId}
                  streamId={rec.streamId}
                  videoUrl={rec.videoUrl}
                  thumbnailUrl={rec.thumbnailUrl}
                  durationSeconds={rec.durationSeconds}
                  onRefresh={() => onRefreshRecording(rec.streamId)}
                />
              ))}
            </div>
            {hasMoreRecs && (
              <button
                onClick={() => onFetchRecordings()}
                disabled={loading}
                className="w-full mt-2 text-xs py-2 text-text-muted hover:text-text-secondary border border-dashed border-border rounded disabled:opacity-40 transition-colors"
              >
                {loading ? 'Loading...' : 'Load More'}
              </button>
            )}
          </>
        )}
      </section>
    </div>
  );
}
