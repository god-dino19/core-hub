import { useState, Suspense } from 'react';
import ErrorBoundary from '../../components/ErrorBoundary';

export default function MultiTabLab({ tabs = [] }) {
  const [activeKey, setActiveKey] = useState(tabs[0]?.key || '');
  const current = tabs.find((t) => t.key === activeKey) || tabs[0];
  if (!current) return null;
  const ActiveComp = current.component;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5 p-1 rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-[#0B0E14]">
        {tabs.map((tab) => {
          const active = tab.key === current.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveKey(tab.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                active
                  ? 'bg-[#8B5CF6] text-white'
                  : 'text-zinc-600 dark:text-[#8B949E] hover:text-zinc-900 dark:hover:text-[#E6EDF3]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <ErrorBoundary fallbackTitle={`Không thể tải phân hệ: ${current.label}`}>
        <Suspense
          fallback={
            <div className="p-8 text-center text-xs font-mono text-zinc-500">
              Đang nạp mô-đun Lab...
            </div>
          }
        >
          <ActiveComp />
        </Suspense>
      </ErrorBoundary>
    </div>
  );
}
