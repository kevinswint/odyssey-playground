import type { ReactNode } from 'react';

interface AppShellProps {
  sidebar: ReactNode;
  topBar: ReactNode;
  statusBar: ReactNode;
  children: ReactNode;
}

export function AppShell({ sidebar, topBar, statusBar, children }: AppShellProps) {
  return (
    <div className="h-screen flex flex-col bg-surface">
      <div className="flex flex-1 min-h-0">
        <aside className="w-[280px] shrink-0 border-r border-border bg-surface-raised flex flex-col">
          {sidebar}
        </aside>
        <main className="flex-1 flex flex-col min-w-0">
          {topBar}
          <div className="flex-1 overflow-auto">
            {children}
          </div>
        </main>
      </div>
      {statusBar}
    </div>
  );
}
