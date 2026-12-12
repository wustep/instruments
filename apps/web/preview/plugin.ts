import { copyFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Plugin } from 'vite';
import { PREVIEWS } from './pieces.ts';

// Fail closed. Even a build of this branch for production must omit both
// the review page targeted by the two rewrites and every preview MIDI.
export function symphonyPreview(): Plugin | false {
  const enabled = process.env.VERCEL_ENV
    ? process.env.VERCEL_ENV === 'preview' && process.env.VERCEL_GIT_COMMIT_REF === 'feat/astra-symphonies-3'
    : process.env.SYMPHONY_PREVIEW === '1';
  if (!enabled) return false;
  const source = (file: string) => join(import.meta.dirname, file);
  return {
    name: 'symphony-preview',
    config: () => ({ define: { __SYMPHONY_PREVIEW__: JSON.stringify(PREVIEWS) } }),
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const piece = PREVIEWS.find((p) => req.url === `/pieces/${p.file}`);
        if (!piece) return next();
        res.setHeader('Content-Type', 'audio/midi');
        res.end(readFileSync(source(piece.file)));
      });
    },
    writeBundle({ dir }) {
      if (!dir) throw new Error('Missing web output directory');
      copyFileSync(join(dir, 'index.html'), join(dir, 'symphonies.html'));
      for (const p of PREVIEWS) copyFileSync(source(p.file), join(dir, 'pieces', p.file));
    },
  };
}
