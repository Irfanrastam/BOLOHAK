import assert from 'node:assert/strict';
import { createApp } from '../server/index.js';

async function runSmoke() {
  const app = createApp();
  const server = app.listen(0);
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const healthJson = await healthRes.json();
    assert.equal(healthJson.status, 'ok');
    console.log('PASS: GET /api/health ->', healthJson);

    const statusRes = await fetch(`${baseUrl}/api/status`);
    assert.equal(statusRes.status, 200);
    const statusJson = await statusRes.json();
    assert.ok(['template', 'llm'].includes(statusJson.drafting));
    console.log('PASS: GET /api/status ->', statusJson);

    const docsRes = await fetch(`${baseUrl}/api/documents`);
    assert.equal(docsRes.status, 200);
    const docsJson = await docsRes.json();
    assert.equal(docsJson.documents.length, 5);
    console.log('PASS: GET /api/documents -> count:', docsJson.documents.length);

    const payloads = {
      rti: {
        documentType: 'rti',
        language: 'en',
        answers: {
          problem: 'Road has potholes, how much money was spent?',
          department: 'pwd',
          period: '2025-2026',
          name: 'Test Citizen',
          address: '10 Main Road, Kochi'
        }
      },
      rti_appeal: {
        documentType: 'rti_appeal',
        language: 'en',
        answers: {
          originalDate: '01 Oct 2026',
          pioOrDept: 'PWD Kochi',
          grounds: 'No reply in 30 days',
          name: 'Test Citizen',
          address: '10 Main Road, Kochi'
        }
      },
      consumer: {
        documentType: 'consumer',
        language: 'en',
        answers: {
          itemOrService: 'LED TV',
          seller: 'Metro Store',
          purchaseDate: '10 Oct 2026',
          amountPaid: 'Rs. 25,000',
          issue: 'Screen stopped working',
          relief: 'Refund',
          name: 'Test Citizen',
          address: '10 Main Road, Kochi'
        }
      },
      police: {
        documentType: 'police',
        language: 'en',
        answers: {
          incidentType: 'Lost mobile phone',
          dateTime: '28 Nov 2026',
          place: 'Bus Stand',
          narrative: 'Phone went missing from bag',
          personsInvolved: '',
          name: 'Test Citizen',
          address: '10 Main Road, Kochi',
          phone: '9876543210'
        }
      },
      grievance: {
        documentType: 'grievance',
        language: 'en',
        answers: {
          problem: 'Water pipeline leaking on street',
          location: 'Ward 5, Kochi',
          sinceWhen: '10 Nov 2026',
          earlierComplaints: '',
          actionWanted: 'Repair pipeline',
          name: 'Test Citizen',
          address: '10 Main Road, Kochi'
        }
      }
    };

    for (const [docId, payload] of Object.entries(payloads)) {
      const defRes = await fetch(`${baseUrl}/api/documents/${docId}`);
      assert.equal(defRes.status, 200);

      const draftRes = await fetch(`${baseUrl}/api/draft`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      assert.equal(draftRes.status, 200);
      const draftJson = await draftRes.json();
      assert.ok(draftJson.letterText.includes('Test Citizen'));
      assert.ok(draftJson.disclaimer.includes('Drafting aid, not legal advice'));
      console.log(`PASS: POST /api/draft (${docId}) -> OK`);
    }

    console.log('All smoke checks passed.');
  } finally {
    server.close();
  }
}

runSmoke().catch((err) => {
  console.error('Smoke test failed:', err);
  process.exit(1);
});
