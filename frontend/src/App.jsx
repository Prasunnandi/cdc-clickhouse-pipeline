import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import CdcStreamView from './pages/CdcStreamView';
import ClickhouseOlapView from './pages/ClickhouseOlapView';
import CdcMutationSimulatorView from './pages/CdcMutationSimulatorView';
import OlistDatasetView from './pages/OlistDatasetView';
import { fetchPipelineStatus, fetchCdcEvents, fetchClickhouseMetrics } from './services/api';

const defaultPipeline = {
  sourceDb: 'PostgreSQL 16 (Logical Replication pgoutput)',
  cdcConnector: 'Debezium PostgreSQL Connector v2.5.0.Final',
  kafkaTopic: 'dbserver1.public.orders',
  targetEngine: 'ClickHouse 24.3 (ReplacingMergeTree)',
  endToEndLatencyMs: 42.6,
  throughputRowsSec: 24500,
  clickhouseQueryP99Ms: 12.4,
  compressionRatio: 4.2,
  walLsnLagBytes: 0,
  status: 'SYNCHRONIZED_ACTIVE'
};

const defaultEvents = [
  {
    id: 'evt_001',
    op: 'u',
    opLabel: 'UPDATE',
    orderId: 'e481f51cbdc54678b7cc49136f2d6af7',
    customerId: '9ef432eb6251297304e76186b10a928d',
    statusBefore: 'shipped',
    statusAfter: 'delivered',
    lsn: 24891048128,
    txId: 54891,
    timestamp: '2026-02-20T15:20:14.150Z',
    deliveredAt: '2026-02-20 15:20:00'
  },
  {
    id: 'evt_002',
    op: 'c',
    opLabel: 'INSERT',
    orderId: '879864f763bad0b04407ac54045f2623',
    customerId: '7c67e1448b00f6e969d365cea6b010ab',
    statusBefore: null,
    statusAfter: 'invoiced',
    lsn: 24891048400,
    txId: 54892,
    timestamp: '2026-02-20T15:20:14.620Z',
    deliveredAt: null
  },
  {
    id: 'evt_003',
    op: 'u',
    opLabel: 'UPDATE',
    orderId: '47770eb9100c2d0c44946d9cf07ec65d',
    customerId: '41ce2a54c0b03bf3443c3d931a367089',
    statusBefore: 'processing',
    statusAfter: 'shipped',
    lsn: 24891048750,
    txId: 54893,
    timestamp: '2026-02-20T15:20:15.010Z',
    deliveredAt: null
  },
  {
    id: 'evt_004',
    op: 'd',
    opLabel: 'DELETE',
    orderId: '949d5b44dbf5de918fe9c166b3e67049',
    customerId: 'f88197465ea7401d4402636a0f0010cd',
    statusBefore: 'canceled',
    statusAfter: null,
    lsn: 24891049100,
    txId: 54894,
    timestamp: '2026-02-20T15:20:15.420Z',
    deliveredAt: null
  }
];

const defaultClickhouse = {
  tableName: 'production_analytics.orders_final',
  engineType: 'ReplacingMergeTree(updated_at) PRIMARY KEY (order_id)',
  totalRows: 14892000,
  uncompressedBytes: '2.84 GB',
  compressedBytes: '676 MB',
  statusBreakdown: [
    { status: 'delivered', count: 14210000, pct: 95.4 },
    { status: 'shipped', count: 420000, pct: 2.8 },
    { status: 'invoiced', count: 180000, pct: 1.2 },
    { status: 'canceled', count: 82000, pct: 0.6 }
  ],
  sampleQuery: 'SELECT order_status, count(*), sum(price) FROM orders_final FINAL GROUP BY order_status;'
};

export default function App() {
  const [activeTab, setActiveTab] = useState('cdc');
  const [pipeline, setPipeline] = useState(defaultPipeline);
  const [events, setEvents] = useState(defaultEvents);
  const [clickhouse, setClickhouse] = useState(defaultClickhouse);

  const loadData = async () => {
    const pRes = await fetchPipelineStatus();
    if (pRes?.pipeline) setPipeline(pRes.pipeline);
    const eRes = await fetchCdcEvents();
    if (eRes?.events) setEvents(eRes.events);
    const cRes = await fetchClickhouseMetrics();
    if (cRes?.metrics) setClickhouse(cRes.metrics);
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex font-sans antialiased">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar onRefresh={loadData} />
        <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
          {activeTab === 'cdc' && <CdcStreamView pipeline={pipeline} events={events} />}
          {activeTab === 'clickhouse' && <ClickhouseOlapView metrics={clickhouse} />}
          {activeTab === 'simulator' && <CdcMutationSimulatorView />}
          {activeTab === 'dataset' && <OlistDatasetView />}
        </main>
      </div>
    </div>
  );
}
