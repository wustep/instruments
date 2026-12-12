// Concert pitch, one track per player. These scores are available by address on
// the review deployment only. The set list and the lineup matcher use PIECES.
import type { Voice } from '../src/orchestra/assign.ts';
import type { Piece } from '../src/orchestra/pieces.ts';

function parts(voices: Voice[], trims: number[]): Piece['parts'] {
  return voices.map((voice, i) => ({ voice, lines: [i], gain: trims[i] }));
}

export const PREVIEWS: Piece[] = [
  {
    id: 'hottype',
    path: 'hottype',
    composer: 'GPT-6.3 Astra',
    title: 'Hot Type',
    file: 'astra-hottype.mid',
    source: 'https://github.com/wustep/instruments/tree/feat/astra-symphonies-3/apps/web/preview',
    credit: 'Four movements for wind orchestra, timpani and piano. GPT-6.3 Astra (OpenAI), 2026. CC0 1.0.',
    sha256: 'b1663eea629ff4179b6a25a4f6360b9830d157ac09673f5f96e1020f4df7771d',
    gain: 9.5,
    parts: parts(
      ['flute', 'oboe', 'clarinet', 'clarinet', 'bassoon', 'bassoon', 'horn', 'horn', 'trumpet', 'trumpet', 'trombone', 'tuba', 'timpani', 'grand'],
      [-2, -3, 2, 2, -1, -2, 2, 3, 0, 1, 4, 7, 5, 7],
    ),
  },
  {
    id: 'espalier',
    path: 'espalier',
    composer: 'GPT-6.3 Astra',
    title: 'Espalier',
    file: 'astra-espalier.mid',
    source: 'https://github.com/wustep/instruments/tree/feat/astra-symphonies-3/apps/web/preview',
    credit: 'Two movements for paired flutes, oboe, clarinet, harp and seven strings. GPT-6.3 Astra (OpenAI), 2026. CC0 1.0.',
    sha256: 'ec97f0fa9d22e77c883217284e7bff6142664a0bad53ecbce473feb2eb11a440',
    gain: 5.5,
    parts: parts(
      ['flute', 'flute', 'oboe', 'clarinet', 'harp', 'violin', 'violin', 'viola', 'viola', 'cello', 'cello', 'bass'],
      [0, 1, -1, 2, 8, 1, 1, -1, -1.5, -2, -3, 2],
    ),
  },
  {
    id: 'stair',
    path: 'stair',
    composer: 'GPT-6.3 Astra',
    title: 'The Thirteenth Stair',
    file: 'astra-stair.mid',
    source: 'https://github.com/wustep/instruments/tree/feat/astra-symphonies-3/apps/web/preview',
    credit: 'Five movements for woodwinds, trumpet, three trombones, timpani, glockenspiel and strings. GPT-6.3 Astra (OpenAI), 2026. CC0 1.0.',
    sha256: '226b4d95c78e93615d5fc661b0fa67512f4807bb65c02d181a0e60ca294b9704',
    gain: 11,
    parts: parts(
      ['flute', 'oboe', 'clarinet', 'bassoon', 'trumpet', 'trombone', 'trombone', 'trombone', 'timpani', 'glockenspiel', 'violin', 'violin', 'viola', 'cello', 'bass'],
      [0, -2.5, 1, -2, -1, 2, 4.5, 7, 5, 9, 1, 0.5, -1.5, -3, 2],
    ),
  },
];
