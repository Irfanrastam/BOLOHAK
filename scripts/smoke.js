import assert from 'node:assert/strict';
import { createApp } from '../server/index.js';

async function runSmoke() {
  const app = createApp();
  const server = app.listen(0);
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    // 1. GET /api/health
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const healthJson = await healthRes.json();
    assert.equal(healthJson.status, 'ok');
    console.log('PASS: GET /api/health ->', healthJson);

    // 2. GET /api/status
    const statusRes = await fetch(`${baseUrl}/api/status`);
    assert.equal(statusRes.status, 200);
    const statusJson = await statusRes.json();
    assert.ok(['template', 'llm'].includes(statusJson.drafting));
    assert.equal(typeof statusJson.llmKeySet, 'boolean');
    console.log('PASS: GET /api/status ->', statusJson);

    // 3. POST /api/draft
    const draftRes = await fetch(`${baseUrl}/api/draft`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        transcript: 'Road has potholes, how much money was spent?',
        language: 'en',
        department: 'pwd',
        name: 'Test Citizen',
        address: '10 Main Road, Kochi',
        period: '2025-2026'
      })
    });
    assert.equal(draftRes.status, 200);
    const draftJson = await draftRes.json();
    assert.ok(Array.isArray(draftJson.questions) && draftJson.questions.length >= 3);
    assert.ok(draftJson.letterText.includes('Test Citizen'));
    assert.ok(draftJson.letterText.includes('Section 6(1)'));
    console.log('PASS: POST /api/draft -> questions:', draftJson.questions.length);

    console.log('All smoke checks passed.');
  } finally {
    server.close();
  }
}

runSmoke().catch((err) => {
  console.error('Smoke test failed:', err);
  process.exit(1);
});
