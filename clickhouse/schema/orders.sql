-- ============================================================================
-- ClickHouse ReplacingMergeTree Orders Table Schema
-- Captures Change Data Capture (CDC) events from upstream OLTP databases (PostgreSQL/MySQL)
-- Automatically deduplicates record updates using the `_version` column.
-- ============================================================================

CREATE DATABASE IF NOT EXISTS ecommerce;

CREATE TABLE IF NOT EXISTS ecommerce.orders
(
    order_id UUID,
    customer_id UUID,
    status LowCardinality(String),
    total_amount Decimal64(2),
    currency LowCardinality(FixedString(3)) DEFAULT 'USD',
    shipping_address String,
    payment_method LowCardinality(String),
    order_date Date,
    created_at DateTime64(3, 'UTC'),
    updated_at DateTime64(3, 'UTC'),
    
    -- CDC Metadata columns
    _version UInt64,          -- Monotonic LSN or epoch timestamp from Debezium/Kafka
    _sign Int8 DEFAULT 1      -- 1 for insert/update, -1 for delete tombstone
)
ENGINE = ReplacingMergeTree(_version, _sign)
PARTITION BY toYYYYMM(order_date)
PRIMARY KEY (customer_id, order_id)
ORDER BY (customer_id, order_id)
SETTINGS
    index_granularity = 8192;

-- ============================================================================
-- Deduplicated View for Analytical Queries
-- Querying with FINAL guarantees reading the latest state across background merges
-- ============================================================================

CREATE OR REPLACE VIEW ecommerce.v_orders_latest AS
SELECT
    order_id,
    customer_id,
    status,
    total_amount,
    currency,
    order_date,
    created_at,
    updated_at,
    _version
FROM ecommerce.orders FINAL
WHERE _sign = 1;
