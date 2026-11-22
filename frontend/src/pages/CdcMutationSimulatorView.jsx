import React, { useState } from 'react';
import { Sliders, Play, Radio, Zap, ArrowRight, CheckCircle2, Terminal } from 'lucide-react';
import { simulateCdcMutation } from '../services/api';

export default function CdcMutationSimulatorView() {
  const [orderId, setOrderId] = useState('e481f51cbdc54678b7cc49136f2d6af7');
  const [newStatus, setNewStatus] = useState('delivered');
  const [simResult, setSimResult] = useState({
    event: {
      id: 'evt_sim_01',
      op: 'u',
      opLabel: 'UPDATE',
      orderId: 'e481f51cbdc54678b7cc49136f2d6af7',
      statusBefore: 'shipped',
      statusAfter: 'delivered',
      lsn: 24891052180,
      txId: 54988,
      timestamp: new Date().toISOString(),
      replicationLagMs: 38.2
    },
    debeziumEnvelope: {
      op: 'u',
      source: { connector: 'postgresql', table: 'orders', lsn: 24891052180 },
      before: { order_id: 'e481f51cbdc54678b7cc49136f2d6af7', order_status: 'shipped' },
      after: { order_id: 'e481f51cbdc54678b7cc49136f2d6af7', order_status: 'delivered' }
    },
    clickhouseDeduplication: 'ReplacingMergeTree version incremented. Instant OLAP visibility achieved with FINAL keyword.'
  });
  const [simulating, setSimulating] = useState(false);

  const handleSimulate = async (e) => {
    e.preventDefault();
    setSimulating(true);
    const res = await simulateCdcMutation(orderId, newStatus);
    if (res) {
      setSimResult(res);
    } else {
      setSimResult({
        event: {
          id: `evt_${Date.now()}`,
          op: 'u',
          opLabel: 'UPDATE',
          orderId,
          statusBefore: 'shipped',
          statusAfter: newStatus,
          lsn: 24891053000,
          txId: 54999,
          timestamp: new Date().toISOString(),
          replicationLagMs: 41.5
        },
        debeziumEnvelope: {
          op: 'u',
          source: { connector: 'postgresql', table: 'orders', lsn: 24891053000 },
          before: { order_id: orderId, order_status: 'shipped' },
          after: { order_id: orderId, order_status: newStatus }
        },
        clickhouseDeduplication: 'ReplacingMergeTree version incremented. Instant OLAP visibility achieved with FINAL keyword.'
      });
    }
    setSimulating(false);
  };

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
        <h2 className="text-xl font-bold text-slate-100 flex items-center space-x-2">
          <Sliders className="w-5 h-5 text-amber-400" />
          <span>Interactive CDC Mutation & Replication Simulator</span>
        </h2>
        <p className="text-xs text-slate-400 mt-1 max-w-3xl leading-relaxed">
          Trigger simulated PostgreSQL transactional mutations to observe the real-time generation of Debezium WAL envelopes and sub-second ClickHouse OLAP deduplication.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form Controls */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h3 className="font-semibold text-xs text-slate-200 uppercase tracking-wider mb-4">
            Simulate Postgres UPDATE
          </h3>

          <form onSubmit={handleSimulate} className="space-y-4 text-xs">
            <div>
              <label className="block text-slate-400 mb-1 font-medium">Target Order ID</label>
              <input
                type="text"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 font-mono text-slate-200 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1 font-medium">New Status Transition</label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:border-amber-500 focus:outline-none"
              >
                <option value="delivered">delivered (Fulfilled Order)</option>
                <option value="shipped">shipped (In Transit)</option>
                <option value="invoiced">invoiced (Payment Verified)</option>
                <option value="canceled">canceled (Customer Request)</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={simulating}
              className="w-full py-2.5 bg-gradient-to-r from-amber-600 to-orange-500 hover:opacity-90 text-white rounded-lg text-xs font-semibold flex items-center justify-center space-x-2 transition shadow-sm"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{simulating ? 'Emitting WAL Event...' : 'Commit Mutation in Postgres'}</span>
            </button>
          </form>
        </div>

        {/* Generated Debezium Payload */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <h3 className="font-semibold text-xs text-slate-300 uppercase tracking-wide mb-3 flex items-center justify-between">
              <span>Debezium Kafka JSON Envelope</span>
              <span className="text-[10px] text-emerald-400 font-mono">Lag: {simResult.event.replicationLagMs}ms</span>
            </h3>

            <pre className="p-3 bg-slate-950 rounded-lg border border-slate-800 text-[11px] font-mono text-amber-300 overflow-x-auto">
              {JSON.stringify(simResult.debeziumEnvelope, null, 2)}
            </pre>

            <div className="mt-4 p-3 bg-slate-950/70 rounded-lg border border-slate-800 text-xs text-slate-300 flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{simResult.clickhouseDeduplication}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
