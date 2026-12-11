import test from 'node:test';
import assert from 'node:assert/strict';
import { initialTrim, moveStart, moveEnd, moveWindow, MAX_LEN, MIN_LEN } from './trim.js';
import { stickerFilter, stickerArgs } from './sticker.js';

test('initial trim caps at 4 s', () => {
  assert.deepEqual(initialTrim(10), { start: 0, end: 4 });
  assert.deepEqual(initialTrim(2.5), { start: 0, end: 2.5 });
});

test('handles never exceed 4 s or cross each other', () => {
  const v = { start: 3, end: 6 };
  assert.deepEqual(moveStart(1, v, 10), { start: 1, end: 1 + MAX_LEN });
  assert.deepEqual(moveStart(9, v, 10), { start: 6 - MIN_LEN, end: 6 });
  assert.deepEqual(moveEnd(9, v, 10), { start: 9 - MAX_LEN, end: 9 });
  assert.deepEqual(moveEnd(0, v, 10), { start: 3, end: 3 + MIN_LEN });
  assert.deepEqual(moveEnd(20, v, 10), { start: 6, end: 10 });
  assert.deepEqual(moveWindow(8, v, 10), { start: 7, end: 10 });
  assert.deepEqual(moveWindow(-2, v, 10), { start: 0, end: 3 });
});

test('very short clips stay valid', () => {
  const v = moveStart(5, initialTrim(0.2), 0.2);
  assert.ok(v.start >= 0 && v.end <= 0.2 && v.start <= v.end);
});

test('sticker filter for fill and fit', () => {
  assert.equal(
    stickerFilter({ mode: 'fill', pos: 0.5, bg: 'transparent' }, 15),
    'fps=15,scale=512:512:force_original_aspect_ratio=increase,crop=512:512:(iw-512)*0.5000:(ih-512)*0.5000,format=yuva420p',
  );
  assert.match(stickerFilter({ mode: 'fit', pos: 0.5, bg: '#FF5A9E' }, 10), /pad=512:512:\(ow-iw\)\/2:\(oh-ih\)\/2:color=0xFF5A9E,format=yuva420p$/);
  assert.match(stickerFilter({ mode: 'fit', pos: 0.5, bg: 'transparent' }, 10), /color=black@0/);
  const args = stickerArgs('in.gif', { start: 1, end: 3.5 }, { mode: 'fill', pos: 0, bg: 'transparent' }, { fps: 12, q: 60 }, 'o.webp');
  assert.deepEqual(args.slice(0, 6), ['-i', 'in.gif', '-ss', '1.000', '-t', '2.500']);
});
