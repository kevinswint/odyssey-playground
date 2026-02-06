export type StepType = 'start' | 'interact' | 'end';

export interface ScriptStep {
  id: string;
  order: number;
  type: StepType;
  promptText: string;
  promptRef: string | null;
  durationMs: number;
  referenceImage: File | null;
}

export interface Script {
  id: string;
  name: string;
  steps: ScriptStep[];
  portrait: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface RenderStreamResult {
  streamId: string;
  videoUrl: string | null;
  thumbnailUrl: string | null;
  durationSeconds: number | null;
  scriptIndex: number;
}

export interface RenderJob {
  jobId: string;
  status: 'pending' | 'dispatched' | 'processing' | 'completed' | 'failed' | 'cancelled';
  streams: RenderStreamResult[];
  error: string | null;
}

export interface ScriptEntry {
  timestamp_ms: number;
  start?: { prompt: string; image?: File };
  interact?: { prompt: string };
  end?: Record<string, never>;
}
