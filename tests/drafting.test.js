import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { matchDepartment, getAuthorities } from '../server/matcher.js';
import { draftQuestions as templateDraft } from '../server/drafting/template.js';
import { buildRtiLetter, getDraftingStatus } from '../server/drafting/index.js';
import { getDocument, getDocumentDefinition, listDocuments } from '../server/documents/index.js';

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

describe('Document Registry & Multi-Document Builders', () => {
  it('lists all 5 supported document types with localized metadata', () => {
    const docs = listDocuments();
    assert.equal(docs.length, 5);
    const ids = docs.map((d) => d.id);
    assert.deepEqual(ids, ['rti', 'rti_appeal', 'consumer', 'police', 'grievance']);
    for (const d of docs) {
      assert.ok(d.names.en && d.names.hi && d.names.ml);
      assert.ok(d.descriptions.en && d.descriptions.hi && d.descriptions.ml);
    }
  });

  it('returns full step definitions for GET /api/documents/:id and null for unknown', () => {
    const def = getDocumentDefinition('consumer');
    assert.ok(def && Array.isArray(def.steps) && def.steps.length === 8);
    assert.equal(getDocumentDefinition('nonexistent'), null);
  });

  it('builds RTI First Appeal letter in English and Hindi', () => {
    const appeal = getDocument('rti_appeal');
    const enRes = appeal.buildLetter(
      {
        originalDate: '01 Oct 2026',
        pioOrDept: 'PWD Bengaluru',
        grounds: 'No reply in 30 days',
        name: 'Aarav',
        address: 'MG Road'
      },
      'en'
    );
    assert.ok(enRes.letterText.includes('First Appellate Authority'));
    assert.ok(enRes.letterText.includes('Section 19(1)'));

    const hiRes = appeal.buildLetter(
      {
        originalDate: '01 अक्टूबर 2026',
        pioOrDept: 'लोक निर्माण विभाग',
        grounds: '30 दिन में कोई जवाब नहीं मिला',
        name: 'प्रिया वर्मा',
        address: 'लखनऊ'
      },
      'hi'
    );
    assert.ok(hiRes.summary.includes('धारा 19(1)'));
    assert.ok(appeal.nextStepsBox('hi').items.length >= 3);
  });

  it('builds Consumer Complaint letter with 15-day notice and Malayalam summary', () => {
    const consumer = getDocument('consumer');
    const enRes = consumer.buildLetter(
      {
        itemOrService: 'Washing Machine',
        seller: 'Apex Appliances',
        purchaseDate: '10 Oct 2026',
        amountPaid: 'Rs. 22,000',
        issue: 'Motor failed within one week',
        relief: 'Full refund',
        name: 'Meera Nair',
        address: 'Kochi'
      },
      'en'
    );
    assert.ok(enRes.letterText.includes('Consumer Protection Act, 2019'));
    assert.ok(enRes.letterText.includes('15 days'));
    assert.ok(consumer.nextStepsBox('en').items.some((i) => i.includes('1915')));

    const mlRes = consumer.buildLetter(
      {
        itemOrService: 'ടിവി',
        seller: 'മെട്രോ ഇലക്ട്രോണിക്സ്',
        purchaseDate: '15 ഒക്ടോബർ 2026',
        amountPaid: '28,500 രൂപ',
        issue: 'ഡിസ്പ്ലേ കേടായി',
        relief: 'റീഫണ്ട്',
        name: 'അനിൽ കുമാർ',
        address: 'പാലക്കാട്'
      },
      'ml'
    );
    assert.ok(mlRes.summary.includes('ഉപഭോക്തൃ സംരക്ഷണ നിയമം'));
  });

  it('builds Police Complaint letter with neutral wording and non-FIR note', () => {
    const police = getDocument('police');
    const enRes = police.buildLetter(
      {
        incidentType: 'Lost phone',
        dateTime: '28 Nov 2026 5 PM',
        place: 'Bus Stand',
        narrative: 'Phone went missing from bag',
        personsInvolved: '',
        name: 'Rohan',
        address: 'Ernakulam',
        phone: '9876543210'
      },
      'en'
    );
    assert.ok(enRes.letterText.includes('Station House Officer'));
    assert.ok(enRes.letterText.includes('not an FIR'));
    assert.ok(police.nextStepsBox('en').items.some((i) => i.includes('112')));

    const hiRes = police.buildLetter(
      {
        incidentType: 'मोबाइल गुम',
        dateTime: '28 नवंबर',
        place: 'लखनऊ',
        narrative: 'मोबाइल गुम हो गया',
        name: 'राजेश',
        address: 'लखनऊ',
        phone: '9876543210'
      },
      'hi'
    );
    assert.ok(hiRes.summary.includes('FIR नहीं'));
  });

  it('builds Public Grievance letter matched to authorities.json in Hindi and Malayalam', () => {
    const grievance = getDocument('grievance');
    const hiRes = grievance.buildLetter(
      {
        problem: 'पानी की पाइपलाइन टूटी है और गंदा पानी आ रहा है',
        location: 'वार्ड 8, लखनऊ',
        sinceWhen: '14 नवंबर',
        earlierComplaints: '',
        actionWanted: 'पाइपलाइन की मरम्मत',
        name: 'प्रिया वर्मा',
        address: 'लखनऊ'
      },
      'hi'
    );
    assert.equal(hiRes.department.id, 'water');
    assert.ok(hiRes.letterText.includes('Water Authority'));

    const mlRes = grievance.buildLetter(
      {
        problem: 'റോഡിൽ വലിയ കുഴികളാണ്',
        location: 'വാർഡ് 12, പാലക്കാട്',
        sinceWhen: '14 നവംബർ',
        actionWanted: 'റോഡ് നന്നാക്കുക',
        name: 'അനിൽ കുമാർ',
        address: 'പാലക്കാട്'
      },
      'ml'
    );
    assert.equal(mlRes.department.id, 'pwd');
    assert.ok(grievance.nextStepsBox('ml').items.some((i) => i.includes('CPGRAMS')));
  });
});
