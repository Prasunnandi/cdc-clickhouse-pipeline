/**
 * Debezium PostgreSQL WAL Change Event Decoder & ClickHouse Transformer
 * Parses and validates pgoutput CDC JSON envelopes across create ('c'), update ('u'),
 * delete ('d'), and snapshot read ('r') operations, generating ReplacingMergeTree records.
 */

export const DEBEZIUM_OPS = {
  CREATE: 'c',
  UPDATE: 'u',
  DELETE: 'd',
  READ: 'r' // Snapshot initial sync
};

export const OP_LABELS = {
  c: 'CREATE',
  u: 'UPDATE',
  d: 'DELETE',
  r: 'SNAPSHOT_READ'
};

export class DebeziumCdcParser {
  /**
   * @param {Object} [options]
   * @param {string} [options.targetDatabase='analytics'] - Target ClickHouse database
   * @param {boolean} [options.strictValidation=true]
   */
  constructor(options = {}) {
    this.targetDatabase = options.targetDatabase || 'analytics';
    this.strictValidation = options.strictValidation ?? true;
  }

  /**
   * Parse and validate a single Debezium CDC event envelope
   * @param {Object|string} rawEvent - Raw JSON string or parsed object
   * @returns {Object} Normalized ClickHouse-ready row record with CDC metadata
   */
  parseEvent(rawEvent) {
    let event = rawEvent;
    if (typeof rawEvent === 'string') {
      try {
        event = JSON.parse(rawEvent);
      } catch (err) {
        throw new Error(`Invalid JSON payload: ${err.message}`);
      }
    }

    if (!event || typeof event !== 'object') {
      throw new Error('Debezium event must be a non-null JSON object');
    }

    // Extract payload from top-level or unwrapped event
    const payload = event.payload || event;
    const op = payload.op;

    if (!op || !Object.values(DEBEZIUM_OPS).includes(op)) {
      throw new Error(
        `Invalid or missing Debezium operation 'op': "${op}". Allowed: ['c', 'u', 'd', 'r']`
      );
    }

    const source = payload.source || {};
    const tableName = source.table || 'unknown_table';
    const schemaName = source.schema || 'public';
    const sourceTsMs = source.ts_ms || payload.ts_ms || Date.now();
    const lsn = source.lsn !== undefined ? Number(source.lsn) : sourceTsMs;

    // Validate payload consistency per operation
    let rowData = null;
    let isDeleted = 0;
    let sign = 1;

    switch (op) {
      case DEBEZIUM_OPS.CREATE:
      case DEBEZIUM_OPS.READ:
        if (!payload.after) {
          throw new Error(`Operation '${op}' (${OP_LABELS[op]}) requires non-null 'after' payload state`);
        }
        rowData = { ...payload.after };
        isDeleted = 0;
        sign = 1;
        break;

      case DEBEZIUM_OPS.UPDATE:
        if (!payload.after) {
          throw new Error("Operation 'u' (UPDATE) requires non-null 'after' payload state");
        }
        rowData = { ...payload.after };
        isDeleted = 0;
        sign = 1;
        break;

      case DEBEZIUM_OPS.DELETE:
        if (!payload.before) {
          throw new Error("Operation 'd' (DELETE) requires non-null 'before' payload state to identify primary key");
        }
        rowData = { ...payload.before };
        isDeleted = 1;
        sign = -1;
        break;
    }

    const now = Date.now();
    const replicationLagMs = Math.max(0, now - sourceTsMs);

    // Build ClickHouse ReplacingMergeTree / CollapsingMergeTree row record
    const clickHouseRecord = {
      ...rowData,
      _table: tableName,
      _schema: schemaName,
      _cdc_op: OP_LABELS[op] || 'UNKNOWN',
      _raw_op: op,
      _sign: sign,
      _is_deleted: isDeleted,
      _version: lsn, // Used by ReplacingMergeTree(_version) for state deduplication
      _lsn: lsn,
      _tx_id: source.txId || null,
      _cdc_timestamp_ms: sourceTsMs,
      _ingested_at: new Date(now).toISOString(),
      _replication_lag_ms: replicationLagMs
    };

    return {
      tableName,
      operation: OP_LABELS[op],
      op,
      isDeleted: Boolean(isDeleted),
      primaryKeyGuess: rowData.id || rowData.order_id || Object.keys(rowData)[0],
      sourceDatabase: source.db || 'unknown',
      sourceLsn: lsn,
      replicationLagMs,
      clickHouseRecord
    };
  }

  /**
   * Batch parse multiple Debezium CDC events
   * @param {Array<Object|string>} events
   * @returns {Object} Batch ingestion report grouped by target table
   */
  parseBatch(events = []) {
    if (!Array.isArray(events)) {
      throw new Error('Batch events must be an array');
    }

    const tableBatches = {}; // tableName -> Array of clickHouseRecords
    const errors = [];
    let successCount = 0;

    for (let i = 0; i < events.length; i++) {
      try {
        const parsed = this.parseEvent(events[i]);
        const tbl = parsed.tableName;

        if (!tableBatches[tbl]) {
          tableBatches[tbl] = [];
        }
        tableBatches[tbl].push(parsed.clickHouseRecord);
        successCount++;
      } catch (err) {
        errors.push({
          index: i,
          error: err.message
        });
        if (this.strictValidation && errors.length > 10) {
          break;
        }
      }
    }

    return {
      totalReceived: events.length,
      successCount,
      failedCount: errors.length,
      tablesModified: Object.keys(tableBatches),
      batches: tableBatches,
      errors
    };
  }
}

// Dual ESM & CommonJS compatibility
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    DEBEZIUM_OPS,
    OP_LABELS,
    DebeziumCdcParser
  };
}

export default DebeziumCdcParser;
