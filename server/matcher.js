import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_PATH = path.resolve(__dirname, '..', 'data', 'authorities.json');

let cachedAuthorities = null;

/**
 * Load and cache authorities from /data/authorities.json.
 * @returns {Array<object>}
 */
export function getAuthorities() {
  if (!cachedAuthorities) {
    const raw = fs.readFileSync(DATA_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    cachedAuthorities = parsed.authorities || [];
  }
  return cachedAuthorities;
}

/**
 * Match a user transcript against authority keywords in en, hi, and ml.
 * Returns the best matching authority (falling back to 'general' if none match).
 * @param {string} transcript
 * @param {string} [language='en']
 * @returns {{ authority: object, score: number, matchedKeywords: string[] }}
 */
export function matchDepartment(transcript, language = 'en') {
  const authorities = getAuthorities();
  const text = (transcript || '').toLowerCase().trim();
  const fallback = authorities.find((a) => a.id === 'general') || authorities[0];

  if (!text) {
    return { authority: fallback, score: 0, matchedKeywords: [] };
  }

  let best = null;
  let bestScore = 0;
  let bestKeywords = [];

  for (const auth of authorities) {
    if (auth.id === 'general') continue;

    let score = 0;
    const matched = [];

    for (const lang of ['en', 'hi', 'ml']) {
      const keywords = auth.keywords?.[lang] || [];
      for (const kw of keywords) {
        const needle = kw.toLowerCase();
        if (text.includes(needle)) {
          // Slightly higher weight for exact user language and multi-word phrases
          const langBoost = lang === language ? 1.5 : 1;
          const lengthBoost = needle.includes(' ') ? 1.5 : 1;
          score += langBoost * lengthBoost;
          if (!matched.includes(kw)) matched.push(kw);
        }
      }
    }

    if (score > bestScore) {
      bestScore = score;
      best = auth;
      bestKeywords = matched;
    }
  }

  if (!best) {
    return { authority: fallback, score: 0, matchedKeywords: [] };
  }

  return { authority: best, score: bestScore, matchedKeywords: bestKeywords };
}

/**
 * Find an authority by id or partial localized name.
 * @param {string} query
 * @returns {object|null}
 */
export function findAuthority(query) {
  const authorities = getAuthorities();
  const q = (query || '').toLowerCase().trim();
  if (!q) return null;

  const byId = authorities.find((a) => a.id.toLowerCase() === q);
  if (byId) return byId;

  for (const auth of authorities) {
    const names = Object.values(auth.names || {});
    if (names.some((n) => n.toLowerCase().includes(q) || q.includes(n.toLowerCase()))) {
      return auth;
    }
    for (const lang of ['en', 'hi', 'ml']) {
      const keywords = auth.keywords?.[lang] || [];
      if (keywords.some((kw) => q.includes(kw.toLowerCase()))) {
        return auth;
      }
    }
  }

  return null;
}
