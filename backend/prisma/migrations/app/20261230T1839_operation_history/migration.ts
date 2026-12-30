#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/197a80d688cd15581f2298efe58725695d24d99cbcabb2f7260cdcd2777ecce2/contract';
import startContract from '../../snapshots/197a80d688cd15581f2298efe58725695d24d99cbcabb2f7260cdcd2777ecce2/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/367382267becdb005b369a9d87604ee10320f17c1b1d095c2b818838b354034a/contract';
import endContract from '../../snapshots/367382267becdb005b369a9d87604ee10320f17c1b1d095c2b818838b354034a/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, primaryKey } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'OperationHistory',
        columns: [
          col('action', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('after', 'json', { codecRef: { codecId: 'pg/json@1' } }),
          col('before', 'json', { notNull: true, codecRef: { codecId: 'pg/json@1' } }),
          col('changedAt', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('changedBy', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('journalDate', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('operationId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createIndex({
        schema: 'public',
        table: 'OperationHistory',
        index: 'OperationHistory_journalDate_idx_c1d26825',
        columns: ['journalDate'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
