// Route tests for server/ai.js with a fake Gemini client: no network, no API key.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { createAiRouter } from '../ai.js';

function fakeAi({ text = '{"vendorName":"Acme","items":[]}', fail = false } = {}) {
  const calls = [];
  const generateContent = async (req) => {
    calls.push(req);
    if (fail) throw new Error('upstream down');
    return { text };
  };
  return {
    calls,
    models: { generateContent },
    chats: { create: () => ({ sendMessage: async () => ({ text: 'You have 3 units.' }) }) },
  };
}

async function serve(ai) {
  const app = express();
  app.use('/api/ai', createAiRouter(ai));
  const server = app.listen(0);
  await new Promise((r) => server.once('listening', r));
  const base = `http://127.0.0.1:${server.address().port}/api/ai`;
  const post = (path, body) =>
    fetch(base + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  return { post, close: () => server.close() };
}

test('analyze-invoice returns parsed JSON and forwards the image type', async (t) => {
  const ai = fakeAi();
  const { post, close } = await serve(ai);
  t.after(close);
  const res = await post('/analyze-invoice', { image: 'aGVsbG8=', mimeType: 'image/png' });
  assert.equal(res.status, 200);
  assert.equal((await res.json()).vendorName, 'Acme');
  assert.equal(ai.calls[0].contents.parts[0].inlineData.mimeType, 'image/png');
});

test('analyze-invoice accepts a large base64 image (over the 100 KB default)', async (t) => {
  const { post, close } = await serve(fakeAi());
  t.after(close);
  const res = await post('/analyze-invoice', { image: 'A'.repeat(2_000_000) });
  assert.equal(res.status, 200);
});

test('analyze-invoice rejects bad input and reports upstream failure as 502', async (t) => {
  const { post, close } = await serve(fakeAi({ fail: true }));
  t.after(close);
  assert.equal((await post('/analyze-invoice', {})).status, 400);
  assert.equal((await post('/analyze-invoice', { image: 'x', mimeType: 'text/html' })).status, 400);
  assert.equal((await post('/analyze-invoice', { image: 'x' })).status, 502);
});

test('report and chat return text from the model', async (t) => {
  const { post, close } = await serve(fakeAi({ text: 'Report body' }));
  t.after(close);
  const report = await post('/report', { transactions: [], inventory: [] });
  assert.deepEqual(await report.json(), { report: 'Report body' });
  const chat = await post('/chat', { history: [], message: 'stock?', transactions: [], inventory: [] });
  assert.deepEqual(await chat.json(), { reply: 'You have 3 units.' });
  assert.equal((await post('/chat', { history: [] })).status, 400);
});

test('without an API key the routes answer 503 instead of crashing', async (t) => {
  const { post, close } = await serve(null);
  t.after(close);
  assert.equal((await post('/report', {})).status, 503);
});
