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
    sha256: 'bdcb8e3248dce6ade9f4ee07eca37d4a241ef442221d0846ac38f6777637e38b',
    gain: 9.7,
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
    sha256: '946cfcc585d76cf633f8b1aec24358beb0888422f1bcc34e6f67a6bb09d90802',
    gain: 5.8,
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
    sha256: 'fd31b5402913260bffd41e24ea08b6418247d50807e211c8a6ec835788cb4b26',
    gain: 11.2,
    parts: parts(
      ['flute', 'oboe', 'clarinet', 'bassoon', 'trumpet', 'trombone', 'trombone', 'trombone', 'timpani', 'glockenspiel', 'violin', 'violin', 'viola', 'cello', 'bass'],
      [0, -2.5, 1, -2, -1, 2, 4.5, 7, 5, 9, 1, 0.5, -1.5, -3, 2],
    ),
  },
];
