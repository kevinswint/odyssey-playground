import type { Script } from './script';
import type { RenderJob } from './script';

export interface ABVariant {
  id: string;
  label: string;
  script: Script;
}

export interface ABTest {
  id: string;
  name: string;
  variants: ABVariant[];
  portrait: boolean;
  renderJob: RenderJob | null;
  winnerId: string | null;
  createdAt: number;
}
