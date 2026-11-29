// 送信の成否の判定を確かめる：node --test test/
// 本番の受け口には何も送らない（偽の fetch と、存在しない送り先だけを使う）
const test = require('node:test');
const assert = require('node:assert');
const { sendToReceiver } = require('../send.js');

const fake = (status, body) => async () => ({ ok: status >= 200 && status < 300, status, text: async () => body });
const p = () => new URLSearchParams({ type: 'test' });

test('受け口が ok:true を返したら成功', async () => {
  const r = await sendToReceiver('https://example.invalid/', p(), fake(200, '{"ok":true}'));
  assert.strictEqual(r.ok, true);
});

test('受け口が ok:false を返したら失敗', async () => {
  await assert.rejects(sendToReceiver('https://example.invalid/', p(), fake(200, '{"ok":false}')));
});

test('古い受け口（ok の無い返事）は HTTP 200 なら成功とみなす', async () => {
  const r = await sendToReceiver('https://example.invalid/', p(), fake(200, 'OK'));
  assert.strictEqual(r.legacy, true);
});

test('GAS のエラーページは失敗', async () => {
  await assert.rejects(sendToReceiver('https://example.invalid/', p(),
    fake(200, '<html><title>エラー</title><body>TypeError: x is undefined</body></html>')));
});

test('HTTP エラーは失敗', async () => {
  await assert.rejects(sendToReceiver('https://example.invalid/', p(), fake(404, 'Not Found')));
});

test('通信できないときは失敗', async () => {
  await assert.rejects(sendToReceiver('https://example.invalid/', p(), async () => { throw new TypeError('Failed to fetch'); }));
});

test('送り先が空なら失敗', async () => {
  await assert.rejects(sendToReceiver('', p(), fake(200, '{"ok":true}')));
});

// わざと送り先を間違えた本物の通信（存在しない GAS の住所）。ONLINE=1 のときだけ走らせる
test('わざと間違えた送り先では失敗になる', { skip: !process.env.ONLINE }, async () => {
  await assert.rejects(sendToReceiver('https://script.google.com/macros/s/THIS-ID-DOES-NOT-EXIST/exec', p()));
});
