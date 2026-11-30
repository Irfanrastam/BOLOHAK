import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getAuthorities, matchDepartment } from './matcher.js';
import { draftQuestions, getDraftingStatus, polishNarrative } from './drafting/index.js';
import { getDocument, getDocumentDefinition, listDocuments } from './documents/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.resolve(__dirname, '..', 'public');

const NARRATIVE_FIELD = {
  rti_appeal: 'grounds',
  consumer: 'issue',
  police: 'narrative',
  grievance: 'problem'
};

export function createApp() {
  const app = express();

  app.use(express.json({ limit: '64kb' }));
  app.use(express.static(PUBLIC_DIR));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.get('/api/status', (_req, res) => {
    res.json(getDraftingStatus());
  });

  app.get('/api/authorities', (_req, res) => {
    res.json({ authorities: getAuthorities() });
  });

  app.get('/api/documents', (_req, res) => {
    res.json({ documents: listDocuments() });
  });

  app.get('/api/documents/:id', (req, res) => {
    const def = getDocumentDefinition(req.params.id);
    if (!def) {
      return res.status(404).json({ error: 'Document type not found' });
    }
    return res.json(def);
  });

  app.post('/api/match', (req, res) => {
    const { transcript = '', language = 'en' } = req.body || {};
    const result = matchDepartment(transcript, language);
    res.json(result);
  });

  // Note: Does NOT store or log any personal data (name, address, phone, transcript).
  app.post('/api/draft', async (req, res) => {
    try {
      const body = req.body || {};
      const documentType = body.documentType || 'rti';
      const language = body.language || 'en';
      const doc = getDocument(documentType);

      if (!doc) {
        return res.status(400).json({ error: 'Unknown documentType' });
      }

      if (documentType === 'rti') {
        const answers = body.answers || {};
        const transcript = answers.problem ?? body.transcript ?? '';
        const department = answers.department ?? body.department ?? '';
        const name = answers.name ?? body.name ?? '';
        const address = answers.address ?? body.address ?? '';
        const period = answers.period ?? body.period ?? '';

        if (!String(transcript).trim()) {
          return res.status(400).json({ error: 'transcript is required' });
        }

        const { questions, providerUsed } = await draftQuestions(transcript, language, department);
        const letter = doc.buildLetter(
          { problem: transcript, department, name, address, period },
          language,
          { questions }
        );
        const nextSteps = doc.nextStepsBox(language);

        return res.json({
          ...letter,
          documentType,
          nextSteps,
          disclaimer: 'Drafting aid, not legal advice. Verify rules for your state.',
          providerUsed
        });
      }

      const answers = body.answers || body;
      const narrativeKey = NARRATIVE_FIELD[documentType];
      const rawNarrative = narrativeKey ? answers[narrativeKey] || '' : '';
      const { text: polishedNarrative, providerUsed } = await polishNarrative(
        rawNarrative,
        language,
        documentType
      );

      const letter = doc.buildLetter(answers, language, { polishedNarrative });
      const nextSteps = doc.nextStepsBox(language);

      return res.json({
        ...letter,
        documentType,
        nextSteps,
        disclaimer: 'Drafting aid, not legal advice. Verify rules for your state.',
        providerUsed
      });
    } catch {
      return res.status(500).json({ error: 'Failed to draft document' });
    }
  });

  return app;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isMain) {
  const port = Number(process.env.PORT) || 8080;
  const app = createApp();
  app.listen(port, () => {
    console.log(`BoloHak server listening on http://localhost:${port}`);
  });
}
