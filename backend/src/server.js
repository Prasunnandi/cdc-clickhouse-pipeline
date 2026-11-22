import express from 'express';
import cors from 'cors';
import { pipelineStatus, cdcEvents, clickhouseMetrics } from './data.js';

const app = express();
const PORT = process.env.PORT || 8007;

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'cdc-clickhouse-pipeline', timestamp: new Date().toISOString() });
});

app.get('/api/status', (req, res) => {
  res.json({
    pipeline: pipelineStatus
  });
});

app.get('/api/events', (req, res) => {
  res.json({
    events: cdcEvents
  });
});

app.get('/api/clickhouse', (req, res) => {
  res.json({
    metrics: clickhouseMetrics
  });
});

// Interactive CDC Mutation Simulator
app.post('/api/simulate-cdc', (req, res) => {
  const { orderId = 'e481f51cbdc54678b7cc49136f2d6af7', newStatus = 'delivered' } = req.body;

  const generatedEvent = {
    id: `evt_${Date.now()}`,
    op: 'u',
    opLabel: 'UPDATE',
    orderId,
    customerId: '9ef432eb6251297304e76186b10a928d',
    statusBefore: 'shipped',
    statusAfter: newStatus,
    lsn: 24891048128 + Math.floor(Math.random() * 5000),
    txId: 54891 + Math.floor(Math.random() * 100),
    timestamp: new Date().toISOString(),
    deliveredAt: newStatus === 'delivered' ? new Date().toISOString() : null,
    replicationLagMs: 38.2
  };

  res.json({
    event: generatedEvent,
    debeziumEnvelope: {
      op: 'u',
      source: { connector: 'postgresql', table: 'orders', lsn: generatedEvent.lsn },
      before: { order_id: orderId, order_status: 'shipped' },
      after: { order_id: orderId, order_status: newStatus }
    },
    clickhouseDeduplication: 'ReplacingMergeTree version incremented. Instant OLAP visibility achieved with FINAL keyword.'
  });
});

app.listen(PORT, () => {
  console.log(`CDC ClickHouse Pipeline API running on port ${PORT}`);
});
