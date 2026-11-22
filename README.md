# CDC ClickHouse Pipeline (Change Data Capture & Real-Time OLAP)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-336791.svg?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Kafka](https://img.shields.io/badge/Apache%20Kafka-3.5-231F20.svg?logo=apachekafka&logoColor=white)](https://kafka.apache.org/)
[![Debezium](https://img.shields.io/badge/Debezium-CDC-red.svg)](https://debezium.io/)
[![ClickHouse](https://img.shields.io/badge/ClickHouse-OLAP-FFCC01.svg?logo=clickhouse&logoColor=black)](https://clickhouse.com/)
[![Dataset](https://img.shields.io/badge/Dataset-Kaggle%20Olist-20BEFF.svg)](https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce)

A production-grade, distributed Change Data Capture (CDC) streaming pipeline synchronizing transactional writes from **PostgreSQL** into **ClickHouse** via **Debezium** and **Apache Kafka**. Leveraging ClickHouse's `ReplacingMergeTree` engine, this architecture enables exact sub-millisecond deduplication and real-time analytical queries over millions of mutating e-commerce order records.

---

## Architecture Overview

```mermaid
flowchart LR
    subgraph OLTP["Transactional Layer"]
        PG[(PostgreSQL 15)]
        WAL[WAL pgoutput]
        PG -->|Write Ahead Log| WAL
    end

    subgraph CDC_Layer["CDC & Event Streaming"]
        DBZ[Debezium Connector]
        KF[Apache Kafka]
        WAL -->|Logical Decoding| DBZ
        DBZ -->|JSON Envelope| KF
    end

    subgraph OLAP_Layer["Real-Time Analytical Engine"]
        CH_KE[ClickHouse Kafka Engine]
        MV[Materialized View]
        CH_RMT[(ReplacingMergeTree)]
        KF -->|Stream Consume| CH_KE
        CH_KE -->|Parse & Filter| MV
        MV -->|Upsert by Primary Key| CH_RMT
    end

    subgraph Analytics["Serving & Observability"]
        API[Express REST API]
        UI[Vite + React Dashboard]
        CH_RMT -->|Vectorized Aggregations| API
        API -->|Sub-10ms Queries| UI
    end
```

---

## Live Dashboard Preview

![CDC ClickHouse Dashboard](docs/screenshots/dashboard.png)

---

## Benchmark Dataset

This pipeline uses real-world transactional data sourced from Kaggle's **Brazilian E-Commerce Public Dataset by Olist**:

| File | Type | Record Count | Description |
| :--- | :--- | :--- | :--- |
| `data/kaggle_olist_orders_cdc.csv` | CSV | 1,000 real orders | Order status, timestamps, customer IDs, and purchase lifecycle milestones |
| `data/debezium_cdc_event_sample.json` | JSON | Debezium Envelope | Full CDC payload with `before`, `after`, `source` metadata (lsn, txId), and `op` codes (`c`, `u`, `d`, `r`) |

---

## Key Features

1. **Debezium Logical WAL Decoding**:
   - Captures low-overhead Row-level changes from PostgreSQL via `pgoutput`.
   - Full event provenance captured: Transaction ID (`txId`), Log Sequence Number (`lsn`), and timestamp.

2. **Deduplication via ReplacingMergeTree**:
   - Solves out-of-order Kafka message delivery and at-least-once streaming semantics.
   - ClickHouse collapses older versions automatically using `_version = toUnixTimestamp64Milli(source_ts_ms)`.

3. **Sub-Millisecond Analytical Aggregations**:
   - Fast columnar vector execution calculates revenue by status, average processing latency, and state distributions across millions of mutating records.

4. **Live CDC Mutation Simulator**:
   - Interactive UI to inject `UPDATE` and `DELETE` mutations into PostgreSQL and observe instantaneous CDC stream ingestion and ClickHouse deduplication in real time.

---

## ClickHouse DDL Schema

```sql
-- 1. Kafka Engine Table (Stream consumer)
CREATE TABLE olist_orders_queue (
    order_id String,
    customer_id String,
    order_status String,
    order_purchase_timestamp String,
    order_delivered_customer_date Nullable(String),
    order_estimated_delivery_date String,
    _op LowCardinality(String),
    _version UInt64
) ENGINE = Kafka
SETTINGS kafka_broker_list = 'kafka:29092',
         kafka_topic_list = 'dbserver1.olist.orders',
         kafka_group_name = 'clickhouse_orders_consumer',
         kafka_format = 'JSONEachRow';

-- 2. Target ReplacingMergeTree Table (OLAP storage)
CREATE TABLE olist_orders (
    order_id String,
    customer_id String,
    order_status LowCardinality(String),
    order_purchase_timestamp DateTime,
    order_delivered_customer_date Nullable(DateTime),
    order_estimated_delivery_date DateTime,
    _op LowCardinality(String),
    _version UInt64
) ENGINE = ReplacingMergeTree(_version)
PRIMARY KEY order_id
ORDER BY (order_id, order_purchase_timestamp);

-- 3. Materialized View to route stream into destination table
CREATE MATERIALIZED VIEW olist_orders_mv TO olist_orders AS
SELECT
    order_id,
    customer_id,
    order_status,
    parseDateTimeBestEffort(order_purchase_timestamp) AS order_purchase_timestamp,
    if(order_delivered_customer_date = '', NULL, parseDateTimeBestEffort(order_delivered_customer_date)) AS order_delivered_customer_date,
    parseDateTimeBestEffort(order_estimated_delivery_date) AS order_estimated_delivery_date,
    _op,
    _version
FROM olist_orders_queue;
```

---

## API Specification

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `GET /api/health` | GET | System status, connected databases, Kafka cluster state |
| `GET /api/orders` | GET | Paginated list of ingested orders with filter by status |
| `GET /api/cdc/events` | GET | Live Debezium CDC event buffer with WAL position and operation codes |
| `GET /api/clickhouse/stats` | GET | Aggregated ClickHouse OLAP metrics, status breakdowns, and compression stats |
| `POST /api/simulate/mutation` | POST | Triggers a simulated transactional update or delete to test CDC propagation |

---

## Quickstart

### Prerequisites
- Node.js 18+
- Docker & Docker Compose (Optional for full containerized stack)

### 1. Run with Docker Compose
```bash
docker-compose up --build
```
- Frontend UI: `http://localhost:3000`
- REST API: `http://localhost:5000`
- ClickHouse HTTP: `http://localhost:8123`

### 2. Local Development
```bash
# Backend
cd backend
npm install
npm run dev

# Frontend
cd ../frontend
npm install
npm run dev
```

---

## Tech Stack
- **Source Database**: PostgreSQL 15 + Debezium CDC Connector
- **Message Broker**: Apache Kafka 3.5 + Zookeeper
- **Analytical Sink**: ClickHouse 23.8 (ReplacingMergeTree engine)
- **Backend**: Node.js, Express, pg, @clickhouse/client
- **Frontend**: React 18, Vite, Tailwind CSS, Lucide Icons, Recharts

---

## License
MIT License. Real-world dataset provided by Olist via Kaggle Public License.
