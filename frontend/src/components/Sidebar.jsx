import React from 'react';
import { Radio, Database, Zap, HardDrive, Terminal, GitCommit, Sliders } from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab }) {
  const items = [
    { id: 'cdc', label: 'Debezium CDC WAL Stream', icon: Radio, badge: 'pgoutput' },
    { id: 'clickhouse', label: 'ClickHouse OLAP Engine', icon: Zap, badge: '12ms P99' },
    { id: 'simulator', label: 'CDC Mutation Simulator', icon: Sliders, badge: 'Live Event' },
    { id: 'dataset', label: 'Kaggle Olist Orders Data', icon: Database, badge: '1,000 Rows' }
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between h-screen sticky top-0">
      <div>
        <div className="p-5 border-b border-slate-800 flex items-center space-x-3">
          <div className="p-2 bg-gradient-to-tr from-amber-600 to-orange-500 rounded-lg shadow-lg shadow-amber-500/20 text-white">
            <Zap className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-bold text-slate-100 text-sm tracking-wide">CDC FlowHouse</h1>
            <p className="text-xs text-amber-400 font-mono">Debezium → ClickHouse</p>
          </div>
        </div>

        <nav className="p-4 space-y-1.5">
          <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider px-3 mb-2">
            Data Streaming Plane
          </div>
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-amber-400' : 'text-slate-500'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
                      isActive
                        ? 'bg-amber-500/20 text-amber-300'
                        : 'bg-slate-800 text-slate-500'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-slate-800 m-3 bg-slate-950/60 rounded-xl border border-slate-800/80">
        <div className="flex items-center space-x-2 text-xs font-semibold text-amber-400 mb-1">
          <Radio className="w-3.5 h-3.5 animate-pulse" />
          <span>WAL Replication Active</span>
        </div>
        <p className="text-[11px] text-slate-400 leading-relaxed">
          Zero-impact transaction log parsing with PostgreSQL Logical Decoding and ClickHouse ReplacingMergeTree.
        </p>
      </div>
    </aside>
  );
}
