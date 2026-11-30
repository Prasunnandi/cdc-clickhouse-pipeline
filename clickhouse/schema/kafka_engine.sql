-- ============================================================================
-- ClickHouse Kafka Engine Table & Materialized View CDC Pipeline
-- Consumes Debezium Change Data Capture (CDC) events from Apache Kafka topic
-- and streams normalized, deduplicated records directly into ReplacingMergeTree
-- ============================================================================

CREATE DATABASE IF NOT EXISTS ecommerce;

-- ============================================================================
-- 1. Kafka Engine Ingestion Queue Table
-- Ephemeral streaming buffer reading directly from Kafka broker topic
-- ============================================================================

CREATE TABLE IF NOT EXISTS ecommerce.kafka_orders_queue
(
    -- Payload fields emitted by Debezium CDC producer
    order_id UUID,
    customer_id UUID,
    status String,
    total_amount Decimal64(2),
    currency String,
    shipping_address String,
    payment_method String,
    order_date Nullable(Date),
    created_at Nullable(DateTime64(3, 'UTC')),
    updated_at Nullable(DateTime64(3, 'UTC')),

    -- Debezium Envelope CDC Metadata fields
    op LowCardinality(String),          -- 'c'=create, 'u'=update, 'd'=delete, 'r'=read
    ts_ms UInt64,                       -- Producer event timestamp in epoch milliseconds
    lsn Nullable(UInt64),               -- PostgreSQL WAL Log Sequence Number
    source_db Nullable(String),
    source_table Nullable(String)
)
ENGINE = Kafka
SETTINGS
    kafka_broker_list = 'kafka:9092,localhost:9092',
    kafka_topic_list = 'cdc.ecommerce.orders,ecommerce.orders.events',
    kafka_group_name = 'clickhouse_cdc_orders_consumer',
    kafka_format = 'JSONEachRow',
    kafka_num_consumers = 2,
    kafka_max_block_size = 65536,
    kafka_skip_broken_messages = 100,
    kafka_auto_offset_reset = 'earliest',
    kafka_commit_every_batch = 1;

-- ============================================================================
-- 2. Materialized View Consumer & Transformer
-- Continuously consumes from `kafka_orders_queue`, maps CDC operations,
-- and inserts into the target `ecommerce.orders` ReplacingMergeTree table.
-- ============================================================================

CREATE MATERIALIZED VIEW IF NOT EXISTS ecommerce.mv_kafka_orders_to_orders
TO ecommerce.orders
AS
SELECT
    order_id,
    customer_id,
    status,
    total_amount,
    if(empty(currency), 'USD', toFixedString(currency, 3)) AS currency,
    shipping_address,
    payment_method,
    coalesce(order_date, toDate(created_at), today()) AS order_date,
    coalesce(created_at, now64(3, 'UTC')) AS created_at,
    coalesce(updated_at, created_at, now64(3, 'UTC')) AS updated_at,

    -- Monotonic CDC version ordering (prefer WAL LSN, fallback to ts_ms)
    coalesce(lsn, ts_ms, toUInt64(toUnixTimestamp64Milli(now64(3, 'UTC')))) AS _version,

    -- Sign flag for ReplacingMergeTree: -1 for deletes (tombstones), 1 for inserts/updates
    multiIf(
        op = 'd', -1,
        1
    ) AS _sign
FROM ecommerce.kafka_orders_queue
WHERE order_id != toUUID('00000000-0000-0000-0000-000000000000');

-- ============================================================================
-- 3. Dead-Letter Queue (DLQ) for Corrupted Kafka Messages
-- ============================================================================

CREATE TABLE IF NOT EXISTS ecommerce.kafka_orders_dlq
(
    raw_message String,
    error_message String,
    topic String,
    partition UInt32,
    offset UInt64,
    ingested_at DateTime64(3, 'UTC') DEFAULT now64(3, 'UTC')
)
ENGINE = MergeTree()
ORDER BY (ingested_at, topic, partition, offset)
SETTINGS index_granularity = 8192;
