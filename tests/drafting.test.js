import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { matchDepartment, getAuthorities } from '../server/matcher.js';
import { draftQuestions as templateDraft } from '../server/drafting/template.js';
import { buildRtiLetter, getDraftingStatus } from '../server/drafting/index.js';

describe('Department Matcher', () => {
  it('loads around 15 authorities from authorities.json', () => {
    const auths = getAuthorities();
    assert.ok(auths.length >= 14, `Expected >= 14 authorities, got ${auths.length}`);
  });

  it('matches English road/pothole keywords to PWD', () => {
    const res = matchDepartment('Our street has huge potholes and broken road', 'en');
    assert.equal(res.authority.id, 'pwd');
    assert.ok(res.score > 0);
  });

  it('matches Hindi ration card keywords to Civil Supplies', () => {
    const res = matchDepartment('मेरे राशन कार्ड में चावल और गेहूं नहीं मिल रहा है', 'hi');
    assert.equal(res.authority.id, 'civil_supplies');
  });

  it('matches Malayalam water supply keywords to Water Authority', () => {
    const res = matchDepartment('ഞങ്ങളുടെ പ്രദേശത്ത് കുടിവെള്ളം പൈപ്പ് പൊട്ടി വെള്ളം വരുന്നില്ല', 'ml');
    assert.equal(res.authority.id, 'water');
  });

  it('matches Malayalam pension keywords to Social Justice', () => {
    const res = matchDepartment('എന്റെ വാർദ്ധക്യ പെൻഷൻ ആറു മാസമായി മുടങ്ങിയിരിക്കുന്നു', 'ml');
    assert.equal(res.authority.id, 'social_justice');
  });

  it('matches Hindi hospital/medicine keywords to Health Dept', () => {
    const res = matchDepartment('सरकारी अस्पताल में डॉक्टर और दवाई नहीं मिलती', 'hi');
    assert.equal(res.authority.id, 'health');
  });

  it('falls back to general authority when no keywords match', () => {
    const res = matchDepartment('xyzzyx unknown query 123', 'en');
    assert.equal(res.authority.id, 'general');
    assert.equal(res.score, 0);
  });
});

describe('Template Drafting Engine', () => {
  it('detects amount and contractor intents and produces 3-5 questions', async () => {
    const qs = await templateDraft(
      'Our road is broken, how much money was spent and who is the contractor?',
      'en',
      'pwd'
    );
    assert.ok(qs.length >= 3 && qs.length <= 5);
    const joined = qs.join(' ').toLowerCase();
    assert.ok(joined.includes('funds') || joined.includes('expenditure'));
    assert.ok(joined.includes('contractor') || joined.includes('officer'));
  });

  it('produces at least 3 sensible questions for Hindi school complaint', async () => {
    const qs = await templateDraft(
      'स्कूल में शिक्षक नहीं हैं और मध्याह्न भोजन की सूची और रिपोर्ट चाहिए',
      'hi',
      'education'
    );
    assert.ok(qs.length >= 3 && qs.length <= 5);
  });

  it('produces at least 3 sensible questions for Malayalam electricity complaint', async () => {
    const qs = await templateDraft(
      'വൈദ്യുതി മുടക്കം കാരണം ബുദ്ധിമുട്ടാണ്, ട്രാൻസ്ഫോർമർ നന്നാക്കാൻ എത്ര തുക ചെലവായി?',
      'ml',
      'electricity'
    );
    assert.ok(qs.length >= 3 && qs.length <= 5);
    assert.ok(qs.some((q) => q.toLowerCase().includes('funds') || q.toLowerCase().includes('cost')));
  });

  it('builds formal RTI letter with required Section 6(1) structure and localized summary', async () => {
    const qs = await templateDraft('Road potholes', 'hi', 'pwd');
    const letter = buildRtiLetter({
      transcript: 'सड़क में गड्ढे हैं',
      language: 'hi',
      department: 'pwd',
      name: 'Ramesh Kumar',
      address: '12 Civil Lines, Jaipur',
      period: '2025-2026',
      questions: qs
    });
    assert.ok(letter.letterText.includes('Section 6(1) of the Right to Information Act, 2005'));
    assert.ok(letter.letterText.includes('Ramesh Kumar'));
    assert.ok(letter.letterText.includes('12 Civil Lines, Jaipur'));
    assert.ok(letter.letterText.includes('verify for your state'));
    assert.ok(letter.summary.includes('आरटीआई'));
  });

  it('reports template mode when LLM_API_KEY is unset', () => {
    const prev = process.env.LLM_API_KEY;
    delete process.env.LLM_API_KEY;
    const status = getDraftingStatus();
    assert.equal(status.drafting, 'template');
    assert.equal(status.llmKeySet, false);
    if (prev !== undefined) process.env.LLM_API_KEY = prev;
  });
});
