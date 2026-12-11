import test from 'node:test';
import assert from 'node:assert/strict';
import { parseLink, checkFile, fileExt, MAX_FILE_BYTES } from './source.js';

test('parseLink: X / Twitter posts', () => {
  assert.deepEqual(parseLink('https://x.com/user/status/123456?s=20'), { kind: 'x', id: '123456' });
  assert.deepEqual(parseLink(' https://mobile.twitter.com/a/status/9 '), { kind: 'x', id: '9' });
  assert.deepEqual(parseLink('https://fxtwitter.com/a/status/42/video/1'), { kind: 'x', id: '42' });
  assert.ok(parseLink('https://x.com/user').error);
});

test('parseLink: Giphy variants map to the mp4', () => {
  const mp4 = { kind: 'direct', url: 'https://i.giphy.com/3o7TKSjRrfIPjeiVyM.mp4' };
  assert.deepEqual(parseLink('https://giphy.com/gifs/funny-cat-3o7TKSjRrfIPjeiVyM'), mp4);
  assert.deepEqual(parseLink('https://giphy.com/gifs/3o7TKSjRrfIPjeiVyM'), mp4);
  assert.deepEqual(parseLink('https://media.giphy.com/media/3o7TKSjRrfIPjeiVyM/giphy.gif'), mp4);
  assert.deepEqual(parseLink('https://media2.giphy.com/media/v1.Y2lkPTc5/3o7TKSjRrfIPjeiVyM/giphy.gif?cid=x'), mp4);
  assert.deepEqual(parseLink('https://i.giphy.com/3o7TKSjRrfIPjeiVyM.gif'), mp4);
});

test('parseLink: Tenor pages explain, media links pass through, junk errors', () => {
  assert.ok(parseLink('https://tenor.com/view/cat-gif-123').error);
  assert.equal(parseLink('https://media.tenor.com/abc/cat.gif').kind, 'direct');
  assert.ok(parseLink('not a url').error);
  assert.ok(parseLink('ftp://x.com/a.mp4').error);
});

test('checkFile: type, extension fallback and size', () => {
  assert.deepEqual(checkFile({ size: 10, type: 'video/mp4' }, 'a.mp4'), { ext: 'mp4' });
  assert.deepEqual(checkFile({ size: 10, type: '' }, 'clip.MOV'), { ext: 'mov' });
  assert.ok(checkFile({ size: 10, type: 'image/png' }, 'a.png').error);
  assert.ok(checkFile({ size: MAX_FILE_BYTES + 1, type: 'image/gif' }, 'a.gif').error);
  assert.equal(fileExt('', 'https://h/x.webm?y=1'), 'webm');
});
