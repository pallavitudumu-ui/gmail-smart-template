import { ReactNode } from 'react';
import { Mail, Sparkles } from 'lucide-react';

interface LayoutProps {
  sidebar: ReactNode;
  children: ReactNode;
}

export function Layout({ sidebar, children }: LayoutProps) {
  return (
    <div className="min-h-screen bg-neutral-50 flex">
      <aside className="w-[280px] bg-white border-r border-neutral-200 flex flex-col fixed left-0 top-0 bottom-0 z-30">
        <div className="p-5 border-b border-neutral-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-neutral-900 to-neutral-700 flex items-center justify-center">
              <Mail className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-semibold text-neutral-900">Smart Templates</h1>
              <p className="text-xs text-neutral-500 flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                Gmail Hub
              </p>
            </div>
          </ </div>
        </div>
        <div className="flex-1 overflow-hidden :w-[280px] flex flex-col overflow-hidden">
          {sidebar}
        </div>
      </div>
      <main className="flex-1 ml-[280px]">
        {children[0] || children}
      </main>
    </div>
  );
}
