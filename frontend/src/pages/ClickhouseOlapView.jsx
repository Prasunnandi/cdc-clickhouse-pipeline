import React from 'react';
import { Zap, Database, Layers, CheckCircle2, Terminal, ArrowUpRight } from 'lucide-react';

export default function ClickhouseOlapView({ metrics }) {
  return (
    <div className="space-y-6">
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
        <h2 className="text-xl font-bold text-slate-100 flex items-center space-x-2">
          <Zap className="w-5 h-5 text-amber-400" />
          <span>ClickHouse ReplacingMergeTree Analytical Engine</span>
        </h2>
        <p className="text-xs text-slate-400 mt-1 max-w-3xl leading-relaxed">
          The <code className="text-amber-300 font-mono">ReplacingMergeTree</code> engine automatically deduplicates mutations by primary key (<code className="text-cyan-300 font-mono">order_id</code>) and version column (<code className="text-cyan-300 font-mono">updated_at</code>) during background parts merges, supporting zero-latency updates for CDC pipelines.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="text-xs text-slate-400">Total Materialized Rows</div>
          <div className="text-2xl font-bold text-white font-mono mt-1">
            {(metrics?.totalRows / 1000000)?.toFixed(2)}M
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Real-time deduplicated state</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="text-xs text-slate-400">Compressed Footprint</div>
          <div className="text-2xl font-bold text-emerald-400 font-mono mt-1">
            {metrics?.compressedBytes}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">From {metrics?.uncompressedBytes} raw</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="text-xs text-slate-400">Query P99 Latency</div>
          <div className="text-2xl font-bold text-cyan-300 font-mono mt-1">
            12.4 ms
          </div>
          <div className="text-[11px] text-emerald-400 mt-1">Sub-second vector engine</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="text-xs text-slate-400">Engine Type</div>
          <div className="text-base font-bold text-amber-400 font-mono mt-1 truncate">
            ReplacingMergeTree
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Primary key: order_id</div>
        </div>
      </div>

      {/* SQL Query Console */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
        <h3 className="font-semibold text-xs text-slate-200 uppercase tracking-wider flex items-center space-x-2">
          <Terminal className="w-4 h-4 text-amber-400" />
          <span>Real-time Deduplicating Analytical Query</span>
        </h3>

        <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 font-mono text-xs text-cyan-300">
          {metrics?.sampleQuery}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2">
          {metrics?.statusBreakdown?.map((b) => (
            <div key={b.status} className="bg-slate-950 p-3 rounded-lg border border-slate-800">
              <span className="text-[10px] text-slate-500 uppercase tracking-wide block">{b.status}</span>
              <span className="font-mono text-base font-bold text-slate-100 mt-0.5 block">{b.count.toLocaleString()}</span>
              <span className="text-[10px] text-amber-400 font-mono">{b.pct}% of total</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
