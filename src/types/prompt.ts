export interface SavedPrompt {
  id: string;
  name: string;
  text: string;
  tags: string[];
  bookmarked: boolean;
  createdAt: number;
  lastUsedAt: number | null;
}
