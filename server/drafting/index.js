import { draftQuestions as draftWithTemplate, polishNarrative as polishWithTemplate } from './template.js';
import { draftQuestions as draftWithLlm, rewriteNarrative as rewriteWithLlm } from './llm.js';
import { findAuthority, matchDepartment } from '../matcher.js';

/**
 * Return current drafting provider status.
 * @returns {{ drafting: 'template' | 'llm', llmKeySet: boolean }}
 */
export function getDraftingStatus() {
  const llmKeySet = Boolean((process.env.LLM_API_KEY || '').trim());
  return {
    drafting: llmKeySet ? 'llm' : 'template',
    llmKeySet
  };
}

/**
 * Draft 2-5 RTI questions using LLM if configured, falling back to template provider on any failure.
 * @param {string} transcript
 * @param {string} [language='en']
 * @param {string|object} [department]
 * @returns {Promise<{ questions: string[], providerUsed: 'template' | 'llm' }>}
 */
export async function draftQuestions(transcript, language = 'en', department = null) {
  const { llmKeySet } = getDraftingStatus();
  if (llmKeySet) {
    try {
      const questions = await draftWithLlm(transcript, language, department);
      return { questions, providerUsed: 'llm' };
    } catch {
      // Graceful fallback to template provider without logging personal data
    }
  }

  const questions = await draftWithTemplate(transcript, language, department);
  return { questions, providerUsed: 'template' };
}

/**
 * Polish a narrative paragraph for non-RTI documents using LLM if configured, falling back to template.
 * @param {string} narrative
 * @param {string} [language='en']
 * @param {string} [docType='grievance']
 * @returns {Promise<{ text: string, providerUsed: 'template' | 'llm' }>}
 */
export async function polishNarrative(narrative, language = 'en', docType = 'grievance') {
  const { llmKeySet } = getDraftingStatus();
  if (llmKeySet && String(narrative || '').trim()) {
    try {
      const text = await rewriteWithLlm(narrative, language, docType);
      return { text, providerUsed: 'llm' };
    } catch {
      // Graceful fallback to template provider
    }
  }
  return { text: polishWithTemplate(narrative), providerUsed: 'template' };
}

/**
 * Build localized plain-language summary and formal English RTI letter.
 */
export function buildRtiLetter({ transcript, language = 'en', department, name, address, period, questions }) {
  let auth = null;
  if (department && typeof department === 'object' && department.id) {
    auth = department;
  } else if (typeof department === 'string' && department.trim()) {
    auth = findAuthority(department);
  }
  if (!auth) {
    auth = matchDepartment(transcript, language).authority;
  }

  const deptEn = auth?.names?.en || (typeof department === 'string' ? department : 'Public Authority');
  const deptLocal = auth?.names?.[language] || deptEn;
  const officePlaceholder = auth?.officePlaceholder || '[Office / Place, District, State]';
  const cleanName = (name || '').trim() || '[Applicant Name]';
  const cleanAddress = (address || '').trim() || '[Applicant Full Postal Address]';
  const cleanPeriod = (period || '').trim() || 'Not specified / Last 12 months as applicable';
  const today = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });

  const numberedQuestions = questions.map((q, idx) => `${idx + 1}. ${q}`).join('\n');

  const letterText = [
    'To,',
    'The Public Information Officer (PIO),',
    deptEn,
    officePlaceholder,
    '',
    'Subject: Application under Section 6(1) of the Right to Information Act, 2005',
    '',
    'Sir / Madam,',
    '',
    'I am a citizen of India and I request the following information under Section 6(1) of the Right to Information Act, 2005:',
    '',
    `Period of Information: ${cleanPeriod}`,
    '',
    'Particulars of Information Requested:',
    numberedQuestions,
    '',
    'Application Fee: I am enclosing/paying the prescribed application fee of Rs. 10/- (as per applicable rules; verify for your state).',
    '',
    'Declaration: I hereby state that the information sought does not fall within the restrictions contained in Section 8 and 9 of the RTI Act, 2005 and to the best of my knowledge pertains to your office. I am a citizen of India.',
    '',
    'Applicant Details:',
    `Name: ${cleanName}`,
    `Address: ${cleanAddress}`,
    '',
    `Date: ${today}`,
    'Place: ____________________',
    '',
    'Signature of Applicant: ____________________'
  ].join('\n');

  const summaries = {
    en: `This formal RTI application is addressed to the Public Information Officer of ${deptLocal}. It asks ${questions.length} specific questions for the period "${cleanPeriod}" based on your statement, and includes your name, address, citizen declaration, and fee note.`,
    hi: `यह औपचारिक आरटीआई (RTI) आवेदन "${deptLocal}" के जन सूचना अधिकारी (PIO) को संबोधित है। इसमें आपकी समस्या के आधार पर "${cleanPeriod}" अवधि के लिए ${questions.length} स्पष्ट प्रश्न पूछे गए हैं, और आपका नाम, पता, भारतीय नागरिक घोषणा व शुल्क विवरण शामिल है।`,
    ml: `ഈ ഔദ്യോഗിക വിവരാവകാശ (RTI) അപേക്ഷ "${deptLocal}" ലെ പബ്ലിക് ഇൻഫർമേഷൻ ഓഫീസർക്ക് (PIO) ഉള്ളതാണ്. നിങ്ങളുടെ പ്രശ്നത്തെ അടിസ്ഥാനമാക്കി "${cleanPeriod}" കാലയളവിലേക്കുള്ള ${questions.length} കൃത്യമായ ചോദ്യങ്ങളും നിങ്ങളുടെ പേരും വിലാസവും ഫീസ് വിവരങ്ങളും ഇതിൽ ഉൾപ്പെടുത്തിയിട്ടുണ്ട്.`
  };

  const nextSteps = {
    en: {
      title: 'What happens next',
      items: [
        'Fee Payment: Pay Rs. 10 (verify for your state; BPL cardholders are exempt) via Postal Order, Court Fee Stamp, DD, or state RTI portal.',
        '30-Day Response: The Public Information Officer (PIO) must reply within 30 days of receiving your application.',
        'First Appeal: If you receive no reply within 30 days or an incomplete reply, file a First Appeal under Section 19(1) with the First Appellate Authority.'
      ],
      note: 'Fees and rules vary by state. Verify before filing.'
    },
    hi: {
      title: 'आगे क्या होगा',
      items: [
        'शुल्क भुगतान: ₹10 का आवेदन शुल्क (अपने राज्य के नियम जांचें; BPL कार्डधारकों को छूट है) पोस्टल ऑर्डर, कोर्ट फीस स्टाम्प या ऑनलाइन पोर्टल से जमा करें।',
        '30 दिन में जवाब: जन सूचना अधिकारी (PIO) को आवेदन मिलने के 30 दिनों के भीतर जवाब देना अनिवार्य है।',
        'प्रथम अपील: 30 दिनों में जवाब न मिलने या अधूरे जवाब पर धारा 19(1) के तहत प्रथम अपीलीय अधिकारी को अपील करें।'
      ],
      note: 'शुल्क और नियम राज्य के अनुसार बदल सकते हैं। जमा करने से पहले जांच लें।'
    },
    ml: {
      title: 'അടുത്ത ഘട്ടങ്ങൾ',
      items: [
        'ഫീസ് അടയ്ക്കൽ: ₹10 അപേക്ഷാ ഫീസ് (നിങ്ങളുടെ സംസ്ഥാനത്തെ നിയമം പരിശോധിക്കുക; BPL കാർഡുകാർക്ക് സൗജന്യമാണ്) കോർട്ട് ഫീ സ്റ്റാമ്പ്, പോസ്റ്റൽ ഓർഡർ അല്ലെങ്കിൽ പോർട്ടൽ വഴി അടയ്ക്കുക.',
        '30 ദിവസത്തിനുള്ളിൽ മറുപടി: അപേക്ഷ ലഭിച്ച് 30 ദിവസത്തിനുള്ളിൽ PIO മറുപടി നൽകേണ്ടതാണ്.',
        'ഒന്നാം അപ്പീൽ: 30 ദിവസത്തിനകം മറുപടി ലഭിച്ചില്ലെങ്കിൽ സെക്ഷൻ 19(1) പ്രകാരം ഒന്നാം അപ്പീൽ അധികാരിക്ക് അപ്പീൽ നൽകാം.'
      ],
      note: 'ഫീസും നിയമങ്ങളും സംസ്ഥാനം അനുസരിച്ച് മാറാം. സമർപ്പിക്കുന്നതിന് മുമ്പ് പരിശോധിക്കുക.'
    }
  };

  return {
    department: {
      id: auth.id,
      nameEn: deptEn,
      nameLocal: deptLocal,
      officePlaceholder
    },
    questions,
    letterText,
    summary: summaries[language] || summaries.en,
    nextSteps: nextSteps[language] || nextSteps.en,
    applicant: {
      name: cleanName,
      address: cleanAddress,
      period: cleanPeriod
    },
    date: today
  };
}
