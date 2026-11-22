import React from 'react';
import { Radio, Zap, ArrowRight, Activity, Clock, CheckCircle2, Table, Layers } from 'lucide-react';

export default function CdcStreamView({ pipeline, events }) {
  const getOpBadge = (op) => {
    switch (op) {
      case 'c':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
      case 'u':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
      case 'd':
        return 'bg-rose-500/20 text-rose-300 border-rose-500/30';
      default:
        return 'bg-slate-700 text-slate-300';
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-amber-950/40 via-orange-950/20 to-slate-900 border border-amber-800/40 p-6 rounded-2xl relative overflow-hidden">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center space-x-2 px-2.5 py-1 bg-amber-500/10 border border-amber-400/30 rounded-full text-amber-300 text-xs font-medium mb-3">
            <Radio className="w-3.5 h-3.5" />
            <span>PostgreSQL Logical Replication & Debezium 2.5 CDC</span>
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight">
            Change Data Capture (CDC) Realtime Streaming Stream
          </h2>
          <p className="text-sm text-slate-300 mt-2 leading-relaxed">
            Extracting row-level mutations from PostgreSQL WAL logs without table-locking overhead. Ingesting at <span className="text-amber-400 font-semibold font-mono">24,500 events/sec</span> through Kafka directly into ClickHouse ReplacingMergeTree tables with an end-to-end latency of <span className="text-emerald-400 font-semibold font-mono">42.6 milliseconds</span>.
          </p>
        </div>
      </div>

      {/* KPI Cards Strip */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="text-xs text-slate-400 font-medium">CDC Ingestion Velocity</div>
          <div className="text-2xl font-bold text-amber-400 font-mono mt-1">
            {pipeline?.throughputRowsSec?.toLocaleString()} <span className="text-xs font-normal text-slate-400">rows/s</span>
          </div>
          <div className="text-[11px] text-emerald-400 mt-1 flex items-center space-x-1">
            <Activity className="w-3 h-3" />
            <span>Postgres pgoutput logical decoding</span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="text-xs text-slate-400 font-medium">End-to-End CDC Latency</div>
          <div className="text-2xl font-bold text-emerald-400 font-mono mt-1">
            {pipeline?.endToEndLatencyMs} ms
          </div>
          <div className="text-[11px] text-slate-500 mt-1">From Postgres WAL to ClickHouse OLAP</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="text-xs text-slate-400 font-medium">ClickHouse Query Latency</div>
          <div className="text-2xl font-bold text-cyan-300 font-mono mt-1">
            {pipeline?.clickhouseQueryP99Ms} ms
          </div>
          <div className="text-[11px] text-slate-500 mt-1">P99 sub-second analytical queries</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="text-xs text-slate-400 font-medium">Columnar Compression</div>
          <div className="text-2xl font-bold text-white font-mono mt-1">
            {pipeline?.compressionRatio}x
          </div>
          <div className="text-[11px] text-emerald-400 mt-1">ZSTD block-level compression</div>
        </div>
      </div>

      {/* CDC Events Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Table className="w-4 h-4 text-amber-400" />
            <h3 className="font-semibold text-xs text-slate-200">Live Debezium PostgreSQL WAL Event Stream</h3>
          </div>
          <span className="text-[11px] text-slate-400 font-mono">Topic: dbserver1.public.orders</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 text-[11px] border-b border-slate-800 font-mono">
              <tr>
                <th className="py-2.5 px-4 text-center">Operation</th>
                <th className="py-2.5 px-4">Order ID</th>
                <th className="py-2.5 px-4">State Transition (Before → After)</th>
                <th className="py-2.5 px-4 text-right">LSN Offset</th>
                <th className="py-2.5 px-4 text-right">Tx ID</th>
                <th className="py-2.5 px-4">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300 font-mono text-[11px]">
              {events?.map((e) => (
                <tr key={e.id} className="hover:bg-slate-800/40">
                  <td className="py-2.5 px-4 text-center">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getOpBadge(e.op)}`}>
                      {e.opLabel}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-slate-200 font-bold max-w-xs truncate">{e.orderId}</td>
                  <td className="py-2.5 px-4">
                    <div className="flex items-center space-x-2">
                      <span className="text-slate-500">{e.statusBefore || 'NULL'}</span>
                      <ArrowRight className="w-3 h-3 text-slate-600" />
                      <span className="text-amber-300 font-semibold">{e.statusAfter || 'DELETED'}</span>
                    </div>
                  </td>
                  <td className="py-2.5 px-4 text-right text-slate-400">{e.lsn}</td>
                  <td className="py-2.5 px-4 text-right text-slate-400">{e.txId}</td>
                  <td className="py-2.5 px-4 text-slate-400">{e.timestamp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
