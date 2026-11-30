import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getAuthorities, matchDepartment } from './matcher.js';
import { buildRtiLetter, draftQuestions, getDraftingStatus } from './drafting/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.resolve(__dirname, '..', 'public');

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

  app.post('/api/match', (req, res) => {
    const { transcript = '', language = 'en' } = req.body || {};
    const result = matchDepartment(transcript, language);
    res.json(result);
  });

  // Note: Does NOT store or log any personal data (name, address, transcript).
  app.post('/api/draft', async (req, res) => {
    try {
      const {
        transcript = '',
        language = 'en',
        department = '',
        name = '',
        address = '',
        period = ''
      } = req.body || {};

      if (!String(transcript).trim()) {
        return res.status(400).json({ error: 'transcript is required' });
      }

      const { questions, providerUsed } = await draftQuestions(transcript, language, department);
      const letter = buildRtiLetter({
        transcript,
        language,
        department,
        name,
        address,
        period,
        questions
      });

      return res.json({
        ...letter,
        providerUsed
      });
    } catch {
      return res.status(500).json({ error: 'Failed to draft RTI application' });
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
