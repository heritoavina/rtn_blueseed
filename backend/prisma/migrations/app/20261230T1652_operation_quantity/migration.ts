#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/197a80d688cd15581f2298efe58725695d24d99cbcabb2f7260cdcd2777ecce2/contract';
import endContract from '../../snapshots/197a80d688cd15581f2298efe58725695d24d99cbcabb2f7260cdcd2777ecce2/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/cba62f2f5d1c3491806a5f53319d4edb9c7bf66ce0c754696579bba0a097ec31/contract';
import startContract from '../../snapshots/cba62f2f5d1c3491806a5f53319d4edb9c7bf66ce0c754696579bba0a097ec31/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'Operation',
        column: col('quantity', 'float8', { codecRef: { codecId: 'pg/float8@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Operation',
        column: col('unit', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
