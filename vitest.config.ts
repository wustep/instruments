import { availableParallelism } from 'node:os';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['packages/**/test/**/*.test.ts', 'apps/web/test/**/*.test.ts'],
    testTimeout: 120_000,
    pool: 'threads',
    // The audio and geometry budgets measure elapsed time. Running a DSP
    // render per logical CPU can starve those timers even on a fast machine.
    maxWorkers: Math.min(4, availableParallelism()),
  },
});
