import type { ActiveTab } from '../../types/app';

interface TabBarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
}

const TABS: { id: ActiveTab; label: string }[] = [
  { id: 'editor', label: 'Editor' },
  { id: 'ab-compare', label: 'A/B Compare' },
  { id: 'history', label: 'History' },
];

export function TabBar({ activeTab, onTabChange }: TabBarProps) {
  return (
    <div className="flex border-b border-border bg-surface-raised">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={`px-5 py-2.5 text-sm font-medium transition-colors relative ${
            activeTab === tab.id
              ? 'text-accent'
              : 'text-text-muted hover:text-text-secondary'
          }`}
        >
          {tab.label}
          {activeTab === tab.id && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent" />
          )}
        </button>
      ))}
    </div>
  );
}
